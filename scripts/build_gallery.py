"""Product photo galleries (product page slider). Square-crops the originals in scripts/source/gallery/<id>-<n>.jpg
to public/catalog/gal-<id>-<n>-800.webp and writes `gallery` on the product in src/data/products.json.

Demo: mp-270856 (LG StanbyME 2) — LG Electronics press photos (Flickr LGEPR, CC BY 2.0), found via Openverse.
Usage: python3 scripts/build_gallery.py
"""
import json, glob, re
from PIL import Image

CREDITS = {
    'mp-270856': [
        ('LG Electronics (LGEPR) · CC BY 2.0', 'https://www.flickr.com/photos/32985045@N08/54368045548'),
        ('LG Electronics (LGEPR) · CC BY 2.0', 'https://www.flickr.com/photos/32985045@N08/54368025404'),
        ('LG Electronics (LGEPR) · CC BY 2.0', 'https://www.flickr.com/photos/32985045@N08/54368025399'),
    ],
}
P = 'src/data/products.json'
prods = json.load(open(P))
for pid, credits in CREDITS.items():
    files = sorted(glob.glob(f'scripts/source/gallery/{pid}-*.jpg'), key=lambda f: int(re.search(r'-(\d+)\.jpg$', f).group(1)))
    gal = []
    for f, (credit, src) in zip(files, credits):
        n = re.search(r'-(\d+)\.jpg$', f).group(1)
        im = Image.open(f).convert('RGB'); w, h = im.size; s = min(w, h)
        im = im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s)).resize((800, 800), Image.LANCZOS)
        im.save(f'public/catalog/gal-{pid}-{n}-800.webp', 'WEBP', quality=78, method=6)
        gal.append({'img': f'catalog/gal-{pid}-{n}', 'credit': credit, 'source': src})
    p = next(x for x in prods if x['id'] == pid)
    p['gallery'] = gal; p['img'] = gal[0]['img']
    for k in ('imgStock', 'imgWeb', 'imgCredit', 'imgSource'): p.pop(k, None)
json.dump(prods, open(P, 'w'), ensure_ascii=False, separators=(',', ':'))
print('ok', list(CREDITS))
