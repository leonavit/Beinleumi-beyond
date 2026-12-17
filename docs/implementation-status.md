# Implementation Status — v2 (29.11.2026)

## Change from v1
Rebuilt to match the reference templates (see reference-audit.md). Removed: utility bar, category bar, mega-menu,
wallet chip, welcome dashboard, promo band, favorites, badges/discount %, card metadata, filter sidebar,
account dashboard. Product page now uses the reference price-row model with a sticky total bar.

## Done
- Shell: header, right personal menu, left promo slot, mobile drawer, footer.
- Pages: home, category (sort), product, search, cart + checkout, success, wallet, orders, messages, profile, inquiries, info (3 levels), contact, 404.
- Working: carousels, price rows → total, cart, simulated checkout updating orders & wallet, wallet tabs + search, read/unread, form validation, review toolbar (slots, modules, layout, UI states, reset).
- Tokens unchanged in `src/styles/main.css` — Phase 2 swaps values only.

## QA
- `npm run build` passes.
- 24 routes × 1920/1440/1024/768/390: no horizontal overflow, no console errors, no missing icons.
- Scripted flows: purchase → wallet/orders update, wallet search, category sort, slot toggles + reset, mobile drawer.

## Not built (population-specific — needs approval)
Cellcom feed / committee / albums, Leumi button row, app-download QR, donations, B-IN / B-SHOPPING / gallery / credit-card pages, category filter panel (Sheba).

## v2.1 (01.12.2026)
- Layout is now full width: no max-width wrapper above 1024px (page padding 24px, 40px from 1280px). The old 1520px / 1280px widths remain as options in the review toolbar. Token: `--container-full` in `src/styles/main.css`.

## v3 (01.12.2026) — bank customers, real categories
- **Audience changed to bank customers.** Removed everything employee/committee related: מידע לעובד (pages, menu, header, footer), "אז מה מגיע לי?", employee number/employer/department, employer subsidy wording, HR content. Wallet budgets renamed to customer terms (יתרת ארנק, זיכויי מועדון).
- **Real category tree** from the client spreadsheet (6 categories, ~75 sub-categories) — see docs/categories.md. Category pages have sub-category chips (first 10 on desktop + "עוד").
- Homepage sections now follow the categories: המומלצים שלנו, בלאק פריידי, הצגות ומופעים, קניון המוצרים, מתחם האוכל, רכב ביטוח ופיננסיים.
- New product kinds: store product (single club-price row) and lead (financial services → "השארת פרטים" form, no cart).
- Mock catalogue rebuilt: 45 fictional products across the new categories.

## v3.1 (01.12.2026) — product page
- Quantity uses + n − steppers (plus on the right, per RTL) instead of dropdowns; buttons disable at 0 / max.
- The full-width fixed "סה״כ לתשלום" bar was replaced by a purchase panel: sticky side column on desktop (≥1280px), placed after the title on smaller screens. Panel: from-price, option rows with steppers, live total + item count, "הוספה לסל" (primary) and "קנייה מהירה" (secondary), disabled until a quantity is chosen.
- Mobile: a slim bottom bar (total + "הוספה לסל") slides in only after a selection and only while the panel's own button is off-screen.
- Fact chips (location, dates, chains, delivery), breadcrumb category › sub-category, 4-image gallery.
- Lead items keep the same panel slot with the "השארת פרטים" form.

## v4 (01.12.2026) — preliminary Beyond brand alignment
Per the client's request (Lior, marketing): align with the look of bynd.co.il. Graphics/banners will be designed by the client's marketing team; this version sets the **design tokens only**.
- Palette from bynd.co.il: navy `#18285f` (text, primary), gold `#fbbc2c` (main CTA, badges), brand gradient gold → coral `#ef917b` → mauve `#8a4d77` → navy (header line, footer line, logo stand-in, card CTA pills). White background, soft navy-tinted shadows, 12–16px radius, pill buttons.
- Font: **Rubik** (Google Fonts) as a stand-in — replace with the brand-book font.
- Header: white, navy links, gradient hairline. **Home icon removed** from the top bar.
- Logo: typographic stand-in "BEYOND / מקבוצת הבינלאומי" (`logo()` in components/header.js, marked `data-logo-placeholder`). **The updated official logo file was not attached** — replace with the SVG when received.
- Hero placeholders tinted with the brand gradient; product images remain neutral placeholders for the marketing team's artwork.
- All values live in `src/styles/main.css` (`@theme` + `--brand-gradient*`).

## v4.1 (01.12.2026)
- Official updated logo ("Beyond מקבוצת הבינלאומי") supplied by the client is in place: `src/assets/beyond-logo.png` (transparent, header) and `beyond-logo-white.png` (footer, on navy). A vector (SVG) version is still preferred for production.

## v4.2 (01.12.2026) — category icons
- Six original category icons in the Beyond icon language (thin rounded outline, gold → coral → mauve → navy gradient stroke), following the reference sheet supplied by the client: מתחם האוכל (cloche), רכב ביטוח ופיננסיים (car + shield), קניון המוצרים (bag), הצגות ומופעים (stage curtains), ספורט בילוי ופנאי (bicycle), המומלצים שלנו (rosette).
- Source: `src/components/brandIcons.js`. Standalone SVGs for the design team: `docs/icons/*.svg` (regenerate with `npm run icons:export`).
- Secondary line icons (e.g. the financial sub-category tiles) get the same gradient via `.icon-grad` and a shared `#brand-stroke-24` gradient in index.html.

## v5 (01.12.2026) — real catalogue + consolidated mall
- **Real items imported** from the client's catalogue export: 187 entries with their images, titles, descriptions and prices, assigned to the 6 categories and their sub-categories (see docs/categories.md). Mock products removed. Re-import: `python3 scripts/import_catalog.py <export.html>`.
- **Mall UX:** the 43 sub-category chips were replaced by 5 groups (מוצרי חשמל · אלקטרוניקה וסלולר · בית ומטבח · אופנה, טיפוח ומתנות · ילדים, פנאי ורכב) with icon tabs; overview = one carousel row per group; group page = image tiles, electrical split into למטבח / לבית. Homepage shows the 5 groups as image tiles.
- Sub-category tiles (collections) open a sub-category page with banner, sibling tiles and an explicit note that their products load from the live system (not in the export).
- Product page: real image + full description (collapsible when long); price panel for priced items; "הטבה ללא רכישה" panel for non-purchase offers.
- Homepage sections from real data: מבצעי חנוכה (items with "חנוכה"), המומלצים שלנו, מתחם האוכל, קניון המוצרים, הצגות ומופעים, ספורט בילוי ופנאי, רכב ביטוח ופיננסיים. Header link: מבצעי חנוכה.
- Mock orders/wallet now reference real items.

## v5.1 (01.12.2026) — image loading
- Images are never cropped: square frame with `object-contain` on white (all catalogue images are square).
- Skeleton shimmer in every image frame until the image has loaded, then a short fade-in; failed images fall back to a neutral block.
- Responsive WebP: each catalogue image in 400w (~16 KB avg) and 800w; `srcset`/`sizes` let the browser pick (cards ≈ 400w, retina/product page 800w). Previously 720px JPEG (~43 KB avg). Lazy-loaded and async-decoded.
- Build: `python3 scripts/build_images.py <originals-dir>` then `python3 scripts/import_catalog.py <export.html>`.

## v5.2 (01.12.2026)
- Carousels never show partially visible cards: slides are exact fractions of the row (2 per view on mobile, then 3/4/5). Prev/next arrows now also on mobile.
- Mobile card footer and section headers no longer wrap. Note: some catalogue images contain white bands in the original artwork (e.g. WayToGo) — that is the source image, not cropping. Original images are ~500px; higher-resolution originals would sharpen the 800w versions.

## v5.3 — Mobile hero, GSAP skeleton, equal heights, load performance
- **Mobile hero:** under 768px there are no arrows. The title, description and a full-width CTA sit under the image; navigation is by swipe and dots.
- **Skeleton via GSAP** (`src/lib/skeleton.js`). GSAP has no dedicated skeleton plugin; this uses GSAP core: a light band sweeps across each frame that is in view and still loading, then fades out while the image fades in with a slight scale. Tweens run only while the frame is in the viewport and are killed on load. `prefers-reduced-motion` is respected. The product description has a text skeleton while it loads.
- **Equal heights:** category tiles are `h-full` with labels at `min-h` for 2 lines; card titles are `min-h` for 2 lines. Verified at 390: tiles are all 129px, and the cards in each carousel are all the same height.
- **Lighter JS:** product descriptions (~200KB) moved out of the bundle to `data/descriptions.json`, loaded once on the first product-page visit. Main JS: 96KB gz → 83KB gz (GSAP included).
- **Load test** (4G, 1440, food page): LCP 4.6s → 1.2s; all visible images loaded at 4.7s → 1.5s. Mobile LCP is 0.65–1.1s on 4G and 1.0–1.6s on Fast 3G.
- Libraries: Vite 6, Tailwind CSS v4, vanilla ES modules, Embla Carousel, Lucide, GSAP 3.

## v5.4
- **Sticky header fix:** the header had `sticky` but sat inside `#header-root`, so it scrolled away. The sticky category filter bar still kept a 68px gap for it, and content showed through that gap. Now `#header-root { display: contents }` keeps the header pinned on every screen. The filter bar's offset is measured from the header's real height (`--header-offset`, via ResizeObserver).
- **Framed mobile hero:** under 768px the hero is a card with a thin border (`ring-line`) and a soft shadow, holding the image, text, CTA and dots together.

## v5.5
- **Listing card buttons were clipped on mobile:** the price ("החל מ-₪116") and the purchase button did not fit side by side in a ~170px card, so the button was clipped. The card is now a container query (`@container`): below 15rem of card width the price sits above a full-width button; in wider cards they stay side by side. The two-line description always reserves its space, so rows stay even. Checked from 360 to 1920px: 0 clipped buttons, 0 uneven rows.

## v5.6 — Real purchase options
- Imported the client's export "מוצרים עם יותר מאופציה אחת" (55 items): `scripts/import_options.py scripts/options-source.txt`. All 55 matched the catalogue by item number (`ite`).
- Each item has variants, and each variant can have **מחיר מועדון** (club price) and **מחיר מוזל** (reduced price). Variant labels are tidied: a long prefix shared by all variants is dropped (e.g. Chromebook → "ירוק-אפרפר (Grey Green)"), a label that only repeats the title is dropped, and bare numbers become "N מגשים".
- Product page: one row with a stepper per variant × price type, grouped under the variant name. The header shows the lowest club price; "החל מ-" appears only when the club prices actually differ. Cards follow the same rule.
- Cart and orders store the option as "variant · price type".
- The other 28 priced products have one price ("מחיר להזמנה").

## v5.7
- Category order: רכב ביטוח ופיננסיים moved to last (tiles, menu, drawer, footer). The order comes from categories.json.

## v5.8 — Responsive cart
- The cart grid had no defined column on mobile, so a line stretched past the screen. It now uses `grid-cols-[minmax(0,1fr)]` plus `min-w-0`.
- Each line on mobile: real product image, title (2 lines), option name, unit price; below that, quantity, line total and delete. From `sm` up it is a single row.
- The generic "מחיר להזמנה" label is hidden. The stepper order matches the product page (+ before −).
- Checked at 360/390/768/1440: no horizontal overflow on the cart, orders, wallet, profile, messages, inquiries or contact pages.

## v5.9 — Opt-in wallet use
- Cart: wallet use is a switch, **off by default**. When it is on, an amount field appears (default: the maximum allowed), plus a "מקסימום" button. The amount is capped at min(order total, wallet balance).
- Totals and the checkout amount update live. The choice survives quantity changes. The confirmation modal shows the wallet line only when wallet use is above 0.
- Native number spinners are hidden.

## v6.0 — Shows catalogue + mall bento
**הצגות ומופעים** (`scripts/import_shows.py scripts/source/shows.txt`)
- Imported 307 shows from the client's export, replacing the 11 old sub-category tiles. Two entries that only redirect to category pages were dropped ("חורף חם באשמורת", "יום המורה - הופעות").
- 8 sub-categories are filters on the category page; a show can sit in several of them.
- 494 performances (date, time, city, venue), sorted by date. Each performance has its own ticket options (variant × מחיר מועדון / מחיר מוזל).
- Scraped option rows come in several formats ("רמה 1 – מועדון", "כרטיס – לא מסומנים - מחיר מוזל", "כרטיס – 16" for club / "כרטיס – 16 -" for reduced). All are normalised, and "הערות" rows are dropped.
- **89 performances** had "אפשרויות לא נטענו" in the export. They reuse the prices of the same show's first loaded performance (flag `est: true` in the data).
- **13 shows have no prices.** Those with dates show "הכרטיסים יעלו למכירה בקרוב" and the date list.
- The export has no images. Show cards use an event visual instead: weekday, big date, month and time, city, and a "+N מופעים" badge.
- Product page: a performance picker (date cards); switching performance clears quantities picked for another date. Cart lines read "07.12 · 17:30 · עיר · מחיר מועדון".
- New sort on the category page: "המופע הקרוב".
- Bundle: the performance data adds ~25KB gz to the main JS (85 → 110KB gz). It can be moved to a lazily loaded JSON like the descriptions if needed.

