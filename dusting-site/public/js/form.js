/* ============================================================
 * 任务 D-4【表单交互】js/form.js
 * 职责：quote.html（报价页）的表单引擎（联系页已移除表单，不再引用本文件）
 *  - quoteFormBuilder(opts)   生成表单 HTML（字段可配置）
 *  - bindQuoteForm(id, site)  绑定校验 + 提交逻辑
 *  校验规则：姓名必填、手机号 11 位、邮箱格式（选填）、日期不可选过去
 *  提交：POST /api/contact → toast 反馈 → 成功后重置
 *  报价页（full 模式）额外接入免费报价计算器 js/quote-calculator.js：
 *  点“计算预估报价”出明细卡片，预估价随表单一并提交给后端（存 extra）
 * ============================================================ */
import { $, esc, apiGet, apiPost, toast } from './utils.js';
import { mountHeader } from './common/header.js';
import { mountFooter } from './common/footer.js';
import { bindQuoteCalculator } from './quote-calculator.js';

/* ---------- 服务/时间段等下拉选项（与后端服务数据保持一致） ---------- */
const SERVICE_OPTIONS = ['日常保洁','深度清洁','玻璃清洁','家电清洗','除螨除菌','开荒保洁'];
const TIME_OPTIONS = ['08:00 - 10:00','10:00 - 12:00','14:00 - 16:00','16:00 - 18:00','18:00 - 20:00','时间灵活'];

/**
 * 生成表单 HTML
 * @param {object} site   站点数据（服务列表来源）
 * @param {boolean} full  true=报价页完整版（面积/房间/频率）；false=联系页简版
 */
/** 生成表单 HTML（导出供复用；full=true 报价页完整版，false 简版） */
export function quoteFormBuilder(site, full) {
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  const todayStr = today.toISOString().slice(0, 10);

  const rowFull = full ? `
      <div class="row">
        <div><label>房屋面积（㎡）</label><input name="area" type="number" min="0" placeholder="如：89"></div>
        <div><label>房间数量</label>
          <select name="rooms"><option>1 室</option><option>2 室</option><option>3 室</option><option>4 室及以上</option></select>
        </div>
      </div>
      <div class="row">
        <div><label>服务频率</label>
          <select name="freq"><option>一次性的</option><option>每周固定</option><option>每月固定</option><option>待定</option></select>
        </div>
        <div><label>期望服务日期</label><input name="date" type="date" min="${todayStr}" value="${todayStr}"></div>
      </div>` : `
      <div class="row">
        <div><label>预约日期</label><input name="date" type="date" min="${todayStr}" value="${todayStr}"></div>
        <div><label>时间段</label>
          <select name="time">${TIME_OPTIONS.map(t => `<option>${t}</option>`).join('')}</select>
        </div>
      </div>`;

  return `
    <form class="quote-form reveal in" id="quoteForm">
      <div class="row">
        <div><label>您的姓名 *</label><input name="name" required placeholder="如：张女士"></div>
        <div><label>手机号 *</label><input name="phone" required maxlength="11" placeholder="11 位手机号"></div>
      </div>
      <div class="row">
        <div><label>邮箱（选填）</label><input name="email" type="email" placeholder="接收确认信息"></div>
        <div><label>服务项目</label>
          <select name="service">${SERVICE_OPTIONS.map(t => `<option>${t}</option>`).join('')}</select>
        </div>
      </div>
      ${rowFull}
      <label>补充说明</label>
      <textarea name="message" rows="3" placeholder="特殊情况、清洁重点等（选填）"></textarea>
      ${full ? `
      <div class="quote-actions">
        <button class="btn btn-outline" type="button" id="calcQuoteBtn">
          <i class="fa-solid fa-calculator"></i> 计算预估报价
        </button>
        <button class="btn btn-primary" type="submit">
          <i class="fa-solid fa-paper-plane"></i> 立即预约
        </button>
      </div>
      <div id="quoteResult" class="quote-result" hidden></div>` : `
      <button class="btn btn-primary" type="submit">提交预约</button>`}
    </form>`;
}

/** 校验手机号（中国大陆 11 位，容忍空格/横线） */
const isPhone = v => /^1[3-9]\d{9}$/.test(String(v).replace(/[\s-]/g, ''));

/** 校验邮箱（选填字段，空值直接通过） */
const isEmail = v => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

