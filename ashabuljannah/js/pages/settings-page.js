/* Settings page controller: theme, font scale, default layers, local storage summary & reset */
import {
  getPreferences,
  updatePreferences,
  resetAllLocalData
} from '../preferences.js';
import { getFavoriteIds } from '../favorites.js';
import { getHistory, clearHistory } from '../history.js';
import { isStorageAvailable, removeStorage, STORAGE_KEYS } from '../storage.js';
import { showConfirmModal, showToast } from '../ui.js';

export async function init() {
  const themeButtons = document.querySelectorAll('[data-theme-choice]');
  const fontButtons = document.querySelectorAll('[data-font-choice]');
  const showLatinCheckbox = document.getElementById('pref-show-latin');
  const showTranslationCheckbox = document.getElementById('pref-show-translation');

  const storageStatusEl = document.getElementById('settings-storage-status');
  const favCountEl = document.getElementById('settings-fav-count');
  const historyCountEl = document.getElementById('settings-history-count');

  const clearFavBtn = document.getElementById('settings-clear-fav-btn');
  const clearHistoryBtn = document.getElementById('settings-clear-history-btn');
  const resetAllBtn = document.getElementById('settings-reset-all-btn');

  const syncUI = () => {
    const prefs = getPreferences();

    for (const btn of themeButtons) {
      const active = btn.dataset.themeChoice === prefs.theme;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }

    for (const btn of fontButtons) {
      const active = btn.dataset.fontChoice === prefs.fontScale;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }

    showLatinCheckbox.checked = prefs.showLatin;
    showTranslationCheckbox.checked = prefs.showTranslation;

    const available = isStorageAvailable();
    storageStatusEl.textContent = available
      ? 'Tersedia (aktif di browser ini)'
      : 'Tidak tersedia / diblokir oleh pengaturan browser';

    const favCount = getFavoriteIds().length;
    const historyCount = getHistory().length;
    favCountEl.textContent = `${favCount} item`;
    historyCountEl.textContent = `${historyCount} item`;
  };

  for (const btn of themeButtons) {
    btn.addEventListener('click', () => {
      const res = updatePreferences({ theme: btn.dataset.themeChoice });
      syncUI();
      showToast(res.saved ? 'Tema tampilan diperbarui.' : 'Tema diterapkan (penyimpanan lokal tidak tersedia).', !res.saved);
    });
  }

  for (const btn of fontButtons) {
    btn.addEventListener('click', () => {
      const res = updatePreferences({ fontScale: btn.dataset.fontChoice });
      syncUI();
      showToast(res.saved ? 'Ukuran teks baca diperbarui.' : 'Ukuran diterapkan sementara.', !res.saved);
    });
  }

  showLatinCheckbox.addEventListener('change', () => {
    updatePreferences({ showLatin: showLatinCheckbox.checked });
    showToast('Preferensi tampilan Latin disimpan.');
  });

  showTranslationCheckbox.addEventListener('change', () => {
    updatePreferences({ showTranslation: showTranslationCheckbox.checked });
    showToast('Preferensi tampilan terjemahan disimpan.');
  });

  clearFavBtn.addEventListener('click', () => {
    showConfirmModal({
      title: 'Hapus Semua Favorit?',
      message: 'Semua sholawat yang disimpan di daftar Favorit pada perangkat ini akan dihapus.',
      confirmLabel: 'Hapus Favorit',
      onConfirm: () => {
        removeStorage(STORAGE_KEYS.FAVORITES);
        syncUI();
        showToast('Daftar Favorit berhasil dikosongkan.');
      }
    });
  });

  clearHistoryBtn.addEventListener('click', () => {
    showConfirmModal({
      title: 'Hapus Semua Riwayat?',
      message: 'Seluruh riwayat bacaan dan posisi gulir terakhir akan dihapus dari perangkat ini.',
      confirmLabel: 'Hapus Riwayat',
      onConfirm: () => {
        clearHistory();
        syncUI();
        showToast('Riwayat bacaan berhasil dikosongkan.');
      }
    });
  });

  resetAllBtn.addEventListener('click', () => {
    showConfirmModal({
      title: 'Reset Seluruh Data Lokal?',
      message: 'Tindakan ini akan menghapus semua Favorit, Riwayat bacaan, dan mengembalikan tema serta ukuran teks ke bawaan awal.',
      confirmLabel: 'Reset Semua Data',
      onConfirm: () => {
        resetAllLocalData();
        syncUI();
        showToast('Seluruh data lokal Ashabul Jannah telah direset.');
      }
    });
  });

  window.addEventListener('aj:preferences-changed', syncUI);
  syncUI();
}
