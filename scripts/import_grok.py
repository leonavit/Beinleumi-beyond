"""Fill the empty / thin sub-categories from the supplementary sheet (scripts/source/grok-items.csv)
and its images (scripts/source/grok-images/<NN>-<title>.<ext>, NN = CSV data row).

Rows whose "מקור נתונים" starts with "אתר אשמורת" are real Ashmoret benefits (ids <category>-<ite> / mp-<ite>).
Rows from "מחקר רשת" are businesses found on the web, not club benefits: their club price is an estimate.
They get ids <category>-w<NN> and `webItem: true`.
Items that are already in the catalogue (same ite) are skipped.

Usage: python3 scripts/import_grok.py
"""
import csv, json, os, re, glob
from PIL import Image

P, D = 'src/data/products.json', 'public/data/descriptions.json'
prods = json.load(open(P)); desc = json.load(open(D))
by_ite = {p.get('ite') for p in prods if p.get('ite')}
by_id = {p['id'] for p in prods}
rows = list(csv.DictReader(open('scripts/source/grok-items.csv', encoding='utf-8-sig')))

LEISURE = {'קוראים ונהנים': 'leisure-265827', 'ספרים וכתבי עת': 'leisure-247819', 'אתרים ופארקים': 'leisure-247864', 'מוזיאונים': 'leisure-249558'}
KIDS_PLAYS = {'איה פלוטו', 'הבאגיס', 'אבא של עמליה', 'האוצר מתחת לגשר'}
num = lambda s: int(s.replace(',', '')) if s and re.sub(r'[,\s]', '', s).isdigit() else None
next_order = {}
for p in prods: next_order[p['category']] = max(next_order.get(p['category'], 0), p.get('order') or 0)

def clean(t):
    t = (t or '').strip()
    if t.startswith('(אין תיאור'): return ''
    t = re.sub(r'\s*המארז כולל את \d+ (?:ה)?\S+ הבאים:\s*(?:\S.*?\.\.\.)?$', '', t)  # cut-off list intro
    t = re.sub(r'\s*\.\.\.$', '', t)
    return t.strip()

def options(raw):
    opts, notes = [], []
    for i, seg in enumerate([s.strip() for s in (raw or '').split(';') if s.strip()]):
        m = re.match(r'(.*?)\s*מועדון\s*([\d,]+)\s*/\s*מוזל\s*([\d,]+)\s*(\(.*\))?$', seg)
        if m:
            label = m.group(1).strip(' -–') or 'כניסה'
            extra = (m.group(4) or '').strip('() ')
            if extra and 'אזלו' not in extra: label = f'{label} ({extra})'
            opts.append((label, num(m.group(2)), num(m.group(3))))
        elif 'לא מוצג' not in seg and 'מחיר מועדון' not in seg:
            notes.append(seg)
    return opts, notes

def image(n, pid):
    f = glob.glob(f'scripts/source/grok-images/{n:02d}-*')
    if not f: return None
    im = Image.open(f[0]); im.load()
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA'); bg = Image.new('RGB', im.size, (255, 255, 255)); bg.paste(im, mask=im.split()[3]); im = bg
    else:
        im = im.convert('RGB')
    name = f'gk-{pid}'
    for w, q in ((800, 74),):  # the site only uses -800
        c = im.copy(); c.thumbnail((w, w), Image.LANCZOS); c.save(f'public/catalog/{name}-{w}.webp', 'WEBP', quality=q, method=6)
    return f'catalog/{name}'

added, skipped = [], []
for n, r in enumerate(rows, 1):
    cat_he, sub, title = r['קטגוריה'], r['תת-קטגוריה'], r['שם פריט'].strip()
    m = re.search(r'ite_item=(\d+)', r['קישור למקור']); ite = int(m.group(1)) if m else None
    web = not r['מקור נתונים'].startswith('אתר אשמורת')
    if ite and ite in by_ite: skipped.append((n, title, 'כבר באתר')); continue
    if cat_he == 'ספורט בילוי ופנאי': cat, extra = 'leisure', {'subs': [], 'coll': LEISURE[sub]}
    elif cat_he == 'קניון המוצרים': cat, extra = 'mall', {'coll': 'mall-270058', 'group': 'home', 'icon': 'utensils', 'subs': ['Food Appeal']}
    elif cat_he == 'מתחם האוכל': cat, extra = 'food', {'subs': ['קורסי בישול']}
    else:
        cat = 'shows'; subs = ['מופעים לילדים ונוער'] + (['הצגות ילדים'] if any(k in title for k in KIDS_PLAYS) else [])
        extra = {'subs': subs, 'featured': False, 'perfs': []}
    pid = f'mp-{ite}' if cat == 'mall' else (f'{cat}-w{n:02d}' if web else f'{cat}-{ite}')
    if pid in by_id: skipped.append((n, title, 'מזהה קיים')); continue
    reg, club = num(r['מחיר רגיל']), num(r['מחיר למועדון'])
    opts, notes = options(r['אופציות'])
    body = clean(r['תיאור'])
    text = '\n'.join([title, body] + notes).strip()
    short = re.split(r'(?<=[.!?])\s', body)[0][:110] if body else ''
    item = {'id': pid, 'kind': 'product', 'category': cat, **extra, 'title': title, 'short': short,
            'price': club, 'priceFrom': r['מחיר מ-'] == 'כן' or len(opts) > 1, 'img': image(n, pid),
            'source': r['קישור למקור'], 'order': next_order[cat] + 1, 'ite': ite, 'dl': len(text)}
    next_order[cat] += 1
    if reg and club and reg > club and not opts: item['market'] = reg
    if opts:
        item['opts'] = [o for i, (l, c, red) in enumerate(opts) for o in ([{'id': f'v{i}-club', 'variant': l, 'tier': 'club', 'price': c}]
                        + ([{'id': f'v{i}-reduced', 'variant': l, 'tier': 'reduced', 'price': red}] if red and red != c else []))]
        item['price'] = min(o['price'] for o in item['opts'])
    if club is None and not opts: item['ext'] = 'info'
    if web: item.update({'webItem': True, 'ext': 'info'})
    if not item['img']: del item['img']; item['icon'] = item.get('icon') or 'chef-hat'
    prods.append(item); desc[pid] = text; by_id.add(pid); added.append((n, pid, title))

json.dump(prods, open(P, 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(desc, open(D, 'w'), ensure_ascii=False, separators=(',', ':'))
print(f'added {len(added)}, skipped {len(skipped)}')
for s in skipped: print('  skip', s)
