# 🎮 Switch 風格動效升級指南

> **完成時間：** 2026-06-17  
> **設計參考：** Nintendo Switch UI / 遊戲介面交互感  
> **技術棧：** React + TypeScript + CSS Animations

---

## 📊 **優化前 vs 優化後對比**

### **按鈕互動**

| 狀態 | 優化前 | 優化後 |
|------|--------|--------|
| **靜止** | 灰色文字 | 灰色文字 |
| **Hover** | 變黑 + 向右移 4px | 變黑 + 向右移 4px + **白色背景 + 陰影** |
| **Active** | ❌ 無反應 | ✅ **縮小至 0.96 倍 + 0.1 秒快速回彈** |
| **Focus** | ❌ 瀏覽器預設外框 | ✅ **螢光綠色焦點環（鍵盤導航）** |

**視覺效果描述：**
- Hover 時：按鈕像「浮起來」，背後出現淡淡陰影
- Active 時：按鈕像被「按下去」，快速縮小再彈回
- 就像 Switch 主選單選擇遊戲的感覺

---

### **標籤互動（作品標籤）**

| 狀態 | 優化前 | 優化後 |
|------|--------|--------|
| **Hover** | 邊框變綠 + 上移 2px | 邊框變綠 + 上移 2px + **白色背景 + 發光效果** |
| **Active** | ❌ 無反應 | ✅ **瞬間壓回原位 + 縮小至 0.98 倍** |

**視覺效果描述：**
- Hover 時：標籤像「被選中」，周圍有螢光綠色光暈
- Active 時：標籤像「按鈕被按下」，瞬間壓下再彈起

---

### **FAQ 展開動畫**

| 項目 | 優化前 | 優化後 |
|------|--------|--------|
| **展開方式** | 瞬間出現（opacity 0→1） | **平滑滑出（高度 0→200px）** |
| **過渡時間** | 0.3 秒 | 0.4 秒（更舒適） |
| **緩動曲線** | ease | **cubic-bezier(0.16, 1, 0.3, 1)** |
| **＋號圖示** | 旋轉 45° | 旋轉 45° + **變成螢光綠色** |

**視覺效果描述：**
- 點擊問題後，答案像「抽屜拉開」一樣平滑展開
- ＋號旋轉成 × 的同時變成綠色，表示「已選中」
- 就像 Notion 的下拉選單展開方式

---

### **CD 唱片盒互動**

| 狀態 | 優化前 | 優化後 |
|------|--------|--------|
| **Hover** | 放大至 1.02 倍 | 放大至 1.02 倍 + **陰影加深** |
| **Active** | ❌ 無反應 | ✅ **縮小至 0.99 倍** |

**視覺效果描述：**
- Hover 時：CD 盒像「浮起來」，底下陰影變深
- Active 時：CD 盒像「被按下去」，給予觸感回饋

---

### **委託卡片（Projects 頁面）**

| 狀態 | 優化前 | 優化後 |
|------|--------|--------|
| **Hover** | ❌ 無反應 | ✅ **上移 4px + 背景變白 + 邊框變綠 + 發光** |
| **Active** | ❌ 無反應 | ✅ **上移 2px + 縮小至 0.98 倍** |

**視覺效果描述：**
- Hover 時：卡片像「被選中」，從一堆卡片中「浮起來」
- Active 時：卡片像「被按下去」，確認選擇的感覺
- 就像 Switch 遊戲選擇畫面

---

## 🎨 **新增的 CSS 變數系統**

### **表面層級（背景色階）**

```css
--color-surface-1: #fafafa;  /* 最淺（卡片背景） */
--color-surface-2: #f5f5f5;  /* 次層 */
--color-surface-3: #eeeeee;  /* 分隔區域 */
--color-surface-hover: #ffffff;  /* Hover 時白色 */
--color-surface-press: #e8e8e8;  /* Active 時深灰 */
```

