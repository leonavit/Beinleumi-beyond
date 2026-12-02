"""Illustrative images for shows (the client export has none): open-licence photos from Openverse
(CC0 / PDM / CC BY / CC BY-SA), picked by hand per genre — no identifiable people, no brands.
Downloads, centre-crops to square, writes 400/800 WebP, assigns round-robin per sub-category
and writes docs/image-credits.md. Items with the client's own image are never touched."""
import json, io, re, urllib.request, hashlib
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
UA = {'User-Agent': 'Mozilla/5.0 (beyond-greybox prototype; credits kept)'}
meta = json.load(open('/tmp/ov/meta.json')) | json.load(open('/tmp/ov/meta2.json'))
PICK = {
  'concert': ('concert', [0, 1, 2, 5, 7, 8, 9, 10, 11, 16, 17, 18, 21, 22, 23, 25]),
  'standup': ('standup', [6, 7, 8, 9, 10, 12, 13, 15, 25]),
  'theatre': ('theatre', [0, 1, 2, 4, 18, 19, 21, 22, 24, 25, 26, 27, 28]),
  'kids': ('kids', [0, 1, 3, 6, 7, 8, 9, 10, 12]),
  'lecture': ('lecture', [0, 1, 2, 3, 5, 7, 8, 9, 10, 12, 13]),
  'classical': ('classical', [0, 1, 2, 3, 5, 7, 10]),
  'hanukkah': ('hanukkah', [6, 2]),
}
pools = {k: [meta[src][i] for i in idx] for k, (src, idx) in PICK.items()}
pools['standup'].append(meta['concert'][3])
pools['classical'] += [meta['theatre'][i] for i in (20, 23, 29)]

def build(x):
    base = 'catalog/ov-' + hashlib.md5(x['id'].encode()).hexdigest()[:12]
    import os
    if os.path.exists(f'public/{base}-800.webp'): return x['id'], base
    try:
        raw = urllib.request.urlopen(urllib.request.Request(x['url'], headers=UA), timeout=40).read()
        im = Image.open(io.BytesIO(raw)).convert('RGB'); s = min(im.size)
        im = im.crop(((im.width - s) // 2, (im.height - s) // 2, (im.width - s) // 2 + s, (im.height - s) // 2 + s))
        for w in (400, 800): im.resize((w, w), Image.LANCZOS).save(f'public/{base}-{w}.webp', 'WEBP', quality=70, method=6)
        return x['id'], base
    except Exception as ex:
        print('FAIL', x['url'], ex); return x['id'], None
allx = {x['id']: x for p in pools.values() for x in p}
with ThreadPoolExecutor(8) as ex: built = dict(ex.map(build, allx.values()))
pools = {k: [x for x in v if built.get(x['id'])] for k, v in pools.items()}

SUB2POOL = {'הופעות': 'concert', 'בידור וסטנד אפ': 'standup', 'הצגות תיאטרון': 'theatre', 'הצגות ילדים': 'kids',
            'מופעים לילדים ונוער': 'kids', "מוזיקה קלאסית, ג'אז, בלט ומחול": 'classical', 'הרצאות': 'lecture'}
P = 'src/data/products.json'; d = json.load(open(P))
shows = sorted([x for x in d if x['category'] == 'shows'], key=lambda x: x['order'])
turn = {k: 0 for k in pools}; used = {}
for x in shows:
    if x.get('img') and not x.get('imgStock'): continue        # client image wins
    if x.get('imgSource', '').startswith('https://unsplash.com'): continue  # keep the approved trial picks
    pool = 'hanukkah' if re.search(r'חנוכ', x['title']) else next((SUB2POOL[s] for s in x['subs'] if s in SUB2POOL), 'concert')
    pick = pools[pool][turn[pool] % len(pools[pool])]; turn[pool] += 1
    x['img'] = built[pick['id']]; x['imgStock'] = True; x['imgSource'] = pick['foreign_landing_url']
    x['imgCredit'] = f"{pick.get('creator') or 'לא ידוע'} · {pick['license'].upper()} {pick.get('license_version') or ''}".strip()
    used[pick['id']] = pick
json.dump(d, open(P, 'w'), ensure_ascii=False, separators=(',', ':'))
lines = ['# Image credits — illustrative images for הצגות ומופעים', '',
         "The client's export has no images for shows. These open-licence photos (Openverse) are placeholders by genre, picked so that no identifiable people or brands appear. Replace them with the client's images when they are available.", '',
         '| Image | Creator | Licence | Source |', '|---|---|---|---|']
for x in used.values():
    lines.append(f"| {(x.get('title') or '—')[:60].replace('|', '/')} | {(x.get('creator') or '—').replace('|', '/')} | [{x['license'].upper()} {x.get('license_version') or ''}]({x.get('license_url') or ''}) | [{x['source']}]({x['foreign_landing_url']}) |")
lines += ['', 'Trial images (Unsplash licence): SOLSTARS, אלאדין.']
open('docs/image-credits.md', 'w').write('\n'.join(lines) + '\n')
print({k: len(v) for k, v in pools.items()}, 'assigned', sum(turn.values()), 'distinct', len(used))
