/**
 * Server-side product catalog for CityBoy Worldwide.
 *
 * SECURITY: Always keep authoritative prices and fulfillment routing here
 * on the server—never trust prices sent from the browser.
 *
 * Printify merch items are auto-synced into ./printify-catalog.generated.json
 * by .github/workflows/sync-printify.yml. Epoxy art items are maintained below.
 */

import syncedPrintifyCatalog from "./printify-catalog.generated.json" with { type: "json" };

const FALLBACK_PRINTIFY_CATALOG = {
  "cbw-hoodie-01": {
    sku: "PRN-001",
    title: "Heavyweight Worldwide Hoodie",
    unitAmountCents: 6800,
    fulfillment: "printify",
    printify: {
      productId: "REPLACE_PRINTIFY_PRODUCT_ID",
      variants: { S: 0, M: 0, L: 0, XL: 0, "2XL": 0 }
    }
  },
  "cbw-cap-mug-01": {
    sku: "PRN-002",
    title: "Washed Cap & Matte Ceramic Mug",
    unitAmountCents: 4200,
    fulfillment: "printify",
    printify: {
      productId: "REPLACE_PRINTIFY_PRODUCT_ID",
      variants: { "One Size": 0 }
    }
  }
};

// Epoxy art — fulfilled and shipped directly by CityBoy Worldwide studio
const STUDIO_ART_CATALOG = {
  "cbw-epoxy-wall-01": {
    sku: "EPX-101",
    title: "Obsidian & Gold Resin Wall Panel",
    unitAmountCents: 29500,
    fulfillment: "studio",
    isOneOfOne: true
  },
  "cbw-epoxy-coasters-01": {
    sku: "EPX-102",
    title: "Hex Quartz & Emerald Coaster Set",
    unitAmountCents: 5800,
    fulfillment: "studio",
    isOneOfOne: false
  },
  "cbw-epoxy-pour-01": {
    sku: "EPX-103",
    title: "Midnight Teal & Gold Pour (18\" × 24\")",
    unitAmountCents: 18500,
    fulfillment: "studio",
    isOneOfOne: true
  }
};

const hasSyncedPrintify =
  syncedPrintifyCatalog && Object.keys(syncedPrintifyCatalog).length > 0;

export const CATALOG = {
  ...(hasSyncedPrintify ? syncedPrintifyCatalog : FALLBACK_PRINTIFY_CATALOG),
  ...STUDIO_ART_CATALOG
};

export function resolveUnitAmountCents(product, size) {
  if (product.sizePricesCents && size && typeof product.sizePricesCents[size] === "number") {
    return product.sizePricesCents[size];
  }
  return product.unitAmountCents;
}
