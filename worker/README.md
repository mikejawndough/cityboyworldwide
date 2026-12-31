# CityBoy Worldwide — Checkout Worker (Stripe + Printify)

This Cloudflare Worker powers **direct checkout** on `https://cityboyworldwide.com` while keeping your storefront hosted on GitHub Pages.

- **Printify Merch (`fulfillment: "printify"`)** → automatically sent to Printify production & shipping after payment clears.
- **Epoxy Art (`fulfillment: "studio"`)** → payment & shipping address captured in Stripe (plus optional email alert via Resend) so **you** handle production & shipping directly from your studio.
- **Mixed carts** work in a single Stripe Checkout!

## Setup Steps

### 1. Install Wrangler & Deploy
```bash
cd worker
npm install -g wrangler
wrangler login
wrangler deploy
```
Copy the deployed URL (e.g. `https://cityboyworldwide-checkout.<your-subdomain>.workers.dev`) and paste it into `checkoutApiUrl` inside `../js/products.js`.

### 2. Configure Secrets (never commit keys!)
```bash
wrangler secret put STRIPE_SECRET_KEY        # Start with sk_test_...
wrangler secret put STRIPE_WEBHOOK_SECRET    # From Stripe Developers -> Webhooks
wrangler secret put PRINTIFY_API_TOKEN       # From Printify -> Connections -> API
wrangler secret put PRINTIFY_SHOP_ID         # Numeric ID of your Printify API shop
```
Optional studio order alerts (for epoxy art):
```bash
wrangler secret put RESEND_API_KEY
wrangler secret put NOTIFY_EMAIL
```

### 3. Map Your Printify Products
Update `src/catalog.js` with each Printify product's `productId` and per-size `variant_id`. You can fetch all IDs with:
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  "https://api.printify.com/v1/shops/YOUR_SHOP_ID/products.json"
```

### 4. Register the Stripe Webhook
In **Stripe Dashboard → Developers → Webhooks → Add endpoint**:
- URL: `https://<your-worker-url>/api/stripe-webhook`
- Event: `checkout.session.completed`

### 5. Test, Then Go Live
1. Test full checkout with `PRINTIFY_DRY_RUN = "true"` and Stripe Test Mode card `4242 4242 4242 4242`.
2. Check Worker logs (`wrangler tail`) to confirm the Printify JSON payload and studio epoxy art order summary look accurate.
3. Swap `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` to live keys, set `PRINTIFY_DRY_RUN = "false"` in `wrangler.toml`, and run `wrangler deploy`.
