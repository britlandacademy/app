"""Extrai as unidades e os Additional exercises do livro de gramática para JSON usando Gemini (Structured Outputs).

Uso (na raiz do repositório):
    python scripts/grammar_extractor/extract_grammar.py --dry-run
    python scripts/grammar_extractor/extract_grammar.py --start-unit 1 --end-unit 5
    python scripts/grammar_extractor/extract_grammar.py --resume

Requer GEMINI_API_KEY (ou GOOGLE_API_KEY) no ambiente ou no .env da raiz.
"""

from __future__ import annotations

import argparse
import json
import os
import random
import re
import sys
import time
from datetime import datetime
from pathlib import Path
from typing import Literal, Optional

import pymupdf
from dotenv import load_dotenv
from google import genai
from google.genai import errors, types
from pydantic import BaseModel, Field, ValidationError

# O google-genai usa httpx2 nas versões novas e httpx nas antigas.
_transport_errors: list[type[Exception]] = []
for _name in ("httpx2", "httpx"):
    try:
        _transport_errors.append(__import__(_name).TransportError)
    except ImportError:
        pass
TRANSPORT_ERRORS = tuple(_transport_errors)

ROOT = Path(__file__).resolve().parents[2]
PDF_PATH = ROOT / "raw_books" / "Basic_English_Grammar_Modificada-v2.pdf"
DATA_DIR = ROOT / "data"
CHECKPOINT_PATH = DATA_DIR / "grammar_units_checkpoint.json"
FINAL_PATH = DATA_DIR / "britland_grammar_full.json"

DEFAULT_MODEL = "gemini-3.8-flash"
# Cada modelo tem a própria cota diária no plano gratuito (20 requisições).
FALLBACK_MODELS = ("gemini-3.8-flash", "gemini-3.5-flash")
DPI = 140
BATCH_SIZE = 10
TOTAL_UNITS = 115
FIRST_UNIT_PAGE = 10  # página do PDF (base 1) com a teoria da unidade 1

# Página do PDF (base 1) -> (primeira unidade, última unidade) no Key to Exercises.
# O gabarito das unidades ocupa as páginas 280-306. As páginas 307-309 são o
# gabarito dos "Additional exercises" e 310-311 o do "Study guide".
KEY_PAGES: dict[int, tuple[int, int]] = {
    280: (1, 4), 281: (4, 8), 282: (8, 12), 283: (12, 17), 284: (17, 20),
    285: (21, 24), 286: (24, 29), 287: (29, 33), 288: (34, 38), 289: (39, 43),
    290: (43, 47), 291: (47, 51), 292: (51, 55), 293: (55, 60), 294: (60, 64),
    295: (65, 69), 296: (69, 73), 297: (73, 78), 298: (78, 82), 299: (82, 87),
    300: (87, 91), 301: (91, 94), 302: (95, 98), 303: (99, 102), 304: (102, 106),
    305: (107, 111), 306: (112, 115),
}

# Additional exercises: páginas 250-268 do PDF; gabarito nas páginas 307-309.
ADDITIONAL_CHUNKS = [list(range(250, 260)), list(range(260, 269))]
ADDITIONAL_KEY_PAGES = [307, 308, 309]
TOTAL_ADDITIONAL = 35

MAX_RATE_LIMIT_RETRIES = 8
MAX_CONTENT_RETRIES = 2
BASE_DELAY = 5.0
MAX_DELAY = 300.0
MAX_QUOTA_WAIT = 900.0  # acima disso é cota diária: parar em vez de dormir horas
RETRYABLE_CODES = {429, 500, 502, 503, 504}


# ---------------------------------------------------------------- Schema

class GrammarSection(BaseModel):
    section_letter: str = Field(description="Letter of the section on the theory page: A, B, C...")
    rule_explanation: str
    tables_markdown: list[str] = Field(description="Each table of the section as a Markdown table")
    examples: list[str]


