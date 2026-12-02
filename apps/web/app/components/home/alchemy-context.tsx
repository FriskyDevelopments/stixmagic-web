'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { buildExportPack, downloadBlob, renderTarget } from '../../../lib/alchemy/export-pack';
import { buildOverlayHtml } from '../../../lib/alchemy/overlay-html';
import { removeBackground } from '../../../lib/alchemy/matte';
import { canvasToRaster, rasterToCanvas, renderPlain, renderStyled } from '../../../lib/alchemy/render';
import { SAMPLES } from '../../../lib/alchemy/samples';
import {
  DEFAULT_SETTINGS,
  STYLE_PRESETS,
  type MotionId,
  type RenderSettings,
  type SampleId,
  type StyleId,
} from '../../../lib/alchemy/types';
import { useLocale } from '../locale';

type AlchemyContextValue = {
  status: 'working' | 'ready' | 'error';
  error: string | null;
  sourceLabel: string;
  activeSample: SampleId | null;
  settings: RenderSettings;
  previewUrl: string;
  rawUrl: string;
  edgeUrl: string;
  overlayHtml: string;
  copied: boolean;
  setOutline: (value: number) => void;
  setGlow: (value: number) => void;
  setTint: (value: RenderSettings['tint']) => void;
  setCaption: (value: string) => void;
  setStamp: (value: boolean) => void;
  setMotion: (value: MotionId) => void;
  pickStyle: (style: StyleId) => void;
  loadSample: (id: SampleId) => Promise<void>;
  loadFile: (file: File) => Promise<void>;
  downloadPack: () => Promise<void>;
  downloadStill: (mime: 'image/png' | 'image/webp') => Promise<void>;
  downloadOverlay: () => void;
  copyOverlay: () => Promise<void>;
};

const AlchemyContext = createContext<AlchemyContextValue | null>(null);

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('image'));
    image.src = url;
  });
}

async function svgToCanvas(svg: string): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const image = await loadImage(url);
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('canvas');
    context.drawImage(image, 0, 0, 1024, 1024);
    return rasterToCanvas(removeBackground(canvasToRaster(canvas)));
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function fileToCanvas(file: File): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1024 / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('canvas');
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return rasterToCanvas(removeBackground(canvasToRaster(canvas)));
}

