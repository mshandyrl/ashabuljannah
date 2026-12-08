/* Categories index & single category filtered listing controller */
import { loadCatalog, resetCatalogCache, getCategoryUrl, buildUrl } from '../data-service.js';
import { createSearchIndex, searchCatalog } from '../search.js';
import {
  el,
  clearElement,
  renderSholawatCard,
  renderLoadingState,
  renderErrorState,
  renderEmptyState
} from '../ui.js';

function getRequestedCategorySlug() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('slug')) return params.get('slug').trim();
  const match = window.location.pathname.match(/\/kategori\/([^/]+)\/?$/);
  if (match && match[1] && match[1] !== 'index.html') {
    return decodeURIComponent(match[1]);
  }
  return '';
}

export async function init() {
  const headingEl = document.getElementById('category-page-title');
  const descEl = document.getElementById('category-page-desc');
  const breadcrumbEl = document.getElementById('category-breadcrumb');
  const toolbarEl = document.getElementById('category-toolbar');
  const searchInput = document.getElementById('category-search-input');
  const clearBtn = document.getElementById('category-search-clear');
  const sortSelect = document.getElementById('category-sort-select');
  const contentMount = document.getElementById('category-content');

  let catalog = null;
  let activeCategory = null;
  let categoryItems = [];
  let categorySearchIndex = [];

  const renderCategoryItems = () => {
    const query = searchInput.value.trim();
    clearBtn.hidden = searchInput.value.length === 0;

    let matches = query
      ? searchCatalog(categorySearchIndex, query)
      : categoryItems.map((item) => ({ item, score: 0, matchField: null, snippet: '' }));

    const sortMode = sortSelect.value;
    matches = [...matches].sort((a, b) => {
      if (sortMode === 'title-desc') return b.item.title.localeCompare(a.item.title, 'id');
      if (sortMode === 'newest') return (b.item.addedAt || '').localeCompare(a.item.addedAt || '');
      return a.item.title.localeCompare(b.item.title, 'id');
    });

    clearElement(contentMount);
    contentMount.className = 'card-grid';

    if (matches.length === 0) {
      contentMount.className = '';
      renderEmptyState(contentMount, {
        title: query ? 'Tidak ditemukan di kategori ini' : 'Belum ada sholawat di kategori ini',
        description: query
          ? `Tidak ada kecocokan untuk "${query}" pada kategori ${activeCategory.name}.`
          : 'Konten untuk kategori ini akan segera ditambahkan.',
        actionLabel: query ? 'Reset Pencarian' : 'Lihat Semua Kategori',
        actionHref: query ? null : buildUrl('kategori/'),
        onAction: query
          ? () => {
              searchInput.value = '';
              renderCategoryItems();
            }
          : null
      });
      return;
    }

    for (const entry of matches) {
      contentMount.appendChild(
        renderSholawatCard(entry.item, catalog.categoryMap, {
          snippet: entry.snippet,
          matchField: entry.matchField
        })
      );
    }
  };

  const renderAllCategories = () => {
    headingEl.textContent = 'Kategori Sholawat';
    descEl.textContent = 'Pilih kategori untuk menelusuri bacaan sholawat sesuai tema atau kebutuhan majelis.';
    document.title = 'Kategori Sholawat — Ashabul Jannah';
    toolbarEl.hidden = true;

    clearElement(breadcrumbEl);
    breadcrumbEl.append(
      el('a', { href: buildUrl(''), textContent: 'Beranda' }),
      el('span', { 'aria-hidden': 'true', textContent: '/' }),
      el('span', { textContent: 'Kategori' })
    );

    const counts = new Map();
    for (const item of catalog.items) {
      for (const cid of item.categoryIds) {
        counts.set(cid, (counts.get(cid) || 0) + 1);
      }
    }

    clearElement(contentMount);
    contentMount.className = 'category-grid';
    for (const cat of catalog.categories) {
      const count = counts.get(cat.id) || 0;
      contentMount.appendChild(
        el('a', { href: getCategoryUrl(cat.slug), className: 'category-card' }, [
          el('div', { className: 'category-card-title' }, [
            el('span', { textContent: cat.name }),
            el('span', { className: 'category-count', textContent: `${count} sholawat` })
          ]),
          cat.description ? el('p', { className: 'muted', textContent: cat.description }) : null
        ])
      );
    }
  };

  const loadData = async (force = false) => {
    renderLoadingState(contentMount, 'Memuat kategori...');
    try {
      if (force) resetCatalogCache();
      catalog = await loadCatalog(force);

      const slug = getRequestedCategorySlug();
      if (!slug) {
        renderAllCategories();
        return;
      }

      activeCategory = catalog.categoryBySlug.get(slug);
      if (!activeCategory) {
        toolbarEl.hidden = true;
        headingEl.textContent = 'Kategori Tidak Ditemukan';
        descEl.textContent = '';
        renderEmptyState(contentMount, {
          title: 'Kategori tidak tersedia',
          description: `Kategori "${slug}" tidak ditemukan dalam katalog.`,
          actionLabel: 'Kembali ke Daftar Kategori',
          actionHref: buildUrl('kategori/')
        });
        return;
      }

      headingEl.textContent = activeCategory.name;
      descEl.textContent = activeCategory.description || '';
      document.title = `${activeCategory.name} — Ashabul Jannah`;
      toolbarEl.hidden = false;

      clearElement(breadcrumbEl);
      breadcrumbEl.append(
        el('a', { href: buildUrl(''), textContent: 'Beranda' }),
        el('span', { 'aria-hidden': 'true', textContent: '/' }),
        el('a', { href: buildUrl('kategori/'), textContent: 'Kategori' }),
        el('span', { 'aria-hidden': 'true', textContent: '/' }),
        el('span', { textContent: activeCategory.name })
      );

      categoryItems = catalog.items.filter((item) => item.categoryIds.includes(activeCategory.id));
      categorySearchIndex = createSearchIndex(categoryItems);
      renderCategoryItems();
    } catch (err) {
      renderErrorState(contentMount, err.message, () => loadData(true));
    }
  };

  searchInput.addEventListener('input', renderCategoryItems);
  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    renderCategoryItems();
    searchInput.focus();
  });
  sortSelect.addEventListener('change', renderCategoryItems);

  await loadData(false);
}
