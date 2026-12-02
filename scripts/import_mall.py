"""Import קניון המוצרים products from the client's sheet (scripts/source/mall.xlsx) into the
existing mall sub-category tiles (collections). Columns: קבוצה, תת-קטגוריה, מק"ט, שם פריט, תיאור, מחיר/ים, מחיר מ-, קישור.
Usage: python3 scripts/import_mall.py "גרילים וטאבונים" ["מקררים" …]   (no args = all sub-categories)"""
import json, re, sys, openpyxl
SHEET2TILE = {
 'בלנדרים': 'בלנדרים', 'מיקסרים': 'מיקסרים ומצנמים', 'ברד': 'מכונות ברד, גלידה וקרח', 'מיקרוגלים וטוסטרים': 'מיקרוגלים וטוסטרים',
 'קומקומים ומיחמים': 'קומקומים ומיחמים', 'תנורי אפייה ואייר פרייר': 'תנורי אפייה ואייר פרייר', 'גרילים וטאבונים': 'גרילים וטאבונים',
 "פלאנצ'ות": "פלאנצ'ות, כיריים ופלטה חשמלית", 'מקררים': 'מקררים ומקפיאים', 'כביסה': 'מכונות כביסה, מייבשים ומדחי כלים',
 'מאווררים': 'מאווררים ומזגנים', 'מפזרי חום': 'מפזרי חום', 'שואבי אבק': 'שואבי אבק', 'טלוויזיות': 'טלוויזיות', 'רמקולים': 'רמקולים',
 'מקרני קול': 'מקרני קול', 'מחשבים': 'מחשבים, טאבלטים ומסכים', 'סמארטפונים פרטנר': 'סמארטפונים מבית Partner',
 'סלולרי': 'סלולרי, אוזניות ואביזרים', 'eSIM': 'eSIM למגוון יעדים בעולם', 'אביזרי מטבח ובישול': 'אביזרי מטבח ובישול',
 'סירים ומחבתות': 'סירים ומחבתות', 'ARCOSTEEL': 'ARCOSTEEL', 'קפה': 'קפה ומקציף', 'ניקיון': 'ניקיון הבית, שמפו וכביסה',
 'מצעים': 'מצעים, שמיכות, מגבות ומפות', 'ריהוט': 'ריהוט לבית ולמשרד', 'לבית': 'לבית', 'השקייה וגינון': 'השקייה וגינון',
 'ביגוד והנעלה': 'ביגוד והנעלה (נעלי HOKA)', 'ארנקים ותיקים': 'ארנקים, תיקים ומזוודות', 'תכשיטים': 'תכשיטים',
 'טיפוח': 'טיפוח לשיער, לפנים ולגוף', 'מארזי יין ושוקולד': 'מארזי יין, קוקטליים ושוקולדים', 'תינוקות': 'תינוקות',
 'משחקים והעשרה': 'העשרה, משחקים ויצירה', 'ציוד לבית ספר ולגן': 'ציוד לבית ספר ולגן', 'ספורט בילוי ופנאי': 'ספורט בילוי ופנאי',
 'מוצרים לרכב': 'מוצרים לרכב',
}
TILEICON = {'בלנדרים': 'cup-soda', 'מיקסרים ומצנמים': 'chef-hat', 'מכונות ברד, גלידה וקרח': 'ice-cream-cone', 'מיקרוגלים וטוסטרים': 'microwave',
 'קומקומים ומיחמים': 'coffee', 'תנורי אפייה ואייר פרייר': 'cooking-pot', 'גרילים וטאבונים': 'flame', "פלאנצ'ות, כיריים ופלטה חשמלית": 'flame-kindling',
 'מקררים ומקפיאים': 'refrigerator', 'מכונות כביסה, מייבשים ומדחי כלים': 'washing-machine', 'מאווררים ומזגנים': 'fan', 'מפזרי חום': 'heater',
 'שואבי אבק': 'wind', 'טלוויזיות': 'tv', 'רמקולים': 'speaker', 'מקרני קול': 'audio-lines', 'מחשבים, טאבלטים ומסכים': 'laptop',
 'סמארטפונים מבית Partner': 'smartphone', 'סלולרי, אוזניות ואביזרים': 'headphones', 'eSIM למגוון יעדים בעולם': 'globe',
 'אביזרי מטבח ובישול': 'utensils', 'סירים ומחבתות': 'cooking-pot', 'ARCOSTEEL': 'utensils-crossed', 'קפה ומקציף': 'coffee',
 'ניקיון הבית, שמפו וכביסה': 'spray-can', 'מצעים, שמיכות, מגבות ומפות': 'bed-double', 'ריהוט לבית ולמשרד': 'sofa', 'לבית': 'lamp',
 'השקייה וגינון': 'sprout', 'ביגוד והנעלה (נעלי HOKA)': 'shirt', 'ארנקים, תיקים ומזוודות': 'briefcase', 'תכשיטים': 'gem',
 'טיפוח לשיער, לפנים ולגוף': 'sparkles', 'מארזי יין, קוקטליים ושוקולדים': 'wine', 'תינוקות': 'baby', 'העשרה, משחקים ויצירה': 'puzzle',
 'ציוד לבית ספר ולגן': 'backpack', 'ספורט בילוי ופנאי': 'bike', 'מוצרים לרכב': 'car'}
