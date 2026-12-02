"""Import the real Ashmoret catalogue export (HTML) into src/data/*.json.

Usage:  python3 scripts/import_catalog.py path/to/ashmoret-catalog.html
Images are expected in public/catalog/<md5(url)[:12]>.jpg (see README / docs).

Two kinds of entries exist in the export:
  * product    — has a description (food deals, services, individual offers)
  * collection — no description; it is a sub-category landing tile with an image
                 (all of קניון המוצרים, הצגות ומופעים, part of the others)
"""
import hashlib, html, json, re, sys

SRC = sys.argv[1]
s = open(SRC, encoding='utf-8').read()

SECTION_TO_CAT = {'food': 'food', 'car': 'finance', 'mall': 'mall', 'shows': 'shows', 'sport': 'leisure', 'recommended': 'picks'}
CAT_META = {
    'food': ('מתחם האוכל', 'cat-food'),
    'finance': ('רכב ביטוח ופיננסיים', 'cat-finance'),
    'mall': ('קניון המוצרים', 'cat-mall'),
    'shows': ('הצגות ומופעים', 'cat-shows'),
    'leisure': ('ספורט בילוי ופנאי', 'cat-leisure'),
    'picks': ('המומלצים שלנו', 'cat-picks'),
}
# Food sub-categories in the export → names from the client's category file
FOOD_SUB = {'סיורים': 'סיורים קולנריים', 'קורסי בישול ואפייה': 'קורסי בישול'}

# קניון המוצרים: 43 sub-categories consolidated into 5 groups (UX proposal — requires approval)
MALL_GROUPS = [
    ('electric', 'מוצרי חשמל', 'plug', [
        ('למטבח', ['מיקרוגלים וטוסטרים', 'תנורי אפייה ואייר פרייר', "פלאנצ'ות, כיריים ופלטה חשמלית", 'קומקומים ומיחמים', 'בלנדרים', 'מיקסרים ומצנמים', 'קפה ומקציף', 'מכונות ברד, גלידה וקרח', 'גרילים וטאבונים']),
        ('לבית', ['מקררים ומקפיאים', 'מכונות כביסה, מייבשים ומדחי כלים', 'מאווררים ומזגנים', 'מפזרי חום', 'שואבי אבק']),
    ]),
    ('electronics', 'אלקטרוניקה וסלולר', 'smartphone', [
        (None, ['טלוויזיות', 'רמקולים', 'מקרני קול', 'מחשבים, טאבלטים ומסכים', 'סלולרי, אוזניות ואביזרים', '*סמארטפונים מבית Partner', 'eSIM למגוון יעדים בעולם']),
    ]),
    ('home', 'בית ומטבח', 'sofa', [
        (None, ['אביזרי מטבח ובישול', 'סירים ומחבתות', 'צלחות CORELLE מבית קורנינג לכל אירוח וחג- הצלחות החזקות בעולם!', 'ARCOSTEEL', 'Food Appeal', 'לבית', 'מצעים, שמיכות, מגבות ומפות', 'ניקיון הבית, שמפו וכביסה', 'ריהוט לבית ולמשרד', 'השקייה וגינון', '*עוברים דירה עם אשמורת']),
    ]),
    ('fashion', 'אופנה, טיפוח ומתנות', 'gem', [
        (None, ['תכשיטים', 'ארנקים, תיקים ומזוודות', 'ביגוד והנעלה (נעלי HOKA)', 'טיפוח לשיער, לפנים ולגוף', 'מארזי טיפוח מבית NK COLLECTION', 'מארזי יין, קוקטליים ושוקולדים']),
    ]),
    ('kids', 'ילדים, פנאי ורכב', 'baby', [
        (None, ['תינוקות', 'העשרה, משחקים ויצירה', 'ציוד לבית ספר ולגן', 'ספורט בילוי ופנאי', 'מוצרים לרכב']),
    ]),
]

def clean_title(t):
    return re.sub(r'^\*\s*', '', t).strip()

