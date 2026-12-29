/* ============================================================
 * 任务 B【B 组四页渲染】js/b-pages.js
 * 职责：about.html / services.html / team.html / cases.html
 *       四个页面共用本脚本，通过 <body data-page="..."> 分发：
 *  - about    → 公司介绍 + 数据计数 + 价值观 + 发展时间线
 *  - services → 服务卡片 + 四步流程 + CTA
 *  - team     → 团队成员卡片
 *  - cases    → 客户案例卡片 + 满意度计数
 * ============================================================ */
import { $, $$, esc, apiGet } from './utils.js';
import { mountHeader } from './common/header.js';
import { mountFooter } from './common/footer.js';

/* ================= 通用：滚动进入动画 ================= */
function initReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      $$('.num', en.target).forEach(el => {         // 容器内的计数器一起触发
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

/* ================= B-1 关于我们 ================= */
async function renderAbout() {
  const a = await apiGet('/api/about');

  // 图文介绍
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

  // 价值观卡片（静态内容，属于页面文案而非接口数据）
  $('#valueGrid').innerHTML = `
    <div class="value-card value-safe reveal"><i class="fas fa-shield-halved"></i>
      <h4>安全可靠</h4><p>技师身份核验、持证上岗、意外保险全覆盖。</p></div>
    <div class="value-card value-care reveal"><i class="fas fa-hand-holding-heart"></i>
      <h4>用心服务</h4><p>统一服务标准，不满意 24 小时内免费返工。</p></div>
    <div class="value-card value-price reveal"><i class="fas fa-tags"></i>
      <h4>透明定价</h4><p>明码标价无隐形消费，先报价后服务。</p></div>`;

  // 发展时间线
  $('#timeline').innerHTML = [
    ['2014', '净到家成立，从 3 人小团队起步'],
    ['2017', '技师突破 50 人，建立标准化培训体系'],
    ['2021', '服务家庭突破 1000 户，上线在线预约'],
    ['2024', '全城 6 大服务网点，技师 150 余人'],
  ].map(([y, t]) => `
    <div class="timeline-item reveal"><div class="tl-year">${y}</div><div class="tl-text">${t}</div></div>`).join('');
}

/* ================= B-2 服务页 ================= */
async function renderServices() {
  const list = await apiGet('/api/services');

  // 服务卡片（带价格，点击去报价页自动带服务类型）
  $('#serviceGrid').innerHTML = list.map(x => `
    <div class="svc reveal">
      ${x.image ? `<img loading="lazy" class="svc-img" src="${esc(x.image)}" alt="${esc(x.title)}">` : ''}
      <div class="svc-icon"><i class="fa-solid fa-${esc(x.icon)}"></i></div>
      <h4>${esc(x.title)}</h4><p>${esc(x.desc)}</p>
      <div class="svc-foot"><span class="svc-price">${esc(x.price)}</span>
        <a href="/quote.html?service=${encodeURIComponent(x.title)}" class="read">立即预约 →</a></div>
    </div>`).join('');

  // 四步流程（静态文案）
  $('#stepGrid').innerHTML = [
    ['fa-phone',   '1. 预约咨询', '电话 / 在线表单 / 微信，任选其一', 'step-book'],
    ['fa-list-check', '2. 确认方案', '客服 1 对 1 确认服务内容与时间', 'step-plan'],
    ['fa-person-broom', '3. 上门服务', '技师准时上门，全程按标准执行', 'step-visit'],
    ['fa-heart',   '4. 验收回访', '客户验收满意后结算，客服定期回访', 'step-review'],
  ].map(([i, t, d, cls]) => `
    <div class="step-card ${cls} reveal"><i class="fas ${i}"></i><h4>${t}</h4><p>${d}</p></div>`).join('');
}

/* ================= B-3 团队页 ================= */
async function renderTeam() {
  const list = await apiGet('/api/team');
  $('#teamGrid').innerHTML = list.map(m => `
    <div class="member reveal">
      <img loading="lazy" src="${esc(m.photo)}" alt="${esc(m.name)}">
      <div class="body"><h4>${esc(m.name)}</h4><p>${esc(m.role)}</p></div>
    </div>`).join('');
}

/* ================= B-4 客户案例页 ================= */
async function renderCases() {
  const [list, about] = await Promise.all([
    apiGet('/api/testimonials'), apiGet('/api/about'),
  ]);

  $('#caseGrid').innerHTML = list.map(t => `
    <div class="t-slide reveal case-card">
      <img loading="lazy" src="${esc(t.avatar)}" alt="${esc(t.name)}">
      <p>"${esc(t.text)}"</p><h4>${esc(t.name)}</h4><span>${esc(t.role)}</span>
    </div>`).join('');

  // 复用关于页的统计数据做"服务数据"计数
  $('#caseCounters').innerHTML = about.stats.map(st => `
    <div class="counter reveal">
      <div class="num" data-target="${st.value}" data-suffix="${esc(st.suffix)}">0${esc(st.suffix)}</div>
      <div class="lbl">${esc(st.label)}</div>
    </div>`).join('');
}

/* ================= 入口：挂载头尾 + 按 data-page 分发 ================= */
(async () => {
  const site = await mountHeader();
  await mountFooter(site);
  const page = document.body.dataset.page;
  const tasks = { about: renderAbout, services: renderServices, team: renderTeam, cases: renderCases };
  await tasks[page]();
  initReveal();
})().catch(e => console.error('B 组页面渲染失败：', e));
