import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_LOCALE, LOCALE_DIR, messages } from '../i18n/messages.js';

const STORAGE_KEY = 'path-chat-locale';
const LocaleContext = createContext(null);

function readStoredLocale() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === 'ar' || stored === 'en' ? stored : DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
}

export function LocaleProvider({ children }) {
  // Arabic is the default; the stored choice is only read on the client.
  const [locale, setLocaleState] = useState(readStoredLocale);
  const dir = LOCALE_DIR[locale];
  const t = messages[locale];

  // Keep the document direction and title in sync so logical utilities mirror
  // correctly and each language shows only its own brand name.
  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = dir;
    document.title = t.brand.name;

    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Storage can be unavailable in private browsing; the UI still works.
    }
  }, [locale, dir, t]);

  const setLocale = useCallback((next) => {
    if (next === 'ar' || next === 'en') {
      setLocaleState(next);
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((current) => (current === 'ar' ? 'en' : 'ar'));
  }, []);

  const value = useMemo(
    () => ({ locale, dir, t, setLocale, toggleLocale }),
    [locale, dir, t, setLocale, toggleLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const context = useContext(LocaleContext);

  if (!context) {
    throw new Error('useLocale must be used inside a LocaleProvider');
  }

  return context;
}
