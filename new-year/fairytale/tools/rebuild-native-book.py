"""Install QA-approved native JPEGs, preserving text and source masters.

python rebuild-native-book.py /path/to/accepted (files 2,3,4,5,6,7,9,10.jpg)
Full print book.pdf retains native 2048px JPEGs byte-for-byte. book-web.pdf
is a separate high-quality 1200px (305 PPI) presentation derivative: no print
source is downsampled. Existing text layers, dimensions and gradient survive.
Overlay previews are 1200×600 / 2400×1200 with high-quality WebP encoding.
Dependencies: PyMuPDF/Pillow, optionally existing Swift PDFKit renderer on Mac.
"""
from pathlib import Path
from io import BytesIO
import sys,tempfile,subprocess,shutil
import pymupdf as pdf
from PIL import Image,ImageChops
ROOT=Path(__file__).resolve().parent.parent
ART=ROOT.parent/'book-studio'/'art'
TARGET=(2,3,4,5,6,7,9,10)
ALL=(0,1,*TARGET)


def as_image(page,scale=2):
    px=page.get_pixmap(matrix=pdf.Matrix(scale,scale),alpha=False)
    return Image.frombytes('RGB',(px.width,px.height),px.samples)


def install_jpeg(doc,xref,raw,size):
    doc.update_stream(xref,raw,compress=False)
    doc.xref_set_key(xref,'Filter','/DCTDecode')
    doc.xref_set_key(xref,'DecodeParms','null')
    doc.xref_set_key(xref,'Width',str(size))
    doc.xref_set_key(xref,'Height',str(size))


def make_web_jpeg(raw):
    with Image.open(BytesIO(raw)) as image:
        image=image.convert('RGB').resize((1200,1200),Image.Resampling.LANCZOS)
        result=BytesIO();image.save(result,format='JPEG',quality=90,subsampling=1,optimize=True)
        return result.getvalue()


def verify(before,after,expected_size,raws,changed):
    with pdf.open(before) as a,pdf.open(after) as b:
        assert len(a)==len(b)==11
        assert a.metadata==b.metadata
        for i,(p,q) in enumerate(zip(a,b)):
            assert p.rect==q.rect and p.get_text()==q.get_text(), (i,'text/layout')
            if i not in changed:
                assert as_image(p).tobytes()==as_image(q).tobytes(), (i,'unchanged page')
            elif i:
                x,y=as_image(p),as_image(q);left=(0,0,x.width//2-1,x.height)
                assert ImageChops.difference(x.crop(left),y.crop(left)).getbbox() is None, (i,'text region')
            art=q.get_images()[0]
            assert art[2:4]==(expected_size,expected_size), (i,art[2:4])
            assert b.xref_stream_raw(art[0])==raws[0 if i==8 else i], (i,'encoded master changed')
        assert b[0].get_images()[0][0]==b[8].get_images()[0][0], 'cover reuse lost'
        assert b'/CoverFade gs' in b.xref_stream(b[0].get_contents()[0]), 'cover gradient lost'


def render_overlays(path):
    for width,folder,qs,indices in ((1200,'overlay-book',85,TARGET),(2400,'overlay-book-2x',84,range(1,11))):
        out=path.parent/folder;out.mkdir(exist_ok=True)
        if sys.platform=='darwin' and shutil.which('swift'):
            with tempfile.TemporaryDirectory() as tmp:
                subprocess.run(['swift',str(ROOT/'tools'/'render-overlay-book.swift'),str(path),tmp,str(width)],check=True)
                for i in indices:
                    with Image.open(Path(tmp)/f'{i:02}.png') as im:
                        assert im.size==(width,width//2)
                        im.convert('RGB').save(out/f'{i:02}.webp',quality=qs,method=6)
        else:
            with pdf.open(path) as doc:
                for i in indices:
                    p=doc[i]; im=as_image(p,width/p.rect.width); assert im.size==(width,width//2)
                    im.save(out/f'{i:02}.webp',quality=qs,method=6)


def main(src):
    masters={}
    for i in ALL:
        path=(src if i in TARGET else ART)/f'{i}.jpg'
        with Image.open(path) as im:
            assert im.format=='JPEG' and im.mode=='RGB' and im.size==(2048,2048), path
        masters[i]=path.read_bytes()
    web_masters={i:make_web_jpeg(raw) for i,raw in masters.items()}
    for lang in ('','en','hy'):
        path=ROOT/lang/'book.pdf'
        with tempfile.TemporaryDirectory(dir=path.parent) as tmp:
            full=Path(tmp)/'book.pdf'; web=Path(tmp)/'book-web.pdf'
            with pdf.open(path) as doc:
                for i in TARGET:install_jpeg(doc,doc[i].get_images()[0][0],masters[i],2048)
                doc.save(full,garbage=4,deflate=True)
            verify(path,full,2048,masters,TARGET)
            with pdf.open(full) as doc:
                for i in ALL:install_jpeg(doc,doc[i].get_images()[0][0],web_masters[i],1200)
                doc.save(web,garbage=4,deflate=True)
            verify(full,web,1200,web_masters,range(11))
            full.replace(path);web.replace(path.with_name('book-web.pdf'))
        render_overlays(path)
        print(lang or 'ru','full',path.stat().st_size,'web',path.with_name('book-web.pdf').stat().st_size,flush=True)
    for i in TARGET:(ART/f'{i}.jpg').write_bytes(masters[i])

if __name__=='__main__':main(Path(sys.argv[1]))
