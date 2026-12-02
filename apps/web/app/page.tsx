import type { Metadata } from 'next';
import { Landing } from './magic/landing';

export const metadata: Metadata = {
  title: 'Stix Magic — Make it here. Have it everywhere.',
  description:
    'Pick a style and the magic happens. Living stickers, emotes, and stream overlays, made on your device and ready for every chat.'
};

export default function HomePage() {
  return <Landing />;
}
