/* ============================================================
 * 任务 D-5【联系/FAQ 页渲染】js/d-pages.js
 * 职责：contact.html（联系卡+公司信息区+微信区）/ faq.html（手风琴）
 *       注：联系页不挂预约表单（预约/报价统一走 /quote 报价页），本文件负责其余区块
 * ============================================================ */
import { $, $$, esc, apiGet } from './utils.js';
import { mountHeader } from './common/header.js';
import { mountFooter } from './common/footer.js';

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

/* ---------- D-1+ 联系页：公司信息区（简介/档案/服务保障/官方社媒） ----------
 * 数据来源：站点信息（/api/site，含 legalName/founded/coverage/qualifications）
 *          + 关于我们（/api/about，简介文案与四项统计）
 */
function renderCompanyInfo(s, about) {
  const box = $('#companyBox');
  if (!box) return;

  // 四项统计（接口失败时 stats 为空数组，对应区块自动省略）
  const stats = (about.stats || []).map(t =>
    `<div class="counter"><div class="num">${esc(t.value)}${esc(t.suffix)}</div><div class="lbl">${esc(t.label)}</div></div>`
  ).join('');
  // 官方社媒：微信是站内弹窗（data-wechat），http(s) 外链新窗口，mailto 直发
  const socials = s.socials.map(item => {
    const ext = /^https?:/.test(item.url);
    return `<a href="${esc(item.url)}" class="co-social" title="${esc(item.tip)}"
      ${ext ? 'target="_blank" rel="noopener"' : ''}>
      <i class="${esc(item.icon)}"></i><span>${esc(item.name)}</span></a>`;
  }).join('');

  box.innerHTML = `
    <div class="company-card co-intro reveal">
      <h3><i class="fa-solid fa-building"></i> 公司简介</h3>
      <p class="co-desc">${esc(about.description || '')}</p>
      ${stats ? `<div class="counters">${stats}</div>` : ''}
    </div>
    <div class="company-card reveal">
      <h3><i class="fa-solid fa-circle-info"></i> 公司档案</h3>
      <ul class="co-rows">
        <li><i class="fa-solid fa-building-columns"></i><span>公司全称</span><b>${esc(s.legalName || '—')}</b></li>
        <li><i class="fa-solid fa-calendar-check"></i><span>成立时间</span><b>${esc(s.founded || '—')}</b></li>
        <li><i class="fa-solid fa-clock"></i><span>营业时间</span><b>${esc(s.hours || '—')}</b></li>
        <li><i class="fa-solid fa-location-dot"></i><span>公司地址</span><b>${esc(s.address || '—')}</b></li>
        <li><i class="fa-solid fa-location-arrow"></i><span>服务范围</span><b>${esc(s.coverage || '—')}</b></li>
      </ul>
    </div>
    <div class="company-card reveal">
      <h3><i class="fa-solid fa-shield-halved"></i> 资质与保障</h3>
      <ul class="co-quota-list">
        ${(s.qualifications || []).map(q => `
          <li><i class="${esc(q.icon)}"></i><div><h5>${esc(q.title)}</h5><p>${esc(q.desc)}</p></div></li>`).join('')}
      </ul>
    </div>
    <div class="company-card reveal">
      <h3><i class="fa-solid fa-share-nodes"></i> 关注我们</h3>
      <p class="co-follow-tip">关注官方账号，获取清洁技巧与会员优惠活动</p>
      <div class="co-socials">
        <a href="javascript:" class="co-social" data-wechat title="微信客服">
          <i class="fa-brands fa-weixin"></i><span>微信客服</span></a>
        ${socials}
      </div>
      <p class="co-follow-tip" style="margin:18px 0 0">到店拜访请提前电话预约：${esc(s.phone)}</p>
    </div>`;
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
    renderInfoCards(site); renderWechatStrip(site);
    // 公司信息区：简介/统计来自 /api/about，接口失败时用兜底文案保证区块可渲染
    let about = null;
    try { about = await apiGet('/api/about'); } catch { /* 留空走兜底 */ }
    renderCompanyInfo(site, about || { description: '净到家——专业家政清洁与维护服务，让每个家庭安心托付。', stats: [] });
  }
  if (page === 'faq') {
    const faq = await apiGet('/api/faq');
    renderFaq(faq);
  }
  initReveal();
})().catch(e => console.error('D 组页面渲染失败：', e));
