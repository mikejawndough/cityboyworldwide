/* ============================================================================
   CityBoy Worldwide — Interactive Storefront Logic
   ============================================================================ */

(() => {
  const config = window.CBW_CONFIG || {};
  let products = Array.isArray(window.CBW_PRODUCTS) ? [...window.CBW_PRODUCTS] : [];
  const BAG_KEY = "cbw_bag_v1";

  const PAGE_SIZE = 24;

  // Elements
  const grid = document.getElementById("product-grid");
  const catalogMode = grid?.dataset.catalogMode || "all";

  const state = {
    filter: "all",
    query: "",
    sort: "featured",
    visibleCount: PAGE_SIZE,
    bag: loadBag(),
    activeProduct: null,
    selectedSize: ""
  };
  const filterTabs = document.querySelectorAll(".filter-tab");
  const searchInput = document.getElementById("catalog-search");
  const sortSelect = document.getElementById("catalog-sort");
  const bagToggle = document.getElementById("bag-toggle");
  const bagDrawer = document.getElementById("bag-drawer");
  const bagBackdrop = document.getElementById("bag-backdrop");
  const bagClose = document.getElementById("bag-close");
  const bagItemsEl = document.getElementById("bag-items");
  const bagCountEl = document.getElementById("bag-count");
  const bagSubtotalEl = document.getElementById("bag-subtotal");
  const bagCheckoutBtn = document.getElementById("bag-checkout-btn");
  const bagCheckoutStatus = document.getElementById("bag-checkout-status");

  const qvModal = document.getElementById("quick-view-modal");
  const qvClose = document.getElementById("qv-close");
  const qvImage = document.getElementById("qv-image");
  const qvBadge = document.getElementById("qv-badge");
  const qvSku = document.getElementById("qv-sku");
  const qvTitle = document.getElementById("qv-title");
  const qvPrice = document.getElementById("qv-price");
  const qvDesc = document.getElementById("qv-description");
  const qvSpecs = document.getElementById("qv-specs");
  const qvSizeWrap = document.getElementById("qv-size-wrap");
  const qvSizePills = document.getElementById("qv-size-pills");
  const qvAddBtn = document.getElementById("qv-add-btn");
  const qvExternalBtn = document.getElementById("qv-external-btn");
  const qvNote = document.getElementById("qv-note");

  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  const toastEl = document.getElementById("toast");
  const catalogMetaBar = document.getElementById("catalog-meta-bar");
  const catalogCountLabel = document.getElementById("catalog-count-label");
  const catalogResetBtn = document.getElementById("catalog-reset-btn");
  const loadMoreWrap = document.getElementById("load-more-wrap");
  const loadMoreBtn = document.getElementById("load-more-btn");
  const loadMoreCount = document.getElementById("load-more-count");

  let toastTimer = null;

  function loadBag() {
    try {
      const saved = localStorage.getItem(BAG_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }

  function saveBag() {
    try {
      localStorage.setItem(BAG_KEY, JSON.stringify(state.bag));
    } catch {
      // Ignore storage errors in private browsing
    }
  }

  function formatMoney(value) {
    if (typeof value !== "number") return "Coming Soon";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD"
    }).format(value);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  function hydrateLinks() {
    const yearEl = document.getElementById("current-year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    const storeUrl = config.printifyStoreUrl || "https://printify.com";
    ["printify-store-link", "footer-printify-link"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.href = storeUrl;
    });

    if (config.email) {
      const emailLink = document.getElementById("contact-email-link");
      const footerEmail = document.getElementById("footer-email-link");
      if (emailLink) {
        emailLink.href = `mailto:${config.email}`;
        emailLink.textContent = config.email;
      }
      if (footerEmail) {
        footerEmail.href = `mailto:${config.email}`;
      }
    }

    const igLink = document.getElementById("contact-ig-link");
    if (igLink && config.instagramHandle) {
      igLink.textContent = config.instagramHandle;
      if (config.instagramUrl) {
        igLink.href = config.instagramUrl;
        igLink.target = "_blank";
        igLink.rel = "noopener noreferrer";
      }
    }

    const ttLink = document.getElementById("contact-tt-link");
    if (ttLink && config.tiktokHandle) {
      ttLink.textContent = config.tiktokHandle;
      if (config.tiktokUrl) {
        ttLink.href = config.tiktokUrl;
        ttLink.target = "_blank";
        ttLink.rel = "noopener noreferrer";
      }
    }

    // Stream links & optional live embed player on stream.html
    const twitchBtn = document.getElementById("stream-twitch-link");
    if (twitchBtn && config.twitchUrl) {
      twitchBtn.href = config.twitchUrl;
      twitchBtn.target = "_blank";
      twitchBtn.rel = "noopener noreferrer";
    }
    const ytBtn = document.getElementById("stream-youtube-link");
    if (ytBtn && config.youtubeUrl) {
      ytBtn.href = config.youtubeUrl;
      ytBtn.target = "_blank";
      ytBtn.rel = "noopener noreferrer";
    }
    const kickBtn = document.getElementById("stream-kick-link");
    if (kickBtn && config.kickUrl) {
      kickBtn.href = config.kickUrl;
      kickBtn.target = "_blank";
      kickBtn.rel = "noopener noreferrer";
    }
    const stage = document.getElementById("stream-stage");
    if (stage && config.streamEmbedUrl) {
      const iframe = document.createElement("iframe");
      iframe.src = config.streamEmbedUrl;
      iframe.title = "CityBoy Worldwide Live Stream";
      iframe.allowFullscreen = true;
      iframe.allow = "autoplay; fullscreen; picture-in-picture";
      stage.appendChild(iframe);
      const placeholder = stage.querySelector(".stream-stage-overlay");
      if (placeholder) placeholder.hidden = true;
    }
  }

  function getPrimaryMerchType(product) {
    const tags = Array.isArray(product.tags)
      ? product.tags.map((t) => String(t).toLowerCase().trim())
      : [];

    // 1. Explicit Printify tag override (e.g. add tag "cat:hoodies" in Printify)
    const explicit = tags.find((t) => t.startsWith("cat:"));
    if (explicit) return explicit.slice(4).trim();

    const title = (product.title || "").toLowerCase();

    // 2. Strict priority order prevents "Back Print" / "Money Bag" / "Paper Cup" collisions
    if (/hoodie/.test(title)) return "hoodies";
    if (/\b(?:sweatshirt|crewneck|sweater)\b/.test(title) && !/crewneck\s+t-shirt/.test(title)) {
      return "crewnecks";
    }
    if (/t-shirt|\btee\b|graphic shirt|long sleeve|\bshirt\b/.test(title)) return "tees";
    if (/backpack|tote|beanie|\bcap\b|\bhat\b|duffel|fanny/.test(title)) return "hats-bags";
    if (/\bmug\b|tumbler|water bottle|coffee cup|\bglass\b/.test(title)) return "mugs";
    if (/ashtray|coaster|mouse pad|poster|canvas|wall art|clock|puzzle|pillow|blanket|towel|candle|trinket|tray|golf ball|ping pong|speaker|sticker|decal/.test(title)) {
      return "home-desk";
    }

    // Fallback to Printify tags if title doesn't specify type (e.g. "Big Punisher", "Thor Baby")
    const tagText = tags.join(" ");
    if (/hoodie/.test(tagText)) return "hoodies";
    if (/sweatshirt|crewneck|sweater/.test(tagText)) return "crewnecks";
    if (/t-shirt|\btee\b|shirt/.test(tagText)) return "tees";
    if (/hat|cap|beanie|bag|tote|backpack/.test(tagText)) return "hats-bags";
    if (/mug|cup|tumbler|drinkware/.test(tagText)) return "mugs";
    if (/home|desk|poster|canvas|puzzle|clock|speaker|golf|coaster|ashtray/.test(tagText)) return "home-desk";

    return "other";
  }

  function matchesMerchFilter(product, filter) {
    const title = (product.title || "").toLowerCase();
    const tags = Array.isArray(product.tags)
      ? product.tags.map((t) => String(t).toLowerCase().trim())
      : [];

    // Collections can overlap with a product type cleanly
    if (filter === "money-mafia") {
      return /money mafia/.test(title) || tags.some((t) => t.includes("money mafia"));
    }
    if (filter === "cinema-smoke") {
      return /cinema smoke/.test(title) || tags.some((t) => t.includes("cinema smoke"));
    }

    return getPrimaryMerchType(product) === filter;
  }

  function getFilteredProducts() {
    const q = state.query.trim().toLowerCase();
    let base = products;

    if (catalogMode === "printify") {
      base = products.filter((p) => p.category === "printify");
    } else if (catalogMode === "epoxy") {
      base = products.filter((p) => p.category === "epoxy");
    } else if (catalogMode === "featured") {
      base = products.filter((p) => p.featured && p.category !== "upcoming").slice(0, 3);
    }

    const list = base.filter((p) => {
      let matchesFilter = true;
      if (state.filter === "all") {
        matchesFilter = true;
      } else if (state.filter === "1-of-1") {
        matchesFilter = (p.badge || "").toLowerCase().includes("1 of 1");
      } else if (state.filter === "ready-to-ship") {
        matchesFilter = (p.badge || "").toLowerCase().includes("ready to ship");
      } else if (catalogMode === "printify") {
        matchesFilter = matchesMerchFilter(p, state.filter);
      } else {
        matchesFilter = p.category === state.filter;
      }

      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.badge.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });

    return list.sort((a, b) => {
      if (state.sort === "price-asc") {
        return (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER);
      }
      if (state.sort === "price-desc") {
        return (b.price ?? -1) - (a.price ?? -1);
      }
      if (state.sort === "name") {
        return a.title.localeCompare(b.title);
      }
      return (a.featured ?? 999) - (b.featured ?? 999);
    });
  }

  function renderProducts() {
    if (!grid) return;
    const allMatching = getFilteredProducts();
    const isPaginated = catalogMode === "printify" && allMatching.length > PAGE_SIZE;
    const list = isPaginated ? allMatching.slice(0, state.visibleCount) : allMatching;

    if (catalogMetaBar && catalogCountLabel) {
      catalogMetaBar.hidden = false;
      const shown = list.length;
      const total = allMatching.length;
      catalogCountLabel.textContent =
        total === 0
          ? "0 items found"
          : shown < total
          ? `Showing ${shown} of ${total} items`
          : `${total} ${total === 1 ? "item" : "items"}`;
      if (catalogResetBtn) {
        catalogResetBtn.hidden = state.filter === "all" && !state.query.trim();
      }
    }

    if (loadMoreWrap && loadMoreBtn && loadMoreCount) {
      const remaining = allMatching.length - list.length;
      const showAllBtn = document.getElementById("show-all-btn");
      if (remaining > 0) {
        loadMoreWrap.hidden = false;
        const nextBatch = Math.min(PAGE_SIZE, remaining);
        loadMoreBtn.textContent = `Load ${nextBatch} More`;
        if (showAllBtn) showAllBtn.textContent = `Show All (${allMatching.length})`;
        loadMoreCount.textContent = `Showing ${list.length} of ${allMatching.length} • ${remaining} more available`;
      } else {
        loadMoreWrap.hidden = true;
      }
    }

    if (!list.length) {
      grid.innerHTML = `<div class="empty-state">No items match your filter. Try clearing the search or switching categories.</div>`;
      return;
    }

    grid.innerHTML = list
      .map((item) => {
        const isUpcoming = item.category === "upcoming" || item.price === null;
        const isRemoteMockup = /^https?:\/\/images(-api)?\.printify\.com/i.test(item.image || "");
        const badgeClass =
          item.category === "printify"
            ? "is-printify"
            : item.category === "epoxy"
            ? "is-epoxy"
            : "is-upcoming";

        const primaryAction = isUpcoming
          ? `<a href="contact.html" class="card-btn" style="text-align:center">Notify Me</a>`
          : `<button type="button" class="card-btn" data-action="add" data-id="${escapeHtml(item.id)}">Add to Bag</button>`;

        return `
          <article class="product-card" data-category="${escapeHtml(item.category)}">
            <div class="product-media" data-action="view" data-id="${escapeHtml(item.id)}" role="button" tabindex="0" aria-label="View details for ${escapeHtml(item.title)}">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" class="${isRemoteMockup ? "is-mockup" : ""}" loading="lazy">
              <span class="product-badge ${badgeClass}">${escapeHtml(item.badge)}</span>
            </div>
            <div class="product-info">
              <div class="product-top">
                <h3 class="product-title">${escapeHtml(item.title)}</h3>
                <span class="product-price">${escapeHtml(formatMoney(item.price))}</span>
              </div>
              <p class="product-desc">${escapeHtml(item.description)}</p>
              <div class="product-actions">
                ${primaryAction}
                <button type="button" class="card-btn card-btn-ghost" data-action="view" data-id="${escapeHtml(item.id)}">Details</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function setFilter(nextFilter) {
    state.filter = nextFilter;
    state.visibleCount = PAGE_SIZE;
    filterTabs.forEach((tab) => {
      const active = tab.dataset.filter === nextFilter;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    renderProducts();
  }

  function resolvePrice(product, size) {
    if (product?.sizePrices && size && typeof product.sizePrices[size] === "number") {
      return product.sizePrices[size];
    }
    return product?.price ?? null;
  }

  function addToBag(productId, size) {
    const product = products.find((p) => p.id === productId);
    if (!product || product.price === null) return;

    const chosenSize = size || (product.sizes && product.sizes[0]) || "";
    const unitPrice = resolvePrice(product, chosenSize);
    const key = `${product.id}__${chosenSize}`;
    const existing = state.bag.find((i) => i.key === key);

    if (existing) {
      existing.qty += 1;
    } else {
      state.bag.push({
        key,
        id: product.id,
        title: product.title,
        price: unitPrice,
        image: product.image,
        badge: product.badge,
        fulfillment: product.fulfillment || (product.category === "printify" ? "printify" : "studio"),
        size: chosenSize,
        qty: 1
      });
    }

    saveBag();
    renderBag();
    showToast(`Added "${product.title}" to bag`);
  }

  function updateQty(key, delta) {
    const entry = state.bag.find((i) => i.key === key);
    if (!entry) return;
    entry.qty += delta;
    if (entry.qty <= 0) {
      state.bag = state.bag.filter((i) => i.key !== key);
    }
    saveBag();
    renderBag();
  }

  function removeItem(key) {
    state.bag = state.bag.filter((i) => i.key !== key);
    saveBag();
    renderBag();
  }

  function renderBag() {
    const count = state.bag.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = state.bag.reduce((sum, item) => sum + item.price * item.qty, 0);

    bagCountEl.textContent = String(count);
    bagSubtotalEl.textContent = formatMoney(subtotal);
    bagCheckoutStatus.textContent = "";

    if (!state.bag.length) {
      bagItemsEl.innerHTML = `<div class="bag-empty"><p>Your bag is empty.</p><p>Add merch or a one-of-one epoxy art piece to preview your order.</p></div>`;
      return;
    }

    bagItemsEl.innerHTML = state.bag
      .map(
        (item) => `
        <div class="bag-item">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}">
          <div>
            <p class="bag-item-title">${escapeHtml(item.title)}</p>
            <p class="bag-item-meta">${escapeHtml(item.badge)}${item.size ? ` &bull; ${escapeHtml(item.size)}` : ""} &bull; ${escapeHtml(formatMoney(item.price))}<br>${item.fulfillment === "printify" ? "Made to order • Tracked shipping" : "Ships from CBW studio"}</p>
            <div class="bag-item-controls">
              <div class="qty-stepper">
                <button type="button" data-bag-action="dec" data-key="${escapeHtml(item.key)}" aria-label="Decrease quantity">&minus;</button>
                <span>${item.qty}</span>
                <button type="button" data-bag-action="inc" data-key="${escapeHtml(item.key)}" aria-label="Increase quantity">+</button>
              </div>
              <button type="button" class="remove-link" data-bag-action="remove" data-key="${escapeHtml(item.key)}">Remove</button>
            </div>
          </div>
        </div>
      `
      )
      .join("");
  }

  function openBag() {
    bagBackdrop.hidden = false;
    bagDrawer.classList.add("is-open");
    bagDrawer.setAttribute("aria-hidden", "false");
    bagToggle.setAttribute("aria-expanded", "true");
  }

  function closeBag() {
    bagBackdrop.hidden = true;
    bagDrawer.classList.remove("is-open");
    bagDrawer.setAttribute("aria-hidden", "true");
    bagToggle.setAttribute("aria-expanded", "false");
  }

  function openQuickView(productId) {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    state.activeProduct = product;
    state.selectedSize = (product.sizes && product.sizes[0]) || "";

    qvImage.src = product.image;
    qvImage.alt = product.title;
    qvBadge.textContent = product.badge;
    qvBadge.className = `product-badge ${
      product.category === "printify"
        ? "is-printify"
        : product.category === "epoxy"
        ? "is-epoxy"
        : "is-upcoming"
    }`;
    const currentPrice = resolvePrice(product, state.selectedSize);
    qvSku.textContent = product.sku;
    qvTitle.textContent = product.title;
    qvPrice.textContent = formatMoney(currentPrice);
    qvDesc.textContent = product.description;

    qvSpecs.innerHTML = (product.specs || [])
      .map((s) => `<li>${escapeHtml(s)}</li>`)
      .join("");

    if (product.sizes && product.sizes.length) {
      qvSizeWrap.hidden = false;
      const labelEl = qvSizeWrap.querySelector("label");
      const allCompound =
        product.sizes.length > 1 && product.sizes.every((s) => s.split(" / ").length === 2);

      if (allCompound) {
        if (labelEl) labelEl.textContent = "Select Variant";
        const pairs = product.sizes.map((raw) => {
          const [partA, partB] = raw.split(" / ").map((x) => x.trim());
          return { raw, partA, partB };
        });
        const uniqueA = [...new Set(pairs.map((p) => p.partA))];
        const firstA = uniqueA[0];
        const matchingB = pairs.filter((p) => p.partA === firstA).map((p) => p.partB);
        const firstPair = pairs[0];
        state.selectedSize = firstPair.raw;

        qvSizePills.innerHTML = `
          <div class="option-split-grid">
            <label class="option-select-group">
              <span>Style / Color</span>
              <select id="qv-opt-a" class="option-select">
                ${uniqueA.map((a) => `<option value="${escapeHtml(a)}">${escapeHtml(a)}</option>`).join("")}
              </select>
            </label>
            <label class="option-select-group">
              <span>Size</span>
              <select id="qv-opt-b" class="option-select">
                ${matchingB.map((b) => `<option value="${escapeHtml(b)}">${escapeHtml(b)}</option>`).join("")}
              </select>
            </label>
          </div>
        `;
      } else {
        if (labelEl) {
          labelEl.textContent = product.sizes.some((s) => s.includes(" / ")) ? "Option" : "Size";
        }
        if (product.sizes.length > 8) {
          qvSizePills.innerHTML = `<select id="qv-option-select" class="option-select">${product.sizes
            .map((size) => `<option value="${escapeHtml(size)}">${escapeHtml(size)}</option>`)
            .join("")}</select>`;
        } else {
          qvSizePills.innerHTML = product.sizes
            .map(
              (size, idx) =>
                `<button type="button" class="size-pill ${idx === 0 ? "is-selected" : ""}" data-size="${escapeHtml(size)}" role="radio" aria-checked="${idx === 0}">${escapeHtml(size)}</button>`
            )
            .join("");
        }
      }
    } else {
      qvSizeWrap.hidden = true;
      qvSizePills.innerHTML = "";
    }

    const isUpcoming = product.category === "upcoming" || product.price === null;
    if (isUpcoming) {
      qvAddBtn.textContent = "Join the Drop List";
    } else {
      qvAddBtn.textContent = `Add to Bag — ${formatMoney(currentPrice)}`;
    }

    if (product.externalUrl) {
      qvExternalBtn.hidden = false;
      qvExternalBtn.href = product.externalUrl;
      qvExternalBtn.textContent = `${product.externalLabel || "Buy Now"} ↗`;
    } else {
      qvExternalBtn.hidden = true;
    }

    qvNote.textContent = product.fulfillmentLabel
      ? `${product.fulfillmentLabel}.`
      : product.isSample
      ? "Preview catalog item — edit details in js/products.js and worker/src/catalog.js."
      : "Future release slot ready for new CityBoy Worldwide drops.";

    qvModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeQuickView() {
    qvModal.hidden = true;
    state.activeProduct = null;
    document.body.style.overflow = "";
  }

  // Event Listeners
  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => setFilter(tab.dataset.filter));
  });

  document.querySelectorAll("[data-filter-jump]").forEach((el) => {
    el.addEventListener("click", () => {
      const targetFilter = el.getAttribute("data-filter-jump");
      if (targetFilter) setFilter(targetFilter);
      if (el.tagName === "ARTICLE") {
        document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  searchInput?.addEventListener("input", (e) => {
    state.query = e.target.value;
    state.visibleCount = PAGE_SIZE;
    renderProducts();
  });

  sortSelect?.addEventListener("change", (e) => {
    state.sort = e.target.value;
    state.visibleCount = PAGE_SIZE;
    renderProducts();
  });

  document.addEventListener("click", (e) => {
    const moreBtn = e.target.closest("#load-more-btn");
    if (moreBtn) {
      e.preventDefault();
      const prevCount = grid ? grid.querySelectorAll(".product-card").length : 0;
      const total = getFilteredProducts().length;
      state.visibleCount = Math.min(state.visibleCount + PAGE_SIZE, total);
      renderProducts();
      const cards = grid ? grid.querySelectorAll(".product-card") : [];
      if (cards.length > prevCount) {
        cards[prevCount].scrollIntoView({ behavior: "smooth", block: "start" });
      }
      showToast(`Showing ${Math.min(state.visibleCount, total)} of ${total} items`);
      return;
    }

    const allBtn = e.target.closest("#show-all-btn");
    if (allBtn) {
      e.preventDefault();
      const total = getFilteredProducts().length;
      state.visibleCount = total;
      renderProducts();
      showToast(`Showing all ${total} items`);
    }
  });

  catalogResetBtn?.addEventListener("click", () => {
    state.query = "";
    if (searchInput) searchInput.value = "";
    setFilter("all");
  });

  grid?.addEventListener("click", (e) => {
    const target = e.target.closest("[data-action]");
    if (!target) return;
    const { action, id } = target.dataset;
    if (action === "add") {
      addToBag(id);
    } else if (action === "view") {
      openQuickView(id);
    }
  });

  grid?.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const media = e.target.closest(".product-media[data-action='view']");
    if (!media) return;
    e.preventDefault();
    openQuickView(media.dataset.id);
  });

  qvSizePills?.addEventListener("change", (e) => {
    if (!state.activeProduct) return;

    const selA = e.target.closest("#qv-opt-a");
    const selB = e.target.closest("#qv-opt-b");
    if (selA || selB) {
      const optAEl = document.getElementById("qv-opt-a");
      const optBEl = document.getElementById("qv-opt-b");
      if (!optAEl || !optBEl) return;

      const pairs = (state.activeProduct.sizes || []).map((raw) => {
        const [partA, partB] = raw.split(" / ").map((x) => x.trim());
        return { raw, partA, partB };
      });

      if (selA) {
        const matchingB = pairs.filter((p) => p.partA === optAEl.value).map((p) => p.partB);
        const prevB = optBEl.value;
        optBEl.innerHTML = matchingB
          .map((b) => `<option value="${escapeHtml(b)}">${escapeHtml(b)}</option>`)
          .join("");
        if (matchingB.includes(prevB)) optBEl.value = prevB;
      }

      const found = pairs.find((p) => p.partA === optAEl.value && p.partB === optBEl.value);
      state.selectedSize = found ? found.raw : `${optAEl.value} / ${optBEl.value}`;
    } else {
      const sel = e.target.closest("#qv-option-select");
      if (!sel) return;
      state.selectedSize = sel.value;
    }

    if (state.activeProduct.price !== null) {
      const updatedPrice = resolvePrice(state.activeProduct, state.selectedSize);
      qvPrice.textContent = formatMoney(updatedPrice);
      qvAddBtn.textContent = `Add to Bag — ${formatMoney(updatedPrice)}`;
    }
  });

  qvSizePills?.addEventListener("click", (e) => {
    const pill = e.target.closest(".size-pill");
    if (!pill) return;
    state.selectedSize = pill.dataset.size;
    qvSizePills.querySelectorAll(".size-pill").forEach((btn) => {
      const selected = btn === pill;
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-checked", String(selected));
    });
    if (state.activeProduct && state.activeProduct.price !== null) {
      const updatedPrice = resolvePrice(state.activeProduct, state.selectedSize);
      qvPrice.textContent = formatMoney(updatedPrice);
      qvAddBtn.textContent = `Add to Bag — ${formatMoney(updatedPrice)}`;
    }
  });

  qvAddBtn?.addEventListener("click", () => {
    if (!state.activeProduct) return;
    if (state.activeProduct.category === "upcoming" || state.activeProduct.price === null) {
      closeQuickView();
      window.location.href = "contact.html";
      return;
    }
    addToBag(state.activeProduct.id, state.selectedSize);
    closeQuickView();
    openBag();
  });

  qvClose?.addEventListener("click", closeQuickView);
  qvModal?.addEventListener("click", (e) => {
    if (e.target === qvModal) closeQuickView();
  });

  bagToggle?.addEventListener("click", openBag);
  bagClose?.addEventListener("click", closeBag);
  bagBackdrop?.addEventListener("click", closeBag);

  bagItemsEl?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-bag-action]");
    if (!btn) return;
    const { bagAction, key } = btn.dataset;
    if (bagAction === "inc") updateQty(key, 1);
    if (bagAction === "dec") updateQty(key, -1);
    if (bagAction === "remove") removeItem(key);
  });

  bagCheckoutBtn?.addEventListener("click", async () => {
    if (!state.bag.length) {
      bagCheckoutStatus.textContent = "Add at least one item to your bag first.";
      bagCheckoutStatus.classList.add("is-error");
      return;
    }

    bagCheckoutStatus.classList.remove("is-error");
    const apiBase = (config.checkoutApiUrl || "").replace(/\/$/, "");

    if (apiBase) {
      bagCheckoutBtn.disabled = true;
      bagCheckoutBtn.textContent = "Redirecting to Stripe...";
      bagCheckoutStatus.textContent = "";
      try {
        const res = await fetch(`${apiBase}/api/create-checkout-session`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: state.bag.map((item) => ({
              id: item.id,
              size: item.size,
              qty: item.qty
            }))
          })
        });
        const data = await res.json();
        if (!res.ok || !data?.url) {
          throw new Error(data?.error || "Unable to start Stripe Checkout.");
        }
        window.location.href = data.url;
        return;
      } catch (err) {
        bagCheckoutStatus.textContent = err.message || "Could not reach checkout server. Please try again.";
        bagCheckoutStatus.classList.add("is-error");
        bagCheckoutBtn.disabled = false;
        bagCheckoutBtn.textContent = "Checkout Securely with Stripe";
        return;
      }
    }

    const subtotal = state.bag.reduce((sum, item) => sum + item.price * item.qty, 0);
    const lines = state.bag
      .map((i) => `• ${i.qty}× ${i.title}${i.size ? ` (${i.size})` : ""} — ${formatMoney(i.price * i.qty)} [${i.fulfillment === "printify" ? "Merch" : "Studio Epoxy"}]`)
      .join("\n");
    const subject = encodeURIComponent("CityBoy Worldwide — Order Inquiry");
    const body = encodeURIComponent(
      `Hi CityBoy Worldwide,\n\nI'd like to inquire about ordering:\n${lines}\n\nEstimated Subtotal: ${formatMoney(subtotal)}\n\nThanks!`
    );
    bagCheckoutStatus.innerHTML = `Stripe checkout ready — deploy <code>worker/</code> and set <code>checkoutApiUrl</code> in <code>js/products.js</code> to go live, or <a href="mailto:${escapeHtml(config.email || "hello@cityboyworldwide.com")}?subject=${subject}&body=${body}" style="text-decoration:underline;color:#f4f2ed">email this order summary</a>.`;
  });

  // Mobile Menu
  menuToggle?.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    mobileNav.hidden = expanded;
  });

  mobileNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileNav.hidden = true;
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!qvModal.hidden) closeQuickView();
      if (bagDrawer.classList.contains("is-open")) closeBag();
    }
  });

  // Forms (supports optional Formspree / Web3Forms endpoint in js/products.js)
  async function handleFormSubmit(form, statusEl, successMessage) {
    if (!form.checkValidity()) {
      statusEl.textContent = "Please fill out all required fields with a valid email.";
      statusEl.classList.add("is-error");
      return;
    }

    statusEl.classList.remove("is-error");
    const endpoint = config.formEndpoint;

    if (endpoint) {
      statusEl.textContent = "Sending...";
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" }
        });
        if (!res.ok) throw new Error("Request failed");
        statusEl.textContent = successMessage;
        form.reset();
        return;
      } catch {
        statusEl.textContent = "Could not send right now. Please email us directly.";
        statusEl.classList.add("is-error");
        return;
      }
    }

    // Preview fallback when no backend form endpoint is configured yet
    statusEl.textContent = `${successMessage} (Preview mode — set formEndpoint in js/products.js to receive live submissions.)`;
    form.reset();
  }

  document.getElementById("newsletter-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    handleFormSubmit(
      e.currentTarget,
      document.getElementById("newsletter-status"),
      "You're on the CityBoy Worldwide drop list."
    );
  });

  async function loadSyncedMerchCatalog() {
    try {
      const res = await fetch("data/merch-catalog.json", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (!data || !Array.isArray(data.products) || data.products.length === 0) return;

      const nonMerch = products.filter((p) => p.category !== "printify");
      products = [...data.products, ...nonMerch];
      renderProducts();
    } catch {
      // Keep fallback preview products if catalog JSON hasn't synced yet
    }
  }

  // Init
  hydrateLinks();
  renderProducts();
  renderBag();
  loadSyncedMerchCatalog();
})();
