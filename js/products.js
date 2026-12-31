/* ============================================================================
   CityBoy Worldwide — Editable Store Configuration & Product Catalog
   ----------------------------------------------------------------------------
   Update your Printify Pop-Up Store URL, contact details, social links, and
   products right here. No HTML edits required to add or swap items!
   ============================================================================ */

window.CBW_CONFIG = {
  brandName: "CityBoy Worldwide",
  // Replace with your live Printify Pop-Up Store or Etsy/Shopify URL
  printifyStoreUrl: "https://printify.com",
  // Optional: connect Formspree / Web3Forms endpoint to receive real form submissions
  formEndpoint: "",
  email: "hello@cityboyworldwide.com",
  instagramHandle: "@cityboyworldwide",
  instagramUrl: "",
  tiktokHandle: "@cityboyworldwide",
  tiktokUrl: ""
};

window.CBW_PRODUCTS = [
  {
    id: "cbw-hoodie-01",
    sku: "PRN-001",
    title: "Heavyweight Worldwide Hoodie",
    category: "printify",
    badge: "Printify Drop",
    price: 68,
    image: "assets/images/merch-hoodie.jpg",
    description: "Oversized washed-black fleece hoodie built for daily rotation. Fulfilled on demand through Printify with crisp print quality and global shipping.",
    specs: ["400 GSM combed cotton blend", "Dropped shoulder boxy fit", "Printed & shipped via Printify"],
    sizes: ["S", "M", "L", "XL", "2XL"],
    externalUrl: "https://printify.com",
    externalLabel: "View on Printify",
    featured: 1,
    isSample: true
  },
  {
    id: "cbw-epoxy-wall-01",
    sku: "EPX-101",
    title: "Obsidian & Gold Resin Wall Panel",
    category: "epoxy",
    badge: "1 of 1 Resin",
    price: 295,
    image: "assets/images/epoxy-wall-art.jpg",
    description: "Original hand-poured epoxy resin wall art layered with deep obsidian, electric cyan mist, and metallic amber gold veining. Framed in matte black aluminum.",
    specs: ["24\" × 36\" framed panel", "High-gloss UV-resistant resin", "Ready to hang — signed back"],
    sizes: [],
    externalUrl: "",
    featured: 2,
    isSample: true
  },
  {
    id: "cbw-cap-mug-01",
    sku: "PRN-002",
    title: "Washed Cap & Matte Ceramic Mug",
    category: "printify",
    badge: "Printify Drop",
    price: 42,
    image: "assets/images/merch-cap-mug.jpg",
    description: "Low-profile washed charcoal cap paired with a 15oz matte black ceramic mug for studio mornings and late-night sessions.",
    specs: ["Adjustable strapback fit", "Dishwasher-safe matte mug", "Ships worldwide via Printify"],
    sizes: ["One Size"],
    externalUrl: "https://printify.com",
    externalLabel: "View on Printify",
    featured: 3,
    isSample: true
  },
  {
    id: "cbw-epoxy-coasters-01",
    sku: "EPX-102",
    title: "Hex Quartz & Emerald Coaster Set",
    category: "epoxy",
    badge: "Made to Order",
    price: 58,
    image: "assets/images/epoxy-coasters.jpg",
    description: "Set of four hexagonal resin coasters featuring deep emerald, obsidian black, pearl marble, and hand-painted metallic gold edges.",
    specs: ["Set of 4 matching coasters", "Heat-resistant cured finish", "Gift-ready matte packaging"],
    sizes: [],
    externalUrl: "",
    featured: 4,
    isSample: true
  },
  {
    id: "cbw-epoxy-custom-01",
    sku: "EPX-103",
    title: "Custom Colorway Pour (18\" × 24\")",
    category: "epoxy",
    badge: "Custom Pour",
    price: 185,
    image: "assets/images/studio-pour.jpg",
    description: "Choose your own palette and metallic accents for a bespoke hand-poured resin panel crafted specifically for your space, studio, or brand.",
    specs: ["Made to order in 1–3 weeks", "Custom pigment & metallic leaf", "Cured mirror-gloss flood coat"],
    sizes: ["12\" × 16\"", "18\" × 24\"", "24\" × 36\""],
    externalUrl: "",
    featured: 5,
    isSample: true
  },
  {
    id: "cbw-upcoming-01",
    sku: "DROP-04",
    title: "Next Capsule & New Releases",
    category: "upcoming",
    badge: "Coming Soon",
    price: null,
    image: "assets/images/hero-epoxy.jpg",
    description: "More products, limited-run collaborations, and new creative lanes are on the way. Join the drop list below for early access before launch.",
    specs: ["Early email notification", "Limited first-run quantities", "Expanding brand catalog"],
    sizes: [],
    externalUrl: "",
    featured: 6,
    isSample: false
  }
];
