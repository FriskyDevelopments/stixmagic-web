import type { Metadata } from 'next';
import { IBM_Plex_Mono, Inter } from 'next/font/google';
import { MagicChrome } from './magic/chrome';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap'
});

const plex = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-plex',
  display: 'swap'
});

export const metadata: Metadata = {
  title: {
    default: 'Stix Magic',
    template: '%s · Stix Magic'
  },
  description: 'Pick a style and the magic happens. Living stickers, emotes, and stream overlays.'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={plex.variable}>
      <body className={inter.className}>
        <MagicChrome>{children}</MagicChrome>
      </body>
    </html>
  );
}
