import { opaqueCount } from './color';

/**
 * Removes a flat backdrop connected to the image edge and softens white fringes.
 * Photos that already have transparency are left intact aside from halo cleanup.
 * Returns the number of pixels that still read as the subject.
 */
export function removeBackground(pixels: Uint8ClampedArray, width: number, height: number): number {
  const count = width * height;
  let clear = 0;
  for (let i = 0; i < count; i += 1) {
    if (pixels[i * 4 + 3] < 16) clear += 1;
  }
  if (clear > count * 0.04) {
    defringe(pixels, width, height);
    return opaqueCount(pixels);
  }

  const samples: Array<[number, number, number]> = [];
  const step = Math.max(1, Math.floor(Math.max(width, height) / 72));
  const take = (x: number, y: number) => {
    const index = (y * width + x) * 4;
    samples.push([pixels[index], pixels[index + 1], pixels[index + 2]]);
  };
  for (let x = 0; x < width; x += step) {
    take(x, 0);
    take(Math.min(width - 1, x), height - 1);
  }
  for (let y = 0; y < height; y += step) {
    take(0, y);
    take(width - 1, Math.min(height - 1, y));
  }

  const median = (channel: 0 | 1 | 2) => {
    const values = samples.map((sample) => sample[channel]).sort((a, b) => a - b);
    return values[Math.floor(values.length / 2)] ?? 0;
  };
  const background: [number, number, number] = [median(0), median(1), median(2)];
  let deviation = 0;
  for (const sample of samples) {
    deviation +=
      Math.abs(sample[0] - background[0]) +
      Math.abs(sample[1] - background[1]) +
      Math.abs(sample[2] - background[2]);
  }
  const mad = deviation / Math.max(1, samples.length);
  const varied = mad > 42;
  const tolerance = varied ? 18 : Math.max(24, Math.min(84, 28 + mad));

  const matches = (pixel: number) => {
    const red = pixels[pixel * 4];
    const green = pixels[pixel * 4 + 1];
    const blue = pixels[pixel * 4 + 2];
    if (varied) {
      const lum = Math.max(red, green, blue);
      const sat = lum - Math.min(red, green, blue);
      return (lum > 246 || lum < 10) && sat < 18;
    }
    return Math.abs(red - background[0]) + Math.abs(green - background[1]) + Math.abs(blue - background[2]) <= tolerance;
  };

  const mask = new Uint8Array(count);
  const queueX = new Int32Array(count);
  const queueY = new Int32Array(count);
  let head = 0;
  let tail = 0;
  const seed = (x: number, y: number) => {
    const pixel = y * width + x;
    if (mask[pixel] || !matches(pixel)) return;
    mask[pixel] = 1;
    queueX[tail] = x;
    queueY[tail] = y;
    tail += 1;
  };
  for (let x = 0; x < width; x += 1) {
    seed(x, 0);
    seed(x, height - 1);
  }
  for (let y = 0; y < height; y += 1) {
    seed(0, y);
    seed(width - 1, y);
  }
  while (head < tail) {
    const x = queueX[head];
    const y = queueY[head];
    head += 1;
    const neighbors = [
      [x - 1, y],
      [x + 1, y],
      [x, y - 1],
      [x, y + 1]
    ];
    for (const [nx, ny] of neighbors) {
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      const pixel = ny * width + nx;
      if (mask[pixel] || !matches(pixel)) continue;
      mask[pixel] = 1;
      queueX[tail] = nx;
      queueY[tail] = ny;
      tail += 1;
    }
  }

  for (let pixel = 0; pixel < count; pixel += 1) {
    const index = pixel * 4;
    if (mask[pixel]) {
      pixels[index + 3] = 0;
      continue;
    }
    pixels[index + 3] = 255;
    if (varied) continue;
    let touches = false;
    const x = pixel % width;
    const y = Math.floor(pixel / width);
    const neighbors = [
      [x - 1, y],
      [x + 1, y],
      [x, y - 1],
      [x, y + 1]
    ];
    for (const [nx, ny] of neighbors) {
      if (nx < 0 || ny < 0 || nx >= width || ny >= height || mask[ny * width + nx]) {
        touches = true;
        break;
      }
    }
    if (!touches) continue;
    const distance =
      Math.abs(pixels[index] - background[0]) +
      Math.abs(pixels[index + 1] - background[1]) +
      Math.abs(pixels[index + 2] - background[2]);
    const band = tolerance * 0.55;
    if (distance < tolerance + band) {
      const fade = (distance - tolerance * 0.7) / band;
      pixels[index + 3] = Math.max(0, Math.min(255, Math.round(fade * 255)));
    }
  }

  defringe(pixels, width, height);
  return opaqueCount(pixels);
}

function defringe(pixels: Uint8ClampedArray, width: number, height: number) {
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4;
      const alpha = pixels[index + 3];
      if (alpha < 8 || alpha > 244) continue;
      const red = pixels[index];
      const green = pixels[index + 1];
      const blue = pixels[index + 2];
      const lum = Math.max(red, green, blue);
      const sat = lum - Math.min(red, green, blue);
      if (lum > 226 && sat < 28) pixels[index + 3] = 0;
    }
  }
}
