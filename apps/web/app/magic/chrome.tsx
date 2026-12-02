'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import './magic.css';
import { useLang } from './use-lang';

function isWide(path: string) {
  const bare = path.replace(/\/$/, '') || '/';
  return bare === '/' || bare === '/studio';
}

export function MagicChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const wide = isWide(pathname);
  const { lang, text, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const studio = pathname.replace(/\/$/, '') === '/studio';

  return (
    <div className="magic">
      <a className="skip" href="#main-content">
        {text.skip}
      </a>
      <header className="magic-header">
        <Link href="/" className="brand" aria-label="Stix Magic" onClick={() => setOpen(false)}>
          <Image src="/brand/icon-tile.png" alt="" width={36} height={36} priority />
          <span className="wm" aria-hidden="true">
            STIX <i>MΛGIC</i>
          </span>
        </Link>
        <div className="header-tools">
          <nav id="site-nav" className={open ? 'magic-nav is-open' : 'magic-nav'} aria-label="Stix Magic">
            <Link href="/studio" aria-current={studio ? 'page' : undefined} onClick={() => setOpen(false)}>
              {text.navStudio}
            </Link>
            <Link href="/#how" onClick={() => setOpen(false)}>
              {text.navHow}
            </Link>
            <Link href="/#reacts" onClick={() => setOpen(false)}>
              {text.navReacts}
            </Link>
            <Link href="/#platforms" onClick={() => setOpen(false)}>
              {text.navPlatforms}
            </Link>
            <Link href="/packs" onClick={() => setOpen(false)}>
              {text.navLibrary}
            </Link>
          </nav>
          <div className="lang-toggle" role="group" aria-label={text.langLabel}>
            <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
              EN
            </button>
            <button type="button" aria-pressed={lang === 'es'} onClick={() => setLang('es')}>
              ES
            </button>
          </div>
          <button
            type="button"
            className="btn-ghost menu-button"
            aria-expanded={open}
            aria-controls="site-nav"
            onClick={() => setOpen((value) => !value)}
          >
            {text.navMenu}
          </button>
        </div>
      </header>
      <main id="main-content" className={wide ? undefined : 'relative z-10 mx-auto w-full max-w-6xl px-6 pb-16 pt-6'}>
        {children}
      </main>
      <footer className="magic-footer">
        <p>{text.family}</p>
        <p>
          <Link href="/dashboard">{text.groupReactions}</Link>
        </p>
      </footer>
    </div>
  );
}
