import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
Image.MAX_IMAGE_PIXELS = 200_000_000

src, out, idout = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
only = set(sys.argv[4].split(',')) if len(sys.argv) > 4 else None
wanted = lambda name: only is None or name in only
out.mkdir(parents=True, exist_ok=True)
idout.mkdir(parents=True, exist_ok=True)

PAINTINGS = {
    'forge': ('forge.jpg', (0.0, 0.0, 0.64, 1.0), (900, 1600)),
    'ribera': ('ribera.jpg', (0.014, 0.012, 0.986, 1.0), (700, 1200)),
    'zurbaran': ('zurbaran.jpg', (0.0, 0.0, 1.0, 0.9), (700, 1200)),
    'athens': ('athens.jpg', (0.07, 0.03, 0.93, 0.79), (900, 1600)),
    'botticelli': ('botticelli.jpg', (0.0, 0.0, 1.0, 1.0), (900, 1600)),
    'rembrandt': ('rembrandt.jpg', (0.0, 0.0, 1.0, 1.0), (900, 1600)),
    'jerome': ('jerome.jpg', (0.0, 0.0, 1.0, 1.0), (900, 1600)),
}
DRAWINGS = {
    'water': ('water.jpg', (0.055, 0.085, 0.945, 0.915), (900, 1600), 0.88),
    'birds': ('birds.jpg', (0.02, 0.0, 0.98, 1.0), (800,), 0.88),
    'atlanticus': ('atlanticus.png', (0.03, 0.03, 0.97, 0.97), (900, 1600), 0.84),
}

def crop(im, box):
    w, h = im.size
    return im.crop((round(box[0] * w), round(box[1] * h), round(box[2] * w), round(box[3] * h)))

def sized(im, width):
    if im.width <= width:
        return im
    return im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)

def ink(gray, radius, gain, gamma, thresh=0.93):
    l = np.asarray(gray, dtype=np.float32) / 255
    bg = np.asarray(gray.filter(ImageFilter.GaussianBlur(radius)), dtype=np.float32) / 255
    a = np.clip((thresh - l / np.maximum(bg, 0.05)) * gain, 0, 1) ** gamma
    rgba = np.zeros((*a.shape, 4), dtype=np.uint8)
    rgba[..., :3] = 255
    rgba[..., 3] = (a * 255).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')

def report(path):
    print(f'{path.name:32} {path.stat().st_size / 1024:7.1f} KB')

for name, (file, box, widths) in PAINTINGS.items():
    if not wanted(name):
        continue
    im = crop(Image.open(src / file).convert('RGB'), box)
    for w in widths:
        p = out / f'{name}-{w}.webp'
        sized(im, w).save(p, 'WEBP', quality=70, method=6)
        report(p)

for name, (file, box, widths, thresh) in DRAWINGS.items():
    if not wanted(name):
        continue
    im = crop(Image.open(src / file).convert('RGB'), box)
    for w in widths:
        s = sized(im, w)
        p = out / f'{name}-paper-{w}.webp'
        s.save(p, 'WEBP', quality=68, method=6)
        report(p)
        p = out / f'{name}-ink-{w}.webp'
        ink(s.convert('L'), max(8, w / 60), 5.5, 0.85, thresh).save(p, 'WEBP', quality=72, method=6, alpha_quality=80)
        report(p)

for name in ('stirner', 'voltaire'):
    if not wanted(name):
        continue
    im = Image.open(src.parent / 'avatars-in' / f'{name}.png').convert('L')
    big = im.resize((im.width * 2, im.height * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 80, 2))
    p = idout / f'{name}-ink.webp'
    ink(big, 30, 3.2, 0.9).save(p, 'WEBP', lossless=True)
    report(p)
    p = idout / f'{name}.png'
    im.save(p, optimize=True)
    report(p)
