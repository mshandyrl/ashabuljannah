/* Application entry point: initializes theme preferences, shared shell, and current page controller */
import { applyPreferences, watchSystemTheme } from './preferences.js';
import { renderShell } from './ui.js';

const PAGE_LOADERS = {
  home: () => import('./pages/home.js'),
  sholawat: () => import('./pages/catalog.js'),
  kategori: () => import('./pages/categories.js'),
  detail: () => import('./pages/detail.js'),
  favorit: () => import('./pages/favorites-page.js'),
  riwayat: () => import('./pages/history-page.js'),
  pengaturan: () => import('./pages/settings-page.js'),
  kelola: () => import('./pages/manage-page.js'),
  tentang: () => Promise.resolve({ init: () => {} })
};

async function bootstrap() {
  applyPreferences();
  watchSystemTheme();

  const page = document.body.dataset.page || 'home';
  const navKey = page === 'detail' ? 'sholawat' : page;
  renderShell(navKey);

  const loader = PAGE_LOADERS[page];
  if (loader) {
    try {
      const mod = await loader();
      if (typeof mod.init === 'function') {
        await mod.init();
      }
    } catch (err) {
      console.error('[Ashabul Jannah] Gagal menginisialisasi halaman:', err);
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
