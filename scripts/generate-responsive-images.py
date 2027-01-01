"""Rebuild static derivatives from the official public files, with Pillow (WebP).

Run once on a machine with Pillow after changing an original; commit the WebP
files and JSON manifest together. This is not part of the Pages deployment.
"""
import hashlib
import io
import json
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
TARGET = PUBLIC / "media" / "optimized"
TARGET.mkdir(parents=True, exist_ok=True)
manifest = {}
posts = json.loads((ROOT / "data/blogPosts.json").read_text())

def derivative(url, widths, *, crop=False, quality=83, lossless=False):
    with Image.open(PUBLIC / url.lstrip("/")) as raw:
        im = ImageOps.exif_transpose(raw)
        im = im.convert("RGBA" if ("A" in im.getbands() or "transparency" in im.info) else "RGB")
        if crop:
            # Same square viewport as background-size:244% auto; position:13% 56%.
            side = im.width / 2.44
            x, y = (im.width - side) * .13, (im.height - side) * .56
            im = im.crop((round(x), round(y), round(x+side), round(y+side)))
        result = []
        for w in sorted({min(w, im.width) for w in widths}):
            size = (w, max(1, round(w * im.height / im.width)))
            resized = im.resize(size, Image.Resampling.LANCZOS)
            encoded = io.BytesIO()
            resized.save(encoded, "WEBP", quality=quality, method=6, lossless=lossless)
            data = encoded.getvalue()
            name = f"{Path(url).stem}-{w}-{hashlib.sha256(data).hexdigest()[:10]}.webp"
            (TARGET / name).write_bytes(data)
            result.append({"width": w, "file": name})
        manifest[url] = result

def editorial_media(value):
    if isinstance(value, list):
        for v in value: yield from editorial_media(v)
    elif isinstance(value, dict):
        for k,v in value.items():
            if k in ("featuredImage","image","src") and isinstance(v,str) and v.startswith("/") and Path(v).suffix.lower() in (".webp",".png",".jpg",".jpeg"):
                yield v
            elif isinstance(v,(list,dict)): yield from editorial_media(v)

for url in sorted(set(editorial_media(posts))):
    derivative(url, [400, 640, 832, 1200, 1664])
derivative("/logo_techway_semslogan_transparent.png", [120, 192, 240, 384, 576], lossless=True)
for name in ("luluzinha.jpg", "tech.webp"):
    derivative("/illustrations/agentes/" + name, [128, 240, 400, 560, 700])
for name in ("bento-referencia.webp", "clara-referencia.webp"):
    derivative("/illustrations/agentes/" + name, [96, 160, 240, 320], crop=True, quality=88)
for url in ("/logo_movi.png","/logo_salao.jpeg"):
    derivative(url, [64,128,192], quality=90)
(ROOT / "data/responsiveImages.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2)+"\n")
print(f"{len(manifest)} source images, {sum(map(len,manifest.values()))} variants")
