# 巴公房子 · Bagong House

武汉住客中英文问答，适配现有多租户客服平台。手机端、工作台及知识库属于同一个租户。

- [手机住客入口](https://ai-customer-service.timux.site/bagong.html) · [客服登入](https://ai-customer-service.timux.site/login)
- 入住、设施、周边、交通及建筑史共 44 个主题（88 条回答），中文及英文各一份。历史回答附原始资料链接。住宿须知为自拟示例，不代表酒店政策，亦不提供订房或实时库存。
- 在线时点「人工客服 / Live agent」请求接待，或点电话图标发起浏览器通话。需要客服登录、上班并接取。不拨打市话，不代表酒店前台。离线不会承诺回拨。
- 请勿填写或口述证件资料。页面把提问转为标准主题，未识别的内容只作为其他咨询；客服无法看到住客自由输入的原文。
- 一般客服使用客服接待、住客服务案件及操作说明。主管另有总览、住客资料、知识库、训练、常用回复、报表、人员管理、操作记录和测试。中英文页面均无自动演示。

## 双语体验
- [问答对照与浮窗](https://ai-customer-service.timux.site/bagong-widget-test.html)：分类搜索，点击中英文问题发送到与手机端共用的聊天页。收起浮窗不会结束通话。
- 开始时提供 5 个常用问题。自动模式跟随提问语言；右上角可固定中文或英文，切回自动即可恢复。手动选择还会切换最近的知识库回答，不翻译真人对话。
- 「Listen / 朗读」只用设备已有语音。浏览器没有对应本地声音时会提示。电话接真人客服，不是自动语音识别、语音机器人或同声翻译。
- 问答页读取同一服务端可展示的知识条目。酒店服务示例与公开史料分开标示。既有版本升级使用 backend/scripts/upgradeBagong.mjs，仅扩充本租户，原有记录和账号不重建。

## 内容和代码

- [中英文资料及出处](backend/data/bagong32.json) · [住客页面](admin/public/bagong.html) · [本地问题识别](admin/public/bagong-topics.js)
- [服务端匹配和人工接待](backend/src/services/bagong.js) · [租户初始化模板](backend/scripts/provisionBagong.mjs)
- [20 个改写问句](cases.json) · 本地内容检查：在现有 Node.js 环境运行 `node test.mjs`，不联网。这里只验证内容与意图，不代表人工验收。
- 问答采用规则匹配，复杂问句可能需人工协助。初版资料按版本与内容指纹锁定；审核前的修改不会自动对外显示。后台训练资料不会直接更改这套规则。

## 集成

本仓库是 #32 的扩展源码，不是客服平台全库。宿主负责鉴权、数据库、WebSocket、WebRTC、管理前端和运行配置。无需也不应将其他客户资料、生产密钥、密码或私有平台历史复制到这里。

`integration.json` 是对共享文件的精确增量（原文件及结果的 SHA-256、字符偏移、新代码）。在独立且匹配的宿主源码副本上运行 `python3 integrate.py /path/to/host` 检查兼容性，加 `--apply` 才会写入。脚本会先检查全部文件，补入宿主原有标识；不自行安装、发布或访问数据库。请勿直接运行尚未集成的初始化模板。初始化为一次性事务，不覆盖同名租户；仅接受由受控环境单独提供的账号和密码哈希。宿主需将此租户加入已有网页通话范围，保留其他租户。

## English

Open the mobile page to ask a question in English or Chinese. Historical answers link to public sources. Stay policies are examples, not verified hotel terms. The Agent button and web calls reach the on-duty guest support team, not hotel reception. Do not send or read out any ID details. This repository contains the tenant extension and reproducible integration changes, not the private host platform.
