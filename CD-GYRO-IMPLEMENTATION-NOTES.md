# CD Gyro Implementation Notes

## 已完成

- 新增計畫中需要的公開素材資料夾：
  - `public/assets/cd`
  - `public/assets/covers`
  - `public/assets/thumbs`
  - `public/assets/gallery`
  - `public/assets/data`
- 將現有 CD SVG 複製到 `public/assets/cd`，方便後續資料驅動或靜態引用。
- 將 `src/imgur/cover-portrait.webp` 複製到 `public/assets/covers/cover-portrait.webp`。
- 新增 `public/assets/data/albums.json`，先以同一張 portrait cover 建立六個分類資料。
- 在 `src/pages/Home.tsx` 新增 `CdCollectible` 元件，使用現有 CD 拆層素材：
  - `cd-case-base.svg`
  - `cd-disc-base.svg`
  - `cover-portrait.webp`
  - `cd-disc-laser.svg`
  - `cd-case-highlight.svg`
  - `cd-case-shell.svg`
  - CSS 產生的 `cd-disc-gloss`
- 原本首頁、委託項目、流程、Q&A 的單張 CD 圖已替換為拆層 CD 收藏盤。
- 原本首頁、委託項目、流程、Q&A 的 CD 盒也已完整替換為拆層陀螺儀元件。
- 舊 CD 盒使用的 `.album-art`、`.cd-box`、螺絲圖片與 `figma-raw-1.png` 組合已從主頁 CD 盒移除。
- 加入滑鼠 hover 3D tilt，最大約 `rotateX/rotateY ±5deg`。
- 加入 `deviceorientation` 支援，手機瀏覽器允許陀螺儀時會跟著裝置傾斜。
- 各圖層使用不同位移倍率，形成輕量視差：
  - case base 最低
  - disc / cover 中等
  - laser / highlight 較高
  - gloss 最高
- 依 `CD-PLAN-UPDATED.md` 的結構，現在主頁展示已統一成單一 `CdGyroDisplay`：
  - 外觀上是一個整體 CD 收藏盒
  - 互動中心只有一個
  - 內層同時包含 CD 盤與 CD 盒
  - 位置維持原本主頁構圖，但視覺上已合併成同一件展示物
- 已用瀏覽器實際打開首頁驗證，確認光碟會從右側露出，不是消失或變成第二個獨立物件。
- 光碟目前仍會被透明外殼蓋到一點，這是保留的塑膠殼層次；若要更強烈露出，可再提高 `--disc-x` 或降低 `cdg-case-shell` 透明度。
- 依最新需求調整圖層責任：
  - 作品封面圖放在 `cd-case-base.svg` 與 `cd-case-shell.svg` 之間。
  - 作品封面現在是 CD 盒內的矩形封面，之後可依作品替換。
  - 右側光碟不再使用作品封面圖。
  - 右側光碟只保留 `cd-disc-base.svg` 與 `cd-disc-laser.svg`，並跟著陀螺儀產生視差與透光感。
- 依最新需求暫時取消多餘視覺功能，只保留陀螺儀：
  - 移除 `cd-disc-laser.svg`
  - 移除 `cd-case-highlight.svg`
  - 移除 `cd-case-shell.svg`
  - 移除 CSS gloss
  - 移除額外背景光暈
  - 目前主頁 CD 展示只剩 `cd-case-base.svg`、作品封面、`cd-disc-base.svg`
- 已將 CD 片圖層移到外盒底下，外盒現在會蓋在 CD 上方，不會被 CD 擋住。

## 實作位置

- React 元件：`src/pages/Home.tsx`
- 互動與層疊 CSS：`src/App.css`
- 公開素材資料：`public/assets/...`

## 目前主頁 CD 結構

- 每個主頁展示路由都有 1 個 `CdGyroDisplay`
- 其內包含：
  - `cd-case-base.svg`
  - `cover-portrait.webp`
  - `cd-disc-base.svg`
- 已驗證 `/`, `/#projects`, `/#process`, `/#qa` 的舊盒子節點數：
  - `.album-art`: 0
  - `.cd-box`: 0

## 驗證重點

- `npm.cmd run build` 應通過。
- 首頁 CD hover 時應有柔和傾斜、雷射光與掃光視差。
- 首頁 CD 盒 hover 時也應有柔和傾斜、封面視差與透明塑膠高光。
- 手機上若瀏覽器允許 `deviceorientation`，CD 會跟著裝置角度微幅傾斜。
- 截圖檢查時，光碟應清楚位在盒子右側，不應與外盒完全重疊。

## 後續建議

- 目前六個 album 分類暫時共用 `cover-portrait.webp`。後續可補：
  - `cover-bustup.webp`
  - `cover-fullbody.webp`
  - `cover-couple.webp`
  - `cover-dream.webp`
  - `cover-chibi.webp`
- 若要做分類切換動畫，建議下一步把 `albumKey` 提升成頁面 state，切換時控制：
  - CD scale `1 -> 0.96 -> 1`
  - cover opacity `1 -> 0 -> 1`
  - theme color 更新
  - gloss 掃光一次
- `CD-PLAN-UPDATED.md` 目前在終端讀取時呈現亂碼，建議用 UTF-8 重新保存，之後比較容易維護。
