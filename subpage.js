/* BAGDROP. — Shared Subpage Interactions (Mobile Drawer, Cart Badge Sync, Gallery Thumbs) */
(function () {
  const CART_KEY = "bagdrop_cart_v1";

  // Sync cart badge from localStorage across all pages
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

  // Inject Google Analytics 4 automatically on all subpages when configured in config.js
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
