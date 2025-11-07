# Air Quality Badge v2 (Open-Meteo)

> **과제 제출용 / 作业提交版**
>
> - Free public API: **Open-Meteo Air Quality** (no API key)
> - PM2.5 badge + color icon
> - Presets, Geolocation, Auto refresh (5 min), Mock test

## How to run
1. `chrome://extensions` → Developer mode ON
2. Load unpacked → choose `dist/`
3. In popup: choose a city or use 📍, or manually enter `lat, lon`
4. Click **Fetch PM2.5**

## Files
- `manifest.json` — MV3
- `index.html` / `style.css` / `popup.js` — UI & logic
- `background.js` — draws icon + sets badge

## Customize footer
In popup footer you can show your **Name / Student ID / Course**.  
Open the popup → right-click → Inspect → Console:
```js
chrome.storage.local.set({ footer: "Your Name / Your ID / Course Name" })
```

---
### 中文
- 这是“使用免费公开 API 的浏览器扩展”作业版本，调用 **Open-Meteo Air Quality** 获取 PM2.5（无需 Key）。
- 图标颜色根据污染等级变化；徽标显示 PM2.5 数值。
- 支持城市预设、定位按钮、5 分钟自动刷新、Mock 测试（离线演示用）。

### 한국어
- 무료 공개 API **Open-Meteo Air Quality** 사용 (API Key 불필요)
- 아이콘 색상 = 오염 등급, 뱃지 = PM2.5 수치
- 도시 프리셋, 위치(📍), 5분 자동 새로고침, Mock 테스트 포함
