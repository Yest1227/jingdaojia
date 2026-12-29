/* ============================================================
 * 任务 A-2【公共尾】js/common/footer.js
 * 职责：渲染 <div id="app-footer"></div> 及全站公共浮层：
 *  - 页脚四栏：品牌+社交 / 快捷链接 / 服务项目 / 联系方式(tel,mailto)+邮箱订阅
 *  - 微信客服弹窗（全站任意页面点微信图标都可用）
 *  - 返回顶部按钮、Toast 容器、预加载动画
 * ============================================================ */
import { $, $$, esc, apiPost, toast, socialLinkHtml } from '../utils.js';

/** 挂载公共尾 + 公共浮层；site 来自 mountHeader 的返回值 */
export async function mountFooter(site) {

  // ---------- 1) 页脚四栏 ----------
  $('#app-footer').innerHTML = `
    <footer id="footer">
      <div class="container footer-grid">
        <div>
          <div class="f-brand"><i class="fa-solid fa-broom"></i>${esc(site.name)}</div>
          <p>${esc(site.tagline)}<br>${esc(site.address)}</p>
          <div class="social-icons">
            <a href="javascript:" class="social-link" data-wechat title="微信客服"><i class="fa-brands fa-weixin"></i></a>
            ${site.socials.map(socialLinkHtml).join('')}
          </div>
        </div>
        <div><h4>快捷链接</h4><ul>
          <li><a href="/index.html">首页</a></li>
          <li><a href="/about.html">关于我们</a></li>
          <li><a href="/pricing.html">价格方案</a></li>
          <li><a href="/contact.html">在线预约</a></li>
          <li><a href="/admin" target="_blank">后台管理</a></li>
        </ul></div>
        <div><h4>服务项目</h4><ul>
          <li><a href="/services.html">服务总览</a></li>
          <li><a href="/team.html">服务团队</a></li>
          <li><a href="/cases.html">客户案例</a></li>
          <li><a href="/faq.html">常见问题</a></li>
        </ul></div>
        <div><h4>联系我们</h4><ul>
          <li><a href="${esc(site.phoneHref)}"><i class="fas fa-phone"></i> ${esc(site.phone)}</a></li>
          <li><a href="${esc(site.emailHref)}"><i class="fas fa-envelope"></i> ${esc(site.email)}</a></li>
          <li><i class="fas fa-clock"></i> ${esc(site.hours)}</li>
        </ul>
        <h4 style="margin-top:14px">邮箱订阅</h4>
        <form class="newsletter-form" id="subForm">
          <input name="email" type="email" placeholder="您的邮箱" required>
          <button type="submit" title="订阅"><i class="fas fa-paper-plane"></i></button>
        </form>
        </div>
      </div>
      <div class="footer-bottom"><div class="container">
        <p>© ${new Date().getFullYear()} ${esc(site.name)} ${esc(site.enName || '')} · ${esc(site.tagline)} · 粤ICP备XXXXXXXX号</p>
      </div></div>
    </footer>`;

  // ---------- 2) 全站公共浮层（微信弹窗 / Toast / 返回顶部 / 预加载） ----------
  document.body.insertAdjacentHTML('beforeend', `
    <button id="backToTop" aria-label="返回顶部"><i class="fas fa-long-arrow-alt-up"></i></button>
    <div id="wechatModal" class="modal">
      <div class="modal-box wechat-box">
        <button class="modal-close" data-close-wechat>&times;</button>
        <h3>添加微信客服</h3>
        <img id="wechatQr" src="${esc(site.wechatQr)}" alt="微信二维码">
        <p>微信号：<b>${esc(site.wechatId)}</b></p>
        <p class="muted">扫码或搜索微信号添加，工作时间内 1 分钟响应</p>
      </div>
    </div>`);

  // ---------- 3) 交互绑定 ----------
  // 3.1 返回顶部
  $('#backToTop').addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  // 3.2 微信弹窗：所有 [data-wechat] 图标 + 关闭按钮 + 点遮罩关闭
  document.addEventListener('click', e => {
    if (e.target.closest('[data-wechat]')) $('#wechatModal').classList.add('show');
    if (e.target.closest('[data-close-wechat]') || e.target.id === 'wechatModal')
      $('#wechatModal').classList.remove('show');
  });

  // 3.3 页脚邮箱订阅：POST /api/newsletter，结果用 toast 反馈
  $('#subForm').addEventListener('submit', async e => {
    e.preventDefault();
    const j = await apiPost('/api/newsletter',
      { email: new FormData(e.target).get('email') });
    toast(j.message || j.error, !j.ok);
    if (j.ok) e.target.reset();
  });
}
