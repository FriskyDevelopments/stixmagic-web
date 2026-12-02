export type Bounds = { x: number; y: number; w: number; h: number };

export type Padding = { top: number; right: number; bottom: number; left: number };

export function subjectBounds(pixels: Uint8ClampedArray, width: number, height: number, threshold = 16): Bounds | null {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (pixels[(y * width + x) * 4 + 3] <= threshold) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < minX || maxY < minY) return null;
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

/** Scales the opaque subject into a square canvas, centered inside the padding. */
export function fitSubject(
  source: Uint8ClampedArray,
  width: number,
  height: number,
  size: number,
  padding: Padding
): Uint8ClampedArray {
  const fitted = new Uint8ClampedArray(size * size * 4);
  const bounds = subjectBounds(source, width, height);
  if (!bounds) return fitted;
  const availW = Math.max(1, size - padding.left - padding.right);
  const availH = Math.max(1, size - padding.top - padding.bottom);
  const scale = Math.min(availW / bounds.w, availH / bounds.h);
  const destW = bounds.w * scale;
  const destH = bounds.h * scale;
  const originX = padding.left + (availW - destW) / 2;
  const originY = padding.top + (availH - destH) / 2;
  const xStart = Math.max(0, Math.floor(originX));
  const yStart = Math.max(0, Math.floor(originY));
  const xEnd = Math.min(size, Math.ceil(originX + destW));
  const yEnd = Math.min(size, Math.ceil(originY + destH));

  for (let y = yStart; y < yEnd; y += 1) {
    for (let x = xStart; x < xEnd; x += 1) {
      const sx = bounds.x + (x + 0.5 - originX) / scale;
      const sy = bounds.y + (y + 0.5 - originY) / scale;
      const color = sample(source, width, height, sx, sy);
      const index = (y * size + x) * 4;
      fitted[index] = color[0];
      fitted[index + 1] = color[1];
      fitted[index + 2] = color[2];
      fitted[index + 3] = color[3];
    }
  }
  return fitted;
}

function sample(source: Uint8ClampedArray, width: number, height: number, x: number, y: number): [number, number, number, number] {
  if (x < 0 || y < 0 || x >= width || y >= height) return [0, 0, 0, 0];
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = Math.min(width - 1, x0 + 1);
  const y1 = Math.min(height - 1, y0 + 1);
  const tx = x - x0;
  const ty = y - y0;
  const p00 = premul(source, width, x0, y0);
  const p10 = premul(source, width, x1, y0);
  const p01 = premul(source, width, x0, y1);
  const p11 = premul(source, width, x1, y1);
  const mixed = [0, 0, 0, 0];
  for (let channel = 0; channel < 4; channel += 1) {
    const top = p00[channel] + (p10[channel] - p00[channel]) * tx;
    const bottom = p01[channel] + (p11[channel] - p01[channel]) * tx;
    mixed[channel] = top + (bottom - top) * ty;
  }
  const alpha = mixed[3];
  if (alpha < 1) return [0, 0, 0, 0];
  return [
    Math.round(mixed[0] / (alpha / 255)),
    Math.round(mixed[1] / (alpha / 255)),
    Math.round(mixed[2] / (alpha / 255)),
    Math.round(alpha)
  ];
}

function premul(source: Uint8ClampedArray, width: number, x: number, y: number): [number, number, number, number] {
  const index = (y * width + x) * 4;
  const alpha = source[index + 3];
  const factor = alpha / 255;
  return [source[index] * factor, source[index + 1] * factor, source[index + 2] * factor, alpha];
}
