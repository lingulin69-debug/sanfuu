# 選元素時隱藏容器 Prompt

這份文件是給你之後直接貼給 AI 用的。

目標：
- 我在瀏覽器檢查元素時，常常先選到大容器、外框、整張底圖、整個版面外殼。
- 我要 AI 幫我把「容器本身」先隱藏或變成不可選。
- 畫面中的文字、圖片、按鈕、線條、裝飾物件仍然要顯示，且盡量仍可被選到。

## 可直接貼上的完整版

```md
Always respond to me in Chinese.

我現在在瀏覽器編輯模式下，選元素時很容易先選到外層容器。
請幫我把這些「容器本身」隱藏成檢視友善模式，但要保留裡面的內容顯示。

需求：
1. 只處理我指定的容器，不要亂改其他區塊。
2. 畫面中的文字、圖片、按鈕、線條、圖示都要維持顯示。
3. 優先讓容器本身不要攔截點擊或不要成為優先被選到的元素。
4. 不要直接把整個內容 `display: none`。
5. 修改後請檢查診斷錯誤。

請優先依照這個順序處理：
1. 若容器只是外層包裹，不影響定位與縮放，可考慮 `display: contents;`
2. 若容器負責定位、縮放、transform、滾動或版面尺寸，請不要用 `display: contents;`，改用：
   - 容器 `pointer-events: none;`
   - 子元素 `pointer-events: auto;`
3. 若我只是想隱藏大框線、底色、陰影，不想隱藏裡面的內容，請只把這些外觀拿掉：
   - `border-color: transparent;`
   - `background: transparent;`
   - `box-shadow: none;`
   - 必要時把 `::before` / `::after` 的 `opacity` 改成 `0`
4. 若是整張底圖或大面積背景圖，請設成 `pointer-events: none;`

請只修改和我提供的目標元素直接相關的檔案與 class。

這次要處理的容器如下：
- [在這裡貼 selector / class / element preview]

如果第一輪處理後我還是會選到更外層容器，請繼續往外層處理：
- `#root`
- `.portfolio-shell`
- `.stage-viewport`
- `.figma-stage`
- 大面積背景圖或 base window

請先讀取相關檔案，再直接幫我修改。
```

## 快速版

```md
Always respond to me in Chinese.

我現在選元素時一直先選到外層容器。
請幫我把我指定的容器改成「檢視友善模式」：
- 容器本身不要優先被選到
- 裡面的文字、圖片、按鈕、線條仍然要顯示
- 不要直接把內容 `display: none`
- 先用 `pointer-events: none` / `pointer-events: auto`
- 只有在不影響定位與縮放時才用 `display: contents`
- 若只是大框線或底色干擾，就只隱藏 `border/background/box-shadow/::before/::after`

這次要處理：
- [貼上你目前一直選到的容器]
```

## 貼給 AI 時建議一起附上的資訊

- 你目前選到的 `Element Preview`
- `code-path`
- `CSS Selector Path`
- 你真正想點的是哪個元素
- 你不想再選到的是哪個容器

## 最常用的一句

```md
請幫我把這個容器改成不攔截點擊、不可優先選到，但裡面的物件都要保持顯示與可選。
```
