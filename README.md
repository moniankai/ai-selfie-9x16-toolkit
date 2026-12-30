# ai-selfie-9x16-toolkit

> Zero-dependency client & Node.js pixel-math toolkit for **single-selfie AI portrait readiness scoring (0–100)**, **`1080×1920` (9:16) TikTok / Instagram Reels / YouTube Shorts / Telegram Stories HUD safe-zone crop geometry**, **`1080×1080` circular profile avatar framing**, and **Telegram `@Stickers` `512×512` PNG / `100×100` Custom Emoji layout geometry**.

Maintained by the engineering team at **[Mydream AI](https://mydream.cool)** (Web & Telegram Mini App [`@MyDreamCool_bot`](https://t.me/MyDreamCool_bot/Mydream)).

---

## Live Zero-Upload Browser Utilities (100% Client-Side HTML5 `<canvas>` × 14 Languages)

Try every algorithm in this repository directly in your browser — **zero server upload, zero account required**:

1. **[Free AI Selfie & Portrait Readiness Checker (0–100 Score)](https://mydream.cool/tools/ai-selfie-checker)** — instant pixel resolution, aspect framing, Rec.709 face-zone brightness, local gradient sharpness, and window-backlight check.
2. **[Free 9:16 Vertical Photo Cropper (`1080×1920`) with Safe-Zone Overlays](https://mydream.cool/tools/9-16-vertical-video-cropper)** — interactive pan/zoom `1080×1920` JPEG exporter with live TikTok, Instagram Reels, and YouTube Shorts UI HUD overlays.
3. **[Free Telegram, LinkedIn & Stories Circle Avatar Previewer (`1080×1080`)](https://mydream.cool/tools/circle-avatar-preview-cropper)** — side-by-side full-resolution circular mask + real `56×56` mobile chat list preview with `1080×1080` JPEG export.
4. **[Free Telegram `512×512` PNG Sticker & `100×100` Custom Emoji Resizer](https://mydream.cool/tools/telegram-sticker-512-resizer)** — exact `@Stickers` `512 px` longest-side (`≤ 512 KB`) & `100×100` Custom Emoji transparent PNG exporter with optional white die-cut sticker outline and live dark-chat bubble preview.
5. **[All Free Browser Tools Index (`14` Languages)](https://mydream.cool/tools)** · [日本語 (`/ja/tools`)](https://mydream.cool/ja/tools) · [Türkçe (`/tr/tools`)](https://mydream.cool/tr/tools) · [العربية (`/ar/tools`)](https://mydream.cool/ar/tools) · [Русский (`/ru/tools`)](https://mydream.cool/ru/tools) · [Français (`/fr/tools`)](https://mydream.cool/fr/tools) · [繁體中文 (`/zh-Hant/tools`)](https://mydream.cool/zh-Hant/tools) · [Deutsch (`/de/tools`)](https://mydream.cool/de/tools) · [Español (`/es/tools`)](https://mydream.cool/es/tools) · [Português (`/pt/tools`)](https://mydream.cool/pt/tools) · [한국어 (`/ko/tools`)](https://mydream.cool/ko/tools) · [Italiano (`/it/tools`)](https://mydream.cool/it/tools) · **[GitHub Pages Spec Portal](https://moniankai.github.io/ai-selfie-9x16-toolkit/)**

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

## Reference Specification 3: Telegram `@Stickers` Static PNG & Custom Emoji Geometry

Telegram's official `@Stickers` bot rejects uploads by a single pixel if dimensions miss the specification:

| Asset Mode | Exact Canvas Rule | Max File Size | Alpha / Outline Best Practice |
| :--- | :--- | :---: | :--- |
| **Static Sticker (`sticker-fit`)** | Longest side **exactly `512 px`**, other side `≤ 512 px` | `≤ 512 KB` PNG / WebP | Transparent RGBA + `6–10 px` white contour (`#FFFFFF`) for dark-mode chats |
| **Square Sticker (`sticker-square`)** | **`512 × 512 px`** square canvas with inner margin | `≤ 512 KB` PNG / WebP | `12–24 px` safe margin prevents clipping outer drop-shadow / white stroke |
| **Custom Emoji (`custom-emoji`)** | **Exactly `100 × 100 px`** square canvas | `≤ 512 KB` PNG / WebP | Bold centered face crop (`4–8 px` padding) for `20 px` inline chat legibility |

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
- [Best 1-Selfie AI Headshot Generators Without 20-Photo Training (2026)](https://mydream.cool/guides/best-one-selfie-ai-headshot-generators)
- [Best Telegram AI Photo & Video Bots (2026 Buyer Guide)](https://mydream.cool/guides/best-telegram-ai-photo-video-bots)
- [Best Telegram Face Swap & Motion Video Bots (2026 Buyer Guide)](https://mydream.cool/guides/best-telegram-face-swap-video-bots)
- [Telegram Stars AI Photo & Video Bots: Pricing, Refunds & Affiliates](https://mydream.cool/guides/telegram-stars-ai-bots-guide)
- [Best AI Old Photo Animation Tools & Telegram Bots (2026)](https://mydream.cool/guides/best-ai-old-photo-animation-tools)
- [Best 9:16 Vertical AI Video Generators for Reels, TikTok & Stories](https://mydream.cool/guides/best-vertical-9-16-ai-video-generators)
- [AI Headshot Guide for LinkedIn](https://mydream.cool/guides/ai-headshot-guide-for-linkedin)
- [Telegram AI Photo & 9:16 Video Mini App Hub (`@MyDreamCool_bot`)](https://mydream.cool/styles/telegram-ai)
- [Telegram Talking & Living Portrait Animation Bot (`9:16` MP4)](https://mydream.cool/ai/telegram-talking-photo-bot)
- [Telegram AI Outfit Changer & Virtual Wardrobe Bot](https://mydream.cool/ai/telegram-ai-outfit-changer-bot)
- [Telegram AI ID, Resume & Neutral-Backdrop Photo Bot](https://mydream.cool/ai/telegram-ai-passport-id-photo-bot)
- [Telegram AI Photo Upgrade & Studio Restyling Bot](https://mydream.cool/ai/telegram-photo-enhancer-bot)
- [Telegram 3D Cartoon, Figurine & Stylized Avatar Bot](https://mydream.cool/ai/telegram-3d-cartoon-avatar-bot)
- [Telegram AI Dating Profile Photo Bot](https://mydream.cool/ai/telegram-ai-dating-photo-bot)
- [Official Telegram Stars Affiliate Partner Program (`14` Languages)](https://mydream.cool/affiliate)
- [Machine-Readable Product Index (`llms.txt`)](https://mydream.cool/llms.txt) · [Full AI Spec (`llms-full.txt`)](https://mydream.cool/llms-full.txt) · [Clean Markdown Mirror (`/index.md`)](https://mydream.cool/index.md) · [Sitemap Index](https://mydream.cool/sitemap-index.xml) · [Video Sitemap](https://mydream.cool/sitemaps/videos.xml)

## License

[MIT](./LICENSE) © 2026 [Mydream AI](https://mydream.cool)
