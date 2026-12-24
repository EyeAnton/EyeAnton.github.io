"""Сжать book.pdf: PNG без прозрачности → JPEG q90, большие картинки → ≤1400px q86.
python tools/shrink_pdf.py book.pdf book.pdf"""
import io, sys
import pymupdf
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
doc = pymupdf.open(src)
done = set()
for page in doc:
    for im in page.get_images(full=True):
        xref, smask = im[0], im[1]
        if xref in done or smask:
            continue
        done.add(xref)
        x = doc.extract_image(xref)
        img = Image.open(io.BytesIO(x["image"]))
        if img.mode in ("RGBA", "LA", "P") and "A" in img.getbands():
            continue
        img = img.convert("RGB")
        q = 90
        if max(img.size) > 1400:
            img.thumbnail((1400, 1400), Image.LANCZOS); q = 86
        buf = io.BytesIO(); img.save(buf, "JPEG", quality=q, optimize=True, progressive=True)
        if buf.tell() < len(x["image"]) * 0.9:
            page.replace_image(xref, stream=buf.getvalue())
out = io.BytesIO()
doc.save(out, garbage=4, deflate=True, clean=True)
open(dst, "wb").write(out.getvalue())
print(f"{src}: -> {len(out.getvalue())//1024} KB")
