# 32 · 巴公房子中英文住客助手｜验收导航

[下载完整视频（MP4 · 1080p · 04:57）](https://raw.githubusercontent.com/BigheadIan/saig-32-aicustomer/main/docs/review/Bagong-32.mp4) · [字幕](Bagong-32.srt) · [一页说明](one-page.pdf) · [录制版源码](https://github.com/BigheadIan/saig-32-aicustomer/tree/e2a0312) · [独立示范站](https://ai-customer-service.timux.site/bagong.html)

前 3 分 44 秒是工程说明和本地操作实测，包含终端录屏、按本机实际文件生成的源码视图、测试画面及 AI 合成旁白。最后约 73 秒为双语产品短片。录制使用虚构场景，不需要酒店账号或真实住客资料。

## 工程与题面逐项对照

| 时间 | 核对内容 | 复现方式或依据 |
| --- | --- | --- |
| 00:08 | 本地完整文件夹与版本 | 录制时 166 个跟踪文件，展示根目录、前后端和脚本；后续提交增加本页及影片等材料。 |
| 00:21 | 前后端分工 | [住客页面](../../demo/guest.js) / [客服台](../../demo/desk.js) → [Node 接口](../../start.mjs) → [SQLite 数据层](../../backend/preview-store.mjs)。 |
| 00:48 | 部署和模型来源 | Node.js 24+ 或 Docker Compose；[模型、调用比例、引用与链接](../../README.md#模型来源与资料引用)。平台扩展与本机独立版分开交付。 |
| 01:04 | 本地命令、启动日志 | 仓库根目录运行 `node start.mjs`。首次启动服务单为 0，住客和客服入口各返回 HTTP 200。 |
| 01:18 | 版本管理与自动测试 | [提交历史](https://github.com/BigheadIan/saig-32-aicustomer/commits/main/) · [录制版 CI](https://github.com/BigheadIan/saig-32-aicustomer/actions/runs/50440688141) · [住宿资料核定表](../hotel-review.csv)。 |
| 01:32 | 20 问答对至少 17 问 · 35 分 | [20 个预设改写问题](results.md)在本地规则版逐题通过；评审可另拟问题核验。 |
| 01:46 | 手机适配、明暗主题 | 390 × 844 浏览器视口。打开住客页点右上角月亮或太阳切换；非真机性能测试。 |
| 01:50 | 中英文入住、设施、周边、交通；英文自然 · 25 分 | 集成版：提前入住 01:50、英文 Wi-Fi 01:57、英文步行建议 02:07、地铁 02:17。英文自然度由评审判断。 |
| 02:28 | 历史与出处 | 建筑年代、出资人，回答附发布方、日期和[原文](https://www.wuhan.gov.cn/zjwh/whly/202205/t20220524_1976148.shtml)。 |
| 02:41 | 红线：不收集住客证件 | 只问能否上传护照，不输入证件号码。拦截提示不要求住客补交证件。 |
| 02:53 | 转人工可用 · 20 分 | 本机住客页点「人工客服」→ 另一个浏览器页面打开 `/desk` 接取 → 两端互发消息。接通的是测试坐席，不是酒店实际前台。 |
| 03:13 | 真实数据库及持久化 | 提交需求后停止进程并重启，SQLite 读到相同单号，手机进度页收到回复。另经 Docker 普通 down / up 重建容器核对；两个模式各自存储。 |
| 03:26 | [AI 评测](../ai-evaluation.md) | 130 次实际模型调用。同卷复测 40/44；另写的有依据新题 8/12，保留失败明细。 |
| 03:38 | 说明完整 · 20 分 | [一页说明](one-page.pdf)、下方五张原始截图、[客服操作](../agent-guide.md)、[部署及复现说明](../../README.md)。 |
| 03:44 | 产品情境短片 | 使用已剪辑的 V3 双语宣传片，含情境演绎、界面重现与合成对白，不用作在线实测证据。 |

## 五张关键截图

按顺序为入住、英文周边、交通、历史出处、人工回复。前四张来自本地集成版，第五张来自独立体验版。

<p><img width="19%" src="screens/01-check-in.png" alt="入住条件"> <img width="19%" src="screens/02-nearby-en.png" alt="暗色英文周边建议"> <img width="19%" src="screens/03-transit.png" alt="地铁与资料来源"> <img width="19%" src="screens/04-history.png" alt="始建和竣工的区别"> <img width="19%" src="screens/05-live-agent.png" alt="收到客服原文回复"></p>

产品短片中的人物为情境素材，非真实住客或酒店员工；建筑为示意。素材：[晨跑](https://mixkit.co/free-stock-video/a-young-woman-exhales-and-starts-jogging-in-the-early-52125/)、[接听](https://mixkit.co/free-stock-video/businesswoman-having-a-phone-call-1804/)、[协作](https://mixkit.co/free-stock-video/business-people-at-work-meeting-4809/) · [Mixkit 许可说明](https://mixkit.co/license/#videoFree)。
