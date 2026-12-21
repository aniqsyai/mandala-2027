import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type JSX,
  type ReactNode,
} from 'react';
import { CATEGORY_BY_ID, PRESET_LABEL_BY_ID } from '../shared/catalog';
import { THEMES } from '../shared/themes';
import type { CategoryId, ThemeId } from '../shared/types';
import { bm } from './bm';
import { en, type Locale, type TranslationDict } from './en';

export type { Locale, TranslationDict } from './en';

export const LOCALE_STORAGE_KEY = 'mandala-2027-locale';

export const TRANSLATIONS: Record<Locale, TranslationDict> = { en, bm };

export interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: TranslationDict;
  getCategoryLabel: (id: CategoryId) => string;
  getCategoryShortLabel: (id: CategoryId) => string;
  getPresetLabel: (presetId: string) => string;
  getThemeName: (id: ThemeId) => string;
  getThemeTagline: (id: ThemeId) => string;
  translateExampleText: (text: string, presetId: string | null) => string;
}

function loadLocaleFromStorage(): Locale {
  if (typeof window === 'undefined') {
    return 'en';
  }
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return stored === 'bm' ? 'bm' : 'en';
  } catch {
    return 'en';
  }
}

function saveLocaleToStorage(locale: Locale): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

function makeHelpers(locale: Locale) {
  const t = TRANSLATIONS[locale];
  return {
    t,
    getCategoryLabel: (id: CategoryId): string =>
      t.categories[id]?.label ?? CATEGORY_BY_ID.get(id)?.label ?? id,
    getCategoryShortLabel: (id: CategoryId): string =>
      t.categories[id]?.shortLabel ?? CATEGORY_BY_ID.get(id)?.shortLabel ?? id,
    getPresetLabel: (presetId: string): string =>
      t.presets[presetId] ?? PRESET_LABEL_BY_ID.get(presetId) ?? presetId,
    getThemeName: (id: ThemeId): string =>
      t.themes[id]?.name ?? THEMES[id]?.name ?? id,
    getThemeTagline: (id: ThemeId): string =>
      t.themes[id]?.tagline ?? THEMES[id]?.tagline ?? '',
    translateExampleText: (text: string, presetId: string | null): string => {
      if (presetId && t.presets[presetId]) {
        return t.presets[presetId];
      }
      return t.exampleCustom[text] ?? text;
    },
  };
}

const DEFAULT_VALUE: I18nContextValue = {
  locale: 'en',
  setLocale: () => {},
  toggleLocale: () => {},
  ...makeHelpers('en'),
};

const I18nContext = createContext<I18nContextValue>(DEFAULT_VALUE);

export function I18nProvider({ children }: { children: ReactNode }): JSX.Element {
  const [locale, setLocaleState] = useState<Locale>(loadLocaleFromStorage);

  useEffect(() => {
    saveLocaleToStorage(locale);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale === 'bm' ? 'ms' : 'en';
    }
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => (prev === 'en' ? 'bm' : 'en'));
  }, []);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      ...makeHelpers(locale),
    }),
    [locale, setLocale, toggleLocale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
