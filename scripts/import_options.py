"""Import purchase options (variants × club/reduced price) from the client's
"products with more than one option" export (text) into src/data/products.json.
Usage: python3 scripts/import_options.py scripts/options-source.txt"""
import json, re, sys, difflib
src = open(sys.argv[1], encoding='utf-8').read().splitlines()
TIERS = (('מוזל', 'reduced'), ('מועדון', 'club'))
SUFFIX = re.compile(r'\s*(כולל משלוח עד הבית|כולל משלח עד הבית|כולל הובלה והתקנה)\s*')

def parse():
    items, cur = [], None
    for raw in src:
        line = raw.strip()
        if not line or line in ('לעמוד', 'תמונה', 'מוצר', 'אופציות', 'קישור') or line.startswith('מוצרים עם'):
            continue
        if re.fullmatch(r'\d{5,7}', line):
            cur['ite'] = int(line); continue
        m = re.fullmatch(r'(.*?)\s*—\s*([\d.,]+)\s*₪', line)
        if m and cur:
            cur['raw'].append((m.group(1).strip(), float(m.group(2).replace(',', ''))))
            continue
        cur = {'title': line, 'raw': []}; items.append(cur)
    return items

def split(name):
    tier = None
    for word, key in TIERS:
        if re.search(rf'(^|[\s\-])(מחיר\s+)?{word}\s*$', name):
            tier = key
            name = re.sub(rf'\s*-?\s*(מחיר\s+)?{word}\s*$', '', name).strip(' -')
            break
    return SUFFIX.sub(' ', name).strip(' -'), tier

def tidy(names, title):
    """Short, distinct variant labels: drop a long prefix shared by all variants,
    and drop a lone label that only repeats the product title."""
    uniq = list(dict.fromkeys(names))
    if len(uniq) > 1:
        words = [n.split() for n in uniq]
        k = 0
        while all(len(w) > k + 1 for w in words) and len({w[k] for w in words}) == 1: k += 1
        if len(' '.join(words[0][:k])) > 12:
            return {n: ' '.join(w[k:]) for n, w in zip(uniq, words)}
        return {n: n for n in uniq}
    n = uniq[0]
    return {n: '' if n and difflib.SequenceMatcher(None, n, title).ratio() > 0.5 else n}

def build(it):
    rows = [(*split(name), price) for name, price in it['raw']]
    label = tidy([r[0] for r in rows], it['title'])
    variants = {}
    for name, tier, price in rows:
        v = label[name]
        if re.fullmatch(r'\d+', v): v = f'{v} מגשים'
        variants.setdefault(v, []).append((tier, price))
    opts = []
    for vi, (v, prices) in enumerate(variants.items()):
        for tier, price in prices:
            opts.append({'id': f'v{vi}-{tier or "std"}', 'variant': v, 'tier': tier,
                         'price': int(price) if price == int(price) else price})
    return opts

items = parse()
p = 'src/data/products.json'
products = json.load(open(p, encoding='utf-8'))
by_ite = {x.get('ite'): x for x in products}
missing, converted = [], []
for it in items:
    x = by_ite.get(it.get('ite'))
    if not x: missing.append((it.get('ite'), it['title'])); continue
    x['opts'] = build(it)
    if x['kind'] != 'product': converted.append(x['id']); x['kind'] = 'product'
    club = [o['price'] for o in x['opts'] if o['tier'] in ('club', None)]
    x['price'] = min(club or [o['price'] for o in x['opts']])
    x['priceFrom'] = len({o['price'] for o in x['opts'] if o['tier'] in ('club', None)}) > 1
json.dump(products, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('parsed', len(items), 'matched', len(items) - len(missing), 'missing', missing, 'collections→products', converted)