class ExerciseItem(BaseModel):
    item_number: str
    prompt_text: str = Field(description="Item text, with each blank written as ____")
    visual_context: Optional[str] = Field(description="Illustration or speech bubble tied to this item")
    requires_image: bool = Field(description="True if the item cannot be answered without the picture")
    accepted_answers: list[str] = Field(description='Every accepted answer, or ["OPEN_ENDED"]')
    key_corrected: bool = Field(
        description="True if the key was adapted to match a name or term changed on the exercise page")


ExerciseType = Literal[
    "fill_in_blank", "sentence_writing", "question_formation", "multiple_choice",
    "matching", "rewrite", "error_correction", "short_answer", "open_ended", "other",
]


class Exercise(BaseModel):
    exercise_code: str = Field(description='Code as printed, e.g. "1.1"')
    instruction: str
    exercise_type: ExerciseType
    word_bank: list[str] = Field(description="Words or phrases offered in a box; empty if none")
    example_item: Optional[str] = Field(description="The item already solved in the book, with its answer")
    matching_options: list[str] = Field(
        description='Lettered options of a matching exercise, as "A: London."; empty otherwise')
    items: list[ExerciseItem]


class GrammarUnit(BaseModel):
    unit_number: int
    unit_title: str
    grammar_sections: list[GrammarSection]
    exercises: list[Exercise]


class UnitBatch(BaseModel):
    units: list[GrammarUnit]


class AdditionalExercise(Exercise):
    title: str = Field(description="Grammar topic in the heading above the exercise")
    related_units: list[int] = Field(description="Unit numbers listed beside the heading")
    pdf_page: int = Field(description="PDF page (from the image label) where the exercise starts")


class AdditionalBatch(BaseModel):
    exercises: list[AdditionalExercise]


ADDITIONAL_PROMPT = """These pages are from the "Additional exercises" section.
- Return every numbered exercise printed on the exercise pages, including one that starts or
  continues on them. exercise_code is the printed exercise number alone, e.g. "7".
- The list of exercises at the start of the section is an index, not an exercise.
- A heading applies to all exercises below it until the next heading; if an exercise has no
  heading on these pages, use the closest topic you can read and an empty related_units.
- Take accepted_answers from the answer key pages, matching exercise number and item number.
- For a dialogue or text with numbered blanks, each blank is one item.
- The same rules about matching_options, equivalent written forms and changed names apply.
"""

SYSTEM_PROMPT = """You transcribe an English grammar book into structured data.
Read only the page images. Each image is preceded by a label giving its PDF page and role.

Theory pages (left-hand page of a unit):
- One grammar_sections entry per lettered section (A, B, C...).
- Reproduce rules and examples faithfully. Do not summarise, translate or add content.
- Put every table or paradigm box into tables_markdown as a Markdown table.
- Describe nothing that is not on the page.

Exercise pages (right-hand page of a unit):
- One exercises entry per numbered exercise (1.1, 1.2...).
- The item already solved in the book (usually number 1, shown in handwriting) goes in
  example_item and must NOT be repeated in items.
- Every other item goes in items, numbered as printed. Write blanks as ____.
- Describe in visual_context the illustration, photo or speech bubble linked to the item,
  including any text inside it. Use null if there is none.
- requires_image is true only when the item cannot be answered from the text alone.

Matching exercises (items answered by choosing a lettered option):
- Set exercise_type to "matching" and list EVERY lettered option printed on the page in
  matching_options, as "letter: full text", e.g. "A: London.", "B: No, I'm not.".
  Include the options already used by the solved example.
- accepted_answers of each item must contain the letter AND the full text of that option,
  letter first, e.g. ["F", "No, it's black.", "No, it is black."].
- For any other exercise, matching_options is an empty list. When another kind of item is
  answered with a letter, also give both the letter and the text of the chosen option.

Answer key pages:
- Take accepted_answers from the Key to Exercises, matching unit, exercise code and item
  number. Use only the exercises of the requested units.
- When the key gives alternatives ("or", "/"), list each complete acceptable answer as a
  separate string.
- Always list every grammatically equivalent written form of each accepted answer, even when
  the key prints only one: contracted and full forms, and both negative contractions, e.g.
  ["It isn't raining.", "It's not raining.", "It is not raining."]. Expand 's as "is" or
  "has" according to the sentence. Never produce an ungrammatical form (a short answer such
  as "Yes, I am." cannot be contracted) and never add answers with a different meaning.
- For an item with several blanks, keep one string per full combination, joining the
  blanks with " ... ".
- Use ["OPEN_ENDED"] when the answer is personal, free, or given only as an example answer.
- Never invent an answer. If the key has no entry for an item that is not open-ended,
  return an empty list.

Names changed in this edition:
- Some names of people, cities and other terms were changed on the exercise pages while the
  key still prints the old ones (the page says "Ottawa", the key says "Toronto").
- The exercise page wins: write accepted_answers with the names and terms of the item's
  prompt_text (or of its picture), changing nothing else in the key's answer, and set
  key_corrected to true. Do not keep the old name as an alternative.
- key_corrected is false for every other item. Never use it to fix grammar or facts.
"""


