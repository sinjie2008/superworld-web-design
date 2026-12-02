# SW-TYPE-20261202 · 全站排版、间距与响应式校准

- 状态 / Owner · **VERIFIED** / Sol。
- Scope · `C:/laragon/www/superworld-web-design` · `http://127.0.0.1:4173/`。调整现有 SCSS 的排版、间距、对齐和响应式值。按项目规范同步改过的 CSS 缓存版本，并重新生成 Worker。
- 验收 · 审计所有独特模板，九种指定宽度下用 Ego Browser 记录实际渲染。Terra 独立完成前后对照，覆盖主要 UI 交互。构建、现有回归和只读 FECS 检查通过。
- 前端 · `main` / `af1912cec5a703a46a35379fdbb2a9cbec44779a`。基线工作树干净，GitHub `refs/heads/main` 与检查点相同。
- 后端（只读） · `main` / `37d187d7b320c54c09446cffd39868f961805715`，GitHub `refs/heads/main` 相同。基线已有 `.codex-attachments/`、`TASK_STATUS.md`、`tasks/` 未跟踪。
- Jev · `mcp__jev__jev_classify` / TypeSafe `jev-latest`。三个 auto 路由，置信度均为 1。渲染审计及复核 → Terra，样式源审计 → Luna，整合实施与终验 → Sol。
- 证据 · `C:/Users/sIn.jie/ego/superworld-visual-20261202/`。Ego Browser 2.2.1；Terra baseline task space 5。
- 初始检查 · 4173 首页、直接 FECS health、4173 代理 health 和 tree 均 HTTP 200。基线 `npm run validate` 通过，覆盖 24 routes、HTML 及 Spec Search 生命周期。
- 最后更新 · 2026-12-02 00:39:18 +08:00（Asia/Singapore）。

| ID | 页面或组件 | Agent / Jev | Audit | 已识别问题 | Implementation | Desktop | Tablet | Mobile | Terra | Regression | Blocker |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| BASE | Git、服务与现有测试 | Sol | VERIFIED | 基线记录见上 | — | — | — | — | — | VERIFIED | — |
| SHELL | Header、移动导航、footer、breadcrumbs | Terra / Luna / Sol | VERIFIED | 手机面包屑行高 32→24，导航可访问 | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | — |
| CORP | 首页、公司、成就、质量、可持续性、地点 | Terra / Luna / Sol | VERIFIED | 共享手机面包屑，保留各页标题及统计卡层级 | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | — |
| PROD | Products、General、Automotive、分类/Family、Series | Terra / Luna / Sol | VERIFIED | 长路径行距，稀疏至密集数据；开发诊断缩略 EXCLUDED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | — |
| APP | 应用总览、市场详情和系统、tabs/hotspots | Terra / Luna / Sol | VERIFIED | 1101–1350 px 应用三列卡片横向溢出 | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | — |
| SPEC | Specification Search、筛选、表格 | Terra / Luna / Sol | VERIFIED | 共享手机面包屑，保留表格与内部滚动 | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | — |
| NEWS | 新闻列表与变体、详情、活动日历 | Terra / Luna / Sol | VERIFIED | 共享手机面包屑，列表和单页布局保留 | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | — |
| FORMS | Support 表单变体、询价车、确认、404 | Terra / Luna / Sol | VERIFIED | 详情分组间距、询价面包屑和确认标题断点 | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | — |

### 审计与实施

- Unslop 方向 · 服务工程客户的电子元件目录和企业网站。维持技术信息的准确、紧凑和清晰。Poppins 与 Inter 继续承担标题、表单和参数表的既有角色。优先改善长标签和分组间距。保留批准的 19 张配色参考及实际图片、网格、导航和数据流程。
- Jev 复评 · `mcp__jev__jev_decide` / TypeSafe `jev-latest` 选择 Astra 做针对性的独立技术审查（概率 .80、置信度 .75）。Sol 拥有 SCSS、版本和生成文件，Terra 独立做视觉复测，Luna 提供只读审计。
- 路由 · 24 条注册/产物测试路由，产品 Group / Family / Series 由 FECS 树匹配。应用总览及六个市场覆盖专用 Automotive、Communication 与共用市场模板；用 system / application 参数覆盖子系统状态。新闻加空结果和有内容的过滤状态；Support 加普通、技术、RFQ、Quality、Appointment、Anonymous；询价覆盖空车、带实物行、确认页，并检查 404。

