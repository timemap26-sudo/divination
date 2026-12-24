# 十二占

由「喵半仙」和十二生肖坐鎮的線上占卜站，純前端、免安裝：<https://timemap26-sudo.github.io/divination/>

- **十二種占法**：易經六爻、梅花易數、小六壬、求籤、擲筊、紫微斗數、八字、塔羅、西洋星盤、盧恩符文、生命靈數、擇日
- **十七種問題**：今日與明年運勢、感情、復合、事業、轉職、財運、健康、學業、人際、該不該做、二選一、擇日、失物、出行、搬家、認識自己，也可以直接打字，會自動判斷題型
- **三占合參**：用三種占法同時問一題，比較看法是否一致
- **圖鑑與紀錄**：收集遇到的牌、卦、籤；事後標記應驗與否，統計哪種占法最準

問題、生日與紀錄只存在瀏覽器的 localStorage，不會上傳。

## 開發

沒有建置步驟。在專案目錄開一個靜態伺服器即可：

```bash
python3 -m http.server 8000
```

執行引擎測試：

```bash
npm test
```

| 路徑 | 內容 |
|---|---|
| `js/east.js` | 易經、梅花、小六壬、籤、筊、八字、紫微、擇日 |
| `js/west.js` | 塔羅、盧恩、星盤、靈數 |
| `js/data/` | 解讀文字與原典 |
| `js/cute.js` | 喵半仙、十二生肖與生肖轉盤（SVG） |
| `js/art.js` | 塔羅牌、卦象、命盤等圖像（SVG） |
| `og.png` | 社群分享預覽圖（1200×630） |
| `js/app.js` | 介面與起占流程 |

## 出處與授權

- `js/data/iching-classic.js`：周易經文屬公有領域，校勘標點取自 [wengua-data](https://github.com/spikinglabs/wengua)，沿用 CC BY-SA 4.0
- `js/data/lots.js`：六十甲子籤為民間流傳籤詩，已與四個全文來源逐字核對，取多數版本
- `vendor/`：[lunar-javascript](https://github.com/6tail/lunar-javascript) 1.7.9、[iztro](https://github.com/SylarLong/iztro) 2.7.1、[Astronomy Engine](https://github.com/cosinekitty/astronomy) 2.1.19，皆為 MIT

占卜結果供參考與娛樂，不能取代醫療、法律或投資的專業意見。
