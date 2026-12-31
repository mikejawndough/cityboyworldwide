# CityBoy Worldwide

Official storefront site for **CityBoy Worldwide** — featuring Printify apparel & merch drops, one-of-one handcrafted epoxy resin art, custom commission inquiries, and room for upcoming releases.

## Project Structure

- `index.html` — Main storefront layout & sections
- `css/styles.css` — Responsive dark luxury gallery styling
- `js/products.js` — **Single file to edit** for products, prices, Printify store links, email, socials, and form endpoint
- `js/app.js` — Category filters, search/sort, quick-view modal, shopping bag drawer, and form handling
- `assets/images/` — Brand & product imagery
- `assets/favicon.svg` — Site icon

## Quick Customization

Open `js/products.js` to update:

1. **`printifyStoreUrl`** — Paste your live Printify Pop-Up Store (or Etsy/Shopify) URL.
2. **`email`, `instagramHandle`, `instagramUrl`, `tiktokHandle`, `tiktokUrl`** — Add your real contact info and links.
3. **`formEndpoint`** — Optional Formspree or Web3Forms endpoint to receive custom commission and drop-list email submissions directly.
4. **`CBW_PRODUCTS`** — Add, remove, or edit Printify items, epoxy art pieces, prices, sizes, images, and `externalUrl` buy links.

## Publishing & Custom Domain

This site is zero-build static HTML/CSS/JS designed for **GitHub Pages**.

- Every push to `main` updates the live site automatically.
- To connect a custom domain, add a `CNAME` file containing your domain name in the root of this repository and configure DNS records with your registrar (4 `A` records pointing to GitHub Pages IPs for the apex domain, plus a `CNAME` record for `www`).