| 优先级 | 页面/选择器 | 基线 → 实施 | 宽度 | 原因与验证 | 负责人 |
| --- | --- | --- | --- | --- | --- |
| P1 | 应用总览 `.market-grid > .market-card` | `min-inline-size: auto → 0` | 1101–1350 px 已复现 | 410 px 固有宽度使 1280 px 文档溢出 92 px，1101 px 溢出 264 px。浏览器临时测试保留三列、38 px 间距和原内边距。复查展开与收起。 | Terra / Sol |
| P2 | 共享 `.crumb` 和 `.inquiry-page > .crumb` | `line-height: 32px → 24px`；共享手机内边距沿用 16 px token | ≤560 px | 缩短短标签和多行产品路径的行距，保留询价页既有间隔与平板专用值。复核长路径折行和高度。 | Luna / Terra / Sol |
| P2 | Support `.support-details-columns` | `margin-top: 64px → 40px` | ≤1024 px | 收紧同一表单分组间空白；仍大于 16–20 px 组内间距。复核几个表单变体、必填提示及展开控件。 | Sol / Terra |
| P2 | `.thanks-page .thanks h1` | 平板 72 px → 36 px，同一响应字号与原页面标题 token 衔接 | 561–1199 px 涉及新下限，≥1200 px 接原曲线 | 1024 px 不再出现大于桌面标题的字号跳变，保留 36 px 手机与 42 px 大桌面。复核边界、换行和继续浏览。 | Sol / Terra / Astra |

### 实施后检查

- 生产 `npm run build`、`npm run check:catalog-diagnostics`、`npm run validate` 全通过。开发 `npm run build:dev` 和 `npm run validate` 通过，前端目标预览继续使用开发构建并返回 `/styles.css?v=dev-196`。
- Astra 技术独审 PASS，26 个 Worker 响应对照通过。生产和开发 CSS 差异一致，除五处预期样式值，其余声明值、顺序、选择器及媒体条件相同。应用脚本、规格搜索资源及模型查看器逐字节一致。详见证据目录 `astra-technical-review.md`。
- FECS 直接访问与 4173 代理的 13 个只读接口状态、响应契约和数据摘要匹配；A4K 与 AQ4K 的发布 PDF 均返回 HTTP 200 且签名有效。见 `api-after.json`。19 张批准配色参考 SHA-256 不变；前端图片目录没有 Git diff；后端实际 HEAD 与工作树状态保持基线。
- EXCLUDED · FECS 开发诊断标记 `.catalog-diagnostic-label` 在 78 px 容器中截短说明，发布版没有这些标记。现有 CTA 与成就页一次性展示间距、字号按其视觉语境保留。Event Calendar 的 `.sr-only` 标题由项目故意视觉隐藏。
- Terra 在 Ego Browser 独立前后复测。39 个代表路由/查询状态 × 9 个指定宽度无页面级横向溢出。应用卡片展开、收起另测 14 个宽度，既有 3/2/1 列与 38/24/16 px 间距一致。保存 1440/768/390 px 及目标断点截图、检阅重点组件和状态；Sol 补拍数据加载完成的稀疏 Series 桌面图。
- Sol 补核 44 个路由/查询状态 × 9 个宽度，共 396 项。无页面级横向溢出或同源资源 HTTP 4xx/5xx 或未捕获 JS 异常。开发诊断标签在狭窄容器内的截短已记 EXCLUDED。
- 14 个浏览器交互及定向复核通过，验证桌面与移动导航、菜单下拉、地点及新闻搜索、产品列表与 Series 搜索/分页、Specification Search 的分类筛选和选择、应用 tabs 和图中热点、询价数量和移除、PDF、Support 原生表单校验与预约/匿名、感谢页入口。表单操作限于前端验证。
- 证据总表 · [VERIFICATION.md](C:/Users/sIn.jie/ego/superworld-visual-20261202/VERIFICATION.md)。前端最后 HEAD 仍为 `af1912c`，预览保留 dev 模式，改动留在本地工作树。后端 HEAD 仍为 `37d187d`，tracked diff 为空且原有未跟踪项状态相同。无剩余阻碍。
## 历史记录

# Specification Search Series 图片与 SPQ

