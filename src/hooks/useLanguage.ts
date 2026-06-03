import { useState, useCallback } from 'react';
import { uz } from '../i18n/uz';
import { ru } from '../i18n/ru';

type Lang = 'uz' | 'ru';

const stored = (localStorage.getItem('lang') as Lang) || 'uz';

let globalLang: Lang = stored;
const listeners = new Set<() => void>();

export function useLanguage() {
  const [lang, setLangState] = useState<Lang>(globalLang);

  const setLang = useCallback((l: Lang) => {
    globalLang = l;
    localStorage.setItem('lang', l);
    listeners.forEach(fn => fn());
  }, []);

  useState(() => {
    const update = () => setLangState(globalLang);
    listeners.add(update);
    return () => listeners.delete(update);
  });

  const t = lang === 'uz' ? uz : ru;

  return { lang, setLang, t };
}
