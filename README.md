# BrewMap v2 — 零號實驗室 Lab #0

面向由 Instagram 咖啡萃取科學影片引流而來的手沖咖啡玩家打造的獨立全端 Web 應用。零 Supabase 依賴，開箱即用 **Next.js (App Router) + Prisma + SQLite**，可直接部署上 Railway（配合 Railway Volume 持久化資料庫）。

## 核心功能一覽

- **品牌首頁與六大工具大廳 (`/`)**：精品咖啡實驗室雜誌風（Mobile-First 適配 IG 內建瀏覽器）、澳門時區手沖脈搏指示條、本機／雲端段位與徽章摘要、「跟住 IG 影片試玩」快捷情景帶。
- **濃度與萃取率計算機 (`/calculator`)**：免登入即時計算粉水比與萃取率（標示 SCA `18–22%` 金杯理想區間），支援「無 TDS 計只算粉水比」模式；登入後雲端儲存紀錄（Free 5 筆、Pro 無限＋Recharts 歷史趨勢曲線）。
- **小白沖煮指南 (`/beginner`)**：純規則引擎 `recommendBrew()`（產地 × 處理法 × 品種），支援一鍵存入「我的沖煮方案」。
- **冠軍方案與口味人格 (`/champion`)**：
  - 內建 14 套世界冠軍與經典配方（`src/data/champions.ts`），預設折疊 3 條可展開＋搜尋篩選＋詳情 Modal；開啟詳情自動記錄手沖脈搏並觸發段位與徽章更新。
  - 完整 5 題 6 軸口味人格測驗＋Recharts 雷達圖＋配對 2 條冠軍曲線。
  - 自家吧台改名卡＋一鍵下載 1080×1920 IG Story PNG 分享圖。
  - 完整掛載 5 個課程跳轉錨點：`#brewmap-persona`、`#brewmap-champion-recipes`、`#brewmap-bar-rename`、`#brewmap-pulse`、`#brewmap-rpg`。
- **我的沖煮方案 (`/my-recipes`)**：登入後完整 CRUD＋Recharts 多配方對比圖表；登入自動與 `localStorage` 雙向合併同步進度。
- **六章個人手沖課 (`/course`)**：完整鎖稿六章教材＋解鎖後掛載 PR #17 穩定版 `CourseParamNotes`；支援 Pro 自動解鎖、Creem 單買、個人轉帳解鎖碼（附 `/admin` 後台生成解鎖碼）。
- **實驗室進階區 (`/lab`)**：自願公開制本週手沖排行榜 (`/lab/leaderboard`) ＋ Web Bluetooth 藍牙電子秤流速儀 Beta (`/lab/scale`，內建 Demo 模擬與 iOS Safari 手動計時降級方案)。
- **Creem 商業化支付 (`/pricing`)**：支援 `CREEM_API_KEY` / `CREEM_WEBHOOK_SECRET`，未設定時自動進入 Mock 測試模式方便驗收。
- **舊路由自動相容**：`next.config.ts` 自動將 `/coffee/:path*` 導向 `/:path*`，並提供 `/api/health` 健康檢查端點。

---

## 本地開發啟動

1. **安裝依賴**

```bash
npm install
```

2. **設定環境變數**

複製 `.env.example` 為 `.env`：

```bash
cp .env.example .env
```

預設本地 SQLite 會建立於 `prisma/data/brewmap.db`（`DATABASE_URL="file:./data/brewmap.db"`）。

3. **初始化 SQLite 資料庫與 Prisma Client**

```bash
mkdir -p prisma/data
npx prisma generate
npx prisma db push
```

4. **啟動開發伺服器**

```bash
npm run dev
```

開啟 [http://localhost:3000](http://localhost:3000)，健康檢查位於 [http://localhost:3000/api/health](http://localhost:3000/api/health)。

### 課程解鎖碼管理後台

前往 [http://localhost:3000/admin](http://localhost:3000/admin)，輸入 `.env` 中設定的 `ADMIN_SECRET`（預設開發值：`lab0-admin-secret`）即可生成與管理 HK$19.9 個人轉帳解鎖碼。

---

## Railway 部署指南（使用 Volume `/app/data` 持久化 SQLite）

1. 將專案推送至 GitHub，並在 [Railway](https://railway.app) 建立新專案（Deploy from GitHub repo）。
2. **掛載 Railway Volume**：
   - 在 Service 的 **Volumes** 分頁新增 Volume。
   - **Mount Path** 設為：`/app/data`
3. **設定環境變數（Variables）**：
   - `DATABASE_URL` = `file:/app/data/brewmap.db`
   - `JWT_SECRET` = 隨機 32+ 字元高強度密鑰
   - `ADMIN_SECRET` = 自訂管理員後台密鑰
   - `NEXT_PUBLIC_APP_URL` = 你的 Railway 正式網址（例如 `https://brewmap.up.railway.app`）
   - （可選，正式收款用）`CREEM_API_KEY`、`CREEM_WEBHOOK_SECRET`、`CREEM_PRODUCT_PRO_MONTHLY`、`CREEM_PRODUCT_PRO_YEARLY`、`CREEM_PRODUCT_COURSE`
     - 若留空，結帳 API 會自動進入 Mock 測試模式。
4. **Build & Start 指令**：
   - Build Command：`npm run build`（自動執行 `prisma generate && next build`）
   - Start Command：`npm run start`（自動執行 `prisma db push --skip-generate && next start -H 0.0.0.0 -p ${PORT:-3000}`，確保啟動時自動建立／同步 `/app/data/brewmap.db` 資料表）
5. **Healthcheck Path**：
   - 可於 Railway Settings 設定 Healthcheck Path 為 `/api/health`，正常回傳：
     ```json
     { "status": "ok", "db": "connected", "championsCount": 14 }
     ```
