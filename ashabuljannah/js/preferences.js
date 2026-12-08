/* User reading preferences (theme, fontScale, lyric layers) & reset helper */
import { STORAGE_KEYS, readStorage, writeStorage, removeStorage } from './storage.js';

export const DEFAULT_PREFERENCES = {
  theme: 'system', // 'system' | 'light' | 'dark'
  fontScale: 'medium', // 'small' | 'medium' | 'large'
  showLatin: true,
  showTranslation: true
};

const VALID_THEMES = new Set(['system', 'light', 'dark']);
const VALID_SCALES = new Set(['small', 'medium', 'large']);

function sanitizePreferences(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...DEFAULT_PREFERENCES };
  }
  return {
    theme: VALID_THEMES.has(raw.theme) ? raw.theme : DEFAULT_PREFERENCES.theme,
    fontScale: VALID_SCALES.has(raw.fontScale) ? raw.fontScale : DEFAULT_PREFERENCES.fontScale,
    showLatin: typeof raw.showLatin === 'boolean' ? raw.showLatin : DEFAULT_PREFERENCES.showLatin,
    showTranslation: typeof raw.showTranslation === 'boolean' ? raw.showTranslation : DEFAULT_PREFERENCES.showTranslation
  };
}

export function getPreferences() {
  const stored = readStorage(STORAGE_KEYS.PREFERENCES, (v) => v && typeof v === 'object', null);
  return sanitizePreferences(stored);
}

export function resolveTheme(themePref) {
  if (themePref === 'dark' || themePref === 'light') {
    return themePref;
  }
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function applyPreferences(prefs = getPreferences()) {
  const clean = sanitizePreferences(prefs);
  document.documentElement.setAttribute('data-theme', resolveTheme(clean.theme));
  document.documentElement.setAttribute('data-font-scale', clean.fontScale);
  return clean;
}

export function updatePreferences(patch) {
  const current = getPreferences();
  const next = sanitizePreferences({ ...current, ...patch });
  applyPreferences(next);
  const result = writeStorage(STORAGE_KEYS.PREFERENCES, next);
  window.dispatchEvent(new CustomEvent('aj:preferences-changed', { detail: next }));
  return { preferences: next, saved: result.ok };
}

export function toggleQuickTheme() {
  const current = getPreferences();
  const effective = resolveTheme(current.theme);
  const nextTheme = effective === 'dark' ? 'light' : 'dark';
  return updatePreferences({ theme: nextTheme });
}

export function watchSystemTheme() {
  if (!window.matchMedia) return;
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const handler = () => {
    const prefs = getPreferences();
    if (prefs.theme === 'system') {
      applyPreferences(prefs);
    }
  };
  if (typeof mq.addEventListener === 'function') {
    mq.addEventListener('change', handler);
  } else if (typeof mq.addListener === 'function') {
    mq.addListener(handler);
  }
}

export function resetAllLocalData() {
  const r1 = removeStorage(STORAGE_KEYS.FAVORITES);
  const r2 = removeStorage(STORAGE_KEYS.HISTORY);
  const r3 = removeStorage(STORAGE_KEYS.PREFERENCES);
  applyPreferences(DEFAULT_PREFERENCES);
  window.dispatchEvent(new CustomEvent('aj:preferences-changed', { detail: DEFAULT_PREFERENCES }));
  return r1.ok && r2.ok && r3.ok;
}
