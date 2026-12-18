# 巴公房子 · Bagong House

武汉住客中英文问答，适配现有多租户客服平台。手机端、工作台及知识库属于同一个租户。

- [手机住客入口](https://ai-customer-service.timux.site/bagong.html) · [客服登入](https://ai-customer-service.timux.site/login?tenant=cs_bagong)
- 入住、设施、周边、交通及建筑史共 44 个主题（88 条回答），中文及英文各一份。历史回答附原始资料链接。住宿须知为自拟示例，不代表酒店政策，亦不提供订房或实时库存。
- 电话默认进入自动语音问答。「人工客服 / Live agent」在文字模式请求在线接待，在语音模式请求真人通话。真人服务需要客服登录、上线并接取。不拨打市话，不代表酒店前台。离线不会承诺回拨。
- 请勿填写或口述证件资料。自动问答仅发送标准主题。进入人工队列后，新消息以原文发送给客服，排队和接取后均可发送。发送成功表示系统已保存，不代表客服已读。若显示“未确认送达”，请先核对再重试。
- 一般客服使用客服接待、住客服务案件及操作说明。主管另有总览、住客资料、知识库、训练、常用回复、报表、人员管理、操作记录和测试。中英文页面均无自动演示。

## 语音资源
- 中英文各有 44 条回答、1 条问候和 1 条未匹配提示。集成后在宿主目录运行 `node backend/scripts/renderBagongAudio.mjs --check` 可离线核对文件及内容。仅在更新公开文案时去掉 `--check` 重新合成；该操作会向语音服务发送公开文案，不使用住客对话。

## 客服工作台
- 推荐回复以住客最新问题匹配本租户可展示的中英文知识库，不调用生成式模型。只转人工而未提问时显示接待用语；无匹配时提示询问详情。点击「使用」填入草稿，编辑后由客服发送。
- 主管可在「服务报表」查看按北京时间统计的对话与绩效。对话统计默认排除标记为测试人员的记录。关闭对话不是创建住客服务案件，问答、通话和转人工均不会自动建案。
- 集成后运行 `node backend/scripts/testBagongSuggestions.mjs` 检查推荐与发布范围。

## 双语体验
- 住客端、问答页与专属后台使用简体中文。通过宿主已安装的 opencc-js 转换界面文案，保留英文和住客原文。共用登录页不加租户参数时仍使用平台默认语言。
- [政府网站资料](https://ai-customer-service.timux.site/bagong-widget-test.html?v=3#gov)：按来源筛选整理的双语问题，非酒店发布的官方 FAQ。10 组历史回答均有武汉市政府网站的公开资料链接。
- [问答对照与浮窗](https://ai-customer-service.timux.site/bagong-widget-test.html)：分类搜索，点击中英文问题发送到与手机端共用的聊天页。收起浮窗不会结束通话。
- 开始时提供 5 个常用问题。自动模式跟随提问语言；右上角可固定中文或英文，切回自动即可恢复。手动选择还会切换最近的知识库回答，不翻译真人对话。
- 电话开场、问答和「Listen / 朗读」优先播放预先合成的音频。播放失败时尝试浏览器朗读；仍无法播放时，可点击重试。点击电话前可先选「EN」或「中文」，先听问候语。等待“正在听”再提问；说完后自动查找知识库并朗读，播完继续听。可以暂停、切换语言或挂断。自动模式使用当前界面语言开始辨识，不是双语同时听写。
- 语音问答采用浏览器语音识别、问题主题匹配和预制音频播放，按轮次进行，不是 Gemini Live。需要 HTTPS、麦克风授权和支持语音的浏览器。浏览器可能通过其在线服务处理音频。本服务的问答接口只接收问题主题，不接收录音。请勿说出证件资料。
- 语音中明确说「转真人」「I need real person」「Can I speak to a human?」或点「转人工 / Live agent」才呼叫本站值班客服。拒绝麦克风、识别失败或未命中答案都不会自动转人工。真实酒店前台未接入。
- 问答页读取同一服务端可展示的知识条目。酒店服务示例与公开史料分开标示。既有版本升级使用 backend/scripts/upgradeBagong.mjs，仅扩充本租户，原有记录和账号不重建。

## 内容和代码

- [中英文资料及出处](backend/data/bagong32.json) · [住客页面](admin/public/bagong.html) · [本地问题识别](admin/public/bagong-topics.js)
- [服务端匹配和人工接待](backend/src/services/bagong.js) · [租户初始化模板](backend/scripts/provisionBagong.mjs)
- [20 个改写问句](cases.json) · 本地内容检查：在现有 Node.js 环境运行 `node test.mjs`，不联网。检查问题、转人工意图、音频校验值及模拟播放流程，不代表真机测试或人工验收。
- 问答采用规则匹配，复杂问句可能需人工协助。初版资料按版本与内容指纹锁定；审核前的修改不会自动对外显示。后台训练资料不会直接更改这套规则。

## 集成

本仓库是 #32 的扩展源码，不是客服平台全库。宿主负责鉴权、数据库、WebSocket、WebRTC、管理前端和运行配置。无需也不应将其他客户资料、生产密钥、密码或私有平台历史复制到这里。

`integration.json` 是对共享文件的精确增量（原文件及结果的 SHA-256、字符偏移、新代码）。在独立且匹配的宿主源码副本上运行 `python3 integrate.py /path/to/host` 检查兼容性，加 `--apply` 才会写入。脚本会先检查全部文件，补入宿主原有标识；不自行安装、发布或访问数据库。请勿直接运行尚未集成的初始化模板。初始化为一次性事务，不覆盖同名租户；仅接受由受控环境单独提供的账号和密码哈希。宿主需将此租户加入已有网页通话范围，保留其他租户。

## English

Ask a question in English or Chinese. The FAQ sends only a topic. Once you enter the live chat queue, new messages go to guest support as written. A sent message is not a read receipt. Historical answers link to public sources. Stay policies are examples, not verified hotel terms. For voice, select EN and tap the phone. Wait for the greeting, then speak when “Listening” appears. Voice Q&A is turn-based. Both the phone and Listen use pre-generated audio with browser speech as a fallback. Your browser may process speech online. Say “I need a real person” or tap Live agent to request the on-duty guest support team, not hotel reception. Do not send or read out any ID details. This repository contains the tenant extension and reproducible integration changes, not the private host platform.
