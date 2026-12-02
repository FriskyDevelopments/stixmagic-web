'use client';
/* eslint-disable @next/next/no-img-element -- blob URLs from the canvas pipeline */

import type { MotionId, StageEvent } from './alchemy/motion';
import type { Copy } from './i18n';
import { StreamStage } from './stage';

export function PlatformSwitcher({
  text,
  url,
  motion,
  readable,
  onFire
}: {
  text: Copy;
  url: string | null;
  motion: MotionId;
  readable: boolean | null;
  onFire?: (event: StageEvent) => void;
}) {
  return (
    <section className="bento" id="platforms" aria-label={text.everywhere}>
      <article className="bento-stream" id="reacts">
        <p className="kicker">{text.stream}</p>
        <StreamStage text={text} url={url} motion={motion} label={text.reactsTitle} onFire={onFire} />
      </article>
      <article className="bento-emotes">
        <p className="kicker">{text.emotes}</p>
        <div className="emote-chat">
          <EmoteLine url={url} size={112} label="112" />
          <EmoteLine url={url} size={56} label="56" />
          <EmoteLine url={url} size={28} label="28 px" />
        </div>
        <p className="hint">{readable === false ? text.hardToRead : text.emoteNote}</p>
      </article>
      <div className="bento-chats">
        <ChatCard name={text.discord} kind="discord" url={url} motion={motion} />
        <ChatCard name={text.whatsapp} kind="wa" url={url} motion={motion} />
        <ChatCard name={text.telegram} kind="tg" url={url} motion={motion} />
        <ChatCard name={text.imessage} kind="im" url={url} motion={motion} />
      </div>
    </section>
  );
}

function EmoteLine({ url, size, label }: { url: string | null; size: number; label: string }) {
  return (
    <div className="emote-line">
      <span className="emote-name">chat</span>
      {url ? <img src={url} alt="" width={size} height={size} /> : <span className="emote-hole" style={{ width: size, height: size }} />}
      <span className="emote-size">{label}</span>
    </div>
  );
}

function ChatCard({
  name,
  kind,
  url,
  motion
}: {
  name: string;
  kind: string;
  url: string | null;
  motion: MotionId;
}) {
  return (
    <article className={`chat-card chat-${kind}`}>
      <p className="kicker">{name}</p>
      <div className={`bubble bubble-${kind}`}>
        {url ? <img className={`motion-${motion}`} src={url} alt="" /> : null}
      </div>
    </article>
  );
}
