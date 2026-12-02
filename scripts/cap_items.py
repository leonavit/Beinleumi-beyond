"""Keep at most N products per sub-category (claude.ai artifact preview holds max 512 files).
Priority: referenced by demo data (orders/wallet/notifications) → has image → has price → original order.
Usage: python3 scripts/cap_items.py 10 food shows mall"""
import json, re, glob, sys
N, cats = int(sys.argv[1]), set(sys.argv[2:])
P = 'src/data/products.json'; d = json.load(open(P))
ref = set()
for f in glob.glob('src/data/*.json'):
    if not f.endswith(('products.json', 'categories.json')): ref |= set(re.findall(r'"([a-z]+-\d+)"', open(f).read()))
def subs_of(x): return [x['coll']] if x.get('coll') else (x['subs'] or ['—'])
def score(x): return (x['id'] not in ref, not x.get('img'), x.get('price') is None and not any(p['opts'] for p in x.get('perfs', [])), x['order'])
keep, count, dropped = [], {}, []
for x in sorted(d, key=lambda x: (x['category'], score(x))):
    if x['category'] not in cats or x['kind'] != 'product' or x['id'] in ref:
        keep.append(x); [count.__setitem__((x['category'], s), count.get((x['category'], s), 0) + 1) for s in subs_of(x) if x['category'] in cats and x['kind'] == 'product']; continue
    ks = [(x['category'], s) for s in subs_of(x)]
    if all(count.get(k, 0) < N for k in ks):
        keep.append(x); [count.__setitem__(k, count.get(k, 0) + 1) for k in ks]
    else: dropped.append(x['id'])
keep.sort(key=lambda x: (x['category'], x['order']))
json.dump(keep, open(P, 'w'), ensure_ascii=False, separators=(',', ':'))
D = 'public/data/descriptions.json'; desc = json.load(open(D))
json.dump({k: v for k, v in desc.items() if k not in set(dropped)}, open(D, 'w'), ensure_ascii=False, separators=(',', ':'))
print('dropped', len(dropped), {k: v for k, v in sorted(count.items())})