**Home — קניון המוצרים**
- Bento of full-bleed image blocks (one 2×2 tile + four small ones), with a navy gradient wash and light text. The large tile also shows sub-category chips. It replaces the white image+title cards to break up the template rhythm.

## v6.1 — Trial: stock images for shows
- Two shows use free-license Unsplash photos picked by genre (no identifiable people). The images are centre-cropped to a square and saved as 400/800 WebP; the data records `imgStock: true` and `imgSource`. SOLSTARS → arena with confetti; אלאדין → stage curtain with silhouettes.
- These are illustrative images, not the shows' own. Replace them with the client's images (tmuracdn) when they are exported.

## v6.2 — Images for every show; illustrative external links
- **Images for all 307 shows:** `scripts/assign_stock_images.py`. 67 open-licence photos from Openverse (CC0 / CC BY), picked by hand per genre with no identifiable people or brands: concerts, stand-up, theatre, children, classical/ballet, lectures, and Hanukkah for titles with "חנוכ". They are assigned in rotation within each sub-category so neighbouring cards differ. Centre-cropped square, 400/800 WebP. The product page shows the caption "תמונה להמחשה · creator · licence". Full credits are in `docs/image-credits.md`. A client image always takes precedence.
- **"יש להיכנס לקישור המופיע מטה":** `scripts/flag_links.py` flags 40 items (17 with no on-site purchase → `ext: 'buy'`, 23 with a secondary link → `ext: 'info'`). They get a designed link card, navy with a globe icon and a placeholder address. It appears in the purchase panel of no-purchase items and under the description. It is for illustration only: no real URL, and clicking shows a toast. Listing cards for these items read "מימוש באתר בית העסק".

## v6.3 — Mall products from the sheet (trial: גרילים וטאבונים)
- `scripts/import_mall.py "<sheet sub-category>" …` (no args = all). It reads `scripts/source/mall.xlsx` (1,461 rows, 1,446 SKUs, 39 sub-categories) and maps each sheet sub-category to the existing mall tile through `SHEET2TILE` (for example "כביסה" → "מכונות כביסה, מייבשים ומדחי כלים"). Products get ids `mp-<sku>` and link to their tile through `coll`.
- Sub-category pages (`#/collection/<tile>`) now show a sortable product grid instead of the "ייטענו מהמערכת" empty state. Breadcrumbs: קניון המוצרים › group › tile.
- Multi-line "מחיר/ים" cells become selectable options. "שווי שוק" in the description becomes `market`: the card shows the struck-through value plus a −% badge, and the product page shows "חיסכון X%".
- The sheet has no images, so a product visual is used instead: a line icon per tile (flame for grills, fridge, TV…) plus the model name taken from the title.
- Tiles with no sheet rows (NK COLLECTION, CORELLE, עוברים דירה, Food Appeal) keep the empty state.

