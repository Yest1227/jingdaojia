/* ============================================================
 * 任务 D-3+【免费报价计算器】js/quote-calculator.js
 * 职责：报价页（quote.html）的预估报价引擎
 *  - QUOTE_RULES          全部计价规则集中在此，调价只改本文件
 *  - calculateQuote()     纯计算函数（不碰 DOM，方便单独测试/复用）
 *  - bindQuoteCalculator()绑定“计算预估报价”按钮，渲染结果卡片
 *  计价公式：面积 × 项目单价 + 房间附加费 − 频率折扣（不低于项目最低收费）
 *  说明：结果为预估参考价，最终以客服确认为准
 * ============================================================ */
import { esc, toast } from './utils.js';

/* ---------- 计价规则配置（想调价格，只动这里） ---------- */
export const QUOTE_RULES = {
  /** ① 服务项目单价（元/㎡）：报价主体 = 面积 × 单价
   *    key 必须与服务下拉的选项文字一致（服务接口 /api/services 的 title）
   *    取值参考“服务项目”页展示价：玻璃清洁 ¥15/㎡、开荒保洁 ¥8/㎡ */
  serviceUnitPrice: {
    '日常保洁': 3.5,   // ≈ ¥50/小时，约 1 小时做 15㎡
    '深度清洁': 5,
    '玻璃清洁': 15,
    '家电清洗': 3,
    '除螨除菌': 4,
    '开荒保洁': 8,
  },

  /** ② 每个项目的最低收费（元）：面积很小时按最低收费算
   *    取值参考“价格方案”页：日常保洁 ¥99 起、深度清洁 ¥399 起 */
  serviceMinCharge: {
    '日常保洁': 99,
    '深度清洁': 399,
    '玻璃清洁': 150,
    '家电清洗': 240,
    '除螨除菌': 299,
    '开荒保洁': 300,
  },

  /** ③ 房间附加费：前 freeRooms 间不另收费，超出每间加 perRoom 元 */
  roomSurcharge: { freeRooms: 2, perRoom: 80 },

  /** ④ 面积保底（㎡）：填写面积小于该值时按该值计，避免超小单失真 */
  minArea: 30,

  /** ⑤ 服务频率折扣（0~1）：长期固定客户享优惠，一次性无折扣 */
  freqDiscount: {
    '一次性的': 0,
    '每周固定': 0.15,
    '每月固定': 0.10,
    '待定': 0,
  },
};

/** 金额格式化：¥ + 千分位整数 */
const fmt = n => '¥' + Math.round(n).toLocaleString('zh-CN');

/**
 * 纯计算：根据报价四要素（服务项目/面积/房间数/频率）算预估价
 * 公式：max(面积×单价, 项目最低收费) + 房间附加费 − 频率折扣
 * @param {{service?:string, area?:*, rooms?:*, freq?:string}} input 表单四要素
 * @returns {{ok:true, lines:{label:string,value:string}[], subtotal:number,
 *           rate:number, discount:number, total:number}
 *          |{ok:false, error:string}}
 */
export function calculateQuote({ service = '', area = '', rooms = '', freq = '' } = {}) {
  const unit = QUOTE_RULES.serviceUnitPrice[service];
  if (!unit) return { ok: false, error: '请选择服务项目' };

  const a = parseFloat(area);
  if (!a || a <= 0) return { ok: false, error: '请填写正确的房屋面积（㎡）' };

  // ① 面积费用（保底面积兜底）
  const useArea = Math.max(a, QUOTE_RULES.minArea);
  const areaFee = Math.round(useArea * unit);

  // ② 房间附加费：'4 室及以上' → parseInt 得 4；未填按 1 室
  const roomCount = parseInt(String(rooms), 10) || 1;
  const extraRooms = Math.max(0, roomCount - QUOTE_RULES.roomSurcharge.freeRooms);
  const roomFee = extraRooms * QUOTE_RULES.roomSurcharge.perRoom;

  // 小计：面积费 + 房间附加费，但不低于项目最低收费
  const raw = areaFee + roomFee;
  const minCharge = QUOTE_RULES.serviceMinCharge[service] ?? 0;
  const minApplied = raw < minCharge;
  const subtotal = Math.max(raw, minCharge);

  // ③ 频率折扣
  const rate = QUOTE_RULES.freqDiscount[freq] ?? 0;
  const discount = Math.round(subtotal * rate);

  const lines = [
    { label: `面积费用（${useArea}㎡ × ¥${unit}/㎡）`, value: fmt(areaFee) },
  ];
  if (extraRooms > 0) {
    lines.push({
      label: `房间附加费（${extraRooms} 间 × ¥${QUOTE_RULES.roomSurcharge.perRoom}）`,
      value: fmt(roomFee),
    });
  }
  if (minApplied) {
    lines.push({ label: `${service} · 按最低收费计`, value: fmt(minCharge), note: true });
  }

  return { ok: true, lines, subtotal, rate, discount, total: subtotal - discount };
}

/** 结果卡片 HTML（标签来自表单/配置，仍统一过 esc 防注入） */
function resultHtml(r, freq) {
  const lines = r.lines.map(l =>
    `<div class="qr-line${l.note ? ' qr-note-line' : ''}"><span>${esc(l.label)}</span><b>${l.value}</b></div>`
  ).join('');
  const discountLine = r.discount > 0
    ? `<div class="qr-line discount"><span><i class="fa-solid fa-tag"></i> ${esc(freq)} · 优惠 ${Math.round(r.rate * 100)}%</span><b>-${fmt(r.discount)}</b></div>`
    : '';
  return `
    <div class="quote-result-card">
      <div class="qr-head"><i class="fa-solid fa-file-invoice-dollar"></i> 预估报价结果</div>
      ${lines}
      <div class="qr-line qr-sub"><span>小计</span><b>${fmt(r.subtotal)}</b></div>
      ${discountLine}
      <div class="qr-total"><span>预估总价</span><b>${fmt(r.total)}</b></div>
      <p class="qr-note"><i class="fa-solid fa-circle-info"></i>
        以上为系统预估价，仅供参考；实际费用会因现场状况、清洁重点等因素略有浮动，最终以客服确认为准。
        提交表单后，客服将在 1 小时内与您电话确认。</p>
    </div>`;
}

/**
 * 绑定计算器：点击“计算预估报价”→ 读取表单 → 校验 → 渲染结果卡片
 * @param {HTMLFormElement} form       报价表单
 * @param {(result:object|null)=>void} [onCalculated] 计算后的回调
 *        （成功传结果，失败传 null），供提交时把预估价一并带给后端
 */
export function bindQuoteCalculator(form, onCalculated) {
  const btn = form.querySelector('#calcQuoteBtn');
  const box = form.querySelector('#quoteResult');
  if (!btn || !box) return;

  btn.addEventListener('click', () => {
    const data = Object.fromEntries(new FormData(form));
    const r = calculateQuote(data);
    if (!r.ok) {
      toast(r.error, true);
      box.hidden = true;
      box.innerHTML = '';
      onCalculated?.(null);
      return;
    }
    box.innerHTML = resultHtml(r, data.freq);
    box.hidden = false;
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    onCalculated?.(r);
  });
}