args = sys.argv[1:]
LIMIT = int(args[args.index('--limit') + 1]) if '--limit' in args else None
if '--limit' in args: i = args.index('--limit'); del args[i:i + 2]
EXCEPT = set(args[args.index('--except') + 1:]) if '--except' in args else set()
if '--except' in args: args = args[:args.index('--except')]
only = set(args) or (set(SHEET2TILE) - EXCEPT if EXCEPT else set())
rows = list(openpyxl.load_workbook('scripts/source/mall.xlsx', data_only=True).active.iter_rows(min_row=2, values_only=True))
P = 'src/data/products.json'; d = json.load(open(P))
D = 'public/data/descriptions.json'; desc = json.load(open(D))
tiles = {x['title']: x for x in d if x['category'] == 'mall' and x['kind'] == 'collection'}
cats = json.load(open('src/data/categories.json')); groups = {g['id']: g for g in next(c for c in cats if c['slug'] == 'mall')['groups']}
num = lambda s: (lambda v: int(v) if v == int(v) else v)(float(str(s).replace(',', '')))
LINE = re.compile(r'^(.*?)\s*—\s*₪\s*([\d.,]+)\s*$')
SUFFIX = re.compile(r'\s*[-–]?\s*(כולל משלוח[^—]*|משלוח עד הבית|בפריקת מדרכה)$')

def opts_of(raw, title):
    out = []
    for line in str(raw or '').splitlines():
        if (m := LINE.match(line.strip())): out.append((m.group(1).strip(), num(m.group(2))))
    if len(out) <= 1: return None
    names = [SUFFIX.sub('', n).strip() for n, _ in out]
    return [{'id': f'v{i}', 'variant': n, 'tier': None, 'price': p} for i, (n, (_, p)) in enumerate(zip(names, out))]

done, missing, order = {}, set(), 0
for grp, sub, sku, title, dsc, prices, pfrom, link in rows:
    if only and sub not in only: continue
    if LIMIT and sum(1 for v in done.values() if v['coll'] == tiles.get(SHEET2TILE.get(sub, ''), {}).get('id')) >= LIMIT and f'mp-{sku}' not in done: continue
    tile = tiles.get(SHEET2TILE.get(sub, ''))
    if not tile: missing.add(sub); continue
    pid = f'mp-{sku}'
    if pid in done:                       # same SKU in two sub-categories
        done[pid]['subs'].append(tile['title']) if tile['title'] not in done[pid]['subs'] else None; continue
    order += 1
    o = opts_of(prices, title)
    price = num(pfrom) if pfrom not in (None, '') else (min(x['price'] for x in o) if o else None)
    done[pid] = {'id': pid, 'kind': 'product', 'category': 'mall', 'coll': tile['id'], 'group': tile.get('group'),
                 'icon': TILEICON.get(tile['title']) or groups.get(tile.get('group'), {}).get('icon', 'package'), 'subs': [tile['title']], 'title': str(title).strip(),
                 'short': '', 'price': price, 'priceFrom': bool(o and len({x['price'] for x in o}) > 1), 'img': None,
                 'source': link, 'order': 1000 + order, 'ite': int(sku), 'dl': len(dsc or ''), **({'opts': o} if o else {})}
    desc[pid] = (dsc or '').strip()
    m = re.search(r'שווי שוק:?\s*([\d,]+)', dsc or '')
    if m: done[pid]['market'] = num(m.group(1))
targets = {tiles[SHEET2TILE[s]]['id'] for s in (only or SHEET2TILE) if SHEET2TILE.get(s) in tiles}
keep = [x for x in d if not (x['id'] in done or (x['id'].startswith('mp-') and x.get('coll') in targets))]
json.dump(keep + list(done.values()), open(P, 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(desc, open(D, 'w'), ensure_ascii=False, separators=(',', ':'))
print('imported', len(done), 'unmapped', missing)
