"""Gera a migration SQL do banco de gramática e o banco de perguntas do Game Mode.

    python scripts/grammar_extractor/export_to_supabase.py [--skip-game]
"""

from __future__ import annotations

import argparse
import json
import random
import re
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed

from google.genai import errors
from pydantic import BaseModel

import extract_grammar as eg

MIGRATION_PATH = eg.ROOT / "supabase" / "migrations" / "20261203_create_grammar_bank.sql"
GAME_PATH = eg.DATA_DIR / "game_mode_questions.json"
CACHE_PATH = eg.DATA_DIR / "game_distractors_checkpoint.json"
GAME_BATCH = 150
WORKERS = 1

DISTRACTOR_PROMPT = """You write multiple-choice options for an elementary English grammar game.
For each question you receive the instruction, the prompt, context and ALL accepted answers.
Return exactly 3 distractors in the same format and length as the first accepted answer.
- Each distractor must be a plausible learner mistake (wrong form, tense, word order,
  agreement, article or preposition).
- Each distractor must be clearly WRONG for this prompt. Never offer another correct
  alternative, a contraction or full form of a correct answer, or a punctuation or
  capitalisation variant of it.
- When several words would be grammatically correct without the book's context, choose
  distractors that are ungrammatical or clearly contradict the given context.
- Set playable=false if a player could not answer it as multiple choice from the text,
  context and (when requires_image is true) the picture: for example a bare matching
  letter with no visible options.
"""


class Choice(BaseModel):
    id: str
    playable: bool
    distractors: list[str]


class Choices(BaseModel):
    choices: list[Choice]


# ---------------------------------------------------------------- Linhas

def build_rows(data: dict) -> tuple[list[dict], list[dict], list[dict]]:
    units, exercises, questions = [], [], []
    sources = [(u["unit_number"], u["exercises"]) for u in data["units"]]
    sources.append((None, data.get("additional_exercises", [])))
    for unit in data["units"]:
        units.append({"unit_number": unit["unit_number"], "title": unit["unit_title"],
                      "sections": unit["grammar_sections"]})
    seen_exercises: set[str] = set()
    for unit_number, group in sources:
        for position, ex in enumerate(group, start=1):
            exercise_id = unique(ex["exercise_code"].strip(), seen_exercises)
            exercises.append({
                "id": exercise_id,
                "unit_number": unit_number,
                "exercise_code": ex["exercise_code"],
                "kind": "unit" if unit_number else "additional",
                "title": ex.get("title"),
                "related_units": ex.get("related_units", []),
                "instruction": ex["instruction"],
                "exercise_type": ex["exercise_type"],
                "word_bank": ex["word_bank"],
                "example_item": ex["example_item"],
                "matching_options": ex.get("matching_options", []),
                "image_path": ex.get("image_path"),
                "position": position,
            })
            seen_items: set[str] = set()
            for order, item in enumerate(ex["items"], start=1):
                answers = [a.strip() for a in item["accepted_answers"] if a.strip()]
                questions.append({
                    "id": f"{exercise_id}:{unique(item['item_number'].strip(), seen_items)}",
                    "exercise_id": exercise_id,
                    "item_number": item["item_number"],
                    "position": order,
                    "prompt_text": item["prompt_text"],
                    "visual_context": item["visual_context"],
                    "requires_image": item["requires_image"],
                    "accepted_answers": answers,
                    "is_open_ended": "OPEN_ENDED" in answers,
                    "key_corrected": item.get("key_corrected", False),
                })
    return units, exercises, questions


def unique(value: str, seen: set[str]) -> str:
    candidate, n = value, 2
    while candidate in seen:
        candidate, n = f"{value}-{n}", n + 1
    seen.add(candidate)
    return candidate


# ---------------------------------------------------------------- SQL

