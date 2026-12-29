/* ============================================================
 * 任务 A-0【公共工具】js/utils.js
 * 职责：全站共用的小工具，所有页面脚本都会 import 本文件
 *  - $ / $$        DOM 快捷选择器
 *  - apiGet        统一 GET 请求（自动 JSON 解析 + 错误处理）
 *  - esc           HTML 转义（防注入）
 *  - toast         右下角消息提示（成功/失败两种样式）
 *  - socialLinkHtml 社交链接 <a> 生成（外链新窗口 / mailto 直发）
 * ============================================================ */

/** 快捷选择器：querySelector */
export const $  = (s, p = document) => p.querySelector(s);

/** 快捷选择器：querySelectorAll 转数组 */
export const $$ = (s, p = document) => [...p.querySelectorAll(s)];

/** HTML 转义，防止内容里的 <> 破坏结构 */
export function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** 统一 GET：返回 JSON，失败时抛出带提示的异常 */
export async function apiGet(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`接口 ${url} 请求失败 (${r.status})`);
  return r.json();
}

/** 统一 POST JSON：返回后端 {ok,message,error} 结构 */
export async function apiPost(url, body) {
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return r.json();
}

/**
 * 消息提示：在页面右下角弹出，3.2 秒后自动消失
 * @param {string} msg  提示文字
 * @param {boolean} err true=红色错误样式
 */
export function toast(msg, err = false) {
  let t = $('#toast');
  if (!t) {                       // 页面没有容器时（如公共尾未挂载）动态补一个
    t = document.createElement('div');
    t.id = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.toggle('err', err);
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 3200);
}

/**
 * 生成一个社交链接
 * http(s) 开头 → 新窗口打开（微博/抖音/QQ）
 * mailto/tel   → 直接唤起邮件/拨号
 * wechat       → 交给公共尾的微信弹窗处理（返回 javascript: 占位）
 */
export function socialLinkHtml(item) {
  const isExt = /^https?:/.test(item.url);
  return `<a href="${esc(item.url)}" class="social-link" title="${esc(item.tip)}"
    ${isExt ? 'target="_blank" rel="noopener"' : ''}>
    <i class="${esc(item.icon)}"></i></a>`;
}
