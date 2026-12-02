"""Build responsive catalogue images: public/catalog/<hash>-400.webp and -800.webp.

Usage: python3 scripts/build_images.py <dir-with-original-downloads>
Originals are named <md5(url)[:12]> (as written by the download step).
"""
import os, sys
from PIL import Image

src, out = sys.argv[1], 'public/catalog'
os.makedirs(out, exist_ok=True)
for f in os.listdir(out):
    os.remove(os.path.join(out, f))
total = 0
for name in sorted(os.listdir(src)):
    im = Image.open(os.path.join(src, name)); im.load()
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA'); bg = Image.new('RGB', im.size, (255, 255, 255)); bg.paste(im, mask=im.split()[3]); im = bg
    else:
        im = im.convert('RGB')
    for w, q in ((400, 72), (800, 74)):
        c = im.copy(); c.thumbnail((w, w), Image.LANCZOS)
        p = f'{out}/{name}-{w}.webp'; c.save(p, 'WEBP', quality=q, method=6); total += os.path.getsize(p)
print(f'{len(os.listdir(out))} files, {total/1e6:.1f} MB')
