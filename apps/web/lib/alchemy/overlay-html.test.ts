import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EXPORT_TARGETS } from './types';
import { buildOverlayHtml, escapeHtml } from './overlay-html';

test('escapes caption characters that would break the overlay markup', () => {
  const html = buildOverlayHtml({
    dataUrl: 'data:image/png;base64,aaaa',
    motion: 'float',
    copy: { idle: '</script><img>', live: 'LIVE', title: 'Stix Magic overlay' },
  });
  assert.equal(html.includes('</script><img>'), false);
  assert.match(html, /&lt;\/script&gt;&lt;img&gt;/);
  assert.match(html, /data:image\/png;base64,aaaa/);
  assert.match(html, /prefers-reduced-motion/);
  assert.equal(escapeHtml(`"'&<>`), '&quot;&#39;&amp;&lt;&gt;');
});

test('export targets cover the platform sizes', () => {
  const sizes = new Map(EXPORT_TARGETS.map((target) => [target.file, target.size]));
  assert.equal(sizes.get('twitch/emote-112.png'), 112);
  assert.equal(sizes.get('twitch/emote-56.png'), 56);
  assert.equal(sizes.get('twitch/emote-28.png'), 28);
  assert.equal(sizes.get('kick/emote-28.png'), 28);
  assert.equal(sizes.get('discord/emoji-128.png'), 128);
  assert.equal(sizes.get('discord/sticker-320.png'), 320);
  assert.equal(sizes.get('whatsapp/sticker-512.webp'), 512);
  assert.equal(sizes.get('telegram/telegram-sticker-512.webp'), 512);
  assert.equal(sizes.get('imessage/sticker-300.png'), 300);
  assert.equal(sizes.get('imessage/sticker-618.png'), 618);
  assert.equal(new Set(EXPORT_TARGETS.map((target) => target.file)).size, EXPORT_TARGETS.length);
});