| 项目 | 记录 |
| --- | --- |
| Goal / Scope | 4173 使用实际 FECS 图片与 SPQ，验证 PDF 下载、General、Automotive 与响应式 |
| Owner | Sol 统筹和终验。Luna Frontend 实现媒体解析。Luna Backend 实现 SPQ。Jev MCP 批量分类。 |
| Status | VERIFIED |
| Blockers | 无。3 条 General Series 缺图像及 PDF，168 条 Series 缺 SPQ。 |

- 使用 `seriesImage` 和共用媒体解析器。4173 通过 FECS 提供已验证的目录图片与规格书。图片缺失或 HTTP 404 使用本地回退。SPQ 保持现有列位置。
- 341 个唯一图片均通过 HTTP GET 和 SHA-256。495 个 PDF 均通过 HTTP HEAD。绝对、相对和 404 路径已核对。
- 浏览器验证 General 和 Automotive 的图片、SPQ、分类、筛选、SKU 搜索、数值排序和分页。1440/768/390px 布局及 80×80 图像尺寸与基线一致，两份实际下载的规格书逐字节一致。
- `npm run build:dev`、`npm run build:prod` 和各自 `npm run validate` 均通过，20 条路由。4173 使用隔离构建的 v106，原工作区生成文件 SHA-256 已复核。
- **Modified files** `src/app/features/spec-search/media-url.js`、`src/app/features/spec-search/render.js`、`scripts/dev.mjs`、`scripts/validate-artifact.mjs`、`src/pages/layouts/document.html`、`README.md`、`MEMORY.md`、`TASK_STATUS.md`。
- **Next Steps** 任务验收完成。源数据缺口已列于证据。
- [后端任务记录](../Foundational-Electronics-Core-Systems/TASK_STATUS.md) · [核对报告](%LOCALAPPDATA%/SpecSearch-QA/20261117-2020/VERIFICATION.md)

- **Last Updated** 2026-11-17 20:43:28 +08:00（Asia/Singapore）


## FECS Family 横幅 — 2026-11-19

- **Goal / Scope** 用 FECS 数据为 General 和 Automotive 的七个 Family 加载实物图，保留响应式图框和已有交互。
- **Status** VERIFIED。
- **Completed** 通过既有 `category_banner_image_media_id` hydration 加载七个真实 Media Library 公开别名。4173 已在 1440、768、390 px 验证 21 个横幅位置，均正确绑定、完整加载、无元件裁切或横向溢出。
- **Verification** 隔离执行 dev/prod 构建及各自 `npm run validate`，均通过 20 路由。真实浏览器的 Products 根页 32 个、General 24 个、Automotive 8 个已绑定分类图标通过。A4K、AQ4K 已实际下载并核对 SHA-256。Astra 独立复核完成。
- **Next Steps** 交付完成。
- **Last Updated** 2026-11-19 16:25:32+08:00（Asia/Singapore）。

[后端验收报告](../Foundational-Electronics-Core-Systems/tasks/product-family-banner-generation-2026-11-19/VERIFICATION_REPORT.md)


## FECS Family 横幅 v2

- **状态** VERIFIED。General 和 Automotive 的七张重设计横幅通过原有 FECS hydration 加载。
- **验证** 1440、768、390 px 共 21 个横幅位置正确映射，实际视口像素符合居中 cover。导航、分类图标和页面布局通过前后对账。
- **更新时间** 2026-11-24 09:34:34 +08:00（Asia/Singapore）。
- [v2 验收报告](../Foundational-Electronics-Core-Systems/tasks/product-family-banner-generation-2026-11-19/redesign-v2/VERIFICATION_REPORT.md)

## 2026-11-25 frontend recovery (Remote Desktop Commander)
- Canonical frontend: C:\laragon\www\superworld-web-design; preview http://127.0.0.1:4173/
- Preserved both source projects and Git histories at %LOCALAPPDATA%\Superworld-Recovery\20261125-115205 (node_modules excluded).
- Merged four market pages, 16 systems, 56 module controls into the newer frontend. Original 32 SCSS/protected application files byte-identical to backup. Live FECS retained; no backend writes.
- Production build, HTML formatting, diagnostics exclusion, and 24-route artifact/lifecycle checks passed. Browser: 75 route/width checks; 16 systems and 56 cards; test selector for 3D printers corrected and retested. 14 series API/image/PDF/parts checks passed.
- QA logs: %LOCALAPPDATA%\Superworld-Recovery\20261125-115205\final-browser-qa.jsonl and %LOCALAPPDATA%\Superworld-Recovery\20261125-115205\final-api-qa.json. Existing illustration quality and hotspot evidence remain a separate task. Recovery checkpoint: recovery/2026-11-25; do not overwrite or revert. Do not use lo-wireframe as current frontend.

