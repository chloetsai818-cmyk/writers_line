# Writer Group Chat ✦

> 「如果莎士比亞、海明威、村上春樹、金庸被拉進同一個群組，他們會聊什麼？」

## 概述

一個 AI 驅動的文學群聊體驗。選擇 2-4 位知名作家，輸入話題，觀看他們用各自的文學風格展開對話。

## 使用方式

### 直接開啟（無需 server）
直接用瀏覽器開啟 `index.html` 即可預覽前端介面。

> ⚠️ AI 生成功能需要透過本地 server 啟動（避免 CORS 限制）。

### 本地開發 server

```bash
# Python 3
python3 -m http.server 8080

# Node.js (npx)
npx serve .
```

然後前往 `http://localhost:8080`

## 檔案結構

```
writer-group-chat/
├── index.html          # 主頁面（首頁 + 設定 + 聊天室）
├── styles.css          # 完整樣式（Dark literary theme）
├── app.js              # 應用邏輯 + Anthropic API 整合
├── avatars/
│   ├── shakespeare.svg
│   ├── hemingway.svg
│   ├── murakami.svg
│   └── jinyong.svg
└── README.md
```

## API 說明

本專案使用 Anthropic API (`claude-sonnet-4-20250514`)。

API 請求從前端直接發出，**不需要 backend**。
瀏覽器版本適合快速 MVP；正式上線建議搬到 backend 保護 API key。

## 設計風格

- **Dark Mode** + 深褐色調
- **Playfair Display** (display font) + **Lora** (body font)
- 文學沙龍 / Book Club 氛圍
- 金色 (`#d4a84b`) 作為主要 accent
- 每位作家有專屬色調（紫、綠、藍、紅）

## 作家陣容（MVP 第一版）

| 作家 | 風格 | 專屬色 |
|------|------|--------|
| William Shakespeare | 詩意、戲劇性、命運論 | 紫 |
| Ernest Hemingway | 簡潔、直接、冰山理論 | 綠 |
| Haruki Murakami | 夢幻、孤獨、超現實 | 藍 |
| 金庸 Jin Yong | 俠義哲學、人性 | 紅 |

## 7 天 MVP 計畫

- [x] Day 1-2: 前端介面設計（首頁 + 選角 + 聊天室 UI）
- [x] Day 3: Anthropic API 整合
- [ ] Day 4-5: 測試與微調 persona prompts
- [ ] Day 6: 部署（Vercel / Netlify）
- [ ] Day 7: 緩衝 + 分享
