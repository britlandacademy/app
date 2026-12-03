"""Confere a integridade do que o pipeline gerou. Sai com código 1 se algo essencial faltar.

    python scripts/grammar_extractor/validate.py
"""

from __future__ import annotations

import json
import subprocess
import sys

from pydantic import ValidationError

import extract_grammar as eg
from export_to_supabase import GAME_PATH, MIGRATION_PATH, build_rows, good_distractors

MAX_BYTES = 1_000_000


def git_lines(*args: str) -> list[str]:
    out = subprocess.run(["git", *args], cwd=eg.ROOT, capture_output=True, text=True,
                         encoding="utf-8", check=True).stdout
    return [line for line in out.splitlines() if line]


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    errors: list[str] = []
    warnings: list[str] = []
    data = json.loads(eg.FINAL_PATH.read_text(encoding="utf-8"))

    outdated = []
    for schema, entries, key in ((eg.GrammarUnit, data["units"], "unit_number"),
                                 (eg.AdditionalExercise, data["additional_exercises"],
                                  "exercise_code")):
        for entry in entries:
            try:
                schema.model_validate(entry)
            except ValidationError as exc:
                outdated.append(f"{entry.get(key)} ({exc.error_count()} campos)")
    if outdated:
        print(f"ERRO JSON fora do formato atual, reextraia: {', '.join(outdated)}")
        print("RESULTADO: FALHOU")
        return 1

    numbers = [u["unit_number"] for u in data["units"]]
    if missing := sorted(set(range(1, eg.TOTAL_UNITS + 1)) - set(numbers)):
        errors.append(f"unidades ausentes: {missing}")
    if len(numbers) != len(set(numbers)):
        errors.append("unidades duplicadas")
    codes = {e["exercise_code"] for e in data["additional_exercises"]}
    if missing := [n for n in range(1, eg.TOTAL_ADDITIONAL + 1) if f"A{n}" not in codes]:
        errors.append(f"additional exercises ausentes: {missing}")

    with eg.pymupdf.open(eg.PDF_PATH) as doc:
        for unit in data["units"]:
            warnings += eg.audit_unit(doc, eg.GrammarUnit.model_validate(unit))

    units, exercises, questions = build_rows(data)
    unanswered = [q["id"] for q in questions if not q["accepted_answers"]]
    open_ended = sum(q["is_open_ended"] for q in questions)

    needing = [e for group in ([u["exercises"] for u in data["units"]]
                               + [data["additional_exercises"]])
               for e in group if any(i["requires_image"] for i in e["items"])]
    saved = [e for e in needing if e.get("image_path") and (eg.ROOT / e["image_path"]).is_file()]
    if len(saved) < len(needing):
        warnings.append(f"imagens faltando: "
                        f"{[e['exercise_code'] for e in needing if e not in saved]}")

    game = json.loads(GAME_PATH.read_text(encoding="utf-8"))
    for q in game["questions"]:
        answer = q["options"][q["correct_index"]]
        others = [o for o in q["options"] if o != answer]
        if answer not in q["accepted_answers"] or not good_distractors(
                {"distractors": others}, q["accepted_answers"]):
            errors.append(f"game: opções inválidas em {q['id']}")
    if game["failed"]:
        warnings.append(f"game: {len(game['failed'])} questões sem distratores")

    if not MIGRATION_PATH.is_file():
        errors.append("migration não gerada")

    for path in ("data/x.json", "raw_books/x.pdf", ".env", "public/assets/grammar/x.png"):
        if subprocess.run(["git", "check-ignore", "-q", path], cwd=eg.ROOT).returncode:
            errors.append(f"{path} não está ignorado pelo git")
    for path in git_lines("ls-files", "--others", "--exclude-standard") + git_lines("ls-files"):
        file = eg.ROOT / path
        if path.startswith(("data/", "raw_books/")) or path.endswith(".env"):
            errors.append(f"arquivo sensível visível ao git: {path}")
        elif path.startswith("scripts/") and file.is_file() and file.stat().st_size > MAX_BYTES:
            errors.append(f"arquivo pesado fora do .gitignore: {path}")
    for path in git_lines("ls-files", "--others", "--exclude-standard"):
        if (eg.ROOT / path).stat().st_size > MAX_BYTES:
            warnings.append(f"não rastreado com mais de 1 MB: {path}")

    print(f"unidades: {len(units)}/{eg.TOTAL_UNITS}")
    print(f"exercícios: {len(exercises)} ({len(data['additional_exercises'])} adicionais)")
    print(f"questões: {len(questions)} ({open_ended} abertas, {len(unanswered)} sem gabarito)")
    print(f"imagens: {len(saved)}/{len(needing)}")
    print(f"game mode: {len(game['questions'])} perguntas, "
          f"{len(game['excluded_unplayable'])} não jogáveis")
    for warning in warnings:
        print(f"AVISO {warning}")
    for error in errors:
        print(f"ERRO {error}")
    print("RESULTADO:", "FALHOU" if errors else "OK")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
