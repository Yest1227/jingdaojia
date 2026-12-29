/* ============================================================
 * 后端【中文站点数据】data/site.js
 * 职责：品牌信息 / 联系方式(tel,mailto) / 社交链接 / Hero 文案
 *       上线时只改这个文件即可替换全站品牌与联系方式
 * ============================================================ */
module.exports = {
  name: '净到家',
  enName: 'Dusting',
  tagline: '专业家政清洁与维护服务',
  phone: '400-888-6666',
  phoneHref: 'tel:4008886666',                                   // 点击拨号
  email: 'service@jingdaojia.cn',
  emailHref: 'mailto:service@jingdaojia.cn?subject=服务咨询&body=您好，我想咨询：', // 点击发邮件（带预填内容）
  address: '广东省深圳市南山区科技园南路 88 号',
  hours: '全年无休 · 24 小时服务',
  wechatId: 'jingdaojia88',
  wechatQr: '/img/qr-wechat?label=微信扫码添加',                  // 上线时换成真实二维码图片
  socials: [
    { name: 'QQ',   icon: 'fa-brands fa-qq',     url: 'https://wpa.qq.com/msgrd?v=3&uin=88888888&site=qq&menu=yes', tip: 'QQ 联系我们' },
    { name: '微博', icon: 'fa-brands fa-weibo',  url: 'https://weibo.com',      tip: '官方微博' },
    { name: '抖音', icon: 'fa-brands fa-tiktok', url: 'https://www.douyin.com', tip: '官方抖音' },
    { name: '邮箱', icon: 'fas fa-envelope',     url: 'mailto:service@jingdaojia.cn', tip: '发送邮件' },
  ],
  hero: {
    title: '专业家政清洁·焕新您的家',
    description: '持证上岗 · 平台担保 · 不满意免费返工。日常保洁、深度清洁、家电清洗，一键预约，最快当天上门。',
    button: '立即预约',
    image: '/images/hero-bg.jpg',                                  // 首页背景图（public/images/ 下，换图直接覆盖同名文件即可）
    // image: '/img/hero-bg?w=1600&h=900&c=0e7490,164e63',         // 旧版渐变占位图，需要时恢复此行
  },
};
