/* ============================================================
 * 任务 A-5【首页第三套：简约版】js/index-3.js
 * 职责：index-3.html 渲染
 *  - 居中极简 Hero + 服务 + 客户案例网格 + CTA 横幅
 * ============================================================ */
import { $, esc, apiGet } from './utils.js';
import { mountHeader } from './common/header.js';
import { mountFooter } from './common/footer.js';

/** 简约版 Hero：居中文案 + 一颗主按钮 */
function renderHero(site) {
  const h = site.hero;
  $('#hero').innerHTML = `
    <div class="container hero-v3">
      <h1 class="reveal in">${esc(h.title)}</h1>
      <p class="reveal in">${esc(h.description)}</p>
      <a class="btn btn-primary reveal in" href="/quote.html">${esc(h.button)}</a>
    </div>`;
}

function renderServices(list) {
  $('#serviceGrid').innerHTML = list.map(x => `
    <div class="svc reveal">
      <div class="svc-icon"><i class="fa-solid fa-${esc(x.icon)}"></i></div>
      <h4>${esc(x.title)}</h4><p>${esc(x.desc)}</p>
      <div class="svc-foot"><span class="svc-price">${esc(x.price)}</span>
        <a href="/quote.html?service=${encodeURIComponent(x.title)}" class="read">立即预约 →</a></div>
    </div>`).join('');
}

/** 客户案例：评价数据当案例展示 */
function renderCases(list) {
  $('#caseGrid').innerHTML = list.map(t => `
    <div class="t-slide reveal">
      <img loading="lazy" src="${esc(t.avatar)}" alt="${esc(t.name)}">
      <p>"${esc(t.text)}"</p><h4>${esc(t.name)}</h4><span>${esc(t.role)}</span>
    </div>`).join('');
}

/** 滚动进入动画 */
function initReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      io.unobserve(en.target);
    });
  }, { threshold: .05 });
  document.querySelectorAll('.reveal:not(.in)').forEach(el => io.observe(el));
}

(async () => {
  const [site, services, testimonials] = await Promise.all([
    mountHeader(),
    apiGet('/api/services'), apiGet('/api/testimonials'),
  ]);
  await mountFooter(site);
  renderHero(site); renderServices(services); renderCases(testimonials);
  initReveal();
})().catch(e => console.error('首页3渲染失败：', e));
