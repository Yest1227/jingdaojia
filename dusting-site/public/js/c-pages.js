/* ============================================================
 * 任务 C【C 组四页渲染】js/c-pages.js
 * 职责：pricing.html / blog.html / blog-detail.html / 404.html
 *       通过 <body data-page> 分发到对应渲染函数
 * ============================================================ */
import { $, esc, apiGet } from './utils.js';
import { mountHeader } from './common/header.js';
import { mountFooter } from './common/footer.js';

function initReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: .05 });
  document.querySelectorAll('.reveal:not(.in)').forEach(el => io.observe(el));
}

/* ================= C-1 价格页 ================= */
async function renderPricing() {
  const list = await apiGet('/api/pricing');

  // 三档套餐卡
  $('#pricingGrid').innerHTML = list.map(p => `
    <div class="plan reveal ${p.featured ? 'featured' : ''}">
      ${p.featured ? '<span class="badge">最受欢迎</span>' : ''}
      <h3>${esc(p.name)}</h3>
      <div class="price">¥${p.price}<span>${esc(p.period)}</span></div>
      <ul>${p.features.map(f => `<li><i class="fas fa-check"></i>${esc(f)}</li>`).join('')}</ul>
      <a href="/quote.html?service=${encodeURIComponent(p.name)}" class="btn ${p.featured ? 'btn-primary' : ''}"
         style="${p.featured ? '' : 'background:#e6f3f8;color:var(--primary)'}">选择此方案</a>
    </div>`).join('');

  // 功能对比表：行为权益，列为套餐（√ / —）
  const feats = [...new Set(list.flatMap(p => p.features))];
  $('#compareTable').innerHTML = `
    <table class="compare">
      <thead><tr><th>权益</th>${list.map(p => `<th>${esc(p.name)}</th>`).join('')}</tr></thead>
      <tbody>${feats.map(f => `
        <tr><td>${esc(f)}</td>${list.map(p =>
      `<td>${p.features.includes(f) ? '<i class="fas fa-check yes"></i>' : '<span class="no">—</span>'}</td>`).join('')}
        </tr>`).join('')}</tbody>
    </table>`;
}

/* ================= C-2 博客列表页 ================= */
async function renderBlog() {
  const list = await apiGet('/api/posts');
  $('#blogGrid').innerHTML = list.map((p, i) => `
    <article class="post reveal">
      <a href="/blog-detail.html?id=${i}"><img loading="lazy" src="${esc(p.image)}" alt=""></a>
      <div class="body">
        <div class="date"><i class="far fa-calendar"></i> ${esc(p.date)}</div>
        <h4><a href="/blog-detail.html?id=${i}">${esc(p.title)}</a></h4>
        <a class="read" href="/blog-detail.html?id=${i}">阅读全文 →</a>
      </div>
    </article>`).join('');
}

/* ================= C-3 博客详情页 ================= */
async function renderBlogDetail() {
  const id = new URLSearchParams(location.search).get('id') || '0';
  const list = await apiGet('/api/posts');
  const post = list[+id];

  // 文章不存在 → 引导回列表
  if (!post) {
    $('#detailBox').innerHTML = `<p class="empty-tip">文章不存在或已被删除，<a href="/blog.html">返回列表</a></p>`;
    return;
  }
  $('#detailBox').innerHTML = `
    <article class="post-detail">
      <div class="date"><i class="far fa-calendar"></i> ${esc(post.date)}</div>
      <h1>${esc(post.title)}</h1>
      <img loading="lazy" src="${esc(post.image)}" alt="">
      <!-- 正文：渲染 数据/博客.js 的 content 段落数组，逐段输出 -->
      ${(Array.isArray(post.content) && post.content.length)
        ? post.content.map(par => `<p>${esc(par)}</p>`).join('')
        : `<p>${esc(post.title)}。正文内容暂未录入，稍后补充。</p>`}
      <p>如果您需要预约文中提到的服务，欢迎 <a href="/quote.html">提交报价需求</a>，我们会在 1 小时内联系您。</p>
      <div class="detail-nav">
        <a href="/blog.html"><i class="fas fa-arrow-left"></i> 返回列表</a>
        ${list[+id + 1] ? `<a href="/blog-detail.html?id=${+id + 1}">下一篇 <i class="fas fa-arrow-right"></i></a>` : ''}
      </div>
    </article>`;
}

/* ================= C-4 404 页 ================= */
async function render404() {
  // 404 页只需显示头尾；标题改为"页面不存在"
  document.title = '页面不存在 - 净到家';
}

/* ================= 入口 ================= */
(async () => {
  const site = await mountHeader();
  await mountFooter(site);
  document.body.style.display = '';      // 404 页为避免闪烁先隐藏，头尾就绪后再显示
  const page = document.body.dataset.page;
  const tasks = { pricing: renderPricing, blog: renderBlog, detail: renderBlogDetail, '404': render404 };
  // blog-detail.html 的 data-page 是 blog，用 URL 路径区分列表/详情
  const key = location.pathname.includes('blog-detail') ? 'detail' : page;
  await tasks[key]();
  initReveal();
})().catch(e => console.error('C 组页面渲染失败：', e));