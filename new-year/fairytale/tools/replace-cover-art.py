"""Replace the shared cover/spread #8 illustration with a native 2K JPEG.

Run: python replace-cover-art.py path/to/cover.jpg
Preserves artwork bytes, existing PDF titles, seamless gradient, all story
text and the remaining nine spreads. Produces cover and spread #8 WebP previews.
Requires PyMuPDF/Pillow. Source images 0.jpg and 8.jpg intentionally match.
"""
from pathlib import Path
import importlib.util
import sys
import tempfile
import shutil
import subprocess
import pymupdf as pdf
from PIL import Image,ImageChops

ROOT=Path(__file__).resolve().parent.parent
ART=ROOT.parent/'book-studio'/'art'


def as_image(page,scale):
    p=page.get_pixmap(matrix=pdf.Matrix(scale,scale),alpha=False)
    return Image.frombytes('RGB',(p.width,p.height),p.samples)


def render_previews(path,cover_preview,lang):
    cover_preview.preview(path,png=not lang)
    with pdf.open(path) as doc:
        cover=doc[0]; retina=as_image(cover,908/cover.rect.width)
        assert retina.size==(908,908)
        retina.save(path.parent/'book-preview-908.webp',quality=85,method=6)
        spread=doc[8]; img=as_image(spread,1200/spread.rect.width)
    # Match the original overlay renderer on Mac, preserving the exact
    # typographic rendering of the other nine existing overlay spreads.
    if sys.platform=='darwin' and shutil.which('swift'):
        with tempfile.TemporaryDirectory() as tmp:
            subprocess.run(['swift',str(ROOT/'tools'/'render-overlay-book.swift'),str(path),tmp],check=True)
            with Image.open(Path(tmp)/'08.png') as rendered:
                img=rendered.convert('RGB')
    assert img.size==(1200,600)
    img.save(path.parent/'overlay-book'/'08.webp',quality=85,method=6)


def install(src):
    with Image.open(src) as im:
        if im.format!='JPEG' or im.mode!='RGB' or im.size!=(2048,2048):
            raise ValueError('A native 2048×2048 RGB JPEG is required')
    raw=src.read_bytes()
    spec=importlib.util.spec_from_file_location('cover_preview',ROOT/'tools'/'fix-cover-gradient.py')
    cover_preview=importlib.util.module_from_spec(spec);spec.loader.exec_module(cover_preview)
    for lang in ('','en','hy'):
        path=ROOT/lang/'book.pdf'
        with tempfile.TemporaryDirectory(dir=path.parent) as tmp:
            dst=Path(tmp)/'book.pdf'
            with pdf.open(path) as doc:
                if len(doc)!=11:
                    raise ValueError('Unexpected page count')
                cover=doc[0]; spread=doc[8]
                xref=cover.get_images()[0][0]
                if spread.get_images()[0][0]!=xref:
                    raise ValueError('Shared cover illustration not found')
                # Retain same XObject, resource names, every page stream,
                # existing text layers and continuous PDF cover gradient.
                doc.update_stream(xref,raw,compress=False)
                doc.xref_set_key(xref,'Filter','/DCTDecode')
                doc.xref_set_key(xref,'DecodeParms','null')
                doc.xref_set_key(xref,'Width','2048')
                doc.xref_set_key(xref,'Height','2048')
                doc.save(dst,garbage=4,deflate=True)
            with pdf.open(path) as before,pdf.open(dst) as after:
                assert len(before)==len(after)==11
                for i,(a,b) in enumerate(zip(before,after)):
                    assert a.rect==b.rect and a.get_text()==b.get_text()
                    if i not in (0,8):
                        assert as_image(a,2).tobytes()==as_image(b,2).tobytes()
                    elif i==8:
                        a0,b0=as_image(a,2),as_image(b,2)
                        left=(0,0,a0.width//2-1,a0.height)
                        assert ImageChops.difference(a0.crop(left),b0.crop(left)).getbbox() is None
                assert after[0].get_images()[0][0]==after[8].get_images()[0][0]
                for i in (0,8):
                    img=after[i].get_images()[0]
                    assert img[2:4]==(2048,2048)
                    assert after.xref_stream_raw(img[0])==raw
                assert b'/CoverFade gs' in after.xref_stream(after[0].get_contents()[0])
            dst.replace(path)
        render_previews(path,cover_preview,lang)
        print(lang or 'ru','ready',path.stat().st_size)
    for name in ('0.jpg','8.jpg'):(ART/name).write_bytes(raw)


if __name__=='__main__':install(Path(sys.argv[1]))
