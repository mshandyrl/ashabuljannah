/* Local favorites manager backed by LocalStorage (aj:favorites:v1) */
import { STORAGE_KEYS, readStorage, writeStorage, isStorageAvailable } from './storage.js';

function isValidIdList(val) {
  return Array.isArray(val) && val.every((item) => typeof item === 'string' && item.trim().length > 0);
}

export function getFavoriteIds() {
  const list = readStorage(STORAGE_KEYS.FAVORITES, isValidIdList, []);
  return [...new Set(list)];
}

export function isFavorite(id) {
  if (!id) return false;
  return getFavoriteIds().includes(id);
}

export function toggleFavorite(id) {
  if (!id) return { isFavorite: false, saved: false };
  const current = getFavoriteIds();
  const exists = current.includes(id);
  const next = exists ? current.filter((item) => item !== id) : [id, ...current];
  const res = writeStorage(STORAGE_KEYS.FAVORITES, next);
  window.dispatchEvent(new CustomEvent('aj:favorites-changed', { detail: { ids: next } }));
  return {
    isFavorite: !exists,
    saved: res.ok,
    storageAvailable: isStorageAvailable()
  };
}

export function removeFavorite(id) {
  const current = getFavoriteIds();
  const next = current.filter((item) => item !== id);
  const res = writeStorage(STORAGE_KEYS.FAVORITES, next);
  window.dispatchEvent(new CustomEvent('aj:favorites-changed', { detail: { ids: next } }));
  return { ids: next, saved: res.ok };
}

export function removeInvalidFavorites(validIdSet) {
  const current = getFavoriteIds();
  const next = current.filter((id) => validIdSet.has(id));
  const removedCount = current.length - next.length;
  const res = writeStorage(STORAGE_KEYS.FAVORITES, next);
  window.dispatchEvent(new CustomEvent('aj:favorites-changed', { detail: { ids: next } }));
  return { removedCount, ids: next, saved: res.ok };
}
