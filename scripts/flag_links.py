"""Flag items whose description sends the customer to an external link ("יש להיכנס לקישור המופיע מטה").
`ext: 'buy'` = no purchase on the site, the benefit is used via the link; `ext: 'info'` = a secondary link (branches, terms).
Run after any import: python3 scripts/flag_links.py"""
import json, re
P = 'src/data/products.json'
d = json.load(open(P)); desc = json.load(open('public/data/descriptions.json'))
pat = re.compile(r'קישור|לינק')
n = {'buy': 0, 'info': 0}
for x in d:
    x.pop('ext', None)
    if not pat.search(desc.get(x['id'], '')): continue
    nobuy = x['kind'] == 'product' and x.get('price') is None
    x['ext'] = 'buy' if nobuy else 'info'; n[x['ext']] += 1
json.dump(d, open(P, 'w'), ensure_ascii=False, separators=(',', ':'))
print(n)
