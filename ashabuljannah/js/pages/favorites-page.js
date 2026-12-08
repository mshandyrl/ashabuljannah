/* Favorites page controller: reads aj:favorites:v1, matches catalog, handles orphaned IDs & storage availability */
import { loadCatalog, resetCatalogCache, buildUrl } from '../data-service.js';
import { getFavoriteIds, removeInvalidFavorites } from '../favorites.js';
import { isStorageAvailable } from '../storage.js';
import {
  el,
  clearElement,
  renderSholawatCard,
  renderLoadingState,
  renderErrorState,
  renderEmptyState,
  showToast
} from '../ui.js';

export async function init() {
  const noticeMount = document.getElementById('favorites-notice-mount');
  const countEl = document.getElementById('favorites-count');
  const listMount = document.getElementById('favorites-list');

  let catalog = null;

  const renderFavorites = () => {
    clearElement(noticeMount);
    clearElement(listMount);

    if (!isStorageAvailable()) {
      noticeMount.appendChild(
        el('div', { className: 'notice-banner', role: 'alert' }, [
          el('span', {
            textContent: 'Penyimpanan browser (LocalStorage) tidak tersedia atau diblokir. Fitur Favorit tidak dapat menyimpan perubahan secara permanen.'
          })
        ])
      );
    }

    const favIds = getFavoriteIds();
    const validItems = [];
    const invalidIds = [];

    for (const id of favIds) {
      const item = catalog.itemById.get(id);
      if (item) {
        validItems.push(item);
      } else {
        invalidIds.push(id);
      }
    }

    if (invalidIds.length > 0) {
      noticeMount.appendChild(
        el('div', { className: 'notice-banner', role: 'status' }, [
          el('span', {
            textContent: `${invalidIds.length} item favorit tidak lagi ditemukan di katalog (mungkin diperbarui atau dihapus).`
          }),
          el('button', {
            type: 'button',
            className: 'btn btn-sm',
            textContent: 'Bersihkan Item Tidak Valid',
            onClick: () => {
              const validSet = new Set(catalog.itemById.keys());
              removeInvalidFavorites(validSet);
              showToast('Item favorit yang tidak valid telah dibersihkan.');
              renderFavorites();
            }
          })
        ])
      );
    }

    countEl.textContent = `${validItems.length} sholawat tersimpan di perangkat ini`;

    if (validItems.length === 0) {
      listMount.className = '';
      renderEmptyState(listMount, {
        title: 'Belum ada sholawat favorit',
        description: 'Tekan ikon hati pada halaman detail atau kartu sholawat untuk menyimpannya di sini tanpa perlu login.',
        actionLabel: 'Jelajahi Katalog Sholawat',
        actionHref: buildUrl('sholawat/')
      });
      return;
    }

    listMount.className = 'card-grid';
    for (const item of validItems) {
      listMount.appendChild(
        renderSholawatCard(item, catalog.categoryMap, {
          onFavoriteChange: () => renderFavorites()
        })
      );
    }
  };

  const loadData = async (force = false) => {
    renderLoadingState(listMount, 'Memuat daftar favorit...');
    try {
      if (force) resetCatalogCache();
      catalog = await loadCatalog(force);
      renderFavorites();
    } catch (err) {
      renderErrorState(listMount, err.message, () => loadData(true));
    }
  };

  await loadData(false);
}