# ---------------------------------------------------------------- PDF

def unit_pages(unit: int) -> tuple[int, int]:
    theory = FIRST_UNIT_PAGE + (unit - 1) * 2
    return theory, theory + 1


def key_pages_for(units: list[int]) -> list[int]:
    return sorted(
        page for page, (first, last) in KEY_PAGES.items()
        if any(first <= unit <= last for unit in units)
    )


def render_png(doc: pymupdf.Document, page_number: int) -> bytes:
    return doc[page_number - 1].get_pixmap(dpi=DPI).tobytes("png")


def build_contents(doc: pymupdf.Document, units: list[int]) -> list:
    contents: list = []

    def add(page: int, label: str) -> None:
        contents.append(f"--- PDF page {page}: {label} ---")
        contents.append(types.Part.from_bytes(data=render_png(doc, page), mime_type="image/png"))

    for unit in units:
        theory, practice = unit_pages(unit)
        add(theory, f"Unit {unit} THEORY")
        add(practice, f"Unit {unit} EXERCISES")
    for page in key_pages_for(units):
        add(page, "KEY TO EXERCISES")

    contents.append(
        f"Extract exactly these units, one entry each: {', '.join(map(str, units))}."
    )
    return contents


# ---------------------------------------------------------------- Gemini

class BatchFailed(Exception):
    """O lote não produziu uma resposta válida; pode ser dividido em lotes menores."""


def retry_delay(attempt: int, error: Exception) -> float:
    delay = min(BASE_DELAY * 2 ** attempt, MAX_DELAY)
    # Respeita o "retryDelay": "37s" que a API envia junto com o 429.
    hint = re.search(r"retryDelay['\"]?\s*:\s*['\"](\d+(?:\.\d+)?)s", str(error))
    if hint:
        delay = max(delay, float(hint.group(1)))
    return delay + random.uniform(0, 2)


def build_config(model: str, schema: type[BaseModel],
                 system: Optional[str] = None) -> types.GenerateContentConfig:
    # A série 2.x controla o raciocínio por orçamento de tokens; a 3.x em diante usa
    # níveis e recomenda manter a temperatura padrão.
    if model.removeprefix("models/").startswith("gemini-2"):
        tuning = {"temperature": 0,
                  "thinking_config": types.ThinkingConfig(thinking_budget=2048)}
    else:
        tuning = {"thinking_config": types.ThinkingConfig(
            thinking_level=types.ThinkingLevel.LOW)}
    return types.GenerateContentConfig(
        system_instruction=system or SYSTEM_PROMPT,
        response_mime_type="application/json",
        response_schema=schema,
        max_output_tokens=65536,
        **tuning,
    )


class QuotaExhausted(errors.APIError):
    """Todos os modelos disponíveis esgotaram a cota diária."""


_exhausted: dict[str, errors.APIError] = {}
requests_made: dict[str, int] = {}


