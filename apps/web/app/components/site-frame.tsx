'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { useLocale } from './locale';
import { Wordmark } from './wordmark';

function LanguageToggle() {
  const { locale, setLocale, t } = useLocale();
  return (
    <div className="lang-toggle" role="group" aria-label={t('lang.label')}>
      <button type="button" aria-pressed={locale === 'en'} onClick={() => setLocale('en')}>
        {t('lang.en')}
      </button>
      <button type="button" aria-pressed={locale === 'es'} onClick={() => setLocale('es')}>
        {t('lang.es')}
      </button>
    </div>
  );
}

export function SiteFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const home = pathname === '/';
  const { t } = useLocale();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const marketing = [
    { href: '#everywhere', label: t('nav.everywhere') },
    { href: '#craft', label: t('nav.craft') },
    { href: '#studio', label: t('nav.studio') },
    { href: '#stage', label: t('nav.stage') },
  ];

  return (
    <div className={home ? 'magic-root' : 'app-root'}>
      <a className="skip-link" href="#main-content">
        {t('meta.skip')}
      </a>
      <header className="site-header">
        <a className="brand-lockup" href="/" aria-label="Stix Magic">
          {/* Official keyed mark. Data URLs and this raster are not served through next/image. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="brand-icon" src="/brand/icon-192.png" alt="" width={36} height={36} />
          <Wordmark />
        </a>
        <nav className="site-nav" aria-label="Stix Magic">
          {home
            ? marketing.map((item) => (
                <a key={item.href} href={item.href}>
                  {item.label}
                </a>
              ))
            : (
              <>
                <Link href="/">{t('nav.home')}</Link>
                <a href="/#studio">{t('nav.studio')}</a>
                <Link href="/packs">{t('nav.packs')}</Link>
                <Link href="/gallery">{t('nav.gallery')}</Link>
                <Link href="/dashboard">{t('nav.reactions')}</Link>
              </>
            )}
        </nav>
        <div className="header-tools">
          <LanguageToggle />
          {home ? (
            <a className="btn-quiet header-cta" href="#studio">
              {t('nav.studio')}
            </a>
          ) : null}
          <button
            type="button"
            className="menu-button"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? t('nav.close') : t('nav.menu')}
          </button>
        </div>
      </header>
      {open ? (
        <div id="site-menu" className="site-menu">
          {home
            ? marketing.map((item) => (
                <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
                  {item.label}
                </a>
              ))
            : (
              <>
                <Link href="/" onClick={() => setOpen(false)}>{t('nav.home')}</Link>
                <a href="/#studio">{t('nav.studio')}</a>
                <Link href="/packs">{t('nav.packs')}</Link>
                <Link href="/gallery">{t('nav.gallery')}</Link>
                <Link href="/dashboard">{t('nav.reactions')}</Link>
              </>
            )}
        </div>
      ) : null}
      <main id="main-content" className={home ? 'magic-main' : 'app-main'}>
        {children}
      </main>
      {home ? null : (
        <footer className="site-footer">
          <p>{t('footer.family')}</p>
          <p className="footer-note">{t('footer.note')}</p>
        </footer>
      )}
    </div>
  );
}
