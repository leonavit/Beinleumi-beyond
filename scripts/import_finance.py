"""Import רכב ביטוח ופיננסיים from the client's export (scripts/source/finance.txt) into the existing tiles.
The export's descriptions include the site's navigation; it is stripped.
Single-benefit tiles (כלל ביטוח דירה / רכב, הפניקס smart) become products themselves."""
import json, re
lines = open('scripts/source/finance.txt', encoding='utf-8').read().splitlines()
HEAD = re.compile(r'^(.*?)\s*#(\d{6})$'); SECTION = re.compile(r'^(.+?) \((\d+)\)$')
CHROME = set('''אשראי אשמורת|פתיחת חשבון|מגזיןאשמורתo|הסתדרות המורים|טעינת כרטיס|סל קניות|ביונד|החשבון שלי|התנתק|חיפוש באתר|חיפוש חכם|מתחם האוכל|רכב ופיננסים|קניון המוצרים|אשמורת סקול|הצגות ומופעים|ספורט בילוי ופנאי|תיירות ונופש|הטבות חו"ל באשמורת|אשראי אשמורת משתלם יותר|אופנה וטיפוח|המומלצים שלנו|אשמורת BEYOND|רוכשים ומוקירים|פרטים אישיים|ההזמנות שלי|המועדפים שלי|התקציבים שלי|עקבו אחרינו באינסטגרם|עקבו אחרינו בפייסבוק|תקנון|מדיניות פרטיות|מדיניות ביטולים|צור קשר|רכישה בטוחה|רכישה מאובטחת בטכנולוגית SSL|2344*|מרכז מידע מכירות שירות ותפעול|דף המוצר|הטבה ללא מחיר|קישור חיצוני|לפרטים נוספים'''.split('|'))
SEC2TILE = {'ייעוץ משכנתא': 'ייעוץ משכנתא', 'פיננסים': 'פיננסים והלוואות', 'הלוואות': 'הלוואות', 'ביטוח › ביטוחי דירה': 'ביטוח',
            'ביטוח › ביטוחי רכב': 'ביטוח', 'ביטוח › ביטוחי נסיעות': 'ביטוח', 'רכבים': 'רכבים', 'דיור מוגן': 'אשמורת זה בית',
            'עיגול לטובה': 'עיגול לטובה', 'אריחים אחרים בקטגוריה הראשית': 'אשמורת זה בית'}
items, sec, cur, started = {}, None, None, False
for raw in lines:
    line = raw.strip()
    if not started:
        started = bool(SECTION.match(line) and line.startswith('ייעוץ')); 
        if not started: continue
    if (m := SECTION.match(line)) and not HEAD.match(line): sec = m.group(1); cur = None; continue
    if (m := HEAD.match(line)):
        ite = int(m.group(2)); title = m.group(1).lstrip('* ').strip()
        cur = items.setdefault(ite, {'ite': ite, 'title': title, 'sec': sec, 'body': [], 'ext': False}); cur['_seen'] = cur.get('_seen', 0) + 1; continue
    if cur is None or cur.get('_seen', 1) > 1: continue
    if line == 'קישור חיצוני': cur['ext'] = True
    if not line or line in CHROME or line.startswith(('•', 'שלום ', 'לקבלת', 'למימוש ההטבה ולפרטים', 'קישור ל', 'לינק ', 'שימו לב:', 'חברי אשמורת יקרים', 'במידה ותמסרו')): continue
    if line.startswith('\t') or raw.startswith('\t'): continue
    if line == cur['title']: continue
    cur['body'].append(line)
P = 'src/data/products.json'; d = json.load(open(P)); D = 'public/data/descriptions.json'; desc = json.load(open(D))
tiles = {x['title']: x for x in d if x['category'] == 'finance' and x['kind'] == 'collection'}
by_ite = {x.get('ite'): x for x in d if x['category'] == 'finance'}
made, conv, per = 0, 0, {}
for it in items.values():
    text = '\n'.join(dict.fromkeys(it['body'])).strip()
    if it['ite'] in by_ite:                                  # existing tile that is really a single benefit
        x = by_ite[it['ite']]
        if x['kind'] == 'collection' and x['title'] not in SEC2TILE.values():
            x['kind'] = 'product'; x['price'] = None; x['coll'] = tiles['ביטוח']['id']; x['subs'] = ['ביטוח']
            desc[x['id']] = text; x['dl'] = len(text); conv += 1
        continue
    tile = tiles.get(SEC2TILE.get(it['sec'], ''))
    if not tile or per.get(tile['id'], 0) >= 10: continue
    per[tile['id']] = per.get(tile['id'], 0) + 1
    pid = f'fin-{it["ite"]}'
    d.append({'id': pid, 'kind': 'product', 'category': 'finance', 'coll': tile['id'], 'subs': [tile['title']], 'title': it['title'], 'short': '',
              'price': None, 'priceFrom': False, 'img': None, 'icon': {'ביטוח': 'shield-check', 'רכבים': 'car', 'הלוואות': 'landmark', 'ייעוץ משכנתא': 'house',
              'פיננסים והלוואות': 'piggy-bank', 'עיגול לטובה': 'heart-handshake', 'אשמורת זה בית': 'home'}.get(tile['title'], 'badge-percent'),
              'source': f'https://www.ashmoret-itu.co.il/product.aspx?ite_item={it["ite"]}', 'order': 2000 + made, 'ite': it['ite'],
              'dl': len(text), **({'ext': 'buy'} if it['ext'] or 'קישור' in text else {})})
    desc[pid] = text or 'ההטבה ממומשת באתר בית העסק. הפרטים המלאים יוצגו מהמערכת.'
    d[-1]['dl'] = len(desc[pid]); made += 1
json.dump(d, open(P, 'w'), ensure_ascii=False, separators=(',', ':')); json.dump(desc, open(D, 'w'), ensure_ascii=False, separators=(',', ':'))
print('imported', made, 'converted tiles', conv, per)

# --- post-fixes (idempotent) ---
d = json.load(open(P)); desc = json.load(open(D))
tiles = {x['title']: x for x in d if x['category'] == 'finance' and x['kind'] == 'collection'}
ASSIGN = {267470: 'פיננסים והלוואות', 269961: 'ייעוץ משכנתא', 262216: 'ביטוח', 270424: 'אשמורת זה בית', 264544: 'אשמורת זה בית', 266750: 'עיגול לטובה'}
for x in d:
    if x['category'] != 'finance' or x['kind'] != 'product': continue
    if x.get('ite') in ASSIGN: t = tiles[ASSIGN[x['ite']]]; x['coll'] = t['id']; x['subs'] = [t['title']]
    t = desc.get(x['id'], '')
    t = '\n'.join(l for l in t.splitlines() if 'אתם עומדים לעזוב' not in l and 'אינו אחראי על זמינות' not in l).strip()
    if not t: t = f"{x['title']}.\nההטבה ממומשת באתר בית העסק דרך הקישור הייעודי לחברי המועדון."
    desc[x['id']] = t; x['dl'] = len(t); x.setdefault('ext', 'buy')
json.dump(d, open(P, 'w'), ensure_ascii=False, separators=(',', ':')); json.dump(desc, open(D, 'w'), ensure_ascii=False, separators=(',', ':'))
print('post-fixes applied')
