/* ==========================================================================
   VARNIKA — Luxury Kanchipuram Silk Saree Atelier
   Interactive Storefront Logic (Vanilla ES6+ JavaScript)
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     1. PRODUCT CATALOG DATA (INR Pricing & Authentic Kanchipuram Specs)
     ------------------------------------------------------------------------ */
  const PRODUCTS = [
    {
      id: "var-01",
      name: "Rajamahal Crimson Korvai Saree",
      category: "Bridal Collection",
      price: 98500,
      image: "assets/images/col-bridal.jpg",
      fabric: "3-Ply Pure Mulberry Silk",
      weave: "Handwoven Three-Shuttle Korvai",
      badge: "Bridal Heirloom",
      description:
        "Deep vermilion-crimson body anchored by a grand antique gold temple border and rich pallu woven over twenty-one days by master artisans in Kanchipuram.",
      bestSeller: true,
    },
    {
      id: "var-02",
      name: "Aranya Emerald Zari Brocade",
      category: "Kanchipuram Classics",
      price: 64500,
      image: "assets/images/prod-emerald-zari.jpg",
      fabric: "Pure Kanchipuram Mulberry Silk",
      weave: "Korvai Zari Brocade",
      badge: "New Arrival",
      description:
        "Forest emerald silk illuminated with burnished gold zari floral vines and traditional rudraksha selvedge.",
      bestSeller: true,
    },
    {
      id: "var-03",
      name: "Madhura Wine Peacock Silk",
      category: "Bridal Collection",
      price: 82000,
      image: "assets/images/prod-peacock-wine.jpg",
      fabric: "Pure Mulberry Silk & Tested Zari",
      weave: "Mayil-Chakram Jacquard",
      badge: "Limited Loom",
      description:
        "Intoxicating burgundy-wine silk featuring hand-loomed gold zari peacocks and paisleys framed by a contrasting antique gold border.",
      bestSeller: true,
    },
    {
      id: "var-04",
      name: "Swarna Chandrika Tissue Drape",
      category: "Festive Elegance",
      price: 54000,
      image: "assets/images/col-festive.jpg",
      fabric: "Silk-Zari Tissue Blend",
      weave: "Kanchipuram Tissue Handloom",
      badge: "Festive Edit",
      description:
        "Luminous champagne-gold tissue silk that catches warm candlelight with every movement, finished with delicate floral zari.",
      bestSeller: true,
    },
    {
      id: "var-05",
      name: "Kaveri Ivory Temple Border",
      category: "Everyday Heritage",
      price: 38500,
      image: "assets/images/prod-ivory-temple.jpg",
      fabric: "Soft Mulberry Silk",
      weave: "Fine Kattam Checks",
      badge: "Quiet Luxury",
      description:
        "Warm ivory silk checkered with whisper-thin gold zari lines and a classic temple-spire border for serene daytime ceremonies.",
      bestSeller: false,
    },
    {
      id: "var-06",
      name: "Tamra Bronze Lotus Zari",
      category: "Festive Elegance",
      price: 58900,
      image: "assets/images/prod-bronze-lotus.jpg",
      fabric: "Pure Kanchipuram Silk",
      weave: "Lotus Petni Pallu",
      badge: "New Arrival",
      description:
        "Burnished antique bronze-copper silk accented with sacred lotus motifs in pure silver-gold zari.",
      bestSeller: false,
    },
    {
      id: "var-07",
      name: "Vana Marakatham Classic",
      category: "Kanchipuram Classics",
      price: 61500,
      image: "assets/images/col-kanchipuram.jpg",
      fabric: "Pure Mulberry Silk",
      weave: "Traditional Temple Korvai",
      badge: "Signature",
      description:
        "Royal emerald-green Kanchipuram classic with a wide burnished gold border and heirloom-grade silk weight.",
      bestSeller: false,
    },
    {
      id: "var-08",
      name: "Nila Soft Silk Butti Drape",
      category: "Everyday Heritage",
      price: 34500,
      image: "assets/images/col-everyday.jpg",
      fabric: "Lightweight Soft Silk",
      weave: "Handwoven Coin Butti",
      badge: "Atelier Favorite",
      description:
        "Feather-light ivory and muted gold Kanchipuram soft silk designed for effortless all-day elegance.",
      bestSeller: false,
    },
  ];

  /* ------------------------------------------------------------------------
     2. STATE MANAGEMENT (Persisted in localStorage)
     ------------------------------------------------------------------------ */
  const STORAGE_KEYS = {
    BAG: "varnika_bag_v1",
    WISHLIST: "varnika_wishlist_v1",
  };

  let state = {
    activeCategory: "All",
    wishlist: loadStorage(STORAGE_KEYS.WISHLIST, []),
    bag: loadStorage(STORAGE_KEYS.BAG, []),
    quickViewId: null,
  };

  function loadStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }

  function formatINR(amount) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  }

  function getProductById(id) {
    return PRODUCTS.find((p) => p.id === id);
  }

  /* ------------------------------------------------------------------------
     3. DOM REFERENCES
     ------------------------------------------------------------------------ */
  const headerEl = document.getElementById("mainHeader");
  const curtainEl = document.getElementById("curtainIntro");
  const newArrivalsGrid = document.getElementById("newArrivalsGrid");
  const bestSellersMosaic = document.getElementById("bestSellersMosaic");
  const filterTabs = document.querySelectorAll(".filter-tab");

  const wishlistBadge = document.getElementById("wishlistCountBadge");
  const bagBadge = document.getElementById("bagCountBadge");
  const bagItemsContainer = document.getElementById("bagItemsContainer");
  const bagSubtotalEl = document.getElementById("bagSubtotal");
  const bagSummaryFooter = document.getElementById("bagSummaryFooter");
  const wishlistItemsContainer = document.getElementById("wishlistItemsContainer");

  const toastEl = document.getElementById("varnikaToast");
  const toastMsgEl = document.getElementById("varnikaToastMsg");
  const toastInstance = toastEl ? new bootstrap.Toast(toastEl, { delay: 2600 }) : null;

  const quickViewModalEl = document.getElementById("quickViewModal");
  const quickViewModal = quickViewModalEl ? new bootstrap.Modal(quickViewModalEl) : null;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let revealObserver = null;

  /* ------------------------------------------------------------------------
     4. CURTAIN INTRO & HEADER SCROLL BEHAVIOR
     ------------------------------------------------------------------------ */
  function initCurtainReveal() {
    if (prefersReducedMotion || !curtainEl) {
      document.body.classList.add("hero-ready");
      return;
    }

    requestAnimationFrame(() => {
      setTimeout(() => {
        curtainEl.classList.add("is-open");
        document.body.classList.add("hero-ready");
        setTimeout(() => {
          curtainEl.classList.add("is-done");
        }, 1350);
      }, 420);
    });
  }

  function initHeaderScroll() {
    if (!headerEl) return;
    const onScroll = () => {
      if (window.scrollY > 40) {
        headerEl.classList.add("scrolled");
      } else {
        headerEl.classList.remove("scrolled");
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ------------------------------------------------------------------------
     5. RENDERING: NEW ARRIVALS & BEST SELLERS MOSAIC
     ------------------------------------------------------------------------ */
  function renderNewArrivals() {
    if (!newArrivalsGrid) return;

    const filtered =
      state.activeCategory === "All"
        ? PRODUCTS
        : PRODUCTS.filter((p) => p.category === state.activeCategory);

    newArrivalsGrid.innerHTML = filtered
      .map((product, idx) => {
        const isWished = state.wishlist.includes(product.id);
        const delayMs = (idx % 4) * 90;
        return `
          <div class="col-12 col-sm-6 col-lg-3 reveal-on-scroll" style="--reveal-delay: ${delayMs}ms;">
            <article class="product-card">
              <div class="product-img-box img-reveal-mask">
                <img src="${product.image}" alt="${product.name}" loading="lazy" />
                <span class="product-tag-badge">${product.badge}</span>
                <button
                  type="button"
                  class="product-wishlist-btn js-wishlist-toggle ${isWished ? "is-active" : ""}"
                  data-product-id="${product.id}"
                  aria-label="Toggle wishlist for ${product.name}"
                  aria-pressed="${isWished}"
                >
                  <i class="bi ${isWished ? "bi-heart-fill" : "bi-heart"}"></i>
                </button>
              </div>
              <div class="product-body">
                <div>
                  <span class="product-category-label">${product.category}</span>
                  <h3 class="product-title">${product.name}</h3>
                  <p class="product-weave">${product.weave}</p>
                </div>
                <div>
                  <div class="product-price">${formatINR(product.price)}</div>
                  <div class="product-actions">
                    <button type="button" class="btn btn-varnika-outline btn-card-action js-quick-view" data-product-id="${product.id}">
                      Quick View
                    </button>
                    <button type="button" class="btn btn-varnika-gold btn-card-action js-add-to-bag" data-product-id="${product.id}">
                      Add to Bag
                    </button>
                  </div>
                </div>
              </div>
            </article>
          </div>
        `;
      })
      .join("");

    observeReveals(newArrivalsGrid);
  }

  function renderBestSellers() {
    if (!bestSellersMosaic) return;
    const best = PRODUCTS.filter((p) => p.bestSeller).slice(0, 4);
    if (best.length < 4) return;

    const cardMarkup = (item, numLabel, sizeClass) => {
      const isWished = state.wishlist.includes(item.id);
      return `
        <article class="bestseller-card ${sizeClass}">
          <img src="${item.image}" alt="${item.name}" class="bestseller-bg" loading="lazy" />
          <div class="bestseller-scrim"></div>
          <span class="bestseller-num">${numLabel}</span>
          <button
            type="button"
            class="product-wishlist-btn js-wishlist-toggle ${isWished ? "is-active" : ""}"
            data-product-id="${item.id}"
            aria-label="Toggle wishlist for ${item.name}"
            aria-pressed="${isWished}"
          >
            <i class="bi ${isWished ? "bi-heart-fill" : "bi-heart"}"></i>
          </button>
          <div class="bestseller-content">
            <span class="collection-kicker">${item.category}</span>
            <h3 class="font-serif fs-3 text-ivory mb-1">${item.name}</h3>
            <p class="small text-gold mb-3">${formatINR(item.price)} &bull; ${item.weave}</p>
            <div class="d-flex gap-2">
              <button type="button" class="btn btn-varnika-gold btn-sm js-add-to-bag" data-product-id="${item.id}">
                ADD TO BAG
              </button>
              <button type="button" class="btn btn-varnika-outline btn-sm js-quick-view" data-product-id="${item.id}">
                QUICK VIEW
              </button>
            </div>
          </div>
        </article>
      `;
    };

    bestSellersMosaic.innerHTML = `
      <div class="col-lg-4 reveal-on-scroll reveal-left" style="--reveal-delay: 0ms;">
        ${cardMarkup(best[0], "01", "bestseller-card-tall")}
      </div>
      <div class="col-lg-4 d-flex flex-column gap-4 reveal-on-scroll" style="--reveal-delay: 120ms;">
        ${cardMarkup(best[1], "02", "bestseller-card-compact")}
        ${cardMarkup(best[2], "03", "bestseller-card-compact")}
      </div>
      <div class="col-lg-4 reveal-on-scroll reveal-right" style="--reveal-delay: 240ms;">
        ${cardMarkup(best[3], "04", "bestseller-card-tall")}
      </div>
    `;

    observeReveals(bestSellersMosaic);
  }

  /* ------------------------------------------------------------------------
     6. WISHLIST & SHOPPING BAG LOGIC
     ------------------------------------------------------------------------ */
  function showToast(message) {
    if (!toastInstance || !toastMsgEl) return;
    toastMsgEl.textContent = message;
    toastInstance.show();
  }

  function popBadge(badgeEl) {
    if (!badgeEl || prefersReducedMotion) return;
    badgeEl.classList.remove("is-popping");
    void badgeEl.offsetWidth;
    badgeEl.classList.add("is-popping");
  }

  function updateBadges(animateType = null) {
    const wishCount = state.wishlist.length;
    const bagCount = state.bag.reduce((sum, item) => sum + item.qty, 0);

    if (wishlistBadge) {
      wishlistBadge.textContent = wishCount;
      wishlistBadge.classList.toggle("d-none", wishCount === 0);
      if (animateType === "wishlist" && wishCount > 0) popBadge(wishlistBadge);
    }

    if (bagBadge) {
      bagBadge.textContent = bagCount;
      bagBadge.classList.toggle("d-none", bagCount === 0);
      if (animateType === "bag" && bagCount > 0) popBadge(bagBadge);
    }
  }

  function toggleWishlist(productId) {
    const product = getProductById(productId);
    if (!product) return;

    const idx = state.wishlist.indexOf(productId);
    if (idx === -1) {
      state.wishlist.push(productId);
      showToast(`Saved "${product.name}" to your Wishlist.`);
    } else {
      state.wishlist.splice(idx, 1);
      showToast(`Removed "${product.name}" from Wishlist.`);
    }

    saveStorage(STORAGE_KEYS.WISHLIST, state.wishlist);
    updateBadges("wishlist");
    renderNewArrivals();
    renderBestSellers();
    renderWishlistDrawer();
    syncQuickViewWishlistBtn();
  }

  function addToBag(productId) {
    const product = getProductById(productId);
    if (!product) return;

    const existing = state.bag.find((item) => item.id === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      state.bag.push({ id: productId, qty: 1 });
    }

    saveStorage(STORAGE_KEYS.BAG, state.bag);
    updateBadges("bag");
    renderBagDrawer();
    showToast(`Added "${product.name}" to your Shopping Bag.`);
  }

  function updateBagQty(productId, delta) {
    const item = state.bag.find((entry) => entry.id === productId);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
      state.bag = state.bag.filter((entry) => entry.id !== productId);
    }

    saveStorage(STORAGE_KEYS.BAG, state.bag);
    updateBadges("bag");
    renderBagDrawer();
  }

  function renderBagDrawer() {
    if (!bagItemsContainer || !bagSubtotalEl || !bagSummaryFooter) return;

    if (state.bag.length === 0) {
      bagItemsContainer.innerHTML = `
        <div class="text-center py-5">
          <i class="bi bi-bag fs-1 text-gold d-block mb-3"></i>
          <p class="font-serif fs-4 text-ivory mb-1">Your Shopping Bag is Empty</p>
          <p class="small text-muted-ivory">Explore our handwoven Kanchipuram weaves to begin your collection.</p>
        </div>
      `;
      bagSubtotalEl.textContent = formatINR(0);
      bagSummaryFooter.classList.add("d-none");
      return;
    }

    bagSummaryFooter.classList.remove("d-none");
    let subtotal = 0;

    bagItemsContainer.innerHTML = state.bag
      .map((entry) => {
        const product = getProductById(entry.id);
        if (!product) return "";
        subtotal += product.price * entry.qty;
        return `
          <div class="drawer-item">
            <img src="${product.image}" alt="${product.name}" class="drawer-item-img" />
            <div class="flex-grow-1">
              <span class="collection-kicker mb-0">${product.category}</span>
              <h4 class="font-serif fs-6 text-ivory mb-1">${product.name}</h4>
              <p class="small text-gold mb-2">${formatINR(product.price)}</p>
              <div class="d-flex align-items-center justify-content-between">
                <div class="d-flex align-items-center gap-2">
                  <button type="button" class="qty-btn js-bag-qty" data-product-id="${product.id}" data-delta="-1" aria-label="Decrease quantity">-</button>
                  <span class="small text-ivory px-1">${entry.qty}</span>
                  <button type="button" class="qty-btn js-bag-qty" data-product-id="${product.id}" data-delta="1" aria-label="Increase quantity">+</button>
                </div>
                <button type="button" class="btn-link-gold js-bag-qty" data-product-id="${product.id}" data-delta="-${entry.qty}">Remove</button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    bagSubtotalEl.textContent = formatINR(subtotal);
  }

  function renderWishlistDrawer() {
    if (!wishlistItemsContainer) return;

    if (state.wishlist.length === 0) {
      wishlistItemsContainer.innerHTML = `
        <div class="text-center py-5">
          <i class="bi bi-heart fs-1 text-gold d-block mb-3"></i>
          <p class="font-serif fs-4 text-ivory mb-1">No Saved Drapes Yet</p>
          <p class="small text-muted-ivory">Tap the heart on any Kanchipuram saree to save it here.</p>
        </div>
      `;
      return;
    }

    wishlistItemsContainer.innerHTML = state.wishlist
      .map((id) => {
        const product = getProductById(id);
        if (!product) return "";
        return `
          <div class="drawer-item">
            <img src="${product.image}" alt="${product.name}" class="drawer-item-img" />
            <div class="flex-grow-1">
              <span class="collection-kicker mb-0">${product.category}</span>
              <h4 class="font-serif fs-6 text-ivory mb-1">${product.name}</h4>
              <p class="small text-gold mb-2">${formatINR(product.price)}</p>
              <div class="d-flex align-items-center gap-3">
                <button type="button" class="btn btn-varnika-gold btn-sm py-1 px-2 js-move-to-bag" data-product-id="${product.id}">
                  Move to Bag
                </button>
                <button type="button" class="btn-link-gold js-wishlist-toggle" data-product-id="${product.id}">
                  Remove
                </button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    observeReveals(newArrivalsGrid);
  }

  /* ------------------------------------------------------------------------
     7. QUICK VIEW MODAL
     ------------------------------------------------------------------------ */
  function openQuickView(productId) {
    const product = getProductById(productId);
    if (!product || !quickViewModal) return;

    state.quickViewId = productId;
    document.getElementById("qvImage").src = product.image;
    document.getElementById("qvImage").alt = product.name;
    document.getElementById("qvCategory").textContent = product.category;
    document.getElementById("qvTitle").textContent = product.name;
    document.getElementById("qvPrice").textContent = formatINR(product.price);
    document.getElementById("qvDesc").textContent = product.description;
    document.getElementById("qvFabric").textContent = product.fabric;
    document.getElementById("qvWeave").textContent = product.weave;

    syncQuickViewWishlistBtn();
    quickViewModal.show();
  }

  function syncQuickViewWishlistBtn() {
    const btn = document.getElementById("qvWishlistBtn");
    if (!btn || !state.quickViewId) return;
    const isWished = state.wishlist.includes(state.quickViewId);
    btn.innerHTML = `<i class="bi ${isWished ? "bi-heart-fill text-gold" : "bi-heart"}"></i>`;
  }

  /* ------------------------------------------------------------------------
     8. CATEGORY FILTERING & SEARCH
     ------------------------------------------------------------------------ */
  function setCategoryFilter(category, shouldScroll = false) {
    state.activeCategory = category;

    filterTabs.forEach((tab) => {
      const isMatch = tab.dataset.category === category;
      tab.classList.toggle("active", isMatch);
      tab.setAttribute("aria-selected", String(isMatch));
    });

    renderNewArrivals();

    if (shouldScroll) {
      const target = document.getElementById("new-arrivals");
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }

  function initSearch() {
    const searchInput = document.getElementById("searchInput");
    const searchResults = document.getElementById("searchResults");
    if (!searchInput || !searchResults) return;

    const renderResults = (query) => {
      const q = query.trim().toLowerCase();
      const matches = q
        ? PRODUCTS.filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              p.category.toLowerCase().includes(q) ||
              p.weave.toLowerCase().includes(q) ||
              p.description.toLowerCase().includes(q)
          )
        : PRODUCTS.slice(0, 4);

      if (matches.length === 0) {
        searchResults.innerHTML = `<div class="col-12 text-center py-4 text-muted-ivory">No sarees matched "${query}". Try "Bridal", "Emerald", or "Zari".</div>`;
        return;
      }

      searchResults.innerHTML = matches
        .map(
          (p) => `
          <div class="col-md-6">
            <div class="d-flex gap-3 p-2 border border-gold-subtle align-items-center">
              <img src="${p.image}" alt="${p.name}" style="width:64px;height:84px;object-fit:cover;" />
              <div class="flex-grow-1">
                <span class="collection-kicker mb-0">${p.category}</span>
                <h5 class="font-serif fs-6 text-ivory mb-1">${p.name}</h5>
                <span class="small text-gold d-block mb-1">${formatINR(p.price)}</span>
                <button type="button" class="btn-link-gold js-search-qv" data-product-id="${p.id}">View Details &rarr;</button>
              </div>
            </div>
          </div>
        `
        )
        .join("");
    };

    searchInput.addEventListener("input", (e) => renderResults(e.target.value));
    renderResults("");
  }

  /* ------------------------------------------------------------------------
     9. FORM VALIDATION (Newsletter & Account Demo)
     ------------------------------------------------------------------------ */
  function initForms() {
    const newsletterForm = document.getElementById("newsletterForm");
    const newsletterEmail = document.getElementById("newsletterEmail");
    const newsletterConsent = document.getElementById("newsletterConsent");
    const newsletterFeedback = document.getElementById("newsletterFeedback");

    if (newsletterForm && newsletterEmail && newsletterFeedback) {
      newsletterForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = newsletterEmail.value.trim();
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

        newsletterFeedback.classList.remove("is-error", "is-success");

        if (!email) {
          newsletterFeedback.textContent = "Please enter your email address.";
          newsletterFeedback.classList.add("is-error");
          newsletterEmail.focus();
          return;
        }

        if (!emailPattern.test(email)) {
          newsletterFeedback.textContent = "Please enter a valid email address (e.g., name@domain.com).";
          newsletterFeedback.classList.add("is-error");
          newsletterEmail.focus();
          return;
        }

        if (newsletterConsent && !newsletterConsent.checked) {
          newsletterFeedback.textContent = "Please confirm consent to receive VARNIKA atelier updates.";
          newsletterFeedback.classList.add("is-error");
          return;
        }

        newsletterFeedback.textContent = "Welcome to the VARNIKA Atelier. Your invitation is confirmed.";
        newsletterFeedback.classList.add("is-success");
        newsletterForm.reset();
        if (newsletterConsent) newsletterConsent.checked = true;
      });
    }

    const accountForm = document.getElementById("accountDemoForm");
    const accountFeedback = document.getElementById("accountFeedback");
    if (accountForm && accountFeedback) {
      accountForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("accountEmail").value.trim();
        const pass = document.getElementById("accountPass").value.trim();
        accountFeedback.classList.remove("is-error", "is-success");

        if (!email || !pass) {
          accountFeedback.textContent = "Please enter both your email address and passcode.";
          accountFeedback.classList.add("is-error");
          return;
        }

        accountFeedback.textContent = `Welcome back to the Atelier, ${email}.`;
        accountFeedback.classList.add("is-success");
        accountForm.reset();
      });
    }
  }

  /* ------------------------------------------------------------------------
     10. SCROLL REVEAL, PARALLAX & EVENT DELEGATION
     ------------------------------------------------------------------------ */
  function observeReveals(root = document) {
    const targets = root.querySelectorAll(".reveal-on-scroll:not(.is-visible)");
    if (targets.length === 0) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
      );
    }

    targets.forEach((el) => revealObserver.observe(el));
  }

  function initScrollReveal() {
    observeReveals(document);
  }

  function initParallax() {
    if (prefersReducedMotion) return;

    const heroSection = document.getElementById("hero");
    const heroImg = document.querySelector(".hero-bg-img");
    const parallaxTargets = document.querySelectorAll("[data-parallax]");
    let ticking = false;

    const updateParallax = () => {
      const scrollY = window.scrollY;

      if (heroSection && heroImg && scrollY <= heroSection.offsetHeight + 120) {
        const offset = Math.round(scrollY * 0.16);
        heroImg.style.setProperty("--hero-parallax-y", `${offset}px`);
      }

      const vh = window.innerHeight;
      parallaxTargets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        const speed = parseFloat(el.dataset.parallax) || 0.05;
        const centerOffset = rect.top + rect.height / 2 - vh / 2;
        const y = Math.max(-18, Math.min(18, centerOffset * speed));
        el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(1.04)`;
      });

      ticking = false;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          requestAnimationFrame(updateParallax);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  function bindEvents() {
    // Filter Tabs
    filterTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        setCategoryFilter(tab.dataset.category, false);
      });
    });

    // Global Click Delegation
    document.addEventListener("click", (e) => {
      const wishBtn = e.target.closest(".js-wishlist-toggle");
      if (wishBtn) {
        toggleWishlist(wishBtn.dataset.productId);
        return;
      }

      const bagBtn = e.target.closest(".js-add-to-bag");
      if (bagBtn) {
        addToBag(bagBtn.dataset.productId);
        if (!bagBtn.dataset.originalHtml) {
          bagBtn.dataset.originalHtml = bagBtn.innerHTML;
        }
        bagBtn.classList.add("is-added");
        bagBtn.innerHTML = 'ADDED <i class="bi bi-check2 ms-1"></i>';
        clearTimeout(bagBtn._addedTimer);
        bagBtn._addedTimer = setTimeout(() => {
          bagBtn.classList.remove("is-added");
          bagBtn.innerHTML = bagBtn.dataset.originalHtml;
        }, 950);
        return;
      }

      const qvBtn = e.target.closest(".js-quick-view");
      if (qvBtn) {
        openQuickView(qvBtn.dataset.productId);
        return;
      }

      const searchQvBtn = e.target.closest(".js-search-qv");
      if (searchQvBtn) {
        const searchModalEl = document.getElementById("searchModal");
        const modal = searchModalEl ? bootstrap.Modal.getInstance(searchModalEl) : null;
        if (modal) modal.hide();
        openQuickView(searchQvBtn.dataset.productId);
        return;
      }

      const qtyBtn = e.target.closest(".js-bag-qty");
      if (qtyBtn) {
        updateBagQty(qtyBtn.dataset.productId, Number(qtyBtn.dataset.delta));
        return;
      }

      const moveBtn = e.target.closest(".js-move-to-bag");
      if (moveBtn) {
        const pid = moveBtn.dataset.productId;
        addToBag(pid);
        if (state.wishlist.includes(pid)) {
          toggleWishlist(pid);
        }
        return;
      }

      const collectionFilterBtn = e.target.closest(".js-collection-filter");
      if (collectionFilterBtn) {
        setCategoryFilter(collectionFilterBtn.dataset.category, true);
      }
    });

    // Quick View Modal Buttons
    const qvAddBtn = document.getElementById("qvAddToBagBtn");
    if (qvAddBtn) {
      qvAddBtn.addEventListener("click", () => {
        if (state.quickViewId) {
          addToBag(state.quickViewId);
          if (quickViewModal) quickViewModal.hide();
        }
      });
    }

    const qvWishBtn = document.getElementById("qvWishlistBtn");
    if (qvWishBtn) {
      qvWishBtn.addEventListener("click", () => {
        if (state.quickViewId) {
          toggleWishlist(state.quickViewId);
        }
      });
    }

    // Checkout Demo Button
    const checkoutBtn = document.getElementById("checkoutDemoBtn");
    if (checkoutBtn) {
      checkoutBtn.addEventListener("click", () => {
        if (state.bag.length === 0) return;
        state.bag = [];
        saveStorage(STORAGE_KEYS.BAG, state.bag);
        updateBadges();
        renderBagDrawer();
        const bagDrawerEl = document.getElementById("bagDrawer");
        const offcanvas = bagDrawerEl ? bootstrap.Offcanvas.getInstance(bagDrawerEl) : null;
        if (offcanvas) offcanvas.hide();
        showToast("Thank you! Your VARNIKA Atelier order inquiry has been received.");
      });
    }
  }

  /* ------------------------------------------------------------------------
     INITIALIZE APPLICATION
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initCurtainReveal();
    initHeaderScroll();
    renderNewArrivals();
    renderBestSellers();
    updateBadges();
    renderBagDrawer();
    renderWishlistDrawer();
    initSearch();
    initForms();
    initScrollReveal();
    initParallax();
    bindEvents();
  });
})();