def is_daily_quota(error: errors.APIError, delay: float) -> bool:
    return error.code == 429 and ("PerDay" in str(error) or delay > MAX_QUOTA_WAIT)


def model_chain(model: str) -> list[str]:
    return [model, *(m for m in FALLBACK_MODELS if m != model)]


def call_with_backoff(client: genai.Client, model: str, contents: list,
                      schema: type[BaseModel], system: Optional[str] = None):
    """Usa o primeiro modelo com cota; troca de modelo quando a cota diária acaba."""
    for candidate in model_chain(model):
        if candidate in _exhausted:
            continue
        config = build_config(candidate, schema, system)
        for attempt in range(MAX_RATE_LIMIT_RETRIES + 1):
            try:
                response = client.models.generate_content(
                    model=candidate, contents=contents, config=config)
                requests_made[candidate] = requests_made.get(candidate, 0) + 1
                return response
            except errors.APIError as exc:
                delay = retry_delay(attempt, exc)
                if is_daily_quota(exc, delay):
                    print(f"  cota diária esgotada em {candidate}", flush=True)
                    _exhausted[candidate] = exc
                    break
                if exc.code not in RETRYABLE_CODES or attempt == MAX_RATE_LIMIT_RETRIES:
                    raise
                reason = f"erro {exc.code}"
            except TRANSPORT_ERRORS as exc:
                if attempt == MAX_RATE_LIMIT_RETRIES:
                    raise
                delay, reason = retry_delay(attempt, exc), f"falha de rede ({type(exc).__name__})"
            print(f"  {reason} em {candidate}; nova tentativa em {delay:.0f}s "
                  f"({attempt + 1}/{MAX_RATE_LIMIT_RETRIES})", flush=True)
            time.sleep(delay)
    last = next(reversed(_exhausted.values()))
    raise QuotaExhausted(429, {"error": {
        "status": "RESOURCE_EXHAUSTED",
        "message": f"cota diária esgotada em {', '.join(_exhausted)}. Última resposta: "
                   f"{str(last)[-120:]}"}})


def request_structured(client: genai.Client, model: str, contents: list,
                       schema: type[BaseModel], check,
                       system: Optional[str] = None) -> BaseModel:
    """Chama o modelo até obter JSON válido; check() devolve a descrição do problema ou ""."""
    problem = ""
    for attempt in range(MAX_CONTENT_RETRIES):
        try:
            response = call_with_backoff(client, model, contents, schema, system)
        except errors.APIError as exc:
            if exc.code == 413 or (exc.code == 400 and "size" in str(exc).lower()):
                raise BatchFailed(f"requisição grande demais (erro {exc.code})") from exc
            raise
        candidate = response.candidates[0] if response.candidates else None
        finish = candidate.finish_reason if candidate else None
        if finish == types.FinishReason.MAX_TOKENS:
            raise BatchFailed("resposta truncada (MAX_TOKENS)")
        try:
            parsed = schema.model_validate_json(response.text or "")
        except ValidationError as exc:
            problem = f"JSON inválido ({exc.error_count()} erros, finish_reason={finish})"
        else:
            problem = check(parsed)
            if not problem:
                return parsed
        print(f"  {problem} (tentativa {attempt + 1}/{MAX_CONTENT_RETRIES})", flush=True)
    raise BatchFailed(problem)


def request_units(client: genai.Client, model: str, doc: pymupdf.Document,
                  units: list[int]) -> list[GrammarUnit]:
    """Devolve as unidades válidas da resposta; pode ser um subconjunto das pedidas."""
    def valid(batch: UnitBatch) -> list[GrammarUnit]:
        found = {u.unit_number: u for u in batch.units
                 if u.unit_number in units and u.grammar_sections and u.exercises}
        return [found[n] for n in sorted(found)]

    def check(batch: UnitBatch) -> str:
        return "" if valid(batch) else "nenhuma unidade válida na resposta"

    return valid(request_structured(client, model, build_contents(doc, units), UnitBatch, check))


