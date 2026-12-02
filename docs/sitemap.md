# Sitemap (v2 — hash routes)

```
#/                         Home (hero, categories, carousels, "אז מה מגיע לי?")
#/category/:slug[?sub=&sort=]  Category + sub-category — 6 categories from client file
#/product/:id              Product (price rows, sticky purchase bar)
#/search?q=                Search results [proposed]
#/cart                     Cart → confirmation modal → #/checkout/success
#/wallet[?tab=redeem]      Digital wallet (deposits / redemptions)
#/orders                   Order history
#/messages                 My messages
#/profile                  Personal details
#/inquiries                My inquiries
#/contact                  Contact form
```
Shell on every page: header, right personal menu (slot), mobile drawer, footer. Left promo slot: home only.
Reviewer-only toolbar: `?review` or Alt+Shift+R.
