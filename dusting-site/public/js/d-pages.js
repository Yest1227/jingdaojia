/* ============================================================
 * 任务 D-5【联系/FAQ 页渲染】js/d-pages.js
 * 职责：contact.html（联系卡+表单容器+微信区）/ faq.html（手风琴）
 *       注：contact 的表单由 form.js 的生成器渲染，本文件负责其余区块
 * ============================================================ */
import { $, $$, esc, apiGet } from './utils.js';
import { mountHeader } from './common/header.js';
import { mountFooter } from './common/footer.js';
import { quoteFormBuilder } from './form.js';

function initReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: .05 });
  document.querySelectorAll('.reveal:not(.in)').forEach(el => io.observe(el));
}

/* ---------- D-1 联系页：四张联系信息卡（tel/mailto/微信可点） ---------- */
function renderInfoCards(s) {
  $('#infoCards').innerHTML = `
    <a class="info-card" href="${esc(s.phoneHref)}">
      <i class="fas fa-headset"></i>
      <div><h5>服务热线</h5><p>${esc(s.phone)}<br><span class="muted">点击直接拨打</span></p></div></a>
    <a class="info-card" href="${esc(s.emailHref)}">
      <i class="fas fa-envelope"></i>
      <div><h5>邮箱咨询</h5><p>${esc(s.email)}<br><span class="muted">点击发送邮件</span></p></div></a>
    <div class="info-card" data-wechat style="cursor:pointer">
      <i class="fa-brands fa-weixin" style="color:#2aae67"></i>
      <div><h5>微信客服</h5><p>点击查看二维码<br><span class="muted">微信号 ${esc(s.wechatId)}</span></p></div></div>
    <div class="info-card">
      <i class="fas fa-map-marker-alt"></i>
      <div><h5>公司地址</h5><p>${esc(s.address)}</p></div></div>`;
}

/* ---------- D-1 联系页：把表单渲染进容器（表单逻辑在 form.js） ---------- */
function renderFormBox(s) {
  $('#formBox').innerHTML = quoteFormBuilder(s, false);
}

/* ---------- D-1 联系页：底部微信二维码横条 ---------- */
function renderWechatStrip(s) {
  $('#wechatStrip').innerHTML = `
    <img class="ws-qr" src="${esc(s.wechatQr)}" alt="微信二维码">
    <div class="ws-text reveal in">
      <h3>扫码添加微信客服</h3>
      <p>微信号 <b>${esc(s.wechatId)}</b> · 全年无休，工作时间 1 分钟响应</p>
    </div>`;
}

/* ---------- D-2 FAQ 页：手风琴（单开模式） ---------- */
function renderFaq(list) {
  $('#faqList').innerHTML = list.map(f => `
    <div class="faq-item reveal">
      <button class="faq-q">${esc(f.q)} <i class="fas fa-chevron-down"></i></button>
      <div class="faq-a"><p>${esc(f.a)}</p></div>
    </div>`).join('');
  $$('.faq-item').forEach(item => {
    $('.faq-q', item).addEventListener('click', () => {
      const open = item.classList.contains('open');
      $$('.faq-item').forEach(x => { x.classList.remove('open'); $('.faq-a', x).style.maxHeight = null; });
      if (!open) { item.classList.add('open');
        $('.faq-a', item).style.maxHeight = $('.faq-a', item).scrollHeight + 'px'; }
    });
  });
}

/* ---------- 入口分发 ---------- */
(async () => {
  const site = await mountHeader();
  await mountFooter(site);
  const page = document.body.dataset.page;
  if (page === 'contact') {
    renderInfoCards(site); renderFormBox(site); renderWechatStrip(site);
    // 联系页表单的提交逻辑与报价页一致，复用 form.js 的绑定
    const { bindQuoteForm } = await import('./form.js');
    bindQuoteForm(site, false);
    // 服务下拉换成真实服务项
    try {
      const svc = await apiGet('/api/services');
      const sel = $('#quoteForm select[name=service]');
      if (sel) sel.innerHTML = svc.map(s => `<option>${esc(s.title)}</option>`).join('');
    } catch { /* 保留默认选项 */ }
  }
  if (page === 'faq') {
    const faq = await apiGet('/api/faq');
    renderFaq(faq);
  }
  initReveal();
})().catch(e => console.error('D 组页面渲染失败：', e));
