# ai-selfie-9x16-toolkit

> Zero-dependency client & Node.js pixel-math toolkit for **single-selfie AI portrait readiness scoring (0–100)**, **`1080×1920` (9:16) TikTok / Instagram Reels / YouTube Shorts / Telegram Stories HUD safe-zone crop geometry**, and **`1080×1080` circular profile avatar framing**.

Maintained by the engineering team at **[Mydream AI](https://mydream.cool)** (Web & Telegram Mini App [`@MyDreamCool_bot`](https://t.me/MyDreamCool_bot)).

---

## Live Zero-Upload Browser Utilities (100% Client-Side HTML5 `<canvas>`)

Try every algorithm in this repository directly in your browser — **zero server upload, zero account required**:

1. **[Free AI Selfie & Portrait Readiness Checker (0–100 Score)](https://mydream.cool/tools/ai-selfie-checker)** — instant pixel resolution, aspect framing, Rec.709 face-zone brightness, local gradient sharpness, and window-backlight check.
2. **[Free 9:16 Vertical Photo Cropper (`1080×1920`) with Safe-Zone Overlays](https://mydream.cool/tools/9-16-vertical-video-cropper)** — interactive pan/zoom `1080×1920` JPEG exporter with live TikTok, Instagram Reels, and YouTube Shorts UI HUD overlays.
3. **[Free Telegram, LinkedIn & Stories Circle Avatar Previewer (`1080×1080`)](https://mydream.cool/tools/circle-avatar-preview-cropper)** — side-by-side full-resolution circular mask + real `56×56` mobile chat list preview with `1080×1080` JPEG export.
4. **[All Free Browser Tools Index](https://mydream.cool/tools)** · **[GitHub Pages Spec Portal](https://moniankai.github.io/ai-selfie-9x16-toolkit/)**

---

## Reference Specification 1: `1080×1920` (9:16) Vertical Video HUD Safe Zones

Short-form vertical feeds overlay search bars, captions, audio tickers, and right-rail engagement icons on top of `1080×1920` (9:16) media. Keeping faces, eyes, and subtitles inside `clearRect` prevents UI occlusion across platforms:

| Platform (`1080×1920` Canvas) | Top Margin | Bottom Margin | Left Margin | Right Margin | Clear Safe Box (`x, y, width × height`) |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **TikTok** | `150 px` | `420 px` | `48 px` | `156 px` | `(48, 150)` → **`876 × 1350 px`** |
| **Instagram Reels** | `160 px` | `400 px` | `48 px` | `144 px` | `(48, 160)` → **`888 × 1360 px`** |
| **YouTube Shorts** | `168 px` | `380 px` | `48 px` | `148 px` | `(48, 168)` → **`884 × 1372 px`** |
| **Telegram Stories** | `144 px` | `280 px` | `40 px` | `40 px` | `(40, 144)` → **`1000 × 1496 px`** |
| **Universal Intersection (All 4)** | `168 px` | `420 px` | `48 px` | `156 px` | `(48, 168)` → **`876 × 1332 px`** |

---

## Reference Specification 2: 5-Factor Single-Selfie AI Likeness Score (0–100)

Modern single-selfie AI portrait and 9:16 photo-to-video pipelines (unlike 15–20 photo LoRA training workflows) extract facial geometry, eye spacing, skin tone, and hair silhouette from **one reference image**. Our scoring model (`analyzeSelfiePixels`) weights five failure modes observed across real consumer generations:

| Factor | Weight | Optimal Target (`good`) | Common Failure Mode Caught |
| :--- | :---: | :--- | :--- |
| **1. Pixel Resolution** | `25 pts` | Long edge `≥ 1024 px` & short edge `≥ 720 px` | Compressed chat thumbnails or tiny group-photo crops (`< 480 px`) |
| **2. Portrait Framing** | `15 pts` | Aspect ratio `0.48` – `1.08` (vertical / square) | Wide landscape panoramas where the head occupies `< 10%` of pixels |
| **3. Subject-Zone Luminance** | `20 pts` | Rec.709 `92` – `178` (`70%` center `50%×60%` + `30%` full frame) | Underexposed indoor selfies hiding eye/jawline contours |
| **4. Contrast & Edge Energy** | `20 pts` | Luminance SD `20` – `88` & center gradient `≥ 5.0` | Motion blur, dirty front lens, or heavy AR beauty-filter smoothing |
| **5. Exposure & Backlight Delta** | `20 pts` | Outer-minus-center luminance `≤ +28`, clipping `≤ 14% / 9%` | Standing with a bright window or sky behind the subject |

- **`80–100` (`excellent`)**: Ready for studio-grade LinkedIn headshots, portraits, and 15s 9:16 photo-to-video animation.
- **`60–79` (`good`)**: Usable immediately; fixing one flagged lighting or framing tip maximizes facial fidelity.
- **`0–59` (`retake`)**: High risk of likeness drift — spend 20 seconds facing soft window daylight before spending AI credits.

---

## Quickstart (ESM / Node.js 18+ / Browser Bundlers)

```js
import {
  analyzeSelfiePixels,
  compute9x16CropRect,
  computeSquareAvatarCrop,
  SAFE_ZONES_1080X1920,
} from './src/index.mjs';

// 1. Score a downsampled <canvas> RGBA buffer (e.g. 256x256)
const report = analyzeSelfiePixels({
  width: 1440,
  height: 1920,
  sampleWidth: 256,
  sampleHeight: 256,
  rgba, // Uint8ClampedArray from ctx.getImageData(0, 0, 256, 256).data
});
console.log(report.totalScore, report.verdict); // e.g. 94 'excellent'

// 2. Compute cover-fit 9:16 (1080x1920) crop from any source image
const crop916 = compute9x16CropRect({
  srcWidth: 1920,
  srcHeight: 1080,
  zoom: 1.2,
  panX: 0,
  panY: -0.15,
});

// 3. Compute 1:1 (1080x1080) circular avatar crop from a 9:16 portrait
const avatarCrop = computeSquareAvatarCrop({
  srcWidth: 1080,
  srcHeight: 1920,
  zoom: 1.1,
  panX: 0,
  panY: -0.35, // centers on upper head-and-shoulders zone
});

// 4. Inspect TikTok 1080x1920 safe zone
console.log(SAFE_ZONES_1080X1920.tiktok.clearRect);
// -> { x: 48, y: 150, width: 876, height: 1350 }
```

### Run Unit Tests

Zero external dependencies required (`node:test`):

```bash
npm test
```

---

## Practical Guides & Production Workflows

- [How to Take the Best Selfie for AI Portraits (6-Point Lighting Checklist)](https://mydream.cool/guides/best-selfie-for-ai-portraits)
- [How to Turn a Photo into a 9:16 Vertical AI Video (Up to 15s)](https://mydream.cool/guides/how-to-turn-a-photo-into-a-video-with-ai)
- [One-Selfie AI Portraits vs 20-Photo Model Training](https://mydream.cool/guides/one-selfie-vs-model-training-ai-photos)
- [Best Telegram AI Photo & Video Bots (2026 Buyer Guide)](https://mydream.cool/guides/best-telegram-ai-photo-video-bots)
- [AI Headshot Guide for LinkedIn](https://mydream.cool/guides/ai-headshot-guide-for-linkedin)
- [Telegram AI Photo & 9:16 Video Mini App Hub (`@MyDreamCool_bot`)](https://mydream.cool/styles/telegram-ai)
- [Machine-Readable Product & Spec Index (`llms.txt`)](https://mydream.cool/llms.txt)

## License

[MIT](./LICENSE) © 2026 [Mydream AI](https://mydream.cool)
