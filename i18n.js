/* BAGDROP. — Complete Site-Wide EN / ZH Dictionary Engine (TreeWalker Exact Text Match)
 * - Zero brittle nth-of-type selectors: works identically on /factory, /factory.html, mobile & desktop
 * - Covers all 6 HTML pages (<title>, nav, hero, cards, calculator, print floor, factory, policies, footer)
 * - Supports ?lang=zh direct link & localStorage persistence ("bagdrop_lang")
 */
(function () {
  const LANG_KEY = "bagdrop_lang";

  const DICT = {
    // Titles
    "BAGDROP. — Factory-Direct Custom Tyvek Tote Bags, PVC Cosmetic Bags & Canvas Drawstring Pouches": "BAGDROP. — 源头工厂直供杜邦纸手提袋、PVC 化妆包与帆布束口袋",
    "About Our Print Factory & Equipment — BAGDROP.": "关于我们的包装印刷工厂与设备实力 — BAGDROP.",
    "Custom DuPont™ Tyvek® Tote Bags Wholesale | From $0.85/pc — BAGDROP.": "定制 DuPont™ Tyvek® 杜邦纸手提袋批发 | 低至 $0.85/个 — BAGDROP.",
    "Custom Clear PVC Cosmetic Bags Wholesale | From $0.48/pc — BAGDROP.": "定制透明 PVC 化妆包批发 | 低至 $0.48/个 — BAGDROP.",
    "Custom Cotton Canvas Drawstring Pouches Wholesale | From $0.42/pc — BAGDROP.": "定制棉质帆布束口袋批发 | 低至 $0.42/个 — BAGDROP.",
    "Shipping, Returns, Privacy Policy & Terms — BAGDROP.": "物流退换货、隐私政策与服务条款 — BAGDROP.",

    // Ticker
    "FACTORY DIRECT · ZERO MARKUP": "源头工厂直供 · 零中间商加价",
    "TYVEK® TOTES FROM $0.85 / PC": "杜邦纸手提袋低至 $0.85 / 个",
    "CLEAR PVC BAGS FROM $0.48 / PC": "透明 PVC 化妆包低至 $0.48 / 个",
    "CANVAS POUCHES FROM $0.42 / PC": "帆布束口袋低至 $0.42 / 个",
    "MOQ 1 PC SAMPLE · 10,000+ BULK": "1 件起拿样 · 10,000+ 大货定制",
    "FREE 24H DIGITAL PROOF": "24 小时免费出效果图",
    "WORLDWIDE DDP SHIPPING": "全球 120+ 国家 DDP 包税直达",
    "REACH / EN71 SAFE PVC FILM": "符合 REACH / EN71 环保 PVC 料",
    "6OZ–12OZ NATURAL COTTON": "6oz–12oz 原色纯棉帆布",
    "IN-HOUSE PRINTING & STITCHING": "自有印刷与车缝车间",
    "100% QC CHECK BEFORE PACKING": "装箱前 100% 全检品控",
    "BOOK A LIVE VIDEO FACTORY TOUR": "支持预约实时视频验厂",
    "DIRECT FROM WENZHOU, CHINA": "中国温州源头直供",

    // Nav & Header & Breadcrumb
    "All Bags": "全部产品",
    "Factory": "工厂实力",
    "Factory Tour": "工厂实力",
    "Price Calc": "在线算价",
    "Price Calculator": "在线算价器",
    "Printing": "印刷工艺",
    "Print Finishes": "印刷工艺",
    "FAQ": "常见问题",
    "Policies": "政策条款",
    "News": "新闻资讯",
    "All News": "全部动态",
    "News & Case Studies": "新闻与案例",
    "News & Case Studies.": "新闻与案例中心。",
    "Latest News & Case Studies.": "最新动态与出货案例。",
    "SEO & Factory Updates": "行业资讯 · 保持网站活跃",
    "View All News →": "查看全部动态 →",
    "Manage / Post News →": "进入后台发布文章 →",
    "Admin CMS": "管理后台",
    "News, Case Studies & Print Guides — BAGDROP.": "新闻动态、出货案例与印刷指南 — BAGDROP.",
    "Article — BAGDROP.": "文章详情 — BAGDROP.",
    "Article": "文章详情",
    "Shipping": "物流说明",
    "Privacy": "隐私政策",
    "Shipping & Policies": "物流与条款",
    "Get Custom Quote →": "获取定制报价 →",
    "Get Quote": "获取报价",
    "Get Bulk Quote": "获取大货报价",
    "Cart": "购物袋",
    "Home": "首页",
    "Back to Home": "返回首页",
    "Products": "产品",
    "Factory & Equipment": "工厂实力与设备",
    "Policies & Legal": "政策与条款",

    // Hero
    "★ Direct Print Floor · Built for Brands": "★ 源头直印车间 · 专为品牌打造",
    "Crinkly. Tough.": "挺括 · 耐撕防水",
    "Direct.": "直供。",
    "Retail-grade": "零售级品质",
    "DuPont™ Tyvek® tote bags": "DuPont™ Tyvek® 杜邦纸手提袋",
    "printed straight on our own floor — starting at": "自有印刷车间直出 — 大货低至",
    "with zero middleman markup. Order 1 blank sample or scale to 10,000+ with your logo.": "，零中间商差价。支持 1 件现货拿样，也支持 10,000+ 定制 Logo 批发。",
    "Calculate My Price →": "立即在线算价 →",
    "Order $2.90 Sample": "下单 $2.90 样品",
    "✓ 1,000+ pcs = $0.85": "✓ 1,000+ 个 = $0.85",
    "✓ 3-Day Physical Sample": "✓ 3 天实物出样",
    "✓ 24h Digital Proof": "✓ 24 小时免费效果图",
    "Core Factory Lineup": "核心主推产品线",
    "Tyvek® · Clear PVC · Cotton Canvas": "杜邦纸手提袋 · 透明 PVC · 棉帆布束口袋",
    "Up to 45% Off": "最高省 45%",
    "Tyvek · 100+": "杜邦纸 · 100+",
    "Tyvek · 500+": "杜邦纸 · 500+",
    "Tyvek · 1,000+": "杜邦纸 · 1,000+",

    // Price units
    "$0.42 / pc": "$0.42 / 个",
    "$0.48 / pc": "$0.48 / 个",
    "$0.58 / pc": "$0.58 / 个",
    "$0.68 / pc": "$0.68 / 个",
    "$0.85 / pc": "$0.85 / 个",
    "$0.85/pc": "$0.85/个",
    "$0.95 / pc": "$0.95 / 个",
    "$1.15 / pc": "$1.15 / 个",
    "$1.50 / pc": "$1.50 / 个",
    "$1.65 / pc": "$1.65 / 个",
    "$1.80 / pc": "$1.80 / 个",
    "$2.90 / pc": "$2.90 / 个",
    "From $0.42/pc": "低至 $0.42/个",
    "From $0.48/pc": "低至 $0.48/个",
    "From $0.85/pc": "低至 $0.85/个",
    "1–99 pcs": "1–99 个",
    "100+ pcs": "100+ 个",
    "500+ pcs": "500+ 个",
    "1,000+ pcs": "1,000+ 个",
    "1,000 pcs": "1,000 个",

    // Stats bands (Home + Factory)
    "45% LESS": "省 45%",
    "Vs. Trading Agents": "对比传统贸易商",
    "MOQ 1 PC": "1 件起订",
    "Sample or Bulk": "现货拿样或大货",
    "3 DAYS": "3 天",
    "Sample Turnaround": "实物打样周期",
    "Countries Shipped": "全球发货国家",
    "Print & Stitch Floor": "印刷与车缝车间",
    "Bags / Day Capacity": "日均产能（个）",
    "38 Sets": "38 台/套",
    "In-House Machines": "自有生产设备",
    "On-Time Dispatch": "准时交付率",

    // Home Products Section
    "Direct Catalog": "源头直供产品目录",
    "Pick Your Bag. Real Tiered Pricing.": "选好包型，透明阶梯报价。",
    "Get 3-Bag Sample Kit ($9.90)": "3 款样品套装 ($9.90)",
    "★ Flagship · Most Popular": "★ 主推爆款 · 最受欢迎",
    "★ Flagship": "★ 主推爆款",
    "108g/㎡ DuPont™": "108g/㎡ 杜邦纸",
    "Tyvek® Tote Bag": "Tyvek® 杜邦纸手提袋",
    "Tyvek Tote Bag": "Tyvek 杜邦纸手提袋",
    "DuPont™ Tyvek® Totes": "杜邦纸手提袋",
    "Waterproof, featherlight, tactile paper-crinkle feel. Built for retail launches, pop-ups & brand merch.": "防水、轻盈、自带高级褶皱纸感，适合品牌上新、快闪活动与潮流周边。",
    "View Specs →": "查看规格 →",
    "Add Sample ($2.90)": "加购样品 ($2.90)",
    "Bulk Quote": "大货询价",
    "Clear & Waterproof": "高透防水",
    "0.3–0.5mm PVC": "0.3–0.5mm PVC",
    "Clear PVC Cosmetic Bag": "透明 PVC 化妆包",
    "Clear PVC Cosmetic Bags": "透明 PVC 化妆包",
    "PVC Cosmetic Bag": "PVC 化妆包",
    "Heavy-duty crystal-clear PVC with smooth zippers, custom color piping & crisp silkscreen logos.": "加厚高透环保 PVC，顺滑拉链、定制配色包边与高清丝印 Logo。",
    "Add Sample ($1.80)": "加购样品 ($1.80)",
    "Unbleached Cotton": "原色纯棉",
    "6oz–12oz Canvas": "6oz–12oz 帆布",
    "Canvas Drawstring Pouch": "帆布束口袋",
    "Canvas Drawstring Pouches": "帆布束口袋",
    "Canvas Drawstring": "帆布束口袋",
    "Soft woven cotton with durable braided cords. Ideal for skincare, jewelry, apparel & gift sets.": "柔软棉麻肌理搭配耐磨编织抽绳，适合护肤、饰品、服装与礼盒包装。",
    "Add Sample ($1.50)": "加购样品 ($1.50)",

    // Calculator
    "No Guesswork · Live Math": "透明算账 · 实时阶梯价",
    "Instant Price Calculator": "在线实时算价器",
    "Adjust specs and quantity to unlock wholesale factory tiers immediately. Ready to move? Add straight to cart or lock your quote with artwork.": "滑动数量或切换工艺，立刻解锁出厂批发价。满意可直接加入购物袋或上传图稿锁定报价。",
    "1. Choose Product": "1. 选择产品",
    "2. Size": "2. 选择尺寸",
    "Standard (Included)": "标准尺寸（含）",
    "Large (+$0.18/pc)": "大号 (+$0.18/个)",
    "Custom Size (+$0.25/pc)": "定制尺寸 (+$0.25/个)",
    "3. Logo Printing": "3. Logo 印刷工艺",
    "1-Color Screen Print (+$0.10)": "单色丝印 (+$0.10)",
    "Full-Color Print (+$0.28)": "全彩印刷 (+$0.28)",
    "Blank / No Print ($0)": "素包不印 ($0)",
    "4. Quantity": "4. 采购数量",
    "Tier: 1,000+ Bulk": "档位：1,000+ 大货批发",
    "Live Factory Estimate": "工厂实时估价单",
    "SAVE 45%": "省 45%",
    "Estimated Unit Price": "预估出厂单价",
    "Product": "产品",
    "Size / Print": "尺寸 / 工艺",
    "Standard · 1-Color": "标准尺寸 · 单色丝印",
    "Quantity": "数量",
    "Lead Time": "预计交期",
    "7–10 days": "7–10 天",
    "Est. Savings vs. Market": "对比市场约省",
    "TOTAL": "预估总价",
    "Add This Config to Cart": "将此配置加入购物袋",
    "Lock Quote & Send Artwork (RFQ)": "锁定报价并上传图稿（RFQ）",
    "* Final shipping & exact print setup confirmed within 2 hours.": "* 最终运费与制版细节将于 2 小时内由专员确认。",

    // Printing Section
    "In-House Print Floor": "自有印刷车间",
    "Print Finishes You Can Feel.": "看得见、摸得到的印刷工艺。",
    "Lowest Cost": "超高性价比",
    "Silkscreen Print": "丝网印刷",
    "Crisp solid Pantone inks on Tyvek, PVC & canvas. Best value for 1–3 color logos.": "专色油墨边缘锐利，杜邦纸/PVC/帆布通用，1–3 色 Logo 最划算。",
    "Photo Sharp": "照片级清晰",
    "Full-Color UV / Heat": "全彩 UV / 热转印",
    "Vibrant gradients and complex artwork. Zero color limit, scratch-resistant finish.": "渐变与复杂图案无色数限制，耐磨耐刮，色彩饱满。",
    "Standout": "质感吸睛",
    "Foil & Metallic": "烫金 / 金属光泽",
    "Reflective gold or silver logo pop that gives factory-direct bags a luxury finish.": "金银及镭射反光工艺，让出厂价包装袋也能做出大牌高级感。",
    "Custom Trim": "专属辅料",
    "Woven Labels & Pulls": "织唛与定制拉链头",
    "Sewn interior labels, barcode hangtags & color-matched zippers or drawstrings.": "可定制车缝内标、条码吊牌、潘通色拉链与抽绳细节。",

    // 4-Step Process
    "Fast & Simple": "简单高效",
    "Idea to Doorstep in 4 Steps.": "4 步从想法到收货。",
    "Pick Bag & Qty": "选包型与数量",
    "Grab blank ready-to-ship samples or lock bulk pricing using our live calculator.": "现货素包直接拿样，或用在线算价器锁定大货阶梯价。",
    "Upload Your Logo": "上传 Logo 图稿",
    "Attach AI, PDF, EPS, or PNG right inside our RFQ form — or go blank for instant dispatch.": "在询盘弹窗直接拖拽上传 AI / PDF / EPS / PNG 文件，或选素包极速发货。",
    "Free Digital Proof": "免费出效果图",
    "Approve your mockup within 24 hours. Physical sample ready in 3 days if you want to test it.": "24 小时内发你数字排版确认；需看实物 3 天内寄出打样。",
    "Produce & Ship": "品控发货全球",
    "QC-checked, packed flat to cut freight cost, shipped via DHL, Air or Sea DDP worldwide.": "出货前全检拍照，平铺装箱省运费，支持 DHL / 空海派 DDP。",

    // Reviews
    "Verified Buyers": "真实买家评价",
    "Real Brands. Real Savings.": "真实品牌，真实省钱。",
    "“We ordered 2,000 Tyvek totes for our LA pop-up. Cut our previous vendor cost by 40% and the crisp print looked straight out of a flagship store.”": "“我们在洛杉矶快闪活动订了 2,000 个杜邦纸袋，成本比之前的供应商低了 40%，印刷质感像大牌门店直出。”",
    "“Ordered 1 sample PVC bag first, got it in 4 days, then scaled to 5,000 pcs with custom cobalt zippers. Super fast responses.”": "“先买 1 个透明 PVC 样品 4 天就到了，后面直接加单 5,000 个定制钴蓝拉链，客服回复超级快。”",
    "“Transparent tiered pricing right on the page saved us days of back-and-forth emails. Canvas pouches arrived spotless and on schedule.”": "“网页上直接标明阶梯价，省了我们好几天邮件来回沟通，帆布束口袋做工非常干净。”",
    "— Maya K., Founder · Kora Apparel (USA)": "— Maya K.，创始人 · Kora Apparel（美国）",
    "— Liam T., Operations · DewSkin Beauty (UK)": "— Liam T.，运营负责人 · DewSkin Beauty（英国）",
    "— Jonas R., Procurement · NordEvent (DE)": "— Jonas R.，采购经理 · NordEvent（德国）",

    // FAQ
    "Got Questions?": "常见疑问",
    "Quick Answers.": "快速解答。",
    "What is the minimum order quantity (MOQ)?": "起订量（MOQ）是多少？",
    "For blank stock bags,": "现货素包",
    "MOQ is just 1 piece": "1 件起订",
    "so you can test material quality before scaling. For custom logo printing, MOQ starts at": "，方便你先测试材质手感；定制 Logo 印刷一般",
    "100 pieces": "100 件起订",
    "(ask us about rush 50-pc pilot runs).": "（加急可沟通 50 件小单试跑）。",
    "Is the sample fee refundable?": "样品费后面可以退吗？",
    "Yes! Order any single sample or the": "可以！购买单件样品或",
    "3-Bag Sample Kit ($9.90)": "3 款样品套装 ($9.90)",
    "and we'll credit 100% of the sample cost back on your first bulk order of 500+ pieces.": "，首笔满 500 件大货订单可直接 100% 抵扣样品费。",
    "How do you keep prices lower without sacrificing quality?": "为什么你们价格低这么多，还能保品质？",
    "We print, cut, and stitch directly in-house with zero trading middlemen. Bulk material sourcing for Tyvek®, PVC film, and raw cotton lets us pass 35–45% savings straight to your brand.": "自有印刷、裁剪和车缝车间，零贸易商中间加价。杜邦纸、PVC 膜和原棉均大批量直采，直接把 35–45% 成本差价让利给品牌方。",
    "Can you ship worldwide with taxes included (DDP)?": "支持全球包税双清（DDP）发货吗？",
    "Yes — we ship to 120+ countries via DHL/FedEx Express (4–6 days), Air DDP (8–12 days), or Sea DDP (25–35 days) right to your warehouse or Amazon FBA center.": "支持！覆盖 120+ 国家，可选 DHL/FedEx 快递（4–6 天）、空派 DDP（8–12 天）或海派 DDP（25–35 天）直达仓库或亚马逊 FBA。",

    // Bottom CTA & Footer
    "2-Hour Response Guarantee": "2 小时极速响应承诺",
    "Ready to Cut Packaging Cost": "准备把包装成本直接砍掉",
    "by": "",
    "Up to 45%?": "最高 45%？",
    "Lock in direct factory pricing today — upload your logo for a free digital mockup or order a sample kit right now.": "立刻锁定工厂直供价 — 上传你的 Logo 获取免费效果图，或直接拍一套样品上手感受。",
    "Get Instant Quote": "获取即时报价",
    "Order Sample Kit ($9.90)": "拍样品套装 ($9.90)",
    "Order Sample Kit": "下单样品套装",
    "WhatsApp Direct": "WhatsApp 直连",
    "WhatsApp Fast Quote": "WhatsApp 快速询价",
    "Factory-direct custom packaging & printing for global brands, e-commerce sellers, and event teams.": "面向全球品牌、跨境卖家与活动机构的源头包装印刷定制工厂。",
    "Factory-direct custom packaging & printing for global brands.": "面向全球品牌的源头包装印刷定制工厂。",
    "Company & Policies": "公司与条款",
    "Direct Contact": "直接联系",
    "Live Price Calculator": "在线实时算价器",
    "Shipping & Returns": "物流与退换货政策",
    "Privacy Policy": "隐私政策",
    "Terms of Service": "服务条款",
    "Email:": "邮箱：",
    "Hours: Mon–Sat · 2-Hour Avg Reply": "时间：周一至周六 · 平均 2 小时回复",
    "© 2026 BAGDROP. All rights reserved.": "© 2026 BAGDROP. 保留所有权利。",
    "Tyvek® Tote Bags · PVC Cosmetic Bags · Canvas Drawstring Bags": "杜邦纸手提袋 · 透明 PVC 化妆包 · 帆布束口袋",

    // Cart & Modal
    "Your Cart": "我的购物袋",
    "Estimated Subtotal": "预估小计",
    "Submit Order / Payment Link →": "提交订单 / 获取付款链接 →",
    "Convert Cart to Bulk RFQ": "将购物袋转为大货询盘",
    "Fast Factory Quote & Samples": "工厂快速报价 & 申请拿样",
    "Bulk Quote (RFQ)": "大货询盘（RFQ）",
    "Request Sample": "申请样品",
    "Your Name *": "你的称呼 *",
    "Email / WhatsApp *": "邮箱 / WhatsApp *",
    "Estimated Qty": "预估数量",
    "Upload Logo / Artwork (Optional)": "上传 Logo / 图稿（可选）",
    "Drop artwork here or click to browse": "拖拽图稿到此处，或点击选择文件",
    "Accepts .AI, .PDF, .EPS, .SVG, .PNG, .JPG (Max 25 MB)": "支持 .AI / .PDF / .EPS / .SVG / .PNG / .JPG（最大 25 MB）",
    "Printing / Size / Target Date": "印刷要求 / 尺寸 / 期望交期",
    "Send RFQ & Get 2-Hour Quote →": "发送询盘，2 小时内回复报价 →",

    // Detail Pages (Tyvek / PVC / Canvas)
    "★ Flagship SKU · BD-TYVEK-108": "★ 主推爆款 · 型号 BD-TYVEK-108",
    "Custom DuPont™ Tyvek® Tote Bag": "定制 DuPont™ Tyvek® 杜邦纸手提袋",
    "Ultra-lightweight spunbond HDPE material that feels like crisp paper, resists water and tearing, and folds flat to cut global freight costs. Engineered for retail launches, trade shows, and D2C brand packaging.": "超轻高密度聚乙烯材料，自带挺括纸感、防水耐撕，可平铺折叠大幅节省国际运费。专为品牌发布、快闪活动及 D2C 包装打造。",
    "Waterproof & Glossy · BD-PVC-040": "高透防水 · 型号 BD-PVC-040",
    "Custom Clear PVC Cosmetic Bag": "定制透明 PVC 化妆包",
    "Crystal-clear, wipe-clean cosmetic and travel pouches built for beauty brands, skincare bundles, and TSA-friendly retail sets. Custom zipper colors, piped seams, and sharp UV or silkscreen logos.": "加厚高透、一擦即净的美妆与旅行收纳袋，适合护肤品牌礼盒、机场安检便携包与零售套装。支持定制拉链配色、包边与高清丝印/UV Logo。",
    "Unbleached Cotton · BD-CANVAS-08OZ": "原色纯棉 · 型号 BD-CANVAS-08OZ",
    "Custom Canvas Drawstring Pouch": "定制棉质帆布束口袋",
    "Reusable woven cotton pouches with smooth double-pull braided cords. Ideal for skincare kits, jewelry, candles, apparel accessories, and eco-conscious retail gift packaging.": "可重复使用的棉布束口袋，双抽编织绳顺滑耐用。适合护肤套装、首饰、香薰、服装配件及环保礼盒包装。",
    "Configure & Lock Quote →": "去算价器配置并锁价 →",
    "Material": "材质",
    "Standard Size": "标准尺寸",
    "Handle Options": "提手选择",
    "Printing Methods": "印刷工艺",
    "Printing & Branding": "印刷与辅料",
    "Inner Lining / Pocket": "内衬/配件",
    "MOQ": "起订量 (MOQ)",
    "Zipper & Trim": "拉链与包边",
    "Safety Standard": "环保标准",
    "Cord Options": "抽绳选择",
    "Stitching": "缝制工艺",
    "Lead Time": "交期",
    "Packing": "包装方式",
    "Genuine DuPont™ Tyvek® 1056D / 1082D (42g–108g/㎡)": "正品 DuPont™ Tyvek® 1056D / 1082D（42g–108g/㎡）",
    "38 × 40 × 10 cm (Custom dimensions supported)": "38 × 40 × 10 cm（支持任意尺寸定制）",
    "Black/white cotton webbing, Tyvek strap, or reinforced cross-stitch": "黑白棉织带、同材质杜邦纸提手、十字加固车缝",
    "1–4 color silkscreen, full-color UV/heat transfer, metallic foil stamp": "1–4 色丝印、全彩 UV/热转印、金属烫金",
    "Optional kraft paper lining, magnetic snap, or interior zip pocket": "可选牛皮纸内衬、磁吸暗扣或内侧拉链暗袋",
    "1 pc blank stock · 100 pcs custom logo printing": "素包现货 1 件起 · 定制 Logo 100 件起",
    "Sample: 3 days · Bulk production: 7–10 business days": "打样 3 天 · 大货 7–10 个工作日",
    "100 pcs / export carton, flat-packed for lowest air/sea freight": "100 个/外贸箱，平铺装箱降低空海运费",
    "0.3mm–0.5mm Transparent, Frosted, or Holographic PVC / TPU": "0.3mm–0.5mm 高透、磨砂或幻彩 PVC / TPU",
    "22 × 14 × 7 cm (Flat, gusseted, or box-shape options)": "22 × 14 × 7 cm（支持平袋、立体底、方盒型定制）",
    "Color-matched #5 nylon zipper, cobalt/black/custom piping, metal pull": "同色系 5 号尼龙拉链、钴蓝/黑/定制色包边、金属拉头",
    "Silkscreen logo, full-color UV print, embossed heat-seal patch": "丝印 Logo、全彩 UV 印刷、热压凹凸标",
    "Low-odor, phthalate-free film available (EN71 / REACH compliant)": "可选低气味无邻苯环保料（符合 EN71 / REACH）",
    "Individual polybag or bulk-packed to reduce packaging waste": "独立 OPP 袋或环保散装降低耗材",
    "6oz / 8oz / 10oz / 12oz natural unbleached or custom-dyed cotton": "6oz / 8oz / 10oz / 12oz 原色本白或潘通定制染色棉布",
    "15 × 20 cm · 20 × 28 cm · 30 × 40 cm (Custom sizes available)": "15×20cm · 20×28cm · 30×40cm（支持任意定制）",
    "Cotton rope, satin ribbon, or custom Pantone braided cord": "棉绳、缎带或定制潘通色编织绳",
    "Silkscreen print, heat transfer, embroidery, sewn woven labels": "丝印、热转印、刺绣、车缝织唛内标",
    "Reinforced overlock inner seams with neat top drawstring channel": "内部锁边加固走线，袋口穿绳通道平整耐用",
    "Flat-packed in moisture-resistant master cartons": "平铺防潮外贸纸箱封装",
    "More Factory SKUs": "更多工厂直供产品",
    "Pair With Matching Packaging.": "搭配更多热销包装袋。",
    "Tour Our Print Floor →": "查看印刷车间实力 →",
    "0.3–0.5mm heavy-duty transparent PVC with cobalt blue zipper trim.": "0.3–0.5mm 加厚高透 PVC，配钴蓝定制拉链包边。",
    "6oz–12oz cotton canvas with braided cords and woven brand patches.": "6oz–12oz 纯棉帆布，配编织抽绳与织唛标。",
    "Waterproof paper-crinkle totes built for retail launches and merch.": "防水褶皱纸感手提袋，专为品牌上新与周边打造。",
    "View Tyvek Details →": "查看杜邦纸袋详情 →",
    "View PVC Details →": "查看 PVC 包详情 →",
    "View Canvas Details →": "查看帆布袋详情 →",

    // Factory Page
    "Verified In-House Manufacturer": "源头直产 · 实力可验",
    "Built to Prove Quality, Not Just Promise It.": "用实力证明品质，而不只是口头承诺。",
    "Book Video Factory Tour": "预约 10 分钟视频验厂",
    "Production Lineup": "自有产线配置",
    "Key Equipment List.": "核心设备清单。",
    "Equipment Type": "核心设备类型",
    "Units": "台数",
    "Primary Use": "主要用途",
    "Max Output / Spec": "产能 / 规格",
    "Automatic Silkscreen Press": "全自动丝网印刷机",
    "1–4 color crisp Pantone logos on Tyvek, PVC & canvas": "杜邦纸/PVC/帆布 1–4 色专色印刷",
    "Up to 8,000 impressions / day": "日产最高 8,000 次印刷",
    "Flatbed UV Digital Printer": "平板 UV 数码印刷机",
    "Full-color gradients & photo-sharp prints on clear PVC": "透明 PVC 高清全彩渐变图案",
    "1440 dpi scratch-resistant finish": "1440dpi 耐刮光面效果",
    "Hot Foil Stamping Machine": "热烫金 / 压纹机",
    "Metallic gold, silver & holographic logo embossing": "金、银、镭射金属光泽 Logo",
    "Precision temperature control": "精准温控不伤材质",
    "High-Frequency PVC Welder": "高频 PVC 热合机",
    "Clean seam sealing & zipper piping for waterproof bags": "防水袋无缝热合与包边拉链",
    "0.2mm–0.8mm PVC / TPU film": "支持 0.2–0.8mm PVC/TPU",
    "Industrial Sewing Stations": "工业重机缝纫工位",
    "Handle reinforcement, drawstring channels & woven labels": "提手加固、束口通道与织唛缝制",
    "Box-X stitch weight-tested": "打叉加固承重测试",
    "Zero-Surprise Quality": "严控品质标准",
    "4-Stage QC Inspection.": "4 步全流程质检。",
    "Raw Material Check": "来料克重检测",
    "Verify Tyvek GSM weight, PVC clarity & odor standard, and cotton canvas weave density.": "核验杜邦纸克重、PVC 透明度气味标准与帆布支数。",
    "Print Proof Match": "印刷对色校验",
    "Pantone color check, ink adhesion rub test, and logo alignment against approved mockup.": "比对潘通色号、附着力擦拭测试与 Logo 位置居中。",
    "Stitch & Zip Test": "拉链与拉力抽检",
    "Pull-test handles and cycle zippers 30 times on random AQL samples from every batch.": "每批按 AQL 标准抽检，拉链开合 30 次与提手承重测试。",
    "Pre-Ship Photos": "出货前拍照确认",
    "We send carton count, weight, and finished bag photos via email/WhatsApp before dispatch.": "发货前发送箱数、重量与成品实拍图供买家确认。",

    // Policies Page
    "Policies & Buyer Protection.": "政策说明与买家保障。",
    "Last updated: December 2026. Transparent terms for sample purchases, custom wholesale production, and international shipping.": "最近更新：2026 年 12 月。涵盖样品购买、大货定制生产与全球物流的透明条款。",
    "Logistics & Warranty": "物流与售后",
    "Shipping & Returns Policy": "物流与退换货政策",
    "Production & Dispatch Times": "生产与发货时效",
    "Blank Stock Samples:": "现货素包样品：",
    "Dispatched within 24–48 business hours.": "24–48 个工作小时内发出。",
    "Custom Printed Samples:": "定制印刷样品：",
    "Ready in 3 business days after artwork proof approval.": "确认效果图后 3 个工作日内完成。",
    "Bulk Custom Orders:": "大货定制订单：",
    "Typically 7–10 business days depending on quantity and finish.": "通常 7–10 个工作日（视数量与工艺而定）。",
    "Worldwide Shipping Methods": "全球物流方式",
    "DHL / FedEx / UPS Express:": "DHL / FedEx / UPS 快递：",
    "4–6 business days door-to-door.": "4–6 个工作日门到门直达。",
    "Air Freight DDP (Taxes Included):": "空派 DDP（含税双清）：",
    "8–12 business days.": "8–12 个工作日。",
    "Sea Freight DDP (Best Value for 1,000+ pcs):": "海派 DDP（1,000+ 件最划算）：",
    "25–35 days to US/EU warehouses or Amazon FBA.": "25–35 天送达欧美仓库或亚马逊 FBA。",
    "Sample Credit & Defect Protection": "样品抵扣与售后保障",
    "Sample fees are": "样品费在首笔满 500 件大货订单可",
    "100% credited back": "100% 全额抵扣",
    "on your first custom bulk order of 500+ pieces. Because custom-printed bags are made to your brand artwork, they are non-refundable once production starts; however, if any unit arrives with a printing error, sizing defect, or transit damage, report it with photos within": "。因定制印刷产品按你的品牌图稿专产，开印后不支持无理由退换；如签收后发现印错、尺寸偏差或运输破损，请在",
    "7 days of delivery": "签收 7 天内",
    "for a free reprint or refund.": "拍照联系我们，免费重做或退款。",
    "Data Protection": "数据安全",
    "We collect only the contact and order information you voluntarily submit through our quote, sample, or checkout forms (such as name, email address, WhatsApp number, shipping address, and optional logo artwork files).": "我们仅收集你在询盘、拿样或下单表单中主动提交的联系与订单信息（姓名、邮箱、WhatsApp、收货地址与自愿上传的 Logo 图稿）。",
    "How We Use Your Information": "我们如何使用这些信息",
    "To prepare pricing estimates, digital proofs, and shipping invoices.": "用于制作报价单、数字效果图与形式发票。",
    "To respond to customer inquiries and fulfill sample or bulk orders.": "用于回复你的咨询并安排样品或大货发货。",
    "To improve site performance using anonymized analytics (e.g., Google Analytics).": "通过匿名统计（如 Google Analytics）持续优化网站体验。",
    "Artwork Confidentiality": "图稿与商业机密保护",
    "All uploaded brand logos and artwork files remain your intellectual property. We never sell customer data or share confidential designs with third parties.": "所有上传的品牌 Logo 与设计图稿知识产权均归你所有，我们绝不向第三方出售客户数据或泄露客户设计。",
    "To request access or deletion of your data, email": "如需查询或删除你的数据，请发邮件至",
    "Commercial Terms": "商业条款",
    "Artwork Approval & Color Variance": "效果图确认与允许色差",
    "Before bulk printing, we provide a digital mockup for written approval. Minor color variance (up to ±5% due to material texture or screen calibration) is standard in packaging manufacturing.": "大货开印前我们都会提供数字效果图供你书面确认。因材质肌理与屏幕色差产生的 ±5% 轻微色差属于包装印刷行业常规范围。",
    "Payment Terms": "付款方式",
    "Samples & Stock Orders:": "样品与现货单：",
    "100% prepaid via Stripe, PayPal, or wire transfer.": "100% 预付（支持 Stripe、PayPal 或对公转账）。",
    "Custom Bulk Orders:": "大货定制单：",
    "30%–50% deposit before production, balance prior to dispatch after pre-shipment QC photos are approved.": "30%–50% 订金排产，出货前发质检照片确认后付尾款。",
    "Quantity Tolerance": "大货数量公差",
    "For custom bulk runs, an industry-standard over/under quantity tolerance of ±3% applies, billed strictly to actual shipped count.": "按行业标准，定制大货允许 ±3% 的溢短装，最终按实际出货数量结算。"
  };

  // Remember original English strings per text node
  const origText = new WeakMap();
  const origTitle = document.title;

  function norm(s) {
    return (s || "").replace(/\s+/g, " ").trim();
  }

  function applyLang(lang) {
    const isZh = lang === "zh";
    document.documentElement.lang = isZh ? "zh-CN" : "en";

    // Document <title>
    const titleKey = norm(origTitle);
    document.title = isZh && DICT[titleKey] ? DICT[titleKey] : origTitle;

    // Walk every text node in body (skip scripts & styles)
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const tag = node.parentElement && node.parentElement.tagName;
        if (!tag || tag === "SCRIPT" || tag === "STYLE") return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    let node;
    while ((node = walker.nextNode())) {
      if (!origText.has(node)) {
        origText.set(node, node.nodeValue);
      }
      const rawEn = origText.get(node);
      const key = norm(rawEn);
      if (!key) continue;

      if (isZh && Object.prototype.hasOwnProperty.call(DICT, key)) {
        const leading = rawEn.match(/^\s*/)[0];
        const trailing = rawEn.match(/\s*$/)[0];
        node.nodeValue = leading + DICT[key] + trailing;
      } else if (!isZh) {
        node.nodeValue = rawEn;
      }
    }

    // Update toggle buttons
    document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
      btn.textContent = isZh ? "EN" : "中文";
      btn.setAttribute("aria-label", isZh ? "Switch to English" : "切换为中文");
    });

    // Notify dynamic calculator & cart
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
