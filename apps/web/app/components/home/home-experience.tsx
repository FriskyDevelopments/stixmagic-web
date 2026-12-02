'use client';

import { useEffect, useState, type MouseEvent } from 'react';
import { SAMPLE_ORDER, SAMPLES } from '../../../lib/alchemy/samples';
import type { MotionId, SampleId, StyleId, TintId } from '../../../lib/alchemy/types';
import { useLocale } from '../locale';
import { Wordmark } from '../wordmark';
import { AlchemyProvider, useAlchemy } from './alchemy-context';
import { KineticMark } from './kinetic-mark';

const STYLES: { id: StyleId; name: string; key: 'style.die-cut' | 'style.neon' | 'style.holo' | 'style.glitch' | 'style.matte' | 'style.pixel' }[] = [
  { id: 'die-cut', name: 'Die-Cut Vinyl', key: 'style.die-cut' },
  { id: 'neon', name: 'Neon Outline', key: 'style.neon' },
  { id: 'holo', name: 'Holo Foil', key: 'style.holo' },
  { id: 'glitch', name: 'Cyber Glitch', key: 'style.glitch' },
  { id: 'matte', name: 'Matte Emote', key: 'style.matte' },
  { id: 'pixel', name: 'Pixel Crisp', key: 'style.pixel' },
];

const TINTS: TintId[] = ['none', 'violet', 'cyan', 'pink', 'white'];
const MOTIONS: MotionId[] = ['float', 'pulse', 'sparkle', 'pop'];
const PLATFORMS = ['stream', 'emotes', 'discord', 'whatsapp', 'telegram', 'imessage'] as const;

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setReduced(media.matches);
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, []);
  return reduced;
}

function Hero() {
  const { t } = useLocale();
  const reduced = useReducedMotion();

  const onMove = (event: MouseEvent<HTMLElement>) => {
    if (reduced) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    event.currentTarget.style.setProperty('--mx', `${68 + (px - 0.5) * 8}%`);
    event.currentTarget.style.setProperty('--my', `${42 + (py - 0.5) * 8}%`);
  };

  const onCtaMove = (event: MouseEvent<HTMLAnchorElement>) => {
    if (reduced) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const length = Math.hypot(dx, dy) || 1;
    const mag = Math.min(4, length / 16);
    event.currentTarget.style.transform = `translate(${(dx / length) * mag}px, ${(dy / length) * mag}px)`;
  };

  return (
    <section className="hero" onMouseMove={onMove}>
      <div className="hero-copy">
        <p className="eyebrow rise d1">{t('hero.eyebrow')}</p>
        <h1 className="rise d2">
          {t('hero.line1')}
          <br />
          {t('hero.line2')} <span className="grad-word">{t('hero.accent')}</span>
        </h1>
        <p className="lede rise d3">{t('hero.lede')}</p>
        <div className="hero-actions rise d4">
          <a
            className="btn-primary"
            href="#studio"
            onMouseMove={onCtaMove}
            onMouseLeave={(event) => {
              event.currentTarget.style.transform = '';
            }}
          >
            {t('hero.cta')}
          </a>
          <p className="brand-line">{t('hero.line')}</p>
        </div>
      </div>
      <div className="hero-mark rise d2">
        <KineticMark />
      </div>
    </section>
  );
}

