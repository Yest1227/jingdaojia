/* ============================================================
 * 任务 A-3【首页第一套：经典版】js/index.js
 * 职责：index.html 的渲染逻辑
 *  - 挂载公共头尾（header/footer 模块）
 *  - Hero / 服务卡片 / 关于+计数 / 团队 / 评价轮播 / 博客
 *  - 滚动进入动画（.reveal）
 * ============================================================ */
import { $, $$, esc, apiGet } from './utils.js';
import { mountHeader } from './common/header.js';
import { mountFooter } from './common/footer.js';

/* ---------- Hero：全屏背景 + 标题 + 预约/拨号按钮 ---------- */
function renderHero(site) {
  const h = site.hero;
  $('#hero').style.backgroundImage = `url(${h.image})`;
  $('#hero').innerHTML = `
    <div class="container"><div class="hero-content reveal in">
      <h1>${esc(h.title)}</h1><p>${esc(h.description)}</p>
      <div class="hero-btns">
        <a class="btn btn-primary" href="/quote.html">${esc(h.button)}</a>
        <a class="btn btn-ghost" href="${esc(site.phoneHref)}"><i class="fas fa-phone"></i> ${esc(site.phone)}</a>
      </div></div></div>`;
}

/* ---------- 服务卡片：点击"立即预约"跳报价页并带服务参数 ---------- */
function renderServices(list) {
  $('#serviceGrid').innerHTML = list.map(x => `
    <div class="svc reveal">
      ${x.image ? `<img loading="lazy" class="svc-img" src="${esc(x.image)}" alt="${esc(x.title)}">` : ''}
      <div class="svc-icon"><i class="fa-solid fa-${esc(x.icon)}"></i></div>
      <h4>${esc(x.title)}</h4><p>${esc(x.desc)}</p>
      <div class="svc-foot">
        <span class="svc-price">${esc(x.price)}</span>
        <a href="/quote.html?service=${encodeURIComponent(x.title)}" class="read">立即预约 →</a>
      </div>
    </div>`).join('');
}

/* ---------- 关于我们 + 4 项数据计数 ---------- */
function renderAbout(a) {
  $('#aboutWrap').innerHTML = `
    <div class="about-img reveal"><img loading="lazy" src="${esc(a.image)}" alt="${esc(a.subtitle)}"></div>
    <div class="about-content reveal">
      <h6>${esc(a.subtitle)}</h6><h2>${esc(a.title)}</h2><p>${esc(a.description)}</p>
      <a class="btn btn-primary" href="/about.html">了解更多</a>
      <div class="counters">
        ${a.stats.map(st => `
          <div class="counter">
            <div class="num" data-target="${st.value}" data-suffix="${esc(st.suffix)}">0${esc(st.suffix)}</div>
            <div class="lbl">${esc(st.label)}</div>
          </div>`).join('')}
      </div>
    </div>`;
}

/* ---------- 团队卡片 ---------- */
function renderTeam(list) {
  $('#teamGrid').innerHTML = list.map(m => `
    <div class="member reveal">
      <img loading="lazy" src="${esc(m.photo)}" alt="${esc(m.name)}">
      <div class="body"><h4>${esc(m.name)}</h4><p>${esc(m.role)}</p></div>
    </div>`).join('');
}

/* ---------- 博客卡片：点击进详情页 ---------- */
function renderPosts(list) {
  $('#blogGrid').innerHTML = list.map((p, i) => `
    <article class="post reveal">
      <a href="/blog-detail.html?id=${i}"><img loading="lazy" src="${esc(p.image)}" alt=""></a>
      <div class="body">
        <div class="date"><i class="far fa-calendar"></i> ${esc(p.date)}</div>
        <h4><a href="/blog-detail.html?id=${i}">${esc(p.title)}</a></h4>
      </div>
    </article>`).join('');
}

/* ---------- 评价轮播：5 秒自动切换 + 圆点导航 ---------- */
let tIndex = 0;
function renderTestimonials(list) {
  $('#tTrack').innerHTML = list.map(t => `
    <div class="t-slide">
      <img loading="lazy" src="${esc(t.avatar)}" alt="${esc(t.name)}">
      <p>"${esc(t.text)}"</p><h4>${esc(t.name)}</h4><span>${esc(t.role)}</span>
    </div>`).join('');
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

/* ---------- 滚动进入动画 + 数字计数（本页专用 IntersectionObserver） ---------- */
function initReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      // 触发容器里的计数动画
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

/* ---------- 页面入口：并发拉数据 → 渲染 → 启动动画 ---------- */
(async () => {
  const [site, services, about, team, posts, testimonials] = await Promise.all([
    mountHeader(),
    apiGet('/api/services'), apiGet('/api/about'),
    apiGet('/api/team'), apiGet('/api/posts'), apiGet('/api/testimonials'),
  ]);
  await mountFooter(site);
  renderHero(site); renderServices(services); renderAbout(about);
  renderTeam(team); renderPosts(posts); renderTestimonials(testimonials);
  initReveal();
})().catch(e => console.error('首页渲染失败：', e));