**用途：** 替換原本只有單一灰色背景的問題，建立層次感

---

### **互動狀態色**

```css
--color-accent-hover: #8EFF42;    /* 螢光綠（Hover） */
--color-accent-active: #7FFF33;   /* 更深的綠（Active） */
--color-accent-glow: rgba(142, 255, 66, 0.6);  /* 發光效果 */
```

**用途：** 統一所有互動元素的強調色

---

### **陰影層級**

```css
--shadow-xs: 0 1px 2px rgba(0,0,0,0.04);  /* 極淺 */
--shadow-sm: 0 2px 8px rgba(0,0,0,0.06), 0 1px 4px rgba(0,0,0,0.04);  /* 小陰影 */
--shadow-md: 0 4px 16px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04);  /* 中陰影 */
--shadow-lg: 0 8px 24px rgba(0,0,0,0.1), 0 4px 12px rgba(0,0,0,0.06);  /* 大陰影 */
--shadow-glow: 0 0 24px rgba(142, 255, 66, 0.3);  /* 發光陰影 */
```

**用途：** 製造元素「浮起」的立體感

---

## ⚙️ **Switch 專用緩動曲線**

### **主要緩動**
```css
--ease-switch: cubic-bezier(0.16, 1, 0.3, 1);
```
- **特色：** 快速啟動 → 平滑減速 → 微彈回
- **用途：** 所有 Hover / 展開 / 進場動畫
- **感覺：** 像 Switch 選單滑動的順暢感

### **按壓緩動**
```css
--ease-switch-in: cubic-bezier(0.4, 0, 1, 1);
```
- **特色：** 快速縮小 → 瞬間停止
- **用途：** Active 按壓回饋
- **感覺：** 像按下實體按鈕的「咔嗒」感

### **彈跳緩動**
```css
--ease-switch-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);
```
- **特色：** 超過目標值再彈回
- **用途：** 特殊進場動畫
- **感覺：** 像彈簧彈跳

---

## 📦 **新增的動畫類別**

### **進場動畫**

| 類別 | 效果 | 用途 |
|------|------|------|
| `.animate-fade-in-up` | 從下往上淡入 | 文字、標題進場 |
| `.animate-fade-in-scale` | 縮放淡入 | 圖示、按鈕進場 |
| `.animate-fade-in-left` | 從左淡入 | 左側元素 |
| `.animate-fade-in-right` | 從右淡入 | 右側元素 |
| `.animate-bounce-in` | 彈跳進場 | 強調元素 |

### **持續動畫**

| 類別 | 效果 | 用途 |
|------|------|------|
| `.animate-pulse` | 呼吸發光（3.2秒循環） | 強調按鈕、特殊圖示 |
| `.animate-pulse-subtle` | 微呼吸發光 | 次要強調 |
| `.animate-bounce` | 上下彈跳（2.4秒循環） | 向下箭頭提示 |
| `.sparkle` | 閃爍星芒 | 裝飾星星 |

### **延遲類別**

```css
.delay-100  /* 0.1秒後開始 */
.delay-200  /* 0.2秒後開始 */
.delay-300  /* 0.3秒後開始 */
/* ... 最多到 .delay-800 */
```

**用法範例：**
```html
<h1 class="animate-fade-in-up delay-300">三伏鳴</h1>
```
→ 頁面載入後 0.3 秒，標題從下往上淡入

---

## 🔧 **如何使用這些動效**

### **1. 進場動畫（已自動套用）**

所有頁面元素已經加上對應的進場動畫類別，載入時會自動播放。

**範例位置：**
- `Home.tsx` 第 404 行：`<img className="home-signature animate-fade-in-up delay-300" />`
- `Home.tsx` 第 411 行：`<span className="animate-fade-in-scale" />`

---

### **2. 互動動畫（已自動生效）**

按鈕和卡片的 Hover / Active 效果已經寫在 CSS 裡，不需要加類別。

