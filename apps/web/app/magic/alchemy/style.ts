import { brandGradient, clamp, hexToRgb } from './color';
import { chamferDistance } from './distance';

export const STYLES = [
  { id: 'die-cut', name: 'Die-Cut Vinyl' },
  { id: 'neon', name: 'Neon Outline' },
  { id: 'holo', name: 'Holo Foil' },
  { id: 'glitch', name: 'Cyber Glitch' },
  { id: 'matte', name: 'Matte Emote' },
  { id: 'pixel', name: 'Pixel Crisp' }
] as const;

export type StyleId = (typeof STYLES)[number]['id'];

export type StyleParams = {
  outline: number;
  glow: number;
  tint: string;
  tintAmount: number;
};

export const STYLE_DEFAULTS: Record<StyleId, Pick<StyleParams, 'outline' | 'glow' | 'tintAmount'>> = {
  'die-cut': { outline: 8, glow: 22, tintAmount: 0 },
  neon: { outline: 5, glow: 78, tintAmount: 0 },
  holo: { outline: 2, glow: 26, tintAmount: 16 },
  glitch: { outline: 4, glow: 18, tintAmount: 0 },
  matte: { outline: 11, glow: 0, tintAmount: 0 },
  pixel: { outline: 8, glow: 0, tintAmount: 0 }
};

const GLITCH_SHIFTS = [0, 8, -6, 0, 0, 12, -10, 0, 5, 0, -14, 0, 0, 9, -4];

export function applyStyle(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  style: StyleId,
  params: StyleParams
): void {
  const outline = clamp(Math.round(params.outline), 0, 20);
  const glow = clamp(params.glow, 0, 100);
  if (style === 'pixel') pixelate(pixels, width, height, outline);
  if (style === 'glitch') glitch(pixels, width, height, outline);

  const alpha = new Uint8Array(width * height);
  for (let i = 0; i < alpha.length; i += 1) alpha[i] = pixels[i * 4 + 3];
  const dist = chamferDistance(alpha, width, height);
  const source = new Uint8ClampedArray(pixels);

  if (style === 'die-cut') paintDieCut(source, pixels, width, height, dist, outline, glow, params.tint);
  else if (style === 'neon') paintNeon(source, pixels, width, height, dist, outline, glow);
  else if (style === 'holo') paintHolo(source, pixels, width, height, dist, outline);
  else if (style === 'matte') paintMatte(source, pixels, width, height, dist, outline);

  if (style !== 'die-cut' && style !== 'neon') addGlow(pixels, width, height, dist, glow, params.tint);
  applyTint(pixels, params.tint, params.tintAmount);
}

function paintDieCut(
  source: Uint8ClampedArray,
  dest: Uint8ClampedArray,
  width: number,
  height: number,
  dist: Uint16Array,
  outline: number,
  glow: number,
  tint: string
) {
  const stroke = outline * 3;
  const glowLimit = stroke + Math.round((glow / 100) * 14) * 3;
  const [tr, tg, tb] = hexToRgb(tint);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const pixel = y * width + x;
      const index = pixel * 4;
      const alpha = source[index + 3];
      if (alpha > 20) {
        const shade = y < height * 0.42 ? 18 : 0;
        dest[index] = Math.min(255, source[index] + shade);
        dest[index + 1] = Math.min(255, source[index + 1] + shade);
        dest[index + 2] = Math.min(255, source[index + 2] + shade);
        dest[index + 3] = 255;
      } else if (stroke > 0 && dist[pixel] <= stroke) {
        dest[index] = 245;
        dest[index + 1] = 247;
        dest[index + 2] = 255;
        dest[index + 3] = 255;
      } else if (glow > 0 && dist[pixel] <= glowLimit && glowLimit > stroke) {
        const fall = 1 - (dist[pixel] - stroke) / (glowLimit - stroke);
        dest[index] = tr;
        dest[index + 1] = tg;
        dest[index + 2] = tb;
        dest[index + 3] = Math.round(Math.max(0, fall) * 150 * (glow / 100));
      } else {
        dest[index + 3] = 0;
      }
    }
  }
}

