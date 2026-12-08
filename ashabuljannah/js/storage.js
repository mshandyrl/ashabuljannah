/* Safe LocalStorage wrapper with try/catch, validation, and availability checks */

export const STORAGE_KEYS = {
  FAVORITES: 'aj:favorites:v1',
  HISTORY: 'aj:history:v1',
  PREFERENCES: 'aj:preferences:v1',
  CUSTOM_SHOLAWAT: 'aj:custom_sholawat:v1',
  CATALOG_OVERRIDES: 'aj:catalog_overrides:v1',
  SCHEMA_VERSION: 'aj:schemaVersion'
};

const CURRENT_SCHEMA_VERSION = '1';

export function isStorageAvailable() {
  try {
    const testKey = '__aj_storage_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch (err) {
    return false;
  }
}

export function ensureSchemaVersion() {
  try {
    const existing = window.localStorage.getItem(STORAGE_KEYS.SCHEMA_VERSION);
    if (!existing) {
      window.localStorage.setItem(STORAGE_KEYS.SCHEMA_VERSION, CURRENT_SCHEMA_VERSION);
    }
  } catch (err) {
    // Storage disabled or full; ignore safely
  }
}

export function readStorage(key, validator, fallbackValue) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return fallbackValue;
    }
    const parsed = JSON.parse(raw);
    if (typeof validator === 'function') {
      return validator(parsed) ? parsed : fallbackValue;
    }
    return parsed;
  } catch (err) {
    return fallbackValue;
  }
}

export function writeStorage(key, value) {
  try {
    ensureSchemaVersion();
    window.localStorage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err };
  }
}

export function removeStorage(key) {
  try {
    window.localStorage.removeItem(key);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err };
  }
}
