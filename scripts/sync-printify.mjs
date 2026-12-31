/**
 * CityBoy Worldwide — Printify Catalog Auto-Sync
 * ---------------------------------------------------------------------------
 * Fetches visible products and enabled variants from your Printify shop and
 * generates:
 *   1. data/merch-catalog.json                   (frontend Merch tab catalog)
 *   2. worker/src/printify-catalog.generated.json (Stripe/Printify Worker map)
 *
 * Never commit your Printify API token! Set PRINTIFY_API_TOKEN (and optional
 * PRINTIFY_SHOP_ID) as GitHub Actions repository secrets.
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const API_BASE = "https://api.printify.com/v1";
const USER_AGENT = "CityBoyWorldwide-Sync/1.0";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const token = process.env.PRINTIFY_API_TOKEN?.trim();
const configuredShopId = process.env.PRINTIFY_SHOP_ID?.trim();

if (!token) {
  console.error("ERROR: PRINTIFY_API_TOKEN is not set. Add it in GitHub Repo -> Settings -> Secrets and variables -> Actions.");
  process.exit(1);
}

async function apiGet(endpoint) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      "User-Agent": USER_AGENT,
      Accept: "application/json"
    }
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Printify API ${endpoint} failed (${res.status}): ${body.slice(0, 300)}`);
  }
  return res.json();
}

function stripHtml(html) {
  return String(html || "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/p>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function shorten(text, maxLen = 190) {
  if (!text || text.length <= maxLen) return text;
  const cut = text.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > 100 ? cut.slice(0, lastSpace) : cut).trim() + "…";
}

async function resolveShop() {
  const shops = await apiGet("/shops.json");
  if (!Array.isArray(shops) || shops.length === 0) {
    throw new Error("No shops found on this Printify account.");
  }

  if (configuredShopId) {
    const exact = shops.find((s) => String(s.id) === configuredShopId);
    if (!exact) {
      throw new Error(`PRINTIFY_SHOP_ID "${configuredShopId}" was not found among account shops.`);
    }
    return exact;
  }

  // Prefer a shop named CityBoy or custom API integration; fallback to first shop
  const preferred =
    shops.find((s) => /cityboy/i.test(s.title || "")) ||
    shops.find((s) => /api|custom|disconnected/i.test(s.sales_channel || "")) ||
    shops[0];
  return preferred;
}

async function fetchAllProducts(shopId) {
  const all = [];
  let page = 1;
  let lastPage = 1;

  do {
    const res = await apiGet(`/shops/${shopId}/products.json?limit=50&page=${page}`);
    const batch = Array.isArray(res?.data) ? res.data : [];
    all.push(...batch);
    lastPage = Number(res?.last_page) || 1;
    page += 1;
  } while (page <= lastPage && page <= 20);

  return all;
}

function pickDefaultImage(product) {
  const images = Array.isArray(product.images) ? product.images : [];
  if (!images.length) return "assets/images/merch-hoodie.jpg";
  const def = images.find((img) => img.is_default && img.src);
  if (def) return def.src;
  const front = images.find((img) => img.position === "front" && img.src);
  if (front) return front.src;
  return images.find((img) => img.src)?.src || "assets/images/merch-hoodie.jpg";
}

function buildOptionLabel(variantTitle) {
  return String(variantTitle || "Default").replace(/\s*\/\s*/g, " / ").trim();
}

async function main() {
  const shop = await resolveShop();
  console.log(`Syncing Printify shop: "${shop.title}" (ID: ${shop.id}, channel: ${shop.sales_channel || "unknown"})`);

  const rawProducts = await fetchAllProducts(shop.id);
  const visible = rawProducts.filter((p) => p && p.visible !== false);

  const frontendProducts = [];
  const workerCatalog = {};

  visible.forEach((product, idx) => {
    const enabledVariants = (Array.isArray(product.variants) ? product.variants : []).filter(
      (v) => v && v.is_enabled === true
    );
    if (!enabledVariants.length) return;

    const itemId = `pfy-${product.id}`;
    const pricesCents = enabledVariants.map((v) => Number(v.price) || 0).filter((p) => p > 0);
    const minCents = pricesCents.length ? Math.min(...pricesCents) : 0;

    const sizeLabels = [];
    const sizePrices = {};
    const sizePricesCents = {};
    const variantMap = {};

    for (const v of enabledVariants) {
      const label = buildOptionLabel(v.title);
      if (!label || variantMap[label]) continue;
      sizeLabels.push(label);
      const cents = Number(v.price) || minCents;
      sizePrices[label] = Number((cents / 100).toFixed(2));
      sizePricesCents[label] = cents;
      variantMap[label] = Number(v.id);
    }

    const cleanDesc = stripHtml(product.description);
    const firstSku = enabledVariants[0]?.sku || `CBW-${String(idx + 1).padStart(3, "0")}`;

    const tags = Array.isArray(product.tags)
      ? product.tags.map((t) => String(t).trim()).filter(Boolean)
      : [];

    frontendProducts.push({
      id: itemId,
      sku: firstSku,
      title: String(product.title || "CityBoy Worldwide Merch").trim(),
      category: "printify",
      tags,
      fulfillment: "printify",
      fulfillmentLabel: "Made to order & shipped worldwide",
      badge: "Merch Drop",
      price: Number((minCents / 100).toFixed(2)),
      sizePrices,
      image: pickDefaultImage(product),
      description: shorten(cleanDesc || "Made to order and shipped worldwide with tracking."),
      specs: [
        `${enabledVariants.length} available ${enabledVariants.length === 1 ? "option" : "options"}`,
        "Made to order • Worldwide shipping",
        "Secure direct checkout via Stripe"
      ],
      sizes: sizeLabels.length === 1 && sizeLabels[0] === "Default" ? [] : sizeLabels,
      featured: idx + 1,
      isSample: false
    });

    workerCatalog[itemId] = {
      sku: firstSku,
      title: String(product.title || "CityBoy Worldwide Merch").trim(),
      unitAmountCents: minCents,
      sizePricesCents,
      fulfillment: "printify",
      printify: {
        productId: String(product.id),
        variants: variantMap
      }
    };
  });

  await fs.mkdir(path.join(ROOT, "data"), { recursive: true });
  await fs.mkdir(path.join(ROOT, "worker", "src"), { recursive: true });

  const merchPayload = {
    syncedAt: new Date().toISOString(),
    shopId: String(shop.id),
    shopTitle: String(shop.title || ""),
    count: frontendProducts.length,
    products: frontendProducts
  };

  await fs.writeFile(
    path.join(ROOT, "data", "merch-catalog.json"),
    JSON.stringify(merchPayload, null, 2) + "\n",
    "utf8"
  );

  await fs.writeFile(
    path.join(ROOT, "worker", "src", "printify-catalog.generated.json"),
    JSON.stringify(workerCatalog, null, 2) + "\n",
    "utf8"
  );

  console.log(`Synced ${frontendProducts.length} visible products from "${shop.title}".`);
}

main().catch((err) => {
  console.error("Printify sync failed:", err.message || err);
  process.exit(1);
});
