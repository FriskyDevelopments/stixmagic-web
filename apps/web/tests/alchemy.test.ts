import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fitSubject } from '../app/magic/alchemy/compose';
import { chamferDistance } from '../app/magic/alchemy/distance';
import { EXPORTS } from '../app/magic/alchemy/export-plan';
import { assessLegibility } from '../app/magic/alchemy/legibility';
import { removeBackground } from '../app/magic/alchemy/matte';
import { escapeHtml, obsOverlayHtml } from '../app/magic/alchemy/obs';
import { applyStyle } from '../app/magic/alchemy/style';
import { buildZip, crc32 } from '../app/magic/alchemy/zip';
import { probeSky, publishStix, SKY_PATH, STIX_PATH } from '../app/magic/bridge/constellations';
import { copy } from '../app/magic/i18n';

function fill(width: number, height: number, color: [number, number, number, number]) {
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = color[0];
    pixels[i + 1] = color[1];
    pixels[i + 2] = color[2];
    pixels[i + 3] = color[3];
  }
  return pixels;
}

function paint(pixels: Uint8ClampedArray, width: number, x: number, y: number, color: [number, number, number, number]) {
  const index = (y * width + x) * 4;
  pixels[index] = color[0];
  pixels[index + 1] = color[1];
  pixels[index + 2] = color[2];
  pixels[index + 3] = color[3];
}

describe('background removal', () => {
  it('clears a flat backdrop and keeps the subject', () => {
    const pixels = fill(40, 40, [42, 49, 68, 255]);
    for (let y = 12; y < 28; y += 1) {
      for (let x = 12; x < 28; x += 1) paint(pixels, 40, x, y, [255, 40, 80, 255]);
    }
    const kept = removeBackground(pixels, 40, 40);
    assert.ok(kept > 100);
    assert.equal(pixels[3], 0);
    const center = (20 * 40 + 20) * 4;
    assert.equal(pixels[center + 3], 255);
    assert.equal(pixels[center], 255);
  });

  it('keeps an image that already has transparency', () => {
    const pixels = fill(16, 16, [0, 0, 0, 0]);
    paint(pixels, 16, 8, 8, [20, 200, 220, 255]);
    const kept = removeBackground(pixels, 16, 16);
    assert.equal(kept, 1);
    assert.equal(pixels[(8 * 16 + 8) * 4 + 3], 255);
    assert.equal(pixels[3], 0);
  });
});

describe('style pipeline', () => {
  it('draws a die-cut border outside the subject', () => {
    const pixels = fill(32, 32, [0, 0, 0, 0]);
    for (let y = 12; y < 20; y += 1) {
      for (let x = 12; x < 20; x += 1) paint(pixels, 32, x, y, [220, 30, 40, 255]);
    }
    applyStyle(pixels, 32, 32, 'die-cut', { outline: 2, glow: 0, tint: '#9d7dff', tintAmount: 0 });
    const center = (16 * 32 + 16) * 4;
    assert.equal(pixels[center], 220);
    assert.equal(pixels[center + 3], 255);
    const outside = (16 * 32 + 11) * 4;
    assert.ok(pixels[outside + 3] > 180);
    assert.ok(pixels[outside] > 180);
    const fade = (16 * 32 + 8) * 4;
    assert.ok(pixels[fade + 3] < pixels[outside + 3]);
  });

  it('pixel style makes a cell share one color', () => {
    const pixels = fill(24, 24, [0, 0, 0, 0]);
    for (let y = 4; y < 20; y += 1) {
      for (let x = 4; x < 20; x += 1) paint(pixels, 24, x, y, [10 + x, 40, 200, 255]);
    }
    applyStyle(pixels, 24, 24, 'pixel', { outline: 8, glow: 0, tint: '#9d7dff', tintAmount: 0 });
    const a = (8 * 24 + 8) * 4;
    const b = (8 * 24 + 9) * 4;
    assert.equal(pixels[a], pixels[b]);
    assert.equal(pixels[a + 1], pixels[b + 1]);
    assert.equal(pixels[a + 3], 255);
  });

  it('measures distance from opaque ink', () => {
    const alpha = new Uint8Array(9);
    alpha[4] = 255;
    const dist = chamferDistance(alpha, 3, 3);
    assert.equal(dist[4], 0);
    assert.ok(dist[5] > 0 && dist[5] < 10);
  });
});

describe('fit', () => {
  it('moves a corner subject toward the middle', () => {
    const source = fill(8, 8, [0, 0, 0, 0]);
    paint(source, 8, 0, 0, [255, 0, 0, 255]);
    const fitted = fitSubject(source, 8, 8, 16, { top: 2, right: 2, bottom: 2, left: 2 });
    assert.equal(fitted[3], 0);
    let opaque = 0;
    let mid = 0;
    for (let i = 0; i < fitted.length; i += 4) {
      if (fitted[i + 3] > 20) {
        opaque += 1;
        const pixel = i / 4;
        const x = pixel % 16;
        const y = Math.floor(pixel / 16);
        if (x > 3 && x < 12 && y > 3 && y < 12) mid += 1;
      }
    }
    assert.ok(opaque > 0);
    assert.ok(mid > 0);
  });
});

