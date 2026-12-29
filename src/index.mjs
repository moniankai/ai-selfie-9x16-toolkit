/**
 * ai-selfie-9x16-toolkit
 * Zero-dependency client/Node math for:
 *   1. Single-selfie AI portrait & photo-to-video readiness scoring (0-100)
 *   2. 1080x1920 (9:16) vertical crop & TikTok / Reels / Shorts / Telegram Stories HUD safe-zone coordinates
 *   3. 1080x1080 circular profile avatar crop geometry (Telegram, LinkedIn, Stories)
 *
 * Interactive zero-upload browser demos: https://mydream.cool/tools
 */

export const TARGET_9_16_WIDTH = 1080;
export const TARGET_9_16_HEIGHT = 1920;
export const TARGET_9_16_ASPECT = TARGET_9_16_WIDTH / TARGET_9_16_HEIGHT; // 0.5625
export const TARGET_AVATAR_SIZE = 1080;
export const TELEGRAM_STICKER_LONG_EDGE = 512;
export const TELEGRAM_EMOJI_SIZE = 100;
export const TELEGRAM_STICKER_MAX_BYTES = 512 * 1024; // 512 KB @Stickers upload limit

/**
 * Empirically measured HUD obstruction margins (in pixels on a 1080x1920 canvas)
 * for major vertical 9:16 feeds. Keep faces and captions inside the clear inner box.
 */
export const SAFE_ZONES_1080X1920 = Object.freeze({
  tiktok: Object.freeze({
    topPx: 150,
    bottomPx: 420,
    leftPx: 48,
    rightPx: 156,
    clearRect: Object.freeze({ x: 48, y: 150, width: 876, height: 1350 }),
  }),
  reels: Object.freeze({
    topPx: 160,
    bottomPx: 400,
    leftPx: 48,
    rightPx: 144,
    clearRect: Object.freeze({ x: 48, y: 160, width: 888, height: 1360 }),
  }),
  shorts: Object.freeze({
    topPx: 168,
    bottomPx: 380,
    leftPx: 48,
    rightPx: 148,
    clearRect: Object.freeze({ x: 48, y: 168, width: 884, height: 1372 }),
  }),
  telegramStories: Object.freeze({
    topPx: 144,
    bottomPx: 280,
    leftPx: 40,
    rightPx: 40,
    clearRect: Object.freeze({ x: 40, y: 144, width: 1000, height: 1496 }),
  }),
});

function clamp(v, min, max) {
  const safe = Number.isFinite(v) ? v : 0;
  return Math.max(min, Math.min(max, safe));
}

/**
 * Score a sampled RGBA buffer from 0 to 100 for single-selfie AI portrait & 9:16 photo-to-video likeness.
 * Evaluates resolution, aspect framing, Rec.709 center-face luminance, local gradient sharpness, and backlight delta.
 */
