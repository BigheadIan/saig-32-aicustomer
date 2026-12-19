# 巴公房子 · Bagong House AI Concierge

**武汉 · 中英双语住客助手**　|　[Bilingual guide](docs/integration.md#english) · [2.5 与 3.5 同卷对照](docs/model-comparison.md) · [AI 实测报告](docs/ai-evaluation.md) · [各功能模型与调用占比](docs/model-usage.md) · [平台集成](docs/integration.md)

**[▶ 下载 9 分 29 秒平台实测影片（1080p）](https://raw.githubusercontent.com/BigheadIan/saig-32-aicustomer/main/docs/review/Bagong-32.mp4)　·　[一页说明](docs/review/one-page.pdf)　·　[5 张截图与验收时间轴](docs/review/README.md)　·　[20 问逐题记录](docs/review/results.md)**

住客用英文问退房后能否寄存行李。客服在工作台看到原文、中文译文和知识库建议，核对英文预览后再发送。如果住客想直接通话，网页电话也可以转接在线客服。需要补充毛巾时，住客提交服务单，在手机上查看接单、回复与结案进度。

[![平台客服接待工作台：英文来信、译文与回复预览](docs/review/platform/preview.png)](docs/review/README.md)

**影片导航**　00:24 服务总览 · 00:35 客服工作台 · 01:47 电话与语音转接 · 02:42 住客服务案件 · 03:34 人员权限 · 03:57 操作记录 · 04:08 服务报表 · 04:43 明暗主题及双语问答 · 06:05 代码与部署 · 07:30 模型评测 · 08:16 产品短片

[住客入口](https://ai-customer-service.timux.site/bagong.html) · [客服登录](https://ai-customer-service.timux.site/login?tenant=cs_bagong) · [平台操作与完整验收时间轴](docs/review/README.md)

**当前版本：试用版。** 住宿政策为示例，服务单不直连真实酒店前台，也不会自动预订、扣费、批准延迟退房或安排车辆。工作台画面来自实际平台代码的隔离测试，含尚未上线的新版案件流程。

## 一键本地体验

以下为独立的轻量演练环境，供评审核对基础流程。影片中的完整工作台、登录权限、电话和报表需[平台宿主](docs/integration.md)。

无需 API Key，不用另外安装数据库或 npm 依赖。下载或克隆仓库后，任选一种方式：

- **Node.js 24+**：在仓库目录运行 `npm start` 或 `node start.mjs`。Windows 可双击 `start.cmd`，macOS 可执行 `./start.command`。
- **Docker Compose**：运行 `docker compose up --build`。停止后运行 `docker compose down`。

打开 [住客页](http://127.0.0.1:3200/) 和 [单机演练页](http://127.0.0.1:3200/desk)。地址仅在启动后可用。请只使用虚构资料；单机演练页供单机演练，无生产登录，不对公网开放。服务单保存在 SQLite，停止再启动后仍可查。

**两分钟体验：**

1. 住客页输入 “Could I get two towels?”，点 **Request service**。检查数量为 2，选择在大堂交接，核对后确认提交。
2. 客服台点击「接单」，填写 “Your towels are ready in the lobby.”，确认后标记已处理。
3. 回到住客页打开「我的进度」，查看同一单号的回复。页面恢复前台时会刷新，也可以手动刷新。
4. 点击「人工客服 / Live agent」，在单机演练页点「接取文字客服」，住客发问，客服输入回复并发送。住客可结束对话；无人接取时可选「住客服务 · 留言」。
5. 停止再启动，核对启动日志里的服务单数量。用同一浏览器查看原单号和回复；Docker 使用命名卷，普通 `docker compose down` 保留数据。

| 能力 | 本地体验 | 集成到客服平台后 |
| --- | --- | --- |
| 44 个主题、88 条中英回答 | 本地规则匹配 | 已发布资料 + Gemini 理解与跨语言追问 |
| 服务单、留言、回复与进度 | SQLite 持久化，单机客服台 | 数据库、坐席权限、并发接单保护、站内提醒 |
| 亮暗主题 | 住客与模拟客服台 | 住客、问答浮窗、专属登录及工作台 |
| 一键转人工 | 两个页面实际收发，测试人员接取 | 登录坐席接取与回复 |
| 双向翻译、语音 | 不调用 | 按平台配置和浏览器能力提供 |

[住客在线示范](https://ai-customer-service.timux.site/bagong.html) · [双语知识库与浮窗](https://ai-customer-service.timux.site/bagong-widget-test.html) · [亮暗主题对比](docs/integration.md#亮色与暗色)

## 工程审查与复现

- **前端**：[住客页](demo/guest.js)与[单机演练页](demo/desk.js)分别通过 JSON 接口访问后端，手机端可切中英文与明暗主题。无需浏览器插件。
- **后端**：[Node HTTP 服务](start.mjs)处理请求、同源校验和浏览器归属；[SQLite 数据层](backend/preview-store.mjs)用参数化查询和事务读写服务单、接待会话和消息。完整平台另用 React、Express、PostgreSQL 与 WebSocket。
- **数据**：Node 在 `.local/bagong.sqlite` 自动建表；[容器](compose.yaml)使用独立的 `bagong-data` 卷，两种启动方式不共享数据。浏览器凭证有效期为 24 小时，清除凭证不删除历史工单。人工文字对话结束时删除该会话和消息。只用模拟资料，不提供证件上传。
- **部署**：[Dockerfile](Dockerfile)以非特权账号启动，端口只映射至本机。不要把没有生产鉴权的单机演练页发布到公网。[独立在线示范地址](https://ai-customer-service.timux.site/bagong.html)为平台版本，更新节奏与本地版不同。
- **项目管理**：用 [Git 提交记录](https://github.com/BigheadIan/saig-32-aicustomer/commits/main/)跟踪独立变更；[Actions](https://github.com/BigheadIan/saig-32-aicustomer/actions)核验密钥、题库、服务单、SQLite 重开、评测与启动。住宿资料由[核对表](docs/hotel-review.csv)跟踪核定状态，未核定前按示例处理。
- **复测**：核对 [20 道改写题](cases.json)预期主题及答案关键词；换问法另测。先用「人工客服」让两端互发文字，再确认同一单号重启后可查。不要把自动匹配率当成人工验收成绩。

## 模型来源与资料引用

本地体验使用规则和 [44 组中英文资料](backend/data/bagong32.json)，无需调用外部模型。历史资料如[武汉市政府转载《长江日报》](https://www.wuhan.gov.cn/zjwh/whly/202205/t20220524_1976148.shtml)，保留原文链接、日期和发布方；住宿时段为自拟说明。

完整平台的文字理解和翻译由 [Google Gemini 2.5 Flash-Lite](https://ai.google.dev/gemini-api/docs/models/gemini-2.5-flash-lite) 提供，使用[服务端适配器](backend/src/services/bagongModel.js)。统计窗口内成功的大模型请求 25 次，问答理解占 92%，聊天记录翻译占 8%（含 11 次测试）。[完整口径与非测试占比](docs/model-usage.md)。语音输入使用浏览器 [SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)，预生成播报使用 Microsoft Edge TTS 的 Xiaoxiao / Jenny 音色（[微软音色资料](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts) · [音频清单](admin/public/bagong-audio/index.js)），不计入上述文字模型分母。

## 客服第一次值班

[客服快速上手](docs/agent-guide.md) · [后台操作说明源码](admin/src/pages/BagongHelp.jsx)

在平台左侧打开「操作说明」，可查看接待步骤、英文回复示例和交班提醒。单机演练页也有「两条毛巾」练习，展开即可跟做。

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
node evaluation/verify.mjs     # 离线重算历史评测和三组模型对照，不调用模型
node scripts/check-secrets.mjs # 在 Git 仓库内检查暂存的文件，不输出密钥值
```

- [模型与比例](docs/model-usage.md)：按功能区分大模型、知识库、浏览器识别、预生成语音和人工服务。
- [源码集成说明](docs/integration.md)：本仓库提供独立体验版和租户扩展，不包含私有平台、生产数据库或凭证。完整部署需要匹配的宿主及独立服务端配置。
- [试运营与企业微信规划](docs/pilot.md)：酒店资料核定、值班流程与下一步渠道接入。