SCHEMA_SQL = """-- Banco de gramática (gerado por scripts/grammar_extractor/export_to_supabase.py).
-- RLS ligado e sem policies: anon e authenticated não leem nada (há gabaritos aqui).

create table if not exists public.grammar_units (
  unit_number int primary key,
  title text not null,
  sections jsonb not null default '[]'::jsonb
);

create table if not exists public.grammar_exercises (
  id text primary key,
  unit_number int references public.grammar_units (unit_number) on delete cascade,
  exercise_code text not null,
  kind text not null check (kind in ('unit', 'additional')),
  title text,
  related_units int[] not null default '{}',
  instruction text not null,
  exercise_type text not null,
  word_bank jsonb not null default '[]'::jsonb,
  example_item text,
  matching_options jsonb not null default '[]'::jsonb,
  image_path text,
  position int not null
);

create table if not exists public.grammar_questions (
  id text primary key,
  exercise_id text not null references public.grammar_exercises (id) on delete cascade,
  item_number text not null,
  position int not null,
  prompt_text text not null,
  visual_context text,
  requires_image boolean not null default false,
  accepted_answers jsonb not null default '[]'::jsonb,
  is_open_ended boolean not null default false,
  key_corrected boolean not null default false
);

create index if not exists grammar_exercises_unit_idx on public.grammar_exercises (unit_number);
create index if not exists grammar_questions_exercise_idx on public.grammar_questions (exercise_id);

alter table public.grammar_units enable row level security;
alter table public.grammar_exercises enable row level security;
alter table public.grammar_questions enable row level security;

revoke all on public.grammar_units, public.grammar_exercises, public.grammar_questions
  from anon, authenticated;
grant all on public.grammar_units, public.grammar_exercises, public.grammar_questions
  to service_role;
"""

JSON_COLUMNS = {"sections", "word_bank", "matching_options", "accepted_answers"}


def quote(text: str) -> str:
    return "'" + text.replace("\x00", "").replace("'", "''") + "'"


def literal(column: str, value) -> str:
    if value is None:
        return "null"
    if column in JSON_COLUMNS:
        return quote(json.dumps(value, ensure_ascii=False)) + "::jsonb"
    if column == "related_units":
        return quote("{" + ",".join(str(int(v)) for v in value) + "}") + "::int[]"
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, int):
        return str(value)
    return quote(str(value))


def inserts(table: str, key: str, rows: list[dict], chunk: int = 100) -> str:
    if not rows:
        return ""
    columns = list(rows[0])
    updates = ", ".join(f"{c} = excluded.{c}" for c in columns if c != key)
    statements = []
    for start in range(0, len(rows), chunk):
        values = ",\n".join(
            "(" + ", ".join(literal(c, row[c]) for c in columns) + ")"
            for row in rows[start:start + chunk])
        statements.append(f"insert into public.{table} ({', '.join(columns)}) values\n{values}\n"
                          f"on conflict ({key}) do update set {updates};\n")
    return "\n".join(statements)


def write_migration(units, exercises, questions) -> None:
    sql = "\n".join([
        SCHEMA_SQL,
        inserts("grammar_units", "unit_number", units, chunk=20),
        inserts("grammar_exercises", "id", exercises),
        inserts("grammar_questions", "id", questions),
    ])
    MIGRATION_PATH.parent.mkdir(parents=True, exist_ok=True)
    MIGRATION_PATH.write_text(sql, encoding="utf-8", newline="\n")
    print(f"Migration: {len(units)} unidades, {len(exercises)} exercícios, "
          f"{len(questions)} questões, {MIGRATION_PATH.stat().st_size / 1e6:.2f} MB")


# ---------------------------------------------------------------- Game Mode

def normalize(text: str) -> str:
    text = text.lower().replace("’", "'")
    return " ".join(re.sub(r"[^\w' -]", " ", text).split()) or text.strip()


def good_distractors(choice: dict, answers: list[str]) -> bool:
    options = [normalize(d) for d in choice["distractors"]]
    return (len(options) == 3 and len(set(options)) == 3 and all(options)
            and not set(options) & {normalize(a) for a in answers})


def text_first(exercise_type: str, answers: list[str]) -> list[str]:
    """Em exercícios de letra, o jogo mostra o texto da opção; a letra fica por último."""
    if exercise_type not in ("matching", "multiple_choice"):
        return answers
    return sorted(answers, key=lambda a: bool(re.fullmatch(r"[A-Z]", a)))


def ask_distractors(client, model: str, batch: list[dict]) -> list[Choice]:
    contents = [json.dumps(batch, ensure_ascii=False)]
    wanted = {q["id"] for q in batch}

    def check(result: Choices) -> str:
        # Respostas parciais são aproveitadas; o que faltar volta na rodada seguinte.
        answered = wanted & {c.id for c in result.choices}
        return "" if len(answered) * 2 >= len(wanted) else "menos da metade respondida"

    return eg.request_structured(client, model, contents, Choices, check,
                                 DISTRACTOR_PROMPT).choices


