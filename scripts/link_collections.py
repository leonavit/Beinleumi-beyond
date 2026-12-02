"""Theme tiles (המומלצים, ספורט בילוי ופנאי, some mall tiles) have no products of their own in the exports.
They are linked to matching products elsewhere in the catalogue: by tile, by sub-category or by a title pattern.
The rule is stored on the tile as `link` and resolved in lib/data.js (collectionItems)."""
import json, re, openpyxl
P = 'src/data/products.json'; d = json.load(open(P))
tile = lambda cat, title: next((x for x in d if x['category'] == cat and x['kind'] == 'collection' and x['title'].startswith(title)), None)
def mall(title): t = tile('mall', title); return t['id'] if t else None
LINKS = {
 ('leisure', 'סיורי אוכל'): {'subs': [['food', 'סיורים קולנריים']]},
 ('leisure', 'הנחות במעמד החיוב'): {'match': 'במעמד (ה)?חיוב'},
 ('leisure', 'ילדים ונוער באשמורת'): {'subs': [['shows', 'הצגות ילדים'], ['shows', 'מופעים לילדים ונוער']]},
 ('leisure', 'קורסי העשרה'): {'subs': [['shows', 'הרצאות'], ['food', 'קורסי בישול']]},
 ('picks', 'תכשיטים'): {'colls': [mall('תכשיטים')]},
 ('picks', 'מארזי יינות DELI VINO'): {'colls': [mall('מארזי יין')]},
 ('picks', 'תקשורת וסלולר'): {'colls': [mall('סלולרי'), mall('סמארטפונים'), mall('eSIM')]},
 ('picks', 'סמארטפונים מבית Partner'): {'colls': [mall('סמארטפונים')]},
 ('picks', 'הנחות במעמד החיוב'): {'match': 'במעמד (ה)?חיוב'},
 ('picks', 'מסורת באשמורת'): {'match': 'חנוכ'},
 ('picks', 'עוברים דירה עם אשמורת'): {'colls': [mall('ריהוט'), mall('לבית'), mall('מצעים')]},
 ('mall', 'עוברים דירה עם אשמורת'): {'colls': [mall('ריהוט'), mall('לבית'), mall('מצעים')]},
 ('mall', 'מארזי טיפוח מבית NK'): {'colls': [mall('טיפוח')]},
}
n = 0
for (cat, title), rule in LINKS.items():
    t = tile(cat, title)
    if not t: print('missing tile', cat, title); continue
    rule = {k: [c for c in v if c] if isinstance(v, list) else v for k, v in rule.items()}
    t['link'] = rule; n += 1
# CORELLE tile: the sheet has one CORELLE item (in אביזרי מטבח) — add it to the CORELLE tile.
corelle = tile('mall', 'צלחות CORELLE')
row = next(r for r in openpyxl.load_workbook('scripts/source/mall.xlsx', data_only=True).active.iter_rows(min_row=2, values_only=True) if 'קורל' in str(r[3]))
pid = f'mp-{row[2]}'
if not any(x['id'] == pid for x in d):
    price = float(str(row[6]).replace(',', '')) if row[6] not in (None, '') else None
    d.append({'id': pid, 'kind': 'product', 'category': 'mall', 'coll': corelle['id'], 'group': corelle.get('group'), 'icon': 'utensils',
              'subs': [corelle['title']], 'title': str(row[3]).strip(), 'short': '', 'price': int(price) if price else None, 'priceFrom': False,
              'img': None, 'source': row[7], 'order': 1999, 'ite': int(row[2]), 'dl': len(row[4] or '')})
    D = 'public/data/descriptions.json'; desc = json.load(open(D)); desc[pid] = (row[4] or '').strip()
    m = re.search(r'שווי שוק:?\s*([\d,]+)', row[4] or '');  d[-1].update({'market': int(m.group(1).replace(',', ''))} if m else {})
    json.dump(desc, open(D, 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(d, open(P, 'w'), ensure_ascii=False, separators=(',', ':'))
print('linked tiles', n)
