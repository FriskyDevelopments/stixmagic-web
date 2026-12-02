'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { loadImage, renderSticker } from './alchemy/render-client';
import { sampleUrl } from './alchemy/samples';
import { STYLE_DEFAULTS, STYLES } from './alchemy/style';
import { setPendingFile } from './handoff';
import { STYLE_COPY } from './i18n';
import { StreamStage } from './stage';
import { useLang } from './use-lang';

export function Landing() {
  const { lang, text } = useLang();
  const router = useRouter();
  const [demoUrl, setDemoUrl] = useState<string | null>(null);
  const canvases = useRef<Array<HTMLCanvasElement | null>>([]);

  useEffect(() => {
    const onDrag = (event: DragEvent) => event.preventDefault();
    const onDrop = (event: DragEvent) => {
      event.preventDefault();
      const file = event.dataTransfer?.files?.[0];
      if (!file || !file.type.startsWith('image/')) return;
      setPendingFile(file);
      router.push('/studio');
    };
    window.addEventListener('dragover', onDrag);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('dragover', onDrag);
      window.removeEventListener('drop', onDrop);
    };
  }, [router]);

  useEffect(() => {
    let cancel = false;
    const created: string[] = [];
    void (async () => {
      try {
        const image = await loadImage(sampleUrl('nova'));
        if (cancel) return;
        for (let index = 0; index < STYLES.length; index += 1) {
          const style = STYLES[index];
          const rendered = await renderSticker(image, {
            style: style.id,
            tint: '#9d7dff',
            caption: '',
            stamp: false,
            ...STYLE_DEFAULTS[style.id]
          });
          created.push(rendered.url);
          if (cancel) return;
          if (style.id === 'die-cut') setDemoUrl(rendered.url);
          const canvas = canvases.current[index];
          const ctx = canvas?.getContext('2d');
          if (canvas && ctx) {
            canvas.width = rendered.canvas.width;
            canvas.height = rendered.canvas.height;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(rendered.canvas, 0, 0);
          }
          if (style.id !== 'die-cut') URL.revokeObjectURL(rendered.url);
        }
      } catch {
        /* the studio still opens if a sample fails to paint here */
      }
    })();
    return () => {
      cancel = true;
      created.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow rise">{text.eyebrow}</p>
          <h1 className="display rise d1">
            {text.heroA}
            <br />
            {text.heroB} <em>{text.heroEm}</em>
          </h1>
          <p className="lede rise d2">{text.lede}</p>
          <div className="hero-actions rise d3">
            <Link className="btn-primary" href="/studio">
              {text.apply}
            </Link>
            <p className="brand-line">{text.heroNote}</p>
          </div>
        </div>
        <div className="orb" aria-hidden="true">
          <div className="orb-aura" />
          <div className="orb-ring" />
          <div className="orb-mark">
            <Image src="/brand/icon-keyed.png" alt="" fill priority sizes="520px" />
          </div>
          <span className="spark" style={{ top: '8%', right: '18%' }} />
          <span className="spark b" style={{ top: '22%', right: '6%' }} />
          <span className="spark c" style={{ bottom: '18%', right: '14%' }} />
          <span className="spark" style={{ bottom: '12%', left: '16%' }} />
          <span className="spark b" style={{ top: '30%', left: '8%' }} />
          <span className="spark c" style={{ top: '14%', left: '22%' }} />
        </div>
      </section>

      <section className="section" id="how">
        <p className="eyebrow">○ △ ✧ ✦</p>
        <h2>{text.howTitle}</h2>
        <div className="steps">
          <article className="step">
            <h3>{text.stepImage}</h3>
            <p>{text.stepImageBody}</p>
          </article>
          <article className="step">
            <h3>{text.stepEdge}</h3>
            <p>{text.stepEdgeBody}</p>
          </article>
          <article className="step">
            <h3>{text.stepMotion}</h3>
            <p>{text.stepMotionBody}</p>
          </article>
          <article className="step">
            <h3>{text.stepReady}</h3>
            <p>{text.stepReadyBody}</p>
          </article>
        </div>
      </section>

      <section className="section" id="styles">
        <p className="eyebrow">{text.styles}</p>
        <h2>{text.stylesTitle}</h2>
        <p className="section-lede">{text.stylesLede}</p>
        <div className="style-grid">
          {STYLES.map((style, index) => (
            <button
              key={style.id}
              type="button"
              className="style-card"
              onClick={() => router.push(`/studio?style=${style.id}&sample=nova` as '/studio')}
            >
              <canvas ref={(node) => { canvases.current[index] = node; }} aria-hidden="true" />
              <h3>{style.name}</h3>
              <p>{STYLE_COPY[lang][style.id]}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="section" id="reacts">
        <p className="eyebrow">{text.navReacts}</p>
        <h2>{text.reactsTitle}</h2>
        <p className="section-lede">{text.reactsLede}</p>
        <StreamStage text={text} url={demoUrl} motion="float" label={text.reactsTitle} />
      </section>

      <section className="section" id="platforms">
        <p className="eyebrow">{text.navPlatforms}</p>
        <h2>{text.platformsTitle}</h2>
        <p className="section-lede">{text.platformsLede}</p>
        <div className="steps">
          <article className="step">
            <h3>{text.stream}</h3>
            <p>{text.surfaceStream}</p>
          </article>
          <article className="step">
            <h3>{text.emotes}</h3>
            <p>{text.surfaceEmote}</p>
          </article>
          <article className="step">
            <h3>Discord · WhatsApp</h3>
            <p>{text.surfaceDiscord}</p>
          </article>
          <article className="step">
            <h3>Telegram · iMessage</h3>
            <p>{text.surfaceTelegram}</p>
          </article>
        </div>
      </section>
    </>
  );
}
