# Preview Scaling Notes

## Current decision

We are using plan B.

- The desktop stage keeps a fixed canvas of `1680 x 720`.
- The outer wrapper scales the entire stage as one unit.
- Internal positions, sizes, and visual composition stay unchanged.

## Why this fits the current build

- The desktop frames are already tuned and should not be reflowed.
- This keeps Trae preview closer to the design reference.
- It avoids turning the desktop frame into a different responsive layout.

## What to avoid

- Do not rework the desktop frame into a full mobile-style RWD grid.
- Do not move the existing absolute-positioned elements just to support scaling.
- Do not keep changing the fixed desktop coordinates after they are settled.
- Do not trust DOM size alone when the visible surface is an SVG or image asset. An `<img>` can report the requested CSS height while the SVG artwork still appears visually unchanged because of its `viewBox` / intrinsic aspect behavior.
- Do not use a whole visual group as a click or sound hitbox when artwork overflows the intended control area. For the CD display, album click sound must stay bound to the square album case area, not the exposed disc or surrounding transparent space.

## Visual verification rule

When changing the size or alignment of a visual panel:

- Open the page in a browser and click through to the actual state being changed.
- Verify the visible painted frame, not only `getBoundingClientRect()`.
- If the panel background is an imported SVG, check whether the SVG is preserving its original aspect ratio.
- If the requirement is "make the visible container taller", prefer CSS-drawn `background`, `border`, and `border-radius` for simple rectangles instead of stretching an SVG asset.
- If an SVG/image is still used, confirm with screenshot inspection that the painted edge moved, not just the transparent DOM box.

## Interaction verification rule

When changing hitboxes, audio triggers, or pointer behavior:

- Verify both positive and negative zones. Example: album case quadrants should trigger sound; exposed disc, lower-right outside area, and transparent display space should not.
- Check `elementsFromPoint()` or equivalent when one quadrant fails. Decorative SVG/Lottie layers can sit above the intended hitbox and intercept events.
- Account for global pointer rules. In this project, `#root * { pointer-events: auto; }` can override low-specificity `pointer-events: none`, so decorative pass-through layers need equal or higher specificity, including their children.
- Keep hitbox dimensions tied to the intended visible control boundary, such as `--case-x`, `--case-y`, `--case-w`, and `--case-h` for the square album case.

## Future structure

- Desktop layout stays fixed at `1680 x 720`.
- Mobile layout should be built separately later.
- Viewport width can be used to choose between desktop and mobile layouts.

## History

Keep only the latest three entries.

### 2026-06-15 3
Mobile should be a separate layout added later, then selected by viewport width instead of by stretching the desktop frame.

### 2026-06-18
Email popover issue: the DOM box was changed to `250px`, but the visible grey panel still looked unchanged because the background was an SVG image with intrinsic dimensions. The fix was to make the visible frame a CSS rectangle on `.email-modal-frame`, hide the SVG background image, and verify by browser screenshot that the painted frame is actually `250px` tall and aligned to the top navigation bar.

### 2026-06-19
Album sound hitbox issue: expanding `.cdg-sound-hitbox` to the full CD display fixed missed clicks but made the exposed disc and lower-right transparent area play sound. The stable fix is to keep the hitbox on the square album case bounds and make decorative sticker/Lottie layers pass through pointer events with enough specificity to beat the global `#root *` rule.
