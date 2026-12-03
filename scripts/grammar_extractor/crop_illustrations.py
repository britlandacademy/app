"""Recorta as ilustrações dos exercícios com requires_image e grava image_path no JSON.

O PDF é escaneado, então o Gemini localiza a área (bounding box) em cada página.

    python scripts/grammar_extractor/crop_illustrations.py [--force]
"""

from __future__ import annotations

import argparse
import io
import json
import sys

import pymupdf
from google.genai import errors, types
from PIL import Image
from pydantic import BaseModel, Field

import extract_grammar as eg

ASSETS_DIR = eg.ROOT / "public" / "assets" / "grammar"
CROP_DPI = 170
PADDING = 8  # em unidades da escala 0-1000

LOCATE_PROMPT = """You locate illustrations on a scanned exercise page.
For each requested exercise code, return the tightest box that contains ALL the pictures,
photos, diagrams and speech bubbles a student needs in order to answer that exercise,
including the item numbers printed on them and any text inside them.
Leave out the instruction line, the answer lines and anything belonging to other exercises.
box_2d is [ymin, xmin, ymax, xmax] on a 0-1000 scale of the page.
Set found=false (and box_2d=[]) if that exercise has no picture on this page.
"""


class Location(BaseModel):
    exercise_code: str
    found: bool
    box_2d: list[int] = Field(description="[ymin, xmin, ymax, xmax], 0-1000")


class Locations(BaseModel):
    locations: list[Location]


def valid_box(box: list[int]) -> bool:
    return (len(box) == 4 and all(0 <= v <= 1000 for v in box)
            and box[2] - box[0] >= 20 and box[3] - box[1] >= 20)


def image_file(unit, code: str):
    return ASSETS_DIR / f"unit_{unit}_ex_{code}.png"


def targets_from(data: dict) -> list[tuple[object, dict, int]]:
    """(rótulo da unidade, exercício, página do PDF) para cada exercício que exige imagem."""
    found = []
    for unit in data["units"]:
        n = unit["unit_number"]
        for ex in unit["exercises"]:
            if any(i["requires_image"] for i in ex["items"]):
                found.append((n, ex, eg.unit_pages(n)[1]))
    for ex in data.get("additional_exercises", []):
        if any(i["requires_image"] for i in ex["items"]):
            found.append(("additional", ex, ex["pdf_page"]))
    return found


def printed_code(unit, exercise: dict) -> str:
    code = exercise["exercise_code"]
    return code.lstrip("A") if unit == "additional" else code


def save_crop(doc: pymupdf.Document, page_number: int, box: list[int], path) -> None:
    page = doc[page_number - 1]
    ymin, xmin = (max(0, v - PADDING) for v in box[:2])
    ymax, xmax = (min(1000, v + PADDING) for v in box[2:])
    w, h = page.rect.width / 1000, page.rect.height / 1000
    clip = pymupdf.Rect(xmin * w, ymin * h, xmax * w, ymax * h)
    pixmap = page.get_pixmap(dpi=CROP_DPI, clip=clip)
    image = Image.open(io.BytesIO(pixmap.tobytes("png"))).convert("RGB")
    path.parent.mkdir(parents=True, exist_ok=True)
    image.quantize(colors=256, method=Image.Quantize.MEDIANCUT).save(path, optimize=True)


def locate(client, model: str, doc: pymupdf.Document, page: int, codes: list[str]) -> dict:
    contents = [
        types.Part.from_bytes(data=eg.render_png(doc, page), mime_type="image/png"),
        f"Exercise codes: {', '.join(codes)}",
    ]

    def check(result: Locations) -> str:
        returned = {l.exercise_code for l in result.locations}
        if missing := set(codes) - returned:
            return f"códigos sem resposta: {sorted(missing)}"
        bad = [l.exercise_code for l in result.locations if l.found and not valid_box(l.box_2d)]
        return f"caixas inválidas: {bad}" if bad else ""

    result = eg.request_structured(client, model, contents, Locations, check, LOCATE_PROMPT)
    return {l.exercise_code: l.box_2d for l in result.locations if l.found}


def main() -> int:
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8", errors="replace")
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--model", default=eg.DEFAULT_MODEL)
    parser.add_argument("--force", action="store_true", help="refaz recortes existentes")
    args = parser.parse_args()

    data = json.loads(eg.FINAL_PATH.read_text(encoding="utf-8"))
    targets = targets_from(data)
    by_page: dict[int, list] = {}
    for unit, exercise, page in targets:
        path = image_file(unit, exercise["exercise_code"])
        if path.exists() and not args.force:
            exercise["image_path"] = path.relative_to(eg.ROOT).as_posix()
        else:
            by_page.setdefault(page, []).append((unit, exercise))
    print(f"{len(targets)} exercícios exigem imagem; {len(by_page)} páginas a localizar")

    client = eg.make_client()
    missing: list[str] = []
    with pymupdf.open(eg.PDF_PATH) as doc:
        for index, (page, group) in enumerate(sorted(by_page.items()), start=1):
            pending = {printed_code(u, e): (u, e) for u, e in group}
            # Um exercício adicional pode ter a figura na página seguinte.
            candidates = [page] + ([page + 1] if any(u == "additional" for u, _ in group) else [])
            for candidate in candidates:
                if not pending:
                    break
                try:
                    boxes = locate(client, args.model, doc, candidate, list(pending))
                except (eg.BatchFailed, errors.APIError, *eg.TRANSPORT_ERRORS) as exc:
                    print(f"  pág. {candidate}: {exc}")
                    continue
                for code, box in boxes.items():
                    if code not in pending:
                        continue
                    unit, exercise = pending.pop(code)
                    path = image_file(unit, exercise["exercise_code"])
                    save_crop(doc, candidate, box, path)
                    exercise["image_path"] = path.relative_to(eg.ROOT).as_posix()
            missing += [e["exercise_code"] for _, e in pending.values()]
            eg.write_json(eg.FINAL_PATH, data)
            print(f"[{index}/{len(by_page)}] pág. {page} ok", flush=True)

    eg.write_json(eg.FINAL_PATH, data)
    saved = sum(1 for _, e, _ in targets if e.get("image_path"))
    print(f"Imagens: {saved}/{len(targets)}")
    if missing:
        print(f"Sem figura localizada: {missing}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
