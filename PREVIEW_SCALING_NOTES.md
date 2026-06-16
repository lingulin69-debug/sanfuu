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

## Future structure

- Desktop layout stays fixed at `1680 x 720`.
- Mobile layout should be built separately later.
- Viewport width can be used to choose between desktop and mobile layouts.

## History

Keep only the latest three entries.

### 2026-06-15 1
Plan B is now implemented in the site shell: the stage is fixed at `1680 x 720` and the wrapper handles scale.

### 2026-06-15 2
The desktop layout remains the source of truth. It should not be rebuilt into a conventional responsive commercial layout right now.

### 2026-06-15 3
Mobile should be a separate layout added later, then selected by viewport width instead of by stretching the desktop frame.
