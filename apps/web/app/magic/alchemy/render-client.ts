import { fitSubject, type Padding } from './compose';
import { EXPORTS, exportReadme } from './export-plan';
import { assessLegibility, type Legibility } from './legibility';
import { removeBackground } from './matte';
import type { MotionId } from './motion';
import { obsOverlayHtml } from './obs';
import { applyStyle, type StyleId, type StyleParams } from './style';
import { buildZip, type ZipEntry } from './zip';

export const MASTER_SIZE = 512;

export type RenderRequest = StyleParams & {
  style: StyleId;
  caption: string;
  stamp: boolean;
};

export type RenderedSticker = {
  canvas: HTMLCanvasElement;
  url: string;
  legibility: Legibility;
};

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('unreadable'));
    image.src = src;
  });
}

export async function fileToImage(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  try {
    return await loadImage(url);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function renderSticker(source: CanvasImageSource, request: RenderRequest): Promise<RenderedSticker> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }
  const raster = drawSource(source, 960);
  const sourceData = raster.getContext('2d');
  if (!sourceData) throw new Error('canvas');
  const image = sourceData.getImageData(0, 0, raster.width, raster.height);
  const subject = removeBackground(image.data, raster.width, raster.height);
  if (subject < 24) {
    const error = new Error('empty');
    error.name = 'EmptySubject';
    throw error;
  }
  sourceData.putImageData(image, 0, 0);

  const padding: Padding = {
    top: 28,
    right: 36,
    bottom: request.caption.trim() || request.stamp ? 84 : 36,
    left: 36
  };
  const fitted = fitSubject(image.data, raster.width, raster.height, MASTER_SIZE, padding);
  applyStyle(fitted, MASTER_SIZE, MASTER_SIZE, request.style, request);

  const master = document.createElement('canvas');
  master.width = MASTER_SIZE;
  master.height = MASTER_SIZE;
  const ctx = master.getContext('2d');
  if (!ctx) throw new Error('canvas');
  const frame = new Uint8ClampedArray(fitted.length);
  frame.set(fitted);
  ctx.putImageData(new ImageData(frame, MASTER_SIZE, MASTER_SIZE), 0, 0);
  paintMarks(ctx, request.caption, request.stamp);

  const tiny = scaleCanvas(master, 28, request.style !== 'pixel');
  const tinyCtx = tiny.getContext('2d');
  if (!tinyCtx) throw new Error('canvas');
  const tinyData = tinyCtx.getImageData(0, 0, 28, 28);
  const blob = await canvasBlob(master, 'image/png');
  return {
    canvas: master,
    url: URL.createObjectURL(blob),
    legibility: assessLegibility(tinyData.data, 28, 28)
  };
}

export async function buildExportPack(
  master: HTMLCanvasElement,
  options: { style: StyleId; motion: MotionId; caption: string }
): Promise<Blob> {
  const entries: ZipEntry[] = [];
  for (const target of EXPORTS) {
    const scaled = scaleCanvas(master, target.size, options.style !== 'pixel');
    const wanted = target.kind === 'webp' ? 'image/webp' : 'image/png';
    let blob = await canvasBlob(scaled, wanted, 0.92);
    let name: string = target.file;
    if (target.kind === 'webp' && blob.type !== 'image/webp') {
      blob = await canvasBlob(scaled, 'image/png');
      name = target.file.replace(/\.webp$/, '.png');
    }
    entries.push({ name, data: new Uint8Array(await blob.arrayBuffer()) });
  }
  const encoder = new TextEncoder();
  entries.push({
    name: 'obs/overlay.html',
    data: encoder.encode(obsOverlayHtml({ motion: options.motion, caption: options.caption }))
  });
  entries.push({ name: 'READ-ME.txt', data: encoder.encode(exportReadme()) });
  const zipped = buildZip(entries);
  const bytes = new Uint8Array(zipped.byteLength);
  bytes.set(zipped);
  return new Blob([bytes], { type: 'application/zip' });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function drawSource(source: CanvasImageSource, maxEdge: number): HTMLCanvasElement {
  const width = sourceWidth(source);
  const height = sourceHeight(source);
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function sourceWidth(source: CanvasImageSource): number {
  if (source instanceof HTMLImageElement) return source.naturalWidth || source.width;
  if (source instanceof HTMLCanvasElement) return source.width;
  if (source instanceof SVGImageElement) return source.width.baseVal.value || 1;
  if ('width' in source && typeof source.width === 'number') return source.width;
  return 1;
}

function sourceHeight(source: CanvasImageSource): number {
  if (source instanceof HTMLImageElement) return source.naturalHeight || source.height;
  if (source instanceof HTMLCanvasElement) return source.height;
  if (source instanceof SVGImageElement) return source.height.baseVal.value || 1;
  if ('height' in source && typeof source.height === 'number') return source.height;
  return 1;
}

function scaleCanvas(source: HTMLCanvasElement, size: number, smooth: boolean): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');
  ctx.imageSmoothingEnabled = smooth;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, size, size);
  ctx.drawImage(source, 0, 0, size, size);
  return canvas;
}

function canvasBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('encode'))), type, quality);
  });
}

function paintMarks(ctx: CanvasRenderingContext2D, caption: string, stamp: boolean) {
  const size = ctx.canvas.width;
  const label = caption.trim().slice(0, 22);
  ctx.textBaseline = 'middle';
  if (label) {
    ctx.font = '700 28px Inter, sans-serif';
    const width = Math.min(ctx.measureText(label).width, size - 210);
    const boxW = width + 28;
    const boxH = 44;
    const x = 24;
    const y = size - 24 - boxH;
    roundRect(ctx, x, y, boxW, boxH, 10);
    ctx.fillStyle = 'rgba(5, 6, 11, 0.78)';
    ctx.fill();
    ctx.fillStyle = '#f5f7ff';
    ctx.textAlign = 'left';
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, boxW, boxH);
    ctx.clip();
    ctx.fillText(label, x + 14, y + boxH / 2 + 1);
    ctx.restore();
  }
  if (stamp) {
    ctx.font = '400 13px Inter, sans-serif';
    ctx.fillStyle = 'rgba(245, 247, 255, 0.78)';
    ctx.textAlign = 'right';
    ctx.fillText('made with Stix Magic', size - 18, size - 28);
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}
