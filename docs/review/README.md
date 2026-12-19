# 32 · 巴公房子中英文住客助手与客服工作台

**[下载完整影片 · 09:29 · 1080p](https://raw.githubusercontent.com/BigheadIan/saig-32-aicustomer/main/docs/review/Bagong-32.mp4)** · [字幕](Bagong-32.srt) · [一页说明](one-page.pdf) · [公开代码录制版本](https://github.com/BigheadIan/saig-32-aicustomer/tree/dcc8cd3) · [示范站](https://ai-customer-service.timux.site/bagong.html)

住客用英文询问退房后能否寄存行李，客服查看中文译文和推荐内容，编辑英文后再发出。影片接着演示一次网页电话转真人、一张毛巾服务单，以及主管如何查接待记录和报表。

**画面来源。** 00:12 为线上住客入口与客服登录页；后台演练来自实际平台代码（宿主版本 `90bbd1d`）在隔离环境中的操作，使用测试账号与 PostgreSQL，包含尚未部署至示范站的流程。画面由浏览器操作帧、录屏、命令和日志节选剪辑而成，含 AI 合成旁白，等待时间有压缩。公开仓库包含本题扩展及可单独运行的轻量体验版，不含通用宿主源码和生产凭证。片中接待操作使用平台工作台，不是轻量体验页。

[![客服工作台：英文提问、中文翻译和英文预览](platform/preview.png)](platform/preview.png)

## 住客与客服 · 按章节核对

| 时间 | 看什么 | 验收依据 |
| --- | --- | --- |
| 00:12 / 00:24 | 线上入口、[主管服务总览](platform/overview.png) | 区分今日对话、等待、处理中、值班与未结案件。 |
| 00:35 / 00:46 | 客服上线、住客一键转人工 | 住客点 Live agent，工作台收到请求，客服接取。 |
| 00:56 / 01:26 | 双语接待 | 英文原文与中文译文、知识库推荐、可编辑预览；[住客收到英文回复](screens/05-live-agent.png)。 |
| 01:47 / 01:58 | 网页电话、AI 语音转真人 | 手机点电话再点 Live agent，[来电提示](platform/ring.png)与排队同时出现。 |
| 02:08 / 02:29 | [接听、静音、挂断](platform/active4.png) | 两个浏览器使用模拟麦克风。[收发采样](platform/rtp.json)头尾双方音频包均由 147 增至 386；不是两部真机的音质或跨网 TURN 验证。 |
| 02:42 / 03:04 / 03:23 | [住客服务案件](platform/settled.png) | 两条毛巾、大堂交接，核对、提交、接单、预览、回复、结案，手机进度与后台单号一致。 |
| 03:34 / 03:45 | 人员与[页面权限](platform/perms.png) | 一线账号访问人员管理被带回工作台；主管管理人员，平台管理员查看页面权限。未改生产权限。 |
| 03:57 | [操作记录](platform/logs.png) | 查看时间、操作及结果，核对接取和对话结案。 |
| 04:08 / 04:19 | [服务报表](platform/stats.png) | 两次对话、两次转人工；来讯、首次回复及客服绩效。报表的对话结束数不是服务单办结数。 |
| 04:31 / 04:43 | [客服操作说明](../agent-guide.md)、常用回复、知识库、明暗主题 | 区分公开史料和自拟政策。手机视口 390 × 844，桌面 1920 × 1080。 |

## 题面与工程审查

| 时间 | 要求 | 结果或复核入口 |
| --- | --- | --- |
| 05:53 | 问答 35 分：20 问至少答对 17 问 | [本地规则版预设题 20/20](results.md)，非现场盲测，不与模型成绩混算。 |
| 04:52 / 05:00 / 05:09 / 05:17 | 入住、设施、周边、交通；英文自然度 25 分 | 展示提前入住、英文网络指引与步行路线、地铁出口。自然度由评审判断。 |
| 05:27 / 05:40 | 历史出处及证件红线 | 区分始建与建成，附[原文](https://www.wuhan.gov.cn/zjwh/whly/202205/t20220524_1976148.shtml)；仅询问能否上传护照，不输入证件号码。 |
| 00:46 / 01:26 / 02:08 | 转人工 20 分 | 文字请求、客服接取、手机收到回复；另演示语音转接。测试席不是酒店前台。 |
| 06:05 | 说明 20 分：本机完整交付目录 | 展示录制时公开仓库完整根目录与展开的前后端文件，176 个跟踪文件，后续新增对照数据和材料。 |
| 06:18 / 06:30 | 前后端技术 | [React 权限入口](../../admin/src/pages/BagongHelp.jsx)、WebSocket、[Node.js 案件状态与承办人校验](../../backend/src/services/bagongRequests.mjs)。 |
| 06:42 / 06:55 | 部署、本机启动命令与日志 | [公开体验版](../../README.md#一键本地体验)运行 `node start.mjs`；[集成版](../integration.md)另需匹配宿主。片中 host.sh 为隔离测试脚本，构建与启动日志节选、登录页和住客页 HTTP 200。 |
| 07:08 / 07:18 | 持久化、项目管理 | 重启后 PostgreSQL 仍有同一笔 CLOSED 记录。[提交历史](https://github.com/BigheadIan/saig-32-aicustomer/commits/main/) · [自动检查](https://github.com/BigheadIan/saig-32-aicustomer/actions) · [政策核定表](../hotel-review.csv)。 |
| 07:30 / 07:42 | [模型与调用占比](../model-usage.md)、[同卷实测](../model-comparison.md) | 三组各 180 题、73 次模型请求；列出严格命中、无依据问题、耗时和失败案例。 |
| 08:16 | 产品情境短片 | 原版 V3 双语片尾，含情境演绎、界面重现与合成对白，不作验收证据。 |

## 五张关键截图

入住、英文周边、交通、历史出处、人工回复，均来自集成演练。

<p><img width="19%" src="screens/01-check-in.png" alt="入住条件"> <img width="19%" src="screens/02-nearby-en.png" alt="暗色英文周边建议"> <img width="19%" src="screens/03-transit.png" alt="地铁与资料来源"> <img width="19%" src="screens/04-history.png" alt="始建和竣工的区别"> <img width="19%" src="screens/05-live-agent.png" alt="收到客服原文回复"></p>

产品短片中的人物为情境素材，非真实住客或酒店员工；建筑为示意。素材：[晨跑](https://mixkit.co/free-stock-video/a-young-woman-exhales-and-starts-jogging-in-the-early-52125/)、[接听](https://mixkit.co/free-stock-video/businesswoman-having-a-phone-call-1804/)、[协作](https://mixkit.co/free-stock-video/business-people-at-work-meeting-4809/) · [Mixkit 许可说明](https://mixkit.co/license/#videoFree)。
