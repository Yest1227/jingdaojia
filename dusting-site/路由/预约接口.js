/* ============================================================
 * 任务后端-2【预约/报价接口】路由/contact.js
 * 职责：POST /api/contact
 *  - 必填校验：姓名、11 位手机号；选填校验：邮箱格式
 *  - 已知字段平铺存储；报价表单的额外字段（面积/房间/频率）收进 extra
 *  - 持久化由 业务/预约业务.js 完成
 * ============================================================ */
const { sendJson, readBody } = require('../工具/响应工具');
const { saveLead } = require('../业务/预约业务');

/** 中国大陆手机号：容忍空格和横线 */
const isPhone = v => /^1[3-9]\d{9}$/.test(String(v).replace(/[\s-]/g, ''));
const isEmail = v => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

exports.handle = async (req, res, url) => {
  if (url.pathname !== '/api/contact' || req.method !== 'POST') return false;

  const b = await readBody(req);
  const { name = '', phone = '', email = '', service = '', date = '', time = '', message = '' } = b;

  // 服务端最终校验（前端校验可被绕过，这里必须再验）
  if (!String(name).trim()) { sendJson(res, 400, { ok:false, error:'请填写您的姓名' }); return true; }
  if (!isPhone(phone))      { sendJson(res, 400, { ok:false, error:'请填写正确的 11 位手机号' }); return true; }
  if (!isEmail(email))      { sendJson(res, 400, { ok:false, error:'邮箱格式不正确' }); return true; }

  // 已知字段平铺；其余字段（面积、房间数、服务频率等）收进 extra
  const known = new Set(['name', 'phone', 'email', 'service', 'date', 'time', 'message']);
  const extra = {};
  for (const [k, v] of Object.entries(b)) if (!known.has(k) && v !== '') extra[k] = String(v).slice(0, 100);

  const lead = saveLead({ name, phone, email, service, date, time, message, extra });
  sendJson(res, 200, { ok: true, message: `预约成功！我们将尽快致电 ${lead.phone} 与您确认。` });
  return true;
};
