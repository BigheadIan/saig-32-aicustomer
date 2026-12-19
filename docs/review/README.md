# 32 · 巴公房子双语客服系统

**[下载评审影片 · 04:50 · 1080p](https://raw.githubusercontent.com/BigheadIan/saig-32-aicustomer/main/docs/review/Bagong-32.mp4)** · [字幕](Bagong-32.srt) · [一页说明](one-page.pdf) · [录制时的公开代码](https://github.com/BigheadIan/saig-32-aicustomer/tree/b472f11f1e979bc80630255fda1101334cddc708) · [住客入口](https://bagong-aics.timux.site/) · [客服登录](https://bagong-aics.timux.site/admin)

前半段跟着一次住客提问，查看前后端分工、答案依据、启动日志和模型测试。后半段从住客与客服两个视角，核对英文回复、电话转接和服务单结案。

[![客服工作台：英文提问、中文翻译和英文预览](platform/preview.png)](platform/preview.png)

## 技术说明与复核

| 时间 | 主题 | 画面与证据 |
| --- | --- | --- |
| 00:07 | 本地仓库 | 录制版本 `b472f11` 共 189 个跟踪文件，展示根目录及前后端代码目录。 |
| 00:17 / 00:27 | 前后端 | 住客网页、[React 工作台入口](../../admin/src/pages/BagongHelp.jsx)与 WebSocket 消息；[Node.js 后端](../../backend/src/services/bagongRequests.mjs)校验服务单状态与承办人。 |
| 00:39 / 00:52 | 双语问答与追问 | [问答逻辑](../../backend/src/services/bagongDialogue.js)使用 44 个双语主题。以“九点四十回去呢？”为例，解释如何识别早餐话题、核对原句和供应时段。 |
| 01:04 / 01:13 | 本机部署与日志 | [独立体验版](../../README.md#一键本地体验)使用 Node.js 24+ 和 SQLite，运行 `node start.mjs`，住客页及双语资料接口均返回 HTTP 200。也可用容器部署。 |
| 01:23 | [平台集成](../integration.md) | 检查宿主兼容性、配置 PostgreSQL 与服务端密钥、构建前端、启动并核对两个入口。片中 `host.sh` 是本机宿主启动脚本。 |
| 01:34 | 项目管理 | [提交记录](https://github.com/BigheadIan/saig-32-aicustomer/commits/main/)与[自动检查](https://github.com/BigheadIan/saig-32-aicustomer/actions)，覆盖密钥扫描、功能测试及评测复算。 |
| 01:44 | [模型与调用占比](../model-usage.md) | 排除标记为测试的请求后，样本中有 12 次问答理解、2 次翻译。 |
| 01:53 / 02:06 | [模型同卷评测](../model-comparison.md) | 三种设置各测 180 题、各发起 73 次模型请求。有依据的 56 题中，2.5 Flash-Lite 命中 48 题，3.5 Flash 最低思考档命中 54 题；同时展示耗时和潜水训练池误判。 |

## 题目要求与对应结果

| 评分项 | 时间 | 复核内容 |
| --- | --- | --- |
| 问答 35 分 | 02:15 / 02:24 | 要求 20 问至少答对 17 问。[本地规则版预设改写题 20/20](results.md)，不是现场盲测，和模型评测分开计算。随后展示提前入住。 |
| 英文自然度 25 分 | 02:29 / 02:34 / 02:38 | 英文无线网络指引、周边步行建议及地铁出口；自然度由评审判断。 |
| 历史与隐私 | 02:42 / 02:46 | 区分始建与建成，附[史料出处](https://www.wuhan.gov.cn/zjwh/whly/202205/t20220524_1976148.shtml)。仅询问能否上传护照，不填写证件号码。 |
| 一键转人工 20 分 | 02:51 / 03:01 | 住客请求人工、客服接取，查看原文和译文、编辑英文预览，[手机收到回复](screens/05-live-agent.png)。 |
| 说明材料 20 分 | 00:07–02:15 / 04:25 | 目录与源码、部署和本地启动日志、版本管理、模型占比与实测，另附一页说明和五张截图。 |

## 客服操作与产品短片

- **03:13 / 03:24**　网页电话从语音问答转人工，[来电](platform/ring.png)、[接听与通话控制](platform/active4.png)。两个浏览器使用模拟麦克风，[两端音频收发包](platform/rtp.json)均由 147 增至 386，验证双向传输，不代表真机音质。
- **03:31 / 03:45**　[两条毛巾、大堂领取](platform/settled.png)：提交、接单、回复、结案。重启服务后按同一单号核对 PostgreSQL 中的结案状态。
- **03:53**　[服务总览](platform/overview.png)、人员管理与[页面权限](platform/perms.png)，对照客服、主管与平台管理员的工作范围。
- **04:04 / 04:08**　[操作记录](platform/logs.png)核对接取与结案，[服务报表](platform/stats.png)查看来讯、首次回复与客服绩效。对话结束数与服务单办结数分开统计。
- **04:16 / 04:21**　[客服操作说明](../agent-guide.md)、常用回复、双语知识库、住客端与后台明暗主题。
- **04:32**　产品短片用晨跑后能否赶上早餐的情境呼应 00:52 的追问逻辑。短片包含情境演绎与合成对白，不作为测试结果。

**录制范围。** 公开仓库提供独立体验版和平台扩展。完整客服工作台需配合平台宿主。客服、电话及服务单操作录自集成环境（宿主版本 `90bbd1d`），使用演示账号和独立数据库，并非酒店前台。影片使用浏览器画面、命令与日志节选及 AI 合成旁白，部分等待时间已压缩。

## 五张关键截图

入住、英文周边、交通、历史出处、人工回复，均来自平台集成版。

<p><img width="19%" src="screens/01-check-in.png" alt="入住条件"> <img width="19%" src="screens/02-nearby-en.png" alt="暗色英文周边建议"> <img width="19%" src="screens/03-transit.png" alt="地铁与资料来源"> <img width="19%" src="screens/04-history.png" alt="始建和竣工的区别"> <img width="19%" src="screens/05-live-agent.png" alt="收到客服原文回复"></p>

产品短片中的人物为情境素材，非真实住客或酒店员工；建筑为示意。素材：[晨跑](https://mixkit.co/free-stock-video/a-young-woman-exhales-and-starts-jogging-in-the-early-52125/)、[接听](https://mixkit.co/free-stock-video/businesswoman-having-a-phone-call-1804/)、[协作](https://mixkit.co/free-stock-video/business-people-at-work-meeting-4809/) · [Mixkit 许可说明](https://mixkit.co/license/#videoFree)。

[存档：9 分 29 秒平台操作完整版（非参评版）](https://raw.githubusercontent.com/BigheadIan/saig-32-aicustomer/b472f11f1e979bc80630255fda1101334cddc708/docs/review/Bagong-32.mp4)