function Craft() {
  const { t } = useLocale();
  const { rawUrl, edgeUrl, previewUrl } = useAlchemy();
  const cards = [
    { title: t('craft.imageTitle'), body: t('craft.imageBody'), url: rawUrl },
    { title: t('craft.edgeTitle'), body: t('craft.edgeBody'), url: edgeUrl },
    { title: t('craft.motionTitle'), body: t('craft.motionBody'), url: previewUrl },
    { title: t('craft.readyTitle'), body: t('craft.readyBody'), url: previewUrl },
  ];
  return (
    <section className="band" id="craft">
      <div className="wrap">
        <p className="eyebrow">{t('craft.eyebrow')}</p>
        <h2>{t('craft.title')}</h2>
        <div className="craft-grid">
          {cards.map((card) => (
            <article key={card.title} className="panel craft-card">
              <div className="checker mini-preview">
                {card.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={card.url} alt="" />
                ) : null}
              </div>
              <h3>{card.title}</h3>
              <p>{card.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function AlchemyStudio() {
  const { t } = useLocale();
  const alchemy = useAlchemy();
  const [dragOver, setDragOver] = useState(false);
  return (
    <section className="band" id="studio">
      <div className="wrap">
        <p className="eyebrow">{t('studio.eyebrow')}</p>
        <h2>{t('studio.title')}</h2>
        <p className="section-lede">{t('studio.lede')}</p>
        <div className="studio-layout">
          <div className="preview-sticky">
            <div className="checker preview-stage" aria-busy={alchemy.status === 'working'}>
              {alchemy.previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  className={`preview-sticker motion-${alchemy.settings.motion}`}
                  src={alchemy.previewUrl}
                  alt={t('studio.preview')}
                />
              ) : (
                <p className="preview-wait">{t('studio.working')}</p>
              )}
            </div>
            <p className="status-line" role="status">
              {alchemy.error
                ? alchemy.error
                : alchemy.status === 'working'
                  ? t('studio.working')
                  : alchemy.previewUrl
                    ? t('studio.ready')
                    : t('studio.working')}
            </p>
            <p className="using-line">
              {t('studio.using')} {alchemy.sourceLabel}
            </p>
          </div>
          <div className="controls">
            <label
              className={dragOver ? 'dropzone is-over' : 'dropzone'}
              onDragOver={(event) => {
                event.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragOver(false);
                const file = event.dataTransfer.files[0];
                if (file) void alchemy.loadFile(file);
              }}
            >
              <span>{t('studio.drop')}</span>
              <span className="hint">{t('studio.dropHint')}</span>
              <input
                className="file-input"
                type="file"
                accept="image/png,image/webp,image/jpeg,image/*"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = '';
                  if (file) void alchemy.loadFile(file);
                }}
              />
            </label>
            <p className="consent">{t('studio.consent')}</p>
            <fieldset>
              <legend>{t('studio.samples')}</legend>
              <div className="sample-row">
                {SAMPLE_ORDER.map((id: SampleId) => (
                  <button
                    key={id}
                    type="button"
                    className="sample-button"
                    aria-pressed={alchemy.activeSample === id}
                    onClick={() => void alchemy.loadSample(id)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className="sample-art"
                      alt=""
                      src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(SAMPLES[id].svg)}`}
                    />
                    <span>{SAMPLES[id].name}</span>
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>{t('studio.style')}</legend>
              <div className="style-grid" role="radiogroup" aria-label={t('studio.style')}>
                {STYLES.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    role="radio"
                    aria-checked={alchemy.settings.style === style.id}
                    className={`style-button style-${style.id}`}
                    onClick={() => alchemy.pickStyle(style.id)}
                  >
                    <span className="style-swatch" aria-hidden="true" />
                    <span>
                      <strong>{style.name}</strong>
                      <small>{t(style.key)}</small>
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="slider">
              <span>
                {t('studio.outline')} <b>{alchemy.settings.outline}</b>
              </span>
              <input
                type="range"
                min={0}
                max={28}
                value={alchemy.settings.outline}
                onChange={(event) => alchemy.setOutline(Number(event.target.value))}
              />
            </label>
            <label className="slider">
              <span>
                {t('studio.glow')} <b>{alchemy.settings.glow}</b>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={alchemy.settings.glow}
                onChange={(event) => alchemy.setGlow(Number(event.target.value))}
              />
            </label>
            <fieldset>
              <legend>{t('studio.tint')}</legend>
              <div className="chip-row" role="radiogroup" aria-label={t('studio.tint')}>
                {TINTS.map((tint) => (
                  <button
                    key={tint}
                    type="button"
                    role="radio"
                    aria-checked={alchemy.settings.tint === tint}
                    className={`chip tint-${tint}`}
                    onClick={() => alchemy.setTint(tint)}
                  >
                    {t(`tint.${tint}`)}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="field">
              <span>{t('studio.caption')}</span>
              <input
                type="text"
                maxLength={28}
                value={alchemy.settings.caption}
                placeholder={t('studio.captionPlaceholder')}
                onChange={(event) => alchemy.setCaption(event.target.value)}
              />
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={alchemy.settings.stamp}
                onChange={(event) => alchemy.setStamp(event.target.checked)}
              />
              <span>
                <strong>{t('studio.stamp')}</strong>
                <small>{t('studio.stampNote')}</small>
              </span>
            </label>
            <fieldset>
              <legend>{t('studio.motion')}</legend>
              <div className="chip-row" role="radiogroup" aria-label={t('studio.motion')}>
                {MOTIONS.map((motion) => (
                  <button
                    key={motion}
                    type="button"
                    role="radio"
                    aria-checked={alchemy.settings.motion === motion}
                    className="chip"
                    onClick={() => alchemy.setMotion(motion)}
                  >
                    {t(`motion.${motion}`)}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="export-row">
              <button type="button" className="btn-primary" onClick={() => void alchemy.downloadPack()} disabled={!alchemy.previewUrl}>
                {alchemy.status === 'working' ? t('studio.working') : t('studio.download')}
              </button>
              <button type="button" className="btn-quiet" onClick={() => void alchemy.downloadStill('image/png')} disabled={!alchemy.previewUrl}>
                {t('studio.png')}
              </button>
              <button type="button" className="btn-quiet" onClick={() => void alchemy.downloadStill('image/webp')} disabled={!alchemy.previewUrl}>
                {t('studio.webp')}
              </button>
              <button type="button" className="btn-quiet" onClick={() => alchemy.downloadOverlay()} disabled={!alchemy.overlayHtml}>
                {t('studio.overlay')}
              </button>
              <button type="button" className="btn-quiet" onClick={() => void alchemy.copyOverlay()} disabled={!alchemy.overlayHtml}>
                {alchemy.copied ? t('studio.copied') : t('studio.copy')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Platforms() {
  const { t } = useLocale();
  const { previewUrl } = useAlchemy();
  const [featured, setFeatured] = useState<(typeof PLATFORMS)[number]>('stream');
  const art = previewUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={previewUrl} alt="" />
  ) : null;
  return (
    <section className="band" id="everywhere">
      <div className="wrap">
        <p className="eyebrow">{t('platforms.eyebrow')}</p>
        <h2>{t('platforms.title')}</h2>
        <p className="section-lede">{t('platforms.lede')}</p>
        <div className="chip-row platform-switch" role="radiogroup" aria-label={t('platforms.switch')}>
          {PLATFORMS.map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={featured === id}
              className="chip"
              onClick={() => {
                setFeatured(id);
                document.getElementById(`platform-${id}`)?.scrollIntoView({ block: 'nearest' });
              }}
            >
              {t(`platforms.${id}`)}
            </button>
          ))}
        </div>
        <div className="platform-grid">
          <article id="platform-stream" className={featured === 'stream' ? 'panel surface is-featured span-2' : 'panel surface span-2'}>
            <header><h3>{t('platforms.stream')}</h3></header>
            <div className="stream-mock">
              <span className="live-pill">{t('stage.live')}</span>
              <div className="stream-sticker">{art}</div>
              <div className="mock-chat">
                <p><b>{t('platforms.you')}</b> {t('platforms.chatLine')}</p>
              </div>
            </div>
          </article>
          <article id="platform-emotes" className={featured === 'emotes' ? 'panel surface is-featured span-2' : 'panel surface span-2'}>
            <header>
              <h3>{t('platforms.emotes')}</h3>
              <span>{t('platforms.actual')}</span>
            </header>
            <div className="emote-row">
              {[112, 56, 28].map((size) => (
                <figure key={size}>
                  <div className="checker emote-box" style={{ width: size, height: size }}>
                    {art}
                  </div>
                  <figcaption>{size}px</figcaption>
                </figure>
              ))}
            </div>
          </article>
          <article id="platform-discord" className={featured === 'discord' ? 'panel surface is-featured' : 'panel surface'}>
            <header><h3>{t('platforms.discord')}</h3></header>
            <div className="chat-row">
              <span className="avatar" aria-hidden="true" />
              <div>
                <b>{t('platforms.you')}</b>
                <p>{t('platforms.chatLine')}</p>
                <div className="chat-emoji">{art}</div>
                <div className="chat-sticker">{art}</div>
              </div>
            </div>
          </article>
          <article id="platform-whatsapp" className={featured === 'whatsapp' ? 'panel surface is-featured' : 'panel surface'}>
            <header><h3>{t('platforms.whatsapp')}</h3></header>
            <div className="bubble-col end">
              <p className="bubble">{t('platforms.look')}</p>
              <div className="chat-sticker">{art}</div>
            </div>
          </article>
          <article id="platform-telegram" className={featured === 'telegram' ? 'panel surface is-featured' : 'panel surface'}>
            <header><h3>{t('platforms.telegram')}</h3></header>
            <div className="bubble-col">
              <p className="bubble">{t('platforms.look')}</p>
              <div className="chat-sticker">{art}</div>
            </div>
          </article>
          <article id="platform-imessage" className={featured === 'imessage' ? 'panel surface is-featured' : 'panel surface'}>
            <header><h3>{t('platforms.imessage')}</h3></header>
            <div className="bubble-col end">
              <p className="bubble imessage">{t('platforms.look')}</p>
              <div className="chat-sticker">{art}</div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function ReactStage() {
  const { t } = useLocale();
  const { previewUrl, settings, overlayHtml } = useAlchemy();
  const reduced = useReducedMotion();
  const [hit, setHit] = useState(0);
  const [eventName, setEventName] = useState<'idle' | 'chat' | 'sub' | 'raid' | 'voice'>('idle');
  const [line, setLine] = useState(t('stage.idle'));
  const [meter, setMeter] = useState(12);

  useEffect(() => {
    setLine(t('stage.idle'));
  }, [t]);

  const stateLabel =
    eventName === 'raid' ? t('stage.hype') : eventName === 'sub' ? t('stage.celebration') : eventName === 'voice' ? t('stage.calm') : t('stage.ambient');

  const fire = (name: 'chat' | 'sub' | 'raid' | 'voice', label: string) => {
    setEventName(name);
    setLine(label);
    setHit((value) => value + 1);
    if (name === 'voice') {
      setMeter(100);
      window.setTimeout(() => setMeter(18), reduced ? 0 : 900);
    }
    const frame = document.getElementById('overlay-frame') as HTMLIFrameElement | null;
    frame?.contentWindow?.postMessage({ source: 'stix-magic', event: name, label }, '*');
  };

  return (
    <section className="band" id="stage">
      <div className="wrap">
        <p className="eyebrow">{t('stage.eyebrow')}</p>
        <h2>{t('stage.title')}</h2>
        <p className="section-lede">{t('stage.lede')}</p>
        <div className="stage-toolbar">
          <button type="button" className="btn-quiet" onClick={() => fire('chat', t('stage.chatLine'))}>{t('stage.chat')}</button>
          <button type="button" className="btn-quiet" onClick={() => fire('sub', t('stage.subLine'))}>{t('stage.sub')}</button>
          <button type="button" className="btn-quiet" onClick={() => fire('raid', t('stage.raidLine'))}>{t('stage.raid')}</button>
          <button type="button" className="btn-quiet" onClick={() => fire('voice', t('stage.voiceLine'))}>{t('stage.voice')}</button>
          <span className="state-pill" data-state={eventName}>{stateLabel}</span>
        </div>
        <div className={`stage-frame is-${eventName}`} data-testid="stage-frame">
          <span className="live-pill">{t('stage.live')}</span>
          <div className="voice-meter" aria-hidden="true"><span style={{ width: `${meter}%` }} /></div>
          <div key={hit} className={hit && !reduced ? 'stage-pop' : 'stage-still'}>
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className={`stage-sticker motion-${settings.motion}`} src={previewUrl} alt={t('studio.preview')} />
            ) : null}
            {eventName === 'raid' && !reduced && previewUrl
              ? [0, 1].map((copy) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={copy} className="stage-sticker echo" src={previewUrl} alt="" style={{ animationDelay: `${copy * 80}ms` }} />
                ))
              : null}
          </div>
          <div className="ticker" data-testid="stage-ticker">
            <span className="live-pill">{stateLabel}</span>
            <span>{line}</span>
          </div>
        </div>
        <p className="sr-only" aria-live="polite">{line}</p>
        <div className="panel obs-panel">
          <h3>{t('stage.obs')}</h3>
          <p>{t('stage.obsHelp')}</p>
          {overlayHtml ? (
            <iframe id="overlay-frame" title={t('stage.overlayTitle')} sandbox="allow-scripts" srcDoc={overlayHtml} />
          ) : null}
        </div>
      </div>
    </section>
  );
}

function MagicFooter() {
  const { t } = useLocale();
  return (
    <footer className="magic-footer">
      <Wordmark size={18} />
      <p>{t('footer.family')}</p>
      <p className="footer-note">{t('footer.note')}</p>
      <nav aria-label="Stix Magic">
        <a href="/packs">{t('nav.packs')}</a>
        <a href="/gallery">{t('nav.gallery')}</a>
        <a href="/dashboard">{t('nav.reactions')}</a>
      </nav>
    </footer>
  );
}

export function HomeExperience() {
  useEffect(() => {
    const hour = new Date().getHours();
    document.documentElement.classList.toggle('stix-night', hour >= 20 || hour < 6);
  }, []);

  return (
    <AlchemyProvider>
      <div className="magic">
        <Hero />
        <Craft />
        <AlchemyStudio />
        <Platforms />
        <ReactStage />
        <MagicFooter />
      </div>
    </AlchemyProvider>
  );
}
