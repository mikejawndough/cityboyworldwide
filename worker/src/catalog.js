/**
 * Server-side product catalog for CityBoy Worldwide.
 *
 * SECURITY: Always keep authoritative prices and fulfillment routing here
 * on the server—never trust prices sent from the browser.
 *
 * Replace the placeholder Printify product_id / variant_id values with IDs
 * from your Printify Custom API shop:
 *   GET https://api.printify.com/v1/shops/{SHOP_ID}/products.json
 */

export const CATALOG = {
  // ---------------------------------------------------------------------------
  // Printify Merch — automatically submitted to Printify API after payment
  // ---------------------------------------------------------------------------
  "cbw-hoodie-01": {
    sku: "PRN-001",
    title: "Heavyweight Worldwide Hoodie",
    unitAmountCents: 6800, // $68.00
    fulfillment: "printify",
    printify: {
      productId: "REPLACE_PRINTIFY_PRODUCT_ID",
      variants: {
        S: 0,
        M: 0,
        L: 0,
        XL: 0,
        "2XL": 0
      }
    }
  },
  "cbw-cap-mug-01": {
    sku: "PRN-002",
    title: "Washed Cap & Matte Ceramic Mug",
    unitAmountCents: 4200, // $42.00
    fulfillment: "printify",
    printify: {
      productId: "REPLACE_PRINTIFY_PRODUCT_ID",
      variants: {
        "One Size": 0
      }
    }
  },

  // ---------------------------------------------------------------------------
  // Epoxy Art — fulfilled and shipped directly by CityBoy Worldwide studio
  // ---------------------------------------------------------------------------
  "cbw-epoxy-wall-01": {
    sku: "EPX-101",
    title: "Obsidian & Gold Resin Wall Panel",
    unitAmountCents: 29500, // $295.00
    fulfillment: "studio",
    isOneOfOne: true
  },
  "cbw-epoxy-coasters-01": {
    sku: "EPX-102",
    title: "Hex Quartz & Emerald Coaster Set",
    unitAmountCents: 5800, // $58.00
    fulfillment: "studio",
    isOneOfOne: false
  },
  "cbw-epoxy-custom-01": {
    sku: "EPX-103",
    title: "Custom Colorway Pour (18\" × 24\")",
    unitAmountCents: 18500, // $185.00 (size surcharges optional below)
    fulfillment: "studio",
    isOneOfOne: false,
    sizePricesCents: {
      "12\" × 16\"": 12500,
      "18\" × 24\"": 18500,
      "24\" × 36\"": 29500
    }
  }
};

export function resolveUnitAmountCents(product, size) {
  if (product.sizePricesCents && size && typeof product.sizePricesCents[size] === "number") {
    return product.sizePricesCents[size];
  }
  return product.unitAmountCents;
}
