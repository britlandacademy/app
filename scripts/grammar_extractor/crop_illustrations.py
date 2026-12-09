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
PAGES_PER_CALL = 10
PADDING = 8  # em unidades da escala 0-1000

LOCATE_PROMPT = """You locate illustrations on a scanned exercise page.
Several pages may be given, each preceded by its PDF page number and the exercise codes
to look for on it. Answer once for every (pdf_page, exercise_code) pair requested.
For each pair, return the tightest box that contains ALL the pictures,
photos, diagrams and speech bubbles a student needs in order to answer that exercise,
including the item numbers printed on them and any text inside them.
Leave out the instruction line, the answer lines and anything belonging to other exercises.
box_2d is [ymin, xmin, ymax, xmax] on a 0-1000 scale of the page.
Set found=false (and box_2d=[]) if that exercise has no picture on this page.
"""


class Location(BaseModel):
    pdf_page: int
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


def locate(client, model: str, doc: pymupdf.Document, wanted: dict[int, list[str]]) -> dict:
    """{página: [códigos]} -> {(página, código): caixa} para as figuras encontradas."""
    contents: list = []
    for page, codes in sorted(wanted.items()):
        contents.append(f"--- PDF page {page}. Exercise codes: {', '.join(codes)} ---")
        contents.append(types.Part.from_bytes(data=eg.render_png(doc, page), mime_type="image/png"))
    pairs = {(page, code) for page, codes in wanted.items() for code in codes}

    def valid(result: Locations) -> dict:
        return {(l.pdf_page, l.exercise_code): l for l in result.locations
                if (l.pdf_page, l.exercise_code) in pairs
                and (not l.found or valid_box(l.box_2d))}

    def check(result: Locations) -> str:
        return "" if valid(result) else "nenhuma localização válida"

    result = eg.request_structured(client, model, contents, Locations, check, LOCATE_PROMPT)
    return {key: l.box_2d for key, l in valid(result).items() if l.found}


def main() -> int:
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8", errors="replace")
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--model", default=eg.DEFAULT_MODEL)
    parser.add_argument("--force", action="store_true", help="refaz recortes existentes")
    args = parser.parse_args()

    data = json.loads(eg.FINAL_PATH.read_text(encoding="utf-8"))
    targets = targets_from(data)
    pending: list[tuple[object, dict, int]] = []
    for unit, exercise, page in targets:
        path = image_file(unit, exercise["exercise_code"])
        if path.exists() and not args.force:
            exercise["image_path"] = path.relative_to(eg.ROOT).as_posix()
        else:
            pending.append((unit, exercise, page))
    print(f"{len(targets)} exercícios exigem imagem; {len(pending)} a localizar")

    client = eg.make_client() if pending else None
    with pymupdf.open(eg.PDF_PATH) as doc:
        # 2ª passada: um exercício adicional pode ter a figura na página seguinte.
        for offset in (0, 1):
            todo = [t for t in pending if not t[1].get("image_path")
                    and (offset == 0 or t[0] == "additional")]
            pages = sorted({page + offset for _, _, page in todo})
            for start in range(0, len(pages), PAGES_PER_CALL):
                group = pages[start:start + PAGES_PER_CALL]
                wanted = {p: [printed_code(u, e) for u, e, page in todo if page + offset == p]
                          for p in group}
                try:
                    boxes = locate(client, args.model, doc, wanted)
                except eg.QuotaExhausted as exc:
                    print(f"  {exc}")
                    break
                except (eg.BatchFailed, errors.APIError, *eg.TRANSPORT_ERRORS) as exc:
                    print(f"  págs. {group}: {exc}")
                    continue
                for unit, exercise, page in todo:
                    box = boxes.get((page + offset, printed_code(unit, exercise)))
                    if box:
                        path = image_file(unit, exercise["exercise_code"])
                        save_crop(doc, page + offset, box, path)
                        exercise["image_path"] = path.relative_to(eg.ROOT).as_posix()
                eg.write_json(eg.FINAL_PATH, data)
                print(f"págs. {group} ok", flush=True)
    missing = [e["exercise_code"] for _, e, _ in pending if not e.get("image_path")]

    eg.write_json(eg.FINAL_PATH, data)
    saved = sum(1 for _, e, _ in targets if e.get("image_path"))
    print(f"Imagens: {saved}/{len(targets)}")
    if missing:
        print(f"Sem figura localizada: {missing}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
