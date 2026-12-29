# 净到家 — 专业家政清洁与维护服务（多页面版 · 按任务拆分源码）

基于 chinaz 模板 202595003468 中文化并扩展为完整多页面网站。
**源码按任务分包**：A 公共+首页 / B 关于服务团队案例 / C 价格博客404 / D 联系FAQ报价表单。
零依赖，`node 服务器入口.js` 直接运行。

## 运行

```bash
node 服务器入口.js
# 前台 http://localhost:3000    后台 http://localhost:3000/admin（口令 admin2024）
```

## 页面与路由

| 任务 | 页面 | 路径 |
|------|------|------|
| A | 首页三套（经典/商务/简约） | `/` `/index-2` `/index-3` |
| B | 关于我们 / 服务 / 团队 / 客户案例 | `/about` `/services` `/team` `/cases` |
| C | 价格方案 / 博客列表+详情 / 404 | `/pricing` `/blog` `/blog-detail?id=N` |
| D | 联系我们 / FAQ / 免费报价 | `/contact` `/faq` `/quote?service=xxx` |
| — | 后台管理 | `/admin` |

## 源码结构（任务 ↔ 文件对照）

```
dusting-site/
├── 服务器入口.js                    # 入口：只负责启动服务
├── config.js                    # 端口/口令/路径配置
├── 路由分发.js                    # 路由分发器
├── 路由/                      # 各接口路由
│   ├── api-data.js              #   数据 API
│   ├── contact.js               #   预约/报价（含扩展字段 extra）
│   ├── newsletter.js            #   订阅
│   ├── admin.js                 #   后台管理
│   ├── images.js                #   占位图/伪二维码
│   └── static.js                #   页面路由表 + 404
├── 业务/                    # 业务逻辑
│   ├── 预约业务.js          #   预约存取
│   └── 订阅业务.js    #   订阅存取
├── 工具/                       # 工具
│   ├── response.js  json-store.js
├── 数据/                        # 中文站点数据（site/业务/about/team/pricing/testimonials/posts/faq）
└── public/
    ├── index.html / index-2.html / index-3.html   # 任务 A：首页三套
    ├── about / services / team / cases .html      # 任务 B
    ├── pricing / blog / blog-detail / 404 .html   # 任务 C
    ├── contact / faq / quote .html                # 任务 D
    ├── admin.html               # 后台
    ├── css/ common home group-b group-c group-d admin .css   # 对应各任务样式
    └── js/
        ├── utils.js             # 任务 A：公共工具
        ├── common/header.js     # 任务 A：公共头（导航/吸顶/汉堡）
        ├── common/footer.js     # 任务 A：公共尾（页脚/微信弹窗/订阅/返回顶部）
        ├── index.js / index-2.js / index-3.js   # 任务 A：三套首页各自逻辑
        ├── b-pages.js           # 任务 B：关于/服务/团队/案例
        ├── c-pages.js           # 任务 C：价格/博客/详情/404
        ├── d-pages.js           # 任务 D：联系/FAQ
        └── form.js              # 任务 D：报价表单生成+校验+提交（联系页复用）
```

## API

```
GET  /api/site|services|about|team|pricing|testimonials|posts|faq
POST /api/contact      预约/报价（手机号校验；area/rooms/freq 等扩展字段存入 extra）
POST /api/newsletter   订阅
GET/DELETE /api/admin/leads|subs      后台（Header: X-Admin-Token）
GET  /img/:seed        占位图；/img/qr-* 伪二维码
```

## 自定义

改 `数据/site.js` 换品牌/电话/微信号/社交链接；改 `数据/*.js` 换文案。
