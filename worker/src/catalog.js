/**
 * Server-side product catalog for CityBoy Worldwide.
 *
 * SECURITY: Always keep authoritative prices and fulfillment routing here
 * on the server—never trust prices sent from the browser.
 *
 * Printify merch items are auto-synced into ./printify-catalog.generated.json
 * by .github/workflows/sync-printify.yml. Add real 1-of-1 epoxy art originals
 * in STUDIO_ART_CATALOG below when your first drop goes live!
 */

import syncedPrintifyCatalog from "./printify-catalog.generated.json" with { type: "json" };

// No epoxy originals live yet — add real pieces using this template:
// "cbw-epoxy-001": {
//   sku: "EPX-001",
//   title: "Piece Name",
//   unitAmountCents: 25000, // $250.00
//   fulfillment: "studio",
//   isOneOfOne: true
// }
const STUDIO_ART_CATALOG = {};

export const CATALOG = {
  ...(syncedPrintifyCatalog || {}),
  ...STUDIO_ART_CATALOG
};

export function resolveUnitAmountCents(product, size) {
  if (product.sizePricesCents && size && typeof product.sizePricesCents[size] === "number") {
    return product.sizePricesCents[size];
  }
  return product.unitAmountCents;
}
