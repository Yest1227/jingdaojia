/* ============================================================
 * 后端【业务服务：邮箱订阅】业务/订阅业务.js
 * 职责：订阅的保存（去重）/ 查询 / 删除
 * ============================================================ */
const crypto = require('crypto');
const { SUBS_FILE } = require('../配置');
const { readJson, writeJson } = require('../工具/文件存储');

/** 订阅：已存在则返回 false（用于接口提示"已订阅"），新订阅返回 true */
function subscribe(email) {
  const list = readJson(SUBS_FILE, []);
  if (list.some(s => s.email === email)) return false;
  list.push({ id: crypto.randomUUID(), email, at: new Date().toISOString() });
  writeJson(SUBS_FILE, list);
  return true;
}

const listSubs = () => readJson(SUBS_FILE, []).reverse();
const deleteSub = id => writeJson(SUBS_FILE, readJson(SUBS_FILE, []).filter(x => x.id !== id));

module.exports = { subscribe, listSubs, deleteSub };
