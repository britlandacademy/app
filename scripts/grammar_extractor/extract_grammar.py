"""Extrai as unidades do livro de gramática para JSON usando Gemini (Structured Outputs).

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

MODEL = "gemini-2.5-flash"
DPI = 180
BATCH_SIZE = 5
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

MAX_RATE_LIMIT_RETRIES = 8
MAX_CONTENT_RETRIES = 2
BASE_DELAY = 5.0
MAX_DELAY = 300.0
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
    items: list[ExerciseItem]


class GrammarUnit(BaseModel):
    unit_number: int
    unit_title: str
    grammar_sections: list[GrammarSection]
    exercises: list[Exercise]


class UnitBatch(BaseModel):
    units: list[GrammarUnit]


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

Answer key pages:
- Take accepted_answers strictly from the Key to Exercises, matching unit, exercise code
  and item number. Use only the exercises of the requested units.
- When the key gives alternatives ("or", "/"), list each complete acceptable answer as a
  separate string, including both contracted and full forms when the key shows both.
- For an item with several blanks, keep one string per full combination, joining the
  blanks with " ... ".
- Use ["OPEN_ENDED"] when the answer is personal, free, or given only as an example answer.
- Never invent an answer. If the key has no entry for an item that is not open-ended,
  return an empty list.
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


def call_with_backoff(client: genai.Client, contents: list):
    config = types.GenerateContentConfig(
        system_instruction=SYSTEM_PROMPT,
        response_mime_type="application/json",
        response_schema=UnitBatch,
        temperature=0,
        max_output_tokens=65536,
        thinking_config=types.ThinkingConfig(thinking_budget=2048),
    )
    for attempt in range(MAX_RATE_LIMIT_RETRIES + 1):
        try:
            return client.models.generate_content(model=MODEL, contents=contents, config=config)
        except errors.APIError as exc:
            if exc.code not in RETRYABLE_CODES or attempt == MAX_RATE_LIMIT_RETRIES:
                raise
            reason, error = f"erro {exc.code}", exc
        except TRANSPORT_ERRORS as exc:
            if attempt == MAX_RATE_LIMIT_RETRIES:
                raise
            reason, error = f"falha de rede ({type(exc).__name__})", exc
        delay = retry_delay(attempt, error)
        print(f"  {reason}; nova tentativa em {delay:.0f}s "
              f"({attempt + 1}/{MAX_RATE_LIMIT_RETRIES})", flush=True)
        time.sleep(delay)


def request_units(client: genai.Client, doc: pymupdf.Document, units: list[int]) -> list[GrammarUnit]:
    contents = build_contents(doc, units)
    problem = ""
    for attempt in range(MAX_CONTENT_RETRIES):
        try:
            response = call_with_backoff(client, contents)
        except errors.APIError as exc:
            if exc.code == 413 or (exc.code == 400 and "size" in str(exc).lower()):
                raise BatchFailed(f"requisição grande demais (erro {exc.code})") from exc
            raise
        candidate = response.candidates[0] if response.candidates else None
        finish = candidate.finish_reason if candidate else None
        if finish == types.FinishReason.MAX_TOKENS:
            raise BatchFailed("resposta truncada (MAX_TOKENS)")
        try:
            batch = UnitBatch.model_validate_json(response.text or "")
        except ValidationError as exc:
            problem = f"JSON inválido ({exc.error_count()} erros, finish_reason={finish})"
        else:
            returned = sorted(u.unit_number for u in batch.units)
            if returned != units:
                problem = f"unidades devolvidas {returned}, esperadas {units}"
            elif empty := [u.unit_number for u in batch.units
                           if not u.grammar_sections or not u.exercises]:
                problem = f"unidades sem teoria ou sem exercícios: {empty}"
            else:
                return sorted(batch.units, key=lambda u: u.unit_number)
        print(f"  {problem} (tentativa {attempt + 1}/{MAX_CONTENT_RETRIES})", flush=True)
    raise BatchFailed(problem)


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
        if not exercise.items:
            warnings.append(f"exercício {exercise.exercise_code}: sem itens")
    return warnings


# ---------------------------------------------------------------- Persistência

def write_json(path: Path, payload: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_name(path.name + ".tmp")
    temp.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    os.replace(temp, path)


def load_checkpoint(resume: bool, dry_run: bool) -> dict[int, dict]:
    if not CHECKPOINT_PATH.exists():
        return {}
    if resume:
        data = json.loads(CHECKPOINT_PATH.read_text(encoding="utf-8"))
        return {u["unit_number"]: u for u in data["units"]}
    if not dry_run:
        # Sem --resume começa do zero, mas nunca descarta trabalho já pago.
        stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
        backup = CHECKPOINT_PATH.with_name(f"{CHECKPOINT_PATH.stem}.{stamp}.bak.json")
        os.replace(CHECKPOINT_PATH, backup)
        print(f"Checkpoint anterior preservado em {backup.relative_to(ROOT)}")
    return {}


def as_payload(done: dict[int, dict]) -> dict:
    return {"units": [done[n] for n in sorted(done)]}


# ---------------------------------------------------------------- Execução

def process(client: genai.Client, doc: pymupdf.Document, units: list[int],
            done: dict[int, dict], failed: list[int]) -> None:
    print(f"Unidades {units} | gabarito págs. {key_pages_for(units)}", flush=True)
    try:
        results = request_units(client, doc, units)
    except BatchFailed as exc:
        if len(units) == 1:
            print(f"  FALHOU a unidade {units[0]}: {exc}")
            failed.append(units[0])
            return
        middle = len(units) // 2
        print(f"  {exc}; dividindo o lote")
        process(client, doc, units[:middle], done, failed)
        process(client, doc, units[middle:], done, failed)
        return
    for unit in results:
        done[unit.unit_number] = unit.model_dump()
        for warning in audit_unit(doc, unit):
            print(f"  AVISO {warning}")
    write_json(CHECKPOINT_PATH, as_payload(done))
    print(f"  checkpoint salvo ({len(done)}/{TOTAL_UNITS} unidades)", flush=True)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--start-unit", type=int, default=1)
    parser.add_argument("--end-unit", type=int, default=TOTAL_UNITS)
    parser.add_argument("--resume", action="store_true",
                        help=f"continua a partir de {CHECKPOINT_PATH.name}")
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

    done = load_checkpoint(args.resume, args.dry_run)
    pending = [n for n in range(args.start_unit, args.end_unit + 1) if n not in done]
    batches = [pending[i:i + BATCH_SIZE] for i in range(0, len(pending), BATCH_SIZE)]

    with pymupdf.open(PDF_PATH) as doc:
        last_needed = max(max(KEY_PAGES), unit_pages(TOTAL_UNITS)[1])
        if doc.page_count < last_needed:
            print(f"PDF com {doc.page_count} páginas; esperado ao menos {last_needed}.",
                  file=sys.stderr)
            return 1
        print(f"{len(pending)} unidades pendentes em {len(batches)} lotes")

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

        load_dotenv(ROOT / ".env")
        api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
        if not api_key:
            print("Defina GEMINI_API_KEY no .env ou no ambiente.", file=sys.stderr)
            return 1
        client = genai.Client(api_key=api_key, http_options=types.HttpOptions(timeout=600_000))

        failed: list[int] = []
        try:
            for batch in batches:
                process(client, doc, batch, done, failed)
        except KeyboardInterrupt:
            print("\nInterrompido. Continue com --resume.")
            return 130
        except (errors.APIError, *TRANSPORT_ERRORS) as exc:
            print(f"\nParado por erro da API: {exc}\nContinue depois com --resume.",
                  file=sys.stderr)
            return 1

    if done:
        write_json(FINAL_PATH, as_payload(done))
        print(f"Consolidado: {FINAL_PATH.relative_to(ROOT)} ({len(done)}/{TOTAL_UNITS} unidades)")
    if failed:
        print(f"Unidades com falha: {failed}. Rode novamente com --resume.")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