sections = [(m.start(), m.group(1)) for m in re.finditer(r'<h2 id="(\w+)">', s)]
items = []
for i, (pos, sid) in enumerate(sections):
    end = sections[i + 1][0] if i + 1 < len(sections) else len(s)
    for n, b in enumerate(re.findall(r'<div class="p">(.*?)</small></div>', s[pos:end], re.S)):
        title = html.unescape(re.search(r'<h3>(.*?)</h3>', b, re.S).group(1)).strip()
        divs = [html.unescape(x).strip() for x in re.findall(r'<div>(.*?)</div>', b, re.S)]
        img = (re.search(r'<img src="(.*?)"', b) or [None, ''])[1]
        desc = html.unescape((re.search(r'<pre>(.*?)</pre>', b, re.S) or [None, ''])[1]).strip()
        ite = (re.search(r'ite_item=(\d+)', b) or [None, ''])[1]
        price, price_from = None, False
        m = re.search(r'(החל מ|מחיר):\s*([\d,.]+)', divs[1] if len(divs) > 1 else '')
        if m:
            price = float(m.group(2).replace(',', ''))
            price = int(price) if price.is_integer() else price
            price_from = m.group(1) == 'החל מ'
        cat = SECTION_TO_CAT[sid]
        subs = []
        if divs and divs[0]:
            for part in divs[0].split(' / '):
                top = part.split(' > ')[0].strip()
                top = FOOD_SUB.get(top, top)
                if top not in subs:
                    subs.append(top)
        lines = [l.strip() for l in desc.splitlines() if l.strip()]
        head = re.sub(r'\W', '', title)[:14]
        short = next((l for l in lines if re.sub(r'\W', '', l)[:14] != head and len(l) > 12 and not l.endswith(':')), '')
        items.append({
            'id': f'{cat}-{ite}',
            'kind': 'product' if (desc or sid == 'food') else 'collection',
            'category': cat,
            'subs': subs,
            'title': clean_title(title),
            'rawTitle': title,
            'short': (short[:110] + '…') if len(short) > 110 else short,
            'desc': desc,
            'price': price,
            'priceFrom': price_from,
            'img': f"catalog/{hashlib.md5(img.encode()).hexdigest()[:12]}" if img else '',  # base name; -400/-800.webp built by scripts/build_images.py
            'source': f'https://www.ashmoret-itu.co.il/product.aspx?ite_item={ite}' if ite else '',
            'order': n,
            'ite': int(ite) if ite else 0,
        })

# Assign mall groups
title_to_group = {}
for gid, gname, gicon, secs in MALL_GROUPS:
    for sname, titles in secs:
        for t in titles:
            title_to_group[t] = (gid, sname)
for it in items:
    if it['category'] == 'mall':
        g = title_to_group.get(it['rawTitle'])
        if not g:
            raise SystemExit(f"mall item without group: {it['rawTitle']}")
        it['group'], it['groupSection'] = g

cats = []
for slug, (name, icon) in CAT_META.items():
    mine = [i for i in items if i['category'] == slug]
    subs = []
    for i in mine:
        for sname in i['subs']:
            if sname not in subs:
                subs.append(sname)
    cat = {'slug': slug, 'name': name, 'icon': icon, 'subs': subs,
           'counts': {'products': sum(i['kind'] == 'product' for i in mine), 'collections': sum(i['kind'] == 'collection' for i in mine)}}
    if slug == 'mall':
        cat['groups'] = [{'id': g, 'name': n, 'icon': ic, 'sections': [s for s, _ in secs]} for g, n, ic, secs in MALL_GROUPS]
    cats.append(cat)

for it in items:
    it.pop('rawTitle')
json.dump(items, open('src/data/products.json', 'w'), ensure_ascii=False, indent=1)
json.dump(cats, open('src/data/categories.json', 'w'), ensure_ascii=False, indent=1)
print(len(items), 'items;', {c['slug']: c['counts'] for c in cats})