## Application technical exploded views — 2026-11-25

- **Goal / Scope** 16 application systems, all 56 original circuit blocks, responsive browser behaviour and live FECS regression checks.
- **Status** VERIFIED.
- **Completed** 16 original engineering WebPs with 56 correctly registered hotspots. Removed 13 replaced and unreferenced assets. Kept the published cuffless pressure research image. Original source and retired assets are recoverable from the 9b33602 archive.
- **Verification** On v166 at 4173, all 144 system/viewport combinations passed. Chromium exercised 56 mouse and 56 touch actions, 112 rendered Series associations, and all 16 active system tabs at 320 px. Both local builds passed the 24-route validation. Latest v166 independently retained the separate FECS Summary work. The protected pages, four Product routes, A4K file, FECS fingerprints and Inquiry cart passed.
- **Next Steps** Acceptance complete.
- **Blockers** None. Technical part-level detail is best read from the full-size drawings or desktop images.
- **Last Updated** 2026-11-25 21:05:29 +08:00 (Asia/Singapore).
- [Final verification report](C:/Users/sIn.jie/AppData/Local/Superworld-Application-QA/20261125-4173/VERIFICATION_REPORT.md) · [56 complete mappings](C:/Users/sIn.jie/AppData/Local/Superworld-Application-QA/20261125-4173/HOTSPOT_MAPPING.json)

| System | Route | Original art | New art | Original blocks | Verified targets | Research / architecture | Replacement / mapping | Desktop / tablet / mobile | Functional | Independent review | Cleanup | Status |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- | --- | --- | --- | --- |
| Speakers | /applications/consumer?system=speakers | speakers-exploded-view.webp | speakers-technical-exploded.webp | 4 | 4 | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED |
| Hearable Products | /applications/consumer?system=hearables | hearables-board-disassembly.webp | hearables-technical-exploded.webp | 3 | 3 | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED |
| Unmanned Aerial Vehicle | /applications/consumer?system=uav | uav-camera-disassembly.webp | uav-technical-exploded.webp | 4 | 4 | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED |
| Robotic Cleaner | /applications/consumer?system=robotic-cleaner | Pending | robotic-cleaner-technical-exploded.webp | 6 | 6 | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED |
| Air Purifier | /applications/consumer?system=air-purifier | air-purifier-control-assembly.webp | air-purifier-technical-exploded.webp | 4 | 4 | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED |
| Blood Pressure Devices | /applications/healthcare?system=blood-pressure | blood-pressure-cuff-disassembly.webp | blood-pressure-technical-exploded.webp | 5 | 5 | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED |
| Electronic Thermometer | /applications/healthcare?system=thermometer | thermometer-display-disassembly.webp | thermometer-technical-exploded.webp | 5 | 5 | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED |
| Hearing Aid | /applications/healthcare?system=hearing-aid | Pending | hearing-aid-technical-exploded.webp | 1 | 1 | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED |
| Industrial Robots | /applications/industrial?system=industrial-robots | kuka-controller-cabinet.webp | industrial-robots-technical-exploded.webp | 1 | 1 | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED |
| 3D Printers | /applications/industrial?system=3d-printers | 3d-printers-exploded-view.webp | 3d-printers-technical-exploded.webp | 4 | 4 | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED |
| Security Products | /applications/industrial?system=security-products | security-camera-disassembly.webp | security-products-technical-exploded.webp | 4 | 4 | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED |
| Smart Meter | /applications/industrial?system=smart-meter | openzmeter-assembly.webp | smart-meter-technical-exploded.webp | 3 | 3 | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED |
| LED Lighting | /applications/industrial?system=led-lighting | led-lighting-exploded-view.webp | led-lighting-technical-exploded.webp | 2 | 2 | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED |
| Thermostat | /applications/smart-home?system=thermostat | thermostat-disassembly.webp | thermostat-technical-exploded.webp | 3 | 3 | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED |
| Smart Coffee Machine | /applications/smart-home?system=coffee-machine | coffee-machine-control-assembly.webp | coffee-machine-technical-exploded.webp | 4 | 4 | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED |
| Keyless Entry Door Lock | /applications/smart-home?system=door-lock | Pending | door-lock-technical-exploded.webp | 3 | 3 | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED | VERIFIED |

