/* Reading history page controller: reads aj:history:v1, displays timestamps, allows remove/clear */
import { loadCatalog, resetCatalogCache, buildUrl } from '../data-service.js';
import { getHistory, removeHistoryItem, clearHistory } from '../history.js';
import { isStorageAvailable } from '../storage.js';
import {
  el,
  clearElement,
  createIcon,
  renderSholawatCard,
  renderLoadingState,
  renderErrorState,
  renderEmptyState,
  showConfirmModal,
  showToast,
  formatRelativeTime
} from '../ui.js';

export async function init() {
  const noticeMount = document.getElementById('history-notice-mount');
  const countEl = document.getElementById('history-count');
  const clearAllBtn = document.getElementById('history-clear-all-btn');
  const listMount = document.getElementById('history-list');

  let catalog = null;

  const renderHistory = () => {
    clearElement(noticeMount);
    clearElement(listMount);

    if (!isStorageAvailable()) {
      noticeMount.appendChild(
        el('div', { className: 'notice-banner', role: 'alert' }, [
          el('span', {
            textContent: 'Penyimpanan browser (LocalStorage) tidak tersedia. Riwayat bacaan tidak dapat dicatat secara permanen.'
          })
        ])
      );
    }

    const entries = getHistory();
    const matched = [];

    for (const entry of entries) {
      const item = catalog.itemById.get(entry.id);
      if (item) {
        matched.push({ entry, item });
      }
    }

    clearAllBtn.hidden = entries.length === 0;
    countEl.textContent = `${matched.length} riwayat bacaan terakhir (maks. 50 item tersimpan lokal)`;

    if (matched.length === 0) {
      listMount.className = '';
      renderEmptyState(listMount, {
        title: 'Belum ada riwayat bacaan',
        description: 'Sholawat yang Anda buka akan tercatat secara otomatis di perangkat ini agar mudah dibuka kembali.',
        actionLabel: 'Mulai Membaca Sholawat',
        actionHref: buildUrl('sholawat/')
      });
      return;
    }

    listMount.className = 'card-grid';
    for (const { entry, item } of matched) {
      const timeLabel = formatRelativeTime(entry.lastOpenedAt);

      const metaRow = el('div', {
        style: 'display:flex; align-items:center; justify-content:space-between; gap:0.5rem; font-size:0.83rem;'
      }, [
        el('span', { className: 'muted', textContent: `Dibuka ${timeLabel}` }),
        el('button', {
          type: 'button',
          className: 'btn btn-sm',
          'aria-label': `Hapus ${item.title} dari riwayat`,
          onClick: () => {
            removeHistoryItem(item.id);
            showToast(`"${item.title}" dihapus dari riwayat.`);
            renderHistory();
          }
        }, [createIcon('trash'), document.createTextNode('Hapus')])
      ]);

      listMount.appendChild(
        renderSholawatCard(item, catalog.categoryMap, {
          extraMetaNode: metaRow
        })
      );
    }
  };

  clearAllBtn.addEventListener('click', () => {
    showConfirmModal({
      title: 'Hapus Semua Riwayat?',
      message: 'Seluruh daftar riwayat bacaan dan posisi baca terakhir yang tersimpan di browser ini akan dihapus.',
      confirmLabel: 'Hapus Riwayat',
      onConfirm: () => {
        clearHistory();
        showToast('Seluruh riwayat bacaan berhasil dihapus.');
        renderHistory();
      }
    });
  });

  const loadData = async (force = false) => {
    renderLoadingState(listMount, 'Memuat riwayat bacaan...');
    try {
      if (force) resetCatalogCache();
      catalog = await loadCatalog(force);
      renderHistory();
    } catch (err) {
      renderErrorState(listMount, err.message, () => loadData(true));
    }
  };

  await loadData(false);
}
