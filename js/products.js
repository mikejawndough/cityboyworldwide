/* ============================================================================
   CityBoy Worldwide — Editable Store Configuration & Fallback Catalog
   ----------------------------------------------------------------------------
   Merch items are auto-synced from Printify into data/merch-catalog.json.
   Add real 1-of-1 epoxy art originals below (and mirror in worker/src/catalog.js)
   whenever your first drop is ready!
   ============================================================================ */

window.CBW_CONFIG = {
  brandName: "CityBoy Worldwide",
  // Paste your deployed Cloudflare Worker URL to enable live Stripe Checkout:
  // e.g. "https://cityboyworldwide-checkout.<subdomain>.workers.dev"
  checkoutApiUrl: "",
  // Optional backup store URL (leave empty to hide external button)
  printifyStoreUrl: "",
  // Optional: connect Formspree / Web3Forms endpoint for drop list signups
  formEndpoint: "",
  email: "hello@cityboyworldwide.com",
  streamInstagramHandle: "@cityboywav",
  streamInstagramUrl: "https://www.instagram.com/cityboywav/",
  merchInstagramHandle: "@cityboyapparelco",
  merchInstagramUrl: "https://www.instagram.com/cityboyapparelco/",
  // Twitch channel
  twitchUrl: "https://www.twitch.tv/cityboywav",
  streamEmbedUrl: ""
};

// No epoxy originals live yet — add real 1-of-1 pieces here using this format:
// {
//   id: "cbw-epoxy-001",
//   sku: "EPX-001",
//   title: "Piece Name",
//   category: "epoxy",
//   fulfillment: "studio",
//   fulfillmentLabel: "Handcrafted & shipped from Yuma, AZ studio",
//   badge: "1 of 1 Resin",
//   price: 250,
//   image: "assets/images/your-photo.jpg",
//   description: "Short gallery description of the piece.",
//   specs: ["18\" × 24\" original panel", "UV-resistant flood coat", "1 of 1 — signed"],
//   sizes: [],
//   featured: 1,
//   isSample: false
// }
window.CBW_PRODUCTS = [];
