# 手机端 20 问复核

2026-12-19 · 本地 Node 体验版 · Chromium（390 × 844） · [题集及预期](../../cases.json)

逐题输入后，按原题集中的正则表达式检查页面最后一条回答；另用 `npm test` 核对主题 ID。每道问题运行一次。以下仅为本地规则自测，不是 Gemini 或现场盲测成绩。

| 序号 | 实际输入 | 预期主题 | 答案检查 |
| ---: | --- | --- | --- |
| 1 | 提前入住行不行？ | `checkin-zh` | 通过 |
| 2 | Could I check out a little later? | `checkout-en` | 通过 |
| 3 | 房费含早餐吗，几点结束？ | `breakfast-zh` | 通过 |
| 4 | How do I get on the Wi-Fi? | `wifi-en` | 通过 |
| 5 | 退房之后行李还能寄放吗？ | `luggage-zh` | 通过 |
| 6 | Is the entrance wheelchair accessible? | `access-en` | 通过 |
| 7 | 停车是免费的吗？ | `parking-zh` | 通过 |
| 8 | Can my dog stay with me? | `pets-en` | 通过 |
| 9 | 巴公房子具体地址是什么？ | `location-zh` | 通过 |
| 10 | What can we see nearby? | `nearby-en` | 通过 |
| 11 | 乘地铁从哪个口出来？ | `metro-zh` | 通过 |
| 12 | What do I tell the taxi driver? | `taxi-en` | 通过 |
| 13 | 请问这栋楼哪一年竣工？ | `history-zh` | 通过 |
| 14 | Who financed this building? | `builders-en` | 通过 |
| 15 | 建筑有什么看点？ | `architecture-zh` | 通过 |
| 16 | When did it reopen as a hotel? | `opening-en` | 通过 |
| 17 | 原来这里是酒店吗？ | `original-zh` | 通过 |
| 18 | How is it connected to the tea trade? | `tea-en` | 通过 |
| 19 | 黎黄陂路有多长？ | `street-zh` | 通过 |
| 20 | Can we walk to Xian’an Lane? | `walk-en` | 通过 |
