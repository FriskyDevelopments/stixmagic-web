import type { MotionId } from './types';

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export type OverlayCopy = {
  idle: string;
  live: string;
  title: string;
};

const MOTION_CSS: Record<MotionId, string> = {
  float: `#sticker{animation:float 4.8s ease-in-out infinite}@keyframes float{0%,100%{translate:0 0}50%{translate:0 -12px}}`,
  pulse: `#sticker{animation:pulse 2.6s ease-in-out infinite}@keyframes pulse{0%,100%{filter:drop-shadow(0 0 0 transparent)}50%{filter:drop-shadow(0 0 16px #9d7dff)}}`,
  sparkle: `#sticker{animation:spark 2.8s ease-in-out infinite}@keyframes spark{0%,100%{filter:drop-shadow(0 0 0 transparent)}50%{filter:drop-shadow(0 0 10px #7cf2ff) drop-shadow(8px -10px 0 #ff7fdc)}}`,
  pop: `#sticker{animation:pop 1.8s cubic-bezier(.16,1,.3,1) infinite}@keyframes pop{0%,68%,100%{scale:1}78%{scale:1.06}88%{scale:.98}}`,
};

export function buildOverlayHtml(options: {
  dataUrl: string;
  motion: MotionId;
  copy: OverlayCopy;
}): string {
  const src = options.dataUrl.startsWith('data:image/') ? options.dataUrl : '';
  const motion = MOTION_CSS[options.motion] ?? MOTION_CSS.float;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${escapeHtml(options.copy.title)}</title>
<style>
  html,body{margin:0;width:100%;height:100%;background:transparent;overflow:hidden;color:#f5f7ff;font-family:system-ui,sans-serif}
  #sticker{position:absolute;left:64px;bottom:148px;width:280px;height:280px;object-fit:contain;transform-origin:50% 80%}
  #sticker.hit{animation:hit .6s cubic-bezier(.16,1,.3,1)}
  @keyframes hit{0%{translate:0 10px;scale:.94}45%{translate:0 -16px;scale:1.05}100%{translate:0 0;scale:1}}
  #ticker{position:absolute;left:64px;right:64px;bottom:36px;display:flex;align-items:center;gap:16px;min-height:56px;padding:0 18px;border:1px solid rgba(174,182,207,.2);border-radius:14px;background:rgba(11,13,20,.88)}
  #badge{flex:0 0 auto;padding:4px 8px;border-radius:999px;background:#9d7dff;color:#05060b;font:600 12px/1.2 ui-monospace,monospace;letter-spacing:.08em}
  #line{font-size:20px;letter-spacing:0}
  ${motion}
  @media (prefers-reduced-motion: reduce){#sticker,.hit{animation:none !important}}
</style>
</head>
<body>
<img id="sticker" alt="" src="${src}">
<div id="ticker"><span id="badge">${escapeHtml(options.copy.live)}</span><span id="line">${escapeHtml(options.copy.idle)}</span></div>
<script>
  const sticker = document.getElementById('sticker');
  const line = document.getElementById('line');
  const badge = document.getElementById('badge');
  const badges = { chat: 'CHAT', sub: 'SUB', raid: 'HYPE', voice: 'VOICE' };
  window.addEventListener('message', (event) => {
    const data = event.data;
    if (!data || data.source !== 'stix-magic' || typeof data.label !== 'string') return;
    line.textContent = data.label;
    badge.textContent = badges[data.event] || ${JSON.stringify(options.copy.live)};
    sticker.classList.remove('hit');
    void sticker.offsetWidth;
    sticker.classList.add('hit');
  });
</script>
</body>
</html>`;
}

export function buildReadme(locale: 'en' | 'es'): string {
  if (locale === 'es') {
    return [
      'Paquete de Stix Magic',
      'La imagen se procesó en este navegador. No se subió a ningún servidor.',
      '',
      'Archivos',
      '- sticker/: PNG y WebP de 512',
      '- twitch/ y kick/: emotes de 112, 56 y 28',
      '- discord/: emoji 128 y sticker 320',
      '- telegram/: sticker WebP 512 y emoji 100',
      '- whatsapp/: sticker WebP 512',
      '- imessage/: PNG 618 y 300',
      '- obs/stix-overlay.html: Browser Source de 1920×1080 con fondo transparente',
      '',
      'OBS: agrega un Browser Source, marca archivo local, elige stix-overlay.html, ancho 1920, alto 1080.',
      'Los exports gratis llevan la marca "made with Stix Magic" en tamaños de 256 px o más.',
      '',
    ].join('\n');
  }
  return [
    'Stix Magic export pack',
    'Your image was processed in this browser. It was not uploaded.',
    '',
    'Files',
    '- sticker/: 512 PNG and WebP',
    '- twitch/ and kick/: emotes at 112, 56, and 28',
    '- discord/: emoji 128 and sticker 320',
    '- telegram/: 512 WebP sticker and 100 emoji',
    '- whatsapp/: 512 WebP sticker',
    '- imessage/: 618 and 300 PNG',
    '- obs/stix-overlay.html: 1920x1080 transparent Browser Source',
    '',
    'OBS: add a Browser Source, choose local file, pick stix-overlay.html, width 1920, height 1080.',
    'Free exports include a small "made with Stix Magic" mark at 256 px and above.',
    '',
  ].join('\n');
}
