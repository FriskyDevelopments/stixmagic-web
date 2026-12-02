export type Legibility = {
  readable: boolean;
  coverage: number;
};

/** A real ink check for the 28 px emote, not a guess from the full-size file. */
export function assessLegibility(pixels: Uint8ClampedArray, width: number, height: number): Legibility {
  let opaque = 0;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (pixels[(y * width + x) * 4 + 3] <= 40) continue;
      opaque += 1;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  const coverage = opaque / Math.max(1, width * height);
  const span = maxX < 0 ? 0 : Math.min(maxX - minX + 1, maxY - minY + 1) / Math.min(width, height);
  return { readable: coverage >= 0.08 && span >= 0.45, coverage };
}
