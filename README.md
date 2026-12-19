# 巴公房子 · Bagong House

武汉住客中英文问答，适配现有多租户客服平台。手机端、工作台及知识库属于同一个租户。

**[各功能使用的模型与占比（含统计口径及代码）](docs/model-usage.md)** · [亮色与暗色预览](#亮色与暗色)

12 月 18 日 00:00 至 19 日 10:00（2026 年，北京时间），记录到 25 次成功的大语言模型调用，全部为 Gemini 2.5 Flash-Lite。排除 11 次带测试标记的调用后，问答理解占 85.71%（12/14），住客端聊天翻译占 14.29%（2/14）。直接查表和人工回复不计入模型请求。

- [手机住客入口](https://ai-customer-service.timux.site/bagong.html) · [客服登入](https://ai-customer-service.timux.site/login?tenant=cs_bagong)
- 入住、设施、周边、交通及建筑史共 44 个主题（88 条回答），中文及英文各一份。历史回答附原始资料链接。住宿须知为自拟示例，不代表酒店政策，亦不提供订房或实时库存。
- 电话默认进入自动语音问答。「人工客服 / Live agent」在文字模式请求在线接待，在语音模式请求真人通话。真人服务需要客服登录、上线并接取。不拨打市话，不代表酒店前台。离线不会承诺回拨。
- 请勿填写或口述证件资料。自动问答会将问题文本送到本站，并在需要时由 Gemini 处理已过滤的问题与最近前文。请不要在对话中提供个人资料。进入人工队列后，新消息以原文发送给客服，排队和接取后均可发送。发送成功表示系统已保存，不代表客服已读。若显示“未确认送达”，请先核对再重试。
- 一般客服使用客服接待、住客服务案件及操作说明。主管另有总览、住客资料、知识库、训练、常用回复、报表、人员管理、操作记录和测试。中英文页面均无自动演示。

## 亮色与暗色

首次打开跟随设备外观。住客页和双语问答页可点右上角的月亮或太阳，巴公房子专属登录页在右上角，客服后台在左侧栏。选择会保存在当前浏览器，同站点的问答页和聊天浮窗同步切换，不会清空对话或草稿。

<p>
  <img src="docs/guest-light.png" width="270" alt="住客问答 · 亮色">
  <img src="docs/guest-dark.png" width="270" alt="住客问答 · 暗色">
</p>

[主题切换逻辑](admin/public/bagong-theme.js) · [客服后台主题](admin/src/components/BagongTheme.jsx) · 离线检查：`node scripts/test-theme.mjs`

## 语音资源
- 中英文各有 44 条回答、1 条问候和 1 条未匹配提示。集成后在宿主目录运行 `node backend/scripts/renderBagongAudio.mjs --check` 可离线核对文件及内容。仅在更新公开文案时去掉 `--check` 重新合成；该操作会向语音服务发送公开文案，不使用住客对话。

## 客服工作台
- 接取对话后，客服可查看英文来信的中文译文，或将中文草稿翻译为英文，预览、编辑后再发送。翻译失败时保留草稿。集成后运行 `node backend/scripts/testBagongDeskTranslation.mjs` 检查翻译权限及异常处理。
- 推荐回复以住客最新问题匹配本租户可展示的中英文知识库，不调用生成式模型。只转人工而未提问时显示接待用语；无匹配时提示询问详情。点击「使用」填入草稿，编辑后由客服发送。
- 主管可在「服务报表」查看按北京时间统计的对话与绩效。对话统计默认排除标记为测试人员的记录。关闭对话不是创建住客服务案件，问答、通话和转人工均不会自动建案。
- 集成后运行 `node backend/scripts/testBagongSuggestions.mjs` 检查推荐与发布范围。

## 双语体验
- 住客端、问答页与专属后台使用简体中文。通过宿主已安装的 opencc-js 转换界面文案，保留英文和住客原文。共用登录页不加租户参数时仍使用平台默认语言。
- [政府网站资料](https://ai-customer-service.timux.site/bagong-widget-test.html?v=3#gov)：按来源筛选整理的双语问题，非酒店发布的官方 FAQ。10 组历史回答均有武汉市政府网站的公开资料链接。
- [问答对照与浮窗](https://ai-customer-service.timux.site/bagong-widget-test.html)：分类搜索，点击中英文问题发送到与手机端共用的聊天页。收起浮窗不会结束通话。
- 开始时提供 5 个常用问题。自动模式跟随提问语言；右上角可固定中文或英文，切回自动即可恢复。切换会更新当前页面整段对话，包括提问、已发布回答、出处、服务状态与朗读按钮。真人对话按需翻译，译文只供阅读，不替换原始消息。翻译不可用时保留原文。刷新会开启新会话。
- 电话开场、问答和「Listen / 朗读」优先播放预先合成的音频。播放失败时尝试浏览器朗读；仍无法播放时，可点击重试。点击电话前可先选「EN」或「中文」，先听问候语。等待“正在听”再提问；说完后自动查找知识库并朗读，播完继续听。可以暂停、切换语言或挂断。自动模式使用当前界面语言开始辨识，不是双语同时听写。
- 语音问答采用浏览器语音识别、与文字共用的理解服务及语音播放，按轮次进行，不是 Gemini Live。需要 HTTPS、麦克风授权和支持语音的浏览器。浏览器可能通过其在线服务处理音频。本服务的问答接口接收识别后的文本，不接收录音。动态回复可能需要设备支持朗读。请勿说出证件资料。
- 语音中明确说「转真人」「I need real person」「Can I speak to a human?」或点「转人工 / Live agent」才呼叫本站值班客服。拒绝麦克风、识别失败或未命中答案都不会自动转人工。真实酒店前台未接入。
- 问答页读取同一服务端可展示的知识条目。酒店服务示例与公开史料分开标示。既有版本升级使用 backend/scripts/upgradeBagong.mjs，仅扩充本租户，原有记录和账号不重建。

## 内容和代码

- [中英文资料及出处](backend/data/bagong32.json) · [住客页面](admin/public/bagong.html) · [本地问题识别](admin/public/bagong-topics.js)
- [服务端匹配和人工接待](backend/src/services/bagong.js) · [租户初始化模板](backend/scripts/provisionBagong.mjs)
- [20 个改写问句](cases.json) · 本地内容检查：在现有 Node.js 环境运行 `node test.mjs`，不联网。检查问题、转人工意图、音频校验值及模拟播放流程，不代表真机测试或人工验收。
- 标准问题直接查表，自由提问由模型判断意图和关联条目。模型不可用时退回本地匹配，无法确认时请联系前台。初版资料按版本与内容指纹锁定；审核前的修改不会自动对外显示。后台训练资料不会直接更改这套规则。

## 对话理解和待处理问题

- 通过宿主现有 Gemini 客户端、隐私网关和用量统计发起结构化请求。无需在浏览器或本仓库配置凭证。保留最近四轮过滤后的问题及主题作语境；限当前访客与对话，闲置 15 分钟后不沿用。
- 模型选择已发布的依据、识别时间并提供双语问句。服务端核对条目、计算早餐及入住和退房时间关系，返回原有双语答案和出处。模型无权转接、代订或发布新政策。
- 无法回答、需要澄清、部分缺资料或明确标示未核实的问题进入「知识库 → 无法回应问题集」，按现有机制累计待处理次数。不会回填旧版只存主题的历史问题。证件拦截与转人工不作为知识缺口处理。
- 翻译接口只接受当前租户、当前访客已存在的住客与客服消息。标准题与回答直接使用双语条目。语义理解或翻译服务不可用时，保留原文和本地知识库查询。
- 离线验证：在已集成宿主中运行 `node backend/scripts/testBagongDialogue.mjs` 和 `node backend/scripts/testBagongSuggestions.mjs`。使用模型契约样本，不代表已验证在线 Gemini。集成后另须验证实际模型的多轮理解、延迟与翻译。

## 集成

本仓库是 #32 的扩展源码，不是客服平台全库。宿主负责鉴权、数据库、WebSocket、WebRTC、管理前端和运行配置。无需也不应将其他客户资料、生产密钥、密码或私有平台历史复制到这里。

`integration.json` 是对共享文件的精确增量（原文件及结果的 SHA-256、字符偏移、新代码）。在独立且匹配的宿主源码副本上运行 `python3 integrate.py /path/to/host` 检查兼容性，加 `--apply` 才会写入。脚本会先检查全部文件，补入宿主原有标识；不自行安装、发布或访问数据库。请勿直接运行尚未集成的初始化模板。初始化为一次性事务，不覆盖同名租户；仅接受由受控环境单独提供的账号和密码哈希。宿主需将此租户加入已有网页通话范围，保留其他租户。

## English

Ask a question in English or Chinese. The service receives your question as text. Gemini can interpret filtered questions and recent context, or translate messages. Changing language switches the current conversation, not the original records. Unanswered questions are saved for review. Once you enter the live chat queue, new messages go to guest support as written. A sent message is not a read receipt. Historical answers link to public sources. Stay policies are examples, not verified hotel terms. For voice, select EN and tap the phone. Wait for the greeting, then speak when “Listening” appears. Voice Q&A is turn-based. Both the phone and Listen use pre-generated audio with browser speech as a fallback. Your browser may process speech online. Say “I need a real person” or tap Live agent to request the on-duty guest support team, not hotel reception. Do not send or read out any ID details. This repository contains the tenant extension and reproducible integration changes, not the private host platform.
