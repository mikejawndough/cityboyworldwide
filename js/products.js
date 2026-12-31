/* ============================================================================
   CityBoy Worldwide — Editable Store Configuration & Product Catalog
   ----------------------------------------------------------------------------
   Update your Stripe checkout Worker URL, contact details, social links, and
   products right here. Keep server-side prices & Printify variant IDs in sync
   inside worker/src/catalog.js!
   ============================================================================ */

window.CBW_CONFIG = {
  brandName: "CityBoy Worldwide",
  // Paste your deployed Cloudflare Worker URL to enable live Stripe Checkout:
  // e.g. "https://cityboyworldwide-checkout.<subdomain>.workers.dev"
  checkoutApiUrl: "",
  // Optional backup store URL (leave empty to hide external button)
  printifyStoreUrl: "",
  // Optional: connect Formspree / Web3Forms endpoint for commissions & drop list
  formEndpoint: "",
  email: "hello@cityboyworldwide.com",
  instagramHandle: "@cityboyworldwide",
  instagramUrl: "",
  tiktokHandle: "@cityboyworldwide",
  tiktokUrl: "",
  // Stream channels — paste your live links or embed URL to activate the player on stream.html
  twitchUrl: "",
  youtubeUrl: "",
  kickUrl: "",
  // Example Twitch embed: "https://player.twitch.tv/?channel=YOURCHANNEL&parent=cityboyworldwide.com"
  streamEmbedUrl: ""
};

window.CBW_PRODUCTS = [
  {
    id: "cbw-hoodie-01",
    sku: "PRN-001",
    title: "Heavyweight Worldwide Hoodie",
    category: "printify",
    fulfillment: "printify",
    fulfillmentLabel: "Produced & shipped via Printify",
    badge: "Printify Drop",
    price: 68,
    image: "assets/images/merch-hoodie.jpg",
    description: "Oversized washed-black fleece hoodie built for daily rotation. Purchased directly through CityBoy Worldwide and fulfilled via Printify with global shipping.",
    specs: ["400 GSM combed cotton blend", "Dropped shoulder boxy fit", "Fulfilled worldwide via Printify"],
    sizes: ["S", "M", "L", "XL", "2XL"],
    featured: 1,
    isSample: true
  },
  {
    id: "cbw-epoxy-wall-01",
    sku: "EPX-101",
    title: "Obsidian & Gold Resin Wall Panel",
    category: "epoxy",
    fulfillment: "studio",
    fulfillmentLabel: "Handcrafted & shipped by CityBoy Worldwide studio",
    badge: "1 of 1 Resin",
    price: 295,
    image: "assets/images/epoxy-wall-art.jpg",
    description: "Original hand-poured epoxy resin wall art layered with deep obsidian, electric cyan mist, and metallic amber gold veining. Framed in matte black aluminum.",
    specs: ["24\" × 36\" framed panel", "High-gloss UV-resistant resin", "Shipped directly from our studio"],
    sizes: [],
    featured: 2,
    isSample: true
  },
  {
    id: "cbw-cap-mug-01",
    sku: "PRN-002",
    title: "Washed Cap & Matte Ceramic Mug",
    category: "printify",
    fulfillment: "printify",
    fulfillmentLabel: "Produced & shipped via Printify",
    badge: "Printify Drop",
    price: 42,
    image: "assets/images/merch-cap-mug.jpg",
    description: "Low-profile washed charcoal cap paired with a 15oz matte black ceramic mug for studio mornings and late-night sessions.",
    specs: ["Adjustable strapback fit", "Dishwasher-safe matte mug", "Fulfilled worldwide via Printify"],
    sizes: ["One Size"],
    featured: 3,
    isSample: true
  },
  {
    id: "cbw-epoxy-coasters-01",
    sku: "EPX-102",
    title: "Hex Quartz & Emerald Coaster Set",
    category: "epoxy",
    fulfillment: "studio",
    fulfillmentLabel: "Handcrafted & shipped by CityBoy Worldwide studio",
    badge: "Made to Order",
    price: 58,
    image: "assets/images/epoxy-coasters.jpg",
    description: "Set of four hexagonal resin coasters featuring deep emerald, obsidian black, pearl marble, and hand-painted metallic gold edges.",
    specs: ["Set of 4 matching coasters", "Heat-resistant cured finish", "Shipped directly from our studio"],
    sizes: [],
    featured: 4,
    isSample: true
  },
  {
    id: "cbw-epoxy-custom-01",
    sku: "EPX-103",
    title: "Custom Colorway Pour (18\" × 24\")",
    category: "epoxy",
    fulfillment: "studio",
    fulfillmentLabel: "Handcrafted & shipped by CityBoy Worldwide studio",
    badge: "Custom Pour",
    price: 185,
    sizePrices: {
      "12\" × 16\"": 125,
      "18\" × 24\"": 185,
      "24\" × 36\"": 295
    },
    image: "assets/images/studio-pour.jpg",
    description: "Choose your own palette and metallic accents for a bespoke hand-poured resin panel crafted specifically for your space, studio, or brand.",
    specs: ["Made to order in 1–3 weeks", "Custom pigment & metallic leaf", "Shipped directly from our studio"],
    sizes: ["12\" × 16\"", "18\" × 24\"", "24\" × 36\""],
    featured: 5,
    isSample: true
  },
  {
    id: "cbw-upcoming-01",
    sku: "DROP-04",
    title: "Next Capsule & New Releases",
    category: "upcoming",
    fulfillment: "upcoming",
    badge: "Coming Soon",
    price: null,
    image: "assets/images/hero-epoxy.jpg",
    description: "More products, limited-run collaborations, and new creative lanes are on the way. Join the drop list below for early access before launch.",
    specs: ["Early email notification", "Limited first-run quantities", "Expanding brand catalog"],
    sizes: [],
    featured: 6,
    isSample: false
  }
];
