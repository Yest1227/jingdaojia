/* ============================================================
 * 后端【路由：邮箱订阅】路由/newsletter.js
 * 职责：POST /api/newsletter —— 校验邮箱后交给 订阅业务
 * ============================================================ */
const { sendJson, readBody } = require('../工具/响应工具');
const { subscribe } = require('../业务/订阅业务');

exports.handle = async (req, res, url) => {
  if (url.pathname !== '/api/newsletter' || req.method !== 'POST') return false;
  const b = await readBody(req);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email || ''))
    return sendJson(res, 400, { ok: false, error: '请输入有效邮箱' }), true;
  const isNew = subscribe(b.email);
  sendJson(res, 200, { ok: true, message: isNew ? '订阅成功！' : '该邮箱已订阅过啦' });
  return true;
};