/* ---------- 预估报价弹窗：提交成功后弹出（预估价优先用计算器结果，其次按规则估算） ---------- */
function computeEstimate(data, svcList) {
  const area = Number(data.area) || 0;
  const svc = (svcList || []).find(s => s.title === data.service);
  const m = svc && /¥\s*(\d+)\s*\/(小时|平米|台|次|月)/.exec(svc.price || '');
  let price = 99;
  if (m) {
    const n = Number(m[1]);
    if (m[2] === '小时') price = n * 4;
    else if (m[2] === '平米') price = n * Math.max(area || 60, 30);
    else if (m[2] === '台') price = n * 2;
    else price = n;
  }
  const perSqm = m && m[2] === '平米';
  if (!perSqm) {
    const roomFactor = { '1 室': 1, '2 室': 1.1, '3 室': 1.25, '4 室及以上': 1.5 }[data.rooms] || 1;
    const areaFactor = area > 120 ? 1.5 : area > 80 ? 1.25 : 1;
    price *= Math.max(areaFactor, roomFactor);
  }
  if (data.freq === '每周固定') price *= 0.85;
  else if (data.freq === '每月固定') price *= 0.95;
  return Math.round(price);
}

function showQuoteModal(data, estimate) {
  const overlay = document.createElement('div');
  overlay.className = 'modal quote-modal';
  overlay.innerHTML = `
    <div class="modal-box quote-box">
      <button class="modal-close" data-close-quote aria-label="关闭">&times;</button>
      <h3>预估报价</h3>
      <div class="quote-price"><span>¥</span><b>${estimate}</b><span class="qi-unit">起 / 次</span></div>
      <ul class="quote-lines">
        <li><span>服务项目</span><b>${esc(data.service)}</b></li>
        ${data.area ? `<li><span>房屋面积</span><b>${esc(data.area)} ㎡</b></li>` : ''}
        ${data.rooms ? `<li><span>房间数量</span><b>${esc(data.rooms)}</b></li>` : ''}
        ${data.freq ? `<li><span>服务频率</span><b>${esc(data.freq)}</b></li>` : ''}
        ${data.date ? `<li><span>期望日期</span><b>${esc(data.date)}</b></li>` : ''}
      </ul>
      <p class="qi-note">以上为系统预估价，客服将在 1 小时内电话与您确认最终价格。</p>
      <div class="qi-actions">
        <a class="btn btn-primary" href="/pricing.html">查看价格方案</a>
        <button class="btn qi-btn" type="button" data-close-quote>知道了</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  requestAnimationFrame(() => overlay.classList.add('show'));
  const close = () => overlay.remove();
  overlay.addEventListener('click', e => {
    if (e.target === overlay || e.target.closest('[data-close-quote]')) close();
  });
  document.addEventListener('keydown', function onEsc(e) {
    if (e.key === 'Escape') { close(); document.removeEventListener('keydown', onEsc); }
  });
}
/** 绑定表单交互：前端校验 → POST → toast → 重置（导出供复用） */
export function bindQuoteForm(site, full, svcList = []) {
  const f = $('#quoteForm');
  // 报价页支持 ?service=xxx 预选服务（首页服务卡/价格卡跳转过来）
  const preset = new URLSearchParams(location.search).get('service');
  if (preset && f.service) {
    [...f.service.options].some(o => { if (o.text === preset) { f.service.value = preset; return true; } });
  }

  // 报价页：挂上免费报价计算器，记住最近一次预估价（提交时一并带给后端）
  let lastEstimate = null;
  if (full) bindQuoteCalculator(f, r => { lastEstimate = r ? r.total : null; });

  f.addEventListener('submit', async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(f));

    // 前端先行校验，给出更友好的即时反馈（后端仍会再验一遍）
    if (!data.name?.trim()) return toast('请填写您的姓名', true);
    if (!isPhone(data.phone)) return toast('请填写正确的 11 位手机号', true);
    if (!isEmail(data.email)) return toast('邮箱格式不正确', true);

    // 报价页：带上系统预估价，后端存进 extra，客服跟进时参考
    if (full && lastEstimate != null) data.estimate = `预估 ¥${lastEstimate}`;

    const j = await apiPost('/api/contact', data);
    toast(j.message || j.error, !j.ok);
    if (j.ok) {
      showQuoteModal(data, lastEstimate ?? computeEstimate(data, svcList));
      f.reset(); lastEstimate = null; $('#quoteResult')?.setAttribute('hidden', '');
    }
  });
}

/* ---------- 入口：根据页面决定表单形态 ---------- */
(async () => {
  const site = await mountHeader();
  await mountFooter(site);
  const full = document.body.dataset.page === 'quote';   // quote 页=完整版
  $('#formBox').innerHTML = quoteFormBuilder(site, full);
  // 服务下拉带上真实服务项（保留默认选项在第一位），列表同时供估价兜底使用
  let svc = [];
  try {
    svc = await apiGet('/api/services');
    const sel = $('#quoteForm select[name=service]');
    sel.innerHTML = svc.map(s => `<option>${esc(s.title)}</option>`).join('');
    const preset = new URLSearchParams(location.search).get('service');
    if (preset) sel.value = preset;
  } catch { /* 服务接口失败时保留默认选项 */ }
  bindQuoteForm(site, full, svc);
})();
