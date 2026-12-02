export type StyleId = 'die-cut' | 'neon' | 'holo' | 'glitch' | 'matte' | 'pixel';

export type TintId = 'none' | 'violet' | 'cyan' | 'pink' | 'white';

export type MotionId = 'float' | 'pulse' | 'sparkle' | 'pop';

export type SampleId = 'lyra' | 'signal' | 'nova';

export type RenderSettings = {
  style: StyleId;
  outline: number;
  glow: number;
  tint: TintId;
  caption: string;
  stamp: boolean;
  motion: MotionId;
};

export type Raster = {
  width: number;
  height: number;
  data: Uint8ClampedArray;
};

export const TINTS: Record<Exclude<TintId, 'none'>, string> = {
  violet: '#9d7dff',
  cyan: '#7cf2ff',
  pink: '#ff7fdc',
  white: '#f5f7ff',
};

export const STYLE_PRESETS: Record<StyleId, { outline: number; glow: number }> = {
  'die-cut': { outline: 14, glow: 8 },
  neon: { outline: 5, glow: 28 },
  holo: { outline: 7, glow: 14 },
  glitch: { outline: 3, glow: 12 },
  matte: { outline: 18, glow: 0 },
  pixel: { outline: 8, glow: 0 },
};

export const DEFAULT_SETTINGS: RenderSettings = {
  style: 'die-cut',
  outline: STYLE_PRESETS['die-cut'].outline,
  glow: STYLE_PRESETS['die-cut'].glow,
  tint: 'none',
  caption: '',
  stamp: true,
  motion: 'float',
};

export const EXPORT_TARGETS: {
  id: string;
  file: string;
  size: number;
  mime: 'image/png' | 'image/webp';
  stamp: boolean;
}[] = [
  { id: 'sticker-png', file: 'sticker/stix-sticker-512.png', size: 512, mime: 'image/png', stamp: true },
  { id: 'sticker-webp', file: 'sticker/stix-sticker-512.webp', size: 512, mime: 'image/webp', stamp: true },
  { id: 'telegram-webp', file: 'telegram/telegram-sticker-512.webp', size: 512, mime: 'image/webp', stamp: true },
  { id: 'telegram-emoji', file: 'telegram/telegram-emoji-100.png', size: 100, mime: 'image/png', stamp: false },
  { id: 'twitch-112', file: 'twitch/emote-112.png', size: 112, mime: 'image/png', stamp: false },
  { id: 'twitch-56', file: 'twitch/emote-56.png', size: 56, mime: 'image/png', stamp: false },
  { id: 'twitch-28', file: 'twitch/emote-28.png', size: 28, mime: 'image/png', stamp: false },
  { id: 'kick-112', file: 'kick/emote-112.png', size: 112, mime: 'image/png', stamp: false },
  { id: 'kick-56', file: 'kick/emote-56.png', size: 56, mime: 'image/png', stamp: false },
  { id: 'kick-28', file: 'kick/emote-28.png', size: 28, mime: 'image/png', stamp: false },
  { id: 'discord-emoji', file: 'discord/emoji-128.png', size: 128, mime: 'image/png', stamp: false },
  { id: 'discord-sticker', file: 'discord/sticker-320.png', size: 320, mime: 'image/png', stamp: true },
  { id: 'whatsapp', file: 'whatsapp/sticker-512.webp', size: 512, mime: 'image/webp', stamp: true },
  { id: 'imessage', file: 'imessage/sticker-618.png', size: 618, mime: 'image/png', stamp: true },
  { id: 'imessage-small', file: 'imessage/sticker-300.png', size: 300, mime: 'image/png', stamp: true },
];