function paintNeon(
  source: Uint8ClampedArray,
  dest: Uint8ClampedArray,
  width: number,
  height: number,
  dist: Uint16Array,
  outline: number,
  glow: number
) {
  const stroke = Math.max(outline, 0) * 3;
  const glowLimit = stroke + Math.round((glow / 100) * 18) * 3;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const pixel = y * width + x;
      const index = pixel * 4;
      const alpha = source[index + 3];
      const tone = (x / width + (1 - y / height)) / 2;
      const [cr, cg, cb] = brandGradient(tone);
      if (alpha > 20) {
        dest[index] = Math.round(source[index] * 0.86);
        dest[index + 1] = Math.round(source[index + 1] * 0.86);
        dest[index + 2] = Math.round(source[index + 2] * 0.9);
        dest[index + 3] = 255;
      } else if (stroke > 0 && dist[pixel] <= stroke) {
        dest[index] = cr;
        dest[index + 1] = cg;
        dest[index + 2] = cb;
        dest[index + 3] = 255;
      } else if (glow > 0 && dist[pixel] <= glowLimit && glowLimit > stroke) {
        const fall = 1 - (dist[pixel] - stroke) / (glowLimit - stroke);
        dest[index] = cr;
        dest[index + 1] = cg;
        dest[index + 2] = cb;
        dest[index + 3] = Math.round(Math.max(0, fall) * 210 * (glow / 100));
      } else {
        dest[index + 3] = 0;
      }
    }
  }
}

function paintHolo(
  source: Uint8ClampedArray,
  dest: Uint8ClampedArray,
  width: number,
  height: number,
  dist: Uint16Array,
  outline: number
) {
  const stroke = outline * 3;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const pixel = y * width + x;
      const index = pixel * 4;
      const alpha = source[index + 3];
      if (alpha > 20) {
        const tone = (x * 0.72 + y * 0.28) / width;
        const [fr, fg, fb] = brandGradient(tone % 1);
        const band = Math.abs(((x - y) % 40 + 40) % 40 - 10) < 5;
        const foil = band ? 0.78 : 0.58;
        dest[index] = Math.round(source[index] * (1 - foil) + fr * foil + (band ? 40 : 0));
        dest[index + 1] = Math.round(source[index + 1] * (1 - foil) + fg * foil + (band ? 40 : 0));
        dest[index + 2] = Math.round(source[index + 2] * (1 - foil) + fb * foil + (band ? 30 : 0));
        dest[index] = Math.min(255, dest[index]);
        dest[index + 1] = Math.min(255, dest[index + 1]);
        dest[index + 2] = Math.min(255, dest[index + 2]);
        dest[index + 3] = 255;
      } else if (stroke > 0 && dist[pixel] <= stroke) {
        dest[index] = 245;
        dest[index + 1] = 247;
        dest[index + 2] = 255;
        dest[index + 3] = 230;
      } else {
        dest[index + 3] = 0;
      }
    }
  }
}

function paintMatte(
  source: Uint8ClampedArray,
  dest: Uint8ClampedArray,
  width: number,
  height: number,
  dist: Uint16Array,
  outline: number
) {
  const outer = outline * 3;
  const inner = Math.min(outer, 9);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const pixel = y * width + x;
      const index = pixel * 4;
      const alpha = source[index + 3];
      if (alpha > 24) {
        dest[index] = quantize(source[index], 48);
        dest[index + 1] = quantize(source[index + 1], 48);
        dest[index + 2] = quantize(source[index + 2], 48);
        dest[index + 3] = 255;
      } else if (inner > 0 && dist[pixel] <= inner) {
        dest[index] = 245;
        dest[index + 1] = 247;
        dest[index + 2] = 255;
        dest[index + 3] = 255;
      } else if (outer > 0 && dist[pixel] <= outer) {
        dest[index] = 12;
        dest[index + 1] = 14;
        dest[index + 2] = 24;
        dest[index + 3] = 255;
      } else {
        dest[index + 3] = 0;
      }
    }
  }
}

