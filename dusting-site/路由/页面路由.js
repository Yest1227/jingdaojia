/* ============================================================
 * 任务后端-1【页面路由】路由/static.js
 * 职责：把 URL 映射到对应 HTML 页面 / 静态资源 / 404
 *  - PAGE_MAP：友好路径 → HTML 文件（任务 A/B/C/D 各页面）
 *  - /admin  → 后台管理页
 *  - 其余带扩展名的请求按静态资源处理（css/js/图片…）
 *  - 未匹配路径 → 返回 404.html 并带 404 状态码（任务 C-4）
 * ============================================================ */
const path = require('path');
const fs = require('fs');
const { PUBLIC_DIR } = require('../配置');
const { send } = require('../工具/响应工具');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
};

/** 友好路由表：路径 → HTML 文件 */
const PAGE_MAP = {
  '/':            '/index.html',       // 首页第一套（任务 A-3）
  '/index':       '/index.html',
  '/index-2':     '/index-2.html',     // 首页第二套（任务 A-4）
  '/index-3':     '/index-3.html',     // 首页第三套（任务 A-5）
  '/about':       '/about.html',       // 任务 B-1
  '/services':    '/services.html',    // 任务 B-2
  '/team':        '/team.html',        // 任务 B-3
  '/cases':       '/cases.html',       // 任务 B-4
  '/pricing':     '/pricing.html',     // 任务 C-1
  '/blog':        '/blog.html',        // 任务 C-2
  '/blog-detail': '/blog-detail.html', // 任务 C-3
  '/contact':     '/contact.html',     // 任务 D-1
  '/faq':         '/faq.html',         // 任务 D-2
  '/quote':       '/quote.html',       // 任务 D-3
  '/admin':       '/admin.html',       // 后台管理
};

/** 读取并返回 public 下的文件；status 用于 404 场景 */
function serveFile(res, file, status = 200) {
  const full = path.normalize(path.join(PUBLIC_DIR, file));
  if (!full.startsWith(PUBLIC_DIR) || !fs.existsSync(full) || !fs.statSync(full).isFile()) return false;
  const ext = path.extname(full).toLowerCase();
  // 静态资源（css/js/图片/字体）缓存 7 天；HTML 不缓存，保证更新即时可见
  const CACHEABLE = { '.css': 1, '.js': 1, '.png': 1, '.jpg': 1, '.jpeg': 1, '.svg': 1, '.ico': 1, '.webp': 1, '.woff': 1, '.woff2': 1 };
  const extra = CACHEABLE[ext] ? { 'Cache-Control': 'public, max-age=604800' } : null;
  send(res, status, fs.readFileSync(full), MIME[ext] || 'application/octet-stream', extra);
  return true;
}

/** 路由处理入口：返回 true 表示请求已被处理 */
exports.handle = (req, res, url) => {
  // 1) 去掉末尾斜杠，查友好路由表
  let p = url.pathname;
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
  if (PAGE_MAP[p]) return serveFile(res, PAGE_MAP[p]);

  // 2) 带扩展名的请求 → 静态资源（css/js/图片等）
  if (path.extname(p)) return serveFile(res, p);

  // 3) 其余未知路径 → 404 页（任务 C-4）
  return serveFile(res, '/404.html', 404);
};
