/* BAGDROP. — Central Launch Configuration
 * 交付或上线时，只需修改这一份文件，全站邮箱、WhatsApp、表单收信接口与 GA4 统计会自动生效！
 */
window.SITE_CONFIG = {
  brandName: "BAGDROP.",
  domain: "https://example-packaging.com",
  email: "hello@bagdrop-print.com",
  whatsappNumber: "8613800000000",

  // 1) 真实询盘表单接口（推荐 Formspree: https://formspree.io 注册后新建表单，把 https://formspree.io/f/xxxxxxx 填在下面）
  //    留空时使用本地演示回执模式，方便离线展示给客户。
  formEndpoint: "",

  // 2) Google Analytics 4 衡量 ID（格式如 "G-XXXXXXXXXX"），留空则不加载统计脚本
  gaMeasurementId: ""
};
