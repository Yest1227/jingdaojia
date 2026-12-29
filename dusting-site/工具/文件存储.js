/* ============================================================
 * 后端【JSON 存储】工具/json-store.js
 * 职责：数据/ 目录下 JSON 文件的读写（当前用文件当数据库，
 *       未来换 MySQL/Redis 时只需替换本文件）
 * ============================================================ */
const fs = require('fs');
const { DATA_DIR } = require('../配置');

/** 读 JSON 文件；不存在或损坏时返回默认值 */
function readJson(file, def) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch { return def; }
}

/** 写 JSON 文件（自动建目录） */
function writeJson(file, data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

module.exports = { readJson, writeJson };