def request_additional(client: genai.Client, model: str, doc: pymupdf.Document,
                       pages: list[int]) -> list[AdditionalExercise]:
    contents: list = []
    for page, label in ([(p, "ADDITIONAL EXERCISES") for p in pages]
                        + [(p, "KEY TO ADDITIONAL EXERCISES") for p in ADDITIONAL_KEY_PAGES]):
        contents.append(f"--- PDF page {page}: {label} ---")
        contents.append(types.Part.from_bytes(data=render_png(doc, page), mime_type="image/png"))
    contents.append(ADDITIONAL_PROMPT)

    def check(batch: AdditionalBatch) -> str:
        if not batch.exercises:
            return "nenhum exercício devolvido"
        bad = [e.exercise_code for e in batch.exercises
               if not (e.exercise_code.strip().isdigit()
                       and 1 <= int(e.exercise_code) <= TOTAL_ADDITIONAL
                       and e.pdf_page in pages)]
        return f"códigos ou páginas inválidos: {bad}" if bad else ""

    return request_structured(client, model, contents, AdditionalBatch, check).exercises


def make_client() -> genai.Client:
    load_dotenv(ROOT / ".env")
    api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    if not api_key:
        raise SystemExit("Defina GEMINI_API_KEY no .env ou no ambiente.")
    return genai.Client(api_key=api_key, http_options=types.HttpOptions(timeout=600_000))


def audit_unit(doc: pymupdf.Document, unit: GrammarUnit) -> list[str]:
    """Avisos para revisão manual. O texto OCR do gabarito serve só de conferência."""
    n = unit.unit_number
    warnings = []
    key_text = "".join(doc[p - 1].get_text() for p in key_pages_for([n]))
    expected = set(re.findall(rf"(?m)^\s*({n}\.\d)\b", key_text))
    found = {e.exercise_code.strip() for e in unit.exercises}
    if missing := sorted(expected - found):
        warnings.append(f"unidade {n}: exercícios no gabarito mas não extraídos: {missing}")
    if foreign := sorted(c for c in found if not c.startswith(f"{n}.")):
        warnings.append(f"unidade {n}: códigos de outra unidade: {foreign}")
    for exercise in unit.exercises:
        blank = [i.item_number for i in exercise.items if not i.accepted_answers]
        if blank:
            warnings.append(f"exercício {exercise.exercise_code}: itens sem gabarito: {blank}")
        if exercise.exercise_type == "matching" and not exercise.matching_options:
            warnings.append(f"exercício {exercise.exercise_code}: matching sem opções")
        if corrected := [i.item_number for i in exercise.items if i.key_corrected]:
            warnings.append(f"exercício {exercise.exercise_code}: gabarito corrigido nos itens "
                            f"{corrected} (conferir)")
        if not exercise.items:
            warnings.append(f"exercício {exercise.exercise_code}: sem itens")
    return warnings


# ---------------------------------------------------------------- Persistência

