/* Safe DOM helpers, shared shell (header/nav/footer), cards, toasts, and accessible modals */
import { buildUrl, getSholawatDetailUrl, getCategoryUrl } from './data-service.js';
import { isFavorite, toggleFavorite } from './favorites.js';
import { getPreferences, resolveTheme, toggleQuickTheme } from './preferences.js';
import { copyTextToClipboard, buildWhatsAppShareUrl } from './share-copy.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

const ICON_PATHS = {
  home: 'M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5z',
  book: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16zM4 19h16',
  grid: 'M4 4h7v7H4V4zm9 0h7v7h-7V4zM4 13h7v7H4v-7zm9 0h7v7h-7v-7z',
  heart: 'M12 20.5s-7.5-4.6-9.5-9A5.2 5.2 0 0 1 12 6.2a5.2 5.2 0 0 1 9.5 5.3c-2 4.4-9.5 9-9.5 9z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-13v4.5l3 1.8',
  settings: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm7.4-2.1a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V20a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H4a2 2 0 1 1 0-4h.2a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H10a1.7 1.7 0 0 0 1-1.5V4a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V10a1.7 1.7 0 0 0 1.5 1H20a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.4 1.4z',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm10 2-4.35-4.35',
  close: 'M6 6l12 12M18 6L6 18',
  moon: 'M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0-13v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4l1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4l1.4-1.4',
  copy: 'M9 9h10v11H9V9zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1',
  share: 'M18 8a3 3 0 1 0-2.8-4 3 3 0 0 0 2.8 4zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm12 6a3 3 0 1 0-2.8-4 3 3 0 0 0 2.8 4zM8.6 13.5l6.8 3.9M15.4 6.6l-6.8 3.9',
  chevronLeft: 'M15 18l-6-6 6-6',
  chevronRight: 'M9 18l6-6-6-6',
  trash: 'M4 7h16M9 7V4h6v3m-8 0l1 13h8l1-13',
  expand: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'
};

export function createIcon(name, options = {}) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', options.filled ? 'currentColor' : 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', options.className || 'btn-icon');

  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', ICON_PATHS[name] || ICON_PATHS.book);
  svg.appendChild(path);
  return svg;
}

export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'className') {
      node.className = value;
    } else if (key === 'textContent') {
      node.textContent = value;
    } else if (key === 'dataset' && typeof value === 'object') {
      Object.assign(node.dataset, value);
    } else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (value === true) {
      node.setAttribute(key, '');
    } else {
      node.setAttribute(key, String(value));
    }
  }
  const childList = Array.isArray(children) ? children : [children];
  for (const child of childList) {
    if (child === null || child === undefined || child === false) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(document.createTextNode(String(child)));
    } else {
      node.appendChild(child);
    }
  }
  return node;
}

export function clearElement(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

/* Toast Notification */
let toastTimer = null;

export function showToast(message, isError = false) {
  let region = document.getElementById('aj-toast-region');
  if (!region) {
    region = el('div', {
      id: 'aj-toast-region',
      className: 'toast-region',
      role: 'status',
      'aria-live': 'polite'
    });
    document.body.appendChild(region);
  }
  clearElement(region);
  const toast = el('div', {
    className: isError ? 'toast toast-error' : 'toast',
    textContent: message
  });
  region.appendChild(toast);
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    clearElement(region);
  }, 3200);
}

