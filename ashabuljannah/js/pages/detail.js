/* Sholawat detail page controller: RTL/LTR lyrics, copy, share, favorite, reading preferences, focus mode, history & scroll restore */
import {
  loadCatalog,
  resetCatalogCache,
  buildUrl,
  getCategoryUrl,
  getSholawatDetailUrl,
  getCanonicalDetailUrl
} from '../data-service.js';
import { isFavorite, toggleFavorite } from '../favorites.js';
import { recordVisit, updateReadingPosition, getReadingPosition } from '../history.js';
import { getPreferences, updatePreferences } from '../preferences.js';
import {
  formatLyricsText,
  copyTextToClipboard,
  triggerNativeShare
} from '../share-copy.js';
import {
  el,
  clearElement,
  createIcon,
  showToast,
  showCopyFallbackModal,
  showShareFallbackModal,
  renderLoadingState,
  renderErrorState,
  renderEmptyState,
  formatIndonesianDate
} from '../ui.js';

function getRequestedSholawatSlug() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('slug')) return params.get('slug').trim();
  const match = window.location.pathname.match(/\/sholawat\/([^/]+)\/?$/);
  if (match && match[1] && match[1] !== 'detail' && match[1] !== 'index.html') {
    return decodeURIComponent(match[1]);
  }
  return '';
}

const STATUS_LABELS = {
  published: 'Terverifikasi & Dipublikasikan',
  reviewed: 'Telah Ditinjau',
  'needs-review': 'Perlu Peninjauan',
  draft: 'Draf'
};

