/* ============================================================
 * 后端【服务项目数据】data/services.js
 * 职责：六项服务（图标/标题/描述/价格），首页与服务页共用
 * ============================================================ */
module.exports = [
  { icon: 'broom',         title: '日常保洁', desc: '客厅卧室全面清扫、桌面除尘、地面拖洗，按小时计费，灵活便捷。', price: '¥50/小时起', image: '/images/svc-daily.jpg' },
  { icon: 'shower',        title: '深度清洁', desc: '厨房重油污、卫生间水垢霉斑专项处理，还原洁净本色。',          price: '¥399/次起', image: '/images/svc-deep.jpg' },
  { icon: 'hand-sparkles', title: '玻璃清洁', desc: '内外窗玻璃、推拉门、玻璃隔断专业擦拭，无水痕无死角。',        price: '¥15/平米',  image: '/images/svc-glass.jpg' },
  { icon: 'plug',          title: '家电清洗', desc: '油烟机、空调、洗衣机拆洗除垢，延长寿命更健康。',              price: '¥120/台起', image: '/images/svc-appliance.jpg' },
  { icon: 'shield-virus',  title: '除螨除菌', desc: '高温蒸汽+紫外线双重除菌，床垫沙发全面除螨。',                 price: '¥299/次起', image: '/images/svc-mite.jpg' },
  { icon: 'warehouse',     title: '开荒保洁', desc: '新房装修后全屋开荒，从顶到地一站式精细保洁。',                price: '¥8/平米',   image: '/images/svc-renovation.jpg' },
];
