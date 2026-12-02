import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Studio } from '../magic/studio';

export const metadata: Metadata = {
  title: 'Studio',
  description: 'Cut, style, and export a sticker on this device. The same image previews on stream, emotes, and chat.'
};

export default function StudioPage() {
  return (
    <Suspense fallback={<p className="studio-wrap">Getting ready…</p>}>
      <Studio />
    </Suspense>
  );
}
