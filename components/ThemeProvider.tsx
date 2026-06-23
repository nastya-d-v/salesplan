'use client';

import React, { createContext, useContext, useEffect, useLayoutEffect, useMemo } from 'react';
import { useStore } from '@/lib/store';
import { persistUiLocale, readLocaleFromPersistence } from '@/lib/syncPersistedLocale';

const themeAccentColors: Record<string, string> = {
  'blue': '#2563eb',
  'green': '#059669',
  'purple': '#7c3aed',
  'orange': '#ea580c',
  'red': '#dc2626',
  'pink': '#db2777',
  'teal': '#0d9488',
  'indigo': '#4f46e5',
  'light': '#2563eb',
  'dark': '#2563eb',
};

type ThemeContextValue = { theme: string; accentColor: string };
const ThemeContext = createContext<ThemeContextValue>({ theme: 'blue', accentColor: '#2563eb' });

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) return { theme: 'blue', accentColor: '#2563eb' };
  return ctx;
}

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useStore((state) => state.theme);
  const currentLanguage = useStore((state) => state.currentLanguage);
  const accentColor = themeAccentColors[theme] || themeAccentColors['blue'];
  const contextValue = useMemo(() => ({ theme, accentColor }), [theme, accentColor]);

  const themeBackgrounds: Record<string, string> = {
    'blue': 'linear-gradient(135deg, #f0f7ff 0%, #e6f2ff 100%)',
    'green': 'linear-gradient(135deg, #f0fdf4 0%, #e6f8ef 100%)',
    'purple': 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)',
    'orange': 'linear-gradient(135deg, #fff7ed 0%, #fef3c7 100%)',
    'red': 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
    'pink': 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)',
    'teal': 'linear-gradient(135deg, #f0fdfa 0%, #e0f9f7 100%)',
    'indigo': 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)',
  };

  const syncLocaleFromPersistence = React.useCallback(() => {
    const fromDisk = readLocaleFromPersistence();
    if (fromDisk !== null) {
      persistUiLocale(fromDisk);
      if (fromDisk !== useStore.getState().currentLanguage) {
        useStore.getState().setLanguage(fromDisk);
      }
    }
  }, []);

  useLayoutEffect(() => {
    syncLocaleFromPersistence();
  }, [syncLocaleFromPersistence]);

  useEffect(() => {
    return useStore.persist.onFinishHydration(() => {
      syncLocaleFromPersistence();
    });
  }, [syncLocaleFromPersistence]);

  useLayoutEffect(() => {
    document.documentElement.lang = currentLanguage === 'en' ? 'en' : 'ru';
  }, [currentLanguage]);

  useLayoutEffect(() => {
    const bgGradient = themeBackgrounds[theme];
    if (bgGradient) {
      document.documentElement.style.background = bgGradient;
    }
    document.documentElement.style.setProperty('--theme-accent', accentColor);
  }, [theme, accentColor]);

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}

