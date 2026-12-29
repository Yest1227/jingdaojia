/* ============================================================
 * 后端【路由：占位图 / 伪二维码】路由/images.js
 * 职责：GET /img/:seed
 *  - seed 以 qr- 开头 → 生成二维码样式 SVG（上线替换为真实二维码）
 *  - 其余 → 渐变占位图（w/h 控制尺寸，c 控制渐变色）
 * ============================================================ */
const crypto = require('crypto');
const { send } = require('../工具/响应工具');
const { sendJson } = require('../工具/响应工具');

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const color = s => /^[0-9a-fA-F]{6}$/.test(s || '') ? s : '0e7490';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** 基于种子的确定性 21×21 棋盘 + 三个定位角（形似二维码） */
function pseudoQr(seed) {
  let h = crypto.createHash('md5').update(seed).digest();
  const bits = [];
  while (bits.length < 441) {
    h = crypto.createHash('md5').update(Buffer.concat([h, Buffer.from(seed)])).digest();
    for (const b of h) bits.push(b & 1);
  }
  const g = Array.from({ length: 21 }, (_, y) => Array.from({ length: 21 }, (_, x) => bits[y * 21 + x]));
  const finder = (ox, oy) => {
    for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) {
      const edge = x === 0 || x === 6 || y === 0 || y === 6;
      g[oy + y][ox + x] = edge || (x >= 2 && x <= 4 && y >= 2 && y <= 4) ? 1 : 0;
    }
  };
  finder(0, 0); finder(14, 0); finder(0, 14);
  return g;
}

exports.handle = (req, res, url) => {
  if (!url.pathname.startsWith('/img/')) return false;
  const raw = decodeURIComponent(url.pathname.slice(5));

  /* --- 二维码样式 --- */
  if (raw.startsWith('qr-')) {
    const size = clamp(parseInt(url.searchParams.get('w')) || 210, 105, 630);
    const label = esc(url.searchParams.get('label') || '');
    const g = pseudoQr(raw);
    let rects = '';
    for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++)
      if (g[y][x]) rects += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size + (label ? 26 : 0)}">
<rect width="100%" height="100%" fill="#ffffff" rx="8"/>
<svg x="10" y="8" width="${size - 20}" height="${size - 20}" viewBox="0 0 21 21" preserveAspectRatio="xMidYMid meet"><g fill="#1e293b">${rects}</g></svg>
${label ? `<text x="${size / 2}" y="${size + 8}" text-anchor="middle" font-family="Microsoft YaHei,Segoe UI,Arial" font-size="13" fill="#1e293b">${label}</text>` : ''}
</svg>`;
    send(res, 200, svg, 'image/svg+xml');
    return true;
  }

  /* --- 渐变占位图 --- */
  const w = clamp(parseInt(url.searchParams.get('w')) || 800, 60, 1920);
  const h = clamp(parseInt(url.searchParams.get('h')) || 600, 60, 1920);
  const [c1, c2] = (url.searchParams.get('c') || '0e7490,155e75').split(',').map(color);
  const label = esc(raw.replace(/[^\w\u4e00-\u9fa5 -]/g, '').trim());
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#${c1}"/><stop offset="1" stop-color="#${c2}"/></linearGradient></defs>
<rect width="100%" height="100%" fill="url(#g)"/>
<circle cx="${w * 0.85}" cy="${h * 0.2}" r="${Math.min(w, h) * 0.18}" fill="#ffffff" opacity="0.08"/>
<circle cx="${w * 0.15}" cy="${h * 0.85}" r="${Math.min(w, h) * 0.22}" fill="#ffffff" opacity="0.06"/>
<text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" font-family="Microsoft YaHei,Segoe UI,Arial" font-size="${Math.min(w, h) / 9}" fill="#ffffff" opacity="0.85">${label}</text>
</svg>`;
  send(res, 200, svg, 'image/svg+xml');
  return true;
};
