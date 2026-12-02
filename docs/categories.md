# Category Tree — from the real catalogue (01.12.2026)

Imported from the client's export `ashmoret-catalog.html` (187 entries) with `scripts/import_catalog.py`. Images downloaded and resized to 720px JPEG in `public/catalog/`.

## Two kinds of entries
- **product** — an offer with a description (all of מתחם האוכל, plus individual offers elsewhere). Shown as product cards; product page shows the real description and price ("מחיר" / "החל מ").
- **collection** — an entry with an image but no description. In the source site these are sub-category landing tiles (all of קניון המוצרים and הצגות ומופעים). Shown as image tiles that open a sub-category page; the products inside them are **not** in the export.

| Category | Products | Sub-category tiles |
|---|---|---|
| מתחם האוכל | 90 | 0 |
| רכב ביטוח ופיננסיים | 5 | 10 |
| קניון המוצרים | 0 | 43 |
| הצגות ומופעים | 0 | 11 |
| ספורט בילוי ופנאי | 5 | 9 |
| המומלצים שלנו | 7 | 7 |

## מתחם האוכל — sub-categories (from the export)

- בתי קפה
- מסעדות
- סיורים קולנריים
- משלוחים עד הבית
- רשתות מזון
- קורסי בישול

## קניון המוצרים — 43 sub-categories consolidated into 5 groups (UX proposal — requires approval)

Instead of 43 filter chips, the mall opens on 5 groups. "הכול" shows each group as one scrollable row with a link to the full group; each group page shows its tiles (מוצרי חשמל is split into למטבח / לבית).

### מוצרי חשמל (14)
- **למטבח:** גרילים וטאבונים · מיקרוגלים וטוסטרים · פלאנצ'ות, כיריים ופלטה חשמלית · קומקומים ומיחמים · תנורי אפייה ואייר פרייר · קפה ומקציף · בלנדרים · מכונות ברד, גלידה וקרח · מיקסרים ומצנמים
- **לבית:** מאווררים ומזגנים · מקררים ומקפיאים · מכונות כביסה, מייבשים ומדחי כלים · מפזרי חום · שואבי אבק

### אלקטרוניקה וסלולר (7)
- מחשבים, טאבלטים ומסכים · טלוויזיות · רמקולים · מקרני קול · eSIM למגוון יעדים בעולם · סמארטפונים מבית Partner · סלולרי, אוזניות ואביזרים

### בית ומטבח (11)
- אביזרי מטבח ובישול · סירים ומחבתות · צלחות CORELLE מבית קורנינג לכל אירוח וחג- הצלחות החזקות בעולם! · עוברים דירה עם אשמורת · השקייה וגינון · ניקיון הבית, שמפו וכביסה · מצעים, שמיכות, מגבות ומפות · Food Appeal · ARCOSTEEL · ריהוט לבית ולמשרד · לבית

### אופנה, טיפוח ומתנות (6)
- מארזי טיפוח מבית NK COLLECTION · תכשיטים · ארנקים, תיקים ומזוודות · ביגוד והנעלה (נעלי HOKA) · טיפוח לשיער, לפנים ולגוף · מארזי יין, קוקטליים ושוקולדים

### ילדים, פנאי ורכב (5)
- ציוד לבית ספר ולגן · תינוקות · מוצרים לרכב · העשרה, משחקים ויצירה · ספורט בילוי ופנאי

## Notes
- Titles starting with `*` in the export (featured markers) are shown without the asterisk.
- Items without a price are "הטבה ללא רכישה" (redeemed at the business / discount at payment) — the product page explains redemption instead of showing a cart.
- The earlier spreadsheet (category file) is superseded where the export differs; e.g. food sub-categories come from the export.
