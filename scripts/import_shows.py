"""Import "הצגות ומופעים" from the client's export (scripts/source/shows.txt).
Each show → product with performances (date · city · venue · time) and, per performance,
ticket options (variant × club/reduced price). Replaces the old 11 sub-category tiles.
Usage: python3 scripts/import_shows.py scripts/source/shows.txt"""
import json, re, sys
from collections import OrderedDict

lines = open(sys.argv[1], encoding='utf-8').read().splitlines()
HEAD = re.compile(r'^(.*?)\s*#(\d{6})$')
SECTION = re.compile(r'^(.+?) \((\d+)\)$')
DATE = re.compile(r'^(\d\d)/(\d\d)/(\d{4}) · (.*?) · (.*?)(?: בשעה (\d\d:\d\d))?\s*(\(אפשרויות לא נטענו\))?$')
OPT = re.compile(r'^\s*•\s*(.*?)\s*[–-]\s*(?:כרטיס\s+)?(מועדון|מוזל)\s*:\s*₪\s*([\d.,]+)\s*$')
OPT_PLAIN = re.compile(r'^\s*•\s*(.*?)\s*:\s*₪\s*([\d.,]+)\s*$')
BULLET = re.compile(r'^\s*•\s*(.*?)\s*:\s*₪\s*(\S+)\s*$')

def classify(name, price):
    """Scraped option name → (variant, tier, price). Seen formats:
    'רמה 1 – מועדון', 'כרטיס – לא מסומנים - מחיר מוזל', 'כרטיס – 16' (club) / 'כרטיס – 16 -' (reduced)."""
    if (m := re.match(r'^(.*?)\s*[–-]\s*(?:מחיר\s+|כרטיס\s+)?(מועדון|מוזל)$', name)):
        v, t = m.group(1), m.group(2)
    elif (m := re.match(r'^(.*?) – \d+( -)?$', name)):
        v, t = m.group(1), 'מוזל' if m.group(2) else 'מועדון'
    else:
        return (name, None, price)
    v = re.sub(r'^כרטיס – לא מסומנים$', 'כרטיס', v.strip())
    return (v, 'club' if t == 'מועדון' else 'reduced', price)

PRICE = re.compile(r'^(?:החל מ|מחיר):\s*([\d.,]+)\s*₪')

items, order, section, cur, perf = OrderedDict(), 0, None, None, None
started = False
for raw in lines:
    line = raw.rstrip()
    if not started:
        if SECTION.match(line) and not line.startswith('\t'): started = True
        else: continue
    m = SECTION.match(line)
    if m and not line.startswith('\t') and not HEAD.match(line):
        section = m.group(1); continue
    m = HEAD.match(line)
    if m:
        title, ite = m.group(1).strip(), int(m.group(2))
        featured = title.startswith('*')
        title = title.lstrip('* ').strip()
        if ite in items:
            cur = None; items[ite]['subs'].append(section) if section not in items[ite]['subs'] else None
            continue
        order += 1
        cur = items[ite] = {'ite': ite, 'title': title, 'featured': featured, 'subs': [section], 'order': order,
                            'listed': None, 'perfs': [], 'desc': ''}
        perf = None; continue
    if cur is None or line == 'דף המוצר' or not line.strip(): continue
    if (m := PRICE.match(line)): cur['listed'] = float(m.group(1).replace(',', '')); continue
    if (m := DATE.match(line)):
        d, mo, y, city, venue, time, missing = m.groups()
        perf = {'date': f'{y}-{mo}-{d}', 'city': city.strip(), 'venue': venue.strip(' -'), 'time': time or '', 'raw': [], 'missing': bool(missing)}
        cur['perfs'].append(perf); continue
    if line.startswith('אפשרויות המחיר נקראו'): continue
    if (m := BULLET.match(line)):
        if perf is None:
            perf = {'date': '', 'city': '', 'venue': '', 'time': '', 'raw': [], 'missing': False}; cur['perfs'].append(perf)
        perf['raw'].append(classify(m.group(1), m.group(2))); continue
    if line.lstrip().startswith('•'): continue
    cur['desc'] = (cur['desc'] + '\n' + line.strip()).strip()

def num(s):
    try: v = float(s.replace(',', ''))
    except ValueError: return None
    return int(v) if v == int(v) else v