export function analyzeSelfiePixels(input) {
  const width = Math.max(1, Math.floor(input.width));
  const height = Math.max(1, Math.floor(input.height));
  const sw = Math.max(1, Math.floor(input.sampleWidth));
  const sh = Math.max(1, Math.floor(input.sampleHeight));
  const totalPixels = sw * sh;
  const expectedLen = totalPixels * 4;
  if (!input.rgba || input.rgba.length < expectedLen) {
    throw new Error(`Invalid RGBA buffer length: got ${input.rgba?.length ?? 0}, expected at least ${expectedLen}`);
  }

  // 1. Resolution (0..25)
  const longEdge = Math.max(width, height);
  const shortEdge = Math.min(width, height);
  let resScore = 4;
  let resStatus = 'bad';
  if (longEdge >= 1024 && shortEdge >= 720) {
    resScore = 25;
    resStatus = 'good';
  } else if (longEdge >= 720 && shortEdge >= 480) {
    resScore = 19;
    resStatus = 'good';
  } else if (longEdge >= 480 && shortEdge >= 320) {
    resScore = 11;
    resStatus = 'warn';
  }

  // 2. Portrait aspect framing (0..15)
  const ratio = width / height;
  let frameScore = 5;
  let frameStatus = 'bad';
  if (ratio >= 0.48 && ratio <= 1.08) {
    frameScore = 15;
    frameStatus = 'good';
  } else if ((ratio > 1.08 && ratio <= 1.85) || (ratio >= 0.35 && ratio < 0.48)) {
    frameScore = 10;
    frameStatus = 'warn';
  }

  // Rec.709 luminance split between center subject zone (50%x60%) and outer border
  const lum = new Float32Array(totalPixels);
  const cx0 = Math.floor(sw * 0.25);
  const cx1 = Math.max(cx0 + 1, Math.ceil(sw * 0.75));
  const cy0 = Math.floor(sh * 0.18);
  const cy1 = Math.max(cy0 + 1, Math.ceil(sh * 0.78));

  let sumAll = 0;
  let sumCenter = 0;
  let countCenter = 0;
  let sumOuter = 0;
  let countOuter = 0;
  let darkClipped = 0;
  let brightClipped = 0;

  for (let y = 0; y < sh; y++) {
    const inY = y >= cy0 && y < cy1;
    for (let x = 0; x < sw; x++) {
      const idx = y * sw + x;
      const p = idx * 4;
      const yVal = 0.2126 * input.rgba[p] + 0.7152 * input.rgba[p + 1] + 0.0722 * input.rgba[p + 2];
      lum[idx] = yVal;
      sumAll += yVal;
      if (yVal < 18) darkClipped++;
      if (yVal > 242) brightClipped++;
      if (inY && x >= cx0 && x < cx1) {
        sumCenter += yVal;
        countCenter++;
      } else {
        sumOuter += yVal;
        countOuter++;
      }
    }
  }

  const meanAll = sumAll / totalPixels;
  const meanCenter = countCenter > 0 ? sumCenter / countCenter : meanAll;
  const meanOuter = countOuter > 0 ? sumOuter / countOuter : meanAll;
  const effectiveBrightness = 0.7 * meanCenter + 0.3 * meanAll;

  let varSum = 0;
  for (let i = 0; i < totalPixels; i++) {
    const d = lum[i] - meanAll;
    varSum += d * d;
  }
  const stdDev = Math.sqrt(varSum / totalPixels);

  let gradSum = 0;
  let gradCount = 0;
  for (let y = cy0; y < Math.min(cy1, sh - 1); y++) {
    for (let x = cx0; x < Math.min(cx1, sw - 1); x++) {
      const idx = y * sw + x;
      gradSum += 0.5 * (Math.abs(lum[idx + 1] - lum[idx]) + Math.abs(lum[idx + sw] - lum[idx]));
      gradCount++;
    }
  }
  const edgeEnergy = gradCount > 0 ? gradSum / gradCount : 0;

  // 3. Subject brightness (0..20)
  let brightScore = 3;
  let brightStatus = 'bad';
  if (effectiveBrightness >= 92 && effectiveBrightness <= 178) {
    brightScore = 20;
    brightStatus = 'good';
  } else if (
    (effectiveBrightness >= 68 && effectiveBrightness < 92) ||
    (effectiveBrightness > 178 && effectiveBrightness <= 205)
  ) {
    brightScore = 14;
    brightStatus = 'warn';
  } else if (
    (effectiveBrightness >= 45 && effectiveBrightness < 68) ||
    (effectiveBrightness > 205 && effectiveBrightness <= 225)
  ) {
    brightScore = 8;
    brightStatus = 'warn';
  }

  // 4. Contrast & sharpness (0..20)
  let contrastScore = 5;
  let contrastStatus = 'bad';
  if (stdDev >= 20 && stdDev <= 88 && edgeEnergy >= 5.0) {
    contrastScore = 20;
    contrastStatus = 'good';
  } else if (stdDev >= 13 && stdDev <= 98 && edgeEnergy >= 3.0) {
    contrastScore = 14;
    contrastStatus = 'warn';
  }

  // 5. Exposure & backlight balance (0..20)
  const darkClipRatio = darkClipped / totalPixels;
  const brightClipRatio = brightClipped / totalPixels;
  const backlightDelta = meanOuter - meanCenter;

  let expScore = 5;
  let expStatus = 'bad';
  if (darkClipRatio <= 0.14 && brightClipRatio <= 0.09 && backlightDelta <= 28) {
    expScore = 20;
    expStatus = 'good';
  } else if (darkClipRatio <= 0.28 && brightClipRatio <= 0.2 && backlightDelta <= 48) {
    expScore = 13;
    expStatus = 'warn';
  }

  const totalScore = clamp(resScore + frameScore + brightScore + contrastScore + expScore, 0, 100);
  const verdict = totalScore >= 80 ? 'excellent' : totalScore >= 60 ? 'good' : 'retake';

  return {
    totalScore,
    verdict,
    breakdown: {
      resolution: { score: resScore, maxScore: 25, status: resStatus },
      framing: { score: frameScore, maxScore: 15, status: frameStatus, aspectRatio: ratio },
      brightness: { score: brightScore, maxScore: 20, status: brightStatus, effectiveBrightness },
      contrast: { score: contrastScore, maxScore: 20, status: contrastStatus, stdDev, edgeEnergy },
      exposure: { score: expScore, maxScore: 20, status: expStatus, backlightDelta, darkClipRatio, brightClipRatio },
    },
  };
}

/**
 * Compute exact cover-fit 9:16 source crop rectangle with zoom [1..3] and clamped pan [-1..1].
 */
export function compute9x16CropRect({ srcWidth, srcHeight, zoom = 1, panX = 0, panY = 0 }) {
  const srcW = Math.max(1, srcWidth);
  const srcH = Math.max(1, srcHeight);
  const z = clamp(zoom, 1, 3);
  const cx = clamp(panX, -1, 1);
  const cy = clamp(panY, -1, 1);

  const srcAspect = srcW / srcH;
  const baseCropW = srcAspect >= TARGET_9_16_ASPECT ? srcH * TARGET_9_16_ASPECT : srcW;
  const baseCropH = srcAspect >= TARGET_9_16_ASPECT ? srcH : srcW / TARGET_9_16_ASPECT;

  const sw = Math.min(srcW, baseCropW / z);
  const sh = Math.min(srcH, baseCropH / z);
  const slackX = Math.max(0, srcW - sw);
  const slackY = Math.max(0, srcH - sh);

  return {
    sx: clamp(slackX * 0.5 * (1 + cx), 0, slackX),
    sy: clamp(slackY * 0.5 * (1 + cy), 0, slackY),
    sw,
    sh,
    clampedPanX: slackX > 0.001 ? cx : 0,
    clampedPanY: slackY > 0.001 ? cy : 0,
  };
}