function pixelate(pixels: Uint8ClampedArray, width: number, height: number, outline: number) {
  const cell = clamp(4 + Math.round(outline * 0.75), 4, 36);
  const source = new Uint8ClampedArray(pixels);
  for (let y = 0; y < height; y += cell) {
    for (let x = 0; x < width; x += cell) {
      let red = 0;
      let green = 0;
      let blue = 0;
      let alpha = 0;
      let seen = 0;
      const yMax = Math.min(height, y + cell);
      const xMax = Math.min(width, x + cell);
      for (let yy = y; yy < yMax; yy += 1) {
        for (let xx = x; xx < xMax; xx += 1) {
          const index = (yy * width + xx) * 4;
          const a = source[index + 3] / 255;
          red += source[index] * a;
          green += source[index + 1] * a;
          blue += source[index + 2] * a;
          alpha += source[index + 3];
          seen += 1;
        }
      }
      const avgA = seen ? alpha / seen : 0;
      const solid = avgA > 36;
      const factor = avgA > 0 ? 255 / (alpha / Math.max(1, seen)) : 0;
      const pr = solid ? Math.min(255, Math.round((red / seen) * factor)) : 0;
      const pg = solid ? Math.min(255, Math.round((green / seen) * factor)) : 0;
      const pb = solid ? Math.min(255, Math.round((blue / seen) * factor)) : 0;
      for (let yy = y; yy < yMax; yy += 1) {
        for (let xx = x; xx < xMax; xx += 1) {
          const index = (yy * width + xx) * 4;
          pixels[index] = quantize(pr, 32);
          pixels[index + 1] = quantize(pg, 32);
          pixels[index + 2] = quantize(pb, 32);
          pixels[index + 3] = solid ? 255 : 0;
        }
      }
    }
  }
}

function glitch(pixels: Uint8ClampedArray, width: number, height: number, outline: number) {
  const source = new Uint8ClampedArray(pixels);
  const split = 2 + Math.round(outline / 3);
  for (let y = 0; y < height; y += 1) {
    const shift = GLITCH_SHIFTS[Math.floor(y / 10) % GLITCH_SHIFTS.length];
    for (let x = 0; x < width; x += 1) {
      const red = at(source, width, height, x + shift + split, y);
      const green = at(source, width, height, x + shift, y);
      const blue = at(source, width, height, x + shift - split, y);
      const index = (y * width + x) * 4;
      const alpha = Math.max(red[3], green[3], blue[3]);
      const scan = y % 4 === 0 ? 0.72 : 1;
      pixels[index] = Math.round(red[0] * scan);
      pixels[index + 1] = Math.round(green[1] * scan);
      pixels[index + 2] = Math.round(blue[2] * scan);
      pixels[index + 3] = alpha;
    }
  }
}

function addGlow(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  dist: Uint16Array,
  glow: number,
  tint: string
) {
  if (glow <= 0) return;
  const radius = Math.max(1, Math.round((glow / 100) * 14));
  const limit = radius * 3;
  const [tr, tg, tb] = hexToRgb(tint || '#9d7dff');
  for (let i = 0; i < width * height; i += 1) {
    const d = dist[i];
    if (d === 0 || d > limit) continue;
    const index = i * 4;
    if (pixels[index + 3] > 210) continue;
    const fall = 1 - d / limit;
    const alpha = Math.round(fall * (glow / 100) * 160);
    if (alpha <= pixels[index + 3]) continue;
    pixels[index] = tr;
    pixels[index + 1] = tg;
    pixels[index + 2] = tb;
    pixels[index + 3] = alpha;
  }
}

function applyTint(pixels: Uint8ClampedArray, tint: string, amount: number) {
  const strength = clamp(amount, 0, 100) / 100;
  if (strength <= 0) return;
  const [tr, tg, tb] = hexToRgb(tint);
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 16) continue;
    pixels[i] = Math.round(pixels[i] * (1 - strength) + tr * strength);
    pixels[i + 1] = Math.round(pixels[i + 1] * (1 - strength) + tg * strength);
    pixels[i + 2] = Math.round(pixels[i + 2] * (1 - strength) + tb * strength);
  }
}

function quantize(value: number, step: number): number {
  if (value <= 0) return 0;
  return Math.max(0, Math.min(255, Math.round(value / step) * step));
}

function at(source: Uint8ClampedArray, width: number, height: number, x: number, y: number): [number, number, number, number] {
  if (x < 0 || y < 0 || x >= width || y >= height) return [0, 0, 0, 0];
  const index = (y * width + x) * 4;
  return [source[index], source[index + 1], source[index + 2], source[index + 3]];
}
