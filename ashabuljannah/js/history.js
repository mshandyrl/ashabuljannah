/* Reading history & last reading position manager (aj:history:v1) */
import { STORAGE_KEYS, readStorage, writeStorage } from './storage.js';

const MAX_HISTORY_ITEMS = 50;

function isValidHistoryArray(val) {
  return Array.isArray(val) && val.every(
    (entry) => entry && typeof entry === 'object' && typeof entry.id === 'string' && entry.id.trim().length > 0
  );
}

export function getHistory() {
  const raw = readStorage(STORAGE_KEYS.HISTORY, isValidHistoryArray, []);
  const seen = new Set();
  const clean = [];
  for (const entry of raw) {
    if (seen.has(entry.id)) continue;
    seen.add(entry.id);
    clean.push({
      id: entry.id,
      lastOpenedAt: typeof entry.lastOpenedAt === 'string' ? entry.lastOpenedAt : new Date().toISOString(),
      scrollY: typeof entry.scrollY === 'number' && entry.scrollY >= 0 ? entry.scrollY : 0,
      scrollRatio: typeof entry.scrollRatio === 'number' && entry.scrollRatio >= 0 && entry.scrollRatio <= 1 ? entry.scrollRatio : 0,
      verseIndex: typeof entry.verseIndex === 'number' && entry.verseIndex >= 0 ? entry.verseIndex : 0
    });
  }
  return clean.slice(0, MAX_HISTORY_ITEMS);
}

export function recordVisit(id) {
  if (!id) return { saved: false };
  const current = getHistory();
  const existing = current.find((entry) => entry.id === id);
  const updatedEntry = {
    id,
    lastOpenedAt: new Date().toISOString(),
    scrollY: existing ? existing.scrollY : 0,
    scrollRatio: existing ? existing.scrollRatio : 0,
    verseIndex: existing ? existing.verseIndex : 0
  };
  const next = [updatedEntry, ...current.filter((entry) => entry.id !== id)].slice(0, MAX_HISTORY_ITEMS);
  const res = writeStorage(STORAGE_KEYS.HISTORY, next);
  return { entry: updatedEntry, saved: res.ok };
}

export function updateReadingPosition(id, position) {
  if (!id) return;
  const current = getHistory();
  const idx = current.findIndex((entry) => entry.id === id);
  const base = idx >= 0
    ? current[idx]
    : { id, lastOpenedAt: new Date().toISOString(), scrollY: 0, scrollRatio: 0, verseIndex: 0 };

  const updated = {
    ...base,
    scrollY: typeof position.scrollY === 'number' ? Math.max(0, Math.round(position.scrollY)) : base.scrollY,
    scrollRatio: typeof position.scrollRatio === 'number' ? Math.min(1, Math.max(0, position.scrollRatio)) : base.scrollRatio,
    verseIndex: typeof position.verseIndex === 'number' ? Math.max(0, position.verseIndex) : base.verseIndex
  };

  const next = idx >= 0
    ? current.map((e, i) => (i === idx ? updated : e))
    : [updated, ...current].slice(0, MAX_HISTORY_ITEMS);

  writeStorage(STORAGE_KEYS.HISTORY, next);
}

export function getReadingPosition(id) {
  const list = getHistory();
  return list.find((entry) => entry.id === id) || null;
}

export function removeHistoryItem(id) {
  const next = getHistory().filter((entry) => entry.id !== id);
  const res = writeStorage(STORAGE_KEYS.HISTORY, next);
  return { list: next, saved: res.ok };
}

export function clearHistory() {
  const res = writeStorage(STORAGE_KEYS.HISTORY, []);
  return { saved: res.ok };
}
