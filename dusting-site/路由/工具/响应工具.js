/* ============================================================
 * 后端【HTTP 工具】工具/response.js
 * 职责：统一响应出口 + 请求体读取
 * ============================================================ */

/** 发送任意内容（自动带 Content-Type；extraHeaders 可覆盖缓存策略） */
function send(res, code, body, type = 'application/json; charset=utf-8', extraHeaders = null) {
  const headers = { 'Content-Type': type, 'Cache-Control': 'no-store', ...(extraHeaders || {}) };
  res.writeHead(code, headers);
  res.end(body);
}

/** 发送 JSON 对象 */
const sendJson = (res, code, obj) => send(res, code, JSON.stringify(obj));

/** 读取并解析 JSON 请求体；解析失败返回空对象，绝不抛异常 */
function readBody(req) {
  return new Promise(resolve => {
    const chunks = [];
    req.on('data', d => chunks.push(d));
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString() || '{}')); }
      catch { resolve({}); }
    });
  });
}

module.exports = { send, sendJson, readBody };
