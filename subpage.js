/* BAGDROP. — Shared Subpage Interactions (Mobile Drawer, Cart Badge Sync, Gallery Thumbs, Live Cloud Branding/Factory Data) */
(function () {
  const CART_KEY = "bagdrop_cart_v1";

  function syncCartBadge() {
    const badge = document.getElementById("cart-count");
    if (!badge) return;
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      badge.textContent = Array.isArray(saved) ? saved.length : 0;
    } catch {
      badge.textContent = "0";
    }
  }
  syncCartBadge();
  window.addEventListener("storage", syncCartBadge);

  // Mobile navigation drawer
  const overlay = document.getElementById("overlay");
  const mobileNav = document.getElementById("mobile-nav");
  const openBtn = document.getElementById("btn-open-menu");
  const closeBtn = document.getElementById("btn-close-menu");

  function openMenu() {
    if (!mobileNav || !overlay) return;
    overlay.classList.add("open");
    mobileNav.classList.add("open");
    if (openBtn) openBtn.setAttribute("aria-expanded", "true");
  }

  function closeMenu() {
    if (!mobileNav || !overlay) return;
    overlay.classList.remove("open");
    mobileNav.classList.remove("open");
    if (openBtn) openBtn.setAttribute("aria-expanded", "false");
  }

  if (openBtn) openBtn.addEventListener("click", openMenu);
  if (closeBtn) closeBtn.addEventListener("click", closeMenu);
  if (overlay) overlay.addEventListener("click", closeMenu);
  document.querySelectorAll("[data-close-menu]").forEach((el) => el.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });

  // Hydrate subpages with live /api/site branding & factory stats
  (async () => {
    try {
      const r = await fetch("/api/site", { cache: "no-cache" });
      if (!r.ok) return;
      const site = await r.json();
      if (!site || typeof site !== "object") return;

      if (site.brandName) {
        document.querySelectorAll(".brand-logo").forEach((el) => {
          if (site.logoUrl) {
            el.innerHTML = `<img src="${site.logoUrl}" alt="${site.brandName}" style="height:26px;width:auto;display:block;" />`;
          } else {
            el.textContent = site.brandName;
          }
        });
      }
      if (site.email) {
        document.querySelectorAll('a[href^="mailto:"]').forEach((a) => {
          a.href = `mailto:${site.email}`;
          a.textContent = site.email;
        });
      }
      if (site.whatsappNumber) {
        const wa = String(site.whatsappNumber).replace(/[^0-9]/g, "");
        document.querySelectorAll('a[href^="https://wa.me/"]').forEach((a) => {
          const u = new URL(a.href);
          a.href = `https://wa.me/${wa}${u.search}`;
          if (a.textContent.trim().startsWith("+")) a.textContent = `+${wa}`;
        });
      }

      // Factory page dynamic image & stats
      if (window.location.pathname.includes("factory") && site.factory) {
        const fac = site.factory;
        const banner = document.querySelector(".factory-banner-img img");
        if (banner && fac.image) banner.src = fac.image;
        const nums = document.querySelectorAll(".stats-grid .stat-num");
        if (nums[0] && fac.area) nums[0].textContent = fac.area;
        if (nums[1] && fac.dailyCapacity) nums[1].textContent = fac.dailyCapacity;
        if (nums[2] && fac.machines) nums[2].textContent = fac.machines;
        if (nums[3] && fac.onTimeRate) nums[3].textContent = fac.onTimeRate;
      }
    } catch {}
  })();

  // Inject Google Analytics 4 automatically on all subpages when configured
  const CFG = window.SITE_CONFIG || {};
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

  // Product detail gallery thumbnail switcher
  const mainImg = document.getElementById("detail-main");
  if (mainImg) {
    document.querySelectorAll(".detail-thumb").forEach((btn) => {
      btn.addEventListener("click", () => {
        mainImg.src = btn.dataset.img;
        document.querySelectorAll(".detail-thumb").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });
  }
})();
