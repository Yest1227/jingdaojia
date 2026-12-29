/* ============================================================
 * 任务 A-4【首页第二套：商务版】js/index-2.js
 * 职责：index-2.html 渲染
 *  - 左右分栏 Hero（文字左 / 图片右，样式见 home.css .hero-v2）
 *  - 服务 / 关于+计数 / 价格 / 评价
 * ============================================================ */
import { $, $$, esc, apiGet } from './utils.js';
import { mountHeader } from './common/header.js';
import { mountFooter } from './common/footer.js';

/** 商务版 Hero：网格两栏，右侧展示主视觉图 */
function renderHero(site) {
  const h = site.hero;
  $('#hero').innerHTML = `
    <div class="container hero-v2">
      <div class="hero-v2-text reveal in">
        <h1>${esc(h.title)}</h1><p>${esc(h.description)}</p>
        <div class="hero-btns">
          <a class="btn btn-primary" href="/quote.html">${esc(h.button)}</a>
          <a class="btn btn-ghost" href="${esc(site.phoneHref)}"><i class="fas fa-phone"></i> ${esc(site.phone)}</a>
        </div>
      </div>
      <div class="hero-v2-img reveal in"><img loading="lazy" src="${esc(h.image)}" alt="主视觉"></div>
    </div>`;
}

function renderServices(list) {
  $('#serviceGrid').innerHTML = list.slice(0, 6).map(x => `
    <div class="svc reveal">
      <div class="svc-icon"><i class="fa-solid fa-${esc(x.icon)}"></i></div>
      <h4>${esc(x.title)}</h4><p>${esc(x.desc)}</p>
      <div class="svc-foot"><span class="svc-price">${esc(x.price)}</span>
        <a href="/quote.html?service=${encodeURIComponent(x.title)}" class="read">立即预约 →</a></div>
    </div>`).join('');
}

function renderAbout(a) {
  $('#aboutWrap').innerHTML = `
    <div class="about-img reveal"><img loading="lazy" src="${esc(a.image)}" alt=""></div>
    <div class="about-content reveal">
      <h6>${esc(a.subtitle)}</h6><h2>${esc(a.title)}</h2><p>${esc(a.description)}</p>
      <div class="counters">
        ${a.stats.map(st => `
          <div class="counter">
            <div class="num" data-target="${st.value}" data-suffix="${esc(st.suffix)}">0${esc(st.suffix)}</div>
            <div class="lbl">${esc(st.label)}</div></div>`).join('')}
      </div>
    </div>`;
}

function renderPricing(list) {
  $('#pricingGrid').innerHTML = list.map(p => `
    <div class="plan reveal ${p.featured ? 'featured' : ''}">
      ${p.featured ? '<span class="badge">最受欢迎</span>' : ''}
      <h3>${esc(p.name)}</h3>
      <div class="price">¥${p.price}<span>${esc(p.period)}</span></div>
      <ul>${p.features.map(f => `<li><i class="fas fa-check"></i>${esc(f)}</li>`).join('')}</ul>
      <a href="/quote.html?service=${encodeURIComponent(p.name)}" class="btn ${p.featured ? 'btn-primary' : ''}"
         style="${p.featured ? '' : 'background:#e6f3f8;color:var(--primary)'}">选择此方案</a>
    </div>`).join('');
}

let tIndex = 0;
function renderTestimonials(list) {
  $('#tTrack').innerHTML = list.map(t => `
    <div class="t-slide"><img loading="lazy" src="${esc(t.avatar)}" alt="${esc(t.name)}">
      <p>"${esc(t.text)}"</p><h4>${esc(t.name)}</h4><span>${esc(t.role)}</span></div>`).join('');
  $('#tNav').innerHTML = list.map((_, i) =>
    `<span class="dot ${i === 0 ? 'active' : ''}" data-i="${i}"></span>`).join('');
  $$('#tNav .dot').forEach(d => d.addEventListener('click', () => goT(+d.dataset.i)));
  setInterval(() => goT((tIndex + 1) % list.length), 5000);
}
function goT(i) {
  tIndex = i;
  $('#tTrack').style.transform = `translateX(-${i * 100}%)`;
  $$('#tNav .dot').forEach((d, k) => d.classList.toggle('active', k === i));
}

function initReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      $$('.num', en.target).forEach(el => {
        if (el.dataset.done) return;
        el.dataset.done = 1;
        const target = +el.dataset.target, suffix = el.dataset.suffix || '';
        let v = 0;
        const step = Math.max(1, Math.ceil(target / 60));
        const timer = setInterval(() => {
          v = Math.min(target, v + step);
          el.textContent = v + suffix;
          if (v >= target) clearInterval(timer);
        }, 22);
      });
      io.unobserve(en.target);
    });
  }, { threshold: .05 });
  $$('.reveal:not(.in)').forEach(el => io.observe(el));
}

(async () => {
  const [site, services, about, pricing, testimonials] = await Promise.all([
    mountHeader(),
    apiGet('/api/services'), apiGet('/api/about'),
    apiGet('/api/pricing'), apiGet('/api/testimonials'),
  ]);
  await mountFooter(site);
  renderHero(site); renderServices(services); renderAbout(about);
  renderPricing(pricing); renderTestimonials(testimonials);
  initReveal();
})().catch(e => console.error('首页2渲染失败：', e));
