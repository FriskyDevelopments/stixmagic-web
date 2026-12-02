import assert from 'node:assert/strict';
import { test } from 'node:test';
import { removeBackground } from './matte';
import type { Raster } from './types';

function solid(width: number, height: number, rgba: [number, number, number, number]): Raster {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = rgba[0];
    data[i + 1] = rgba[1];
    data[i + 2] = rgba[2];
    data[i + 3] = rgba[3];
  }
  return { width, height, data };
}

test('removes a flat backdrop and keeps the subject', () => {
  const raster = solid(48, 48, [250, 250, 250, 255]);
  for (let y = 16; y < 32; y += 1) {
    for (let x = 16; x < 32; x += 1) {
      const index = (y * 48 + x) * 4;
      raster.data[index] = 210;
      raster.data[index + 1] = 24;
      raster.data[index + 2] = 72;
    }
  }
  const cut = removeBackground(raster);
  let opaqueSubject = 0;
  let clear = 0;
  for (let i = 0; i < cut.data.length; i += 4) {
    if (cut.data[i + 3] === 0) clear += 1;
    if (cut.data[i] > 180 && cut.data[i + 2] < 120 && cut.data[i + 3] > 200) opaqueSubject += 1;
  }
  assert.ok(clear > 0);
  assert.ok(opaqueSubject > 40);
});

test('keeps an image that already has a transparent matte', () => {
  const raster = solid(40, 40, [255, 255, 255, 0]);
  for (let y = 12; y < 28; y += 1) {
    for (let x = 12; x < 28; x += 1) {
      const index = (y * 40 + x) * 4;
      raster.data[index] = 40;
      raster.data[index + 1] = 200;
      raster.data[index + 2] = 255;
      raster.data[index + 3] = 255;
    }
  }
  const cut = removeBackground(raster);
  let cyan = 0;
  for (let i = 0; i < cut.data.length; i += 4) {
    if (cut.data[i + 2] > 200 && cut.data[i + 3] > 200) cyan += 1;
  }
  assert.equal(cyan, 16 * 16);
});
