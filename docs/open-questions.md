# Open Questions for Ashmoret / Beyond

## Structure (from the references)
1. Which population-specific modules does Beyond need: Cellcom-style feed, committee members, albums, app QR, donations?
2. Category list — now from the client file. Confirm the typo fixes and "מקטים חופשיים" (docs/categories.md).
3. Category page: grid (Bezeq) or list with sort/filter (Sheba)?
4. Contents of the "יתרה כוללת ▾" breakdown in the wallet.
5. Existing prototype — the brief refers to an existing codebase; none was provided. Does this build replace it?

## Scope
3. Is a **cart & checkout** flow in scope for Beyond, or is redemption direct per benefit?
4. Is **search** in scope (brief marks it as proposed)?
5. Final **category list** for Beyond, and is "מתנות וחגים" (holiday gift catalogue) required?
6. Are **favorites** and **personal details editing** wanted?

## Business rules (not invented — placeholders only)
7. Wallet: how many budget types; which categories each budget may be used for; draw order across budgets.
8. Can a purchase be split between budget and credit card? Payment provider?
9. Purchase limits per employee, cancellation/refund policy, voucher validity.
10. Employer subsidy display — show subsidy amount, percentage, or neither?
11. Gift selection: one gift per holiday? deadline? change window?

## Content & integration
12. Who owns employee-information content (HR), and are there employee populations with different content?
13. Login / SSO flow and session behaviour (no login screen in the prototype).
14. Notification types and channels (email / SMS / in-portal).
15. Promo slots — managed by whom, sizes, and should they be hidden per population?
16. Accessibility standard required (IS 5568 / WCAG 2.1 AA assumed).

## Bank-customer audience (v3)
- Wallet for customers: what funds it (top-ups, club credits, cashback)? Names of balance types?
- Price label: "מחיר מועדון" used throughout — confirm the term.
- Financial items (loans, insurance, mortgage advice, assisted living, cars): lead form only, or link to bank systems?
- Login: bank customer authentication flow.

## Brand (v4)
- Logo received as PNG (01.12.2026) — request the SVG and a single-colour/white version for dark backgrounds.
- Brand book: font family and exact palette/gradient values (current values sampled from bynd.co.il).
- bynd.co.il centres on **points** ("1=1 כל נקודה שווה שקל"). Should the prototype wallet show points instead of / alongside ₪ balance?
- Kick-off call with the client's designer — banner sizes for hero, left slot and category images.

## Catalogue (v5)
- Approve the 5-group structure for קניון המוצרים (docs/categories.md) — group names and membership.
- Products inside sub-category tiles (mall, shows, parts of others) are not in the export — provide a full export or API.
- Option lists / variants per item (the export has one "מחיר"/"החל מ" value).
- Items appearing in two categories (e.g. תכשיטים, עוברים דירה, סמארטפונים in both mall and המומלצים) — confirm cross-listing.

## Purchase options (v5.6)
- What is the exact rule between **מחיר מועדון** and **מחיר מוזל**? Is the club price limited by a quota per customer or per period? Should the UI enforce the quota, or explain it next to the price?
- Max quantity per option is a placeholder of 6. Real limits are needed per item.

## Wallet use (v5.9)
- Should the customer choose which wallet/budget to draw from, or should the system draw automatically, earliest expiry first (current behaviour)?

## Shows (v6.0)
- Images for shows are missing from the export: can they be exported, or should we keep the date visual?
- 89 performances had no options in the export. Their prices are copied from the same show's first performance and need verification.
- Ticket limits ("זכאות: עד 4 כרטיסים, 2 במחיר מועדון") appear only in the descriptions. Is there a structured field?

## Empty tiles (v6.6)
- An export is needed for ספורט בילוי ופנאי (קוראים ונהנים, ספרים וכתבי עת, אתרים ופארקים, פינוק וספא, מוזיאונים) and for Food Appeal in the mall. Alternatively, hide those tiles.
