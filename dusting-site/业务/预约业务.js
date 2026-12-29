/* ============================================================
 * 后端【业务服务：预约/报价】业务/预约业务.js
 * 职责：预约数据的保存 / 查询 / 删除（routes 层只做 HTTP，业务在这里）
 * ============================================================ */
const crypto = require('crypto');
const { LEADS_FILE } = require('../配置');
const { readJson, writeJson } = require('../工具/文件存储');

/** 保存一条预约/报价，自动生成 id 与时间戳 */
function saveLead(lead) {
  const record = { id: crypto.randomUUID(), status: '待处理', at: new Date().toISOString(), ...lead };
  const list = readJson(LEADS_FILE, []);
  list.push(record);
  writeJson(LEADS_FILE, list);
  return record;
}

/** 全部预约（新的在前，供后台管理页） */
const listLeads = () => readJson(LEADS_FILE, []).reverse();

/** 按 id 删除一条预约 */
function deleteLead(id) {
  writeJson(LEADS_FILE, readJson(LEADS_FILE, []).filter(x => x.id !== id));
}

module.exports = { saveLead, listLeads, deleteLead };
