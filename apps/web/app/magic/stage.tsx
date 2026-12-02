'use client';
/* eslint-disable @next/next/no-img-element -- blob URLs from the canvas pipeline */

import { useEffect, useState } from 'react';
import type { MotionId, StageEvent } from './alchemy/motion';
import type { Copy } from './i18n';

const LINES: Record<StageEvent, keyof Copy> = {
  chat: 'chatLine',
  sub: 'subLine',
  raid: 'raidLine',
  voice: 'voiceLine'
};

export function StreamStage({
  text,
  url,
  motion,
  label,
  onFire
}: {
  text: Copy;
  url: string | null;
  motion: MotionId;
  label: string;
  onFire?: (event: StageEvent) => void;
}) {
  const [line, setLine] = useState(text.stageQuiet);
  const [log, setLog] = useState<string[]>([text.stageQuiet]);
  const [burst, setBurst] = useState(0);
  const [level, setLevel] = useState(0);

  useEffect(() => {
    setLine(text.stageQuiet);
    setLog([text.stageQuiet]);
  }, [text.stageQuiet]);

  useEffect(() => {
    if (level <= 0) return;
    const id = window.setTimeout(() => setLevel((value) => Math.max(0, value - 0.12)), 140);
    return () => window.clearTimeout(id);
  }, [level]);

  function fire(event: StageEvent) {
    const next = text[LINES[event]];
    setLine(next);
    setLog((items) => [next, ...items].slice(0, 4));
    setBurst((value) => value + 1);
    if (event === 'voice') setLevel(1);
    onFire?.(event);
  }

  return (
    <div className="stage">
      <div className="stage-frame stream-mock">
        <div className="cam-safe" aria-hidden="true" />
        {level > 0 ? (
          <div className="meter" aria-hidden="true">
            {Array.from({ length: 8 }, (_, index) => (
              <i key={index} style={{ height: `${Math.max(6, level * (12 + index * 6))}px` }} />
            ))}
          </div>
        ) : null}
        <div className="chat-log" aria-hidden="true">
          {log.map((item, index) => (
            <span key={`${item}-${index}`}>{item}</span>
          ))}
        </div>
        <div className="cam-frame">
          {url ? (
            <img
              key={burst}
              className={`stage-sticker motion-${motion} ${burst ? 'burst' : ''}`}
              src={url}
              alt=""
            />
          ) : null}
        </div>
        <p className="ticker" role="status">
          {line}
        </p>
      </div>
      <div className="event-row">
        <button type="button" className="btn-ghost" onClick={() => fire('chat')}>
          {text.chat}
        </button>
        <button type="button" className="btn-ghost" onClick={() => fire('sub')}>
          {text.sub}
        </button>
        <button type="button" className="btn-ghost" onClick={() => fire('raid')}>
          {text.raid}
        </button>
        <button type="button" className="btn-ghost" onClick={() => fire('voice')}>
          {text.voice}
        </button>
      </div>
      <p className="sr-only">{label}</p>
    </div>
  );
}
