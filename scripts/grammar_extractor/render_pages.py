"""Renderiza todas as páginas do livro de gramática em PNG (raw_books/pages/)."""

import sys
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parents[2]
PDF_PATH = ROOT / "raw_books" / "Basic_English_Grammar_Modificada-v2.pdf"
OUTPUT_DIR = ROOT / "raw_books" / "pages"
DPI = 160


def main() -> int:
    if not PDF_PATH.exists():
        print(f"PDF não encontrado: {PDF_PATH}", file=sys.stderr)
        return 1
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    with pymupdf.open(PDF_PATH) as doc:
        for number, page in enumerate(doc, start=1):
            page.get_pixmap(dpi=DPI).save(OUTPUT_DIR / f"page_{number:03d}.png")
            if number % 50 == 0 or number == doc.page_count:
                print(f"{number}/{doc.page_count}", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
