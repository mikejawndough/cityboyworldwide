/**
 * CityBoy Worldwide — Stripe Checkout + Printify Fulfillment Worker
 * ---------------------------------------------------------------------------
 * Zero-dependency Cloudflare Worker using native fetch + Web Crypto API.
 *
 * Endpoints:
 *   GET  /api/health                  -> Health check
 *   POST /api/create-checkout-session -> Builds Stripe Checkout Session from server catalog
 *   POST /api/stripe-webhook          -> Verifies Stripe signature & routes paid orders:
 *                                         - fulfillment: "printify" -> Printify API order
 *                                         - fulfillment: "studio"   -> Studio fulfillment alert
 */

import { CATALOG, resolveUnitAmountCents } from "./catalog.js";

const STRIPE_API_BASE = "https://api.stripe.com/v1";
const PRINTIFY_API_BASE = "https://api.printify.com/v1";
const MAX_LINE_ITEMS = 25;
const MAX_QTY_PER_ITEM = 20;
const WEBHOOK_TOLERANCE_SECONDS = 300;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const corsHeaders = buildCorsHeaders(request, env);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (url.pathname === "/api/health" && request.method === "GET") {
      return jsonResponse(
        {
          ok: true,
          service: "cityboyworldwide-checkout",
          printifyDryRun: env.PRINTIFY_DRY_RUN !== "false"
        },
        200,
        corsHeaders
      );
    }

    if (url.pathname === "/api/create-checkout-session" && request.method === "POST") {
      return handleCreateCheckout(request, env, corsHeaders);
    }

    if (url.pathname === "/api/stripe-webhook" && request.method === "POST") {
      return handleStripeWebhook(request, env);
    }

    return jsonResponse({ error: "Not found" }, 404, corsHeaders);
  }
};

function buildCorsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGINS || "https://cityboyworldwide.com,https://www.cityboyworldwide.com")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const allowOrigin = allowed.includes(origin) ? origin : allowed[0];
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...extraHeaders
    }
  });
}

