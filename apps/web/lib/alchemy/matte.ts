import type { Raster } from './types';

type RGB = { r: number; g: number; b: number };

function clampByte(value: number): number {
  if (value < 0) return 0;
  if (value > 255) return 255;
  return Math.round(value);
}

function color2(data: Uint8ClampedArray, index: number, bg: RGB): number {
  const dr = data[index] - bg.r;
  const dg = data[index + 1] - bg.g;
  const db = data[index + 2] - bg.b;
  return dr * dr + dg * dg + db * db;
}

function median(values: number[]): number {
  const sorted = values.slice().sort((a, b) => a - b);
  return sorted[sorted.length >> 1] ?? 0;
}

function backgroundModel(data: Uint8ClampedArray, width: number, height: number): { bg: RGB; limit2: number } {
  const rs: number[] = [];
  const gs: number[] = [];
  const bs: number[] = [];
  const step = Math.max(1, Math.floor(Math.min(width, height) / 48));
  const push = (x: number, y: number) => {
    const index = (y * width + x) * 4;
    rs.push(data[index]);
    gs.push(data[index + 1]);
    bs.push(data[index + 2]);
  };
  for (let x = 0; x < width; x += step) {
    push(x, 0);
    push(x, height - 1);
  }
  for (let y = 0; y < height; y += step) {
    push(0, y);
    push(width - 1, y);
  }
  const bg = { r: median(rs), g: median(gs), b: median(bs) };
  let sum = 0;
  for (let i = 0; i < rs.length; i += 1) {
    const dr = rs[i] - bg.r;
    const dg = gs[i] - bg.g;
    const db = bs[i] - bg.b;
    sum += dr * dr + dg * dg + db * db;
  }
  const std = Math.sqrt(sum / Math.max(1, rs.length));
  const threshold = Math.max(38, std * 2.4 + 20);
  return { bg, limit2: threshold * threshold };
}

function zeroClear(source: Uint8ClampedArray, width: number, height: number): Raster {
  const data = new Uint8ClampedArray(source);
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 16) {
      data[i] = 0;
      data[i + 1] = 0;
      data[i + 2] = 0;
      data[i + 3] = 0;
    }
  }
  return { width, height, data };
}

function defringe(data: Uint8ClampedArray, bg: RGB): void {
  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3];
    if (alpha === 0 || alpha === 255) continue;
    const coverage = alpha / 255;
    data[i] = clampByte((data[i] - bg.r * (1 - coverage)) / coverage);
    data[i + 1] = clampByte((data[i + 1] - bg.g * (1 - coverage)) / coverage);
    data[i + 2] = clampByte((data[i + 2] - bg.b * (1 - coverage)) / coverage);
  }
}

function softenEdge(data: Uint8ClampedArray, width: number, height: number): void {
  const alpha = new Uint8ClampedArray(width * height);
  for (let pixel = 0; pixel < alpha.length; pixel += 1) alpha[pixel] = data[pixel * 4 + 3];
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const pixel = y * width + x;
      if (alpha[pixel] < 250) continue;
      const touchesClear =
        alpha[pixel - 1] === 0 ||
        alpha[pixel + 1] === 0 ||
        alpha[pixel - width] === 0 ||
        alpha[pixel + width] === 0;
      if (touchesClear) data[pixel * 4 + 3] = 196;
    }
  }
}

export function trim(raster: Raster, padRatio = 0.06): Raster {
  const { width, height, data } = raster;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] > 12) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return raster;
  const pad = Math.max(8, Math.round(Math.max(width, height) * padRatio));
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(width - 1, maxX + pad);
  maxY = Math.min(height - 1, maxY + pad);
  const cropWidth = maxX - minX + 1;
  const cropHeight = maxY - minY + 1;
  const out = new Uint8ClampedArray(cropWidth * cropHeight * 4);
  for (let y = 0; y < cropHeight; y += 1) {
    const start = ((y + minY) * width + minX) * 4;
    out.set(data.subarray(start, start + cropWidth * 4), y * cropWidth * 4);
  }
  return { width: cropWidth, height: cropHeight, data: out };
}

/** Removes a flat backdrop connected to the edges and trims to the subject. */
export function removeBackground(input: Raster): Raster {
  const { width, height } = input;
  const pixels = width * height;
  if (width < 2 || height < 2 || input.data.length < pixels * 4) return input;

  let clear = 0;
  for (let i = 3; i < input.data.length; i += 4) {
    if (input.data[i] < 16) clear += 1;
  }
  if (clear / pixels > 0.05) return trim(zeroClear(input.data, width, height));

  const data = new Uint8ClampedArray(input.data);
  const { bg, limit2 } = backgroundModel(data, width, height);
  const visited = new Uint8Array(pixels);
  const qx = new Int32Array(pixels);
  const qy = new Int32Array(pixels);
  let tail = 0;

  const consider = (x: number, y: number) => {
    const pixel = y * width + x;
    if (visited[pixel]) return;
    const index = pixel * 4;
    if (data[index + 3] < 16 || color2(data, index, bg) <= limit2) {
      visited[pixel] = 1;
      qx[tail] = x;
      qy[tail] = y;
      tail += 1;
    }
  };

  for (let x = 0; x < width; x += 1) {
    consider(x, 0);
    consider(x, height - 1);
  }
  for (let y = 0; y < height; y += 1) {
    consider(0, y);
    consider(width - 1, y);
  }

  for (let head = 0; head < tail; head += 1) {
    const x = qx[head];
    const y = qy[head];
    const index = (y * width + x) * 4;
    data[index] = 0;
    data[index + 1] = 0;
    data[index + 2] = 0;
    data[index + 3] = 0;
    if (x > 0) consider(x - 1, y);
    if (x + 1 < width) consider(x + 1, y);
    if (y > 0) consider(x, y - 1);
    if (y + 1 < height) consider(x, y + 1);
  }

  let opaque = 0;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] > 20) opaque += 1;
  }
  if (opaque < pixels * 0.005) return trim(zeroClear(input.data, width, height));

  softenEdge(data, width, height);
  defringe(data, bg);
  return trim({ width, height, data });
}
