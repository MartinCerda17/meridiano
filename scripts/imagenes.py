"""Prepara las imágenes que publica el atlas (Python 3 + Pillow).

python3 scripts/imagenes.py            convierte lo que falte
Las fotografías de museo nuevas se dejan en fuentes/epocas como JPG o PNG.
"""

from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageOps

root = Path(__file__).parent.parent
photos = root / "fuentes/epocas"
out = root / "docs/epocas"


def save(im, path, **options):
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, "WEBP", method=6, **options)


def museum(path):
    full, mini = out / (path.stem + ".webp"), out / "mini" / (path.stem + ".webp")
    if full.exists() and mini.exists():
        return
    im = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    im.thumbnail((1400, 1400), Image.LANCZOS)
    save(im, full, quality=80)
    # Portadas y galería: el lado corto llena tarjetas de 200 px en pantallas de alta densidad.
    k = 400 / min(im.size)
    if k < 1:
        im = im.resize([round(s * k) for s in im.size], Image.LANCZOS)
    save(im, mini, quality=76)


def earth():
    day, relief = root / "fuentes/tierra.webp", root / "fuentes/relieve.webp"
    if not day.exists():
        save(Image.open(root / "fuentes/earth.jpg").convert("RGB"), day, quality=86)
    if not relief.exists():
        # El relieve se usa como altura, así que no admite pérdida.
        save(Image.open(root / "fuentes/relieve.png").convert("L").convert("RGB"), relief, lossless=True)
    photo = root / "docs/fotos/chile.webp"
    if not photo.exists():
        source = next((root / "fuentes/photos").glob("Cuernos*"))
        save(Image.open(source).convert("RGB"), photo, quality=80)


with ThreadPoolExecutor() as pool:
    jobs = [pool.submit(earth)]
    jobs += [pool.submit(museum, p) for p in sorted(photos.glob("*")) if p.suffix in (".jpg", ".png")]
    for job in jobs:
        job.result()
