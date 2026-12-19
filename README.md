# 巴公房子 · Bagong House AI Concierge

**武汉 · 中英双语住客助手**　|　[Bilingual guide](docs/integration.md#english) · [AI 实测报告](docs/ai-evaluation.md) · [各功能模型与调用占比](docs/model-usage.md) · [平台集成](docs/integration.md)

住客问早餐时间时，助手从双语资料中找答案。住客需要两条毛巾时，助手让住客核对数量和交接方式，确认后发给客服。客服接单、回复，住客回到同一浏览器就能看进度。

<p>
  <img width="237" src="docs/guest-light.png" alt="住客端中文问答与服务入口">
  <img width="237" src="docs/request-review.png" alt="英文核对两条毛巾和大堂交接">
  <img width="237" src="docs/request-repair.png" alt="暗色模式下的设施报修">
</p>

**当前版本：试用版。** 住宿政策为示例，服务单不直连真实酒店前台，也不会自动预订、扣费、批准延迟退房或安排车辆。下方截图来自本地集成测试。在线示范站与代码版本可能不同。

## 一键本地体验

无需 API Key、数据库或安装 npm 依赖。下载或克隆仓库后，任选一种方式：

- **Node.js 20+**：在仓库目录运行 `npm start` 或 `node start.mjs`。Windows 可双击 `start.cmd`，macOS 可执行 `./start.command`。
- **Docker Compose**：运行 `docker compose up --build`。停止后运行 `docker compose down`。

打开 [住客页](http://127.0.0.1:3200/) 和 [本地客服台](http://127.0.0.1:3200/desk)。地址仅在启动后可用。请只使用虚构资料；本地客服台供单机演练，无生产登录，不对公网开放。停止进程即清空服务单。

**两分钟体验：**

1. 住客页输入 “Could I get two towels?”，点 **Request service**。检查数量为 2，选择在大堂交接，核对后确认提交。
2. 客服台点击「接单」，填写 “Your towels are ready in the lobby.”，确认后标记已处理。
3. 回到住客页打开「我的进度」，查看同一单号的回复。页面恢复前台时会刷新，也可以手动刷新。
4. 试试「客服留言」与「设施报修」。住客可以只咨询而不提交；断网时未确认送达的请求可用原单号重试。

| 能力 | 本地体验 | 集成到客服平台后 |
| --- | --- | --- |
| 44 个主题、88 条中英回答 | 本地规则匹配 | 已发布资料 + Gemini 理解与跨语言追问 |
| 服务单、留言、回复与进度 | 本机内存，模拟坐席 | 数据库、坐席权限、并发接单保护、站内提醒 |
| 亮暗主题 | 住客与模拟客服台 | 住客、问答浮窗、专属登录及工作台 |
| 真人对话、双向翻译、语音 | 不调用 | 按平台配置和浏览器能力提供 |

[住客在线示范](https://ai-customer-service.timux.site/bagong.html) · [双语知识库与浮窗](https://ai-customer-service.timux.site/bagong-widget-test.html) · [亮暗主题对比](docs/integration.md#亮色与暗色)

## 客服第一次值班

[客服快速上手](docs/agent-guide.md) · [后台操作说明源码](admin/src/pages/BagongHelp.jsx)

在平台左侧打开「操作说明」，可查看接待步骤、英文回复示例和交班提醒。本地客服台也有「两条毛巾」练习，展开即可跟做。

## 从提问到服务单

九类入口：补充毛巾、用品借用、客房清洁、行李寄存、延迟退房、设施报修、叫车协助、投诉建议、客服留言。输入文字时可按关键词推荐表单；也可直接从「住客服务」选择。模型没有建单权限。

```mermaid
flowchart LR
    A[中英文提问] --> B{已有标准答案?}
    B -- 是 --> C[双语知识库]
    B -- 否 --> D[文本意图与上下文理解]
    D --> E{有可用依据?}
    E -- 是 --> C
    E -- 否 --> F[澄清或提示核实]
    A --> G[填写服务需求]
    G --> H{住客确认?}
    H -- 是 --> I[等待客服接单]
    H -- 否 --> J[不提交]
    I --> K[处理并确认公开回复]
    K --> L[住客查看进度与结果]
```

<p><img width="67%" src="docs/request-desk.png" alt="客服在案件中心接单并回复"><img width="17.8%" src="docs/request-result.png" alt="住客查询结果"></p>

服务单只显示给相应浏览器和获授权的客服。请不要填写姓名、房号、证件或联系方式。需要核对房间时由酒店另行确认。离开共用设备前，使用「清除本机查询权限」。详见[试运营清单](docs/pilot.md)。

## 评测与验证

在 44 个非标准文字问题上，旧版命中 32 题，新版命中 40 题。固定版本后新增 12 道有依据问题，命中 8 题。另有 4 道无依据请求，均未选择无关条目。[评测报告](docs/ai-evaluation.md)列出三批真实请求的判分口径、失败案例、耗时与费用估算。**这些数据不是住客实际解决率。**

```sh
npm test                       # 题库、转接意图、语音资源、主题和服务单逻辑
node evaluation/verify.mjs     # 离线重算三批评测结果，不调用模型
node scripts/check-secrets.mjs # 在 Git 仓库内检查暂存的文件，不输出密钥值
```

- [模型与比例](docs/model-usage.md)：按功能区分大模型、知识库、浏览器识别、预生成语音和人工服务。
- [源码集成说明](docs/integration.md)：本仓库提供独立体验版和租户扩展，不包含私有平台、生产数据库或凭证。完整部署需要匹配的宿主及独立服务端配置。
- [试运营与企业微信规划](docs/pilot.md)：酒店资料核定、值班流程与下一步渠道接入。
