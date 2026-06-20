# CD Gyro Implementation Notes

## Completed
- Reworked the homepage mail popup to use the provided SVG assets as a fixed 311x427 frame, aligned to the top-right corner.
- Replaced the old cropped/blur-prone mail layout with a static game-style popup structure:
  - top header row from `web-mail-bg.svg`
  - body frame from `web-mail-bg02.svg`
  - open/close toggle from `web-mail-open.svg` / `web-mail-close.svg`
  - mail icon from `web-mail-icon.svg`
- Hooked the email body to the existing `talk-bg.json` and `talk-pint.json` animations using `lottie-react`.
- Slowed the title star fade-out and hover disappearance timing.
- Extended the green glow particle lifetime and pushed the travel path farther toward the top-right.

## Verification
- Opened the local site in Chromium and compared the rendered popup against:
  - `src/imgur/email-01.png`
  - `src/imgur/email-02.png`
- Confirmed the popup now appears at the top-right and is no longer blurred by upscaling.
- Confirmed the expanded state renders the two stacked message rows.
- Ran `npm.cmd run build` successfully after the changes.

## Notes
- The popup now matches the reference images more closely in size and placement, but the exact internal spacing can still be tuned further if you want a pixel-perfect one-to-one replica.
- The final implementation keeps the mail UI anchored in the top-right instead of centered or full-screen dimmed.