def build_game(model: str, exercises: list[dict], questions: list[dict]) -> bool:
    by_exercise = {e["id"]: e for e in exercises}
    objective = [q for q in questions if q["accepted_answers"] and not q["is_open_ended"]]
    payloads = {}
    for q in objective:
        ex = by_exercise[q["exercise_id"]]
        payloads[q["id"]] = {
            "id": q["id"], "instruction": ex["instruction"], "word_bank": ex["word_bank"],
            "example": ex["example_item"], "matching_options": ex["matching_options"],
            "prompt": q["prompt_text"],
            "context": q["visual_context"], "requires_image": q["requires_image"],
            "accepted_answers": text_first(ex["exercise_type"], q["accepted_answers"]),
        }
    cache = json.loads(CACHE_PATH.read_text(encoding="utf-8")) if CACHE_PATH.exists() else {}

    def usable(qid: str) -> bool:
        entry = cache.get(qid)
        # A entrada só vale se a pergunta não mudou desde que foi gerada.
        return bool(entry) and entry["source"] == payloads[qid] and (
            not entry["playable"] or good_distractors(entry, payloads[qid]["accepted_answers"]))

    client = eg.make_client()
    for round_number, size in enumerate((GAME_BATCH, 100, 50), start=1):
        pending = [qid for qid in payloads if not usable(qid)]
        if not pending:
            break
        print(f"Distratores, rodada {round_number}: {len(pending)} questões", flush=True)
        batches = [[payloads[i] for i in pending[k:k + size]]
                   for k in range(0, len(pending), size)]
        with ThreadPoolExecutor(WORKERS) as pool:
            futures = [pool.submit(ask_distractors, client, model, b) for b in batches]
            for done, future in enumerate(as_completed(futures), start=1):
                try:
                    results = future.result()
                except (eg.BatchFailed, errors.APIError, *eg.TRANSPORT_ERRORS) as exc:
                    print(f"  lote falhou: {exc}")
                    continue
                for choice in results:
                    if choice.id in payloads:
                        cache[choice.id] = {**choice.model_dump(), "source": payloads[choice.id]}
                eg.write_json(CACHE_PATH, cache)
                if done % 10 == 0 or done == len(batches):
                    print(f"  {done}/{len(batches)} lotes", flush=True)

    game, unplayable, failed = [], [], []
    for q in objective:
        qid = q["id"]
        if not usable(qid):
            failed.append(qid)
            continue
        ex = by_exercise[q["exercise_id"]]
        if not cache[qid]["playable"] or (q["requires_image"] and not ex["image_path"]):
            unplayable.append(qid)
            continue
        answer = payloads[qid]["accepted_answers"][0]
        options = [answer, *cache[qid]["distractors"]]
        random.Random(qid).shuffle(options)
        game.append({
            "id": qid, "unit_number": ex["unit_number"], "related_units": ex["related_units"],
            "exercise_code": ex["exercise_code"], "instruction": ex["instruction"],
            "prompt": q["prompt_text"], "context": q["visual_context"],
            "options": options, "correct_index": options.index(answer),
            "accepted_answers": q["accepted_answers"],
            "image_path": ex["image_path"] if q["requires_image"] else None,
        })
    if failed and not game and GAME_PATH.exists():
        print(f"Nenhum distrator gerado; {GAME_PATH.name} anterior mantido.")
        return False
    eg.write_json(GAME_PATH, {"questions": game, "excluded_unplayable": unplayable,
                              "failed": failed})
    print(f"Game Mode: {len(game)} questões de {len(objective)} objetivas "
          f"({len(unplayable)} não jogáveis, {len(failed)} sem distratores válidos)")
    return not failed


def main() -> int:
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8", errors="replace")
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--model", default=eg.DEFAULT_MODEL)
    parser.add_argument("--skip-game", action="store_true", help="gera só a migration")
    args = parser.parse_args()
    data = json.loads(eg.FINAL_PATH.read_text(encoding="utf-8"))
    units, exercises, questions = build_rows(data)
    write_migration(units, exercises, questions)
    if args.skip_game:
        return 0
    return 0 if build_game(args.model, exercises, questions) else 1


if __name__ == "__main__":
    sys.exit(main())
