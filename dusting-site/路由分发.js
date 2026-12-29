/* ============================================================
 * 后端【路由分发器】路由分发.js
 * 职责：按顺序把请求交给各路由模块，先匹配先处理
 *  1. 公开数据 API      路由/api-data.js
 *  2. 预约/报价接口     路由/contact.js
 *  3. 邮箱订阅接口      路由/newsletter.js
 *  4. 后台管理接口      路由/admin.js
 *  5. 占位图/二维码     路由/images.js
 *  6. 页面/静态资源/404 路由/static.js（兜底，永远返回 true）
 * ============================================================ */
const handlers = [
  require('./路由/数据接口'),
  require('./路由/预约接口'),
  require('./路由/订阅接口'),
  require('./路由/后台接口'),
  require('./路由/图片生成'),
  require('./路由/页面路由'),
];

/** 返回 true 表示某个路由已处理该请求 */
async function dispatch(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  for (const h of handlers) {
    if (await h.handle(req, res, url)) return true;
  }
  return false;
}

module.exports = { dispatch };