async function handleCreateCheckout(request, env, corsHeaders) {
  if (!env.STRIPE_SECRET_KEY) {
    return jsonResponse({ error: "Stripe is not configured on the server yet." }, 500, corsHeaders);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON body." }, 400, corsHeaders);
  }

  const rawItems = Array.isArray(body?.items) ? body.items : [];
  if (!rawItems.length || rawItems.length > MAX_LINE_ITEMS) {
    return jsonResponse({ error: "Please provide between 1 and 25 cart items." }, 400, corsHeaders);
  }

  const validated = [];
  for (const raw of rawItems) {
    const id = String(raw?.id || "").trim();
    const size = String(raw?.size || "").trim();
    const qty = Number.parseInt(raw?.qty, 10);

    const product = CATALOG[id];
    if (!product) {
      return jsonResponse({ error: `Unknown product ID: ${id}` }, 400, corsHeaders);
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY_PER_ITEM) {
      return jsonResponse({ error: `Invalid quantity for ${product.title}.` }, 400, corsHeaders);
    }

    const unitAmount = resolveUnitAmountCents(product, size);
    validated.push({ id, size, qty, product, unitAmount });
  }

  const hasPrintify = validated.some((i) => i.product.fulfillment === "printify");
  const hasStudio = validated.some((i) => i.product.fulfillment === "studio");
  const siteUrl = (env.SITE_URL || "https://cityboyworldwide.com").replace(/\/$/, "");

  // Store compact cart summary inside session metadata (Stripe limits each value to 500 chars)
  const compactItems = validated.map((i) => ({
    id: i.id,
    s: i.size,
    q: i.qty,
    f: i.product.fulfillment === "printify" ? "p" : "s"
  }));

  const form = new URLSearchParams();
  form.set("mode", "payment");
  form.set("success_url", `${siteUrl}/success.html?session_id={CHECKOUT_SESSION_ID}`);
  form.set("cancel_url", `${siteUrl}/cancel.html`);
  form.set("phone_number_collection[enabled]", "true");

  // Restrict to shipping countries you support (expand anytime)
  const countries = (env.SHIPPING_COUNTRIES || "US,CA,GB,AU")
    .split(",")
    .map((c) => c.trim().toUpperCase())
    .filter(Boolean);
  countries.forEach((code, idx) => {
    form.set(`shipping_address_collection[allowed_countries][${idx}]`, code);
  });

  // Flat-rate shipping option (adjust cents in wrangler.toml or add Stripe Shipping Rates)
  const shippingCents = Number.parseInt(env.FLAT_SHIPPING_CENTS || "995", 10);
  form.set("shipping_options[0][shipping_rate_data][type]", "fixed_amount");
  form.set("shipping_options[0][shipping_rate_data][fixed_amount][amount]", String(shippingCents));
  form.set("shipping_options[0][shipping_rate_data][fixed_amount][currency]", "usd");
  form.set(
    "shipping_options[0][shipping_rate_data][display_name]",
    hasStudio && hasPrintify ? "Standard Shipping (Merch + Studio Art)" : hasStudio ? "Insured Studio Shipping" : "Standard Shipping"
  );

  // Add Stripe line items from trusted server catalog
  validated.forEach((item, idx) => {
    const label = item.size ? `${item.product.title} — ${item.size}` : item.product.title;
    form.set(`line_items[${idx}][quantity]`, String(item.qty));
    form.set(`line_items[${idx}][price_data][currency]`, "usd");
    form.set(`line_items[${idx}][price_data][unit_amount]`, String(item.unitAmount));
    form.set(`line_items[${idx}][price_data][product_data][name]`, label);
    form.set(
      `line_items[${idx}][price_data][product_data][description]`,
      item.product.fulfillment === "printify"
        ? "Made to order • Worldwide tracked shipping"
        : "Handcrafted & shipped directly from CityBoy Worldwide studio"
    );
    form.set(`line_items[${idx}][price_data][product_data][metadata][sku]`, item.product.sku);
    form.set(`line_items[${idx}][price_data][product_data][metadata][fulfillment]`, item.product.fulfillment);
  });

  form.set("metadata[items_json]", JSON.stringify(compactItems));
  form.set("metadata[has_printify]", String(hasPrintify));
  form.set("metadata[has_studio]", String(hasStudio));

  const stripeRes = await fetch(`${STRIPE_API_BASE}/checkout/sessions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: form.toString()
  });

  const session = await stripeRes.json();
  if (!stripeRes.ok) {
    console.error("Stripe session error:", session);
    return jsonResponse(
      { error: session?.error?.message || "Could not create Stripe Checkout session." },
      502,
      corsHeaders
    );
  }

  return jsonResponse({ url: session.url, sessionId: session.id }, 200, corsHeaders);
}

async function handleStripeWebhook(request, env) {
  if (!env.STRIPE_WEBHOOK_SECRET) {
    return jsonResponse({ error: "Missing STRIPE_WEBHOOK_SECRET" }, 500);
  }

  const rawBody = await request.text();
  const sigHeader = request.headers.get("Stripe-Signature") || "";
  const valid = await verifyStripeSignature(rawBody, sigHeader, env.STRIPE_WEBHOOK_SECRET);

  if (!valid) {
    console.warn("Rejected invalid Stripe webhook signature.");
    return jsonResponse({ error: "Invalid signature" }, 400);
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ error: "Malformed event JSON" }, 400);
  }

  if (event.type !== "checkout.session.completed") {
    return jsonResponse({ received: true, ignored: event.type }, 200);
  }

  const session = event.data.object;
  if (session.payment_status !== "paid") {
    return jsonResponse({ received: true, status: session.payment_status }, 200);
  }

  const items = parseOrderItems(session);
  const printifyItems = items.filter((i) => i.product?.fulfillment === "printify");
  const studioItems = items.filter((i) => i.product?.fulfillment === "studio");

  const results = { printify: null, studio: null };

  if (printifyItems.length > 0) {
    results.printify = await submitPrintifyOrder(session, printifyItems, env);
  }

  if (studioItems.length > 0) {
    results.studio = await notifyStudioFulfillment(session, studioItems, env);
  }

  return jsonResponse({ received: true, orderId: session.id, results }, 200);
}

function parseOrderItems(session) {
  try {
    const parsed = JSON.parse(session?.metadata?.items_json || "[]");
    return parsed
      .map((entry) => ({
        id: entry.id,
        size: entry.s || "",
        qty: Number(entry.q) || 1,
        product: CATALOG[entry.id] || null
      }))
      .filter((entry) => entry.product);
  } catch {
    return [];
  }
}

async function submitPrintifyOrder(session, printifyItems, env) {
  const details = session.customer_details || {};
  const ship = session.shipping_details || details;
  const addr = ship.address || details.address || {};
  const fullName = (ship.name || details.name || "Customer").trim();
  const [firstName, ...rest] = fullName.split(/\s+/);
  const lastName = rest.join(" ") || "-";

  const lineItems = [];
  for (const item of printifyItems) {
    const cfg = item.product.printify;
    const variantId = cfg?.variants?.[item.size] || Object.values(cfg?.variants || {})[0];
    if (!cfg?.productId || cfg.productId.startsWith("REPLACE_") || !variantId) {
      throw new Error(`Printify mapping missing for ${item.id} (size: ${item.size || "default"})`);
    }
    lineItems.push({
      product_id: cfg.productId,
      variant_id: Number(variantId),
      quantity: item.qty
    });
  }

  const payload = {
    external_id: session.id,
    label: `CBW ${session.id.slice(-8)}`,
    line_items: lineItems,
    shipping_method: 1,
    send_shipping_notification: 1,
    address_to: {
      first_name: firstName,
      last_name: lastName,
      email: details.email || "",
      phone: details.phone || "",
      country: addr.country || "US",
      region: addr.state || "",
      address1: addr.line1 || "",
      address2: addr.line2 || "",
      city: addr.city || "",
      zip: addr.postal_code || ""
    }
  };

  if (env.PRINTIFY_DRY_RUN !== "false") {
    console.log("PRINTIFY_DRY_RUN enabled — order payload NOT sent:", JSON.stringify(payload));
    return { dryRun: true, itemCount: lineItems.length };
  }

  if (!env.PRINTIFY_API_TOKEN || !env.PRINTIFY_SHOP_ID) {
    throw new Error("Missing PRINTIFY_API_TOKEN or PRINTIFY_SHOP_ID");
  }

  const res = await fetch(`${PRINTIFY_API_BASE}/shops/${env.PRINTIFY_SHOP_ID}/orders.json`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.PRINTIFY_API_TOKEN}`,
      "Content-Type": "application/json",
      "User-Agent": "CityBoyWorldwide-Worker/1.0"
    },
    body: JSON.stringify(payload)
  });

  const data = await res.json();
  if (!res.ok) {
    console.error("Printify order API error:", data);
    throw new Error(`Printify API returned ${res.status}`);
  }

  console.log("Printify order submitted:", data?.id);
  return { submitted: true, printifyOrderId: data?.id };
}

