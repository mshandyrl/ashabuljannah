/* All Sholawat catalog controller: search, category filter, sort, and progressive pagination */
import { loadCatalog, resetCatalogCache } from '../data-service.js';
import { createSearchIndex, searchCatalog } from '../search.js';
import {
  el,
  clearElement,
  renderSholawatCard,
  renderLoadingState,
  renderErrorState,
  renderEmptyState
} from '../ui.js';

const PAGE_SIZE = 6;

export async function init() {
  const searchInput = document.getElementById('catalog-search-input');
  const clearBtn = document.getElementById('catalog-search-clear');
  const categorySelect = document.getElementById('catalog-category-select');
  const sortSelect = document.getElementById('catalog-sort-select');
  const countLabel = document.getElementById('catalog-count');
  const listContainer = document.getElementById('catalog-list');
  const paginationBar = document.getElementById('catalog-pagination');

  let catalog = null;
  let searchIndex = [];
  let visibleLimit = PAGE_SIZE;

  const params = new URLSearchParams(window.location.search);
  let state = {
    query: params.get('q') || '',
    categoryId: params.get('kategori') || 'all',
    sort: params.get('urut') || 'title-asc'
  };

  const syncUrl = () => {
    const next = new URLSearchParams();
    if (state.query.trim()) next.set('q', state.query.trim());
    if (state.categoryId !== 'all') next.set('kategori', state.categoryId);
    if (state.sort !== 'title-asc') next.set('urut', state.sort);
    const qs = next.toString();
    const newUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, '', newUrl);
  };

  const applyAndRender = () => {
    if (!catalog) return;
    clearBtn.hidden = state.query.length === 0;

    const trimmedQuery = state.query.trim();
    let results = trimmedQuery
      ? searchCatalog(searchIndex, trimmedQuery)
      : catalog.items.map((item) => ({ item, score: 0, matchField: null, snippet: '' }));

    if (state.categoryId !== 'all') {
      results = results.filter((entry) => entry.item.categoryIds.includes(state.categoryId));
    }

    if (!trimmedQuery || state.sort !== 'relevance') {
      results = [...results].sort((a, b) => {
        if (state.sort === 'title-desc') {
          return b.item.title.localeCompare(a.item.title, 'id');
        }
        if (state.sort === 'newest') {
          return (b.item.addedAt || '').localeCompare(a.item.addedAt || '') || a.item.title.localeCompare(b.item.title, 'id');
        }
        if (state.sort === 'popular') {
          return Number(b.item.isPopular) - Number(a.item.isPopular) || a.item.title.localeCompare(b.item.title, 'id');
        }
        return a.item.title.localeCompare(b.item.title, 'id');
      });
    }

    clearElement(listContainer);
    clearElement(paginationBar);

    if (results.length === 0) {
      countLabel.textContent = '0 sholawat ditemukan';
      renderEmptyState(listContainer, {
        title: 'Tidak ada sholawat yang cocok',
        description: 'Coba ubah kata kunci pencarian atau pilih "Semua Kategori".',
        actionLabel: 'Reset Filter',
        onAction: () => {
          state = { query: '', categoryId: 'all', sort: 'title-asc' };
          searchInput.value = '';
          categorySelect.value = 'all';
          sortSelect.value = 'title-asc';
          visibleLimit = PAGE_SIZE;
          syncUrl();
          applyAndRender();
        }
      });
      return;
    }

    const shown = results.slice(0, visibleLimit);
    countLabel.textContent = `Menampilkan ${shown.length} dari ${results.length} sholawat`;

    for (const entry of shown) {
      listContainer.appendChild(
        renderSholawatCard(entry.item, catalog.categoryMap, {
          snippet: entry.snippet,
          matchField: entry.matchField
        })
      );
    }

    if (results.length > visibleLimit) {
      const remaining = results.length - visibleLimit;
      paginationBar.appendChild(
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          textContent: `Muat Lebih Banyak (${remaining} tersisa)`,
          onClick: () => {
            visibleLimit += PAGE_SIZE;
            applyAndRender();
          }
        })
      );
    }
  };

  const loadData = async (force = false) => {
    renderLoadingState(listContainer, 'Memuat daftar sholawat...');
    try {
      if (force) resetCatalogCache();
      catalog = await loadCatalog(force);
      searchIndex = createSearchIndex(catalog.items);

      // Populate category dropdown
      clearElement(categorySelect);
      categorySelect.appendChild(el('option', { value: 'all', textContent: 'Semua Kategori' }));
      for (const cat of catalog.categories) {
        categorySelect.appendChild(el('option', { value: cat.id, textContent: cat.name }));
      }

      searchInput.value = state.query;
      categorySelect.value = catalog.categoryMap.has(state.categoryId) ? state.categoryId : 'all';
      state.categoryId = categorySelect.value;
      sortSelect.value = state.sort;

      applyAndRender();
    } catch (err) {
      renderErrorState(listContainer, err.message, () => loadData(true));
    }
  };

  let timer = null;
  searchInput.addEventListener('input', (e) => {
    state.query = e.target.value;
    clearBtn.hidden = state.query.length === 0;
    clearTimeout(timer);
    timer = setTimeout(() => {
      visibleLimit = PAGE_SIZE;
      syncUrl();
      applyAndRender();
    }, 150);
  });

  clearBtn.addEventListener('click', () => {
    state.query = '';
    searchInput.value = '';
    visibleLimit = PAGE_SIZE;
    syncUrl();
    applyAndRender();
    searchInput.focus();
  });

  categorySelect.addEventListener('change', (e) => {
    state.categoryId = e.target.value;
    visibleLimit = PAGE_SIZE;
    syncUrl();
    applyAndRender();
  });

  sortSelect.addEventListener('change', (e) => {
    state.sort = e.target.value;
    syncUrl();
    applyAndRender();
  });

  await loadData(false);
}