def write_json(path: Path, payload: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_name(path.name + ".tmp")
    temp.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    os.replace(temp, path)


def empty_state() -> dict:
    return {"units": {}, "additional": {}, "pages_done": set()}


def load_checkpoint(resume: bool, dry_run: bool) -> dict:
    state = empty_state()
    if not CHECKPOINT_PATH.exists():
        return state
    if resume:
        data = json.loads(CHECKPOINT_PATH.read_text(encoding="utf-8"))
        state["units"] = {u["unit_number"]: u for u in data["units"]}
        state["additional"] = {e["exercise_code"]: e for e in data.get("additional_exercises", [])}
        state["pages_done"] = set(data.get("additional_pages_done", []))
    elif not dry_run:
        # Sem --resume começa do zero, mas nunca descarta trabalho já pago.
        stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
        backup = CHECKPOINT_PATH.with_name(f"{CHECKPOINT_PATH.stem}.{stamp}.bak.json")
        os.replace(CHECKPOINT_PATH, backup)
        print(f"Checkpoint anterior preservado em {backup.relative_to(ROOT)}")
    return state


def as_payload(state: dict) -> dict:
    return {
        "units": [state["units"][n] for n in sorted(state["units"])],
        "additional_exercises": sorted(state["additional"].values(),
                                       key=lambda e: int(e["exercise_code"][1:])),
        "additional_pages_done": sorted(state["pages_done"]),
    }


# ---------------------------------------------------------------- Execução

def merge_additional(state: dict, exercise: AdditionalExercise) -> None:
    """Junta um exercício que atravessa dois blocos de páginas."""
    data = exercise.model_dump()
    data["exercise_code"] = f"A{int(exercise.exercise_code)}"
    known = state["additional"].get(data["exercise_code"])
    if known is None:
        state["additional"][data["exercise_code"]] = data
        return
    known["matching_options"] += [o for o in data["matching_options"]
                                  if o not in known["matching_options"]]
    numbers = {i["item_number"] for i in known["items"]}
    known["items"] += [i for i in data["items"] if i["item_number"] not in numbers]


def process_additional(client: genai.Client, model: str, doc: pymupdf.Document,
                       pages: list[int], state: dict, failed: list) -> None:
    print(f"Additional exercises, págs. {pages[0]}-{pages[-1]}", flush=True)
    try:
        results = request_additional(client, model, doc, pages)
    except BatchFailed as exc:
        if len(pages) == 1:
            print(f"  FALHOU a página {pages[0]}: {exc}")
            failed.append(f"pág. {pages[0]}")
            return
        middle = len(pages) // 2
        print(f"  {exc}; dividindo o bloco")
        process_additional(client, model, doc, pages[:middle], state, failed)
        process_additional(client, model, doc, pages[middle:], state, failed)
        return
    for exercise in results:
        merge_additional(state, exercise)
    state["pages_done"].update(pages)
    write_json(CHECKPOINT_PATH, as_payload(state))
    print(f"  checkpoint salvo ({len(state['additional'])}/{TOTAL_ADDITIONAL} adicionais)",
          flush=True)


def process(client: genai.Client, model: str, doc: pymupdf.Document, units: list[int],
            state: dict, failed: list) -> None:
    print(f"Unidades {units} | gabarito págs. {key_pages_for(units)}", flush=True)
    try:
        results = request_units(client, model, doc, units)
    except BatchFailed as exc:
        if len(units) == 1:
            print(f"  FALHOU a unidade {units[0]}: {exc}")
            failed.append(units[0])
            return
        middle = len(units) // 2
        print(f"  {exc}; dividindo o lote")
        process(client, model, doc, units[:middle], state, failed)
        process(client, model, doc, units[middle:], state, failed)
        return
    for unit in results:
        state["units"][unit.unit_number] = unit.model_dump()
        for warning in audit_unit(doc, unit):
            print(f"  AVISO {warning}")
    write_json(CHECKPOINT_PATH, as_payload(state))
    print(f"  checkpoint salvo ({len(state['units'])}/{TOTAL_UNITS} unidades)", flush=True)
    if missing := sorted(set(units) - {u.unit_number for u in results}):
        print(f"  faltaram {missing}; pedindo de novo", flush=True)
        process(client, model, doc, missing, state, failed)


def consolidate(state: dict) -> None:
    if not (state["units"] or state["additional"]):
        return
    payload = as_payload(state)
    del payload["additional_pages_done"]
    write_json(FINAL_PATH, payload)
    print(f"Consolidado: {FINAL_PATH.relative_to(ROOT)} "
          f"({len(state['units'])}/{TOTAL_UNITS} unidades, "
          f"{len(state['additional'])}/{TOTAL_ADDITIONAL} adicionais)")


def parse_range(text: str) -> list[int]:
    """"1-5", "7" ou "1-5,9"."""
    units: set[int] = set()
    for part in text.split(","):
        first, _, last = part.strip().partition("-")
        try:
            units.update(range(int(first), int(last or first) + 1))
        except ValueError:
            raise argparse.ArgumentTypeError(f"intervalo inválido: {part!r}") from None
    if not units or min(units) < 1 or max(units) > TOTAL_UNITS:
        raise argparse.ArgumentTypeError(f"use unidades entre 1 e {TOTAL_UNITS}")
    return sorted(units)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--start-unit", type=int, default=1)
    parser.add_argument("--end-unit", type=int, default=TOTAL_UNITS)
    parser.add_argument("--model", default=DEFAULT_MODEL,
                        help=f"modelo do Gemini (padrão: {DEFAULT_MODEL})")
    parser.add_argument("--resume", action="store_true",
                        help=f"continua a partir de {CHECKPOINT_PATH.name}")
    parser.add_argument("--skip-additional", action="store_true",
                        help="não extrai os Additional exercises")
    parser.add_argument("--force-units", type=parse_range, default=[], metavar="1-5",
                        help="reextrai estas unidades mesmo que já estejam no checkpoint")
    parser.add_argument("--consolidate", action="store_true",
                        help="só gera o JSON final a partir do checkpoint, sem chamar a API")
    parser.add_argument("--dry-run", action="store_true",
                        help="mostra os lotes e renderiza o primeiro, sem chamar a API")
    args = parser.parse_args()
    if not 1 <= args.start_unit <= args.end_unit <= TOTAL_UNITS:
        parser.error(f"use 1 <= --start-unit <= --end-unit <= {TOTAL_UNITS}")
    return args


def main() -> int:
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8", errors="replace")
    args = parse_args()
    if not PDF_PATH.exists():
        print(f"PDF não encontrado: {PDF_PATH}", file=sys.stderr)
        return 1

    if args.consolidate:
        consolidate(load_checkpoint(resume=True, dry_run=True))
        return 0
    state = load_checkpoint(args.resume, args.dry_run)
    forced = set(args.force_units)
    # A versão antiga de uma unidade forçada só é substituída quando a nova chega.
    pending = sorted(forced | {n for n in range(args.start_unit, args.end_unit + 1)
                               if n not in state["units"]})
    chunks = [] if args.skip_additional else [
        c for c in ADDITIONAL_CHUNKS if not set(c) <= state["pages_done"]]
    batches = [pending[i:i + BATCH_SIZE] for i in range(0, len(pending), BATCH_SIZE)]

    with pymupdf.open(PDF_PATH) as doc:
        last_needed = max(ADDITIONAL_KEY_PAGES)
        if doc.page_count < last_needed:
            print(f"PDF com {doc.page_count} páginas; esperado ao menos {last_needed}.",
                  file=sys.stderr)
            return 1
        print(f"{len(pending)} unidades pendentes em {len(batches)} lotes | modelo {args.model}")

        if args.dry_run:
            for batch in batches:
                pages = [p for n in batch for p in unit_pages(n)]
                print(f"  unidades {batch}: págs. {pages[0]}-{pages[-1]} "
                      f"+ gabarito {key_pages_for(batch)}")
            if batches:
                parts = build_contents(doc, batches[0])
                images = [p for p in parts if not isinstance(p, str)]
                size = sum(len(p.inline_data.data) for p in images)
                print(f"1º lote: {len(images)} imagens, {size / 1e6:.1f} MB")
            return 0

        client = make_client()

        failed: list = []
        try:
            for batch in batches:
                process(client, args.model, doc, batch, state, failed)
            for chunk in chunks:
                process_additional(client, args.model, doc, chunk, state, failed)
        except KeyboardInterrupt:
            consolidate(state)
            print("\nInterrompido. Continue com --resume.")
            return 130
        except (errors.APIError, *TRANSPORT_ERRORS) as exc:
            consolidate(state)
            print(f"\nParado por erro da API: {exc}\nContinue depois com --resume.",
                  file=sys.stderr)
            return 1

    consolidate(state)
    print(f"Requisições atendidas: {requests_made or 0}")
    if failed:
        print(f"Falhas: {failed}. Rode novamente com --resume.")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
