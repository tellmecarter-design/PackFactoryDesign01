/* BAGDROP. — Central Launch Configuration
 * 交付或上线时，只需修改这一份文件，全站邮箱、WhatsApp、表单收信接口与 GA4 统计会自动生效！
 */
window.SITE_CONFIG = {
  brandName: "BAGDROP.",
  domain: "https://example-packaging.com",
  email: "tellmecarter@gmail.com",
  whatsappNumber: "8613800000000",

  // 1) 真实询盘表单接口（当前使用 FormSubmit 免注册接口，支持直接收 Logo 附件！）
  //    第一次提交测试询盘后，请去收件箱点击 Activate Form 激活，之后每条询盘自动直达邮箱。
  formEndpoint: "https://formsubmit.co/ajax/tellmecarter@gmail.com",

  // 2) Google Analytics 4 衡量 ID（格式如 "G-XXXXXXXXXX"），留空则不加载统计脚本
  gaMeasurementId: "G-M83R4MMQC0"
};
