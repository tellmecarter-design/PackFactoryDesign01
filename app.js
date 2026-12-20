/* BAGDROP. — Interactive Price Calculator, Tier-Aware Cart, Mobile Menu & RFQ Artwork Upload */
(function () {
  const PRODUCTS = {
    tyvek: {
      id: "tyvek",
      name: "Tyvek® Tote Bag",
      img: "assets/tyvek-tote.jpg",
      marketRef: 1.75,
      tiers: [
        { min: 1000, price: 0.85, label: "1,000+ Bulk", lead: "7–10 days" },
        { min: 500, price: 1.15, label: "500+ Wholesale", lead: "6–9 days" },
        { min: 100, price: 1.65, label: "100+ Small Batch", lead: "5–7 days" },
        { min: 1, price: 2.90, label: "1–99 Sample / Retail", lead: "2–3 days" }
      ]
    },
    pvc: {
      id: "pvc",
      name: "Clear PVC Cosmetic Bag",
      img: "assets/pvc-bag.jpg",
      marketRef: 1.05,
      tiers: [
        { min: 1000, price: 0.48, label: "1,000+ Bulk", lead: "7–10 days" },
        { min: 500, price: 0.68, label: "500+ Wholesale", lead: "6–9 days" },
        { min: 100, price: 0.95, label: "100+ Small Batch", lead: "5–7 days" },
        { min: 1, price: 1.80, label: "1–99 Sample / Retail", lead: "2–3 days" }
      ]
    },
    canvas: {
      id: "canvas",
      name: "Canvas Drawstring Pouch",
      img: "assets/canvas-pouch.jpg",
      marketRef: 0.90,
      tiers: [
        { min: 1000, price: 0.42, label: "1,000+ Bulk", lead: "7–10 days" },
        { min: 500, price: 0.58, label: "500+ Wholesale", lead: "6–9 days" },
        { min: 100, price: 0.85, label: "100+ Small Batch", lead: "5–7 days" },
        { min: 1, price: 1.50, label: "1–99 Sample / Retail", lead: "2–3 days" }
      ]
    }
  };

  const SIZE_EXTRA = { standard: 0, large: 0.18, custom: 0.25 };
  const SIZE_LABEL = { standard: "Standard", large: "Large", custom: "Custom Size" };
  const PRINT_EXTRA = { blank: 0, "1color": 0.10, fullcolor: 0.28 };
  const PRINT_LABEL = { blank: "Blank", "1color": "1-Color Print", fullcolor: "Full-Color Print" };

  const CART_KEY = "bagdrop_cart_v1";

  function loadCart() {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      if (!Array.isArray(saved)) return [];
      return saved.filter((i) => i && PRODUCTS[i.productId] && Number(i.qty) > 0);
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(state.cart));
    } catch {
      // ignore storage quota errors
    }
  }

  const state = {
    product: "tyvek",
    size: "standard",
    print: "1color",
    qty: 1000,
    cart: loadCart(),
    artworkFile: null
  };

  // DOM helpers
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const money = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function getTier(productKey, qty) {
    const tiers = PRODUCTS[productKey].tiers;
    return tiers.find((t) => qty >= t.min) || tiers[tiers.length - 1];
  }

  function calcUnitPrice(productKey, size, print, qty) {
    const tier = getTier(productKey, qty);
    return {
      tier,
      unit: +(tier.price + SIZE_EXTRA[size] + PRINT_EXTRA[print]).toFixed(2)
    };
  }

  function calcQuote() {
    const p = PRODUCTS[state.product];
    const { tier, unit } = calcUnitPrice(state.product, state.size, state.print, state.qty);
    const total = +(unit * state.qty).toFixed(2);
    const marketUnit = p.marketRef + SIZE_EXTRA[state.size] + PRINT_EXTRA[state.print];
    const savings = Math.max(0, (marketUnit - unit) * state.qty);
    const savePct = marketUnit > 0 ? Math.max(0, Math.round((1 - unit / marketUnit) * 100)) : 0;
    return { p, tier, unit, total, savings, savePct };
  }

  function isZh() {
    return document.documentElement.lang === "zh-CN";
  }

  function localizeProductName(id) {
    if (!isZh()) return PRODUCTS[id].name;
    return id === "tyvek" ? "Tyvek® 杜邦纸手提袋" : id === "pvc" ? "透明 PVC 化妆包" : "帆布束口袋";
  }

  function localizeSize(size) {
    if (!isZh()) return SIZE_LABEL[size];
    return size === "standard" ? "标准尺寸" : size === "large" ? "大号" : "定制尺寸";
  }

  function localizePrint(print) {
    if (!isZh()) return PRINT_LABEL[print];
    return print === "blank" ? "素包不印" : print === "1color" ? "单色丝印" : "全彩印刷";
  }

  function localizeLead(lead) {
    return isZh() ? lead.replace("days", "天") : lead;
  }

  function localizeTier(label) {
    if (!isZh()) return label;
    return label
      .replace("Bulk", "大货批发")
      .replace("Wholesale", "批发档")
      .replace("Small Batch", "小批定制")
      .replace("Sample / Retail", "拿样/零售");
  }

  function renderCalculator() {
    const q = calcQuote();
    $("#res-unit").textContent = money(q.unit);
    $("#res-product").textContent = localizeProductName(q.p.id);
    $("#res-spec").textContent = `${localizeSize(state.size)} · ${localizePrint(state.print)}`;
    $("#res-qty").textContent = isZh() ? `${state.qty.toLocaleString("en-US")} 个` : `${state.qty.toLocaleString("en-US")} pcs`;
    $("#res-lead").textContent = localizeLead(q.tier.lead);
    $("#res-savings").textContent = q.savings > 0 ? (isZh() ? `省 ${money(q.savings)}` : `Save ${money(q.savings)}`) : "$0.00";
    $("#res-total").textContent = money(q.total);
    $("#tier-badge").textContent = isZh() ? `档位：${localizeTier(q.tier.label)}` : `Tier: ${q.tier.label}`;
    $("#calc-save-pct").textContent = q.savePct > 0 ? (isZh() ? `省 ${q.savePct}%` : `SAVE ${q.savePct}%`) : (isZh() ? "样品价" : "SAMPLE RATE");

    $$("[data-preset]").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.preset) === state.qty);
    });
  }

  function bindOptionGroup(containerSel, key) {
    $$(containerSel + " .opt-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state[key] = btn.dataset.val;
        $$(containerSel + " .opt-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderCalculator();
      });
    });
  }

  bindOptionGroup("#calc-product", "product");
  bindOptionGroup("#calc-size", "size");
  bindOptionGroup("#calc-print", "print");

  const qtySlider = $("#qty-slider");
  const qtyInput = $("#qty-input");

  function setQty(val) {
    const n = Math.max(1, Math.min(50000, parseInt(val, 10) || 1));
    state.qty = n;
    qtyInput.value = n;
    qtySlider.value = Math.min(5000, n);
    renderCalculator();
  }

  qtySlider.addEventListener("input", (e) => setQty(e.target.value));
  qtyInput.addEventListener("input", (e) => setQty(e.target.value));
  $$("[data-preset]").forEach((btn) => btn.addEventListener("click", () => setQty(btn.dataset.preset)));

  // Hero quick tier buttons jump smoothly into calculator
  $$("[data-quick-qty]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const prod = btn.dataset.quickProduct;
      const qty = Number(btn.dataset.quickQty);
      state.product = prod;
      $$("#calc-product .opt-btn").forEach((b) => b.classList.toggle("active", b.dataset.val === prod));
      setQty(qty);
      document.getElementById("calculator").scrollIntoView({ behavior: "smooth" });
      showToast(`Loaded ${qty.toLocaleString()} pcs into calculator`);
    });
  });

  // Toast
  let toastTimer;
  function showToast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  // Cart logic — dynamically recalculates tiered unit price on every quantity change
  function addToCart(entry) {
    const key = `${entry.productId}-${entry.size}-${entry.print}`;
    const existing = state.cart.find((c) => c.key === key);
    if (existing) {
      existing.qty += entry.qty;
    } else {
      state.cart.push({
        key,
        productId: entry.productId,
        size: entry.size,
        print: entry.print,
        qty: entry.qty
      });
    }
    renderCart();
    showToast(`Added ${PRODUCTS[entry.productId].name} to cart`);
  }

  function renderCart() {
    saveCart();
    // Badge displays SKU line-item count (never a silly "99+" on wholesale orders)
    $("#cart-count").textContent = state.cart.length;

    const listEl = $("#cart-items");
    if (state.cart.length === 0) {
      listEl.innerHTML = `<div style="text-align:center; padding:36px 12px; font-weight:700; color:var(--ink-soft);">
        <div style="font-size:2rem; margin-bottom:8px;">🛍️</div>
        ${isZh() ? "购物袋还是空的。<br/>先加购一个样品，或去算价器配置大货吧！" : "Your cart is empty.<br/>Add a sample bag or calculate a bulk order."}
      </div>`;
      $("#cart-subtotal").textContent = "$0.00";
      return;
    }

    let subtotal = 0;
    listEl.innerHTML = state.cart.map((item, idx) => {
      const p = PRODUCTS[item.productId];
      const { tier, unit } = calcUnitPrice(item.productId, item.size, item.print, item.qty);
      const lineTotal = +(unit * item.qty).toFixed(2);
      subtotal += lineTotal;
      return `
        <div class="cart-item">
          <img src="${p.img}" alt="${localizeProductName(item.productId)}" />
          <div style="min-width:0;">
            <div style="font-weight:800; font-size:0.86rem; line-height:1.25;">${localizeProductName(item.productId)}</div>
            <div style="font-size:0.74rem; color:var(--ink-soft); font-weight:600;">${localizeSize(item.size)} · ${localizePrint(item.print)}</div>
            <div class="cart-tier-note">${money(unit)}/${isZh() ? "个" : "pc"} (${localizeTier(tier.label)})</div>
            <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; margin-top:8px; flex-wrap:wrap;">
              <div style="display:flex; align-items:center; gap:4px;">
                <button class="opt-btn" style="padding:2px 8px;" data-dec="${idx}" aria-label="Decrease quantity">-</button>
                <span style="font-weight:800; font-size:0.82rem; min-width:36px; text-align:center;">${item.qty.toLocaleString("en-US")}</span>
                <button class="opt-btn" style="padding:2px 8px;" data-inc="${idx}" aria-label="Increase quantity">+</button>
              </div>
              <strong style="font-size:0.85rem;">${money(lineTotal)}</strong>
              <button class="icon-close" style="width:24px; height:24px; font-size:0.7rem;" data-del="${idx}" title="Remove">✕</button>
            </div>
          </div>
        </div>
      `;
    }).join("");

    $("#cart-subtotal").textContent = money(subtotal);

    listEl.querySelectorAll("[data-inc]").forEach((b) =>
      b.addEventListener("click", () => {
        const it = state.cart[b.dataset.inc];
        const prevTier = getTier(it.productId, it.qty).label;
        const step = it.qty >= 100 ? 100 : it.qty >= 20 ? 10 : 1;
        it.qty = Math.min(50000, it.qty + step);
        const nextTier = getTier(it.productId, it.qty);
        renderCart();
        if (nextTier.label !== prevTier) {
          const { unit } = calcUnitPrice(it.productId, it.size, it.print, it.qty);
          showToast(`Tier unlocked: ${nextTier.label} (${money(unit)}/pc)`);
        }
      })
    );
    listEl.querySelectorAll("[data-dec]").forEach((b) =>
      b.addEventListener("click", () => {
        const i = Number(b.dataset.dec);
        const it = state.cart[i];
        const prevTier = getTier(it.productId, it.qty).label;
        const step = it.qty > 100 ? 100 : it.qty > 20 ? 10 : 1;
        it.qty -= step;
        if (it.qty <= 0) {
          state.cart.splice(i, 1);
        } else {
          const nextTier = getTier(it.productId, it.qty);
          if (nextTier.label !== prevTier) {
            const { unit } = calcUnitPrice(it.productId, it.size, it.print, it.qty);
            showToast(`Updated tier: ${nextTier.label} (${money(unit)}/pc)`);
          }
        }
        renderCart();
      })
    );
    listEl.querySelectorAll("[data-del]").forEach((b) =>
      b.addEventListener("click", () => {
        state.cart.splice(Number(b.dataset.del), 1);
        renderCart();
      })
    );
  }

  // Add sample buttons on product cards
  $$("[data-add-cart]").forEach((btn) => {
    btn.addEventListener("click", () => {
      addToCart({
        productId: btn.dataset.addCart,
        size: "standard",
        print: "blank",
        qty: 1
      });
      openCart();
    });
  });

  // Add calculator config to cart
  $("#btn-calc-cart").addEventListener("click", () => {
    addToCart({
      productId: state.product,
      size: state.size,
      print: state.print,
      qty: state.qty
    });
    openCart();
  });

  // Overlay, Mobile Menu, Cart & Modal controls
  const overlay = $("#overlay");
  const mobileNav = $("#mobile-nav");
  const menuBtn = $("#btn-open-menu");
  const cartDrawer = $("#cart-drawer");
  const quoteModal = $("#quote-modal");

  function openMenu() {
    closeAll();
    overlay.classList.add("open");
    mobileNav.classList.add("open");
    menuBtn.setAttribute("aria-expanded", "true");
  }

  function openCart() {
    closeAll();
    overlay.classList.add("open");
    cartDrawer.classList.add("open");
  }

  function openModal(tab = "rfq", prefill = {}) {
    closeAll();
    overlay.classList.add("open");
    quoteModal.classList.add("open");
    setModalTab(tab);
    $("#modal-success").style.display = "none";
    if (prefill.product) $("#f-product").value = prefill.product;
    if (prefill.qty) $("#f-qty").value = prefill.qty;
    if (prefill.notes !== undefined) $("#f-notes").value = prefill.notes;
  }

  function closeAll() {
    overlay.classList.remove("open");
    mobileNav.classList.remove("open");
    cartDrawer.classList.remove("open");
    quoteModal.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  }

  function setModalTab(tab) {
    $$(".modal-tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === tab));
    if (tab === "sample") {
      $("#modal-submit-btn").textContent = "Request Sample Dispatch →";
      $("#f-product").value = "3-Bag Sample Kit ($9.90)";
      $("#f-qty").value = 1;
    } else {
      $("#modal-submit-btn").textContent = "Send RFQ & Get 2-Hour Quote →";
    }
  }

  menuBtn.addEventListener("click", openMenu);
  $("#btn-close-menu").addEventListener("click", closeAll);
  $$("[data-close-menu]").forEach((a) => a.addEventListener("click", closeAll));

  $("#btn-open-cart").addEventListener("click", openCart);
  $("#btn-close-cart").addEventListener("click", closeAll);
  $("#btn-close-modal").addEventListener("click", closeAll);
  overlay.addEventListener("click", closeAll);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAll();
  });

  $$(".modal-tab").forEach((t) => t.addEventListener("click", () => setModalTab(t.dataset.tab)));

  $$("[data-open-modal]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openModal(btn.dataset.openModal);
    });
  });

  $$("[data-quote-product]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openModal("rfq", { product: btn.dataset.quoteProduct, qty: 1000 });
    });
  });

  $("#btn-calc-rfq").addEventListener("click", () => {
    const q = calcQuote();
    const mappedProduct = state.product === "tyvek" ? "Tyvek Tote Bag" : state.product === "pvc" ? "PVC Cosmetic Bag" : "Canvas Drawstring Pouch";
    openModal("rfq", {
      product: mappedProduct,
      qty: state.qty,
      notes: `Locked calculator estimate: ${SIZE_LABEL[state.size]}, ${PRINT_LABEL[state.print]}, ${state.qty.toLocaleString("en-US")} pcs @ ${money(q.unit)}/pc (Est. total ${money(q.total)}).`
    });
  });

  function mapProductSelect(id) {
    return id === "tyvek" ? "Tyvek Tote Bag" : id === "pvc" ? "PVC Cosmetic Bag" : "Canvas Drawstring Pouch";
  }

  function buildCartSummary() {
    let total = 0;
    const lines = state.cart.map((i) => {
      const p = PRODUCTS[i.productId];
      const { unit } = calcUnitPrice(i.productId, i.size, i.print, i.qty);
      const lineTotal = +(unit * i.qty).toFixed(2);
      total += lineTotal;
      return `${p.name} (${SIZE_LABEL[i.size]}, ${PRINT_LABEL[i.print]}) × ${i.qty} @ ${money(unit)}/pc = ${money(lineTotal)}`;
    });
    const firstProduct = state.cart.length === 1 ? mapProductSelect(state.cart[0].productId) : "";
    return {
      lines: lines.join("; "),
      total: money(total),
      totalQty: state.cart.reduce((s, i) => s + i.qty, 0),
      firstProduct
    };
  }

  $("#btn-cart-to-rfq").addEventListener("click", () => {
    if (!state.cart.length) {
      showToast("Your cart is empty");
      return;
    }
    const summary = buildCartSummary();
    openModal("rfq", {
      product: summary.firstProduct || undefined,
      qty: summary.totalQty,
      notes: `Cart items for bulk RFQ:\n${summary.lines}\nEstimated Total: ${summary.total}`
    });
  });

  $("#btn-checkout").addEventListener("click", () => {
    if (!state.cart.length) {
      showToast("Add an item first to submit an order");
      return;
    }
    const summary = buildCartSummary();
    openModal("rfq", {
      product: summary.firstProduct || undefined,
      qty: summary.totalQty,
      notes: `ORDER / PAYMENT LINK REQUEST:\n${summary.lines}\nEstimated Subtotal: ${summary.total}\nPlease send a Stripe / PayPal payment link and final shipping quote.`
    });
    $("#modal-submit-btn").textContent = "Submit Order & Request Payment Link →";
  });

  // Artwork drag-and-drop & file selection
  const fileInput = $("#f-artwork");
  const uploadZone = $("#upload-zone");
  const filePill = $("#upload-file-pill");
  const fileNameEl = $("#upload-file-name");

  function setSelectedFile(file) {
    if (!file) {
      state.artworkFile = null;
      fileInput.value = "";
      filePill.classList.remove("show");
      fileNameEl.textContent = "";
      return;
    }
    const sizeMB = file.size / (1024 * 1024);
    if (sizeMB > 25) {
      showToast("File exceeds 25 MB limit — please share a download link in notes");
      fileInput.value = "";
      return;
    }
    state.artworkFile = file;
    const sizeText = sizeMB >= 1 ? `${sizeMB.toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`;
    fileNameEl.textContent = `📎 ${file.name} (${sizeText})`;
    filePill.classList.add("show");
  }

  fileInput.addEventListener("change", () => setSelectedFile(fileInput.files[0] || null));
  $("#btn-clear-file").addEventListener("click", () => setSelectedFile(null));

  ["dragenter", "dragover"].forEach((evt) =>
    uploadZone.addEventListener(evt, (e) => {
      e.preventDefault();
      uploadZone.classList.add("dragover");
    })
  );
  ["dragleave", "drop"].forEach((evt) =>
    uploadZone.addEventListener(evt, (e) => {
      e.preventDefault();
      uploadZone.classList.remove("dragover");
    })
  );
  uploadZone.addEventListener("drop", (e) => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) setSelectedFile(file);
  });

  const CFG = window.SITE_CONFIG || {};

  // Inject Google Analytics 4 automatically when configured in config.js
  if (CFG.gaMeasurementId && /^G-[A-Z0-9]+$/i.test(CFG.gaMeasurementId)) {
    const gaScript = document.createElement("script");
    gaScript.async = true;
    gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(CFG.gaMeasurementId)}`;
    document.head.appendChild(gaScript);
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag("js", new Date());
    gtag("config", CFG.gaMeasurementId);
  }

  // Form submit — supports live Formspree / Web3Forms FormData POST (with artwork file) when configured
  $("#quote-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const ref = "BD-" + Math.floor(100000 + Math.random() * 900000);
    const name = $("#f-name").value.trim() || "there";
    const contact = $("#f-email").value.trim();
    const product = $("#f-product").value;
    const qty = $("#f-qty").value;
    const notes = $("#f-notes").value.trim();
    const submitBtn = $("#modal-submit-btn");
    const prevBtnText = submitBtn.textContent;
    const fileNote = state.artworkFile ? ` Attached artwork: <strong>${state.artworkFile.name}</strong>.` : "";
    const ok = $("#modal-success");

    // Save inquiry record to inbox (localStorage preview + cloud KV if Worker API active)
    const inqRecord = {
      reference: ref,
      name,
      contact,
      product,
      quantity: qty,
      notes,
      artworkName: state.artworkFile ? state.artworkFile.name : "",
      status: "待跟进",
      time: new Date().toISOString().slice(0, 16).replace("T", " ")
    };
    try {
      const prev = JSON.parse(localStorage.getItem("bagdrop_inquiries_v1") || "[]");
      prev.unshift(inqRecord);
      localStorage.setItem("bagdrop_inquiries_v1", JSON.stringify(prev.slice(0, 200)));
    } catch {}
    fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(inqRecord)
    }).catch(() => {});

    if (CFG.formEndpoint && /^https?:\/\//i.test(CFG.formEndpoint)) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
      try {
        const fd = new FormData();
        fd.append("_subject", `New BAGDROP Inquiry #${ref}`);
        fd.append("_template", "table");
        fd.append("_captcha", "false");
        fd.append("reference", ref);
        fd.append("name", name);
        fd.append("contact", contact);
        fd.append("product", product);
        fd.append("quantity", qty);
        fd.append("notes", notes);
        if (state.artworkFile) fd.append("artwork", state.artworkFile, state.artworkFile.name);

        const res = await fetch(CFG.formEndpoint, {
          method: "POST",
          body: fd,
          headers: { Accept: "application/json" }
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
        if (data.success === "false" || data.success === false) {
          throw new Error(data.message || "Please check email to activate form.");
        }

        ok.style.background = "var(--yellow)";
        ok.style.display = "block";
        ok.innerHTML = `✅ Request sent, ${name}! Reference <strong>#${ref}</strong>.${fileNote} Our print specialist will reply within 2 business hours with your final quote and proof.`;
        showToast(`Inquiry #${ref} sent successfully`);
        $("#quote-form").reset();
        setSelectedFile(null);
      } catch (err) {
        ok.style.background = "#FEE2E2";
        ok.style.display = "block";
        ok.innerHTML = `⚠️ Could not submit online right now (${err.message}). Please message us directly on <a href="https://wa.me/${CFG.whatsappNumber || "8613800000000"}" target="_blank" rel="noopener" style="color:var(--cobalt); font-weight:800;">WhatsApp</a> or email <a href="mailto:${CFG.email || "hello@bagdrop-print.com"}" style="color:var(--cobalt); font-weight:800;">${CFG.email || "hello@bagdrop-print.com"}</a>.`;
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = prevBtnText;
      }
      return;
    }

    // Fallback when formEndpoint is empty (offline preview before launch)
    ok.style.background = "var(--yellow)";
    ok.style.display = "block";
    ok.innerHTML = `✅ Request received, ${name}! Reference <strong>#${ref}</strong>.${fileNote} Our print specialist will reply within 2 business hours with your final quote and proof.`;
    showToast(`Inquiry #${ref} received`);
  });

  // FAQ accordion
  $$(".faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.parentElement.classList.toggle("open");
    });
  });

  // Reveal floating WhatsApp button gently after scrolling past Hero
  const waFab = $(".fab-whatsapp");
  if (waFab) {
    const toggleFab = () => {
      waFab.classList.toggle("visible", window.scrollY > 420);
    };
    window.addEventListener("scroll", toggleFab, { passive: true });
    toggleFab();
  }

  // Re-render dynamic calculator & cart copy when user switches EN/ZH
  document.addEventListener("bagdrop:langchange", () => {
    renderCalculator();
    renderCart();
  });

  // Apply live price edits saved from /admin CMS preview panel (when present)
  try {
    const rawSite = localStorage.getItem("bagdrop_site_override_v1");
    if (rawSite) {
      const ov = JSON.parse(rawSite);
      if (ov && ov.prices) {
        Object.keys(PRODUCTS).forEach((k) => {
          const op = ov.prices[k];
          if (!op) return;
          PRODUCTS[k].tiers = [
            { min: 1000, price: Number(op.tier1000) || PRODUCTS[k].tiers[0].price, label: "1,000+ Bulk", lead: "7–10 days" },
            { min: 500, price: Number(op.tier500) || PRODUCTS[k].tiers[1].price, label: "500+ Wholesale", lead: "6–9 days" },
            { min: 100, price: Number(op.tier100) || PRODUCTS[k].tiers[2].price, label: "100+ Small Batch", lead: "5–7 days" },
            { min: 1, price: Number(op.tier1) || PRODUCTS[k].tiers[3].price, label: "1–99 Sample / Retail", lead: "2–3 days" }
          ];
        });
      }
    }
  } catch {}

  // Initial render
  renderCalculator();
  renderCart();
})();
