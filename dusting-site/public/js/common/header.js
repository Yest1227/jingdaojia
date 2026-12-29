/* ============================================================
 * 任务 A-1【公共头】js/common/header.js
 * 职责：每个页面顶部只放一个 <div id="app-header"></div> 容器，
 *       本模块负责把「顶部信息栏 + 吸顶导航」渲染进去并绑定交互：
 *  - 渲染营业时间 / 地址 / 电话(tel:) / 邮箱(mailto:) / 社交图标
 *  - 导航高亮：按 <body data-page="xxx"> 自动匹配当前页
 *  - 移动端汉堡菜单开合
 * ============================================================ */
import { $, $$, esc, socialLinkHtml } from '../utils.js';

/** 导航配置：href ↔ 页面 data-page 值一一对应 */
const NAV = [
  { page: 'index',    href: '/index.html',   text: '首页' },
  { page: 'about',    href: '/about.html',   text: '关于我们' },
  { page: 'services', href: '/services.html',text: '服务项目' },
  { page: 'team',     href: '/team.html',    text: '服务团队' },
  { page: 'cases',    href: '/cases.html',   text: '客户案例' },
  { page: 'pricing',  href: '/pricing.html', text: '价格方案' },
  { page: 'blog',     href: '/blog.html',    text: '动态资讯' },
  { page: 'contact',  href: '/contact.html', text: '联系我们' },
];

/** 挂载公共头，返回站点数据（footer / 页面渲染还要用） */
export async function mountHeader() {
  const site = await apiSite();

  // 1) 拼装顶部信息栏 + 导航
  $('#app-header').innerHTML = `
    <div class="top-header">
      <div class="container top-header-in">
        <div class="top-left"><ul>
          <li><i class="fas fa-clock"></i>${esc(site.hours)}</li>
          <li><i class="fa-solid fa-location-dot"></i>${esc(site.address)}</li>
        </ul></div>
        <div class="top-right">
          <ul>
            <li><a href="${esc(site.phoneHref)}"><i class="fas fa-phone"></i>服务热线：${esc(site.phone)}</a></li>
            <li><a href="${esc(site.emailHref)}"><i class="fas fa-envelope"></i>${esc(site.email)}</a></li>
          </ul>
          <div class="social-icons">
            <a href="javascript:" class="social-link" data-wechat title="微信客服"><i class="fa-brands fa-weixin"></i></a>
            ${site.socials.map(socialLinkHtml).join('')}
          </div>
        </div>
      </div>
    </div>
    <header id="navbar">
      <div class="container nav-in">
        <a class="brand" href="/index.html"><i class="fa-solid fa-broom"></i><span>${esc(site.name)}</span></a>
        <nav id="navMenu">
          ${NAV.map(n =>
            `<a href="${n.href}" data-page="${n.page}">${n.text}</a>`).join('')}
        </nav>
        <a href="/quote.html" class="btn btn-primary nav-cta">立即预约</a>
        <button id="hamburger" aria-label="菜单"><i class="fas fa-bars"></i></button>
      </div>
    </header>`;

  // 2) 当前页导航高亮（body 上约定 data-page="xxx"）
  const cur = document.body.dataset.page;
  $$('#navMenu a').forEach(a => a.classList.toggle('active', a.dataset.page === cur));

  // 3) 汉堡菜单：小屏点开侧滑导航
  $('#hamburger').addEventListener('click', () => $('#navMenu').classList.toggle('open'));
  // 点击任意导航项后自动收起菜单
  $$('#navMenu a').forEach(a => a.addEventListener('click', () => $('#navMenu').classList.remove('open')));

  // 4) 滚动效果：吸顶导航加阴影 + 滚过 400px 显示返回顶部按钮
  window.addEventListener('scroll', () => {
    const y = scrollY;
    $('#navbar').classList.toggle('scrolled', y > 40);
    $('#backToTop')?.classList.toggle('show', y > 400);
  });

  return site;
}

/** 拉取站点信息（/api/site），失败时给出兜底数据保证页面能渲染 */
async function apiSite() {
  try {
    const r = await fetch('/api/site');
    if (!r.ok) throw 0;
    return await r.json();
  } catch {
    return {
      name: '净到家', phone: '-', phoneHref: 'tel:', email: '-',
      emailHref: 'mailto:', address: '', hours: '', wechatId: '', wechatQr: '', socials: [],
    };
  }
}
