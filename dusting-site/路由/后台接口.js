/* ============================================================
 * 后端【路由：后台管理 API】路由/admin.js
 * 职责：/api/admin/*（需请求头 X-Admin-Token）
 *  - GET    /api/admin/leads  预约列表（新的在前）
 *  - DELETE /api/admin/leads?id=xxx
 *  - GET    /api/admin/subs   订阅列表
 *  - DELETE /api/admin/subs?id=xxx
 * ============================================================ */
const { sendJson } = require('../工具/响应工具');
const { ADMIN_TOKEN } = require('../配置');
const { listLeads, deleteLead } = require('../业务/预约业务');
const { listSubs, deleteSub } = require('../业务/订阅业务');

exports.handle = (req, res, url) => {
  if (!url.pathname.startsWith('/api/admin/')) return false;

  // 口令校验：不匹配一律 401
  const token = req.headers['x-admin-token'] || url.searchParams.get('token') || '';
  if (token !== ADMIN_TOKEN) { sendJson(res, 401, { ok: false, error: '管理口令错误' }); return true; }

  const p = url.pathname;
  if (p === '/api/admin/leads' && req.method === 'GET')    return sendJson(res, 200, { ok: true, list: listLeads() }), true;
  if (p === '/api/admin/leads' && req.method === 'DELETE') return deleteLead(url.searchParams.get('id')), sendJson(res, 200, { ok: true }), true;
  if (p === '/api/admin/subs'  && req.method === 'GET')    return sendJson(res, 200, { ok: true, list: listSubs() }), true;
  if (p === '/api/admin/subs'  && req.method === 'DELETE') return deleteSub(url.searchParams.get('id')), sendJson(res, 200, { ok: true }), true;

  sendJson(res, 404, { ok: false, error: 'Not Found' });
  return true;
};
