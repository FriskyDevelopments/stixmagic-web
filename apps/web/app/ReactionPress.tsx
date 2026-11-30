'use client';

import { useState } from 'react';
import art from './howl.webp';

const stickers = [
  { name: 'Howl', reply: 'The pack is here. 🐾' },
  { name: 'Spark', reply: 'That idea deserves a spotlight. ✨' },
  { name: 'Encore', reply: 'One more track for the room. 🎧' }
];

export default function ReactionPress() {
  const [sent, setSent] = useState<{ index: number; count: number } | null>(null);
  function send(index: number) {
    setSent(previous => ({ index, count: (previous?.count ?? 0) + 1 }));
  }
  return <section className="press" aria-label="Interactive sticker sheet">
    <div className="press-head"><span>STIXMΛGIC ORIGINALS</span><span>STICKER SHEET</span></div>
    <div className="sheet">
      <button className="die pup" onClick={() => send(0)} aria-label="Send Howl sticker">
        <span className="pup-cut" style={{ backgroundImage: 'url(' + art.src + ')' }} />
        <span className="bubble" aria-hidden="true">awooo!</span>
      </button>
      <button className="die spark" onClick={() => send(1)} aria-label="Send Spark sticker"><span aria-hidden="true">✷</span></button>
      <button className="die encore" onClick={() => send(2)} aria-label="Send Encore sticker"><span aria-hidden="true">AGAIN!</span></button>
    </div>
    <div className="press-output" role="status" aria-live="polite" aria-atomic="true">
      {sent ? <div key={sent.count} className="reply"><small>{stickers[sent.index].name} sent · Preview reply</small><strong>{stickers[sent.index].reply}</strong></div>
        : <div><small>Reaction preview</small><strong>Tap a sticker to send it.</strong></div>}
    </div>
  </section>;
}