/**
 * Compute exact 1:1 square source crop rectangle for circular profile avatars (1080x1080).
 */
export function computeSquareAvatarCrop({ srcWidth, srcHeight, zoom = 1, panX = 0, panY = 0 }) {
  const srcW = Math.max(1, srcWidth);
  const srcH = Math.max(1, srcHeight);
  const z = clamp(zoom, 1, 3);
  const cx = clamp(panX, -1, 1);
  const cy = clamp(panY, -1, 1);

  const baseSize = Math.min(srcW, srcH);
  const size = Math.min(baseSize, baseSize / z);
  const slackX = Math.max(0, srcW - size);
  const slackY = Math.max(0, srcH - size);

  return {
    sx: clamp(slackX * 0.5 * (1 + cx), 0, slackX),
    sy: clamp(slackY * 0.5 * (1 + cy), 0, slackY),
    size,
    clampedPanX: slackX > 0.001 ? cx : 0,
    clampedPanY: slackY > 0.001 ? cy : 0,
  };
}

/**
 * Compute exact Telegram @Stickers 512px longest-side ('sticker-fit'), 512x512 ('sticker-square'),
 * or 100x100 Custom Emoji ('custom-emoji') canvas & inner draw box dimensions.
 */
export function computeTelegramStickerLayout({
  srcWidth,
  srcHeight,
  mode = 'sticker-fit',
  paddingPx = 16,
}) {
  const srcW = Math.max(1, Math.round(srcWidth));
  const srcH = Math.max(1, Math.round(srcHeight));

  if (mode === 'custom-emoji') {
    const canvasW = TELEGRAM_EMOJI_SIZE;
    const canvasH = TELEGRAM_EMOJI_SIZE;
    const pad = clamp(Math.round(paddingPx), 0, 24);
    const avail = Math.max(16, TELEGRAM_EMOJI_SIZE - pad * 2);
    const scale = Math.min(avail / srcW, avail / srcH);
    const drawWidth = Math.max(1, Math.round(srcW * scale));
    const drawHeight = Math.max(1, Math.round(srcH * scale));
    return {
      canvasWidth: canvasW,
      canvasHeight: canvasH,
      drawX: Math.round((canvasW - drawWidth) / 2),
      drawY: Math.round((canvasH - drawHeight) / 2),
      drawWidth,
      drawHeight,
    };
  }

  const pad = clamp(Math.round(paddingPx), 0, 96);
  if (mode === 'sticker-square') {
    const canvasW = TELEGRAM_STICKER_LONG_EDGE;
    const canvasH = TELEGRAM_STICKER_LONG_EDGE;
    const avail = Math.max(64, TELEGRAM_STICKER_LONG_EDGE - pad * 2);
    const scale = Math.min(avail / srcW, avail / srcH);
    const drawWidth = Math.max(1, Math.round(srcW * scale));
    const drawHeight = Math.max(1, Math.round(srcH * scale));
    return {
      canvasWidth: canvasW,
      canvasHeight: canvasH,
      drawX: Math.round((canvasW - drawWidth) / 2),
      drawY: Math.round((canvasH - drawHeight) / 2),
      drawWidth,
      drawHeight,
    };
  }

  // Default 'sticker-fit': longest canvas side === 512, other side <= 512 preserving aspect ratio
  const isWide = srcW >= srcH;
  const canvasWidth = isWide
    ? TELEGRAM_STICKER_LONG_EDGE
    : clamp(Math.round((srcW / srcH) * TELEGRAM_STICKER_LONG_EDGE), 1, TELEGRAM_STICKER_LONG_EDGE);
  const canvasHeight = isWide
    ? clamp(Math.round((srcH / srcW) * TELEGRAM_STICKER_LONG_EDGE), 1, TELEGRAM_STICKER_LONG_EDGE)
    : TELEGRAM_STICKER_LONG_EDGE;
  const maxPad = Math.floor(Math.min(canvasWidth, canvasHeight) * 0.25);
  const effPad = clamp(pad, 0, maxPad);
  const availW = Math.max(16, canvasWidth - effPad * 2);
  const availH = Math.max(16, canvasHeight - effPad * 2);
  const scale = Math.min(availW / srcW, availH / srcH);
  const drawWidth = Math.max(1, Math.round(srcW * scale));
  const drawHeight = Math.max(1, Math.round(srcH * scale));
  return {
    canvasWidth,
    canvasHeight,
    drawX: Math.round((canvasWidth - drawWidth) / 2),
    drawY: Math.round((canvasHeight - drawHeight) / 2),
    drawWidth,
    drawHeight,
  };
}