## FECS Series Summary hydration — 2026-11-25

- **Goal / Scope** Bind seven product family tables and Series overviews to FECS Summary API, preserving the live Applications work.
- **Status** VERIFIED
- **Baseline** main 9b33602, pre-change 4173 and ongoing Applications edits preserved. Before screenshots and generated worker archived.
- **Verification** Live 4173 serves production app.js?v=166. Seven families and 499 rows match the API by ID/path and display. Independently checked 63 before and 63 after screenshots at nine widths, mobile column labels, A4K PDF bytes, failed requests, and rapid navigation. Development and production builds and 24-route validations pass.
- **Regression** Home, product index and groups, six Applications, A4K/SCI0402C, Spec Search, Inquiry and Support browser checks passed. Existing Applications HTML and 16 assets matched the preview baseline. Existing PDF downloads, A4K search, I²R loss, SCI pagination, cart quantity and removal, and Support validation verified.
- **Performance** Viewport sample v166 requests one batch per family with zero per-row Facets/Detail calls. General EMC first visible row median 763 → 321 ms over five comparable navigations.
- **Open data issues** Three existing unmapped image/PDF pairs render the unavailable state. No outstanding frontend integration blocker.
- [Implementation report](C:/Users/sIn.jie/AppData/Local/FECS-Series-Summary-QA/IMPLEMENTATION_REPORT.md)
- **Last Updated** 2026-11-25 20:43:31 +08:00 (Asia/Singapore)

## Dynamic Series Detail and section visibility — 2026-11-25

- **Goal / Scope** General / Automotive 的共享 API 详情渲染、规格列、媒体、sticky 导航和询价。
- **Status** VERIFIED。4173 使用生产 app v170、CSS v167。
- **Completed** Tree 路由和规范身份驱动同一个详情模板。使用 FECS Summary 显示尺寸、零件数和工程范围。Series metadata、已验证媒体及全系列 Facets 决定显示内容。保留分页、筛选、搜索及跨页选中。I²R 与实测曲线各自展示。
- **Verification** 499 个活动系列与 6,334 个零件全量核对。独立 Chromium 40/40，补充浏览器 9/9，A4K / SCI0402C 各八个宽度，稀疏布局、单图纸、320 px 指针与键盘、真实 PDF 哈希及受控 GLB 通过。开发与生产各 24 条路由校验通过，32 个保护的 Applications 源码及资产 SHA-256 一致。
- **Blockers** 无。现有目录中的三个缺图及 PDF 系列和零零件系列按实际资料显示。GLB、后页专属字段和产品 PDF 的情形经受控夹具验证。
- **Next Steps** 本地交付与验收完成。
- [完整验收报告](C:/Users/sIn.jie/AppData/Local/FECS-Dynamic-Series-QA/VERIFICATION.md) · [FECS 任务状态](../Foundational-Electronics-Core-Systems/TASK_STATUS.md)
- **Last Updated** 2026-11-26 03:39:30 +08:00 (Asia/Singapore).

## Superworld Electronics 参考图配色 · 2026-12-01

- **任务 ID** SW-COLOR-20261201。用户已批准 CSS-only 实施。
- **总状态** IMPLEMENTED。已部署并检查本地 `http://127.0.0.1:4173/`。逐项 BLOCKED / NOT_VERIFIED 条件见下方。
- **基线** `C:/laragon/www/superworld-web-design`，`main`，HEAD `9dbb365f4b30eb2697258ebaf1f7ceb61e40e598`。原先变更的 Worker 已备份，Hero 素材及 `MEMORY.md` 字节核对一致。
- **源文件** `src/styles/pages/` 下的 `_a4k.scss`、`_applications.scss`、`_company.scss`、`_inquiry.scss`、`_locations.scss`、`_market-applications.scss`、`_news.scss`、`_products.scss`、`_quality.scss`、`_spec-search.scss`、`_support.scss`、`_thank-you.scss`。现行 `worker/index.js` 由构建产出。
- **检查** 开发构建、24 个注册路由及生命周期校验、Git diff 校验均通过。82 个非 CSS 响应字节相同。Ego 前后 29 个路径 / 322 次宽度核验；桌面、平板和手机均有截图。活站 4173 两份样式和两份 JS 的响应哈希对应已验证的生成产物。
- **路由与复核** Jev MCP `jev_classify` 六类均 auto；五位 Luna 按样式分工，Terra 运行 Ego，Astra 独立复核。MAIN 核对生成物、页面和回归证据。