/* Accessible Modal System */
function openModal({ title, bodyNodes, actionNodes }) {
  const existing = document.getElementById('aj-modal-backdrop');
  if (existing) existing.remove();

  const previousFocus = document.activeElement;

  const closeModal = () => {
    backdrop.remove();
    document.removeEventListener('keydown', onKeyDown);
    if (previousFocus && typeof previousFocus.focus === 'function') {
      previousFocus.focus();
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') closeModal();
  };

  const backdrop = el('div', {
    id: 'aj-modal-backdrop',
    className: 'modal-backdrop',
    onClick: (e) => {
      if (e.target === backdrop) closeModal();
    }
  });

  const dialog = el('div', {
    className: 'modal-dialog',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'aj-modal-title'
  }, [
    el('h2', { id: 'aj-modal-title', textContent: title }),
    el('div', { className: 'modal-body' }, bodyNodes),
    el('div', { className: 'modal-actions' }, [
      ...actionNodes.map((fn) => fn(closeModal))
    ])
  ]);

  backdrop.appendChild(dialog);
  document.body.appendChild(backdrop);
  document.addEventListener('keydown', onKeyDown);

  const focusable = dialog.querySelector('button, a, textarea, input');
  if (focusable) focusable.focus();

  return closeModal;
}

export function showConfirmModal({ title, message, confirmLabel = 'Ya, Lanjutkan', onConfirm }) {
  openModal({
    title,
    bodyNodes: [el('p', { textContent: message })],
    actionNodes: [
      (close) => el('button', {
        type: 'button',
        className: 'btn',
        textContent: 'Batal',
        onClick: close
      }),
      (close) => el('button', {
        type: 'button',
        className: 'btn btn-danger',
        textContent: confirmLabel,
        onClick: () => {
          close();
          onConfirm();
        }
      })
    ]
  });
}

export function showCopyFallbackModal(text) {
  const textarea = el('textarea', {
    className: 'copy-fallback-textarea',
    readonly: true,
    'aria-label': 'Teks lirik untuk disalin secara manual'
  }, text);

  openModal({
    title: 'Salin Lirik Manual',
    bodyNodes: [
      el('p', {
        className: 'muted',
        textContent: 'Browser membatasi akses clipboard otomatis. Pilih semua teks di bawah lalu salin secara manual (Ctrl+C / tekan lama).'
      }),
      textarea
    ],
    actionNodes: [
      () => el('button', {
        type: 'button',
        className: 'btn btn-primary',
        textContent: 'Pilih Semua Teks',
        onClick: () => {
          textarea.focus();
          textarea.select();
        }
      }),
      (close) => el('button', {
        type: 'button',
        className: 'btn',
        textContent: 'Tutup',
        onClick: close
      })
    ]
  });
  textarea.select();
}

export function showShareFallbackModal(item, canonicalUrl) {
  const waUrl = buildWhatsAppShareUrl(item.title, canonicalUrl);
  openModal({
    title: `Bagikan "${item.title}"`,
    bodyNodes: [
      el('p', {
        className: 'muted',
        textContent: 'Pilih cara berbagi yang paling nyaman:'
      })
    ],
    actionNodes: [
      (close) => el('a', {
        href: waUrl,
        target: '_blank',
        rel: 'noopener noreferrer',
        className: 'btn btn-primary',
        textContent: 'Bagikan ke WhatsApp',
        onClick: close
      }),
      (close) => el('button', {
        type: 'button',
        className: 'btn',
        textContent: 'Salin Tautan',
        onClick: async () => {
          const res = await copyTextToClipboard(canonicalUrl);
          close();
          if (res.ok) {
            showToast('Tautan sholawat berhasil disalin.');
          } else {
            showCopyFallbackModal(canonicalUrl);
          }
        }
      }),
      (close) => el('button', {
        type: 'button',
        className: 'btn',
        textContent: 'Tutup',
        onClick: close
      })
    ]
  });
}

/* Shared Shell: Header, Desktop Nav, Mobile Bottom Nav, Footer */
export function renderShell(currentPage) {
  const headerMount = document.getElementById('site-header');
  const bottomNavMount = document.getElementById('bottom-nav');
  const footerMount = document.getElementById('site-footer');

  const navItems = [
    { key: 'home', label: 'Beranda', shortLabel: 'Beranda', path: '', icon: 'home' },
    { key: 'sholawat', label: 'Semua Sholawat', shortLabel: 'Sholawat', path: 'sholawat/', icon: 'book' },
    { key: 'kategori', label: 'Kategori', shortLabel: 'Kategori', path: 'kategori/', icon: 'grid' },
    { key: 'favorit', label: 'Favorit', shortLabel: 'Favorit', path: 'favorit/', icon: 'heart' },
    { key: 'riwayat', label: 'Riwayat', shortLabel: 'Riwayat', path: 'riwayat/', icon: 'clock' },
    { key: 'kelola', label: 'Kelola', shortLabel: 'Kelola', path: 'kelola/', icon: 'book' },
    { key: 'pengaturan', label: 'Pengaturan', shortLabel: 'Setelan', path: 'pengaturan/', icon: 'settings' }
  ];

  const updateThemeButton = (btn) => {
    const prefs = getPreferences();
    const activeTheme = resolveTheme(prefs.theme);
    clearElement(btn);
    btn.appendChild(createIcon(activeTheme === 'dark' ? 'sun' : 'moon'));
    btn.setAttribute('aria-label', activeTheme === 'dark' ? 'Ubah ke mode terang' : 'Ubah ke mode gelap');
    btn.setAttribute('title', activeTheme === 'dark' ? 'Mode Terang' : 'Mode Gelap');
  };

  if (headerMount) {
    clearElement(headerMount);
    headerMount.className = 'site-header';

    const themeBtn = el('button', {
      type: 'button',
      className: 'icon-btn-header',
      onClick: () => {
        const res = toggleQuickTheme();
        updateThemeButton(themeBtn);
        const activeTheme = resolveTheme(res.preferences.theme);
        showToast(activeTheme === 'dark' ? 'Mode gelap diaktifkan.' : 'Mode terang diaktifkan.');
      }
    });
    updateThemeButton(themeBtn);
    window.addEventListener('aj:preferences-changed', () => updateThemeButton(themeBtn));

    const historyHeaderBtn = el('a', {
      href: buildUrl('riwayat/'),
      className: 'icon-btn-header mobile-only-nav-btn',
      'aria-label': 'Riwayat bacaan',
      title: 'Riwayat bacaan'
    }, [createIcon('clock')]);

    const desktopLinks = navItems.map((item) =>
      el('a', {
        href: buildUrl(item.path),
        textContent: item.label,
        'aria-current': currentPage === item.key ? 'page' : null
      })
    );

    const inner = el('div', { className: 'container header-inner' }, [
      el('a', {
        href: buildUrl(''),
        className: 'brand-link',
        'aria-label': 'Ashabul Jannah — Kembali ke Beranda'
      }, [
        el('img', {
          src: buildUrl('assets/images/logo.svg'),
          alt: '',
          className: 'brand-logo',
          width: '34',
          height: '34'
        }),
        el('span', { className: 'brand-text-wrap' }, [
          el('span', { textContent: 'Ashabul Jannah' }),
          el('span', { className: 'brand-sub', textContent: 'Perpustakaan Lirik Sholawat' })
        ])
      ]),
      el('nav', { className: 'desktop-nav', 'aria-label': 'Navigasi utama' }, desktopLinks),
      el('div', { className: 'header-actions' }, [historyHeaderBtn, themeBtn])
    ]);

    headerMount.appendChild(inner);
  }

  if (bottomNavMount) {
    clearElement(bottomNavMount);
    bottomNavMount.className = 'bottom-nav';
    bottomNavMount.setAttribute('aria-label', 'Navigasi cepat mobile');
    const mobileKeys = ['home', 'sholawat', 'kategori', 'favorit', 'pengaturan'];
    for (const key of mobileKeys) {
      const item = navItems.find((n) => n.key === key);
      if (!item) continue;
      bottomNavMount.appendChild(
        el('a', {
          href: buildUrl(item.path),
          'aria-current': currentPage === item.key ? 'page' : null
        }, [
          createIcon(item.icon),
          el('span', { textContent: item.shortLabel })
        ])
      );
    }
  }

  if (footerMount) {
    clearElement(footerMount);
    footerMount.className = 'site-footer';
    footerMount.appendChild(
      el('div', { className: 'container' }, [
        el('div', { className: 'footer-grid' }, [
          el('div', {}, [
            el('h3', { textContent: 'Ashabul Jannah' }),
            el('p', {
              className: 'muted',
              textContent: 'Perpustakaan digital lirik sholawat Nabi Muhammad SAW dalam teks Arab, transliterasi Latin, dan terjemahan Bahasa Indonesia.'
            })
          ]),
          el('div', {}, [
            el('h3', { textContent: 'Jelajahi' }),
            el('ul', { className: 'footer-links' }, [
              el('li', {}, el('a', { href: buildUrl('sholawat/'), textContent: 'Semua Sholawat' })),
              el('li', {}, el('a', { href: buildUrl('kategori/'), textContent: 'Kategori Sholawat' })),
              el('li', {}, el('a', { href: buildUrl('favorit/'), textContent: 'Daftar Favorit' })),
              el('li', {}, el('a', { href: buildUrl('riwayat/'), textContent: 'Riwayat Bacaan' })),
              el('li', {}, el('a', { href: buildUrl('kelola/'), textContent: 'Kelola / Tambah Sholawat' }))
            ])
          ]),
          el('div', {}, [
            el('h3', { textContent: 'Informasi' }),
            el('ul', { className: 'footer-links' }, [
              el('li', {}, el('a', { href: buildUrl('pengaturan/'), textContent: 'Pengaturan Tampilan' })),
              el('li', {}, el('a', { href: buildUrl('tentang/'), textContent: 'Tentang, Sumber & Kebijakan' }))
            ])
          ])
        ]),
        el('div', { className: 'footer-bottom' }, [
          el('span', { textContent: '© 2026 Ashabul Jannah. Dapat diakses gratis tanpa akun.' }),
          el('span', { textContent: 'Favorit, riwayat, dan preferensi tersimpan lokal di browser perangkat Anda.' })
        ])
      ])
    );
  }
}

/* Sholawat Card Renderer */
export function renderSholawatCard(item, categoryMap, options = {}) {
  const detailUrl = getSholawatDetailUrl(item.slug);
  const favActive = isFavorite(item.id);

  const favBtn = el('button', {
    type: 'button',
    className: 'card-fav-btn',
    'aria-pressed': favActive ? 'true' : 'false',
    'aria-label': favActive ? `Hapus ${item.title} dari favorit` : `Simpan ${item.title} ke favorit`,
    title: favActive ? 'Hapus dari favorit' : 'Simpan ke favorit',
    onClick: () => {
      const res = toggleFavorite(item.id);
      favBtn.setAttribute('aria-pressed', res.isFavorite ? 'true' : 'false');
      favBtn.setAttribute(
        'aria-label',
        res.isFavorite ? `Hapus ${item.title} dari favorit` : `Simpan ${item.title} ke favorit`
      );
      clearElement(favBtn);
      favBtn.appendChild(createIcon('heart', { filled: res.isFavorite }));
      if (!res.saved) {
        showToast('Penyimpanan browser tidak tersedia; perubahan favorit tidak tersimpan permanen.', true);
      } else {
        showToast(res.isFavorite ? `"${item.title}" disimpan ke Favorit.` : `"${item.title}" dihapus dari Favorit.`);
      }
      if (typeof options.onFavoriteChange === 'function') {
        options.onFavoriteChange(item.id, res.isFavorite);
      }
    }
  }, [createIcon('heart', { filled: favActive })]);

  const chips = [];
  if (item.isPopular) {
    chips.push(el('span', { className: 'chip chip-popular', textContent: 'Populer' }));
  }
  for (const cid of item.categoryIds) {
    const cat = categoryMap.get(cid);
    if (cat) {
      chips.push(el('a', {
        href: getCategoryUrl(cat.slug),
        className: 'chip',
        textContent: cat.name
      }));
    }
  }

  const children = [
    el('div', { className: 'card-top-row' }, [
      el('a', {
        href: detailUrl,
        className: 'card-title-link',
        textContent: item.title
      }),
      favBtn
    ])
  ];

  if (options.snippet) {
    children.push(
      el('div', {
        className: options.matchField === 'arabic' ? 'card-snippet text-arabic' : 'card-snippet',
        dir: options.matchField === 'arabic' ? 'rtl' : 'ltr',
        textContent: options.snippet
      })
    );
  } else if (item.description) {
    children.push(el('p', { className: 'card-excerpt', textContent: item.description }));
  }

  if (options.extraMetaNode) {
    children.push(options.extraMetaNode);
  }

  if (chips.length > 0) {
    children.push(el('div', { className: 'card-meta' }, chips));
  }

  return el('article', { className: 'sholawat-card' }, children);
}

/* Shared Loading / Empty / Error Renderers */
export function renderLoadingState(container, message = 'Memuat katalog sholawat...') {
  clearElement(container);
  container.appendChild(
    el('div', { className: 'state-box', role: 'status' }, [
      el('p', { className: 'muted', textContent: message })
    ])
  );
}

export function renderErrorState(container, message, onRetry) {
  clearElement(container);
  const actions = [];
  if (typeof onRetry === 'function') {
    actions.push(
      el('button', {
        type: 'button',
        className: 'btn btn-primary',
        textContent: 'Coba Lagi',
        onClick: onRetry
      })
    );
  }
  container.appendChild(
    el('div', { className: 'state-box state-box-error', role: 'alert' }, [
      el('h3', { textContent: 'Gagal Memuat Data' }),
      el('p', { textContent: message || 'Terjadi kendala saat mengambil berkas katalog sholawat.' }),
      ...actions
    ])
  );
}

export function renderEmptyState(container, { title, description, actionLabel, actionHref, onAction }) {
  clearElement(container);
  const nodes = [
    el('h3', { textContent: title }),
    el('p', { className: 'muted', textContent: description })
  ];
  if (actionLabel && actionHref) {
    nodes.push(el('a', { href: actionHref, className: 'btn btn-primary', textContent: actionLabel }));
  } else if (actionLabel && typeof onAction === 'function') {
    nodes.push(el('button', { type: 'button', className: 'btn btn-primary', textContent: actionLabel, onClick: onAction }));
  }
  container.appendChild(el('div', { className: 'state-box' }, nodes));
}

export function formatIndonesianDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

export function formatRelativeTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return 'Baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam lalu`;
  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}
