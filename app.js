/* BAGDROP. — Dynamic Storefront Engine
 * - Reads live site config & dynamic products list from /api/site (fallback: data/site.json → built-in defaults)
 * - Dynamic product cards, live price calculator, tier-aware cart (localStorage), and RFQ modal sync
 * - Anti-spam inquiries via Worker POST /api/inquiries (Honeypot + optional Turnstile + Attachment upload)
 */
(function () {
  const CFG = window.SITE_CONFIG || {};
  const CART_KEY = "bagdrop_cart_v1";
  const SITE_OVERRIDE_KEY = "bagdrop_site_override_v1";

  const DEFAULT_PRODUCTS = [
    {
      id: "tyvek",
      name: "Tyvek® Tote Bag",
      nameZh: "Tyvek® 杜邦纸手提袋",
      badge: "★ Flagship · Most Popular",
      badgeZh: "★ 主推爆款 · 最受欢迎",
      specTag: "108g/㎡ DuPont™",
      specTagZh: "108g/㎡ 杜邦纸",
      desc: "Waterproof, featherlight, tactile paper-crinkle feel. Built for retail launches, pop-ups & brand merch.",
      descZh: "防水、轻盈、自带高级褶皱纸感，适合品牌上新、快闪活动与潮流周边。",
      image: "assets/tyvek-tote.jpg",
      detailUrl: "tyvek-tote.html",
      leadBulk: "7–10 days",
      leadSample: "2–3 days",
      marketRef: 1.75,
      enabled: true,
      featured: true,
      prices: { tier1: 2.90, tier100: 1.65, tier500: 1.15, tier1000: 0.85 }
    },
    {
      id: "pvc",
      name: "Clear PVC Cosmetic Bag",
      nameZh: "透明 PVC 化妆包",
      badge: "Clear & Waterproof",
      badgeZh: "高透防水",
      specTag: "0.3–0.5mm PVC",
      specTagZh: "0.3–0.5mm PVC",
      desc: "Heavy-duty crystal-clear PVC with smooth zippers, custom color piping & crisp silkscreen logos.",
      descZh: "加厚高透环保 PVC，顺滑拉链、定制配色包边与高清丝印 Logo。",
      image: "assets/pvc-bag.jpg",
      detailUrl: "pvc-bag.html",
      leadBulk: "7–10 days",
      leadSample: "2–3 days",
      marketRef: 1.05,
      enabled: true,
      featured: false,
      prices: { tier1: 1.80, tier100: 0.95, tier500: 0.68, tier1000: 0.48 }
    },
    {
      id: "canvas",
      name: "Canvas Drawstring Pouch",
      nameZh: "帆布束口袋",
      badge: "Unbleached Cotton",
      badgeZh: "原色纯棉",
      specTag: "6oz–12oz Canvas",
      specTagZh: "6oz–12oz 帆布",
      desc: "Soft woven cotton with durable braided cords. Ideal for skincare, jewelry, apparel & gift sets.",
      descZh: "柔软棉麻肌理搭配耐磨编织抽绳，适合护肤、饰品、服装与礼盒包装。",
      image: "assets/canvas-pouch.jpg",
      detailUrl: "canvas-pouch.html",
      leadBulk: "7–10 days",
      leadSample: "2–3 days",
      marketRef: 0.90,
      enabled: true,
      featured: false,
      prices: { tier1: 1.50, tier100: 0.85, tier500: 0.58, tier1000: 0.42 }
    }
  ];

  const SIZE_EXTRA = { standard: 0, large: 0.18, custom: 0.25 };
  const SIZE_LABEL = { standard: "Standard", large: "Large", custom: "Custom Size" };
  const PRINT_EXTRA = { blank: 0, "1color": 0.10, fullcolor: 0.28 };
  const PRINT_LABEL = { blank: "Blank", "1color": "1-Color Print", fullcolor: "Full-Color Print" };

  let liveSite = null;
  let PRODUCTS = {};
  let productList = [];

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const money = (n) => "$" + Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const isZh = () => document.documentElement.lang === "zh-CN";
  const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  function buildProductsMap(list) {
    const enabled = (Array.isArray(list) ? list : DEFAULT_PRODUCTS).filter((p) => p && p.enabled !== false);
    productList = enabled.length ? enabled : DEFAULT_PRODUCTS;
    PRODUCTS = {};
    for (const p of productList) {
      const pr = p.prices || {};
      PRODUCTS[p.id] = {
        ...p,
        img: p.image || "assets/tyvek-tote.jpg",
        marketRef: Number(p.marketRef) || Number(pr.tier1000 || 1) * 1.9,
        tiers: [
          { min: 1000, price: Number(pr.tier1000) || 0.85, label: "1,000+ Bulk", lead: p.leadBulk || "7–10 days" },
          { min: 500, price: Number(pr.tier500) || 1.15, label: "500+ Wholesale", lead: "6–9 days" },
          { min: 100, price: Number(pr.tier100) || 1.65, label: "100+ Small Batch", lead: "5–7 days" },
          { min: 1, price: Number(pr.tier1) || 2.90, label: "1–99 Sample / Retail", lead: p.leadSample || "2–3 days" }
        ]
      };
    }
  }

  buildProductsMap(DEFAULT_PRODUCTS);

  function loadCart() {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(saved) ? saved.filter((i) => i && Number(i.qty) > 0) : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(state.cart));
    } catch {}
  }

  const state = {
    product: "tyvek",
    size: "standard",
    print: "1color",
    qty: 1000,
    cart: loadCart(),
    artworkFile: null
  };

  function ensureValidSelectedProduct() {
    if (!PRODUCTS[state.product] && productList.length) {
      state.product = productList[0].id;
    }
  }

  function localizeProductName(id) {
    const p = PRODUCTS[id];
    if (!p) return id;
    return isZh() ? (p.nameZh || p.name) : p.name;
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
    return isZh() ? String(lead || "").replace("days", "天") : lead;
  }

  function localizeTier(label) {
    if (!isZh()) return label;
    return String(label || "")
      .replace("Bulk", "大货批发")
      .replace("Wholesale", "批发档")
      .replace("Small Batch", "小批定制")
      .replace("Sample / Retail", "拿样/零售");
  }

  function getTier(productKey, qty) {
    const p = PRODUCTS[productKey] || productList[0];
    return p.tiers.find((t) => qty >= t.min) || p.tiers[p.tiers.length - 1];
  }

  function calcUnitPrice(productKey, size, print, qty) {
    const tier = getTier(productKey, qty);
    return {
      tier,
      unit: +(tier.price + SIZE_EXTRA[size] + PRINT_EXTRA[print]).toFixed(2)
    };
  }

  function calcQuote() {
    ensureValidSelectedProduct();
    const p = PRODUCTS[state.product];
    const { tier, unit } = calcUnitPrice(state.product, state.size, state.print, state.qty);
    const total = +(unit * state.qty).toFixed(2);
    const marketUnit = p.marketRef + SIZE_EXTRA[state.size] + PRINT_EXTRA[state.print];
    const savings = Math.max(0, (marketUnit - unit) * state.qty);
    const savePct = marketUnit > 0 ? Math.max(0, Math.round((1 - unit / marketUnit) * 100)) : 0;
    return { p, tier, unit, total, savings, savePct };
  }

  // Render dynamic product cards on homepage
  function renderProductsGrid() {
    const grid = $("#home-products-grid") || $(".products-grid");
    if (!grid) return;
    const zh = isZh();

    grid.innerHTML = productList.map((p, idx) => {
      const pr = p.prices || {};
      const badge = zh ? (p.badgeZh || p.badge) : (p.badge || "Factory Direct");
      const spec = zh ? (p.specTagZh || p.specTag) : (p.specTag || "");
      const name = zh ? (p.nameZh || p.name) : p.name;
      const desc = zh ? (p.descZh || p.desc) : p.desc;
      const detailLink = p.detailUrl
        ? ` <a href="${esc(p.detailUrl)}" style="color:var(--cobalt); font-weight:700;">${zh ? "查看规格 →" : "View Specs →"}</a>`
        : "";
      const btnCls = p.featured ? "brut-btn-dark" : (idx % 3 === 1 ? "brut-btn-cobalt" : "brut-btn-yellow");
      const sampleLabel = zh ? `加购样品 (${money(pr.tier1)})` : `Add Sample (${money(pr.tier1)})`;
      const quoteLabel = zh ? "大货询价" : "Bulk Quote";

      return `
        <article class="product-card ${p.featured ? "featured" : ""}">
          <div class="product-card-topbar ${p.featured ? "featured-bar" : ""}">
            <span>${esc(badge)}</span>
            <span>${esc(spec)}</span>
          </div>
          <div class="product-card-media">
            ${p.detailUrl
              ? `<a href="${esc(p.detailUrl)}" style="display:flex; width:100%; height:100%; align-items:center; justify-content:center;"><img src="${esc(p.image || "assets/tyvek-tote.jpg")}" alt="${esc(name)}" loading="lazy" /></a>`
              : `<img src="${esc(p.image || "assets/tyvek-tote.jpg")}" alt="${esc(name)}" loading="lazy" />`}
          </div>
          <div class="product-card-body">
            <h3 class="product-name font-display">${p.detailUrl ? `<a href="${esc(p.detailUrl)}" style="color:inherit; text-decoration:none;">${esc(name)}</a>` : esc(name)}</h3>
            <p class="product-desc">${esc(desc)}${detailLink}</p>
            <table class="mini-tiers" aria-label="${esc(name)} tiered pricing">
              <thead>
                <tr><th>1–99</th><th>100+</th><th>500+</th><th>1,000+</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td>${money(pr.tier1)}</td>
                  <td>${money(pr.tier100)}</td>
                  <td>${money(pr.tier500)}</td>
                  <td class="best-col">${money(pr.tier1000)}</td>
                </tr>
              </tbody>
            </table>
            <div class="product-actions">
              <button class="brut-btn brut-btn-sm ${btnCls}" data-add-cart="${esc(p.id)}">${sampleLabel}</button>
              <button class="brut-btn brut-btn-sm" data-quote-product="${esc(p.name)}">${quoteLabel}</button>
            </div>
          </div>
        </article>
      `;
    }).join("");

    grid.querySelectorAll("[data-add-cart]").forEach((btn) => {
      btn.addEventListener("click", () => {
        addToCart({ productId: btn.dataset.addCart, size: "standard", print: "blank", qty: 1 });
        openCart();
      });
    });

    grid.querySelectorAll("[data-quote-product]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openModal("rfq", { product: btn.dataset.quoteProduct, qty: 1000 });
      });
    });
  }

  // Render dynamic calculator product buttons & modal <select> options
  function renderCalcProductButtons() {
    ensureValidSelectedProduct();
    const wrap = $("#calc-product");
    if (wrap) {
      wrap.innerHTML = productList.map((p) => {
        const name = isZh() ? (p.nameZh || p.name) : p.name;
        return `<button class="opt-btn ${p.id === state.product ? "active" : ""}" data-val="${esc(p.id)}">${esc(name)}</button>`;
      }).join("");
      wrap.querySelectorAll(".opt-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.product = btn.dataset.val;
          wrap.querySelectorAll(".opt-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          renderCalculator();
        });
      });
    }

    const sel = $("#f-product");
    if (sel) {
      const prev = sel.value;
      const opts = productList.map(
        (p) => `<option value="${esc(p.name)}">${esc(isZh() ? (p.nameZh || p.name) : p.name)}</option>`
      );
      opts.push(`<option value="3-Bag Sample Kit ($9.90)">${isZh() ? "3 款样品套装 ($9.90)" : "3-Bag Sample Kit ($9.90)"}</option>`);
      sel.innerHTML = opts.join("");
      if (prev && Array.from(sel.options).some((o) => o.value === prev)) {
        sel.value = prev;
      }
    }
  }

  function applyLiveSiteBranding() {
    if (!liveSite) return;
    const zh = isZh();

    // Brand name & optional uploaded logo
    if (liveSite.brandName) {
      $$(".brand-logo").forEach((el) => {
        if (liveSite.logoUrl) {
          el.innerHTML = `<img src="${esc(liveSite.logoUrl)}" alt="${esc(liveSite.brandName)}" style="height:26px; width:auto; display:block;" />`;
        } else {
          el.textContent = liveSite.brandName;
        }
      });
    }

    // Contact links (email + WhatsApp)
    const email = liveSite.email || CFG.email;
    const wa = (liveSite.whatsappNumber || CFG.whatsappNumber || "").replace(/[^0-9]/g, "");
    if (email) {
      $$('a[href^="mailto:"]').forEach((a) => {
        a.href = `mailto:${email}`;
        a.textContent = email;
      });
    }
    if (wa) {
      $$('a[href^="https://wa.me/"]').forEach((a) => {
        const u = new URL(a.href);
        a.href = `https://wa.me/${wa}${u.search}`;
        if (a.textContent.trim().startsWith("+")) a.textContent = `+${wa}`;
      });
    }

    // Hero announcement ticker
    const notice = zh ? (liveSite.heroNoticeZh || liveSite.heroNotice) : liveSite.heroNotice;
    if (notice) {
      const track = $(".ticker-track");
      if (track) {
        const items = notice.split("·").map((s) => s.trim()).filter(Boolean);
        const spanHtml = items.map((t) => `<span>${esc(t)}</span>`).join("");
        track.innerHTML = spanHtml + spanHtml;
      }
    }

    // Hero copy overrides
    const h = liveSite.hero || {};
    const h1Line1 = zh ? h.titleLine1Zh : h.titleLine1;
    const sub = zh ? h.subtitleZh : h.subtitle;
    if (h1Line1) {
      const h1 = $(".hero-title");
      if (h1) {
        const line2 = zh ? (h.titleLine2Zh || "工厂") : (h.titleLine2 || "Factory");
        const hi = zh ? (h.highlightZh || "直供。") : (h.highlight || "Direct.");
        h1.innerHTML = `${esc(h1Line1)}<br />${esc(line2)} <span class="hero-highlight">${esc(hi)}</span>`;
      }
    }
    if (sub) {
      const subEl = $(".hero-sub");
      if (subEl) subEl.textContent = sub;
    }

    // Optional Turnstile widget injection
    const siteKey = liveSite.turnstileSiteKey || CFG.turnstileSiteKey;
    const slot = $("#turnstile-slot");
    if (siteKey && slot && !slot.dataset.mounted) {
      slot.dataset.mounted = "1";
      slot.innerHTML = `<div class="cf-turnstile" data-sitekey="${esc(siteKey)}" data-theme="light"></div>`;
      const s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
      s.async = true;
      s.defer = true;
      document.head.appendChild(s);
    }
  }

  function renderCalculator() {
    const q = calcQuote();
    const elUnit = $("#res-unit");
    if (!elUnit) return;
    elUnit.textContent = money(q.unit);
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

  bindOptionGroup("#calc-size", "size");
  bindOptionGroup("#calc-print", "print");

  const qtySlider = $("#qty-slider");
  const qtyInput = $("#qty-input");

  function setQty(val) {
    const n = Math.max(1, Math.min(50000, parseInt(val, 10) || 1));
    state.qty = n;
    if (qtyInput) qtyInput.value = n;
    if (qtySlider) qtySlider.value = Math.min(5000, n);
    renderCalculator();
  }

  if (qtySlider) qtySlider.addEventListener("input", (e) => setQty(e.target.value));
  if (qtyInput) qtyInput.addEventListener("input", (e) => setQty(e.target.value));
  $$("[data-preset]").forEach((btn) => btn.addEventListener("click", () => setQty(btn.dataset.preset)));

  $$("[data-quick-qty]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const prod = btn.dataset.quickProduct;
      const qty = Number(btn.dataset.quickQty);
      if (PRODUCTS[prod]) state.product = prod;
      renderCalcProductButtons();
      setQty(qty);
      const calcEl = document.getElementById("calculator");
      if (calcEl) calcEl.scrollIntoView({ behavior: "smooth" });
      showToast(isZh() ? `已载入 ${qty.toLocaleString()} 个到算价器` : `Loaded ${qty.toLocaleString()} pcs into calculator`);
    });
  });

  // Toast
  let toastTimer;
  function showToast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  // Cart logic
  function addToCart(entry) {
    if (!PRODUCTS[entry.productId]) return;
    const key = `${entry.productId}-${entry.size}-${entry.print}`;
    const existing = state.cart.find((c) => c.key === key);
    if (existing) existing.qty += entry.qty;
    else state.cart.push({ key, ...entry });
    renderCart();
    showToast(isZh() ? `已加入购物袋：${localizeProductName(entry.productId)}` : `Added ${PRODUCTS[entry.productId].name} to cart`);
  }

  function renderCart() {
    state.cart = state.cart.filter((i) => PRODUCTS[i.productId]);
    saveCart();
    const badge = $("#cart-count");
    if (badge) badge.textContent = state.cart.length;

    const listEl = $("#cart-items");
    if (!listEl) return;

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
          <img src="${esc(p.img)}" alt="${esc(localizeProductName(item.productId))}" />
          <div style="min-width:0;">
            <div style="font-weight:800; font-size:0.86rem; line-height:1.25;">${esc(localizeProductName(item.productId))}</div>
            <div style="font-size:0.74rem; color:var(--ink-soft); font-weight:600;">${esc(localizeSize(item.size))} · ${esc(localizePrint(item.print))}</div>
            <div class="cart-tier-note">${money(unit)}/${isZh() ? "个" : "pc"} (${esc(localizeTier(tier.label))})</div>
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
          showToast(isZh() ? `已解锁新阶梯价：${localizeTier(nextTier.label)}（${money(unit)}/个）` : `Tier unlocked: ${nextTier.label} (${money(unit)}/pc)`);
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
        if (it.qty <= 0) state.cart.splice(i, 1);
        else {
          const nextTier = getTier(it.productId, it.qty);
          if (nextTier.label !== prevTier) {
            const { unit } = calcUnitPrice(it.productId, it.size, it.print, it.qty);
            showToast(isZh() ? `已切换阶梯价：${localizeTier(nextTier.label)}（${money(unit)}/个）` : `Updated tier: ${nextTier.label} (${money(unit)}/pc)`);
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

  const btnCalcCart = $("#btn-calc-cart");
  if (btnCalcCart) {
    btnCalcCart.addEventListener("click", () => {
      addToCart({ productId: state.product, size: state.size, print: state.print, qty: state.qty });
      openCart();
    });
  }

  // Overlay, Mobile Menu, Cart & Modal controls
  const overlay = $("#overlay");
  const mobileNav = $("#mobile-nav");
  const menuBtn = $("#btn-open-menu");
  const cartDrawer = $("#cart-drawer");
  const quoteModal = $("#quote-modal");

  function openMenu() {
    closeAll();
    if (overlay) overlay.classList.add("open");
    if (mobileNav) mobileNav.classList.add("open");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "true");
  }

  function openCart() {
    closeAll();
    if (overlay) overlay.classList.add("open");
    if (cartDrawer) cartDrawer.classList.add("open");
  }

  function openModal(tab = "rfq", prefill = {}) {
    closeAll();
    if (overlay) overlay.classList.add("open");
    if (quoteModal) quoteModal.classList.add("open");
    setModalTab(tab);
    const ok = $("#modal-success");
    if (ok) ok.style.display = "none";
    if (prefill.product && $("#f-product")) $("#f-product").value = prefill.product;
    if (prefill.qty && $("#f-qty")) $("#f-qty").value = prefill.qty;
    if (prefill.notes !== undefined && $("#f-notes")) $("#f-notes").value = prefill.notes;
  }

  function closeAll() {
    if (overlay) overlay.classList.remove("open");
    if (mobileNav) mobileNav.classList.remove("open");
    if (cartDrawer) cartDrawer.classList.remove("open");
    if (quoteModal) quoteModal.classList.remove("open");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
  }

  function setModalTab(tab) {
    $$(".modal-tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === tab));
    const submitBtn = $("#modal-submit-btn");
    if (!submitBtn) return;
    if (tab === "sample") {
      submitBtn.textContent = isZh() ? "申请寄送样品 →" : "Request Sample Dispatch →";
      if ($("#f-product")) $("#f-product").value = "3-Bag Sample Kit ($9.90)";
      if ($("#f-qty")) $("#f-qty").value = 1;
    } else {
      submitBtn.textContent = isZh() ? "发送询盘，2 小时内回复报价 →" : "Send RFQ & Get 2-Hour Quote →";
    }
  }

  if (menuBtn) menuBtn.addEventListener("click", openMenu);
  if ($("#btn-close-menu")) $("#btn-close-menu").addEventListener("click", closeAll);
  $$("[data-close-menu]").forEach((a) => a.addEventListener("click", closeAll));
  if ($("#btn-open-cart")) $("#btn-open-cart").addEventListener("click", openCart);
  if ($("#btn-close-cart")) $("#btn-close-cart").addEventListener("click", closeAll);
  if ($("#btn-close-modal")) $("#btn-close-modal").addEventListener("click", closeAll);
  if (overlay) overlay.addEventListener("click", closeAll);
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

  if ($("#btn-calc-rfq")) {
    $("#btn-calc-rfq").addEventListener("click", () => {
      const q = calcQuote();
      openModal("rfq", {
        product: q.p.name,
        qty: state.qty,
        notes: `Locked calculator estimate: ${SIZE_LABEL[state.size]}, ${PRINT_LABEL[state.print]}, ${state.qty.toLocaleString("en-US")} pcs @ ${money(q.unit)}/pc (Est. total ${money(q.total)}).`
      });
    });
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
    const firstProduct = state.cart.length === 1 && PRODUCTS[state.cart[0].productId] ? PRODUCTS[state.cart[0].productId].name : "";
    return { lines: lines.join("; "), total: money(total), totalQty: state.cart.reduce((s, i) => s + i.qty, 0), firstProduct };
  }

  if ($("#btn-cart-to-rfq")) {
    $("#btn-cart-to-rfq").addEventListener("click", () => {
      if (!state.cart.length) return showToast(isZh() ? "购物袋还是空的" : "Your cart is empty");
      const summary = buildCartSummary();
      openModal("rfq", {
        product: summary.firstProduct || undefined,
        qty: summary.totalQty,
        notes: `Cart items for bulk RFQ:\n${summary.lines}\nEstimated Total: ${summary.total}`
      });
    });
  }

  if ($("#btn-checkout")) {
    $("#btn-checkout").addEventListener("click", () => {
      if (!state.cart.length) return showToast(isZh() ? "请先加购产品" : "Add an item first to submit an order");
      const summary = buildCartSummary();
      openModal("rfq", {
        product: summary.firstProduct || undefined,
        qty: summary.totalQty,
        notes: `ORDER / PAYMENT LINK REQUEST:\n${summary.lines}\nEstimated Subtotal: ${summary.total}\nPlease send a Stripe / PayPal payment link and final shipping quote.`
      });
      $("#modal-submit-btn").textContent = isZh() ? "提交订单并获取付款链接 →" : "Submit Order & Request Payment Link →";
    });
  }

  // Artwork drag-and-drop
  const fileInput = $("#f-artwork");
  const uploadZone = $("#upload-zone");
  const filePill = $("#upload-file-pill");
  const fileNameEl = $("#upload-file-name");

  function setSelectedFile(file) {
    if (!file) {
      state.artworkFile = null;
      if (fileInput) fileInput.value = "";
      if (filePill) filePill.classList.remove("show");
      if (fileNameEl) fileNameEl.textContent = "";
      return;
    }
    const sizeMB = file.size / (1024 * 1024);
    if (sizeMB > 5) {
      showToast(isZh() ? "附件上限 5 MB，超大文件请在备注填写网盘链接" : "Attachment exceeds 5 MB — please share a cloud link in notes");
      if (fileInput) fileInput.value = "";
      return;
    }
    state.artworkFile = file;
    const sizeText = sizeMB >= 1 ? `${sizeMB.toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`;
    if (fileNameEl) fileNameEl.textContent = `📎 ${file.name} (${sizeText})`;
    if (filePill) filePill.classList.add("show");
  }

  if (fileInput) fileInput.addEventListener("change", () => setSelectedFile(fileInput.files[0] || null));
  if ($("#btn-clear-file")) $("#btn-clear-file").addEventListener("click", () => setSelectedFile(null));
  if (uploadZone) {
    ["dragenter", "dragover"].forEach((evt) => uploadZone.addEventListener(evt, (e) => { e.preventDefault(); uploadZone.classList.add("dragover"); }));
    ["dragleave", "drop"].forEach((evt) => uploadZone.addEventListener(evt, (e) => { e.preventDefault(); uploadZone.classList.remove("dragover"); }));
    uploadZone.addEventListener("drop", (e) => {
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) setSelectedFile(f);
    });
  }

  // Inject Google Analytics 4 automatically when configured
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

  // Inquiry Form Submit → Worker POST /api/inquiries (Honeypot + Turnstile + Attachment + Webhook/Resend)
  const quoteForm = $("#quote-form");
  if (quoteForm) {
    quoteForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const ref = "BD-" + Math.floor(100000 + Math.random() * 900000);
      const name = $("#f-name").value.trim() || "there";
      const contact = $("#f-email").value.trim();
      const product = $("#f-product").value;
      const qty = $("#f-qty").value;
      const notes = $("#f-notes").value.trim();
      const honeypot = ($("#f-website") && $("#f-website").value) || "";
      const submitBtn = $("#modal-submit-btn");
      const prevBtnText = submitBtn.textContent;
      const fileNote = state.artworkFile ? ` 📎 ${esc(state.artworkFile.name)}` : "";
      const ok = $("#modal-success");

      // Mirror copy in localStorage for local preview environments
      try {
        const prev = JSON.parse(localStorage.getItem("bagdrop_inquiries_v1") || "[]");
        prev.unshift({
          reference: ref, name, contact, product, quantity: qty, notes,
          artworkName: state.artworkFile ? state.artworkFile.name : "",
          status: "待跟进", followUpNote: "",
          time: new Date().toISOString().slice(0, 16).replace("T", " ")
        });
        localStorage.setItem("bagdrop_inquiries_v1", JSON.stringify(prev.slice(0, 200)));
      } catch {}

      submitBtn.disabled = true;
      submitBtn.textContent = isZh() ? "正在提交..." : "Submitting...";
      try {
        const fd = new FormData();
        fd.append("reference", ref);
        fd.append("name", name);
        fd.append("contact", contact);
        fd.append("product", product);
        fd.append("quantity", qty);
        fd.append("notes", notes);
        fd.append("website", honeypot);
        const turnstileResp = quoteForm.querySelector('[name="cf-turnstile-response"]');
        if (turnstileResp && turnstileResp.value) fd.append("cf-turnstile-response", turnstileResp.value);
        if (state.artworkFile) fd.append("artwork", state.artworkFile, state.artworkFile.name);

        const res = await fetch(CFG.inquiryApi || "/api/inquiries", { method: "POST", body: fd });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

        ok.style.background = "var(--yellow)";
        ok.style.display = "block";
        ok.innerHTML = isZh()
          ? `✅ 已收到你的询盘，${esc(name)}！单号 <strong>#${ref}</strong>${fileNote}。我们的专员将在 2 小时内回复报价。`
          : `✅ Request received, ${esc(name)}! Reference <strong>#${ref}</strong>${fileNote}. Our team will reply within 2 business hours.`;
        showToast(isZh() ? `询盘 #${ref} 提交成功` : `Inquiry #${ref} sent successfully`);
        quoteForm.reset();
        setSelectedFile(null);
      } catch (err) {
        const fallbackEmail = (liveSite && liveSite.email) || CFG.email;
        const fallbackWa = (liveSite && liveSite.whatsappNumber) || CFG.whatsappNumber;
        ok.style.background = "#FEE2E2";
        ok.style.display = "block";
        ok.innerHTML = isZh()
          ? `⚠️ 提交暂不可用（${esc(err.message)}），请直接联系 <a href="https://wa.me/${fallbackWa}" target="_blank" rel="noopener" style="color:var(--cobalt);font-weight:800;">WhatsApp</a> 或邮件 <a href="mailto:${fallbackEmail}" style="color:var(--cobalt);font-weight:800;">${fallbackEmail}</a>。`
          : `⚠️ Could not submit right now (${esc(err.message)}). Please message <a href="https://wa.me/${fallbackWa}" target="_blank" rel="noopener" style="color:var(--cobalt);font-weight:800;">WhatsApp</a> or email <a href="mailto:${fallbackEmail}" style="color:var(--cobalt);font-weight:800;">${fallbackEmail}</a>.`;
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = prevBtnText;
      }
    });
  }

  // FAQ accordion
  $$(".faq-q").forEach((btn) => {
    btn.addEventListener("click", () => btn.parentElement.classList.toggle("open"));
  });

  // Floating WhatsApp reveals after scrolling past Hero
  const waFab = $(".fab-whatsapp");
  if (waFab) {
    const toggleFab = () => waFab.classList.toggle("visible", window.scrollY > 420);
    window.addEventListener("scroll", toggleFab, { passive: true });
    toggleFab();
  }

  // Load live cloud configuration (/api/site → data/site.json → local preview override)
  async function loadLiveSite() {
    try {
      const localOv = localStorage.getItem(SITE_OVERRIDE_KEY);
      if (localOv) {
        const parsed = JSON.parse(localOv);
        if (parsed && typeof parsed === "object") liveSite = parsed;
      }
    } catch {}

    try {
      const r = await fetch("/api/site", { cache: "no-cache" });
      if (r.ok) {
        const cloud = await r.json();
        if (cloud && typeof cloud === "object") liveSite = cloud;
      }
    } catch {}

    if (!liveSite) {
      try {
        const r = await fetch("data/site.json?v=3", { cache: "no-cache" });
        if (r.ok) liveSite = await r.json();
      } catch {}
    }

    if (liveSite && Array.isArray(liveSite.products)) {
      buildProductsMap(liveSite.products);
    }
    applyLiveSiteBranding();
    renderProductsGrid();
    renderCalcProductButtons();
    renderCalculator();
    renderCart();
  }

  document.addEventListener("bagdrop:langchange", () => {
    applyLiveSiteBranding();
    renderProductsGrid();
    renderCalcProductButtons();
    renderCalculator();
    renderCart();
  });

  // Immediate first render with defaults, then hydrate live cloud config seamlessly
  renderProductsGrid();
  renderCalcProductButtons();
  renderCalculator();
  renderCart();
  loadLiveSite();
})();
