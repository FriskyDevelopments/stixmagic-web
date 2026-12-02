'use client';

import { useEffect, useState } from 'react';
import { copy, type Lang } from './i18n';

const STORAGE_KEY = 'stix-lang';
const listeners = new Set<(lang: Lang) => void>();
let current: Lang = 'en';

function readLang(): Lang {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'es') return saved;
  } catch {
    /* private mode */
  }
  const language = window.navigator.language.toLowerCase();
  if (language.startsWith('en')) return 'en';
  if (language.startsWith('es')) return 'es';
  return 'es';
}

function applyLang(lang: Lang) {
  current = lang;
  document.documentElement.lang = lang;
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* ignore */
  }
  listeners.forEach((listener) => listener(lang));
}

export function useLang() {
  const [lang, setLangState] = useState<Lang>(current);
  useEffect(() => {
    const listener = (next: Lang) => setLangState(next);
    listeners.add(listener);
    const initial = readLang();
    setLangState(initial);
    if (initial !== current) applyLang(initial);
    else document.documentElement.lang = initial;
    return () => {
      listeners.delete(listener);
    };
  }, []);
  return {
    lang,
    text: copy[lang],
    setLang: (next: Lang) => applyLang(next)
  };
}
