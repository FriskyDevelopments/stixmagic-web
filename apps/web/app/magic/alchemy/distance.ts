/** Chamfer distance to the nearest opaque pixel. Orthogonal steps cost 3. */
export function chamferDistance(alpha: Uint8Array, width: number, height: number): Uint16Array {
  const count = width * height;
  const dist = new Uint16Array(count);
  const far = 32767;
  for (let i = 0; i < count; i += 1) dist[i] = alpha[i] > 20 ? 0 : far;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = y * width + x;
      let next = dist[index];
      if (x > 0) next = Math.min(next, dist[index - 1] + 3);
      if (y > 0) next = Math.min(next, dist[index - width] + 3);
      if (x > 0 && y > 0) next = Math.min(next, dist[index - width - 1] + 4);
      if (x + 1 < width && y > 0) next = Math.min(next, dist[index - width + 1] + 4);
      dist[index] = next;
    }
  }

  for (let y = height - 1; y >= 0; y -= 1) {
    for (let x = width - 1; x >= 0; x -= 1) {
      const index = y * width + x;
      let next = dist[index];
      if (x + 1 < width) next = Math.min(next, dist[index + 1] + 3);
      if (y + 1 < height) next = Math.min(next, dist[index + width] + 3);
      if (x + 1 < width && y + 1 < height) next = Math.min(next, dist[index + width + 1] + 4);
      if (x > 0 && y + 1 < height) next = Math.min(next, dist[index + width - 1] + 4);
      dist[index] = next;
    }
  }

  return dist;
}
