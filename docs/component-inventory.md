# Component Inventory (v2)

| Component | File | Reference |
|-----------|------|-----------|
| Header bar | components/header.js `renderHeader` | Bezeq / Sheba |
| Personal menu (right slot) + help card | components/header.js `personalSidebar`, `MENU` | Bezeq / Sheba |
| Mobile drawer (same menu) | components/header.js | Bezeq / Sheba hamburger |
| Left promo slot | components/layout.js `leftSlot` | Bezeq / Sheba / Vaad Darom |
| Hero carousel | components/layout.js `heroCarousel` | all |
| Footer | components/layout.js `footer` | Bezeq |
| Icon tile (categories, financial shortcuts) | components/cards.js `iconTile` | Bezeq |
| Item card — compact (carousels) | components/cards.js `itemCard(p, 'compact')` via `productCard` | Bezeq |
| Item card — full (category grids) | components/cards.js `itemCard(p, 'full')` via `listingCard` | Bezeq |
| Section heading + carousel/grid | components/common.js | Bezeq |
| Price-option rows + sticky total bar | pages/catalog.js `productPage` + lib/data.js `options()` | Bezeq |
| Accordion | components/common.js | Bezeq product page |
| Order / redemption card | pages/account.js `orderCard` | wallet — מימושים |
| Deposit row | pages/account.js `walletPage` | wallet — הפקדות |
| Segmented tabs | pages/account.js | wallet |
| Empty / loading / error states, form fields, modal, toast | components/common.js, lib/ui.js | — |
| Review toolbar | components/reviewToolbar.js | — (internal) |
