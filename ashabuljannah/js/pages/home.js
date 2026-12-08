/* Homepage controller: instant search, categories, popular, newest, and recommended sholawat */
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

function debounce(fn, delayMs) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delayMs);
  };
}

export async function init() {
  const searchInput = document.getElementById('home-search-input');
  const clearBtn = document.getElementById('home-search-clear');
  const searchSection = document.getElementById('home-search-results-section');
  const searchResultsMeta = document.getElementById('home-search-meta');
  const searchResultsGrid = document.getElementById('home-search-results');

  const browseContent = document.getElementById('home-browse-content');
  const categoryGrid = document.getElementById('home-categories-grid');
  const popularSection = document.getElementById('home-popular-section');
  const popularGrid = document.getElementById('home-popular-grid');
  const newestGrid = document.getElementById('home-newest-grid');
  const recommendedSection = document.getElementById('home-recommended-section');
  const recommendedGrid = document.getElementById('home-recommended-grid');

  let catalog = null;
  let searchIndex = [];

  const renderBrowseSections = () => {
    clearElement(categoryGrid);
    const countsByCat = new Map();
    for (const item of catalog.items) {
      for (const cid of item.categoryIds) {
        countsByCat.set(cid, (countsByCat.get(cid) || 0) + 1);
      }
    }

    for (const cat of catalog.categories) {
      const count = countsByCat.get(cat.id) || 0;
      categoryGrid.appendChild(
        el('a', { href: getCategoryUrl(cat.slug), className: 'category-card' }, [
          el('div', { className: 'category-card-title' }, [
            el('span', { textContent: cat.name }),
            el('span', { className: 'category-count', textContent: `${count} sholawat` })
          ]),
          cat.description ? el('p', { className: 'muted', textContent: cat.description }) : null
        ])
      );
    }

    // Popular (only shown if valid popular items exist per PRD 8.1)
    const popularItems = catalog.items.filter((item) => item.isPopular);
    clearElement(popularGrid);
    if (popularItems.length > 0) {
      popularSection.hidden = false;
      for (const item of popularItems.slice(0, 6)) {
        popularGrid.appendChild(renderSholawatCard(item, catalog.categoryMap));
      }
    } else {
      popularSection.hidden = true;
    }

    // Newest sorted descending by addedAt
    const newestItems = [...catalog.items].sort((a, b) => (b.addedAt || '').localeCompare(a.addedAt || ''));
    clearElement(newestGrid);
    for (const item of newestItems.slice(0, 6)) {
      newestGrid.appendChild(renderSholawatCard(item, catalog.categoryMap));
    }

    // Static curated recommendations
    const recommendedItems = catalog.items.filter((item) => item.isRecommended);
    clearElement(recommendedGrid);
    if (recommendedItems.length > 0) {
      recommendedSection.hidden = false;
      for (const item of recommendedItems.slice(0, 3)) {
        recommendedGrid.appendChild(renderSholawatCard(item, catalog.categoryMap));
      }
    } else {
      recommendedSection.hidden = true;
    }
  };

  const runSearch = (rawQuery) => {
    const query = rawQuery.trim();
    clearBtn.hidden = rawQuery.length === 0;

    if (!query) {
      searchSection.hidden = true;
      browseContent.hidden = false;
      clearElement(searchResultsGrid);
      return;
    }

    searchSection.hidden = false;
    browseContent.hidden = true;

    const matches = searchCatalog(searchIndex, query);
    clearElement(searchResultsGrid);

    if (matches.length === 0) {
      searchResultsMeta.textContent = `0 hasil untuk "${query}"`;
      renderEmptyState(searchResultsGrid, {
        title: 'Sholawat tidak ditemukan',
        description: `Tidak ada judul atau potongan lirik yang cocok dengan "${query}". Coba gunakan kata kunci yang lebih singkat atau jelajahi kategori.`,
        actionLabel: 'Reset Pencarian',
        onAction: () => {
          searchInput.value = '';
          runSearch('');
          searchInput.focus();
        }
      });
      // Append category chips helper under empty state
      const chipsWrap = el('div', {
        className: 'filter-chips',
        style: 'justify-content:center; margin-top:1rem;'
      }, catalog.categories.map((cat) =>
        el('a', { href: getCategoryUrl(cat.slug), className: 'filter-chip', textContent: cat.name })
      ));
      searchResultsGrid.querySelector('.state-box')?.appendChild(chipsWrap);
      return;
    }

    searchResultsMeta.textContent = `Ditemukan ${matches.length} sholawat untuk "${query}"`;
    for (const match of matches) {
      searchResultsGrid.appendChild(
        renderSholawatCard(match.item, catalog.categoryMap, {
          snippet: match.snippet,
          matchField: match.matchField
        })
      );
    }
  };

  const handleLoad = async (force = false) => {
    const statusMount = document.getElementById('home-status-mount');
    if (statusMount) {
      renderLoadingState(statusMount, 'Memuat katalog sholawat...');
      statusMount.hidden = false;
    }

    try {
      if (force) resetCatalogCache();
      catalog = await loadCatalog(force);
      searchIndex = createSearchIndex(catalog.items);

      if (statusMount) statusMount.hidden = true;
      renderBrowseSections();

      const initialQ = new URLSearchParams(window.location.search).get('q') || '';
      if (initialQ) {
        searchInput.value = initialQ;
        runSearch(initialQ);
      }
    } catch (err) {
      if (statusMount) {
        statusMount.hidden = false;
        renderErrorState(statusMount, err.message, () => handleLoad(true));
      }
      popularSection.hidden = true;
      recommendedSection.hidden = true;
    }
  };

  const debouncedSearch = debounce((val) => {
    if (!catalog) return;
    runSearch(val);
  }, 150);

  searchInput.addEventListener('input', (e) => {
    clearBtn.hidden = e.target.value.length === 0;
    debouncedSearch(e.target.value);
  });

  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (catalog) runSearch(searchInput.value);
    } else if (e.key === 'Escape' && searchInput.value) {
      searchInput.value = '';
      if (catalog) runSearch('');
    }
  });

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    if (catalog) runSearch('');
    searchInput.focus();
  });

  const viewAllLink = document.getElementById('home-view-all-link');
  if (viewAllLink) viewAllLink.href = buildUrl('sholawat/');

  await handleLoad(false);
}
