import { STYLE_PRESETS, TINTS, type Raster, type RenderSettings, type StyleId } from './types';

export type DrawOptions = {
  size?: number;
  stamp?: boolean;
};

type Fonts = { sans: string; mono: string };

function fonts(): Fonts {
  if (typeof document === 'undefined') return { sans: 'sans-serif', mono: 'monospace' };
  const style = getComputedStyle(document.body);
  const sans = style.getPropertyValue('--font-inter').trim() || 'sans-serif';
  const mono = style.getPropertyValue('--font-plex').trim() || 'monospace';
  return { sans, mono };
}

export function rasterToCanvas(raster: Raster): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = raster.width;
  canvas.height = raster.height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('canvas');
  const pixels = new Uint8ClampedArray(raster.data.length);
  pixels.set(raster.data);
  context.putImageData(new ImageData(pixels, raster.width, raster.height), 0, 0);
  return canvas;
}

export function canvasToRaster(canvas: HTMLCanvasElement): Raster {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('canvas');
  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  return { width: canvas.width, height: canvas.height, data: image.data };
}

function makeCanvas(size: number): { canvas: HTMLCanvasElement; context: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('canvas');
  return { canvas, context };
}

function drawContain(
  context: CanvasRenderingContext2D,
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  size: number,
  pad: number,
): void {
  const max = Math.max(1, size - pad * 2);
  const scale = Math.min(max / sourceWidth, max / sourceHeight);
  const width = sourceWidth * scale;
  const height = sourceHeight * scale;
  context.drawImage(source, (size - width) / 2, (size - height) / 2, width, height);
}

