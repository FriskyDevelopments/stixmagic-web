'use client';
/* eslint-disable @next/next/no-img-element -- blob URLs from the canvas pipeline */

import { useState, type KeyboardEvent } from 'react';
import type { MotionId } from './alchemy/motion';
import type { Copy } from './i18n';

const IDS = ['stream', 'emotes', 'discord', 'whatsapp', 'telegram', 'imessage'] as const;
type SurfaceId = (typeof IDS)[number];

const DETAIL: Record<SurfaceId, keyof Copy> = {
  stream: 'surfaceStream',
  emotes: 'surfaceEmote',
  discord: 'surfaceDiscord',
  whatsapp: 'surfaceWhatsapp',
  telegram: 'surfaceTelegram',
  imessage: 'surfaceImessage'
};

export function PlatformSwitcher({
  text,
  url,
  motion,
  readable
}: {
  text: Copy;
  url: string | null;
  motion: MotionId;
  readable: boolean | null;
}) {
  const [selected, setSelected] = useState<SurfaceId>('stream');
  const labels: Record<SurfaceId, string> = {
    stream: text.stream,
    emotes: text.emotes,
    discord: text.discord,
    whatsapp: text.whatsapp,
    telegram: text.telegram,
    imessage: text.imessage
  };

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = IDS.indexOf(selected);
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      setSelected(IDS[(index + 1) % IDS.length]);
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      setSelected(IDS[(index - 1 + IDS.length) % IDS.length]);
    }
  }

  return (
    <div>
      <div className="platform-grid" role="tablist" aria-label={text.everywhere} onKeyDown={onKeyDown}>
        {IDS.map((id) => (
          <button
            key={id}
            type="button"
            className="surface"
            role="tab"
            id={`surface-${id}`}
            aria-selected={selected === id}
            aria-controls="surface-detail"
            tabIndex={selected === id ? 0 : -1}
            onClick={() => setSelected(id)}
          >
            <p className="mono">{labels[id]}</p>
            <SurfaceBody id={id} url={url} motion={motion} />
          </button>
        ))}
      </div>
      <div id="surface-detail" role="tabpanel" aria-labelledby={`surface-${selected}`}>
        <p className="hint" style={{ marginTop: 12 }}>
          {text[DETAIL[selected]]}
        </p>
        {selected === 'emotes' && readable !== null ? (
          <p className="hint">{readable ? text.readable : text.hardToRead}</p>
        ) : null}
      </div>
    </div>
  );
}

function SurfaceBody({ id, url, motion }: { id: SurfaceId; url: string | null; motion: MotionId }) {
  if (!url) return <div className="surface-stage" />;
  if (id === 'stream') {
    return (
      <div className="surface-stage">
        <img className={`mini-sticker motion-${motion}`} src={url} alt="" />
      </div>
    );
  }
  if (id === 'emotes') {
    return (
      <div className="emote-row">
        <img src={url} alt="" width={112} height={112} />
        <img src={url} alt="" width={56} height={56} />
        <img src={url} alt="28 px" width={28} height={28} />
      </div>
    );
  }
  const bubble = id === 'whatsapp' ? 'wa' : id === 'telegram' ? 'tg' : id === 'imessage' ? 'im' : '';
  return (
    <div className="bubble-row">
      <div className={`bubble ${bubble}`}>
        <img className={`motion-${motion}`} src={url} alt="" />
      </div>
    </div>
  );
}
