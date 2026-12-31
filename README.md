# CityBoy Worldwide

Official multi-tab site & direct storefront for **CityBoy Worldwide** (`cityboyworldwide.com`) — live streaming, Printify merch, and handcrafted studio epoxy art in a dark New York color palette (midnight navy, royal blue, empire orange, metro gold).

## Pages / Tabs

- `index.html` — **Home** tab (introduces all 3 lanes: Live Streams, Printify Merch, Epoxy Art)
- `stream.html` — **Live** tab (stream embed player slot, schedule, Twitch/YouTube/Kick links)
- `merch.html` — **Printify Merch** tab (apparel & accessories fulfilled automatically by Printify)
- `art.html` — **Epoxy Art** tab (filtered gallery, studio process, custom commission inquiry)
- `contact.html` — **Contact** tab (direct links, drop-list signup)
- `success.html` / `cancel.html` — Post-Stripe Checkout confirmation and pause pages

## Store & Stream Configuration

- `js/products.js` — Editable client config (`checkoutApiUrl`, `twitchUrl`, `youtubeUrl`, `kickUrl`, `streamEmbedUrl`, email, socials, catalog items)
- `worker/` — Cloudflare Worker backend for **Stripe Checkout** + **Printify API fulfillment** + studio epoxy order alerts (`worker/README.md` has setup commands)