function paintOutline(source: HTMLCanvasElement, radius: number, color: string | CanvasGradient): HTMLCanvasElement {
  const { canvas, context } = makeCanvas(source.width);
  if (radius <= 0) return canvas;
  const steps = Math.max(12, Math.ceil(radius * 2.4));
  for (let i = 0; i < steps; i += 1) {
    const angle = (i / steps) * Math.PI * 2;
    context.drawImage(source, Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
  context.globalCompositeOperation = 'source-in';
  context.fillStyle = color;
  context.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
}

function gradient(context: CanvasRenderingContext2D, size: number): CanvasGradient {
  const paint = context.createLinearGradient(0, size, size, 0);
  paint.addColorStop(0, '#7cf2ff');
  paint.addColorStop(0.5, '#9d7dff');
  paint.addColorStop(1, '#ff7fdc');
  return paint;
}

function applyTint(context: CanvasRenderingContext2D, settings: RenderSettings, size: number): void {
  if (settings.tint === 'none') return;
  context.save();
  context.globalCompositeOperation = 'source-atop';
  context.globalAlpha = 0.42;
  context.fillStyle = TINTS[settings.tint];
  context.fillRect(0, 0, size, size);
  context.restore();
}

function styleSubject(source: HTMLCanvasElement, settings: RenderSettings, size: number): HTMLCanvasElement {
  const { canvas, context } = makeCanvas(size);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  if (settings.style === 'matte') context.filter = 'contrast(1.12) saturate(0.84)';
  drawContain(context, source, source.width, source.height, size, 72 + settings.outline);
  context.filter = 'none';
  applyTint(context, settings, size);

  if (settings.style === 'holo') {
    context.save();
    context.globalCompositeOperation = 'source-atop';
    context.globalAlpha = 0.55;
    context.fillStyle = gradient(context, size);
    context.fillRect(0, 0, size, size);
    const sheen = context.createLinearGradient(size * 0.1, size, size * 0.85, 0);
    sheen.addColorStop(0, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.46, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.5, 'rgba(245,247,255,0.85)');
    sheen.addColorStop(0.54, 'rgba(255,255,255,0)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    context.globalAlpha = 0.7;
    context.fillStyle = sheen;
    context.fillRect(0, 0, size, size);
    context.restore();
  }

  if (settings.style === 'glitch') {
    const base = document.createElement('canvas');
    base.width = size;
    base.height = size;
    const baseContext = base.getContext('2d');
    if (!baseContext) throw new Error('canvas');
    baseContext.drawImage(canvas, 0, 0);
    const shifts = [12, -16, 8, -10, 18, -6, 4, -12];
    shifts.forEach((shift, index) => {
      const band = Math.floor(size / shifts.length);
      const y = index * band;
      context.drawImage(base, 0, y, size, band, shift, y, size, band);
    });
    context.save();
    context.globalCompositeOperation = 'source-atop';
    context.fillStyle = '#7cf2ff';
    context.globalAlpha = 0.28;
    context.fillRect(0, 0, size, size);
    context.fillStyle = '#ff7fdc';
    context.globalAlpha = 0.22;
    context.fillRect(size * 0.45, 0, size * 0.55, size);
    context.restore();
  }

  return canvas;
}

function paintPixel(source: HTMLCanvasElement, settings: RenderSettings, size: number): HTMLCanvasElement {
  const grid = 72;
  const { canvas: low, context: lowContext } = makeCanvas(grid);
  lowContext.imageSmoothingEnabled = false;
  drawContain(lowContext, source, source.width, source.height, grid, 8);
  if (settings.tint !== 'none') {
    lowContext.globalCompositeOperation = 'source-atop';
    lowContext.globalAlpha = 0.42;
    lowContext.fillStyle = TINTS[settings.tint];
    lowContext.fillRect(0, 0, grid, grid);
    lowContext.globalCompositeOperation = 'source-over';
    lowContext.globalAlpha = 1;
  }
  const radius = Math.max(1, Math.round(settings.outline / 6));
  const edged = paintOutline(low, radius, '#f5f7ff');
  const { canvas, context } = makeCanvas(size);
  context.imageSmoothingEnabled = false;
  context.drawImage(edged, 0, 0, size, size);
  context.drawImage(low, 0, 0, size, size);
  return canvas;
}

function drawCaption(context: CanvasRenderingContext2D, caption: string, size: number, family: string): void {
  const text = caption.trim().slice(0, 28);
  if (!text) return;
  context.save();
  context.font = `700 ${Math.round(size * 0.046)}px ${family}, sans-serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  const width = context.measureText(text).width;
  const padX = size * 0.03;
  const height = size * 0.07;
  const x = size / 2;
  const y = size - size * 0.11;
  context.fillStyle = 'rgba(5,6,11,0.78)';
  context.beginPath();
  context.roundRect(x - width / 2 - padX, y - height / 2, width + padX * 2, height, height);
  context.fill();
  context.fillStyle = '#f5f7ff';
  context.fillText(text, x, y + 1);
  context.restore();
}

function drawStamp(context: CanvasRenderingContext2D, size: number, family: string, caption: string): void {
  if (size < 256) return;
  context.save();
  context.font = `500 ${Math.max(12, Math.round(size * 0.026))}px ${family}, monospace`;
  context.fillStyle = 'rgba(245,247,255,0.78)';
  context.textAlign = 'right';
  context.textBaseline = 'alphabetic';
  const y = caption.trim() ? size * 0.045 : size - size * 0.035;
  const x = caption.trim() ? size - size * 0.04 : size - size * 0.035;
  if (caption.trim()) context.textAlign = 'right';
  context.fillText('made with Stix Magic', x, caption.trim() ? size * 0.05 : y);
  context.restore();
}

function outlineColor(style: StyleId, context: CanvasRenderingContext2D, size: number): string | CanvasGradient {
  if (style === 'neon' || style === 'glitch') return gradient(context, size);
  if (style === 'pixel') return '#f5f7ff';
  return '#f7f4ff';
}

export function renderPlain(source: HTMLCanvasElement, size = 256): HTMLCanvasElement {
  const { canvas, context } = makeCanvas(size);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  drawContain(context, source, source.width, source.height, size, 24);
  return canvas;
}

export function renderStyled(source: HTMLCanvasElement, settings: RenderSettings, options: DrawOptions = {}): HTMLCanvasElement {
  const size = options.size ?? 768;
  const stamp = options.stamp ?? settings.stamp;
  if (settings.style === 'pixel') {
    const pixel = paintPixel(source, settings, size);
    const context = pixel.getContext('2d');
    if (!context) throw new Error('canvas');
    const { sans, mono } = fonts();
    drawCaption(context, settings.caption, size, sans);
    if (stamp) drawStamp(context, size, mono, settings.caption);
    return pixel;
  }

  const subject = styleSubject(source, settings, size);
  const { canvas, context } = makeCanvas(size);
  const radius = Math.max(0, settings.outline);
  const color = outlineColor(settings.style, context, size);
  const outline = paintOutline(subject, radius, color);
  const glow = Math.max(0, settings.glow) * 0.55;
  if (glow > 0) {
    context.save();
    context.shadowColor = settings.style === 'neon' ? '#ff7fdc' : '#9d7dff';
    context.shadowBlur = glow;
    context.drawImage(outline, 0, 0);
    context.drawImage(outline, 0, 0);
    context.restore();
  }
  if (radius > 0) context.drawImage(outline, 0, 0);
  context.drawImage(subject, 0, 0);
  const { sans, mono } = fonts();
  drawCaption(context, settings.caption, size, sans);
  if (stamp) drawStamp(context, size, mono, settings.caption);
  return canvas;
}

export function presetFor(style: StyleId): { outline: number; glow: number } {
  return STYLE_PRESETS[style];
}