**已優化的元素：**
- ✅ 側邊導航按鈕（`.side-nav button`）
- ✅ 委託單按鈕（`.order-button`）
- ✅ 作品標籤（`.tag-grid span`）
- ✅ FAQ 問題（`.faq-question`）
- ✅ CD 唱片盒（`.cd-gyro-display`）
- ✅ 委託卡片（`.project-card`）

---

### **3. 未來新增元素如何套用**

**情境 A：新增按鈕**
```jsx
<button className="interactive-button">
  點我
</button>
```

**對應 CSS（複製貼上）：**
```css
.interactive-button {
  transition: 
    transform 0.2s cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.interactive-button:hover {
  transform: translateY(-2px) translateZ(0);
  box-shadow: var(--shadow-md);
}

.interactive-button:active {
  transform: scale(0.96) translateZ(0);
  transition-duration: 0.1s;
}
```

---

**情境 B：新增卡片**
```jsx
<div className="custom-card">
  內容
</div>
```

**對應 CSS（複製貼上）：**
```css
.custom-card {
  transition:
    transform 0.28s cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 0.28s cubic-bezier(0.16, 1, 0.3, 1);
  cursor: pointer;
}

.custom-card:hover {
  transform: translateY(-4px) translateZ(0);
  box-shadow: var(--shadow-lg);
}

.custom-card:active {
  transform: translateY(-2px) scale(0.98) translateZ(0);
  transition-duration: 0.1s;
}
```

---

## 🎯 **Switch 風格設計原則總結**

### **互動三階段**
1. **靜止** → 正常狀態
2. **Hover** → 輕微放大 + 陰影 + 發光
3. **Active** → 快速縮小（0.96-0.98）+ 0.1 秒回彈

### **時間節奏**
- **Hover 過渡：** 0.2 - 0.3 秒（給眼睛反應時間）
- **Active 過渡：** 0.1 秒（快速回饋）
- **展開動畫：** 0.4 秒（舒適感）

### **緩動曲線**
- **禁止使用：** `ease` / `linear` / `ease-in-out`
- **統一使用：** `cubic-bezier(0.16, 1, 0.3, 1)`

### **視覺重量**
- **Scale 範圍：** 0.96 - 1.08（不要超過，會失去細膩感）
- **位移範圍：** -4px 到 4px（不要太遠，會失控）
- **陰影層級：** 最多 3 層（xs / sm / md / lg）

---

## 📝 **備註**

### **已保留未修改的部分**
- ✅ 整體排版佈局（完全不動）
- ✅ 色彩配色方案（只新增中間色階）
- ✅ 字體設定（不動）
- ✅ CD 唱片盒 3D 視差邏輯（不動）
- ✅ 背景粒子系統（不動）

### **效能優化**
- ✅ 所有動畫使用 `transform` 和 `opacity`（GPU 加速）
- ✅ 加上 `will-change` 提示瀏覽器優化
- ✅ 使用 `translateZ(0)` 強制硬體加速
- ✅ 支援 `prefers-reduced-motion`（尊重用戶設定）

### **無障礙支援**
- ✅ 鍵盤焦點環樣式（螢光綠色外框）
- ✅ 所有互動元素可用 Tab 鍵切換
- ✅ 動畫偏好設定支援（系統設定關閉動畫時自動停用）

---

## 🚀 **下一步可選優化**

如果未來想進一步提升，可以考慮：

1. **音效整合** → 你的專案已經有 Switch 音效檔案（`src/WAN/*.wav`），可以綁定到按鈕點擊
2. **Ripple 效果** → 點擊時的水波紋擴散（Material Design 風格）
3. **頁面切換過渡** → Home → Projects 之間的淡入淡出
4. **載入動畫** → 初次進入網站的 Loading 畫面

---

**✨ 優化完成！所有動效已經生效，打開瀏覽器測試看看效果吧！**
