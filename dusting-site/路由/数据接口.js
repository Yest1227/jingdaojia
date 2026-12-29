/* ============================================================
 * 后端【路由：公开数据 API】路由/api-data.js
 * 职责：GET /api/site|services|about|team|pricing|testimonials|posts|faq
 *       把 数据/ 目录的中文数据以 JSON 提供给前端
 * ============================================================ */
const { sendJson } = require('../工具/响应工具');
const data = {
  '/api/site':         require('../数据/站点信息'),
  '/api/services':     require('../数据/服务项目'),
  '/api/about':        require('../数据/关于我们'),
  '/api/team':         require('../数据/团队'),
  '/api/pricing':      require('../数据/价格'),
  '/api/testimonials': require('../数据/客户评价'),
  '/api/posts':        require('../数据/博客'),
  '/api/faq':          require('../数据/常见问题'),
};

exports.handle = (req, res, url) => {
  if (req.method !== 'GET') return false;
  const payload = data[url.pathname];
  if (!payload) return false;
  sendJson(res, 200, payload);
  return true;
};