| 参考 | 路由 | 区域 | DOM 选择器 | 主要 HEX | 负责 | 实施状态 | 桌面 / 平板 / 手机 | 功能及证据 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| REF-01 | `/applications/communication` | 路由摘要 / 系统选中 | `.communication-route-copy` / `.system-tab-btn.active` | `#50C177` | applications | VERIFIED | 可见对应项已测 | [前后对照](C:/Users/sIn.jie/ego/superworld-coloring-20261201/BEFORE_AFTER.md) |
| REF-02 | `/applications` | 市场与页尾 CTA | `.market-grid > .market-card` / `.application-benefits .cta` | `#FFFFFF` / `#F5F7FA` | applications | VERIFIED | 可见对应项已测 | [前后对照](C:/Users/sIn.jie/ego/superworld-coloring-20261201/BEFORE_AFTER.md) |
| REF-03 | `/support?type=general` | Inquiry 与 HQ | `.support-inquiry-panel` / `.support-location-card[aria-label]` | `#F5F7FA` / `#50C177` | locations | IMPLEMENTED | 可见对应项已测 | [前后对照](C:/Users/sIn.jie/ego/superworld-coloring-20261201/BEFORE_AFTER.md) |
| REF-04 | `/company/achievements` | 主奖与排名 | `.award-card.featured` / `.enterprise-awards-grid` | `#50C177` / `#4C77BB` | company | VERIFIED | 可见对应项已测 | [前后对照](C:/Users/sIn.jie/ego/superworld-coloring-20261201/BEFORE_AFTER.md) |
| REF-05 | `/company` | 统计、时间轴 | `.company-profile-section .stat-grid` / `.timeline-item.active .timeline-circle` | `#3EC272` / `#50C177` | company | IMPLEMENTED | 可见对应项已测 | [前后对照](C:/Users/sIn.jie/ego/superworld-coloring-20261201/BEFORE_AFTER.md) |
| REF-06 | `/company/quality` | Validation 选中 | `.quality-main-tab[aria-selected=true]` | `#50C177` | company | VERIFIED | 可见对应项已测 | [前后对照](C:/Users/sIn.jie/ego/superworld-coloring-20261201/BEFORE_AFTER.md) |
| REF-07 | `/inquiry` | 商品详情表头 / 隔行 | `.inquiry-summary-header` / `.cart-row:nth-child(even)` | `#4C77BB` / `#F5F7FA` | news_tools | VERIFIED | 可见对应项已测 | [前后对照](C:/Users/sIn.jie/ego/superworld-coloring-20261201/BEFORE_AFTER.md) |
| REF-08 | `/thank-you` | 感谢面板 | `.thanks-page .thanks` | `#F5F7FA` | news_tools | VERIFIED | 可见对应项已测 | [前后对照](C:/Users/sIn.jie/ego/superworld-coloring-20261201/BEFORE_AFTER.md) |
| REF-09 | `/news?category=business&subcategory=csr` | Calendar panel | `.news-page .event-box` | `#4C77BB` | news_tools | VERIFIED | 可见对应项已测 | [前后对照](C:/Users/sIn.jie/ego/superworld-coloring-20261201/BEFORE_AFTER.md) |
| REF-10 | `/news/radial-leaded-inductor` | 规格表头 | `.news-article-body .a4k-table-wrap th` | `#4C77BB` | news_tools | VERIFIED | 可见对应项已测 | [前后对照](C:/Users/sIn.jie/ego/superworld-coloring-20261201/BEFORE_AFTER.md) |
| REF-11 | `/news?category=product&subcategory=eol` | News 外壳 / 实例缺失 | `.news-page .event-box` / `.news-list-meta` | `#4C77BB` | news_tools | BLOCKED | 可见对应项已测 | [前后对照](C:/Users/sIn.jie/ego/superworld-coloring-20261201/BEFORE_AFTER.md) |
| REF-12 | `/news/event-calendar` | 列表与分页 | `.news-event-table th` / `.pagination button` | `#4C77BB` / `#50C177` | news_tools | VERIFIED | 可见对应项已测 | [前后对照](C:/Users/sIn.jie/ego/superworld-coloring-20261201/BEFORE_AFTER.md) |
| REF-13 | `/locations` | HQ 与目录 | `.location-group[data-location-type=office] .location-card:first-child` | `#50C177` | locations | VERIFIED | 可见对应项已测 | [前后对照](C:/Users/sIn.jie/ego/superworld-coloring-20261201/BEFORE_AFTER.md) |
| REF-14 | `/products/general/emc/a4k` | 摘要、表头、现有 CTA | .a4k-summary-grid / .a4k-table-wrap | `#50C177` / `#4C77BB` | products | BLOCKED | 可见对应项已测 | [前后对照](C:/Users/sIn.jie/ego/superworld-coloring-20261201/BEFORE_AFTER.md) |
| REF-15 | `/products/general/emc` | 系列列表 | `.product-family-page .table-wrap thead th` | `#4C77BB` | products | VERIFIED | 可见对应项已测 | [前后对照](C:/Users/sIn.jie/ego/superworld-coloring-20261201/BEFORE_AFTER.md) |
| REF-16 | `/products/general` | 磁性类别带 | `.product-group-page` 内 Magnetic section | `#F5F7FA` | products | IMPLEMENTED | 可见对应项已测 | [前后对照](C:/Users/sIn.jie/ego/superworld-coloring-20261201/BEFORE_AFTER.md) |
| REF-17 | `/products` | 发布区 | `section:has(.product-release-carousel)` | `#F5F7FA` | products | VERIFIED | 可见对应项已测 | [前后对照](C:/Users/sIn.jie/ego/superworld-coloring-20261201/BEFORE_AFTER.md) |
| REF-18 | `/tools/spec-search` | Facet / 表头 / 询价 | `.facet-card` / `#results-table th` / `#inquiry-button` | `#FFFFFF` / `#4C77BB` | news_tools | VERIFIED | 可见对应项已测 | [前后对照](C:/Users/sIn.jie/ego/superworld-coloring-20261201/BEFORE_AFTER.md) |

