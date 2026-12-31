# CityBoy Worldwide

Official multi-tab storefront for **CityBoy Worldwide** (`cityboyworldwide.com`) — featuring Printify merch, handcrafted studio epoxy art, and room for upcoming sections.

## Pages / Tabs

- `index.html` — **Home** tab (hero, section portals, featured picks, brand overview)
- `merch.html` — **Printify Merch** tab (apparel & accessories fulfilled automatically by Printify)
- `epoxy.html` — **Epoxy Art** tab (filtered gallery, studio process, custom commission inquiry)
- `contact.html` — **Contact** tab (direct links, drop-list signup, future sections)
- `success.html` / `cancel.html` — Post-Stripe Checkout confirmation and pause pages

## Store Configuration & Checkout

- `js/products.js` — Editable client config (`checkoutApiUrl`, email, socials, catalog items)
- `worker/` — Cloudflare Worker backend for **Stripe Checkout** + **Printify API fulfillment** + studio epoxy order alerts (`worker/README.md` has setup commands)

## Adding New Tabs Later

Copy any page (e.g. `merch.html`), update the `<nav class="main-nav">` and `<nav class="mobile-nav">` links across the HTML files, set `is-active` + `aria-current="page"` on the new tab, and push to `main`.
