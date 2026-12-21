/* BAGDROP. — Default Fallback Configuration
 * 全站运行时优先读取云端 /api/site（即后台保存的数据）。
 * 本文件仅作为接口不可用时的默认兜底值，做到“一套代码，改完后台即可换皮”。
 */
window.SITE_CONFIG = {
  brandName: "BAGDROP.",
  domain: "https://packfactorydesign01.tellmecarter.workers.dev",
  email: "tellmecarter@gmail.com",
  whatsappNumber: "8613800000000",

  // 询盘接口已切换为原生 Cloudflare Worker `/api/inquiries`（内置蜜罐 + Turnstile + 企微/飞书/钉钉群通知 + Resend 免费邮件）
  inquiryApi: "/api/inquiries",

  // Cloudflare Turnstile 公钥（可选，也可以直接在后台「页面与工厂」面板填入）
  turnstileSiteKey: "",

  // Google Analytics 4 衡量 ID
  gaMeasurementId: "G-M83R4MMQC0"
};
