# Reference Audit — Beyond Phase 1 Greybox (v2)

Source: Google Drive folder supplied 29.11.2026 (30 screenshots) of the existing system's
customer configurations: **Bezeq (B-kef)**, **Sheba**, **Leumi**, **Cellcom**, **Vaad Darom**, plus generic wallet screens.
Screenshots are private and are **not** copied into this repository or the public build.

## Audience note (01.12.2026)
Beyond targets **bank customers**, not employees. Reference elements tied to employee committees (מידע לעובד, אז מה מגיע לי?, committee members, employee rights) were removed from the prototype even where confirmed in references.

## Key finding
All configurations share one simple template. v1 of the prototype was far denser than the system it will be built on,
so v2 was rebuilt to the reference structure: fewer elements per card, no badges/discounts/favorites, plain rows and tiles.

## Reference log
| File | Population | What it shows |
|------|-----------|---------------|
| בזק - דף בית | Bezeq | Header (logo, text links, search, app QR, home, cart); right personal menu; hero; "לפי קטגוריות" icon tiles; left promo slot |
| בזק - אמצע דף בית | Bezeq | Product carousels ("הכי חדש", "בא לי הצגה והופעה"): image + title + "לפרטים ורכישה"; help card |
| בזק - דף בית בלי סלוט שמאל / בלי סלוטים | Bezeq | Slot configurations — main content expands |
| בזק - סלוט שמאל | Bezeq | Left promo column |
| בזק - מסך קטגוריה (1, 2) | Bezeq | Back arrow + title; 4-col cards: image, title, 2-line text, "החל מ-₪X", "לרכישה" |
| בזק - עמוד מוצר (עליון, תחתון) | Bezeq | Gallery + thumbs, title bar, description, price-type rows with qty select, accordions (תוקף מימוש / הערות / התקשרות לספק), sticky "סה״כ לתשלום" + "הוספה לסל" / "קנו עכשיו" |
| בזק - מסך מרכז מידע לעובד / מסך מרכז מידע לעובד | Bezeq | 2-col image tiles with icon badge (כללים וזכויות, ביטוחים, הלוואות, קרן סיוע הדדי) |
| בזק - פוטר דף בית | Bezeq | "אז מה מגיע לי?" icon tiles; dark 3-column footer (כל ההטבות / הזכויות שלי / פרופיל אישי) + social |
| בזק - המבורגר | Bezeq | Mobile menu |
| שיבא - דף בית / סלוט שמאל / המבורגר | Sheba | Same pattern; image tiles with label overlay in left slot ("חדש באתר", "מבצעי השבוע") |
| שיבא - מסך קטגוריה | Sheba | Alternative list layout: thumb, title, price, chevron; "מיון" / "סינון" buttons |
| לאומי - דף בית (+ אמצעי) | Leumi | Text-only right menu; "החוויות שלנו" left slot; button row under hero |
| סלקום - דף בית - פיד | Cellcom | Feed of posts (tag, text, image, likes); committee members; albums |
| סלקום - ארנק סלקום | Cellcom | Wallet-scoped catalogue grid |
| סלקום - מידע לעובד | Cellcom | Info page |
| מסך תקציבים - הפקדות / מימושים | Generic | "יתרה כוללת ₪X ▾"; הפקדות/מימושים toggle; deposit rows (name, date, valid-until, amount); redemption cards (order no., date, status / אשראי, ארנק, סה״כ / product + expand); search |
| ועד דרום - דף בית (עליון, אמצעי, תחתון), המבורגר, מידע לעובד (תצורה ישנה) | Vaad Darom | Icon top-nav variant; "החוויות שלנו" and "מבצעי השבוע" left slot; image category tiles; "האירועים שלנו" |
| מסך בית זארה | — | Additional home variant |

## Consolidated inventory
| Item | Status | Source |
|------|--------|--------|
| Header: logo, 3 text links, search "היי X, מה לחפש לך?", notifications, home, cart, hamburger | **Confirmed** | Bezeq, Sheba, Cellcom |
| Right slot: greeting + personal menu + "זקוקים לעזרה?" card | **Confirmed** | Bezeq, Sheba, Leumi |
| Left slot: promo column (title, banner, weekly deals tiles) | **Confirmed** | Bezeq, Sheba, Vaad Darom |
| Slot configurations both / right / left / none | **Confirmed** | Bezeq variants |
| Hero carousel (image, arrows, dots) | **Confirmed** | all |
| "לפי קטגוריות" icon tiles | **Confirmed** | Bezeq |
| Product carousels with simple cards | **Confirmed** | Bezeq, Sheba |
| "אז מה מגיע לי?" entitlement tiles | **Confirmed** | Bezeq |
| Footer 3 columns | **Confirmed** | Bezeq |
| Category grid (from-price + buy button) | **Confirmed** | Bezeq |
| Category sort | **Confirmed** (Sheba) — filter panel not built | Sheba |
| Product page: price rows + qty, accordions, sticky total bar | **Confirmed** | Bezeq |
| Info centre tiles → topic list → topic page | Tiles **confirmed**; topic list/page **proposed** | Bezeq |
| Wallet: balance, deposits/redemptions, search | **Confirmed** | generic wallet |
| Balance breakdown per budget (▾) | **Proposed** — the ▾ exists, contents unknown | generic wallet |
| Order history (same card as redemptions) | **Confirmed** menu item; layout reused | Bezeq menu + wallet |
| Messages, personal details, my inquiries, contact | Menu items **confirmed**; page layouts **proposed** | Bezeq, Sheba |
| Search results page | **Proposed** | — |
| Cart page + checkout confirmation | Cart **confirmed** (menu/icon); layout **proposed** | Bezeq |
| Cellcom feed, committee members, albums, app QR, donations ("תרומה לקהילה"), B-IN / B-SHOPPING / gallery / credit card | **Not built** — population-specific; requires approval for Beyond | Cellcom, Bezeq |
