import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeSelfiePixels,
  compute9x16CropRect,
  computeSquareAvatarCrop,
  computeTelegramStickerLayout,
  SAFE_ZONES_1080X1920,
  TARGET_9_16_HEIGHT,
  TARGET_9_16_WIDTH,
  TELEGRAM_EMOJI_SIZE,
  TELEGRAM_STICKER_LONG_EDGE,
} from '../src/index.mjs';

test('SAFE_ZONES_1080X1920 clearRects sum cleanly to 1080x1920', () => {
  for (const [name, zone] of Object.entries(SAFE_ZONES_1080X1920)) {
    assert.equal(zone.leftPx + zone.clearRect.width + zone.rightPx, TARGET_9_16_WIDTH, `${name} width`);
    assert.equal(zone.topPx + zone.clearRect.height + zone.bottomPx, TARGET_9_16_HEIGHT, `${name} height`);
  }
});

test('analyzeSelfiePixels scores crisp well-lit portrait >= 80 and backlit low-res < 60', () => {
  const sw = 32;
  const sh = 32;
  const good = new Uint8Array(sw * sh * 4);
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const p = (y * sw + x) * 4;
      const checker = ((x + y) % 2 === 0 ? 18 : -18) + ((x * 7) % 15);
      const val = Math.max(40, Math.min(220, 132 + checker));
      good[p] = val;
      good[p + 1] = val;
      good[p + 2] = val;
      good[p + 3] = 255;
    }
  }
  const goodRes = analyzeSelfiePixels({ width: 1200, height: 1600, sampleWidth: sw, sampleHeight: sh, rgba: good });
  assert.ok(goodRes.totalScore >= 80, `expected >=80, got ${goodRes.totalScore}`);
  assert.equal(goodRes.verdict, 'excellent');

  const backlit = new Uint8Array(sw * sh * 4);
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const p = (y * sw + x) * 4;
      const inCenter = x >= 8 && x < 24 && y >= 6 && y < 25;
      const val = inCenter ? 28 : 248;
      backlit[p] = val;
      backlit[p + 1] = val;
      backlit[p + 2] = val;
      backlit[p + 3] = 255;
    }
  }
  const badRes = analyzeSelfiePixels({ width: 320, height: 240, sampleWidth: sw, sampleHeight: sh, rgba: backlit });
  assert.ok(badRes.totalScore < 60, `expected <60, got ${badRes.totalScore}`);
  assert.equal(badRes.verdict, 'retake');
});

test('compute9x16CropRect and computeSquareAvatarCrop maintain exact aspect ratios', () => {
  const c916 = compute9x16CropRect({ srcWidth: 1920, srcHeight: 1080, zoom: 1, panX: 0, panY: 0 });
  assert.equal(c916.sh, 1080);
  assert.equal(c916.sw, 607.5);
  assert.equal(c916.sx, (1920 - 607.5) / 2);

  const sq = computeSquareAvatarCrop({ srcWidth: 1080, srcHeight: 1920, zoom: 1, panX: 0, panY: -1 });
  assert.equal(sq.size, 1080);
  assert.equal(sq.sy, 0);
});

test('computeTelegramStickerLayout enforces exact @Stickers 512px long-side and 100x100 Custom Emoji rules', () => {
  const portraitFit = computeTelegramStickerLayout({ srcWidth: 1080, srcHeight: 1920, mode: 'sticker-fit', paddingPx: 16 });
  assert.equal(portraitFit.canvasHeight, TELEGRAM_STICKER_LONG_EDGE);
  assert.equal(portraitFit.canvasWidth, 288);
  assert.equal(Math.max(portraitFit.canvasWidth, portraitFit.canvasHeight), 512);

  const square = computeTelegramStickerLayout({ srcWidth: 800, srcHeight: 1200, mode: 'sticker-square', paddingPx: 20 });
  assert.equal(square.canvasWidth, 512);
  assert.equal(square.canvasHeight, 512);

  const emoji = computeTelegramStickerLayout({ srcWidth: 1024, srcHeight: 1024, mode: 'custom-emoji', paddingPx: 6 });
  assert.equal(emoji.canvasWidth, TELEGRAM_EMOJI_SIZE);
  assert.equal(emoji.canvasHeight, TELEGRAM_EMOJI_SIZE);
  assert.equal(emoji.drawWidth, 88);
});
