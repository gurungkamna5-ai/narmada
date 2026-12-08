import { useCallback, useState } from 'react';
import { TRANSLATIONS } from '@/data/translations';
import type { Language } from '@/types';

const LANG_KEY = 'narmada_language_v1';

export function useLanguage() {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === 'hi' ? 'hi' : 'en';
  });

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => {
      const next: Language = prev === 'en' ? 'hi' : 'en';
      localStorage.setItem(LANG_KEY, next);
      return next;
    });
  }, []);

  const setLang = useCallback((lang: Language) => {
    localStorage.setItem(LANG_KEY, lang);
    setLanguage(lang);
  }, []);

  return {
    language,
    toggleLanguage,
    setLanguage: setLang,
    t: TRANSLATIONS[language],
  };
}
