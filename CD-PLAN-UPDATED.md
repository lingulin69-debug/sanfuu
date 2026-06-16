請修正 CD 收藏物件的前端排版與圖層位置。

目前結果錯誤：
1. CD盒被縮小、變淡，像半透明卡片。
2. CD片被放到右後方的小盒子裡，位置錯誤。
3. 封面圖透明度太低，人物不清楚。
4. CD盒與CD片的比例不符合設計稿。
5. 整體看起來像兩個盒子，而不是「前方透明CD盒 + 後方露出的CD片」。

請依照以下規則重做：

目標效果：
1. 前方是一個大的透明圓角CD外盒。
2. 外盒內顯示清楚的作品封面圖，封面不可變淡，opacity 必須接近 1。
3. CD片在外盒右後方露出，大約露出 35%～45%。
4. CD片不可被包進另一個小外盒，不要再生成第二個透明盒。
5. CD片尺寸要比外盒略大，直徑約等於外盒高度的 1.05～1.15 倍。
6. CD片中心應該在外盒右側後方，位置大約是：
   left: 62%;
   top: 48%;
7. 外盒位於最前方，CD片位於後方。
8. 外盒與CD片要部分重疊，不要分開太遠。
9. 整個物件要像參考圖：一張透明CD盒放在前面，後面斜露出一片CD。
10. 不要自行新增第二個盒子、不要新增模糊遮罩、不要降低封面清晰度。

圖層順序由下到上：
1. cd-disc-base.svg
2. cd-disc-laser.svg
3. cd-case-base.svg
4. cover-portrait.webp
5. cd-case-highlight.svg
6. cd-case-shell.svg

注意：
- cd-disc-base.svg 和 cd-disc-laser.svg 是後方 CD 片。
- cd-case-base.svg、cover、cd-case-highlight.svg、cd-case-shell.svg 是前方 CD 盒。
- 封面 cover 必須被限制在 CD 盒內，使用 border-radius 或 mask 裁切。
- CD片不需要被裁切。
- 整體不要做成兩張卡片，要做成一個完整的 CD 收藏物件。

.album-object {
  position: relative;
  width: 520px;
  height: 390px;
}

.cd-disc {
  position: absolute;
  width: 360px;
  height: 360px;
  left: 58%;
  top: 50%;
  transform: translate(-50%, -50%);
  z-index: 1;
}

.cd-case {
  position: absolute;
  width: 420px;
  height: 330px;
  left: 0;
  top: 30px;
  z-index: 2;
  border-radius: 24px;
  overflow: hidden;
}

.cd-cover {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 1;
  z-index: 3;
}

.cd-case-base {
  position: absolute;
  inset: 0;
  z-index: 2;
}

.cd-case-highlight {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
}

.cd-case-shell {
  position: absolute;
  inset: 0;
  z-index: 5;
  pointer-events: none;
}

