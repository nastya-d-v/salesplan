/** Ключ локального persist Zust — должен совпадать с `name` в lib/store.ts */
export const SALES_PLAN_STORAGE_KEY = 'sales-plan-storage';

/**
 * Query `?uilang=en|ru` — надёжный способ сохранить язык после logout, если браузер глючит с localStorage.
 * Используется из Navigation.handleLogout и страниц auth.
 */
export const AUTH_LANG_QUERY_PARAM = 'uilang';

/**
 * Отдельный ключ для UI-языка: всегда синхронно с setLanguage, без зависимости от JSON persist
 * (иначе на /auth после выхода часто остаётся дефолт `ru` до/вместо rehydrate).
 */
export const AUTH_UI_LOCALE_KEY = 'sales-plan-ui-locale';

/** Запас на сессию (навигация / выход без полной потери вкладки) */
export const AUTH_SESSION_LOCALE_KEY = 'sales-plan-session-locale';

/** Cookie: часть браузеров/iOS режимов надёжнее держит её при SPA-переходах */
export const LOCALE_COOKIE_NAME = 'sales-plan-locale';

const LOCALE_EVENT = 'sales-plan-locale-changed';

export type AppLocale = 'ru' | 'en';

function readSessionLocale(): AppLocale | null {
  if (typeof window === 'undefined') return null;
  try {
    const v = window.sessionStorage.getItem(AUTH_SESSION_LOCALE_KEY);
    return v === 'en' || v === 'ru' ? v : null;
  } catch {
    return null;
  }
}

function readCookieLocale(): AppLocale | null {
  if (typeof document === 'undefined') return null;
  try {
    const parts = document.cookie.split(';');
    for (let i = 0; i < parts.length; i++) {
      const segment = parts[i].trim();
      const eq = segment.indexOf('=');
      if (eq === -1) continue;
      const k = segment.slice(0, eq);
      const v = segment.slice(eq + 1);
      if (k === LOCALE_COOKIE_NAME && (v === 'en' || v === 'ru')) return v;
    }
  } catch {
    /* ignore */
  }
  return null;
}

/** Дублируем локаль во все доступные хранилища + событие в той же вкладке */
export function persistUiLocale(language: AppLocale): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AUTH_UI_LOCALE_KEY, language);
  } catch {
    /* quota / private */
  }
  try {
    window.sessionStorage.setItem(AUTH_SESSION_LOCALE_KEY, language);
  } catch {
    /* ignore */
  }
  try {
    const secure =
      typeof window.location !== 'undefined' && window.location.protocol === 'https:' ? ';Secure' : '';
    document.cookie = `${LOCALE_COOKIE_NAME}=${language};path=/;max-age=31536000;SameSite=Lax${secure}`;
  } catch {
    /* ignore */
  }
  try {
    window.dispatchEvent(new Event(LOCALE_EVENT));
  } catch {
    /* ignore */
  }
}

/** Сначала быстрые зеркала, затем JSON persist */
export function readLocaleFromPersistence(): AppLocale | null {
  if (typeof window === 'undefined') return null;
  try {
    const mirror = window.localStorage.getItem(AUTH_UI_LOCALE_KEY);
    if (mirror === 'en' || mirror === 'ru') return mirror;
  } catch {
    /* private mode / quota */
  }
  const fromSession = readSessionLocale();
  if (fromSession !== null) return fromSession;
  const fromCookie = readCookieLocale();
  if (fromCookie !== null) return fromCookie;
  return readPersistedLanguage();
}

export { LOCALE_EVENT as SALES_PLAN_LOCALE_CHANGE_EVENT };

/** Читает сохранённый язык без ожидания rehydrate Zustand (важно для /auth после выхода) */
export function readPersistedLanguage(): AppLocale | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SALES_PLAN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { state?: { currentLanguage?: string } };
    const lang = parsed?.state?.currentLanguage;
    return lang === 'en' || lang === 'ru' ? lang : null;
  } catch {
    return null;
  }
}
