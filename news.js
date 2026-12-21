/* BAGDROP. — Dynamic News & Case Studies Renderer + Live Article SEO/GEO Schema
 * Priority: Cloudflare KV `/api/news` → static `data/news.json` → local preview override
 */
(function () {
  const NEWS_OVERRIDE_KEY = "bagdrop_news_override_v1";

  function isZh() {
    return document.documentElement.lang === "zh-CN";
  }

  async function loadArticles() {
    try {
      const r = await fetch("/api/news", { cache: "no-cache" });
      if (r.ok) {
        const data = await r.json();
        if (Array.isArray(data) && data.length) return data;
      }
    } catch {}
    try {
      const override = localStorage.getItem(NEWS_OVERRIDE_KEY);
      if (override) {
        const parsed = JSON.parse(override);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch {}
    try {
      const res = await fetch("data/news.json?v=3", { cache: "no-cache" });
      if (res.ok) return await res.json();
    } catch {}
    return [];
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function injectArticleSeo(item, title, summary) {
    const origin = window.location.origin;
    const canonicalUrl = `${origin}/post.html?slug=${encodeURIComponent(item.slug)}`;
    const imgUrl = item.image && /^https?:\/\//i.test(item.image)
      ? item.image
      : `${origin}/${String(item.image || "assets/tyvek-tote.jpg").replace(/^\/+/, "")}`;

    document.title = `${title} — BAGDROP.`;

    let desc = document.querySelector('meta[name="description"]');
    if (!desc) {
      desc = document.createElement("meta");
      desc.name = "description";
      document.head.appendChild(desc);
    }
    desc.content = summary || title;

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    const oldLd = document.getElementById("article-jsonld");
    if (oldLd) oldLd.remove();
    const ld = document.createElement("script");
    ld.id = "article-jsonld";
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: item.title || title,
      description: item.summary || summary,
      image: [imgUrl],
      datePublished: item.date || new Date().toISOString().slice(0, 10),
      author: { "@type": "Organization", name: "BAGDROP." },
      publisher: { "@type": "Organization", name: "BAGDROP." },
      mainEntityOfPage: canonicalUrl
    });
    document.head.appendChild(ld);
  }

  function cardHtml(item) {
    const zh = isZh();
    const cat = zh ? (item.categoryZh || item.category) : item.category;
    const title = zh ? (item.titleZh || item.title) : item.title;
    const summary = zh ? (item.summaryZh || item.summary) : item.summary;
    const readMore = zh ? "阅读全文 →" : "Read Article →";
    const img = item.image || "assets/tyvek-tote.jpg";
    return `
      <article class="product-card">
        <div class="product-card-topbar">
          <span>${escapeHtml(cat)}</span>
          <span>${escapeHtml(item.date)}</span>
        </div>
        <div class="print-media">
          <a href="post.html?slug=${encodeURIComponent(item.slug)}" style="display:block; width:100%; height:100%;">
            <img src="${escapeHtml(img)}" alt="${escapeHtml(title)}" loading="lazy" />
          </a>
        </div>
        <div class="product-card-body">
          <h3 class="product-name font-display" style="font-size:1.08rem; line-height:1.3;">
            <a href="post.html?slug=${encodeURIComponent(item.slug)}" style="color:inherit; text-decoration:none;">${escapeHtml(title)}</a>
          </h3>
          <p class="product-desc">${escapeHtml(summary)}</p>
          <div style="margin-top:auto;">
            <a href="post.html?slug=${encodeURIComponent(item.slug)}" class="brut-btn brut-btn-sm brut-btn-yellow">${readMore}</a>
          </div>
        </div>
      </article>
    `;
  }

  async function render() {
    const articles = await loadArticles();
    const homeGrid = document.getElementById("home-news-grid");
    const listGrid = document.getElementById("news-list-grid");
    const postBox = document.getElementById("post-article");

    if (homeGrid) {
      homeGrid.innerHTML = articles.slice(0, 3).map(cardHtml).join("");
    }

    if (listGrid) {
      const zh = isZh();
      listGrid.innerHTML = articles.length
        ? articles.map(cardHtml).join("")
        : `<p style="font-weight:700;">${zh ? "暂无动态。" : "No posts yet."}</p>`;
    }

    if (postBox) {
      const params = new URLSearchParams(window.location.search);
      const slug = params.get("slug");
      const item = articles.find((a) => a.slug === slug) || articles[0];
      if (!item) {
        postBox.innerHTML = `<p style="font-weight:700;">Article not found.</p>`;
        return;
      }
      const zh = isZh();
      const cat = zh ? (item.categoryZh || item.category) : item.category;
      const title = zh ? (item.titleZh || item.title) : item.title;
      const summary = zh ? (item.summaryZh || item.summary) : item.summary;
      const body = zh ? (item.bodyZh || item.body) : item.body;
      const backLabel = zh ? "← 返回资讯中心" : "← Back to News";
      const ctaLabel = zh ? "去获取同款报价 →" : "Get Quote for This Bag →";
      const paragraphs = String(body || "")
        .split(/\n\s*\n/)
        .map((p) => `<p style="font-size:1rem; line-height:1.75; color:var(--ink-soft); margin:0 0 16px; white-space:pre-line;">${escapeHtml(p)}</p>`)
        .join("");

      const crumb = document.getElementById("post-crumb");
      if (crumb) crumb.textContent = title;
      injectArticleSeo(item, title, summary);

      postBox.innerHTML = `
        <div style="margin-bottom:18px; display:flex; flex-wrap:wrap; align-items:center; gap:10px;">
          <span class="sticker sticker-yellow">${escapeHtml(cat)}</span>
          <span style="font-size:0.82rem; font-weight:700; color:var(--ink-soft);">${escapeHtml(item.date)}</span>
        </div>
        <h1 class="section-title font-display" style="margin:0 0 22px; font-size:clamp(1.75rem, 3.6vw, 2.7rem);">${escapeHtml(title)}</h1>
        <div class="factory-banner-img" style="margin-bottom:26px; aspect-ratio:16/9;">
          <img src="${escapeHtml(item.image || "assets/tyvek-tote.jpg")}" alt="${escapeHtml(title)}" />
        </div>
        <div class="brut-box" style="padding:28px;">
          ${paragraphs}
          <div style="display:flex; flex-wrap:wrap; gap:12px; padding-top:16px; border-top:2px dashed rgba(17,17,17,0.2); margin-top:20px;">
            <a href="news.html" class="brut-btn brut-btn-sm">${backLabel}</a>
            <a href="index.html#calculator" class="brut-btn brut-btn-sm brut-btn-dark">${ctaLabel}</a>
          </div>
        </div>
      `;
    }
  }

  render();
  document.addEventListener("bagdrop:langchange", render);
})();