def clean(raw):
    """Group by variant; scraped rows are sometimes shifted, so per variant the club price
    is the lowest club price and the reduced price the highest reduced price."""
    by = OrderedDict()
    for variant, tier, price in raw:
        v, p = variant.lstrip('* ').strip(), num(price)
        if not p or v.startswith('הערות'): continue
        by.setdefault(v, {'club': [], 'reduced': [], None: []})[tier].append(p)
    out = []
    for vi, (v, t) in enumerate(by.items()):
        club, red, plain = min(t['club'], default=None), max(t['reduced'], default=None), t[None]
        if club and red and club > red: club, red = red, club
        if club and red and club == red and len(t['reduced']) == 1 and len(t['club']) == 1: red = None
        label = '' if v in ('כרטיס',) and len(by) == 1 else v
        if club: out.append({'id': f'v{vi}-club', 'variant': label, 'tier': 'club', 'price': club})
        if red: out.append({'id': f'v{vi}-reduced', 'variant': label, 'tier': 'reduced', 'price': red})
        for k, p in enumerate(dict.fromkeys(plain)): out.append({'id': f'v{vi}-std{k}', 'variant': label, 'tier': None, 'price': p})
    return out

products, descs, stats = [], {}, {'shows': 0, 'perfs': 0, 'perfs_est': 0, 'no_price': 0}
for it in items.values():
    if not it['perfs'] and not it['desc']: continue  # category redirects (e.g. 'חורף חם באשמורת')
    perfs = []
    first_loaded = next((clean(p['raw']) for p in it['perfs'] if clean(p['raw'])), [])
    for p in it['perfs']:
        opts, est = clean(p['raw']), False
        if not opts and first_loaded: opts, est = first_loaded, True
        perfs.append({k: p[k] for k in ('date', 'city', 'venue', 'time')} | {'opts': opts, **({'est': True} if est else {})})
        stats['perfs_est'] += est
    perfs.sort(key=lambda x: (x['date'] or '9999', x['time']))
    for i, p in enumerate(perfs):
        p['id'] = f'p{i}'
        for o in p['opts']: o = o  # ids are per perf; product-level ids are composed in data.js
    if not any(p['opts'] for p in perfs):
        stats['no_price'] += 1
    clubs = [o['price'] for p in perfs for o in p['opts'] if o['tier'] in ('club', None)]
    m = re.search(r'זכאות:\s*עד\s*(\d+)\s*כרטיסים', it['desc']); cm = re.search(r'(\d+)\s*כרטיסים\s*-\s*במחיר מועדון', it['desc'])
    pid = f'shows-{it["ite"]}'
    descs[pid] = it['desc']
    products.append({
        'id': pid, 'kind': 'product', 'category': 'shows', 'subs': it['subs'], 'title': it['title'],
        'short': ' · '.join(x for x in (perfs[0]['city'], perfs[0]['venue']) if x) if perfs else '',
        'price': min(clubs) if clubs else (it['listed'] and num(str(it['listed']))), 'priceFrom': len(set(clubs)) > 1,
        'img': None, 'source': f'https://www.ashmoret-itu.co.il/product.aspx?ite_item={it["ite"]}',
        'order': it['order'], 'ite': it['ite'], 'featured': it['featured'], 'dl': len(it['desc']),
        'perfs': perfs, **({'maxQty': int(m.group(1))} if m else {}), **({'clubMax': int(cm.group(1))} if cm else {}),
    })
    stats['shows'] += 1; stats['perfs'] += len(perfs)

# merge into catalogue
P = 'src/data/products.json'; allp = json.load(open(P, encoding='utf-8'))
allp = [x for x in allp if x['category'] != 'shows'] + products
json.dump(allp, open(P, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
D = 'public/data/descriptions.json'; d = json.load(open(D, encoding='utf-8'))
d = {k: v for k, v in d.items() if not k.startswith('shows-')} | descs
json.dump(d, open(D, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
C = 'src/data/categories.json'; cats = json.load(open(C, encoding='utf-8'))
subs = list(OrderedDict.fromkeys(s for p in products for s in p['subs']))
for c in cats:
    if c['slug'] == 'shows': c['subs'] = subs; c['counts'] = {'products': len(products), 'collections': 0}
json.dump(cats, open(C, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print(stats, subs)
