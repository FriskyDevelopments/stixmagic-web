'use client';
/* eslint-disable @next/next/no-img-element -- blob and SVG data URLs from the canvas pipeline */

import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { obsOverlayHtml } from './alchemy/obs';
import { MOTIONS, type MotionId, type StageEvent } from './alchemy/motion';
import { buildExportPack, downloadBlob, fileToImage, loadImage, renderSticker } from './alchemy/render-client';
import { SAMPLES, sampleUrl, type SampleId } from './alchemy/samples';
import { STYLE_DEFAULTS, STYLES, type StyleId } from './alchemy/style';
import { defaultBaseUrl, probeSky, publishStix, type BridgeMode } from './bridge/constellations';
import { takePendingFile } from './handoff';
import { STYLE_COPY } from './i18n';
import { PlatformSwitcher } from './platforms';
import { useLang } from './use-lang';

const BRIDGE_KEY = 'stix-constellations-base';
const INTENSITY: Record<StageEvent, number> = { chat: 0.45, sub: 0.75, raid: 1, voice: 0.85 };

function isStyle(value: string | null): value is StyleId {
  return STYLES.some((style) => style.id === value);
}

function isSample(value: string | null): value is SampleId {
  return SAMPLES.some((sample) => sample.id === value);
}

export function Studio() {
  const params = useSearchParams();
  const { lang, text } = useLang();
  const initialStyle = isStyle(params.get('style')) ? params.get('style') : 'die-cut';
  const styleId = (initialStyle ?? 'die-cut') as StyleId;
  const [style, setStyle] = useState<StyleId>(styleId);
  const [outline, setOutline] = useState(STYLE_DEFAULTS[styleId].outline);
  const [glow, setGlow] = useState(STYLE_DEFAULTS[styleId].glow);
  const [tint, setTint] = useState('#9d7dff');
  const [tintAmount, setTintAmount] = useState(STYLE_DEFAULTS[styleId].tintAmount);
  const [caption, setCaption] = useState('');
  const [stamp, setStamp] = useState(true);
  const [motion, setMotion] = useState<MotionId>('float');
  const sampleQuery = params.get('sample');
  const [sample, setSample] = useState<SampleId | null>(isSample(sampleQuery) ? sampleQuery : 'nova');
  const [subject, setSubject] = useState('Nova');
  const [url, setUrl] = useState<string | null>(null);
  const [readable, setReadable] = useState<boolean | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [status, setStatus] = useState(text.gettingReady);
  const [bridgeBase, setBridgeBase] = useState('');
  const [bridgeMode, setBridgeMode] = useState<BridgeMode>('local');
  const [bridgeNote, setBridgeNote] = useState('');
  const sourceRef = useRef<CanvasImageSource | null>(null);
  const masterRef = useRef<HTMLCanvasElement | null>(null);
  const urlRef = useRef<string | null>(null);
  const [token, setToken] = useState(0);
  const booted = useRef(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(BRIDGE_KEY) ?? defaultBaseUrl();
    setBridgeBase(saved);
    if (!saved) return;
    void probeSky(saved).then((probe) => setBridgeMode(probe.mode));
  }, []);

  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    const file = takePendingFile();
    if (file) {
      void adoptFile(file);
      return;
    }
    const initialSample = isSample(params.get('sample')) ? (params.get('sample') as SampleId) : 'nova';
    void adoptSample(initialSample);
    // The first sample is the entry point. Later sample clicks call adoptSample directly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const source = sourceRef.current;
    if (!source) return;
    let cancel = false;
    const frame = window.requestAnimationFrame(() => {
      void (async () => {
        try {
          const rendered = await renderSticker(source, {
            style,
            outline,
            glow,
            tint,
            tintAmount,
            caption,
            stamp
          });
          if (cancel) {
            URL.revokeObjectURL(rendered.url);
            return;
          }
          if (urlRef.current) URL.revokeObjectURL(urlRef.current);
          urlRef.current = rendered.url;
          masterRef.current = rendered.canvas;
          setUrl(rendered.url);
          setReadable(rendered.legibility.readable);
          setStatus('');
        } catch (error) {
          if (cancel) return;
          const empty = error instanceof Error && error.name === 'EmptySubject';
          setStatus(empty ? text.noSubject : text.badFile);
        }
      })();
    });
    return () => {
      cancel = true;
      window.cancelAnimationFrame(frame);
    };
  }, [token, style, outline, glow, tint, tintAmount, caption, stamp, text.noSubject, text.badFile]);

  useEffect(() => {
    return () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  async function adoptSample(id: SampleId) {
    const image = await loadImage(sampleUrl(id));
    sourceRef.current = image;
    setSample(id);
    setSubject(SAMPLES.find((item) => item.id === id)?.name ?? id);
    setToken((value) => value + 1);
  }

  async function adoptFile(file: File) {
    if (!file.type.startsWith('image/')) {
      setStatus(text.badFile);
      return;
    }
    try {
      const image = await fileToImage(file);
      sourceRef.current = image;
      setSample(null);
      setSubject(file.name.replace(/\.[^.]+$/, '') || 'Image');
      setToken((value) => value + 1);
    } catch {
      setStatus(text.badFile);
    }
  }

  function chooseStyle(next: StyleId) {
    setStyle(next);
    setOutline(STYLE_DEFAULTS[next].outline);
    setGlow(STYLE_DEFAULTS[next].glow);
    setTintAmount(STYLE_DEFAULTS[next].tintAmount);
  }

  async function onDownload() {
    if (!masterRef.current) return;
    const blob = await buildExportPack(masterRef.current, { style, motion, caption });
    downloadBlob(blob, 'stix-magic-pack.zip');
    setStatus(text.alive);
  }

  async function onSingle(kind: 'png' | 'webp') {
    if (!masterRef.current) return;
    const type = kind === 'webp' ? 'image/webp' : 'image/png';
    const blob = await new Promise<Blob | null>((resolve) => masterRef.current?.toBlob((value) => resolve(value), type, 0.92));
    if (!blob) return;
    const extension = blob.type === 'image/webp' ? 'webp' : 'png';
    downloadBlob(blob, `stix-magic-512.${extension}`);
  }

  async function onCopy() {
    const snippet = obsOverlayHtml({ motion, caption });
    try {
      await navigator.clipboard.writeText(snippet);
      setStatus(text.copied);
    } catch {
      setStatus(text.copyObs);
    }
  }

  async function onCheckBridge() {
    const next = bridgeBase.trim();
    window.localStorage.setItem(BRIDGE_KEY, next);
    const probe = await probeSky(next);
    setBridgeMode(probe.mode);
    setBridgeNote(probe.mode === 'local' ? text.bridgeImage : '');
  }

  function onFire(event: StageEvent) {
    void publishStix(bridgeBase, {
      v: 1,
      event,
      intensity: INTENSITY[event],
      style,
      motion,
      ts: Date.now()
    }).then((result) => {
      if (result === 'sent') setBridgeNote(text.bridgeSent);
      if (result === 'failed') setBridgeNote(text.bridgeMissed);
    });
  }

  const snippet = obsOverlayHtml({ motion, caption });
  const bridgeLabel = bridgeMode === 'connected' ? text.bridgeConnected : bridgeMode === 'unreachable' ? text.bridgeUnreachable : text.bridgeLocal;

  return (
    <div className="studio-wrap">
      <p className="eyebrow">{text.navStudio}</p>
      <h1 className="studio-title">{text.studioTitle}</h1>
      <div
        className="studio-grid"
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragOver(false);
          const file = event.dataTransfer.files?.[0];
          if (file) void adoptFile(file);
        }}
      >
        <div className={`controls-panel ${dragOver ? 'is-hot' : ''}`}>
          <div>
            <h2>{text.samples}</h2>
            <div className="sample-grid" role="radiogroup" aria-label={text.samples}>
              {SAMPLES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="choice"
                  role="radio"
                  aria-checked={sample === item.id}
                  onClick={() => void adoptSample(item.id)}
                >
                  <img src={sampleUrl(item.id)} alt="" />
                  {item.name}
                </button>
              ))}
            </div>
          </div>
          <div className="split">
            <h2>{text.styles}</h2>
            <div className="style-picks" role="radiogroup" aria-label={text.styles}>
              {STYLES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={style === item.id}
                  onClick={() => chooseStyle(item.id)}
                >
                  <span className={`swatch swatch-${item.id}`} aria-hidden="true" />
                  {item.name}
                </button>
              ))}
            </div>
            <p className="hint">{STYLE_COPY[lang][style]}</p>
          </div>
          <div className="split">
            <h2>{text.motion}</h2>
            <div className="motion-row" role="radiogroup" aria-label={text.motion}>
              {MOTIONS.map((item) => (
                <button key={item.id} type="button" role="radio" aria-checked={motion === item.id} onClick={() => setMotion(item.id)}>
                  {item.name}
                </button>
              ))}
            </div>
            <label className="field">
              {style === 'pixel' ? text.chunk : text.outline}
              <input type="range" min={0} max={18} value={outline} onChange={(event) => setOutline(Number(event.target.value))} />
            </label>
            <label className="field">
              {text.glow}
              <input type="range" min={0} max={100} value={glow} onChange={(event) => setGlow(Number(event.target.value))} />
            </label>
            <label className="field">
              {text.tint}
              <input type="color" value={tint} onChange={(event) => setTint(event.target.value)} />
            </label>
            <label className="field">
              {text.tintAmount}
              <input type="range" min={0} max={100} value={tintAmount} onChange={(event) => setTintAmount(Number(event.target.value))} />
            </label>
          </div>
          <div className="split">
            <label className="field">
              {text.caption}
              <input
                type="text"
                maxLength={22}
                value={caption}
                placeholder={text.captionPlaceholder}
                onChange={(event) => setCaption(event.target.value)}
              />
            </label>
            <label className="check">
              <input type="checkbox" checked={stamp} onChange={(event) => setStamp(event.target.checked)} />
              <span>
                {text.stamp}
                <span className="hint" style={{ display: 'block' }}>
                  {text.stampHint}
                </span>
              </span>
            </label>
            <div className="drop-inline">
              <strong>{text.dropTitle}</strong>
              <p className="hint">{text.dropHint}</p>
              <label className="btn-ghost" htmlFor="sticker-file">
                {text.chooseImage}
              </label>
              <input
                id="sticker-file"
                className="sr-only"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void adoptFile(file);
                  event.target.value = '';
                }}
              />
              <p className="hint">{text.consent}</p>
            </div>
          </div>
        </div>

        <div className="studio-main">
          <section className="preview-card">
            <div className={`preview-stage ${style === 'pixel' ? 'is-pixel' : ''}`}>
              {url ? (
                <img
                  className={`sticker motion-${motion}`}
                  src={url}
                  alt={`${subject} sticker, ${STYLES.find((item) => item.id === style)?.name ?? style}`}
                  data-testid="sticker-preview"
                />
              ) : (
                <p>{text.gettingReady}</p>
              )}
              <div className="stage-dock">
                <button type="button" className="btn-primary" onClick={() => void onDownload()} disabled={!url}>
                  {text.exportPack}
                </button>
                <button type="button" className="btn-ghost" onClick={() => void onCopy()} disabled={!url}>
                  {text.copyObsShort}
                </button>
              </div>
            </div>
            <div className="delivery">
              <button type="button" className="btn-primary" onClick={() => void onCopy()} disabled={!url}>
                {text.copyObsUrl}
              </button>
              <button type="button" className="btn-ghost" onClick={() => void onDownload()} disabled={!url}>
                {text.downloadZip}
              </button>
              <details className="embed">
                <summary>{text.viewEmbed}</summary>
                <textarea id="obs-snippet" className="snippet" readOnly value={snippet} />
                <div className="actions">
                  <button type="button" className="btn-ghost" onClick={() => void onSingle('png')} disabled={!url}>
                    {text.png}
                  </button>
                  <button type="button" className="btn-ghost" onClick={() => void onSingle('webp')} disabled={!url}>
                    {text.webp}
                  </button>
                </div>
              </details>
            </div>
            <p id="alchemy-status" role="status">
              {status}
            </p>
            {readable !== null ? <p className="hint">{readable ? text.readable : text.hardToRead}</p> : null}
          </section>

          <PlatformSwitcher text={text} url={url} motion={motion} readable={readable} onFire={onFire} />

          <section className="panel" style={{ marginTop: 16 }}>
            <h2>{text.bridgeTitle}</h2>
            <p className={`status-pill ${bridgeMode}`}>
              <i aria-hidden="true" />
              {bridgeLabel}
            </p>
            <p className="hint" style={{ marginTop: 8 }}>
              {text.bridgeHint}
            </p>
            <label className="field">
              Gateway
              <input
                type="url"
                value={bridgeBase}
                placeholder={text.bridgePlaceholder}
                onChange={(event) => setBridgeBase(event.target.value)}
              />
            </label>
            <div className="actions">
              <button type="button" className="btn-ghost" onClick={() => void onCheckBridge()}>
                {text.bridgeCheck}
              </button>
            </div>
            <p className="hint">{text.bridgeImage}</p>
            <p role="status">{bridgeNote}</p>
          </section>
        </div>
      </div>
    </div>
  );
}