async function notifyStudioFulfillment(session, studioItems, env) {
  const details = session.customer_details || {};
  const ship = session.shipping_details || details;
  const addr = ship.address || details.address || {};

  const summary = studioItems
    .map((i) => `- ${i.qty}× ${i.product.title}${i.size ? ` (${i.size})` : ""} [${i.product.sku}]`)
    .join("\n");

  const addressText = [
    ship.name || details.name,
    addr.line1,
    addr.line2,
    `${addr.city || ""}, ${addr.state || ""} ${addr.postal_code || ""}`.trim(),
    addr.country
  ]
    .filter(Boolean)
    .join("\n");

  console.log(
    "STUDIO EPOXY ORDER RECEIVED — ship from studio:\n",
    `Session: ${session.id}\nEmail: ${details.email}\nPhone: ${details.phone || "N/A"}\n${summary}\nShip to:\n${addressText}`
  );

  // Optional: send an instant email alert via Resend if configured
  if (env.RESEND_API_KEY && env.NOTIFY_EMAIL) {
    const emailRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM || "CityBoy Worldwide Orders <orders@cityboyworldwide.com>",
        to: [env.NOTIFY_EMAIL],
        subject: `New Epoxy Art Order — ${session.id.slice(-8)}`,
        text:
          `New CityBoy Worldwide studio order paid via Stripe!\n\n` +
          `Customer: ${ship.name || details.name || "N/A"}\n` +
          `Email: ${details.email || "N/A"}\n` +
          `Phone: ${details.phone || "N/A"}\n\n` +
          `Items to fulfill by studio:\n${summary}\n\n` +
          `Shipping Address:\n${addressText}\n\n` +
          `Stripe Session ID: ${session.id}`
      })
    });

    if (!emailRes.ok) {
      console.error("Resend email alert failed:", await emailRes.text());
      return { logged: true, emailed: false };
    }
    return { logged: true, emailed: true };
  }

  return { logged: true, emailed: false, note: "Check Stripe Dashboard for shipping address." };
}

async function verifyStripeSignature(rawBody, sigHeader, secret) {
  if (!sigHeader) return false;

  const parts = {};
  for (const segment of sigHeader.split(",")) {
    const [k, v] = segment.split("=");
    if (k && v) {
      parts[k.trim()] = parts[k.trim()] || [];
      parts[k.trim()].push(v.trim());
    }
  }

  const timestamp = parts.t?.[0];
  const signatures = parts.v1 || [];
  if (!timestamp || !signatures.length) return false;

  const age = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  if (!Number.isFinite(age) || age > WEBHOOK_TOLERANCE_SECONDS) {
    return false;
  }

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signed = await crypto.subtle.sign("HMAC", key, encoder.encode(`${timestamp}.${rawBody}`));
  const expectedHex = [...new Uint8Array(signed)].map((b) => b.toString(16).padStart(2, "0")).join("");

  return signatures.some((sig) => timingSafeEqual(sig, expectedHex));
}

function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}
