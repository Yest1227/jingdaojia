/* ============================================================
 * 后端【全局配置】config.js
 * 职责：集中管理端口、口令、目录路径，其他模块只从这里取
 * ============================================================ */
const path = require('path');

module.exports = {
  PORT: process.env.PORT || 3000, // 服务端口，可用环境变量覆盖
  ADMIN_TOKEN: process.env.ADMIN_TOKEN || 'admin2024',  // 后台管理口令
  PUBLIC_DIR: path.join(__dirname, 'public'),     // 前端静态目录
  DATA_DIR: path.join(__dirname, '数据'),         // JSON 数据目录
  LEADS_FILE: path.join(__dirname, '数据', 'leads.json'),         // 预约数据
  SUBS_FILE: path.join(__dirname, '数据', 'subscribers.json'),    // 订阅数据
};
