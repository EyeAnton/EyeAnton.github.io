"""Losslessly optimize published fairy-tale book/letter PDFs and PNG previews.

Requires PyMuPDF and Pillow. Deliberately never re-encodes lossy JPEG/WebP,
video, or audio, and does not touch source art. Only keep verified smaller
files. For PDF, no text or page pixel may change; for PNG, preserve exact
IHDR/ancillary chunks and RGBA values.
"""
from pathlib import Path
from io import BytesIO
import hashlib
import struct
import tempfile
import zlib
import pymupdf as pdf
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent


def chunks(data):
    assert data[:8] == b'\x89PNG\r\n\x1a\n'
    i = 8
    while i < len(data):
        size = struct.unpack('>I', data[i:i+4])[0]
        kind, payload = data[i+4:i+8], data[i+8:i+8+size]
        yield kind, payload, data[i:i+size+12]
        i += size+12
    assert i == len(data)


def optimize_pdf(path):
    original_bytes = path.stat().st_size
    with tempfile.TemporaryDirectory(dir=path.parent) as tmp:
        dst = Path(tmp) / path.name
        with pdf.open(path) as doc:
            # Exact JPEG duplicates can be referenced by the same XObject.
            # Keep their encoded DCT data and all dictionary values unchanged.
            jpeg_images = {}
            duplicate = {}
            for xref in range(1, doc.xref_length()):
                if (doc.xref_get_key(xref,'Subtype') == ('name','/Image')
                    and doc.xref_get_key(xref,'Filter') == ('name','/DCTDecode')):
                    stream = doc.xref_stream_raw(xref)
                    dictionary = tuple(sorted((k,doc.xref_get_key(xref,k)) for k in doc.xref_get_keys(xref)))
                    key = (hashlib.sha256(stream).digest(),dictionary)
                    first = jpeg_images.setdefault(key,xref)
                    if first != xref:
                        duplicate[xref] = first
            for page in doc:
                for im in page.get_images():
                    xref,name = im[0],im[7]
                    if xref in duplicate:
                        doc.xref_set_key(page.xref,f'Resources/XObject/{name}',f'{duplicate[xref]} 0 R')

            # Lossless PNG-style filtering substantially improves RGB PDF
            # image compression, particularly those wrapped in ASCII85.
            for xref in range(1,doc.xref_length()):
                if (doc.xref_get_key(xref,'Subtype') != ('name','/Image')
                    or doc.xref_get_key(xref,'BitsPerComponent') != ('int','8')
                    or doc.xref_get_key(xref,'Filter')[1] not in ('/FlateDecode','[/ASCII85Decode/FlateDecode]')):
                    continue
                raw = doc.xref_stream(xref)
                w = int(doc.xref_get_key(xref,'Width')[1]); h = int(doc.xref_get_key(xref,'Height')[1])
                channels = len(raw)//(w*h)
                if channels not in (1,3) or len(raw) != w*h*channels:
                    continue
                encoded = BytesIO()
                Image.frombytes({1:'L',3:'RGB'}[channels],(w,h),raw).save(encoded,format='PNG',optimize=True)
                predicted = b''.join(payload for kind,payload,_ in chunks(encoded.getvalue()) if kind == b'IDAT')
                direct = zlib.compress(raw,9)
                if len(predicted) < len(direct):
                    best = predicted
                    params = f'<< /Predictor 15 /Columns {w} /Colors {channels} /BitsPerComponent 8 >>'
                else:
                    best,params = direct,'null'
                if len(best) >= len(doc.xref_stream_raw(xref)):
                    continue
                doc.update_stream(xref,best,compress=False)
                doc.xref_set_key(xref,'Filter','/FlateDecode')
                doc.xref_set_key(xref,'DecodeParms',params)
                assert doc.xref_stream(xref) == raw, f'Image mismatch: {path}:{xref}'
            doc.save(dst,garbage=4,deflate=True)
        if dst.stat().st_size >= original_bytes:
            return 0
        # Structural checks plus every rendered pixel at 144 dpi. This also
        # guards the PDF gradient and confirms no changed line breaks/text.
        with pdf.open(path) as before, pdf.open(dst) as after:
            assert len(before)==len(after) and before.metadata==after.metadata
            for a,b in zip(before,after):
                assert a.rect==b.rect and a.get_text()==b.get_text()
                assert a.get_pixmap(matrix=pdf.Matrix(2,2)).samples==b.get_pixmap(matrix=pdf.Matrix(2,2)).samples
                # Native decoded pixel data and image placement each agree.
                ai=a.get_image_info(hashes=True); bi=b.get_image_info(hashes=True)
                assert [(i['bbox'],i['width'],i['height'],i['digest']) for i in ai]==[(i['bbox'],i['width'],i['height'],i['digest']) for i in bi]
        saving=original_bytes-dst.stat().st_size
        dst.replace(path)
        return saving


def optimize_png(path):
    data=path.read_bytes(); original=list(chunks(data)); encoded=BytesIO()
    with Image.open(path) as im:
        before=im.convert('RGBA').tobytes()
        im.save(encoded,format='PNG',optimize=True)
    candidate=list(chunks(encoded.getvalue()))
    # Leave ICC/EXIF/palette/transparency and all extra chunks untouched.
    for kind in (b'IHDR',b'PLTE',b'tRNS'):
        if [p for k,p,_ in original if k==kind] != [p for k,p,_ in candidate if k==kind]:
            return 0
    parts=[]; seen=False
    for kind,payload,block in original:
        if kind==b'IDAT':
            if not seen:
                parts.extend(b for k,p,b in candidate if k==b'IDAT');seen=True
        else:
            parts.append(block)
    new=data[:8]+b''.join(parts)
    if len(new)>=len(data):return 0
    with Image.open(BytesIO(new)) as im:
        assert im.convert('RGBA').tobytes()==before
    path.write_bytes(new)
    return len(data)-len(new)


if __name__=='__main__':
    total=0
    for lang in ('','en','hy'):
        for name in ('book.pdf','letter.pdf'):
            path=ROOT/lang/name
            old=path.stat().st_size
            saved=optimize_pdf(path);total+=saved
            print(f'{path.relative_to(ROOT)}: {old:,} -> {path.stat().st_size:,} ({saved:,} saved)',flush=True)
    for name in ('book-preview.png','letter-example.png','box_top.png','box_bottom.png','box_hole.png','star.png'):
        path=ROOT/name;old=path.stat().st_size
        saved=optimize_png(path);total+=saved
        print(f'{name}: {old:,} -> {path.stat().st_size:,} ({saved:,} saved)',flush=True)
    print(f'Total: {total:,} bytes saved',flush=True)