- **BLOCKED** EOL 示例行及其页码、A4K 编号分页与第二 CTA 没有当前 DOM / 数据。REF-16 未显示 WPT，Contact 另三卡及 REF-05 非活动细圈缺少独立、可靠的参考取样。
- **NOT_VERIFIED** A4K 没有可见 3D 控件。全站 console 逐路由采集未运行。已实测的功能与状态请见验证报告。
- **证据** [完整验收](C:/Users/sIn.jie/ego/superworld-coloring-20261201/IMPLEMENTATION.md) · [样式差异](C:/Users/sIn.jie/ego/superworld-coloring-20261201/css-diff-evidence.json) · [响应式矩阵](C:/Users/sIn.jie/ego/superworld-coloring-20261201/final-matrix-summary.json) · [4173 活站](C:/Users/sIn.jie/ego/superworld-coloring-20261201/live-4173-evidence.json) · [原始生成物备份](C:/Users/sIn.jie/ego/superworld-coloring-20261201/preapproval-artifacts.json)。
- **更新时间** 2026-12-01 17:11:27 +08:00（Asia/Singapore）。

## Superworld Electronics REF-19 · Sustainability

- **任务 ID** SW-COLOR-20261201 / REF-19。**VERIFIED** 对应页面 `/company/sustainability` 的现有颜色目标，已在本地 4173 生效。
- **源文件与目标** `src/styles/pages/_sustainability.scss`。Luna 测量和实施，MAIN 用 Ego Browser 验证。范围覆盖 `.anchor-nav-track a.is-active`、`.esg-pillar-card`、`.environmental-stewardship-section .card`、`.integrity-principle-card`、`.misconduct-panel` 与 `.misconduct-contact`。主要 HEX 为 `#50C177`、`#4C77BB`、`#061B3C`、`#F5F7FA`、`#FFFFFF`、`#111111`。
- **验证** 桌面、平板与手机共 27 个宽度。前后几何经稳定资源复核一致，1,590 次颜色断言通过，两组轮播和锚点在 1440 / 834 / 390 px 实测通过。24 条注册路由产物及生命周期校验、生成 Worker 差异检查通过。
- **BLOCKED** 原图的 Social Responsibility 独立导航项缺少当前页面元素；轮播沿用已存在的选中状态。
- **证据** [逐区颜色及前后截图](C:/Users/sIn.jie/ego/superworld-coloring-20261201/sustainability/VERIFICATION.md) · [现场核验](C:/Users/sIn.jie/ego/superworld-coloring-20261201/sustainability/live.json)。
- **更新时间** 2026-12-01 22:09:05 +08:00（Asia/Singapore）。