export async function init() {
  const mount = document.getElementById('detail-mount');
  let catalog = null;
  let currentItem = null;
  let scrollSaveTimer = null;

  const renderDetail = (item) => {
    currentItem = item;
    document.title = `${item.title} — Ashabul Jannah`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && item.description) {
      metaDesc.setAttribute('content', item.description);
    }

    const prevSavedPos = getReadingPosition(item.id);
    recordVisit(item.id);

    const prefs = getPreferences();
    let showLatin = prefs.showLatin;
    let showTranslation = prefs.showTranslation;

    const hasLatin = item.lyrics.latin.some((line) => line.trim().length > 0);
    const hasTranslation = item.lyrics.translation.some((line) => line.trim().length > 0);

    clearElement(mount);

    // Breadcrumb
    const breadcrumb = el('nav', { className: 'breadcrumb-bar', 'aria-label': 'Breadcrumb' }, [
      el('a', { href: buildUrl(''), textContent: 'Beranda' }),
      el('span', { 'aria-hidden': 'true', textContent: '/' }),
      el('a', { href: buildUrl('sholawat/'), textContent: 'Semua Sholawat' }),
      el('span', { 'aria-hidden': 'true', textContent: '/' }),
      el('span', { 'aria-current': 'page', textContent: item.title })
    ]);
    mount.appendChild(breadcrumb);

    // Header Card
    const categoryChips = item.categoryIds
      .map((cid) => catalog.categoryMap.get(cid))
      .filter(Boolean)
      .map((cat) => el('a', { href: getCategoryUrl(cat.slug), className: 'chip', textContent: cat.name }));

    const headerCard = el('header', { className: 'detail-header' }, [
      el('h1', { textContent: item.title }),
      item.aliases.length > 0
        ? el('p', { className: 'detail-aliases', textContent: `Juga dikenal sebagai: ${item.aliases.join(' · ')}` })
        : null,
      item.description ? el('p', { textContent: item.description }) : null,
      el('div', { className: 'card-meta' }, [
        item.isPopular ? el('span', { className: 'chip chip-popular', textContent: 'Populer' }) : null,
        ...categoryChips,
        item.addedAt
          ? el('span', { className: 'muted', style: 'font-size:0.82rem; margin-left:auto;', textContent: `Diperbarui ${formatIndonesianDate(item.updatedAt || item.addedAt)}` })
          : null
      ])
    ]);
    mount.appendChild(headerCard);

    // Action Bar: Favorite, Copy Dropdown, Share, Font Size, Layer Toggles, Focus Mode
    const favActive = isFavorite(item.id);
    const favBtn = el('button', {
      type: 'button',
      className: 'btn',
      'aria-pressed': favActive ? 'true' : 'false',
      onClick: () => {
        const res = toggleFavorite(item.id);
        favBtn.setAttribute('aria-pressed', res.isFavorite ? 'true' : 'false');
        clearElement(favBtn);
        favBtn.append(
          createIcon('heart', { filled: res.isFavorite }),
          document.createTextNode(res.isFavorite ? 'Tersimpan' : 'Favorit')
        );
        if (!res.saved) {
          showToast('Penyimpanan lokal tidak tersedia; favorit tidak tersimpan permanen.', true);
        } else {
          showToast(res.isFavorite ? 'Disimpan ke daftar Favorit.' : 'Dihapus dari daftar Favorit.');
        }
      }
    }, [
      createIcon('heart', { filled: favActive }),
      document.createTextNode(favActive ? 'Tersimpan' : 'Favorit')
    ]);

    // Copy Dropdown
    const handleCopy = async (mode, label) => {
      const text = formatLyricsText(item, mode);
      if (!text) {
        showToast(`Bagian ${label} tidak tersedia untuk disalin.`, true);
        return;
      }
      const res = await copyTextToClipboard(text);
      if (res.ok) {
        showToast(`${label} berhasil disalin ke clipboard.`);
      } else {
        showCopyFallbackModal(text);
      }
    };

    const copyMenu = el('div', { className: 'dropdown-menu', hidden: true, role: 'menu' }, [
      el('button', {
        type: 'button',
        className: 'dropdown-item',
        role: 'menuitem',
        textContent: 'Salin Semua (Arab, Latin & Arti)',
        onClick: () => {
          copyMenu.hidden = true;
          copyBtn.setAttribute('aria-expanded', 'false');
          handleCopy('all', 'Seluruh lirik');
        }
      }),
      el('button', {
        type: 'button',
        className: 'dropdown-item',
        role: 'menuitem',
        textContent: 'Salin Teks Arab Saja',
        onClick: () => {
          copyMenu.hidden = true;
          copyBtn.setAttribute('aria-expanded', 'false');
          handleCopy('arabic', 'Teks Arab');
        }
      }),
      hasLatin
        ? el('button', {
            type: 'button',
            className: 'dropdown-item',
            role: 'menuitem',
            textContent: 'Salin Transliterasi Latin',
            onClick: () => {
              copyMenu.hidden = true;
              copyBtn.setAttribute('aria-expanded', 'false');
              handleCopy('latin', 'Transliterasi Latin');
            }
          })
        : null,
      hasTranslation
        ? el('button', {
            type: 'button',
            className: 'dropdown-item',
            role: 'menuitem',
            textContent: 'Salin Terjemahan',
            onClick: () => {
              copyMenu.hidden = true;
              copyBtn.setAttribute('aria-expanded', 'false');
              handleCopy('translation', 'Terjemahan');
            }
          })
        : null
    ]);

    const copyBtn = el('button', {
      type: 'button',
      className: 'btn',
      'aria-haspopup': 'true',
      'aria-expanded': 'false',
      onClick: (e) => {
        e.stopPropagation();
        const open = copyMenu.hidden;
        copyMenu.hidden = !open;
        copyBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
    }, [createIcon('copy'), document.createTextNode('Salin')]);

    document.addEventListener('click', (e) => {
      if (!copyWrap.contains(e.target)) {
        copyMenu.hidden = true;
        copyBtn.setAttribute('aria-expanded', 'false');
      }
    });

    const copyWrap = el('div', { className: 'dropdown-wrap' }, [copyBtn, copyMenu]);

    // Share Button
    const shareBtn = el('button', {
      type: 'button',
      className: 'btn',
      onClick: async () => {
        const canonicalUrl = getCanonicalDetailUrl(item.slug);
        const res = await triggerNativeShare(item.title, canonicalUrl);
        if (!res.supported) {
          showShareFallbackModal(item, canonicalUrl);
        }
      }
    }, [createIcon('share'), document.createTextNode('Bagikan')]);

    // Font Size Selector
    const fontScaleSelect = el('select', {
      className: 'select-field',
      'aria-label': 'Ukuran teks lirik',
      onChange: (e) => {
        updatePreferences({ fontScale: e.target.value });
        showToast('Ukuran teks baca diperbarui.');
      }
    }, [
      el('option', { value: 'small', textContent: 'Teks: Kecil' }),
      el('option', { value: 'medium', textContent: 'Teks: Sedang' }),
      el('option', { value: 'large', textContent: 'Teks: Besar' })
    ]);
    fontScaleSelect.value = prefs.fontScale;

    // Layer Toggles & Unified Lyrics Container (Arab, Latin, Terjemahan menyatu tanpa bait)
    const lyricsContainer = el('section', { className: 'lyrics-unified-wrap', 'aria-label': 'Teks lirik sholawat' });

    const renderLyrics = () => {
      clearElement(lyricsContainer);

      const arabText = (item.lyrics.arabic || []).filter(Boolean).join('\n');
      const latinText = (item.lyrics.latin || []).filter(Boolean).join('\n');
      const transText = (item.lyrics.translation || []).filter(Boolean).join('\n');

      const sections = [];

      if (arabText) {
        sections.push(
          el('div', { className: 'unified-lyric-section' }, [
            el('span', { className: 'verse-layer-label', textContent: 'Teks Arab' }),
            el('div', {
              className: 'text-arabic unified-lyric-body',
              dir: 'rtl',
              lang: 'ar',
              textContent: arabText
            })
          ])
        );
      }

      if (showLatin && latinText) {
        sections.push(
          el('div', { className: 'unified-lyric-section' }, [
            el('span', { className: 'verse-layer-label', textContent: 'Transliterasi Latin' }),
            el('div', {
              className: 'text-latin unified-lyric-body',
              dir: 'ltr',
              lang: 'id',
              textContent: latinText
            })
          ])
        );
      }

      if (showTranslation && transText) {
        sections.push(
          el('div', { className: 'unified-lyric-section' }, [
            el('span', { className: 'verse-layer-label', textContent: 'Terjemahan Bahasa Indonesia' }),
            el('div', {
              className: 'text-translation unified-lyric-body',
              dir: 'ltr',
              lang: 'id',
              textContent: transText
            })
          ])
        );
      }

      lyricsContainer.appendChild(
        el('article', { className: 'lyrics-unified-card' }, sections)
      );
    };

    const layerButtons = [];
    if (hasLatin) {
      const latinToggle = el('button', {
        type: 'button',
        className: 'btn btn-sm',
        'aria-pressed': showLatin ? 'true' : 'false',
        textContent: 'Latin',
        onClick: () => {
          showLatin = !showLatin;
          latinToggle.setAttribute('aria-pressed', showLatin ? 'true' : 'false');
          updatePreferences({ showLatin });
          renderLyrics();
        }
      });
      layerButtons.push(latinToggle);
    }

    if (hasTranslation) {
      const transToggle = el('button', {
        type: 'button',
        className: 'btn btn-sm',
        'aria-pressed': showTranslation ? 'true' : 'false',
        textContent: 'Terjemahan',
        onClick: () => {
          showTranslation = !showTranslation;
          transToggle.setAttribute('aria-pressed', showTranslation ? 'true' : 'false');
          updatePreferences({ showTranslation });
          renderLyrics();
        }
      });
      layerButtons.push(transToggle);
    }

    // Focus / Fullscreen Mode Button
    let focusActive = false;
    const focusBtn = el('button', {
      type: 'button',
      className: 'btn btn-sm',
      'aria-pressed': 'false',
      onClick: async () => {
        focusActive = !focusActive;
        document.body.classList.toggle('focus-mode', focusActive);
        focusBtn.setAttribute('aria-pressed', focusActive ? 'true' : 'false');
        clearElement(focusBtn);
        focusBtn.append(
          createIcon('expand'),
          document.createTextNode(focusActive ? 'Keluar Fokus' : 'Mode Fokus')
        );

        if (focusActive && document.documentElement.requestFullscreen && !document.fullscreenElement) {
          try {
            await document.documentElement.requestFullscreen();
          } catch (err) {
            // Focus mode CSS remains active even if Fullscreen API is blocked
          }
        } else if (!focusActive && document.fullscreenElement && document.exitFullscreen) {
          try {
            await document.exitFullscreen();
          } catch (err) {
            // Ignore
          }
        }
      }
    }, [createIcon('expand'), document.createTextNode('Mode Fokus')]);

    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement && focusActive) {
        // Allow user to stay or exit cleanly when Esc exits browser fullscreen
        focusActive = false;
        document.body.classList.remove('focus-mode');
        focusBtn.setAttribute('aria-pressed', 'false');
        clearElement(focusBtn);
        focusBtn.append(createIcon('expand'), document.createTextNode('Mode Fokus'));
      }
    });

    const actionsBar = el('div', { className: 'detail-actions-bar', role: 'toolbar', 'aria-label': 'Alat baca dan berbagi' }, [
      el('div', { className: 'actions-group' }, [favBtn, copyWrap, shareBtn]),
      el('div', { className: 'actions-divider', 'aria-hidden': 'true' }),
      el('div', { className: 'actions-group' }, [fontScaleSelect, ...layerButtons, focusBtn])
    ]);
    mount.appendChild(actionsBar);

    // Islamic ornament banner (hidden automatically in focus mode)
    mount.appendChild(
      el('figure', { className: 'islamic-banner', style: 'margin-top:0;' }, [
        el('img', {
          src: buildUrl('assets/images/sholawat-ornament.svg'),
          alt: 'Kaligrafi shalawat kepada Nabi Muhammad SAW dengan ornamen lentera Islami',
          width: '800',
          height: '180'
        })
      ])
    );

    // Optional notice if translation is not available
    if (!hasTranslation) {
      mount.appendChild(
        el('div', { className: 'notice-banner' }, [
          el('span', { textContent: 'Terjemahan Bahasa Indonesia untuk sholawat ini belum tersedia pada entri saat ini.' })
        ])
      );
    }

    renderLyrics();
    mount.appendChild(lyricsContainer);

    // Content Info & Sources Panel
    const sourceItems = item.sources.map((src) =>
      el('li', {}, src.url
        ? el('a', { href: src.url, target: '_blank', rel: 'noopener noreferrer', textContent: src.label })
        : el('span', { textContent: src.label })
      )
    );

    const infoPanel = el('aside', { className: 'info-panel', 'aria-label': 'Informasi konten dan rujukan' }, [
      el('h2', { textContent: 'Informasi & Rujukan Konten' }),
      el('p', {
        className: 'muted',
        textContent: `Status konten: ${STATUS_LABELS[item.contentStatus] || item.contentStatus}`
      }),
      item.notes ? el('p', { textContent: `Catatan variasi: ${item.notes}` }) : null,
      el('div', {}, [
        el('strong', { textContent: 'Sumber rujukan:' }),
        el('ul', {}, sourceItems)
      ])
    ]);
    mount.appendChild(infoPanel);

    // Previous / Next Navigation
    const sortedCatalog = [...catalog.items].sort((a, b) => a.title.localeCompare(b.title, 'id'));
    const currentIndex = sortedCatalog.findIndex((entry) => entry.id === item.id);
    const prevItem = currentIndex > 0 ? sortedCatalog[currentIndex - 1] : null;
    const nextItem = currentIndex >= 0 && currentIndex < sortedCatalog.length - 1 ? sortedCatalog[currentIndex + 1] : null;

    if (prevItem || nextItem) {
      const navRow = el('nav', { className: 'detail-prev-next', 'aria-label': 'Navigasi sholawat sebelumnya dan berikutnya' }, [
        prevItem
          ? el('a', {
              href: getSholawatDetailUrl(prevItem.slug),
              className: 'nav-card',
              'aria-label': `Sholawat sebelumnya: ${prevItem.title}`
            }, [
              el('span', { className: 'muted', style: 'font-size:0.82rem;', textContent: '← Sebelumnya' }),
              el('strong', { textContent: prevItem.title })
            ])
          : el('div'),
        nextItem
          ? el('a', {
              href: getSholawatDetailUrl(nextItem.slug),
              className: 'nav-card nav-card-next',
              'aria-label': `Sholawat berikutnya: ${nextItem.title}`
            }, [
              el('span', { className: 'muted', style: 'font-size:0.82rem;', textContent: 'Berikutnya →' }),
              el('strong', { textContent: nextItem.title })
            ])
          : el('div')
      ]);
      mount.appendChild(navRow);
    }

    // Restore reading position if previously saved beyond top
    if (prevSavedPos && prevSavedPos.scrollY > 120) {
      window.requestAnimationFrame(() => {
        const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const targetTop = prevSavedPos.scrollRatio > 0
          ? Math.round(prevSavedPos.scrollRatio * docHeight)
          : prevSavedPos.scrollY;
        window.scrollTo({ top: targetTop });
        showToast('Melanjutkan posisi baca terakhir.');
      });
    }

    // Track scroll position throttled
    const savePos = () => {
      if (!currentItem) return;
      const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollRatio = window.scrollY / docHeight;

      updateReadingPosition(currentItem.id, {
        scrollY: window.scrollY,
        scrollRatio,
        verseIndex: 0
      });
    };

    window.addEventListener('scroll', () => {
      clearTimeout(scrollSaveTimer);
      scrollSaveTimer = setTimeout(savePos, 350);
    }, { passive: true });
  };

  const loadData = async (force = false) => {
    renderLoadingState(mount, 'Memuat detail sholawat...');
    try {
      if (force) resetCatalogCache();
      catalog = await loadCatalog(force);

      const slug = getRequestedSholawatSlug();
      if (!slug) {
        renderEmptyState(mount, {
          title: 'Sholawat belum dipilih',
          description: 'Silakan pilih salah satu judul dari katalog untuk membaca lirik lengkapnya.',
          actionLabel: 'Buka Semua Sholawat',
          actionHref: buildUrl('sholawat/')
        });
        return;
      }

      const item = catalog.itemBySlug.get(slug);
      if (!item) {
        renderEmptyState(mount, {
          title: 'Sholawat tidak ditemukan',
          description: `Lirik dengan tautan "${slug}" tidak tersedia atau belum dipublikasikan.`,
          actionLabel: 'Cari di Katalog Sholawat',
          actionHref: buildUrl('sholawat/')
        });
        return;
      }

      renderDetail(item);
    } catch (err) {
      renderErrorState(mount, err.message, () => loadData(true));
    }
  };

  await loadData(false);
}
