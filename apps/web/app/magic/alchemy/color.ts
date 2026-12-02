export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function hexToRgb(hex: string): [number, number, number] {
  const raw = hex.trim().replace('#', '');
  const full = raw.length === 3 ? raw.split('').map((channel) => channel + channel).join('') : raw;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return [157, 125, 255];
  const value = Number.parseInt(full, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** Cool → warm, along the wand: cyan, violet, pink. */
export function brandGradient(t: number): [number, number, number] {
  const amount = clamp(t, 0, 1);
  const cyan: [number, number, number] = [124, 242, 255];
  const violet: [number, number, number] = [157, 125, 255];
  const pink: [number, number, number] = [255, 127, 220];
  if (amount < 0.5) return mix(cyan, violet, amount / 0.5);
  return mix(violet, pink, (amount - 0.5) / 0.5);
}

export function mix(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t)
  ];
}

export function opaqueCount(pixels: Uint8ClampedArray, threshold = 20): number {
  let count = 0;
  for (let i = 3; i < pixels.length; i += 4) {
    if (pixels[i] > threshold) count += 1;
  }
  return count;
}
