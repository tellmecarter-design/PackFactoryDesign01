/* BAGDROP. — Lightweight EN / ZH Bilingual Toggle
 * - Default: English (for global Google SEO & overseas buyers)
 * - Direct Chinese link: add ?lang=zh to the URL (e.g., https://packfactorydesign01.tellmecarter.workers.dev/?lang=zh)
 * - Remembers user's choice in localStorage ("bagdrop_lang")
 */
(function () {
  const LANG_KEY = "bagdrop_lang";

  // Capture original English HTML snapshots on first run so switching back is 100% lossless
  const selectorTranslations = [
    // Nav links
    { sel: '.nav-links a[href="#products"]', zh: "全部产品" },
    { sel: '.nav-links a[href="factory.html"]', zh: "工厂实力" },
    { sel: '.nav-links a[href="#calculator"]', zh: "在线算价" },
    { sel: '.nav-links a[href="#printing"]', zh: "印刷工艺" },
    { sel: '.nav-links a[href="#faq"]', zh: "常见问题" },

    // Header actions
    { sel: '.header-actions [data-open-modal="rfq"]', zh: "获取报价" },

    // Hero
    { sel: ".hero .sticker-yellow", zh: "★ 源头直印车间 · 专为品牌打造" },
    { sel: ".hero-title", html: true, zh: '挺括有型，耐撕防水。<br />工厂 <span class="hero-highlight">直供。</span>' },
    { sel: ".hero-sub", html: true, zh: '零售级品质 <strong>DuPont™ Tyvek® 杜邦纸手提袋</strong>，自有印刷车间直出 — 大货低至 <strong>$0.85/个</strong>，零中间商差价。支持 1 件现货拿样，也支持 10,000+ 定制 Logo 批发。' },
    { sel: '.hero-ctas a[href="#calculator"]', zh: "立即在线算价 →" },
    { sel: '.hero-ctas [data-open-modal="sample"]', zh: "下单 $2.90 样品" },
    { sel: ".hero-badges .sticker:nth-child(1)", zh: "✓ 1,000+ 个 = $0.85" },
    { sel: ".hero-badges .sticker:nth-child(2)", zh: "✓ 3 天极速出样" },
    { sel: ".hero-badges .sticker:nth-child(3)", zh: "✓ 24 小时免费效果图" },
    { sel: ".hero-card-head div > div:nth-child(1)", zh: "核心主推产品线" },
    { sel: ".hero-card-head div > div:nth-child(2)", zh: "杜邦纸手提袋 · 透明 PVC · 棉帆布束口袋" },
    { sel: ".hero-card-head .sticker-red", zh: "最高省 45%" },
    { sel: '.hero-tier-strip button:nth-child(1) small', zh: "杜邦纸 · 100+" },
    { sel: '.hero-tier-strip button:nth-child(2) small', zh: "杜邦纸 · 500+" },
    { sel: '.hero-tier-strip button:nth-child(3) small', zh: "杜邦纸 · 1,000+" },

    // Stats band
    { sel: ".stats-grid > div:nth-child(1) .stat-num", zh: "省 45%" },
    { sel: ".stats-grid > div:nth-child(1) .stat-label", zh: "对比传统贸易商" },
    { sel: ".stats-grid > div:nth-child(2) .stat-num", zh: "1 件起订" },
    { sel: ".stats-grid > div:nth-child(2) .stat-label", zh: "现货拿样或大货" },
    { sel: ".stats-grid > div:nth-child(3) .stat-num", zh: "3 天" },
    { sel: ".stats-grid > div:nth-child(3) .stat-label", zh: "实物打样周期" },
    { sel: ".stats-grid > div:nth-child(4) .stat-num", zh: "120+" },
    { sel: ".stats-grid > div:nth-child(4) .stat-label", zh: "全球发货国家" },

    // Products section
    { sel: "#products .section-head .sticker", zh: "源头直供产品目录" },
    { sel: "#products .section-title", zh: "选好包型，透明阶梯报价。" },
    { sel: '#products .section-head [data-open-modal="sample"]', zh: "3 款样品套装（$9.90）" },

    // Card 1: Tyvek
    { sel: ".products-grid article:nth-child(1) .product-card-topbar span:nth-child(1)", zh: "★ 主推爆款 · 最受欢迎" },
    { sel: ".products-grid article:nth-child(1) .product-card-topbar span:nth-child(2)", zh: "108g/㎡ 杜邦纸" },
    { sel: ".products-grid article:nth-child(1) .product-name a", zh: "Tyvek® 杜邦纸手提袋" },
    { sel: ".products-grid article:nth-child(1) .product-desc", html: true, zh: '防水、轻盈、自带高级褶皱纸感，适合品牌上新、快闪活动与潮流周边。<a href="tyvek-tote.html" style="color:var(--cobalt); font-weight:700;">查看规格 →</a>' },
    { sel: '.products-grid article:nth-child(1) [data-add-cart]', zh: "加购样品 ($2.90)" },
    { sel: '.products-grid article:nth-child(1) [data-quote-product]', zh: "大货询价" },

    // Card 2: PVC
    { sel: ".products-grid article:nth-child(2) .product-card-topbar span:nth-child(1)", zh: "高透防水" },
    { sel: ".products-grid article:nth-child(2) .product-card-topbar span:nth-child(2)", zh: "0.3–0.5mm PVC" },
    { sel: ".products-grid article:nth-child(2) .product-name a", zh: "透明 PVC 化妆包" },
    { sel: ".products-grid article:nth-child(2) .product-desc", html: true, zh: '加厚高透环保 PVC，顺滑拉链、定制配色包边与高清丝印 Logo。<a href="pvc-bag.html" style="color:var(--cobalt); font-weight:700;">查看规格 →</a>' },
    { sel: '.products-grid article:nth-child(2) [data-add-cart]', zh: "加购样品 ($1.80)" },
    { sel: '.products-grid article:nth-child(2) [data-quote-product]', zh: "大货询价" },

    // Card 3: Canvas
    { sel: ".products-grid article:nth-child(3) .product-card-topbar span:nth-child(1)", zh: "原色纯棉" },
    { sel: ".products-grid article:nth-child(3) .product-card-topbar span:nth-child(2)", zh: "6oz–12oz 帆布" },
    { sel: ".products-grid article:nth-child(3) .product-name a", zh: "帆布束口袋" },
    { sel: ".products-grid article:nth-child(3) .product-desc", html: true, zh: '柔软棉麻肌理搭配耐磨编织抽绳，适合护肤、饰品、服装与礼盒包装。<a href="canvas-pouch.html" style="color:var(--cobalt); font-weight:700;">查看规格 →</a>' },
    { sel: '.products-grid article:nth-child(3) [data-add-cart]', zh: "加购样品 ($1.50)" },
    { sel: '.products-grid article:nth-child(3) [data-quote-product]', zh: "大货询价" },

    // Calculator section
    { sel: "#calculator .section-head .sticker", zh: "透明算账 · 实时阶梯价" },
    { sel: "#calculator .section-title", zh: "在线实时算价器" },
    { sel: "#calculator .section-head p", zh: "滑动数量或切换工艺，立刻解锁出厂批发价。满意可直接加入购物车或上传图稿锁定报价。" },
    { sel: ".calc-controls > div:nth-child(1) .field-label span", zh: "1. 选择产品" },
    { sel: '#calc-product [data-val="tyvek"]', zh: "杜邦纸手提袋" },
    { sel: '#calc-product [data-val="pvc"]', zh: "PVC 化妆包" },
    { sel: '#calc-product [data-val="canvas"]', zh: "帆布束口袋" },
    { sel: ".calc-controls > div:nth-child(2) .field-label span", zh: "2. 选择尺寸" },
    { sel: '#calc-size [data-val="standard"]', zh: "标准尺寸（含）" },
    { sel: '#calc-size [data-val="large"]', zh: "大号 (+$0.18/个)" },
    { sel: '#calc-size [data-val="custom"]', zh: "定制尺寸 (+$0.25/个)" },
    { sel: ".calc-controls > div:nth-child(3) .field-label span", zh: "3. Logo 印刷工艺" },
    { sel: '#calc-print [data-val="1color"]', zh: "单色丝印 (+$0.10)" },
    { sel: '#calc-print [data-val="fullcolor"]', zh: "全彩印刷 (+$0.28)" },
    { sel: '#calc-print [data-val="blank"]', zh: "素包不印 ($0)" },
    { sel: ".calc-controls > div:nth-child(4) .field-label > span:nth-child(1)", zh: "4. 采购数量" },
    { sel: ".receipt-header strong", zh: "工厂实时估价单" },
    { sel: ".quote-receipt > div:nth-child(2) > div:nth-child(1)", zh: "预估出厂单价" },
    { sel: ".quote-receipt .receipt-row:nth-of-type(1) span:first-child", zh: "产品" },
    { sel: ".quote-receipt .receipt-row:nth-of-type(2) span:first-child", zh: "尺寸 / 工艺" },
    { sel: ".quote-receipt .receipt-row:nth-of-type(3) span:first-child", zh: "数量" },
    { sel: ".quote-receipt .receipt-row:nth-of-type(4) span:first-child", zh: "预计交期" },
    { sel: ".quote-receipt .receipt-row:nth-of-type(5) span:first-child", zh: "对比市场约省" },
    { sel: ".receipt-total span:first-child", zh: "预估总价" },
    { sel: "#btn-calc-cart", zh: "将此配置加入购物车" },
    { sel: "#btn-calc-rfq", zh: "锁定报价并上传图稿（RFQ）" },
    { sel: ".quote-receipt > p", zh: "* 最终运费与制版细节将于 2 小时内由专员确认。" },

    // Printing section
    { sel: "#printing .section-head .sticker", zh: "自有印刷车间" },
    { sel: "#printing .section-title", zh: "看得见、摸得到的印刷工艺。" },
    { sel: "#printing .print-card:nth-child(1) .sticker", zh: "超高性价比" },
    { sel: "#printing .print-card:nth-child(1) h3", zh: "丝网印刷" },
    { sel: "#printing .print-card:nth-child(1) p", zh: "专色油墨边缘锐利，杜邦纸/PVC/帆布通用，1–3 色 Logo 最划算。" },
    { sel: "#printing .print-card:nth-child(2) .sticker", zh: "照片级清晰" },
    { sel: "#printing .print-card:nth-child(2) h3", zh: "全彩 UV / 热转印" },
    { sel: "#printing .print-card:nth-child(2) p", zh: "渐变与复杂图案无色数限制，耐磨耐刮，色彩饱满。" },
    { sel: "#printing .print-card:nth-child(3) .sticker", zh: "质感吸睛" },
    { sel: "#printing .print-card:nth-child(3) h3", zh: "烫金 / 金属光泽" },
    { sel: "#printing .print-card:nth-child(3) p", zh: "金银及镭射反光工艺，让出厂价包装袋也能做出大牌高级感。" },
    { sel: "#printing .print-card:nth-child(4) .sticker", zh: "专属辅料" },
    { sel: "#printing .print-card:nth-child(4) h3", zh: "织唛与定制拉链头" },
    { sel: "#printing .print-card:nth-child(4) p", zh: "可定制车缝内标、条码吊牌、潘通色拉链与抽绳细节。" },

    // Process
    { sel: "#process .section-head .sticker", zh: "简单高效" },
    { sel: "#process .section-title", zh: "4 步从想法到收货。" },
    { sel: "#process .info-card:nth-child(1) h3", zh: "选包型与数量" },
    { sel: "#process .info-card:nth-child(1) p", zh: "现货素包直接拿样，或用在线算价器锁定大货阶梯价。" },
    { sel: "#process .info-card:nth-child(2) h3", zh: "上传 Logo 图稿" },
    { sel: "#process .info-card:nth-child(2) p", zh: "在询盘弹窗直接拖拽上传 AI / PDF / EPS / PNG 文件。" },
    { sel: "#process .info-card:nth-child(3) h3", zh: "免费出效果图" },
    { sel: "#process .info-card:nth-child(3) p", zh: "24 小时内发你数字排版确认；需看实物 3 天内寄出打样。" },
    { sel: "#process .info-card:nth-child(4) h3", zh: "品控发货全球" },
    { sel: "#process .info-card:nth-child(4) p", zh: "出货前全检拍照，平铺装箱省运费，支持 DHL / 空海派 DDP。" },

    // Reviews
    { sel: ".three-grid .review-card:nth-child(1) p", zh: "“我们在洛杉矶快闪活动订了 2,000 个杜邦纸袋，成本比之前的供应商低了 40%，印刷质感像大牌门店直出。”" },
    { sel: ".three-grid .review-card:nth-child(2) p", zh: "“先买 1 个透明 PVC 样品 4 天就到了，后面直接加单 5,000 个定制钴蓝拉链，客服回复超级快。”" },
    { sel: ".three-grid .review-card:nth-child(3) p", zh: "“网页上直接标明阶梯价，省了我们好几天邮件来回沟通，帆布束口袋做工非常干净。”" },

    // FAQ
    { sel: "#faq .sticker", zh: "常见疑问" },
    { sel: "#faq .section-title", zh: "快速解答。" },
    { sel: "#faq .faq-item:nth-child(1) .faq-q span:first-child", zh: "起订量（MOQ）是多少？" },
    { sel: "#faq .faq-item:nth-child(1) .faq-a", html: true, zh: "现货素包<strong>1 件起订</strong>，方便你先测试材质手感；定制 Logo 印刷一般 <strong>100 件起订</strong>（加急可沟通 50 件小单试跑）。" },
    { sel: "#faq .faq-item:nth-child(2) .faq-q span:first-child", zh: "样品费后面可以退吗？" },
    { sel: "#faq .faq-item:nth-child(2) .faq-a", html: true, zh: "可以！购买单件样品或 <strong>3 款样品套装（$9.90）</strong>，首笔满 500 件大货订单可直接 100% 抵扣样品费。" },
    { sel: "#faq .faq-item:nth-child(3) .faq-q span:first-child", zh: "为什么你们价格低这么多，还能保品质？" },
    { sel: "#faq .faq-item:nth-child(3) .faq-a", zh: "自有印刷、裁剪和车缝车间，零贸易商中间加价。杜邦纸、PVC 膜和原棉均大批量直采，直接把 35–45% 成本差价让利给品牌方。" },
    { sel: "#faq .faq-item:nth-child(4) .faq-q span:first-child", zh: "支持全球包税双清（DDP）发货吗？" },
    { sel: "#faq .faq-item:nth-child(4) .faq-a", zh: "支持！覆盖 120+ 国家，可选 DHL/FedEx 快递（4–6 天）、空派 DDP（8–12 天）或海派 DDP（25–35 天）直达仓库或亚马逊 FBA。" },

    // Bottom CTA
    { sel: ".cta-banner .sticker", zh: "2 小时极速响应承诺" },
    { sel: ".cta-banner h2", html: true, zh: '准备把包装成本<br />直接砍掉 <span style="color: var(--yellow);">最高 45%？</span>' },
    { sel: ".cta-banner p", zh: "立刻锁定工厂直供价 — 上传你的 Logo 获取免费效果图，或直接拍一套样品上手感受。" },
    { sel: '.cta-banner [data-open-modal="rfq"]', zh: "获取即时报价" },
    { sel: '.cta-banner [data-open-modal="sample"]', zh: "拍样品套装 ($9.90)" },

    // Footer
    { sel: ".site-footer .footer-grid > div:nth-child(1) p", zh: "面向全球品牌、跨境卖家与活动机构的源头包装印刷定制工厂。" },
    { sel: ".site-footer .footer-grid > div:nth-child(2) .footer-title", zh: "核心产品" },
    { sel: ".site-footer .footer-grid > div:nth-child(3) .footer-title", zh: "公司与条款" },
    { sel: ".site-footer .footer-grid > div:nth-child(4) .footer-title", zh: "直接联系" },
    { sel: '.site-footer a[href="tyvek-tote.html"]', zh: "杜邦纸手提袋" },
    { sel: '.site-footer a[href="pvc-bag.html"]', zh: "透明 PVC 化妆包" },
    { sel: '.site-footer a[href="canvas-pouch.html"]', zh: "帆布束口袋" },
    { sel: '.site-footer a[href="#calculator"]', zh: "在线实时算价器" },
    { sel: '.site-footer a[href="factory.html"]', zh: "工厂设备与实力" },
    { sel: '.site-footer a[href="policies.html#shipping"]', zh: "物流与退换货政策" },
    { sel: '.site-footer a[href="policies.html#privacy"]', zh: "隐私政策" },
    { sel: '.site-footer a[href="policies.html#terms"]', zh: "服务条款" },
    { sel: '.site-footer button[data-open-modal="sample"]', zh: "下单样品套装" },

    // Mobile drawer
    { sel: '#mobile-nav a[href="#products"]', zh: "全部产品" },
    { sel: '#mobile-nav a[href="factory.html"]', zh: "工厂实力" },
    { sel: '#mobile-nav a[href="#calculator"]', zh: "在线算价" },
    { sel: '#mobile-nav a[href="#printing"]', zh: "印刷工艺" },
    { sel: '#mobile-nav a[href="#faq"]', zh: "常见问题" },
    { sel: '#mobile-nav a[href="policies.html"]', zh: "物流与条款" },
    { sel: '#mobile-nav [data-open-modal="rfq"]', zh: "获取大货报价" },
    { sel: '#mobile-nav [data-open-modal="sample"]', zh: "下单样品套装" },

    // Cart & Modal
    { sel: "#cart-drawer .drawer-head strong", zh: "我的购物车" },
    { sel: ".drawer-foot > div:first-child span:first-child", zh: "预估小计" },
    { sel: "#btn-checkout", zh: "提交订单 / 获取付款链接 →" },
    { sel: "#btn-cart-to-rfq", zh: "将购物车转为大货询盘" },
    { sel: "#modal-title", zh: "工厂快速报价 & 申请拿样" },
    { sel: '.modal-tab[data-tab="rfq"]', zh: "大货询盘（RFQ）" },
    { sel: '.modal-tab[data-tab="sample"]', zh: "申请样品" },
    { sel: 'label[for="f-name"]', zh: "你的称呼 *" },
    { sel: 'label[for="f-email"]', zh: "邮箱 / WhatsApp *" },
    { sel: 'label[for="f-product"]', zh: "意向产品" },
    { sel: 'label[for="f-qty"]', zh: "预估数量" },
    { sel: 'label[for="f-artwork"]', zh: "上传 Logo / 图稿（可选）" },
    { sel: "#upload-zone > div:nth-of-type(1)", zh: "拖拽图稿到此处，或点击选择文件" },
    { sel: "#upload-zone > div:nth-of-type(2)", zh: "支持 .AI / .PDF / .EPS / .SVG / .PNG / .JPG（最大 25 MB）" },
    { sel: 'label[for="f-notes"]', zh: "印刷要求 / 尺寸 / 期望交期" },
    { sel: "#modal-submit-btn", zh: "发送询盘，2 小时内回复报价 →" }
  ];

  // Store original English content once
  const originals = selectorTranslations.map((item) => {
    const el = document.querySelector(item.sel);
    if (!el) return null;
    return { el, item, en: item.html ? el.innerHTML : el.textContent };
  }).filter(Boolean);

  // Ticker copy
  const tickerEl = document.querySelector(".ticker-track");
  const enTicker = tickerEl ? tickerEl.innerHTML : "";
  const zhTicker = `
    <span>源头工厂直供 · 零中间商加价</span>
    <span>杜邦纸手提袋低至 $0.85 / 个</span>
    <span>1 件起拿样 · 10,000+ 大货定制</span>
    <span>24 小时免费出效果图</span>
    <span>全球 120+ 国家 DDP 包税直达</span>
    <span>源头工厂直供 · 零中间商加价</span>
    <span>杜邦纸手提袋低至 $0.85 / 个</span>
    <span>1 件起拿样 · 10,000+ 大货定制</span>
    <span>24 小时免费出效果图</span>
    <span>全球 120+ 国家 DDP 包税直达</span>
  `;

  function applyLang(lang) {
    const isZh = lang === "zh";
    document.documentElement.lang = isZh ? "zh-CN" : "en";

    originals.forEach(({ el, item, en }) => {
      if (item.html) {
        el.innerHTML = isZh ? item.zh : en;
      } else {
        el.textContent = isZh ? item.zh : en;
      }
    });

    if (tickerEl) tickerEl.innerHTML = isZh ? zhTicker : enTicker;

    // Update toggle buttons
    document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
      btn.textContent = isZh ? "EN" : "中文";
      btn.setAttribute("aria-label", isZh ? "Switch to English" : "切换为中文");
    });

    // Update cart button text carefully without wiping badge
    const cartBtn = document.getElementById("btn-open-cart");
    const badge = document.getElementById("cart-count");
    if (cartBtn && badge) {
      const countVal = badge.textContent;
      cartBtn.innerHTML = `${isZh ? "购物袋" : "Cart"} <span class="cart-badge" id="cart-count">${countVal}</span>`;
    }

    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {}
  }

  function getInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("lang");
    if (q === "zh" || q === "en") return q;
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === "zh" || saved === "en") return saved;
    } catch {}
    return "en";
  }

  let currentLang = getInitialLang();
  applyLang(currentLang);

  document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentLang = currentLang === "zh" ? "en" : "zh";
      applyLang(currentLang);
    });
  });
})();
