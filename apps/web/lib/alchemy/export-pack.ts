import { buildOverlayHtml, buildReadme, type OverlayCopy } from './overlay-html';
import { renderStyled } from './render';
import { EXPORT_TARGETS, type RenderSettings } from './types';
import { zipStore } from './zip';

async function canvasBlob(canvas: HTMLCanvasElement, mime: 'image/png' | 'image/webp'): Promise<Blob> {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob((value) => resolve(value), mime, 0.92));
  if (blob) return blob;
  const png = await new Promise<Blob | null>((resolve) => canvas.toBlob((value) => resolve(value), 'image/png'));
  if (!png) throw new Error('export failed');
  return png;
}

export async function renderTarget(
  source: HTMLCanvasElement,
  settings: RenderSettings,
  size: number,
  mime: 'image/png' | 'image/webp',
  stamp: boolean,
): Promise<Uint8Array> {
  const canvas = renderStyled(source, settings, { size, stamp: stamp && settings.stamp && size >= 256 });
  const blob = await canvasBlob(canvas, mime);
  return new Uint8Array(await blob.arrayBuffer());
}

export async function buildExportPack(
  source: HTMLCanvasElement,
  settings: RenderSettings,
  locale: 'en' | 'es',
  copy: OverlayCopy,
): Promise<{ blob: Blob; filename: string; html: string }> {
  const files: { name: string; data: Uint8Array }[] = [];
  for (const target of EXPORT_TARGETS) {
    const data = await renderTarget(source, settings, target.size, target.mime, target.stamp);
    const name = target.mime === 'image/webp' && data[0] === 0x89 ? target.file.replace(/\.webp$/, '.png') : target.file;
    files.push({ name, data });
  }
  const overlayCanvas = renderStyled(source, settings, { size: 512, stamp: settings.stamp });
  const overlayUrl = overlayCanvas.toDataURL('image/png');
  const html = buildOverlayHtml({ dataUrl: overlayUrl, motion: settings.motion, copy });
  files.push({ name: 'obs/stix-overlay.html', data: new TextEncoder().encode(html) });
  files.push({ name: 'README.txt', data: new TextEncoder().encode(buildReadme(locale)) });
  const zipped = zipStore(files);
  return {
    blob: new Blob([new Uint8Array(zipped)], { type: 'application/zip' }),
    filename: 'stix-magic-pack.zip',
    html,
  };
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2500);
}

