"""Render the Game Lab role-specific guest-cursor and full CV preview assets.

Run after refreshing approved PDFs: uv run --with pymupdf python tools/game_lab_cv_thumbs.py
The existing guest cursor uses the matching .png and -full.jpg beside each PDF.
"""
from pathlib import Path

import pymupdf as fitz

root = Path(__file__).resolve().parent.parent
for pdf in sorted((root / 'game-lab/cv').glob('*.pdf')):
    with fitz.open(pdf) as doc:
        page = doc[0]
        zoom = 160 / page.rect.width
        page.get_pixmap(matrix=fitz.Matrix(zoom, zoom), alpha=False).save(pdf.with_suffix('.png'))
        # Keep the cursor preview one A4 page, as in the main portfolio.
        # The complete PDF is always available from the download button.
        zoom = 1200 / page.rect.width
        page.get_pixmap(matrix=fitz.Matrix(zoom, zoom), alpha=False).save(
            pdf.with_name(pdf.stem + '-full.jpg'), jpg_quality=86
        )
        print(pdf.name, f'{len(doc)} page(s)')
