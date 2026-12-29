/* ============================================================
 * 净到家 - 家政清洁与维护服务（多页面版）
 * 【服务入口】服务器入口.js
 * 职责：只做一件事——启动 HTTP 服务并交给 router 分发。
 *       业务逻辑全部在 路由/ 与 业务/ 中。
 *
 * 运行：node 服务器入口.js  （零依赖，无需 npm install）
 *  前台 http://localhost:3000        后台 http://localhost:3000/admin
 * ============================================================ */
const { PORT } = require('./配置');
const { dispatch } = require('./路由分发');

http = require('http');

const server = http.createServer(async (req, res) => {
  try {
    await dispatch(req, res);
  } catch (err) {
    // 兜底：任何未捕获异常都返回 500 JSON，不让进程崩溃
    console.error('请求处理异常：', err);
    res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: false, error: '服务器内部错误' }));
  }
});

server.listen(PORT, () => console.log(
  `净到家 running: http://localhost:${PORT}   后台: http://localhost:${PORT}/admin`
));