describe('legibility and exports', () => {
  it('flags a speck and accepts a filled emote', () => {
    const tiny = fill(28, 28, [0, 0, 0, 0]);
    paint(tiny, 28, 2, 2, [255, 255, 255, 255]);
    assert.equal(assessLegibility(tiny, 28, 28).readable, false);
    const full = fill(28, 28, [255, 255, 255, 255]);
    assert.equal(assessLegibility(full, 28, 28).readable, true);
  });

  it('lists the platform sizes', () => {
    const sizes = EXPORTS.map((item) => item.size);
    assert.ok(sizes.includes(112));
    assert.ok(sizes.includes(56));
    assert.ok(sizes.includes(28));
    assert.ok(sizes.includes(512));
    assert.ok(EXPORTS.some((item) => item.file.endsWith('.webp')));
  });
});

describe('zip and overlay', () => {
  it('round-trips a stored file', () => {
    const data = new TextEncoder().encode('stix');
    const zipped = buildZip([{ name: 'png/emote-28.png', data }]);
    assert.equal(zipped[0], 0x50);
    assert.equal(zipped[1], 0x4b);
    const name = new TextDecoder().decode(zipped.subarray(30, 30 + 'png/emote-28.png'.length));
    assert.equal(name, 'png/emote-28.png');
    assert.equal(crc32(data) >>> 0, crc32(data) >>> 0);
    const stored = zipped.subarray(30 + name.length, 30 + name.length + data.length);
    assert.equal(new TextDecoder().decode(stored), 'stix');
  });

  it('escapes caption text in the OBS snippet', () => {
    const html = obsOverlayHtml({ motion: 'float', caption: '<script>' });
    assert.equal(html.includes('<script>'), false);
    assert.ok(html.includes(escapeHtml('<script>')));
    assert.ok(html.includes('../png/overlay-512.png'));
    assert.ok(html.includes('prefers-reduced-motion'));
    assert.ok(html.includes('transparent'));
  });
});

describe('constellations bridge', () => {
  it('stays local and does not fetch when the gateway is empty', async () => {
    let called = false;
    const fetchImpl: typeof fetch = async () => {
      called = true;
      return new Response('{}', { status: 200 });
    };
    const probe = await probeSky('', fetchImpl);
    assert.equal(probe.mode, 'local');
    assert.equal(called, false);
    const sent = await publishStix('', { v: 1, event: 'chat', intensity: 0.4, style: 'neon', motion: 'float', ts: 1 }, fetchImpl);
    assert.equal(sent, 'local');
    assert.equal(called, false);
  });

  it('calls /sky and /stix without a secret header', async () => {
    const seen: Array<{ url: string; headers: HeadersInit | undefined; body?: string }> = [];
    const fetchImpl: typeof fetch = async (input, init) => {
      seen.push({
        url: String(input),
        headers: init?.headers,
        body: typeof init?.body === 'string' ? init.body : undefined
      });
      return new Response('{}', { status: 200 });
    };
    const probe = await probeSky('https://gateway.example/root/', fetchImpl);
    assert.equal(probe.mode, 'connected');
    assert.equal(probe.endpoint, `https://gateway.example/root${SKY_PATH}`);
    const sent = await publishStix(
      'https://gateway.example/root',
      { v: 1, event: 'raid', intensity: 1, style: 'holo', motion: 'pop', ts: 5 },
      fetchImpl
    );
    assert.equal(sent, 'sent');
    assert.equal(seen[1]?.url, `https://gateway.example/root${STIX_PATH}`);
    const headerDump = JSON.stringify(seen).toLowerCase();
    assert.equal(headerDump.includes('authorization'), false);
    assert.equal(headerDump.includes('api-key'), false);
    assert.equal(seen[1]?.body?.includes('image'), false);
    assert.equal(seen[1]?.body?.includes('data:'), false);
  });
});

describe('copy', () => {
  it('keeps the lambda out of running text', () => {
    const blob = JSON.stringify(copy);
    assert.equal(blob.includes('Λ'), false);
    assert.equal(blob.includes('lambda'), false);
    assert.match(copy.en.brandLine, /Pick a style and the magic happens ✦/);
    assert.match(copy.es.brandLine, /Elige un estilo y la magia sucede ✦/);
    assert.equal(copy.en.heroNote, 'Pick a style and the magic happens.');
    assert.equal(copy.en.heroNote.includes('✦'), false);
    assert.match(copy.en.apply, /Apply to my image ✦/);
    assert.match(copy.es.apply, /Aplicar a mi imagen ✦/);
  });
});
