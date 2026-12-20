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
    { sel: ".site-footer .footer-grid > div:nth-child(4) li:nth-child(3)", zh: "时间：周一至周六 · 平均 2 小时回复" },
    { sel: '.site-footer a[href="tyvek-tote.html"]', zh: "杜邦纸手提袋" },
    { sel: '.site-footer a[href="pvc-bag.html"]', zh: "透明 PVC 化妆包" },
    { sel: '.site-footer a[href="canvas-pouch.html"]', zh: "帆布束口袋" },
    { sel: '.site-footer a[href="#calculator"]', zh: "在线实时算价器" },
    { sel: '.site-footer a[href="factory.html"]', zh: "工厂设备与实力" },
    { sel: '.site-footer a[href="policies.html#shipping"]', zh: "物流与退换货政策" },
    { sel: '.site-footer a[href="policies.html#privacy"]', zh: "隐私政策" },
    { sel: '.site-footer a[href="policies.html#terms"]', zh: "服务条款" },
    { sel: '.site-footer button[data-open-modal="sample"]', zh: "下单样品套装" },
    { sel: '#f-product option:nth-child(1)', zh: "杜邦纸手提袋" },
    { sel: '#f-product option:nth-child(2)', zh: "PVC 化妆包" },
    { sel: '#f-product option:nth-child(3)', zh: "帆布束口袋" },
    { sel: '#f-product option:nth-child(4)', zh: "3 款样品套装 ($9.90)" },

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
    { sel: "#modal-submit-btn", zh: "发送询盘，2 小时内回复报价 →" },

    // ===== Shared Subpage Navigation & Footer =====
    { sel: '.header-actions a[href="index.html#calculator"]', zh: "在线算价" },
    { sel: '.nav-links a[href="index.html#products"]', zh: "全部产品" },
    { sel: '.nav-links a[href="index.html#calculator"]', zh: "在线算价" },
    { sel: '.nav-links a[href="index.html#printing"]', zh: "印刷工艺" },
    { sel: '.nav-links a[href="policies.html"]', zh: "物流与条款" },
    { sel: '.nav-links a[href="policies.html#shipping"]', zh: "物流说明" },
    { sel: '.nav-links a[href="policies.html#privacy"]', zh: "隐私政策" },
    { sel: '#mobile-nav a[href="index.html"]', zh: "返回首页" },
    { sel: '#mobile-nav a[href="index.html#products"]', zh: "全部产品" },
    { sel: '#mobile-nav a[href="index.html#calculator"]', zh: "在线算价" },
    { sel: '#mobile-nav a[href="index.html#printing"]', zh: "印刷工艺" },
    { sel: '.breadcrumb a[href="index.html"]', zh: "首页" },
    { sel: '.breadcrumb a[href="index.html#products"]', zh: "全部产品" },
    { sel: '.site-footer a[href="index.html"]', zh: "返回首页" },
    { sel: '.site-footer a[href="factory.html"]', zh: "工厂实力与设备" },

    // ===== Product Detail Common =====
    { sel: '.detail-info a[href="index.html#calculator"]', zh: "去算价器配置并锁价 →" },
    { sel: '.detail-info a.brut-btn-wa', zh: "WhatsApp 快速询价" },
    { sel: '.section-head a[href="factory.html"]', zh: "查看印刷车间实力 →" },
    { sel: '.section .section-head .sticker-ink', zh: "更多工厂直供产品" },
    { sel: '.section .section-head h2.section-title', zh: "搭配更多热销包装袋。" },
    { sel: '.products-grid a[href="tyvek-tote.html"].brut-btn', zh: "查看杜邦纸袋详情 →" },
    { sel: '.products-grid a[href="pvc-bag.html"].brut-btn', zh: "查看 PVC 包详情 →" },
    { sel: '.products-grid a[href="canvas-pouch.html"].brut-btn', zh: "查看帆布袋详情 →" },
    { sel: '.products-grid article:nth-child(1) .product-card-topbar span:nth-child(1)', zh: "推荐搭配" },
    { sel: '.products-grid article:nth-child(2) .product-card-topbar span:nth-child(1)', zh: "推荐搭配" },

    // ===== Factory Page (factory.html) =====
    { sel: 'main .section-head .sticker-yellow', zh: "源头直产 · 实力可验" },
    { sel: 'main .section-head h1', zh: "用实力证明品质，而不只是口头承诺。" },
    { sel: 'main .section-head a.brut-btn-wa', zh: "预约 10 分钟视频验厂" },
    { sel: '.section:nth-of-type(3) .section-head .sticker-ink', zh: "自有产线配置" },
    { sel: '.section:nth-of-type(3) .section-head h2', zh: "核心设备清单。" },
    { sel: '.section:nth-of-type(4) .section-head .sticker-cobalt', zh: "严控品质标准" },
    { sel: '.section:nth-of-type(4) .section-head h2', zh: "4 步全流程质检。" },
    { sel: '.spec-table thead th:nth-child(1)', zh: "核心设备类型" },
    { sel: '.spec-table thead th:nth-child(2)', zh: "台数" },
    { sel: '.spec-table thead th:nth-child(3)', zh: "主要用途" },
    { sel: '.spec-table thead th:nth-child(4)', zh: "产能 / 规格" },

    // ===== Policies Page (policies.html) =====
    { sel: '.policy-nav a[href="#shipping"]', zh: "物流与退换货" },
    { sel: '.policy-nav a[href="#privacy"]', zh: "隐私政策" },
    { sel: '.policy-nav a[href="#terms"]', zh: "服务条款" },
    { sel: '#shipping h2', zh: "物流与退换货政策" },
    { sel: '#privacy h2', zh: "隐私保护政策" },
    { sel: '#terms h2', zh: "服务与合作条款" }
  ];

  // Page-specific rich translations for subpages
  const path = window.location.pathname.toLowerCase();
  const pageExtra = [];

  if (path.includes("tyvek-tote")) {
    pageExtra.push(
      { sel: ".breadcrumb span:last-child", zh: "Tyvek® 杜邦纸手提袋" },
      { sel: ".detail-info .sticker", zh: "★ 主推爆款 · 型号 BD-TYVEK-108" },
      { sel: ".detail-info h1", zh: "定制 DuPont™ Tyvek® 杜邦纸手提袋" },
      { sel: ".detail-info > p", zh: "超轻高密度聚乙烯材料，自带挺括纸感、防水耐撕，可平铺折叠大幅节省国际运费。专为品牌发布、快闪活动及 D2C 包装打造。" },
      { sel: ".spec-table tr:nth-child(1) th", zh: "材质" },
      { sel: ".spec-table tr:nth-child(1) td", zh: "正品 DuPont™ Tyvek® 1056D / 1082D（42g–108g/㎡）" },
      { sel: ".spec-table tr:nth-child(2) th", zh: "标准尺寸" },
      { sel: ".spec-table tr:nth-child(2) td", zh: "38 × 40 × 10 cm（支持任意尺寸定制）" },
      { sel: ".spec-table tr:nth-child(3) th", zh: "提手选择" },
      { sel: ".spec-table tr:nth-child(3) td", zh: "黑白棉织带、同材质杜邦纸提手、十字加固车缝" },
      { sel: ".spec-table tr:nth-child(4) th", zh: "印刷工艺" },
      { sel: ".spec-table tr:nth-child(4) td", zh: "1–4 色丝印、全彩 UV/热转印、金属烫金" },
      { sel: ".spec-table tr:nth-child(5) th", zh: "内衬/配件" },
      { sel: ".spec-table tr:nth-child(5) td", zh: "可选牛皮纸内衬、磁吸暗扣或内侧拉链暗袋" },
      { sel: ".spec-table tr:nth-child(6) th", zh: "起订量 MOQ" },
      { sel: ".spec-table tr:nth-child(6) td", zh: "素包现货 1 件起 · 定制 Logo 100 件起" },
      { sel: ".spec-table tr:nth-child(7) th", zh: "交期" },
      { sel: ".spec-table tr:nth-child(7) td", zh: "打样 3 天 · 大货 7–10 个工作日" },
      { sel: ".spec-table tr:nth-child(8) th", zh: "包装方式" },
      { sel: ".spec-table tr:nth-child(8) td", zh: "100 个/外贸箱，平铺装箱降低空海运费" }
    );
  } else if (path.includes("pvc-bag")) {
    pageExtra.push(
      { sel: ".breadcrumb span:last-child", zh: "透明 PVC 化妆包" },
      { sel: ".detail-info .sticker", zh: "高透防水 · 型号 BD-PVC-040" },
      { sel: ".detail-info h1", zh: "定制透明 PVC 化妆包" },
      { sel: ".detail-info > p", zh: "加厚高透、一擦即净的美妆与旅行收纳袋，适合护肤品牌礼盒、机场安检便携包与零售套装。支持定制拉链配色、包边与高清丝印/UV Logo。" },
      { sel: ".spec-table tr:nth-child(1) th", zh: "材质" },
      { sel: ".spec-table tr:nth-child(1) td", zh: "0.3mm–0.5mm 高透、磨砂或幻彩 PVC / TPU" },
      { sel: ".spec-table tr:nth-child(2) th", zh: "标准尺寸" },
      { sel: ".spec-table tr:nth-child(2) td", zh: "22 × 14 × 7 cm（支持平袋、立体底、方盒型定制）" },
      { sel: ".spec-table tr:nth-child(3) th", zh: "拉链与包边" },
      { sel: ".spec-table tr:nth-child(3) td", zh: "同色系 5 号尼龙拉链、钴蓝/黑/定制色包边、金属拉头" },
      { sel: ".spec-table tr:nth-child(4) th", zh: "印刷工艺" },
      { sel: ".spec-table tr:nth-child(4) td", zh: "丝印 Logo、全彩 UV 印刷、热压凹凸标" },
      { sel: ".spec-table tr:nth-child(5) th", zh: "环保标准" },
      { sel: ".spec-table tr:nth-child(5) td", zh: "可选低气味无邻苯环保料（符合 EN71 / REACH）" },
      { sel: ".spec-table tr:nth-child(6) th", zh: "起订量 MOQ" },
      { sel: ".spec-table tr:nth-child(6) td", zh: "素包现货 1 件起 · 定制 Logo 100 件起" },
      { sel: ".spec-table tr:nth-child(7) th", zh: "交期" },
      { sel: ".spec-table tr:nth-child(7) td", zh: "打样 3 天 · 大货 7–10 个工作日" },
      { sel: ".spec-table tr:nth-child(8) th", zh: "包装方式" },
      { sel: ".spec-table tr:nth-child(8) td", zh: "独立 OPP 袋或环保散装降低耗材" }
    );
  } else if (path.includes("canvas-pouch")) {
    pageExtra.push(
      { sel: ".breadcrumb span:last-child", zh: "帆布束口袋" },
      { sel: ".detail-info .sticker", zh: "原色纯棉 · 型号 BD-CANVAS-08OZ" },
      { sel: ".detail-info h1", zh: "定制棉质帆布束口袋" },
      { sel: ".detail-info > p", zh: "可重复使用的棉布束口袋，双抽编织绳顺滑耐用。适合护肤套装、首饰、香薰、服装配件及环保礼盒包装。" },
      { sel: ".spec-table tr:nth-child(1) th", zh: "材质" },
      { sel: ".spec-table tr:nth-child(1) td", zh: "6oz / 8oz / 10oz / 12oz 原色本白或潘通定制染色棉布" },
      { sel: ".spec-table tr:nth-child(2) th", zh: "标准尺寸" },
      { sel: ".spec-table tr:nth-child(2) td", zh: "15×20cm · 20×28cm · 30×40cm（支持任意定制）" },
      { sel: ".spec-table tr:nth-child(3) th", zh: "抽绳选择" },
      { sel: ".spec-table tr:nth-child(3) td", zh: "棉绳、缎带或定制潘通色编织绳" },
      { sel: ".spec-table tr:nth-child(4) th", zh: "印刷与辅料" },
      { sel: ".spec-table tr:nth-child(4) td", zh: "丝印、热转印、刺绣、车缝织唛内标" },
      { sel: ".spec-table tr:nth-child(5) th", zh: "缝制工艺" },
      { sel: ".spec-table tr:nth-child(5) td", zh: "内部锁边加固走线，袋口穿绳通道平整耐用" },
      { sel: ".spec-table tr:nth-child(6) th", zh: "起订量 MOQ" },
      { sel: ".spec-table tr:nth-child(6) td", zh: "素包现货 1 件起 · 定制 Logo 100 件起" },
      { sel: ".spec-table tr:nth-child(7) th", zh: "交期" },
      { sel: ".spec-table tr:nth-child(7) td", zh: "打样 3 天 · 大货 7–10 个工作日" },
      { sel: ".spec-table tr:nth-child(8) th", zh: "包装方式" },
      { sel: ".spec-table tr:nth-child(8) td", zh: "平铺防潮外贸纸箱封装" }
    );
  } else if (path.includes("factory")) {
    pageExtra.push(
      { sel: ".breadcrumb span:last-child", zh: "工厂实力与设备" },
      { sel: ".stats-grid > div:nth-child(1) .stat-label", zh: "印刷与车缝车间" },
      { sel: ".stats-grid > div:nth-child(2) .stat-label", zh: "日均产能（个）" },
      { sel: ".stats-grid > div:nth-child(3) .stat-label", zh: "自有生产设备" },
      { sel: ".stats-grid > div:nth-child(4) .stat-label", zh: "准时交付率" },
      { sel: ".spec-table tbody tr:nth-child(1) td:nth-child(1)", zh: "全自动丝网印刷机" },
      { sel: ".spec-table tbody tr:nth-child(1) td:nth-child(3)", zh: "杜邦纸/PVC/帆布 1–4 色专色印刷" },
      { sel: ".spec-table tbody tr:nth-child(1) td:nth-child(4)", zh: "日产最高 8,000 次印刷" },
      { sel: ".spec-table tbody tr:nth-child(2) td:nth-child(1)", zh: "平板 UV 数码印刷机" },
      { sel: ".spec-table tbody tr:nth-child(2) td:nth-child(3)", zh: "透明 PVC 高清全彩渐变图案" },
      { sel: ".spec-table tbody tr:nth-child(2) td:nth-child(4)", zh: "1440dpi 耐刮光面效果" },
      { sel: ".spec-table tbody tr:nth-child(3) td:nth-child(1)", zh: "热烫金 / 压纹机" },
      { sel: ".spec-table tbody tr:nth-child(3) td:nth-child(3)", zh: "金、银、镭射金属光泽 Logo" },
      { sel: ".spec-table tbody tr:nth-child(3) td:nth-child(4)", zh: "精准温控不伤材质" },
      { sel: ".spec-table tbody tr:nth-child(4) td:nth-child(1)", zh: "高频 PVC 热合机" },
      { sel: ".spec-table tbody tr:nth-child(4) td:nth-child(3)", zh: "防水袋无缝热合与包边拉链" },
      { sel: ".spec-table tbody tr:nth-child(4) td:nth-child(4)", zh: "支持 0.2–0.8mm PVC/TPU" },
      { sel: ".spec-table tbody tr:nth-child(5) td:nth-child(1)", zh: "工业重机缝纫工位" },
      { sel: ".spec-table tbody tr:nth-child(5) td:nth-child(3)", zh: "提手加固、束口通道与织唛缝制" },
      { sel: ".spec-table tbody tr:nth-child(5) td:nth-child(4)", zh: "打叉加固承重测试" },
      { sel: ".four-grid .info-card:nth-child(1) h3", zh: "来料克重检测" },
      { sel: ".four-grid .info-card:nth-child(1) p", zh: "核验杜邦纸克重、PVC 透明度气味标准与帆布支数。" },
      { sel: ".four-grid .info-card:nth-child(2) h3", zh: "印刷对色校验" },
      { sel: ".four-grid .info-card:nth-child(2) p", zh: "比对潘通色号、附着力擦拭测试与 Logo 位置居中。" },
      { sel: ".four-grid .info-card:nth-child(3) h3", zh: "拉链与拉力抽检" },
      { sel: ".four-grid .info-card:nth-child(3) p", zh: "每批按 AQL 标准抽检，拉链开合 30 次与提手承重测试。" },
      { sel: ".four-grid .info-card:nth-child(4) h3", zh: "出货前拍照确认" },
      { sel: ".four-grid .info-card:nth-child(4) p", zh: "发货前发送箱数、重量与成品实拍图供买家确认。" }
    );
  } else if (path.includes("policies")) {
    pageExtra.push(
      { sel: ".breadcrumb span:last-child", zh: "政策与条款" },
      { sel: "main h1.section-title", zh: "政策说明与买家保障。" },
      { sel: "main h1.section-title + p", zh: "最近更新：2026 年 12 月。涵盖样品购买、大货定制生产与全球物流的透明条款。" },
      { sel: "#shipping .sticker", zh: "物流与售后" },
      { sel: "#shipping h3:nth-of-type(1)", zh: "生产与发货时效" },
      { sel: "#shipping ul:nth-of-type(1)", html: true, zh: "<li><strong>现货素包样品：</strong>24–48 个工作小时内发出。</li><li><strong>定制印刷样品：</strong>确认效果图后 3 个工作日内完成。</li><li><strong>大货定制订单：</strong>通常 7–10 个工作日（视数量与工艺而定）。</li>" },
      { sel: "#shipping h3:nth-of-type(2)", zh: "全球物流方式" },
      { sel: "#shipping ul:nth-of-type(2)", html: true, zh: "<li><strong>DHL / FedEx / UPS 快递：</strong>4–6 个工作日门到门直达。</li><li><strong>空派 DDP（含税双清）：</strong>8–12 个工作日。</li><li><strong>海派 DDP（1,000+ 件最划算）：</strong>25–35 天送达欧美仓库或亚马逊 FBA。</li>" },
      { sel: "#shipping h3:nth-of-type(3)", zh: "样品抵扣与售后保障" },
      { sel: "#shipping p", html: true, zh: "首笔满 500 件大货订单可 <strong>100% 抵扣样品费</strong>。定制印刷产品开工后不支持无理由退换；如收到后存在印错、尺寸偏差或运输破损，请在签收 <strong>7 天内</strong>拍照联系我们，免费重做或退款。" },
      { sel: "#privacy .sticker", zh: "数据安全" },
      { sel: "#privacy p:first-of-type", zh: "我们仅收集你在询盘、拿样或下单表单中主动提交的联系与订单信息（姓名、邮箱、WhatsApp、收货地址与自愿上传的 Logo 图稿）。" },
      { sel: "#privacy h3:nth-of-type(1)", zh: "我们如何使用这些信息" },
      { sel: "#privacy ul", html: true, zh: "<li>用于制作报价单、数字效果图与形式发票。</li><li>用于回复你的咨询并安排样品或大货发货。</li><li>通过匿名统计（如 Google Analytics）持续优化网站体验。</li>" },
      { sel: "#privacy h3:nth-of-type(2)", zh: "图稿与商业机密保护" },
      { sel: "#privacy p:nth-of-type(2)", zh: "所有上传的品牌 Logo 与设计图稿知识产权均归你所有，我们绝不向第三方出售客户数据或泄露客户设计。" },
      { sel: "#terms .sticker", zh: "商业条款" },
      { sel: "#terms h3:nth-of-type(1)", zh: "效果图确认与允许色差" },
      { sel: "#terms p:nth-of-type(1)", zh: "大货开印前我们都会提供数字效果图供你书面确认。因材质肌理与屏幕色差产生的 ±5% 轻微色差属于包装印刷行业常规范围。" },
      { sel: "#terms h3:nth-of-type(2)", zh: "付款方式" },
      { sel: "#terms ul", html: true, zh: "<li><strong>样品与现货单：</strong>100% 预付（支持 Stripe、PayPal 或对公转账）。</li><li><strong>大货定制单：</strong>30%–50% 订金排产，出货前发质检照片确认后付尾款。</li>" },
      { sel: "#terms h3:nth-of-type(3)", zh: "大货数量公差" },
      { sel: "#terms p:nth-of-type(2)", zh: "按行业标准，定制大货允许 ±3% 的溢短装，最终按实际出货数量结算。" }
    );
  }

  // Merge extra subpage translations
  selectorTranslations.push(...pageExtra);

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

    // Update cart button text carefully without wiping badge (works on both home and subpages)
    const cartBtn = document.getElementById("btn-open-cart") || document.querySelector('.header-actions a[aria-label="View cart on home page"]');
    const badge = document.getElementById("cart-count");
    if (cartBtn && badge) {
      const countVal = badge.textContent;
      cartBtn.innerHTML = `${isZh ? "购物袋" : "Cart"} <span class="cart-badge" id="cart-count">${countVal}</span>`;
    }

    // Re-render dynamic calculator & cart labels if present
    document.dispatchEvent(new CustomEvent("bagdrop:langchange", { detail: { lang } }));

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
