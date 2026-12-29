export declare const TARGET_9_16_WIDTH = 1080;
export declare const TARGET_9_16_HEIGHT = 1920;
export declare const TARGET_9_16_ASPECT = 0.5625;
export declare const TARGET_AVATAR_SIZE = 1080;
export declare const TELEGRAM_STICKER_LONG_EDGE = 512;
export declare const TELEGRAM_EMOJI_SIZE = 100;
export declare const TELEGRAM_STICKER_MAX_BYTES = 524288;

export interface SafeZoneSpec {
  readonly topPx: number;
  readonly bottomPx: number;
  readonly leftPx: number;
  readonly rightPx: number;
  readonly clearRect: Readonly<{ x: number; y: number; width: number; height: number }>;
}

export declare const SAFE_ZONES_1080X1920: Readonly<{
  tiktok: SafeZoneSpec;
  reels: SafeZoneSpec;
  shorts: SafeZoneSpec;
  telegramStories: SafeZoneSpec;
}>;

export interface AnalyzeSelfieInput {
  width: number;
  height: number;
  sampleWidth: number;
  sampleHeight: number;
  rgba: Uint8ClampedArray | Uint8Array;
}

export declare function analyzeSelfiePixels(input: AnalyzeSelfieInput): {
  totalScore: number;
  verdict: 'excellent' | 'good' | 'retake';
  breakdown: Record<string, unknown>;
};

export declare function compute9x16CropRect(params: {
  srcWidth: number;
  srcHeight: number;
  zoom?: number;
  panX?: number;
  panY?: number;
}): {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  clampedPanX: number;
  clampedPanY: number;
};

export declare function computeSquareAvatarCrop(params: {
  srcWidth: number;
  srcHeight: number;
  zoom?: number;
  panX?: number;
  panY?: number;
}): {
  sx: number;
  sy: number;
  size: number;
  clampedPanX: number;
  clampedPanY: number;
};

export type TelegramStickerMode = 'sticker-fit' | 'sticker-square' | 'custom-emoji';

export declare function computeTelegramStickerLayout(params: {
  srcWidth: number;
  srcHeight: number;
  mode?: TelegramStickerMode;
  paddingPx?: number;
}): {
  canvasWidth: number;
  canvasHeight: number;
  drawX: number;
  drawY: number;
  drawWidth: number;
  drawHeight: number;
};
