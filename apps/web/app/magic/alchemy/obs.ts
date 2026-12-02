import type { MotionId } from './motion';

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    if (char === '&') return '&amp;';
    if (char === '<') return '&lt;';
    if (char === '>') return '&gt;';
    if (char === '"') return '&quot;';
    return '&#39;';
  });
}

export function obsOverlayHtml(options: { motion: MotionId; caption: string }): string {
  const motion = options.motion;
  const caption = escapeHtml(options.caption.slice(0, 48));
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Stix Magic overlay</title>
<style>
  html, body { margin: 0; width: 1920px; height: 1080px; background: transparent; overflow: hidden; }
  .stage { position: relative; width: 1920px; height: 1080px; }
  .sticker { position: absolute; left: 64px; bottom: 148px; width: 280px; height: 280px; object-fit: contain; }
  .ticker { position: absolute; left: 64px; right: 64px; bottom: 64px; color: #f5f7ff; font: 700 28px/1.2 Inter, sans-serif; }
  .float { animation: float 4.8s ease-in-out infinite; }
  .pulse { animation: pulse 2.4s ease-in-out infinite; }
  .sparkle { animation: float 4.8s ease-in-out infinite; filter: drop-shadow(0 0 16px rgba(157,125,255,.85)); }
  .pop { animation: pop 2.8s ease-in-out infinite; }
  @keyframes float { 50% { transform: translateY(-16px); } }
  @keyframes pulse { 50% { transform: scale(1.06); } }
  @keyframes pop { 0%, 72%, 100% { transform: scale(1); } 82% { transform: scale(1.08); } }
  @media (prefers-reduced-motion: reduce) {
    .sticker { animation: none; }
  }
</style>
</head>
<body>
  <div class="stage">
    <img class="sticker ${motion}" src="../png/overlay-512.png" alt="Stix Magic sticker">
    <div class="ticker">${caption}</div>
  </div>
</body>
</html>
`;
}