export function AlchemyProvider({ children }: { children: ReactNode }) {
  const { locale, t } = useLocale();
  const sourceRef = useRef<HTMLCanvasElement | null>(null);
  const [status, setStatus] = useState<'working' | 'ready' | 'error'>('working');
  const [error, setError] = useState<string | null>(null);
  const [sourceLabel, setSourceLabel] = useState('Lyra');
  const [activeSample, setActiveSample] = useState<SampleId | null>('lyra');
  const [settings, setSettings] = useState<RenderSettings>(DEFAULT_SETTINGS);
  const [previewUrl, setPreviewUrl] = useState('');
  const [rawUrl, setRawUrl] = useState('');
  const [edgeUrl, setEdgeUrl] = useState('');
  const [overlayHtml, setOverlayHtml] = useState('');
  const [copied, setCopied] = useState(false);
  const [sourceVersion, setSourceVersion] = useState(0);

  const adopt = useCallback((canvas: HTMLCanvasElement, label: string, sample: SampleId | null) => {
    sourceRef.current = canvas;
    setSourceLabel(label);
    setActiveSample(sample);
    setStatus('ready');
    setError(null);
    setSourceVersion((version) => version + 1);
  }, []);

  const loadSample = useCallback(
    async (id: SampleId) => {
      setStatus('working');
      setError(null);
      try {
        if (document.fonts?.ready) await document.fonts.ready;
        const canvas = await svgToCanvas(SAMPLES[id].svg);
        adopt(canvas, SAMPLES[id].name, id);
      } catch {
        setStatus('error');
        setError(t('studio.errorRead'));
      }
    },
    [adopt, t],
  );

  const loadFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith('image/')) {
        setStatus('error');
        setError(t('studio.errorType'));
        return;
      }
      setStatus('working');
      setError(null);
      try {
        if (document.fonts?.ready) await document.fonts.ready;
        const canvas = await fileToCanvas(file);
        adopt(canvas, file.name.replace(/\.[^.]+$/, ''), null);
      } catch {
        setStatus('error');
        setError(t('studio.errorRead'));
      }
    },
    [adopt, t],
  );

  const booted = useRef(false);
  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    void loadSample('lyra');
  }, [loadSample]);

  useEffect(() => {
    const source = sourceRef.current;
    if (!source) return;
    const handle = window.setTimeout(() => {
      const preview = renderStyled(source, settings, { size: 768, stamp: settings.stamp });
      setPreviewUrl(preview.toDataURL('image/png'));
      setRawUrl(renderPlain(source, 256).toDataURL('image/png'));
      setEdgeUrl(
        renderStyled(
          source,
          { ...settings, style: 'die-cut', outline: 14, glow: 6, tint: 'none', caption: '', stamp: false },
          { size: 256, stamp: false },
        ).toDataURL('image/png'),
      );
      const overlay = renderStyled(source, settings, { size: 512, stamp: settings.stamp });
      setOverlayHtml(
        buildOverlayHtml({
          dataUrl: overlay.toDataURL('image/png'),
          motion: settings.motion,
          copy: { idle: t('stage.idle'), live: t('stage.live'), title: t('stage.overlayTitle') },
        }),
      );
    }, 30);
    return () => window.clearTimeout(handle);
  }, [settings, sourceVersion, t]);

  const downloadPack = useCallback(async () => {
    const source = sourceRef.current;
    if (!source) return;
    setStatus('working');
    try {
      const pack = await buildExportPack(source, settings, locale, {
        idle: t('stage.idle'),
        live: t('stage.live'),
        title: t('stage.overlayTitle'),
      });
      downloadBlob(pack.blob, pack.filename);
      setStatus('ready');
    } catch {
      setStatus('error');
      setError(t('studio.errorRead'));
    }
  }, [locale, settings, t]);

  const downloadStill = useCallback(
    async (mime: 'image/png' | 'image/webp') => {
      const source = sourceRef.current;
      if (!source) return;
      const data = await renderTarget(source, settings, 512, mime, true);
      const extension = mime === 'image/webp' && data[0] === 0x89 ? 'png' : mime === 'image/webp' ? 'webp' : 'png';
      const bytes = new Uint8Array(data.byteLength);
      bytes.set(data);
      downloadBlob(new Blob([bytes], { type: extension === 'webp' ? 'image/webp' : 'image/png' }), `stix-sticker-512.${extension}`);
    },
    [settings],
  );

  const downloadOverlay = useCallback(() => {
    if (!overlayHtml) return;
    downloadBlob(new Blob([overlayHtml], { type: 'text/html' }), 'stix-overlay.html');
  }, [overlayHtml]);

  const copyOverlay = useCallback(async () => {
    if (!overlayHtml) return;
    try {
      await navigator.clipboard.writeText(overlayHtml);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      downloadOverlay();
    }
  }, [downloadOverlay, overlayHtml]);

  const value = useMemo<AlchemyContextValue>(
    () => ({
      status,
      error,
      sourceLabel,
      activeSample,
      settings,
      previewUrl,
      rawUrl,
      edgeUrl,
      overlayHtml,
      copied,
      setOutline: (outline) => setSettings((current) => ({ ...current, outline })),
      setGlow: (glow) => setSettings((current) => ({ ...current, glow })),
      setTint: (tint) => setSettings((current) => ({ ...current, tint })),
      setCaption: (caption) => setSettings((current) => ({ ...current, caption: caption.slice(0, 28) })),
      setStamp: (stamp) => setSettings((current) => ({ ...current, stamp })),
      setMotion: (motion) => setSettings((current) => ({ ...current, motion })),
      pickStyle: (style) => setSettings((current) => ({ ...current, style, ...STYLE_PRESETS[style] })),
      loadSample,
      loadFile,
      downloadPack,
      downloadStill,
      downloadOverlay,
      copyOverlay,
    }),
    [
      activeSample,
      copied,
      copyOverlay,
      downloadOverlay,
      downloadPack,
      downloadStill,
      edgeUrl,
      error,
      loadFile,
      loadSample,
      overlayHtml,
      previewUrl,
      rawUrl,
      settings,
      sourceLabel,
      status,
    ],
  );

  return <AlchemyContext.Provider value={value}>{children}</AlchemyContext.Provider>;
}

export function useAlchemy(): AlchemyContextValue {
  const value = useContext(AlchemyContext);
  if (!value) throw new Error('AlchemyProvider missing');
  return value;
}
