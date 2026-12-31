/* ============================================================================
   CityBoy Worldwide — Interactive Storefront Logic
   ============================================================================ */

(() => {
  const config = window.CBW_CONFIG || {};
  const products = Array.isArray(window.CBW_PRODUCTS) ? window.CBW_PRODUCTS : [];
  const BAG_KEY = "cbw_bag_v1";

  const state = {
    filter: "all",
    query: "",
    sort: "featured",
    bag: loadBag(),
    activeProduct: null,
    selectedSize: ""
  };

  // Elements
  const grid = document.getElementById("product-grid");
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
  }

  function getFilteredProducts() {
    const q = state.query.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesCat = state.filter === "all" || p.category === state.filter;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.badge.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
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
    const list = getFilteredProducts();
    if (!list.length) {
      grid.innerHTML = `<div class="empty-state">No items match your filter. Try clearing the search or switching categories.</div>`;
      return;
    }

    grid.innerHTML = list
      .map((item) => {
        const isUpcoming = item.category === "upcoming" || item.price === null;
        const badgeClass =
          item.category === "printify"
            ? "is-printify"
            : item.category === "epoxy"
            ? "is-epoxy"
            : "is-upcoming";

        const primaryAction = isUpcoming
          ? `<a href="#contact" class="card-btn" style="text-align:center">Notify Me</a>`
          : `<button type="button" class="card-btn" data-action="add" data-id="${escapeHtml(item.id)}">Add to Bag</button>`;

        return `
          <article class="product-card" data-category="${escapeHtml(item.category)}">
            <div class="product-media" data-action="view" data-id="${escapeHtml(item.id)}" role="button" tabindex="0" aria-label="View details for ${escapeHtml(item.title)}">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy">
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
    filterTabs.forEach((tab) => {
      const active = tab.dataset.filter === nextFilter;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    renderProducts();
  }

  function addToBag(productId, size) {
    const product = products.find((p) => p.id === productId);
    if (!product || product.price === null) return;

    const chosenSize = size || (product.sizes && product.sizes[0]) || "";
    const key = `${product.id}__${chosenSize}`;
    const existing = state.bag.find((i) => i.key === key);

    if (existing) {
      existing.qty += 1;
    } else {
      state.bag.push({
        key,
        id: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
        badge: product.badge,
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
      bagItemsEl.innerHTML = `<div class="bag-empty"><p>Your bag is empty.</p><p>Add Printify merch or a one-of-one epoxy art piece to preview your order.</p></div>`;
      return;
    }

    bagItemsEl.innerHTML = state.bag
      .map(
        (item) => `
        <div class="bag-item">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}">
          <div>
            <p class="bag-item-title">${escapeHtml(item.title)}</p>
            <p class="bag-item-meta">${escapeHtml(item.badge)}${item.size ? ` &bull; Size ${escapeHtml(item.size)}` : ""} &bull; ${escapeHtml(formatMoney(item.price))}</p>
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
    qvSku.textContent = product.sku;
    qvTitle.textContent = product.title;
    qvPrice.textContent = formatMoney(product.price);
    qvDesc.textContent = product.description;

    qvSpecs.innerHTML = (product.specs || [])
      .map((s) => `<li>${escapeHtml(s)}</li>`)
      .join("");

    if (product.sizes && product.sizes.length) {
      qvSizeWrap.hidden = false;
      qvSizePills.innerHTML = product.sizes
        .map(
          (size, idx) =>
            `<button type="button" class="size-pill ${idx === 0 ? "is-selected" : ""}" data-size="${escapeHtml(size)}" role="radio" aria-checked="${idx === 0}">${escapeHtml(size)}</button>`
        )
        .join("");
    } else {
      qvSizeWrap.hidden = true;
      qvSizePills.innerHTML = "";
    }

    const isUpcoming = product.category === "upcoming" || product.price === null;
    if (isUpcoming) {
      qvAddBtn.textContent = "Join the Drop List";
    } else {
      qvAddBtn.textContent = `Add to Bag — ${formatMoney(product.price)}`;
    }

    if (product.externalUrl) {
      qvExternalBtn.hidden = false;
      qvExternalBtn.href = product.externalUrl;
      qvExternalBtn.textContent = `${product.externalLabel || "Buy on Printify"} ↗`;
    } else {
      qvExternalBtn.hidden = true;
    }

    qvNote.textContent = product.isSample
      ? "Preview catalog item — edit details, pricing, and checkout links in js/products.js."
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
    renderProducts();
  });

  sortSelect?.addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderProducts();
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

  qvSizePills?.addEventListener("click", (e) => {
    const pill = e.target.closest(".size-pill");
    if (!pill) return;
    state.selectedSize = pill.dataset.size;
    qvSizePills.querySelectorAll(".size-pill").forEach((btn) => {
      const selected = btn === pill;
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-checked", String(selected));
    });
  });

  qvAddBtn?.addEventListener("click", () => {
    if (!state.activeProduct) return;
    if (state.activeProduct.category === "upcoming" || state.activeProduct.price === null) {
      closeQuickView();
      document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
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

  bagCheckoutBtn?.addEventListener("click", () => {
    if (!state.bag.length) {
      bagCheckoutStatus.textContent = "Add at least one item to your bag first.";
      bagCheckoutStatus.classList.add("is-error");
      return;
    }
    const subtotal = state.bag.reduce((sum, item) => sum + item.price * item.qty, 0);
    const lines = state.bag
      .map((i) => `• ${i.qty}× ${i.title}${i.size ? ` (${i.size})` : ""} — ${formatMoney(i.price * i.qty)}`)
      .join("\n");
    const subject = encodeURIComponent("CityBoy Worldwide — Order Inquiry");
    const body = encodeURIComponent(
      `Hi CityBoy Worldwide,\n\nI'd like to inquire about ordering:\n${lines}\n\nEstimated Subtotal: ${formatMoney(subtotal)}\n\nThanks!`
    );
    bagCheckoutStatus.classList.remove("is-error");
    bagCheckoutStatus.innerHTML = `Preview mode — connect Printify/Stripe checkout links, or <a href="mailto:${escapeHtml(config.email || "hello@cityboyworldwide.com")}?subject=${subject}&body=${body}" style="text-decoration:underline;color:#f4f2ed">email this order summary</a>.`;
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

  document.getElementById("commission-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    handleFormSubmit(
      e.currentTarget,
      document.getElementById("commission-status"),
      "Request saved! We'll follow up with a custom quote."
    );
  });

  document.getElementById("newsletter-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    handleFormSubmit(
      e.currentTarget,
      document.getElementById("newsletter-status"),
      "You're on the CityBoy Worldwide drop list."
    );
  });

  // Init
  hydrateLinks();
  renderProducts();
  renderBag();
})();
