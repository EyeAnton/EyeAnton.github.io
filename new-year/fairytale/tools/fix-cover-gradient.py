"""Rebuild the published book's cover fade without transparent strip seams.

Requires PyMuPDF and Pillow. Run from any directory; affects only the three
cover streams and their 454px web previews. The artwork XObject, selectable
cover lettering and all ten story spreads are preserved.
"""
from pathlib import Path
import re
import tempfile
import pymupdf as pdf
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent


def patch_cover(path):
    with pdf.open(path) as doc:
        cover = doc[0]
        xref = cover.get_contents()[0]
        stream = doc.xref_stream(xref)
        if b'/CoverFade gs' in stream:
            return
        # Refuse to rewrite an unrecognized cover; this migration expects
        # the original 90 translucent rectangles and independent lettering.
        image = re.search(rb'q 283\.46449 0 0 283\.46449 0 0 cm /Im1 Do Q', stream)
        if not image or stream.count(b' re f*') != 90 or len(cover.get_contents()) != 3:
            raise ValueError(f'Unexpected cover structure: {path}')
        width = cover.rect.width
        mask = doc.get_new_xref()
        # Preserve the original navy color and opacity profile: 99% at the
        # bottom through 19.5% of page height, then fade to zero at 45%.
        doc.update_object(mask, f'''<< /Type /XObject /Subtype /Form /FormType 1
          /BBox [0 0 {width:.4f} {width:.4f}]
          /Group << /S /Transparency /CS /DeviceGray /I true /K false >>
          /Resources << /Shading << /Fade << /ShadingType 2
            /ColorSpace /DeviceGray /Coords [0 {width*.195:.4f} 0 {width*.45:.4f}]
            /Function << /FunctionType 2 /Domain [0 1] /C0 [.99] /C1 [0] /N 1 >>
            /Extend [true true] >> >> >> >>''')
        doc.update_stream(mask, b'/Fade sh')
        doc.xref_set_key(cover.xref, 'Resources/ExtGState/CoverFade',
            f'<< /Type /ExtGState /ca 1 /SMask << /S /Luminosity /G {mask} 0 R /BC [0] >> >>')
        doc.update_stream(xref, image.group(0) +
            f'\nq /CoverFade gs .027451 .101961 .219608 rg 0 0 {width:.4f} {width*.45:.4f} re f Q\n'.encode())
        # Save without garbage collection to preserve unrelated object IDs.
        with tempfile.TemporaryDirectory(dir=path.parent) as tmp:
            output = Path(tmp) / 'book.pdf'
            doc.save(output, garbage=0, deflate=True)
            output.replace(path)


def preview(path, png=False):
    with pdf.open(path) as doc:
        cover = doc[0]
        scale = 454 / cover.rect.width
        pix = cover.get_pixmap(matrix=pdf.Matrix(scale, scale), alpha=False)
        image = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
        assert image.size == (454, 454), image.size
    image.save(path.with_name('book-preview.webp'), quality=90, method=6)
    if png:
        image.save(path.with_name('book-preview.png'), optimize=True)


if __name__ == '__main__':
    for locale in ('', 'en', 'hy'):
        path = ROOT / locale / 'book.pdf'
        patch_cover(path)
        preview(path, png=not locale)
        print(f'{locale or "ru"}: cover fade and preview ready')