## v6.4 — Product images for גרילים וטאבונים (8 of 12)
- Images are taken from public Israeli price-comparison and retail pages for the exact model: Zap (img.zap.co.il) for PARILLA-28K/48K/75K, FIAMMA-16, FIORNO-13, Smarter R16G and Smarter XN16P; cwc.co.il for Char Grill KYQ-6SA. Each is padded onto a white square (never cropped) and saved as 400/800 WebP (`catalog/prod-<id>`). `imgSource` records the page, and the product page shows "מקור התמונה: <domain>".
- No image was found on an accessible source for Char Grill KYQ-6S, Master Oven 807326, PIZZA KIT-13PRO or PIZZA KIT. These keep the icon + model visual. sel.co.il, lastprice and citydeal block automated access.
- These are placeholders: replace them with the client's own CDN images (tmuracdn) when they are exported.
- **Hosting limit:** the claude.ai artifact holds at most 512 files and now holds 504. Images for the full mall (~1,450 products × 2 sizes) need other hosting, such as GitHub Pages (the brief's target) or an external image host, or a single size per image.

## v6.5 — Mall: 4 products per sub-category; max 10 per sub-category
- `scripts/import_mall.py --limit 4 --except "גרילים וטאבונים"` imported 148 products, 4 per sub-category (the vacuum cleaner and grooming sub-categories have only 2 in the sheet). The mall now has 158 products across 39 of its 43 tiles. Tiles with no sheet rows: CORELLE, עוברים דירה, Food Appeal, NK COLLECTION.
- `scripts/cap_items.py 10 food shows mall` keeps at most 10 products per sub-category (293 removed). Priority: referenced by orders/wallet/notifications → has image → has price → original order. Removed items' descriptions are pruned too.
- Unused images were removed: the artifact went from 504 to 398 files, leaving ~110 free (~55 more images at two sizes, or ~110 at one size).
- The new mall products use the icon + model visual. Images for them have not been added yet.

## v6.6 — Filling empty sub-categories
- **רכב ביטוח ופיננסיים** (`scripts/import_finance.py`): items imported from the client export into the existing tiles. The site navigation that came with the descriptions is stripped. The 3 single-benefit tiles (כלל ביטוח דירה / רכב, הפניקס smart) became products under ביטוח. The 5 older items were assigned to tiles. Capped at 10 per tile. Result: 36 benefits, and all 7 tiles have items.
- **Theme tiles** (`scripts/link_collections.py` + `collectionItems()` in lib/data.js) show matching products from elsewhere in the catalogue, max 10 per tile. The heading reads "הטבות מכל האתר".
  - סיורי אוכל → food tours.
  - ילדים ונוער → children's shows.
  - קורסי העשרה → lectures + cooking courses.
  - הנחות במעמד החיוב → titles containing "במעמד החיוב".
  - מסורת באשמורת → Hanukkah items.
  - תכשיטים, DELI VINO, סלולר / Partner / eSIM → the matching mall tiles.
  - עוברים דירה → furniture / home / bedding.
  - NK → mall grooming.
- CORELLE: its one item in the mall sheet was added to the CORELLE tile.
- **Still empty (no source data):** ספורט בילוי ופנאי → קוראים ונהנים, ספרים וכתבי עת, אתרים ופארקים, פינוק וספא, מוזיאונים; קניון → Food Appeal.
- Product image for חנוכה במאפה נאמן replaced with the image supplied by the client.

## v6.7 — Hero banners in the Beyond (bynd.co.il) style
- Three banners, each built from a warm-graded photo plus live HTML text (selectable, accessible and editable in `campaigns.json`). The style follows bynd.co.il banners: navy black-weight title, navy price pill, coral→navy gradient CTA, and a round seal with the brand-gradient ring.
- Desktop: a white wash from the right keeps the text readable over the photo. Mobile: photo on top with the seal, text below.
- Price pills use real catalogue figures: Hanukkah "סופגניות החל מ-15₪" (lowest Hanukkah price), mall "חיסכון של עד 78%" (largest saving against market value), food "הטבות החל מ-15₪".
- Photos (placeholders until marketing supplies the final ones): sufganiyot (Openverse, CC0), kitchen (Openverse, CC0), restaurant table (Unsplash). Files: `catalog/hero-c{1,2,3}-{800,1600}.webp`. Sources are recorded in campaigns.json.

## v6.8
- Hero: the round seal and the navy price pill were removed at the client's request. The elements are back to exactly the previous set (title, text, gold CTA). The photos and the white wash on desktop stay.

## v6.9
- Ne'eman image: it was 1170×1079 on a light-grey gradient, and padding it to a square with the corner colour created visible bands. It is now centre-cropped to a square with no padding, under a new file name (`up2-`) so caches refresh.
- Description toggle: the chevron rotates up on "הצגת פחות".

## v6.10 — הסרת פסים לבנים מתמונות חתוכות
- 8 תמונות קטלוג עם פסים לבנים אפויים: זוהה תוכן, נחתך לריבוע, שמות חדשים `<hash>s-400/800.webp`.

## v6.11 — הנפשת תפריט מובייל + כותרת קטגוריות
- מגירת המובייל נכנסת מימין לשמאל ויוצאת משמאל לימין (transform 300ms), הרקע נכנס ויוצא בעמעום, ונשמרת הגדרת prefers-reduced-motion.
- הכותרת "לפי קטגוריות" בעמוד הבית שונתה ל"קטגוריות BEYOND".

## v6.12 — קישור לבית העסק פעם אחת
- בהטבות שהרכישה בהן מתבצעת באתר בית העסק, הקישור מופיע רק בכרטיס הרכישה ולא שוב בתחתית התיאור. בהטבות מידע (info) הקישור נשאר בתיאור.

## v6.13 — תמונות לתקשורת וסלולר + הסרת טריוויה
- 12 מוצרי "תקשורת וסלולר" קיבלו תמונות: 8 מוצרים מ-Zap ומבאג (רקע לבן, ריבוע), ו-4 כרטיסי eSIM עם צילומי יעד מ-Flickr ברישיון CC.
- הוסר המוצר "טריוויה חנוכה" (mp-263177), שלא הייתה לו תמונה. האתר מכיל 430 קבצים.

## v6.14 — תמונות לתכשיטים
- 4 זוגות עגילי חישוק משובצים (גדול/קטן, זהב/רודיום) קיבלו תמונות מוצר מ-jewelryshopping.com, להמחשה. האתר מכיל 438 קבצים.

## v6.15 — תמונות למארזי יין
- 4 מוצרים במארזי יין, קוקטיילים ושוקולדים: שני בקבוקי טפרברג מגנום (תמונות מוצר מ-areleskosherwine.com), חביות (Flickr, Penningtron, CC BY), ויין ושוקולד (Flickr, Dani and Rob, CC BY). האתר מכיל 446 קבצים.

## v6.16 — תמונה לכל פריט + גודל תמונה אחד
- כל 158 הפריטים שלא הייתה להם תמונה (מוצרי הקניון ורכב/ביטוח/פיננסים) קיבלו תמונת המחשה מ-Unsplash, חתוכה לריבוע. כתובת המקור נשמרת ב-imgSource. אין עוד פריטים בלי תמונה.
- כדי להישאר מתחת למגבלת 512 הקבצים: תמונות הקטלוג נשמרות עכשיו בגודל אחד (800px), וגרסאות ה-400 הוסרו. הכרטיסים ועמוד הבית משתמשים ב-800. תמונות הבאנר הראשי נשארו בגדלים 800/1600.
- האתר מכיל 387 קבצים.

## v6.17 — באנר פרסומי בעמודה השמאלית
- המקום השמור לבאנר בעמודה השמאלית של עמוד הבית (מוצג ממסך xl ומעלה) הוחלף בבאנר "מבצעי חנוכה ב-BEYOND": צילום חנוכייה, שכבה כהה בצבע הכחול של המותג, פס מותג עליון, תגית, כותרת, טקסט וכפתור זהב "לכל ההטבות" שמוביל לחיפוש "חנוכה". לא נוספו קבצים.

## v6.18 — הגדרות תבנית (Theme Options)
- גלגל שיניים צף בצד שמאל של המסך (באמצע הגובה במחשב, למטה במובייל). לחיצה עליו פותחת פאנל צד שנגלש משמאל, בדומה ל-Theme Options בתבניות WordPress.
- הקוד ב-`src/components/themeOptions.js`. כל אזור הגדרות הוא בלוק במערך `BLOCKS`, וערכי ברירת המחדל שלו ב-`THEME_DEFAULTS`. הבחירות נשמרות ב-localStorage. יש כפתור איפוס, והפאנל נסגר ב-Esc.
- בלוק ראשון "הגדרות פריסה": רוחב מלא (ברירת מחדל), 1600px או 1440px, כל אפשרות עם תצוגה מקדימה קטנה. חל על הכותרת, על כל העמודים ועל הפוטר דרך `--container`. נוספו הטוקנים `--container-1600` ו-`--container-1440`. בכלי הסקירה רוחב התוכן מסונכרן לאותן שלוש אפשרויות, וערכים ישנים שנשמרו בו (wide/standard) ממופים ל-1600/1440.

## v6.19 — הגדרות תבנית: בלוק "הגדרות פריסה"
- הבלוק הקודם שונה ל"הגדרות רוחב".
- בלוק חדש "הגדרות פריסה" עם שתי אפשרויות. ברירת מחדל: סיידבר ימני, תוכן באמצע ובר שמאלי. V2: תוכן בלבד, בלי ברי צד.
- ב-V2 כפתור ההמבורגר מופיע מימין ללוגו בכל רוחב מסך, ופותח את מגירת הניווט מימין מעל התוכן. הבחירה נשמרת ב-config.slots (משותף לכלי הסקירה), ובקוד מסומנת ב-`html[data-layout="v2"]`.

## v6.20 — כותרת הבאנר הראשי
- "חנוכה שמח באשמורת" שונה ל"חנוכה שמח ב־BEYOND".

## v6.21 — הגדרות תבנית: "הגדרות ניווט"
- ברירת מחדל: כל הקישורים בתפריט הצד, כמו קודם.
- V2, חלוקה בין אישי לכללי: בכותרת נוסף אייקון משתמש משמאל לחיפוש, שפותח תפריט משנה קטן כמו באתרי מסחר: "שלום, דנה", ארנק דיגיטלי, היסטוריית הזמנות, ההודעות שלי (עם מונה), פרטים אישיים ולהתנתק. התפריט נסגר בלחיצה מחוץ לו, ב-Esc או במעבר לקישור.
- ב-V2 נשארים במגירת ההמבורגר ובסיידבר הימני רק הקישורים הכלליים: דף הבית (במגירה), עגלת קניות, הפניות שלי וצור קשר.
- הבחירה נשמרת ב-config.nav, והכותרת מתרנדרת מחדש כשהיא משתנה.

## v6.22 — קו ההפרדה של הכותרת
- הקו הגרדיאנטי בתחתית הכותרת עובה מ-2px ל-3px. קווי המותג בכרטיסים נשארו 2px.

## v6.23 — ביטול v6.22
- קו ההפרדה של הכותרת חזר ל-2px.

## v6.24 — הגדרות תבנית: "הגדרות עיצוב"
- נוסף בלוק "הגדרות עיצוב" עם ההגדרה "הגדרת בלוקים". ברירת מחדל: פינות מעוגלות, כמו עד עכשיו. V2: ללא פינות מעוגלות.
- ב-V2 נקבעים כל הטוקנים `--radius-*` ל-0 דרך `html[data-corners="square"]`, כך שכרטיסים, באנרים, תמונות, פאנלים, שדות וכפתורי אייקון הופכים מרובעים. כפתורי הגלולה, התגיות והעיגולים (rounded-full) נשארו בצורתם.
- הבחירה נשמרת ב-config.corners.

## v6.25 — הגדרות ניווט: V3, ניווט עליון
- אין המבורגר. משמאל ללוגו מופיע ניווט: דף הבית, קטגוריות (תפריט נפתח עם 6 הקטגוריות) וצור קשר.
- V3 כולל את החלוקה של V2: התפריט האישי באייקון המשתמש, ובסיידבר נשארים רק הקישורים הכלליים.
- במובייל הניווט יורד לשורה מלאה מתחת לשורת הלוגו.
- הקישור הפעיל מסומן בקו זהב תחתון. התפריט הנפתח נסגר בלחיצה מחוץ לו, ב-Esc או במעבר לקישור.

## v6.26 — הגדרות תבנית: "הגדרות סליידר" + בלוקים סגורים
- כל הבלוקים בפאנל סגורים כברירת מחדל, כולל "הגדרות רוחב".
- בלוק חדש "הגדרות סליידר", ראשון בפאנל. ברירת מחדל: הסליידר בתוך עמודת התוכן, כמו עד עכשיו. V2, Full width slider: הסליידר נמתח מקצה לקצה ישירות מתחת לכותרת, ללא ריווחים וללא פינות.
- הטקסט מיושר לקו התוכן, החיצים בקצוות, והגובה גמיש (320–560px). במובייל התמונה מקצה לקצה והטקסט מתחתיה.
- הבחירה נשמרת ב-config.slider. ל-render נוספה האפשרות `out.top`, שמציגה תוכן מעל המכולה.

## v6.27 — הגדרות עיצוב: בורדר רדיוס
- נוספה ההגדרה "בורדר רדיוס" בגדלים גדול, בינוני וקטן.
- גדול: הסקאלה הקיימת (sm 8 / md 12 / lg 16 / xl 22). בינוני: 5 / 8 / 10 / 14. קטן: 3 / 4 / 6 / 8.
- ההגדרה מוחלת דרך `html[data-radius]`, שמעדכן את כל הטוקנים `--radius-*`. "ללא פינות מעוגלות" גובר עליה.
- הבחירה נשמרת ב-config.radius.

## v6.28 — צל ההובר בקרוסלות
- הצל וההרמה של כרטיס במעבר עכבר נחתכו למעלה ולמטה, כי לאזור הקרוסלה היה overflow:hidden. התיקון: הקרוסלות של המוצרים חותכות עכשיו רק לרוחב (`.embla--lift { overflow-x: clip; overflow-y: visible }`), כך שהצל מוצג במלואו. הסליידר הראשי לא שונה.

## v6.29 — הגדרות עיצוב: יישור כותרות קרוסלות
- ימין: ברירת המחדל, כמו עד עכשיו.
- מרכז: הכותרת ממורכזת והקישור והחיצים נשארים משמאל. במובייל הקישור והחיצים יורדים לשורה ממורכזת מתחת לכותרת.
- חל על כותרות אזורי המוצרים, דרך `.section-heading--carousel` ו-`html[data-headings="center"]`. כותרות "קטגוריות BEYOND" ו"קניון המוצרים" לא משתנות.
- הבחירה נשמרת ב-config.headings.

## v6.30 — ברירות מחדל חדשות לתבנית
- ברירות המחדל החדשות: סליידר Full width, רוחב 1600px, ניווט V3 ובורדר רדיוס בינוני.
- האפשרויות הקודמות נשארו לבחירה. ברירת המחדל הקודמת בסליידר ובניווט נקראת עכשיו "קלאסי".
- הגירה חד-פעמית: הגדרות שנשמרו בדפדפן לפני השינוי עוברות פעם אחת לברירות המחדל החדשות (config.themeVer=2). בחירות שנעשו אחרי זה נשמרות כרגיל.

## v6.31 — אייקוני "קטגוריות BEYOND" גדולים ב-25%
- האייקון עצמו גדל מ-56px ל-70px.
- המסגרת סביבו גדלה מ-56/64px ל-70/80px (מובייל/מחשב).
- אייקון קו (שאינו אייקון מותג) גדל מ-40px ל-50px.

## v6.32 — כותרות דף הבית
- גם הכותרת "קטגוריות BEYOND" מצטרפת להגדרת "יישור כותרות קרוסלות".
- כל כותרות האזורים בדף הבית בגודל 32px במחשב ו-26px במובייל: קטגוריות BEYOND, כותרות הקרוסלות וקניון המוצרים. הסלקטור הוא `[data-module] .section-heading .h2`. כותרות בשאר העמודים לא השתנו.

## v6.33 — מיון: "לרכישה" ו"הטבה ללא רכישה"
- שתי אפשרויות חדשות במיון של עמודי קטגוריה ותת-קטגוריה.
- "לרכישה": פריטים עם מחיר ברכישה מתוך BEYOND מופיעים ראשונים.
- "הטבה ללא רכישה": פריטים בלי מחיר מופיעים ראשונים, כולל הטבות שממומשות באתר בית העסק.
- בתוך כל קבוצה נשמר הסדר המומלץ. אריחי תתי-קטגוריות מופיעים אחרי הפריטים.

## v6.34 — פוטר בשש עמודות
- עמודה לכל קטגוריית BEYOND: הכותרת מקשרת לעמוד הקטגוריה, ומתחתיה עד 5 קישורים.
- מקור הקישורים: תתי-הקטגוריות (מתחם האוכל, הצגות), קבוצות הקניון, או אריחי התת-קטגוריה של הקטגוריה.
- פריסה: 6 עמודות ממסך lg ומעלה, 3 בטאבלט, 2 במובייל.
- עמודת "החשבון שלי" הוסרה. קישורי החשבון נמצאים בתפריט המשתמש ובתפריט הצד.

## v6.35 — כרטיס פריט אחיד
- `productCard` (קרוסלות) ו-`listingCard` (גרידים) הם עכשיו שתי תצורות של רכיב אחד, `itemCard(p, variant)`.
- משותף לשתי התצורות: מבנה (article עם קישור על כל הכרטיס), ריווח p-4, מחיר בגודל 18px, שווי שוק מחוק עם תג אחוז, וטקסט אחיד לפריט בלי מחיר ("מימוש באתר בית העסק" או "הטבה ללא רכישה").
- התצורות נבדלות בשני דברים בלבד. קומפקטי: "לפרטים" שקט וללא תיאור. מלא: שתי שורות תיאור וכפתור "לרכישה" או "לפרטים".
- הגדרות עיצוב, "סגנון כרטיס בקרוסלות": קומפקטי (ברירת מחדל) או מלא, כמו בעמוד קטגוריה. נשמר ב-config.homeCard. בעמודי קטגוריה הכרטיס תמיד מלא.

## v6.36 — Animated category icons (Lottie)
- Theme Options → הגדרות עיצוב → **אייקוני קטגוריות**: סטטיים (default) / מונפשים. Stored in `config.catIcons` (`static | lottie`).
- Animated mode applies to the 6 "קטגוריות BEYOND" tiles on the home page. The hover segment (`default:hover-…` marker) plays on mouse enter or keyboard focus, then returns to the resting frame. Respects `prefers-reduced-motion`.
- `src/lib/lottieIcons.js` loads `lottie-web` (SVG player, ~65KB gzip) on demand, only when the option is on; the static icon is shown until the animation is ready and stays if loading fails.
- Files: `public/lottie/cat-*.json` — Lordicon "wired-gradient"; the blurred rotating gradient layer is replaced with the brand linear gradient of the static icons (gold `#fbbc2c` → coral `#ef917b` → mauve `#8a4d77` → navy `#18285f`, bottom-left → top-right). Mapping: food=fastfood, mall=shopping-bag-online, shows=spotlight, leisure=bicycle, picks=badge-ribbon-star, finance=sport-car. Not used: food-tray, food-take-away, shopping-bag.

## v6.37 — Product page: related carousels in a light band
- Theme Options → new block **הגדרות עמוד מוצר**: ברירת מחדל (inline, as before) / V2 · רצועת רקע בהירה. Stored in `config.related` (`inline | band`).
- V2 moves the "עוד ב…" carousel out of the content column into a full-width band (`.related-band`, `--color-surface-2`, no border) under the product, sitting directly on the footer.
- `render()` in main.js now supports `out.bottom` — full-width markup rendered after the page container.

## v6.38 — Animated icons: brand gradient + loop fix
- Lottie gradient layer replaced with the static icons' brand linear gradient (gold → coral → mauve → navy).
- Fix: after a hover play the icon stopped mid-animation (goToAndStop used an absolute frame while the segment was active). The player is now locked to the hover segment with `setSegment` once; every play starts at segment frame 0 and returns to it on `complete`, so the animation always closes on its first frame.

## v6.39 — Categories menu: icons + sub-category hierarchy
- V3 "קטגוריות" dropdown: every main category shows its small brand icon at the inline-start (right) of the name.
- Theme Options → הגדרות ניווט → checkbox **הצג תתי קטגוריות** (`config.navSubs`: `off` default / `on`). When on, each category gets a chevron button that expands its second level (sub-categories, mall groups, or collections — same source as the footer via `subLinks()`), up to 8 links plus "לכל …" when there are more. Multiple categories can be open; the dropdown widens to 18rem and scrolls.
- Change handler in Theme Options now supports checkboxes (`on`/`off`). The header re-renders when `nav` or `navSubs` changes.

## v6.40 — Home carousels: item cards only
- Home carousels (מבצעי חנוכה, המומלצים שלנו, הצגות ומופעים, ספורט בילוי ופנאי, רכב ביטוח ופיננסיים) now use `productsOf()` instead of `inCategory()`, so collection tiles (which link to a category/collection page and render as a different, priceless card) no longer appear among item cards. Collections stay in the category pages.
- Counts after the change: picks 7, leisure 5, finance 36, hanukkah 6.

## v6.41 — Infinite carousels
- Every Embla carousel now loops (`loop: true` by default in `initCarousels`; opt out per carousel with `data-loop="false"`). Prev/next arrows are always active and wrap around. When a carousel has too few slides to fill its viewport, Embla turns the loop off on its own (e.g. a short list that fits on screen).

## v6.43 — Clean option labels
- Source data had system IDs inside option names: GUIDs in 14 eSIM packages (mp-264348, mp-265080, mp-269400, mp-269401) and barcodes in parentheses in 4 options (mp-270562 coffee machine, mp-271869 towel warmer). Removed from products.json, plus a dash stuck to the preceding word normalised ("מ\"ל- " → "מ\"ל - ") and a typo (אוטמטית → אוטומטית). Model numbers and ranges (BJ0758-F00, 37.5-40) are left as is.
- Safeguard: `cleanLabel()` in lib/data.js strips GUID-like IDs and parenthesised barcodes from every option name at render time (options() and the variant headings in the purchase panel), so new data with IDs will not show them.
- QA: all 120 products with options rendered; no IDs in any purchase panel.

## v6.44 — Top nav: no active underline
- V3 primary nav: the active page keeps bold text only; the gold underline (inset box-shadow) was removed.

## v6.45 — Footer headings in gold
- Footer category headings use `text-accent` (Beyond gold #fbbc2c) on the navy footer.

## v6.46 — Every benefit lives in a sub-category (picks · leisure · finance)
- Problem: these categories showed sub-category tiles and, under them, a list titled "כל ההטבות" that held only the benefits listed directly in the category (in finance all 36 were already inside sub-categories, so the list duplicated them).
- Data: the 12 unassigned benefits got `coll` (picks 7, leisure 5). Judgment calls to confirm with the client: Chromebook + payment ring → תקשורת וסלולר; FreshCup → עוברים דירה; Waterfall → הנחות במעמד החיוב; Hanukkah box, Maori Design menorahs, teachers' thank-you gifts → מסורת באשמורת; WayToGo + Voca Tooki → ילדים ונוער; Cinematheque series → קורסי העשרה; smart watch + fitness plan, Cali app → פינוק וספא.
- Category page: with sub-category tiles, only benefits not assigned to any tile are listed below, under "הטבות נוספות ב{category}" (none today). The header count still shows all benefits.
- Sub-category page: own items are shown in full; items pulled in through `link` are capped at 10 (previously the cap could hide own items).
- Links: footer / V3 menu sub-links for categories with sub-category pages go to those pages; old `?sub=` links open the matching sub-category page. Product page "עוד ב…" uses the benefit's sub-category.

## v6.47 — Footer legal links
- "תקנון" renamed to "תקנון ביונד"; added "תנאי שימוש". Order: תקנון ביונד · תנאי שימוש · מדיניות פרטיות · הצהרת נגישות (simulated links, as before).

## v6.47.1 — Fix: artifact published without its CSS
- v6.46 changed the CSS hash (new classes) but only the JS was uploaded, so the artifact referenced a missing stylesheet and rendered unstyled (GitHub Pages was not affected — it builds itself). Uploaded `index-BCI8nrSa.css`, removed the stale one.
- Process: after every publish, the artifact file list is compared to `dist/` by sha256 (missing / different / extra must all be empty).

## v6.48 — Legal pages (demo text)
- New route `#/legal/:slug` (`src/pages/legal.js`): תקנון ביונד (`terms`), תנאי שימוש (`terms-of-use`), מדיניות פרטיות (`privacy`), הצהרת נגישות (`accessibility`).
- Layout: tabs between the four documents · H1 with icon · "updated" date · intro · demo-text notice · sticky table of contents (desktop; stacked on mobile) · numbered sections with numbered clauses (1.1, 1.2…). TOC links scroll in place (hash router) and move focus to the section heading.
- Footer legal links and the checkout "קראתי ואני מסכים/ה לתקנון ביונד" link point to these pages.
- **Demo copy only** — placeholder text to show how the pages sit; fictional contact details (03-0000000, *.example). Real documents to come from the client.

## v6.49 — Menu item spacing
- User menu and V3 categories menu: 4px gap between items (`space-y-1`, sub-list `gap: .25rem`) so a hovered item and the active-page item no longer merge into one block.

## v6.49.1 — Fix: sub-category lists all open
- v6.49 gave `.cat-menu__subs` `display: grid`, which overrode the `hidden` class the chevron toggle uses, so every sub-list was open and the toggle did nothing. The grid now applies only to `.cat-menu__subs:not(.hidden)`. Tested: closed on open, chevron opens and closes.

## v6.50 — Item card border colour
- Theme Options → הגדרות עיצוב → **צבע בורדר לאייטמים**: ברירת מחדל (line/70) / V2 `#c3cedb`. Stored in `config.border` (`default | v2`), applied as `html[data-border]`.
- Scope: item cards only — every `.card.card-hover` (item cards compact/full, sub-category tiles, category icon tiles). Panels and account cards keep the system border.

## v6.51 — V2 border default · emphasised external redemption
- Item card border V2 (`#c3cedb`) is now the default (`THEME_DEFAULTS.border = v2`); saved settings migrate via `themeVer: 3`. The old light line stays available as "קו עדין".
- Cards without a price whose redemption is on the business site: "מימוש באתר בית העסק" is bold, brand colour, with an external-link icon, and wraps to two lines on narrow cards instead of overflowing. In the compact card the quiet "לפרטים" is dropped for these items — the label is the call to action. "הטבה ללא רכישה" is unchanged.

## v6.52 — External-redemption label: one line, store icon
- "מימוש באתר בית העסק" on cards: 12px semibold, no wrap (one line down to a 360px screen, checked on all 35 such cards), no icon (v6.53 — the card opens the product page, so no "external" cue).

## v6.54 — Background video on hover: מתחם האוכל tile
- Home "קטגוריות BEYOND" → מתחם האוכל: on hover/keyboard focus a muted looping background video fades in under a navy shade; icon and label turn white. Video from the client (`video/food.mp4`, re-encoded 640×360 H.264, no audio, 236KB).
- `iconTile({ video })` + `initTileVideos()`: `preload="none"` (loads on first hover), rewinds on leave; off for `prefers-reduced-motion` and touch devices (no hover).
- Mall banners (group collage): prepared and shown as preview, not approved — nothing published.

## v6.55 — Background video on hover: קניון המוצרים tile
- Same treatment as מתחם האוכל (`video/mall.mp4`, client video re-encoded 640×360 H.264, no audio, 418KB). Videos per tile are mapped in `TILE_VIDEOS` in home.js.

## v6.56 — Background video on hover: הצגות ומופעים tile
- `video/shows.mp4` (client video, 640×360 H.264, no audio, 187KB) added to `TILE_VIDEOS`.

## v6.57 — Mall backgrounds V2 (atmosphere images)
- Theme Options → הגדרות עיצוב → **רקעים בקניון**: ברירת מחדל (product image from the group) / V2 · תמונות אווירה. Stored in `config.mallBg` (`default | v2`).
- V2 uses the client atmosphere images `mall/{electric,electronics,home,fashion,kids}.webp` (electric 1200px for the large tile, others 800px; 24–42KB each) with a lighter bottom shade (`from-primary/85 via-primary/25`) so more of the scene shows while the title stays readable.

## v6.58 — Automatic hover on the home category tiles
- `lib/autoHover.js`: "קטגוריות BEYOND" tiles get a simulated hover that moves right → left (DOM order in RTL), one tile every 7s, looping. The active tile gets `.is-auto` (same lift + shadow as `.card-hover:hover`) and a synthetic `mouseenter`, so its background video or Lottie icon plays; `mouseleave` stops it on the next step.
- Pauses while the user hovers or focuses inside the grid (resumes from the next tile), while the grid is <40% visible, and while the tab is hidden. Off for `prefers-reduced-motion`.
- Tile videos now also play on touch devices through the automatic hover (previously hover-only).

## v6.59 — Placeholder videos on the last three category tiles
- Until the client sends dedicated videos: ספורט בילוי ופנאי → shows.mp4, המומלצים שלנו → mall.mp4, רכב ביטוח ופיננסיים → food.mp4 (marked TEMP in `TILE_VIDEOS`, home.js). All six tiles now have a hover video.

## v6.60 — Mall atmosphere backgrounds are the default
- `mallBg` default is now `v2`; saved settings migrate via `themeVer: 4`. The product-image look stays available as "תמונות מוצר".

## v6.61 — ספורט בילוי ופנאי: yoga icon + dedicated video
- Icon: client Lottie (Lordicon wired-gradient-505 yoga, hover-pinch) recoloured to the brand linear gradient → `lottie/cat-leisure.json`. It has no static line drawing, so `LOTTIE_ONLY` makes the tile use the Lottie in both modes: frozen on the resting frame in "סטטיים" (`data-lottie-still`), animated on hover in "מונפשים". The bicycle no longer flashes before load. Footer / menu still use the line-drawn bicycle (`brandIcon`).
- Video: `video/leisure.mp4` (client video, 640×360 H.264, no audio, 314KB) replaces the temporary shows.mp4. Still temporary: המומלצים שלנו, רכב ביטוח ופיננסיים.

## v6.62 — Sub-category tile V2 (full image)
- Theme Options → הגדרות עיצוב → **כרטיס תת־קטגוריה**: ברירת מחדל (image + title on white, like an item card) / V2 · תמונה מלאה. Stored in `config.colCard` (`default | v2`).
- V2 (`collectionCardV2` in cards.js): square tile, the image covers the whole card (object-cover, zoom on hover), navy see-through shade from the bottom, white bold title and a round frosted chevron that turns white on hover — same language as the home mall tiles, so "goes to a category" reads differently from "goes to an item". Applies everywhere `collectionCard` is used (category pages with tiles, mall groups).

## v6.63 — Finance tile video · V2 sub-category tile default
- `video/finance.mp4` (client video, 640×360 H.264, no audio, 247KB) replaces the temporary food.mp4 on רכב ביטוח ופיננסיים. Only המומלצים שלנו still uses a placeholder (mall.mp4).
- Full-image sub-category tile (V2) is now the default (`colCard: v2`); saved settings migrate via `themeVer: 5`. The white-background tile stays available as "כותרת על לבן".

## v6.64 — Heading entrance effect (GSAP SplitText)
- Theme Options → הגדרות עיצוב → **אנימציית כותרות**: ללא (default) / Fade Up Words. Stored in `config.headingFx` (`none | fadeUp`).
- `lib/headingFx.js`: page titles (`h1.h1`) and section titles (`.section-heading__title h2`) are split into words with GSAP SplitText (gsap 3.15, bundled) and animated with the client sample — `y: 40, opacity: 0, stagger: .15, duration: .8, ease: power2.out` — the first time each scrolls into view (IntersectionObserver, 20%). The split is reverted on complete.
- Headings are hidden (`data-fx-pending`) only from JS, so they stay visible if the effect fails; off for `prefers-reduced-motion`. +10KB gzip.

## v6.65 — New footer logo
- Footer logo replaced with the client file `logo_footer.svg` (an SVG wrapping an 823×264 PNG; the PNG was extracted to `src/assets/beyond-logo-footer.png`, 62KB). The previous white logo is no longer used. Note: the logotype gradient ends in dark navy, so "ND" has low contrast on the navy footer.

## v6.66 — White footer logo
- Footer logo replaced with the client file `white_footer_logo.svg` (an 823×264 white PNG extracted to `src/assets/beyond-logo-footer.png`, 39KB). Fixes the low-contrast issue from v6.65.

## v6.67 — Round hero arrows
- Hero slider prev/next buttons are now fully circular (`!rounded-full`) instead of rounded-corner squares.

## v6.68 — Mobile hamburger + chip-row fade
- Navigation V3 on mobile (<768px): the row of three links (home · categories · contact) is replaced by a hamburger to the right of the logo. The drawer adds a collapsible "קטגוריות" list (category icon, optional sub-category toggle) above the general links. Desktop unchanged.
- Sideways-scrolling chip rows (`.hscroll`, e.g. sub-category filters on category pages): a soft mask fade on whichever edge still has more to scroll (`src/lib/scrollFade.js`, RTL-aware, updates on scroll/resize).

## v6.69 — Classic slider is the default
- Theme Options → הגדרות סליידר: "קלאסי" (slider inside the content column) is now the default instead of Full width. `themeVer` 6 migrates saved configs to `slider: default`.

## v6.70 — Classic slider edge
- Classic hero slider (≥768px): a 1px `ring-line` border and a soft `shadow-card`, so the white text fade no longer blends into the page on wide screens. Full-width mode unchanged.

## v6.71 — Animated icons + fade-up headings by default
- Theme Options defaults: category icons → "מונפשים" (Lottie), heading effect → "Fade Up Words" (GSAP). `themeVer` 7 migrates saved configs.

## v6.72 — Buy-button gradient V2 (logo colours)
- Theme Options → הגדרות עיצוב → "גרדיאנט כפתורי רכישה": new V2 option (`btnGrad: v2`, `html[data-btn="v2"]`). The gradient was sampled from the BEYOND wordmark (beyond-logo.png on white), left → right: #f2b236 0%, #eea357 18%, #e89273 36%, #c0717c 50%, #8a5870 60%, #644664 72%, #3d3255 85%, #182046 100% (`--brand-gradient-logo`). A light text-shadow keeps the white label readable on the gold end. The default is still the classic gradient.

## v6.73 — Home carousels on mobile: centred peek (V2)
- Theme Options → "קרוסלות בעמוד הבית · מובייל": new V2 "מרכז עם הצצה" (`mobCarousel: peek`). Below 640px each home product carousel shows one centred item at 72% width, with the previous item peeking in from the right and the next from the left. The carousel bleeds to the screen edges; side items are scaled to .94 at 70% opacity and the active one is full size (no transition under reduced motion). Embla gets `align: center`, `slidesToScroll: 1` through a breakpoint. Desktop and the default (two per row) are unchanged.

## v6.74 — Centred-peek mobile carousels by default
- `mobCarousel: peek` is now the default. `themeVer` 8 migrates saved configs.

## v6.75 — Content-only layout (V2) by default
- Theme Options → הגדרות פריסה: "V2 · תוכן בלבד" (`slots: none`, no side bars) is now the default. The old default is renamed "קלאסי · שלוש עמודות". `themeVer` 9 migrates saved configs.

## v6.76 — Centred carousel headings by default
- Theme Options → יישור כותרות קרוסלות: "מרכז" is now the default. `themeVer` 10 migrates saved configs.

## v6.77 — Mega menu option
- Theme Options → הגדרות ניווט → checkbox "מגה מניו" (`megaMenu: on`, nav V3 only, default off). "קטגוריות" opens a full-width panel under the header instead of the dropdown. The panel holds the six "קטגוריות BEYOND" tiles (same `iconTile`, with Lottie icons and hover videos initialised on first open), which drop in from the top one after another (70ms stagger, right → left). It closes on outside click, Esc or link click. Reduced motion: no animation. `TILE_VIDEOS` moved to cards.js and is shared with the home grid. The header re-renders when `megaMenu`/`catIcons` change.

## v6.78 — Buy-button V3: gradient outline
- Theme Options → גרדיאנט כפתורי רכישה: new "V3 · מסגרת גרדיאנט" (`btnGrad: outline`). White pill, navy text and a 2px gradient border sampled from the client reference ("טיולים מאורגנים"), left → right: #feaf54, #fca06b 18%, #fa947f 38%, #f88e88 48%, #d17d80 58%, #a86a78 68%, #815871 78%, #5a476a 88%, #172a5e (`--brand-gradient-outline`). On hover the fill turns a soft peach (#fff4ec).

## v6.79 — Logo background option
- Theme Options → הגדרות עיצוב → "רקע לוגו · קטגוריות BEYOND" (`logoBg: on`, default off). The BEYOND wordmark (client file beyond_clean.svg → `src/assets/beyond-wordmark.webp`, 19KB) is shown at 7% opacity behind the home "קטגוריות BEYOND" block and behind the open mega menu. The mega menu gets more vertical padding in this mode.

## v6.80 — Page background gradient option
- Theme Options → הגדרות עיצוב → "רקע עמוד" (`pageBg`, default `none`). V2 `all` puts the client gradient (#e5ecf5 → #fff, top to bottom) on the body of every page; V3 `contact` applies it only on the contact page. `render()` now sets `html[data-page]` (first path segment, or `home`) for page-scoped options.

## v6.81 — BEYOND wordmark peeking above the footer
- Theme Options → הגדרות עיצוב → "לוגו מעל הפוטר" (`footerLogo: on`, default off). The wordmark (beyond_clean.svg, width min(86vw, 1000px)) sits on the footer top edge with its upper 65% visible; the lower 35% hides behind the footer (a `::before` with z-index -1; the footer has no stacking context). The footer gets matching top margin, `0.65 × logo height + 3rem`.

## v6.82 — Full carousel cards by default
- Theme Options → סגנון כרטיס קרוסלות: "מלא, כמו בעמוד קטגוריה" is now the default. `themeVer` 11 migrates saved configs.

## v6.83 — Page gradient + footer wordmark by default
- New defaults: `pageBg: all` (#e5ecf5 → #fff on every page) and `footerLogo: on` (wordmark peeking above the footer). `themeVer` 12 migrates saved configs.

## v6.84 — Instant tile videos in the auto-hover loop
- `autoHover.js` now buffers each tile video before its turn: the first two when the grid comes within 600px of the viewport, then the next tile while the current one plays (7s ahead). Mobile Safari ignores `preload`, so the buffering is forced with a muted, invisible play → pause. The video now appears as soon as the timer switches tiles, with no multi-second wait on mobile.

## v6.85 — Gradient-outline buy buttons by default
- Theme Options → גרדיאנט כפתורי רכישה: "V3 · מסגרת גרדיאנט" (`btnGrad: outline`) is now the default. `themeVer` 13 migrates saved configs.

## v6.86 — Papa John's Hanukkah image
- `food-272569` ("פאפא גונס לחנוכה 2026") image replaced with the client file (papajones.webp), cropped to a square that keeps the logo and pizza, then upscaled to 800px (`catalog/8ec0d4e3f8ce-800.webp`).

## v6.87 — Payment ring image
- `picks-270784` ("טבעת תשלום מעוצבת") image replaced with the client file (hatabaat.webp). The image was padded to a square by extending its edge columns, so nothing is cropped (`catalog/cb0671691946-800.webp`).

## v6.88 — Waterfall image
- `picks-272961` (Waterfall faucets) image replaced with the client file (waterfall.webp), cropped to a square around the faucet (`catalog/8c33487f48ee-800.webp`).

## v6.89 — Itay Levi image
- Both Itay Levi shows (`shows-272935` ירושלים, `shows-266092` מנורה) now use the client photo (itaylevi.webp), cropped to a top-aligned square.

## v6.90 — Shlomo Artzi image
- `shows-269890` now uses the client photo (shlomo_artzy.webp), cropped to a top-aligned square.

## v6.91 — New pages open at the top
- Bug: clicking a related product at the bottom of a product page opened the new page mid-way. The router's `scrollTo(0,0)` was animated by `html { scroll-behavior: smooth }` and could be cut short. Route changes now scroll with `behavior: instant`, re-checked on the next frame, and `history.scrollRestoration` is set to `manual`.

## v6.92 — Unique home carousels + ordering
- Each product now appears in only one home carousel: the first in page order, so Hanukkah deals are no longer repeated under picks and food. Same-title duplicates count as one.
- מתחם האוכל: doughnut packs (titles with "סופגני") go last, and the list is trimmed to 16 so they are kept.
- הצגות ומופעים: leads with איתי לוי ירושלים · שלמה ארצי · איתי לוי מנורה. The two Itay Levi cards share a photo, so they are not placed side by side.

## v6.93 — Mega menu by default
- Theme Options → הגדרות ניווט → "מגה מניו" is now on by default (`megaMenu: on`; unchecking stores `off`). `themeVer` 14 migrates saved configs.

## v6.94 — Second Itay Levi photo
- `shows-266092` (איתי לוי - מנורה) now uses the client's second photo (pool shot), cropped to a top-aligned square, so the two Itay Levi shows no longer share an image.

## v6.95 — Heading animation: home carousel titles only
- Fade Up Words now runs only on the home page carousel titles (`section[data-embla]` headings: Hanukkah, picks, food, shows, leisure, finance). Page titles (h1), category/product/contact headings, and the categories and mall block titles are static.

## v6.96 — Animated footer wordmark
- The wordmark above the footer is now built from six letter images (client files b/e/y/o/n/d → `src/assets/wordmark/`). Each letter is positioned on the box it had in beyond_clean.svg, so the placement is unchanged (upper 65% visible, the rest behind the footer).
- `src/lib/footerWordmark.js` (GSAP): when the footer scrolls into view, the letters rise from behind it one after another (back.out, 0.11s stagger), ride a short wave, and the O with its spark spins once. The animation replays after the visitor scrolls back up and returns. On desktop, a soft wave follows the pointer across the letters. With reduced motion, the letters are shown in place with no animation.

## v6.97 — Footer wordmark: entrance only
- Simplified per the client: the letters only rise from behind the footer one after another. The wave, the O spin and the pointer wave are removed. The entrance still replays after the visitor scrolls back up and returns.

## v6.98 — Saved theme versions
- Theme Options footer: a name field and a "שמירת גרסה" button save a snapshot of every theme option (the `THEME_DEFAULTS` keys) under that name. The list "גרסאות שמורות" shows each version with its save time, a "טעינה" button (applies the whole snapshot in one step) and delete. The version that matches the current settings is marked "פעילה". Saving under an existing name updates it. Options added after a version was saved load with their defaults. Versions are kept in this browser only (localStorage `beyond-theme-versions`) and survive a reset. "איפוס להגדרות ברירת המחדל" is unchanged.

## v6.99 — GitHub Pages link in Theme Options
- Under the Theme Options subtitle: a "לאתר ב־GitHub Pages" link (https://leonavit.github.io/Beinleumi-beyond/), opening in a new tab.

## v7.00 — Carousel indicators, item counts, minimum 5 items
- Home carousels never drop below 5 items. If de-duplication would leave fewer, repeats fill the carousel back up (ספורט בילוי ופנאי: 4 → 5; the Cinematheque series also appears under shows).
- Position indicator under every product carousel (`[data-embla-dots]`): one dot per page of slides, for example 25 items at 5 per view → 5 dots, with the active dot wide. Dots are clickable. Above 12 positions (mostly the one-per-slide mobile carousels), a slim progress track replaces the dots. The indicator is hidden when everything fits on one page.
- Theme Options → כותרות: checkbox "כמות פריטים ליד הכותרת" (`carouselCount`, default off) shows "(N)" after each home carousel title, as on category pages.
- All carousels are infinite (Embla `loop`), except where every item already fits on screen (e.g. 5 items at 1920px).

## v7.01 — 3-page carousels, favorites, OTP login (simulation)
- **Home carousels show exactly 3 pages** (`productSection({ pages: 3 })` → `data-pages`). `ui.js` keeps 3 × items-per-view at the current width: 15 at 5 per view, 12 at 4, 3 in the mobile peek layout. It rebuilds on breakpoint change (ResizeObserver → `fit()` + `reInit`). Carousels with fewer items show fewer pages (Hanukkah 6, picks 5). Only the visible ≤15 items count for de-duplication. The "(N)" count follows the trimmed number.
- **ספורט בילוי ופנאי** is topped up with the items its sub-category tiles link to (kids' shows, culinary tours, lectures, cooking courses, card discounts), so it reaches 15.
- **Theme Options → new block "חשבון משתמש"** (both off by default):
  - **הוספה למועדפים** (`favs`): a heart on every item card (`favButton`, pop animation; also marks it pressed), a heart shortcut with a count in the header, "המועדפים שלי" in the user menu / drawer, and a `#/favorites` page (grid + empty state). Stored in `state.favorites`.
  - **התחברות והרשמה עם קוד OTP** (`auth`): the site starts logged out. A "התחברות" button replaces the account menu. The modal (`src/lib/account.js`) has the tabs לקוח קיים (mobile number) / להרשמה (first/last name, e-mail, ID, mobile, required terms + optional marketing consent, with field validation). Then an OTP step: 6 boxes with auto-advance, backspace and paste, a 30s resend timer, "עריכת הפרטים", and a shake on a wrong code. The demo code is always **123456** and no SMS is sent. After login the header shows the usual account bubble "שלום, <name>" (registration uses the entered first name, an existing customer is דנה). Logout is real. Personal pages show a login gate while logged out. Clicking a heart while logged out opens the login and saves the item afterwards.

## v7.02 — Login flow + favorites by default; Hanukkah and picks fill 3 pages
- `favs` and `auth` are now on by default: the site opens logged out with "התחברות" in the header, and hearts on the cards. `themeVer` 15 migrates saved configs. Both can still be switched off in "חשבון משתמש".
- מבצעי חנוכה: every product with "חנוכ" in the title (holiday deals, hanukkiya tours, a hanukkiya craft kit), then kids' shows. The plain doughnut packs stay in מתחם האוכל.
- המומלצים שלנו: the 5 picks, then priced mall items, one from each mall group in turn (electric, home, electronics, kids, fashion).
- All six home carousels now have 3 full pages at every width (15 / 12 / 3), with no repeated items.

## v7.03 — Typing search placeholder; header heart only when logged in
- The header favorites heart shows only when the visitor is logged in.
- The header search placeholder types itself letter by letter with an uneven rhythm: "חפש קטגוריה…" → "חפש ביטוי…" → "חפש מוצר…". Each phrase pauses, erases and moves to the next. It holds still while the field is focused or has text, and with reduced motion it shows "חפש מוצר…" statically.

## v7.04 — Login required before payment
- Cart "לתשלום" (`data-action="checkout"`): while logged out it shows a toast and opens the login/registration modal. After a successful OTP, the payment step opens automatically. Viewing and editing the cart still works while logged out.

## v7.05 — Favorites count fix
- Bug: the header favorites badge showed 5 while 3 items were saved. Older saved states still held two placeholder ids from the original defaults (`h-dead-sea`, `e-rock`), and the badge counted them although no such products exist. `favIds()` now counts only ids of real products, and the next toggle drops the stale ids from storage.

## v7.06 — Favorites count moves into the user menu
- The header heart shortcut (next to the notifications bell) is removed. The count now shows as the yellow bubble on "המועדפים שלי" in the user menu and drawer (`[data-fav-count]`, same style as ההודעות שלי). It updates live when a heart is toggled.

## v7.07 — Cleaner mall tiles on the home page
- The קניון המוצרים group tiles now show only the title and the "N תתי-קטגוריות →" line. The round icon badge is removed from every tile, and the sub-category chips are removed from the large tile (מוצרי חשמל).

## v7.08 — One-page checkout
- Cart "לתשלום" now goes to a page, `#/checkout?use=<wallet amount>`, instead of a popup (login is still required first, and after login the visitor lands on it).
- The page has three numbered sections, with a sticky order summary beside them (thumbnails, total, wallet, amount to pay, a "תשלום ₪X" button and a link back to the cart):
  1. פרטי המזמין, prefilled.
  2. אמצעי תשלום: card holder, card number, expiry, CVV, holder ID, number of installments and card brand chips. When the wallet covers the full amount, a note replaces the card fields.
  3. אישור: terms (pre-checked) and marketing opt-in.
- No validation. The pay button places the order (orders and wallet transactions update as before) and goes to `#/checkout/success`. The "הדמיה" wording was removed from the cart and the payment step. The old popup `checkout()` was removed.

## v7.09 — Auto-hover loop in the mega menu
- The mega menu tiles now run the same automatic hover loop as the home "קטגוריות BEYOND" grid (lift, video, Lottie), right to left, every 3.5s (`data-auto-hover="3500"`; the home grid stays at 7s). It starts when the panel opens, pauses while the pointer or focus is inside it, and stops when the panel closes.
- `autoHover.js` now keeps one loop per slot (`page` / `mega`, each with its own timer), so the two loops run independently. Tiles may be direct links or wrapped one level deep.

## v7.10 — Navy search border
- The header search field border changed from the light grey `line-strong` to the brand navy (`--color-primary`, #18285f).

## v7.11 — Item count fades in
- With Fade Up Words on, the "(N)" count beside a carousel title no longer rises with the words. It fades in from transparent (opacity only, 0.7s), starting just as the last title word lands.

## v7.12 — Product page: no gap between image and description
- Bug: on products with a tall purchase panel (many seat types, e.g. shows-271700), a big empty gap opened between the image/title and "על ההטבה". The panel spans both grid rows, and the grid shared its extra height between them, so row 1 stretched. The grid is now `xl:grid-rows-[auto_1fr]`: row 1 hugs the image and title, and row 2 absorbs the panel's extra height. The description sits 24px under the image.

## v7.13 — Hover: image zoom instead of lift
- `card-hover` no longer lifts the card or adds a shadow. On hover, focus or the auto-hover loop, only the card image scales to 1.05 inside its frame (0.5s ease-out), as on the home mall tiles. The card itself does not move. This applies to all item cards (carousels, category grids, favorites) and to the auto-hover / mega menu tiles. No zoom with reduced motion.

## v7.14 — Description rule lines removed
- Decorative rule lines from the source descriptions ("_____", 4+ of `_ = ~ — – - *`) are cleaned. Each is replaced by a plain paragraph break, both in `public/data/descriptions.json` (2 of 378 descriptions: shows-271700 היסטריה, leisure-265642) and at render time in `fillDesc()` as a safety net for future imports.

## v7.15 — Hanukkah carousel removed from the home page
- `DEFAULT_MODULES.hanukkah` is now `false`, and `themeVer` 16 switches it off in saved states. The carousel code stays, so it can be turned back on from the review toolbar's module list. Since it no longer runs first, its items (Hanukkah food deals, kids' shows) go back to מתחם האוכל / הצגות ומופעים / ספורט בילוי ופנאי.

## v7.16 — Mall tiles flip to show sub-categories
- Every קניון המוצרים tile on the home page has a small round button in its top-right corner (Lucide `rotate-3d`). Pressing it turns the tile over in 3D with GSAP: `rotationY` 0↔180 over 0.9s with power3.inOut, plus a slight dip in scale mid-turn. It snaps instantly under `prefers-reduced-motion`. The code is in `src/lib/mallFlip.js` (one delegated listener).
- The back of each tile is navy and shows:
  - the group name
  - a scrollable list of its sub-categories, each linking to `#/collection/{id}` (two columns on the large tile from md up)
  - a white "לכל {group}" pill that links to the group page
- The front face is unchanged. The faces swap `inert` so keyboard focus only reaches the visible side. Esc flips the tile back, and the button's `aria-pressed` and label update with each flip.
- The markup is `.mall-flip > .mall-flip__inner (preserve-3d) > front <a> + back <div>`, with the button as a sibling above both faces, so the image tile no longer has a link nested inside a link.

## v7.17 — Mall banners V3
- 5 new banners for the home "קניון המוצרים" bento (`public/mall/v3/`: electric, electronics, home, fashion, kids). Products fill the frame with little empty space, on a navy / mauve / coral / gold palette matched to the brand gradient.
- Theme Options → הגדרות עיצוב → רקעים בקניון now has three options: תמונות מוצר, V2 (light atmosphere images in `public/mall/`, still the default) and V3 (the new banners). `themeVer` 17 sets saved states back to V2.

## v7.18 — Mall tiles: one per row on mobile
- Below `sm`, the home mall grid is a single column, so a flipped tile is wide enough to read its sub-category links. The big tile (מוצרי חשמל) stays square, and the four smaller tiles use 4:3. From `sm` up the layout is unchanged: 2 columns, then the md bento with the big tile spanning 2×2.

## v7.19 — Mobile login icon without the extra ring
- When logged out on mobile, the התחברות button loses its outline, background and padding (`max-sm:` overrides). Only the `circle-user-round` icon shows, at 24px, inside a 40px tap area. The icon already draws its own circle, so the outline was a second ring. From `sm` up it is still the outlined "התחברות" pill.

## v7.20 — Mall on mobile as a peek carousel (theme option)
- New option under Theme Options → הגדרות עיצוב → "קניון המוצרים · מובייל", stored as `config.mallMobile`:
  - `grid` (default): one tile per row, as in v7.18.
  - `carousel` (V2): one tile centred at 78% width, with the previous and next tiles peeking in from both sides. It loops, swipes, and shows dots.
- How it works: the section gets `data-embla data-embla-mobile data-peek`. `initCarousels` treats `data-embla-mobile` as `active:false` with a `(max-width: 639px)` breakpoint that sets `active:true, align:center`. From `sm` up, the same slides lay out as the usual bento grid (`.mall-carousel .embla__container` becomes a CSS grid), so tablet and desktop look the same in both modes.
- In carousel mode the tiles are 4:5 on mobile, which leaves room for the sub-category list when a tile is flipped. The flip still works on every slide. `mallFlip` now clears GSAP's inline transform once the flip ends, so the peek carousel's scale applies again.

## v7.21 — Seconds countdown on קטגוריות BEYOND · mall hover text in gold
- **Countdown:** the home "קטגוריות BEYOND" grid has `data-auto-countdown`. While the automatic hover loop runs, the active tile shows the seconds left before the loop moves on (7 → 1) in its bottom-right corner. It uses 9px bold tabular figures in the button gold (`--color-accent`), and is `aria-hidden`.
- The number refreshes every 200ms and disappears when the loop pauses (the user hovers or focuses the grid, the grid scrolls off-screen, or the tab is hidden). On video tiles it stays gold, because the white filter now skips `.auto-count`. The mega menu loop has no countdown.
- **Mall hover:** hovering or focusing a קניון המוצרים tile turns its title and sub-category count gold (`group-hover:text-accent`), with a 300ms colour transition.

## v7.22 — New mall hero banner · gold hover on flipped sub-category links
- **Hero slide 2 (קניון המוצרים):**
  - **Image:** replaced the kitchen photo, which read as "a living room", with a banner built from the project's own V3 mall images. Five tilted product cards (electronics, appliances, fashion, home, kids) sit on a brand gradient (coral → plum → navy) with gold light rays, bokeh and sparkles. The script is `/tmp/banner/make.py`, regenerated from `public/mall/v3/*`.
  - **Files:** `catalog/hero-c2m-{800,1600}.webp` is 16:9 for mobile. `catalog/hero-c2m-wide-{1600,2400}.webp` is 3:1 for desktop, served through `<picture>` via the new campaign field `imgWide`, so desktop shows the whole composition instead of a crop.
  - **Copy:** "קניון המוצרים" with the eyebrow chip "5 עולמות · מחירי מועדון", new body text, and the CTA "לקניון המוצרים".
  - **Dark tone:** new campaign field `tone: "dark"`. On desktop the slide gets a navy wash from the text side with white text, a gold eyebrow and the yellow CTA. On mobile the text stays below the image as usual.
- **Mall flip:** the sub-category links on the back of a flipped tile turn gold (`--color-accent`) on hover or focus.
- **Merge:** includes the V4 mall backgrounds option ("אווירה בהירה עם זהב", `public/mall/v4/*`). Another session published it to the artifact without pushing it to git; it was reconstructed here from the live bundle, with identical images (matching sha256).

## v7.23 — Header counts reset on sign-out
- `logout()` empties the cart as well as the auth state. If the user signs out on `#/cart` or `#/checkout`, they go back home, as they already did from the other personal pages.
- While logged out, the notification bubble shows no count. `renderHeader` and `syncHeader` count unread notifications only when `loggedIn()`, and the same applies to `[data-msg-count]`. Signing back in brings the unread count back, since notifications belong to the account. A cart started as a guest still shows its own count.

## v7.24 — V4 mall images replace V2
- The light pastel series with gold accents (formerly V4) now lives in `public/mall/` and is the V2 option (still the default). The previous V2 images remain in git history; `public/mall/v4/` and the V4 theme option are removed.
- `themeVer` 18 moves saved states that picked V4 to V2.

## v7.25 — All mall background series selectable; mobile menu category tiles
- Theme Options → הגדרות עיצוב → רקעים בקניון now offers every series: תמונות מוצר, V2 (light pastel with gold, `public/mall/`, still the default), V2 מקורי (the first atmosphere images, restored to `public/mall/orig/`) and V3 (brand-colour banners, `public/mall/v3/`).
- Theme Options → הגדרות ניווט → תפריט · מובייל: new option "V2 · בלוקים כמו קטגוריות BEYOND". In the mobile drawer, "קטגוריות" stays closed by default; tapping it opens the home page's category icon tiles, two per row (instead of the list). Default stays the list. Lottie icons start the first time the tiles open.

## v7.26 — Carousel item count on by default
- Theme Options → "כמות פריטים ליד הכותרת" is now checked by default (carousel titles show the item count, e.g. "מתחם האוכל (16)"). `themeVer` 19 turns it on for saved states; it can still be switched off.

## v7.27 — Login popup
- Removed the "הדמיה בלבד" note from the login / registration popup (the demo code still arrives in the toast after sending).
- On mobile the popup is a floating card in the middle of the screen with side margins, not a full-width bottom sheet (`openModal({ center: true })`; other modals unchanged).

## v7.28 — Header login icon stroke
- On mobile the login icon is drawn at 24px while the other header icons are 20px, so its line looked thicker. Its stroke is now scaled to 1.46 so it renders with the same line weight as the search, bell and cart icons.

## v7.29 — Registration form
- שם פרטי and שם משפחה sit side by side in one row on mobile too (two-column grid at every width).

## v7.30 — Mall hero slide uses the V2 images
- Hero slide 2 (קניון המוצרים) is rebuilt from the current V2 mall images (`public/mall/*.webp`, light pastel with gold) instead of the V3 ones. Same composition: five tilted white-framed cards on the dark brand gradient (coral → plum → navy) with gold rays, bokeh and sparkles; the right side stays clean navy for the text.
- Files: `catalog/hero-c2m-{800,1600}.webp` (16:9, mobile) and `catalog/hero-c2m-wide-{1600,2400}.webp` (3:1, desktop). The generator is now in the repo: `python3 tools/hero-mall-banner.py public/mall public/catalog`.

## v7.31 — Mall peek carousel is the mobile default
- Theme Options → קניון המוצרים · מובייל: "V2 · קרוסלה עם הצצה" is now the default (one block in the centre, the neighbours peeking in). `themeVer` 20 moves saved states to it; "בלוק בכל שורה" is still selectable.

## v7.32 — Mobile menu category tiles are the default
- Theme Options → הגדרות ניווט → תפריט · מובייל: "V2 · בלוקים כמו קטגוריות BEYOND" is now the default ("קטגוריות" closed, tap opens the tiles two per row). `themeVer` 21 moves saved states to it; the list is still selectable.

## v7.33 — 6 slides in home carousels on mobile
- Home carousels are trimmed to 3 pages (`data-pages`). On mobile a page is one slide, so they showed only 3 items. Below 640px they now keep 6 slides (or all the items if there are fewer); the title count follows.

## v7.34 — צ'וקה in the food carousel
- Home "מתחם האוכל" carousel: the existing item "ארוחה משפחתית אסיאתית ברשת צ'וקה" (`food-270653`) replaces "Freshop- פרוזן יוגורט" in the same position. The Freshop item stays in the food category page.
- "ארוחת בוקר זוגית ברשת קפה גרג" (`food-265466`) moves into the place of "Freshop- קרפ צרפתי", which leaves the home carousel (it stays in the food category page).
- "מארז משולב של 4 סופגניות - 2 רגילות + 2 מיוחדות ברשת גולדה" (`food-272547`) takes the first place, instead of "פאפא גונס לחנוכה 2026" (`food-272569`), which leaves the home carousel.

## v7.35 — iPhone 18 Pro Max in המומלצים שלנו
- Home "המומלצים שלנו" carousel: the existing mall item "iPhone 18 Pro Max 256GB מבית Partner" (`mp-272284`) takes the place of "FreshCup – מדיח כוסות וכלים" (`picks-271923`), which leaves the carousel.

## v7.36 — Mall hero slide in the same composition as the others
- Hero slide 2 (קניון המוצרים) now matches slides 1 and 3: a photo on the left, the light fade on the right, dark title and text, no eyebrow and no dark tone.
- Photo: the V2 "electric" image (fridge, washer, vacuum, laptop, mixer, espresso machine on marble podiums with gold accents), extended to the right with its own background colour so the products stay on the left. Files: `catalog/hero-c2-{800,1600}.webp` (16:9, mobile) and `catalog/hero-c2-wide-{1600,2400}.webp` (3:1, desktop, so the whole group shows uncropped).
- The previous tilted-cards banner (`hero-c2m-*`) is removed; `tools/hero-mall-banner.py` can still rebuild it.

## v7.37 — Typing search placeholder on the mobile search page
- The mobile search page field (`#pq`) now runs the same self-typing placeholder as the header search ("חפש קטגוריה…", "חפש ביטוי…", "חפש מוצר…"); it pauses while the field has focus or text and stays static with reduced motion. Each field keeps its own timer, so the two never cut each other off.

## v7.38 — Countdown in the mega menu
- The mega menu category tiles show the same seconds countdown as home "קטגוריות BEYOND" on the auto-hovered tile (bottom corner), counting down its 3.5s step.

## v7.39 — Order history: order number beside its label
- In the order cards the order number now sits right after "מספר הזמנה:" (right-aligned like the date and status), instead of being pushed to the left edge. The number itself stays left-to-right inside a `<bdi dir="ltr">`.

## v7.40 — Shipping address on the checkout page
- When the cart holds physical goods that are shipped (mall products, or items whose title says "משלוח עד הבית" / "הובלה"), the checkout gets a "כתובת למשלוח" step after "פרטי המזמין": city, street, house no., apartment, floor, postal code (optional), a phone for delivery coordination and a note for the courier, plus an estimated delivery time. Steps renumber automatically.
- Benefits, vouchers, tickets and digital items (e.g. שובר, תו, כרטיס, קוד, דיגיטלי) do not trigger it. In the order summary, shipped lines get a small "משלוח עד הבית" label. `isShipped(p)` in `src/pages/service.js` holds the rule.

## v7.41 — Darker item border on hover
- Product and collection cards: on hover (and keyboard focus) the whole card's border turns darker (#8592ab), together with the existing image zoom. Category icon tiles are unchanged.

## v7.42 — Account pages: right-hand navigation
- The user-menu pages (ארנק דיגיטלי, היסטוריית הזמנות, המועדפים שלי, ההודעות שלי, פרטים אישיים) get a navigation bar on the right (desktop, ≥1024px) with the same greeting, pages, icons, counters and "להתנתק" as the header user menu. The current page is bold and highlighted. It shows only when logged in, and not when the old personal right column (Theme Options → layout) is on.

## v7.43 — Mall hero slide: full-width panorama
- New photos for hero slide 2 in the same V2 style (pastel, marble podiums, gold accents), with the appliances spread across the whole width like slides 1 and 3; the light fade covers the right side under the text. `catalog/hero-c2-{800,1600}.webp` (16:9) and `catalog/hero-c2-wide-{1600,2400}.webp` (3:1) are separate shots made for each ratio.

## v7.44 — Mall hero slide: original composition + more products on the right
- Back to the original V2 "electric" shot (fridge, washer, vacuum, laptop, mixer… on marble podiums), unchanged on the left, now continued to the right with the V2 "electronics" shot (tablet, phone, headphones, earbuds, watch, speaker, power bank), tone-matched and blended at the seam, so the products spread across the slide under the light fade. Replaces the single-row panorama of v7.43.
- Generator: `python3 tools/hero-mall-panorama.py` (reads the two square source shots; writes the 16:9 and 3:1 images).
- v7.45: the added electronics are scaled to 62% and stand on the floor line, so the tablet and phone are smaller than the washing machine; the space above them is the shot's own blurred wall tone.

## v7.46 — Right-click review notes
- Right-click anywhere on the site → a small form to add a note on that spot (text + optional name, remembered). Shift + right-click keeps the browser menu. Theme Options → חשבון משתמש → "הערות בקליק ימני" (on by default) turns it off.
- Each note is pinned on its page as a numbered marker at the clicked point (anchored to the element, re-placed on resize); clicking a pin shows it with "סימון כטופל" / "מחיקה".
- A yellow "הערות" tab (under the settings gear) opens a panel with all notes grouped by page, the open count, links to each page, and CSV export (Excel-ready, UTF-8 BOM) / import.
- Storage (`src/lib/notes.js`): in the claude.ai artifact the notes go to the artifact's shared database (`db`, collection `notes`, declared together with `downloads`), so they persist across reloads, devices and reviewers; a copy is always kept in localStorage, which is the only store outside the artifact (local dev / other hosting) — export to CSV there.
- v7.47: deleting a note works inside the claude.ai artifact. `window.confirm()` is blocked there (it returned false, so nothing was deleted); delete is now two-step in the page ("מחיקה" → "למחוק? לחיצה נוספת").
- v7.48: a deleted note no longer comes back. Before, a db snapshot that still held the note re-added it locally, and the next snapshot then "pushed up" what looked like a local-only note, writing it back. Now deleted ids are kept as tombstones (never shown, re-deleted if seen in the db), and only notes marked `pending` (written here, not yet confirmed by the db) are ever pushed up.

## v7.49 — Notes: drag to move, required layout choice
- Pins can be dragged to a new spot (press, move, release). The note re-anchors to the element under the drop point and the new position is saved (shared db + local copy). A plain click still opens the note.
- The add-note form has a required "ההערה עבור" choice: דסקטופ / ניידים / גם וגם (single choice; saving without it shows an error). Pins show only in the matching layout (desktop ≥1024px, mobile below); the panel lists every note with its tag and marks the ones hidden in the current layout. The CSV has an "עבור" column. Older notes count as "גם וגם".
- v7.50: an eye button under the yellow "הערות" tab hides / shows the note pins on the site (remembered per browser; the notes themselves are kept). Saving a new note shows the pins again.

## v7.51 — Wider purchase panel option on the product page
- Theme Options → הגדרות פריסה → עמוד מוצר: "V2 · בלוק רכישה רחב". On screens ≥1280px the left purchase block grows by 150px (380 → 530px) and the right content column shrinks by the same amount (it is the 1fr column). Default stays 380px. Via `html[data-ppanel="wide"] .product-layout`.

## v7.52 — Notes on popups
- A note added inside an open popup (anything in `#modal-root`: login / registration, confirmations, quick views…) belongs to that popup (`ctx: "modal:<id>"`, `ctxTitle` = its heading). Its pin is drawn on the popup itself, above its content, follows scrolling inside it, and shows whenever that popup is open — from any page. Closed popup = no pin on the page. If the popup's content changes (e.g. the כניסה / הרשמה tabs), a note shows only while its element is visible.
- Drag, done / delete, the desktop / mobile choice and the eye toggle work the same. The notes panel groups them as "פופאפ · <title>"; the CSV has "פופאפ" and "ctx" columns.

## v7.53 — Notes eye on the bubble · bank-style login
- The eye (show / hide note pins) is now yellow like the notes bubble and peeks out of the bubble's middle, tucked under it (`.notes-dock` holds both). Pins hidden = paler yellow with the crossed eye.
- Theme Options → חשבון משתמש → סגנון התחברות (`authStyle`): "פופאפ לקוח קיים / הרשמה" (default, unchanged) or "V2 · כמו אתר הבנק": a dark navy card built like the bank's login — user icon, "כניסה עם קוד משתמש וסיסמה", "שכחת? ניתן לשחזר באתר הבנק", underlined fields with floating labels and a yellow "?" that opens a hint, and a yellow gradient "המשך לאתר Beyond". Simulation: any user code and password log in. "הרשמה עם טלפון נייד" opens the regular registration with OTP.

## v7.54 — Wide product purchase panel is the default
- Theme Options → הגדרות פריסה → עמוד מוצר: "V2 · בלוק רכישה רחב" (530px on ≥1280px) is now the default and listed first; themeVer 22 moves saved states to it. "בלוק רכישה רגיל" (380px) is still selectable.

- v7.55: the notes eye now peeks out from under the bubble (below it, centred) instead of from its side.

## v7.56 — Missing sub-category items · editing notes · footer
- `scripts/import_grok.py` imports the supplementary sheet `scripts/source/grok-items.csv` (+ images in `scripts/source/grok-images/`, saved as `catalog/gk-<id>-800.webp`). 53 items added: קוראים ונהנים 7, ספרים וכתבי עת 8, אתרים ופארקים 7, מוזיאונים 8, Food Appeal 8, קורסי בישול +7, מופעים לילדים ונוער +8. 3 rows were already in the catalogue and skipped (הספרים הראשונים שלי – מארז לפעוטות, מעורב ירושלמי, שישי משפחתי עם קרן).
- Rows marked "אתר אשמורת" are real Ashmoret items (ids `<cat>-<ite>`, `mp-<ite>`); "מועדון N / מוזל M" options become club / reduced options. Rows marked "מחקר רשת" (6 cooking courses, 5 kids' shows) are businesses from the web, not club benefits: ids `<cat>-wNN`, `webItem: true`, and the product page says "פריט להמחשה מאתר … · עדיין לא הטבה במועדון, המחיר משוער". One of them (מבשלים חוויה) has no image.
- Review notes can be edited: "עריכה" on the pin's popover and in the notes panel opens the same form filled in (text, name, desktop / mobile). The note keeps its place and status; it shows "נערכה".
- Footer: removed "אבטיפוס Greybox — כל הנתונים פיקטיביים" (only "© 2026 Beyond" remains).
- Notes on menus: like popups, a note added inside an open menu — mega menu, categories dropdown, user menu, popovers — belongs to it (`ctx: "layer:<id>"`) and its pin shows on the menu whenever it is open. Writing the note no longer closes the menu (clicks in the note form / on pins are ignored by the menus' click-outside handlers). Panel group: "מגה מניו · קטגוריות" etc.

## v7.57 — Small footer logo off by default
- The small white BEYOND logo inside the footer is hidden by default. Theme Options → הגדרות עיצוב (footer settings) → checkbox "לוגו לבן קטן בתוך הפוטר" (`footerSmallLogo`, default `off`) shows it. themeVer 23 moves saved states to off.

## v7.58 — One category page template
- Every category page now uses one template (for development: a single "category page" template, not layouts that change with the amount of content):
  1. title row; 2. filter chips — the category's first level (sub-categories in מתחם האוכל / הצגות ומופעים, the 5 product groups in קניון המוצרים), the same `chip` component everywhere, setting `?sub=` / `?group=`; 3. sub-category tiles in the standard tile grid under a section heading with a count (in the mall one section per group, or per group part such as "מוצרי חשמל למטבח"); 4. benefits in the product grid with sorting.
- Parts with no data are left out. No carousels on category pages any more (the mall's group carousels and its large icon buttons are gone). The tile heading is "תתי-קטגוריות (N)" instead of "בחרו תת-קטגוריה".
- Choosing a mall group keeps the category title and highlights the chip, like choosing a sub-category in מתחם האוכל.

## v7.59 — One CTA on item cards
- Client request: every item card shows the same button — "לפרטים" with the brand (gradient-border) style that "לרכישה" had. Previously priced items said "לרכישה" and the rest had a plain grey "לפרטים".

## v7.60 — Product photo gallery (demo)
- Product page: when a product has `gallery: [{ img, credit, source }]` (2+ photos) the single image becomes a slider — swipe / scroll-snap, arrows (hidden at the ends), a "1 / 3" counter, dots (active = wide yellow), and a thumbnail row under the photo (active thumbnail outlined). Arrow keys work on the focused slider. The credit line follows the current photo.
- Demo in קניון המוצרים: LG StanbyME 2 (mp-270856, טלוויזיות) — 3 LG Electronics press photos (Flickr LGEPR, CC BY 2.0, found via Openverse), square-cropped by `scripts/build_gallery.py` (originals in `scripts/source/gallery/`). They replace the earlier generic Unsplash TV photo; the card uses the first one.
- For production: the product feed needs an images array per product; the page shows the slider when there are 2+ images and the single image otherwise.
- v7.61: gallery thumbnails — the active outline was clipped by the scrolling thumbnail row; the row now has 4px padding inside it.

## v7.62 — Footer background option
- Theme Options → הגדרות עיצוב → "רקע הפוטר" (`footerBg`): "כחול אחיד" (default) or "V2 · רקע ביונד" — the footer image of bynd.co.il (`/cms-resources/Themes/fibi/images/footer-bg.png`, original in `scripts/source/bynd-footer-bg.png`, served as `src/assets/footer-bg-beyond.webp`, minus a 4px off-colour strip on its left edge) on #0f286b, sized like there: desktop `bottom / 100% 70vh repeat-x`, mobile `bottom / 100% 200px repeat-x` (100% instead of 100vw so the scrollbar doesn't shift it).
- v7.63: footer 100px taller on tablet / desktop (padding under the copyright row); mobile unchanged.
- v7.64: footer spacing balanced — on tablet / desktop 96px above the column headings and 96px below the copyright row (same total height as v7.63). The copyright and legal links are solid white (were 60% white); links underline on hover.

## v7.65 — Footer wordmark: full option
- Theme Options → לוגו מעל הפוטר: new "V3 · לוגו מלא מעל הפוטר" (`footerLogo: 'full'`). The whole BEYOND wordmark shows above the footer with a gap under it (clamp 1.25–2.5rem); the footer's top margin grows to fit. Same GSAP letter entrance — the wordmark box clips the letters, so they rise from an invisible line instead of from behind the footer. Default stays V2 (65% visible).
- v7.66: the show / hide pins control moved from the screen edge into the notes panel header: an icon without background plus "הסתר" / "חשוף" (eye-off / eye), beside the close button. The notes bubble is alone on the edge again.
- v7.67: the bank-style login card is now the default login (`authStyle: 'bank'`, listed first as "כמו אתר הבנק"); the phone + OTP popup with tabs is the secondary option "V2 · פופאפ לקוח קיים / הרשמה". themeVer 24 moves saved states to the bank card.
- v7.68: footer wordmark V3 — the D was cut on the right (the box clipped everything with overflow:hidden); now only the bottom edge clips (clip-path). Gap under the wordmark halved (clamp .625–1.25rem).
- v7.69: the full footer wordmark is the default (`footerLogo: 'full'`, listed as "V2 · לוגו מלא מעל הפוטר"); the peeking one is now "V3 · לוגו מבצבץ מעל הפוטר". themeVer 25 moves saved states to full.
- v7.70: footer bottom row on mobile — the legal links first, "© 2026 Beyond" under them, both centred (tablet / desktop unchanged).
- v7.71: bank-style login (default) — removed the line under the button ("לקוח/ה בלי גישה לאתר הבנק? הרשמה עם טלפון נייד"); registration with a phone number stays in the V2 popup.

## v7.72 — Category page: right navigation bar option
- Theme Options → הגדרות פריסה → "עמוד קטגוריה" (`catLayout`): "סינון למעלה" (default, unchanged) or "V2 · בר ניווט ימני". On desktop (≥1024px) category and sub-category pages get a sticky right-hand navigation of all categories; the open category expands to its first level (sub-categories / the mall's groups / the food & shows filters) and, in the mall, the open group expands to its sub-categories. The current page is the filled item (aria-current="page"); its parents are bold in the brand colour. The chip bar is hidden there. Below 1024px nothing changes.
- v7.73: right navigation bar scrollbar in the site blue (thin, rounded thumb, transparent track).
- v7.74: notes panel — clicking a note's number takes you to it: goes to its page, opens its menu / login popup if it was written on one, shows pins if they were hidden, scrolls the pin to the middle of the screen, makes it pulse and opens it. A note for the other layout (desktop / mobile) says so.
- v7.75: the category right navigation bar uses the radius tokens (box --radius-xl, items --radius-md), so "הגדרת בלוקים V2" (square corners) and the radius scale apply to it.
- v7.76: Theme Options → "איפוס להגדרות ברירת המחדל" first opens a popup listing every setting that differs from the defaults (grouped by panel block; setting · current → default, labels taken from the panel itself), naming the active saved version if there is one. "איפוס לברירת המחדל" in the popup resets; "ביטול" returns to the panel. Already at the defaults → a toast only.
- v7.77: reversed v7.76 — reset to defaults is immediate again. Instead, loading a saved version applies it, closes the panel and opens a popup listing what that version changes compared with the defaults (grouped by panel block; setting · default → the version's value in bold), with "המשך לגלישה באתר" and "להגדרות התבנית". A version equal to the defaults → a toast.
- v7.78: the saved-version popup is simpler — title "מה שונה בגרסה …", a line with the number of changes, then one plain sentence per change (e.g. "סליידר ראשי ברוחב 100%", "ללא פינות מעוגלות", "בר ניווט קטגוריות בעמודי קטגוריה"), each with the same illustration as in the panel (on / off settings use the block icon). Sentences are in `SIMPLE` in themeOptions.js (fallback: the option label without "V2 ·").
- v7.79: built-in saved version "גרסה 2" ships with the site (`BUILTIN_VERSIONS` in themeOptions.js): full-width hero slider, square corners, full footer wordmark, Beyond footer background, right category navigation bar, phone / OTP login popup. It shows in every browser, marked "מובנית", and can't be deleted; browser-saved versions follow it.
- v7.80: the built-in version is "beyond -002" (was mistakenly named "גרסה 2"). If this browser already has its own saved "beyond -002", only that one is listed.
- v7.81: built-in "beyond -002" uses the footer wordmark V3 (peeking, `footerLogo: 'on'`).
- v7.82: with the right navigation bar, the product grid sizes its columns by its own width (cards ≥ 15.5rem) — 4 a row instead of 5 on wide screens, so the price and the "לפרטים" button stay on one line.
- v7.83: the right navigation bar is the default category layout (`catLayout: 'side'`, "בר ניווט ימני"); the chips-on-top layout is "V2 · סינון למעלה". themeVer 26 moves saved states to the sidebar. Built-in "beyond -002" keeps the sidebar (now no longer a change from the defaults).
- v7.84: notes panel — "הערות כלליות": a separate section at the top with "+ הערה כללית" for notes not tied to a place on the site (no pin, no desktop / mobile choice; `general: true`, path `#general`). They can be marked done, edited, deleted and exported like the others. The rest are listed under "הערות על אזורים באתר".
- v7.85: home → קניון המוצרים — the flip button's icon is the client's Lottie "wired-outline-231 arrow-spin-right" (`public/lottie/flip-arrow.json`, stroke recoloured to the brand navy and thickened for 24px; original in `scripts/source/`). It rests still and plays its hover-roll only when the pointer enters the tile (or the button gets focus) — `data-lottie-host` lets a wider area start a Lottie icon.
- v7.86: mall flip icon stroke regular instead of bold (stroke 34 → 23 on the 430px canvas, 2/3 like Lordicon's regular : bold).
- v7.87: full-width hero slider — inner shadow `inset 0 4px 5px rgba(189,208,225,.76)` on a layer above the slides.
- v7.88: the hero inner shadow moved to the bottom edge (`inset 0 -4px 5px …`).
- v7.89: the hero shadow is now outside, under the slider (`box-shadow: 0 4px 5px rgba(189,208,225,.76)`), instead of an inner shadow.
- v7.90: the saved-version changes popup has no footer buttons — it closes with × / Esc / a click outside.

## v7.91 — Mobile search bar option
- Theme Options → הגדרות ניווט → "חיפוש · מובייל" (`mobSearch`): "עמוד חיפוש" (default, unchanged) or "V2 · בר חיפוש נפתח". In V2 the mobile search icon drops a search bar down from under the header's brand line (clip-path animation, top to bottom). Typing lists suggestions as you type: up to 2 matching categories (icon) and 8 items (image + name, matching words in bold, category under it), then "לכל N התוצאות ל״…״" to the search page. Arrow keys / Enter work (combobox + listbox), Esc, the icon again, a click outside or navigating closes it. Same search as the search page (`search()` in data.js).
- v7.92: floating 1 / 2 button under the notes button: toggles between the defaults ("1", navy) and the saved version ("2", brand gradient) — "beyond -002" (the browser's own copy first, else the built-in one), otherwise the first saved version. A toast says which is active; no changes popup on this quick switch. Hidden when there's no saved version.
- v7.93: the mall flip icon loops while the pointer is on the tile (`data-lottie-loop`), finishing its current turn after the pointer leaves.
- v7.94: the 1 / 2 button — switching to 2 opens the same "מה שונה בגרסה …" popup as loading the version from the panel; back to 1 is a toast.
- v7.95: Theme Options header — the "לאתר ב־GitHub Pages" link is hidden when the site itself runs on github.io.
- v7.96: edge buttons reordered — the 1 / 2 version switch on top, notes in the middle, the Theme Options gear at the bottom (desktop and mobile).
- v7.97: the version switch reads "V1" / "V2" (was 1 / 2).
- v7.98: mobile — the full-width hero's shadow moved from under the slides (it cut across the white block above the dots) to under the whole hero block.
- v7.99: the drop-down search bar is the mobile default (`mobSearch: 'bar'`, "בר חיפוש נפתח"); the separate search page is "V2 · עמוד חיפוש". themeVer 27 moves saved states to the bar. "beyond -002" doesn't set it, so both V1 and V2 get the bar.

## v8.00 — Shared review notes outside Claude (Firebase)
- Outside claude.ai (GitHub Pages, local preview) the review notes are stored in Firebase project "beyond" (`beyond-f4e36`, Firestore collection `notes`) and update live for everyone; inside the claude.ai artifact they keep using the artifact db. Same code path (`connectDb` gets a small wrapper with the artifact db's interface); the Firebase SDK is loaded only when needed. Only the note fields listed in `FIELDS` are written — the Firestore rules allow exactly those, in `notes` only (rules text in the chat of 16.12.2026). The web config values in notes.js are public by design; access is governed by the rules.
- v8.01: on GitHub Pages (github.io), the Theme Options gear is hidden on mobile (`html[data-host="gh"]`); the V1 / V2 switch and the notes button stay. Desktop and the claude.ai artifact unchanged.
- v8.02: footer wordmark — new "V4 · לוגו מלא צמוד לפוטר" (`footerLogo: 'flush'`): the full wordmark with no gap, standing right on the footer's top edge (same rise animation, clipped at that edge).
- v8.03: Theme Options → הגדרות ניווט → "חיפוש · דסקטופ" (`deskSearch`): "שדה חיפוש רגיל" (default) or "V2 · השלמה אוטומטית" — the header search field opens the same suggestions as the mobile bar (categories + items with image and name, "לכל התוצאות", arrow keys / Enter / Esc) in a panel under the field. Shared code: `attachSuggest()` in header.js.
- v8.04: desktop search suggestions panel centred under the search field (was aligned to its left edge).

## v8.05 — Benefit details table (demo)
- Product page: a product can carry `info: { rows: [{ label, value | link, href, action, demo }], note }`, shown as "פרטים נוספים" under "על ההטבה" — label / value rows with thin lines, like the details table on some client benefit pages (validity, opening days, hours, notes, location, phone, website, terms, legal note). Rows marked `demo` show a small "להמחשה" tag; "תקנון" opens a popup; a `#` link shows a toast.
- Demo: Ijump – פארק טרמפולינות – חיפה (leisure-114656). Address, hours, age rules, socks and notes are from public listings (karamel.co.il); validity, phone and website are illustrative.
- v8.06: quantity limit per purchase option — `product.variantMax` caps each option (club + reduced together); the option shows "עד N בהזמנה", the + buttons turn off at the limit and a line says "הגעת לכמות המרבית לאפשרות זו (N)". Demo: Ijump Haifa, 3 per option.
- v8.07: the footer wordmark standing on the footer's top edge is the default (`footerLogo: 'flush'`, "לוגו מלא צמוד לפוטר"); the full one with a gap is "V2", the peeking one "V3". themeVer 28 moves saved states to it. Built-in "beyond -002" keeps V3 (peeking).
- v8.08: item cards — the reserved 2 lines for the title and the description apply only to narrow cards; wide cards (container ≥ 17rem, e.g. 4 a row beside the category sidebar) size to their text, with the price row still at the bottom. Removes the big gaps between title, description and price.

## v8.09 — Animated gradient footer option
- Theme Options → רקע הפוטר → "V3 · גרדיאנט מונפש" (`footerBg: 'animated'`), `src/lib/footerAurora.js`: in the spirit of GSAP's Animated Gradient Background — the footer is brand navy #0f286b and only its bottom, mostly the bottom right, has six blurred colour blobs (sampled from bynd.co.il's footer-bg.png: #ed908c, #f09885, #e9977b, #c49351, #b59240, #775477) that drift, scale and rotate slowly (GSAP, yoyo, random values refreshed each cycle). A navy fade from the top keeps most of the footer blue and the text readable. Paused off screen; still with reduced motion.
- v8.10: the animated footer glow moved to the bottom left (as in the original image), not the bottom right.
- v8.11: the animated gradient footer is the default (`footerBg: 'animated'`, "גרדיאנט מונפש"); the Beyond image is "V2 · רקע ביונד", solid blue "V3 · כחול אחיד". themeVer 29 moves saved states to it. Built-in "beyond -002" keeps the Beyond image.
- v8.12: Button Shimmer (GSAP) on the yellow hero-slider CTA (`.hero-cta`, `src/lib/btnShimmer.js`): a light streak sweeps right→left every ~3.7s and on hover/focus; pauses off-screen; off for reduced motion.
- v8.13: device preview button under the Theme Options gear (desktop only, `src/lib/devicePreview.js`). Click 1: the site in an iPhone 18 Pro Max frame (440×956, Dynamic Island, status bar); click 2: iPad Pro 11″ frame (834×1194); click 3: back to normal. The site runs in an iframe (real breakpoints), scaled to fit the window; floating tools are hidden inside it; Theme Options changes reload it; Esc closes and keeps the page reached. The button sits right under the gear (50%+9.75rem).
- v8.14: each note stores the site version it was written on (`version`: V1 / V2, from the floating switch); shown as a tag in the notes panel and pin popup, exported to CSV ("גרסה"). Firestore rules must allow the `version` field; until they do, the Firebase adapter retries without it.
- v8.15: every product option is limited to 3 per order (`ORDER_MAX` in `src/lib/data.js`; club + reduced of the same option together; shows per performance + option). Plus buttons lock at the limit and the limit message shows. `product.variantMax` still overrides.
- v8.16: gallery demo on a show too: שלמה ארצי (shows-269890) has 3 photos (catalog image + 2 photos the client supplied, square-cropped to `public/catalog/gal-shows-269890-{2,3}-800.webp`). The photo credit line is hidden when a gallery photo has no credit.
- v8.17: the login popup (both styles) enters with animate.css `backInDown` (1s; keyframes in main.css, `.modal-auth`); the dim backdrop fades in. Off for reduced motion.
- v8.18: login popup animation changed to animate.css `bounceInDown` (1s).
- v8.19: device preview button now toggles only phone ↔ normal (tablet removed). Login popup animation changed to animate.css `fadeInDown` (1s).
- v8.20: the login popup leaves with animate.css `fadeOutUp` (0.6s) before it is removed (`closeModal` in ui.js); the backdrop fades out and stops catching clicks. Reduced motion: closes at once.
- v8.21: after entering user code + password (bank style) or the OTP (popup style), the login popup leaves with animate.css `zoomOutUp` (1s); closing without signing in keeps `fadeOutUp`.
- v8.22: the contact form (#/contact) enters with animate.css `fadeInDown` (1s, `.anim-fadeInDown`); the "הפנייה התקבלה" card too after sending. Off for reduced motion.
- v8.23: the contact form's entrance animation no longer replays when the login popup opens or signing in re-renders the page: the class is removed when the animation ends, and same-page re-renders (`render({keepScroll})`) mark #main `.no-enter`.
