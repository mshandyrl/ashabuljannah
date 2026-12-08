/* CRUD Management Page Controller (/kelola/) */
import { loadCatalog, resetCatalogCache, getSholawatDetailUrl } from '../data-service.js';
import {
  splitLines,
  splitCommaList,
  createSholawatRecord,
  updateSholawatRecord,
  deleteSholawatRecord,
  restoreBuiltInSholawat,
  resetAllCatalogMutations,
  exportCatalogAsJsonString,
  importCustomSholawatArray
} from '../catalog-crud.js';
import { requireSupabase, getAdminUser, isSupabaseConfigured } from '../supabase-client.js';
import {
  el,
  clearElement,
  showToast,
  showConfirmModal,
  renderLoadingState,
  renderErrorState
} from '../ui.js';

const ORIGIN_LABELS = {
  custom: { text: 'Tambahan Baru', className: 'chip badge-origin-custom' },
  edited: { text: 'Diedit Lokal', className: 'chip badge-origin-edited' },
  builtin: { text: 'Bawaan', className: 'chip' }
};

export async function init() {
  const main = document.getElementById('main-content');
  const originalChildren = [...main.children];
  const loginPanel = document.createElement('section');
  loginPanel.className = 'crud-panel';
  loginPanel.innerHTML = '<h2>Login Administrator</h2><p class="muted">Masuk menggunakan akun yang sudah terdaftar sebagai admin di Supabase.</p><form id="aj-admin-login" class="crud-form-grid"><div class="form-field"><label class="form-label" for="aj-admin-email">Email</label><input class="form-input" id="aj-admin-email" type="email" required autocomplete="username"></div><div class="form-field"><label class="form-label" for="aj-admin-password">Password</label><input class="form-input" id="aj-admin-password" type="password" required autocomplete="current-password"></div><button class="btn btn-primary" type="submit">Login</button><p id="aj-login-error" role="alert" class="muted"></p></form>';
  main.prepend(loginPanel);
  const showWorkspace = (visible) => { originalChildren.forEach(node => { node.hidden = !visible; }); loginPanel.hidden = visible; };
  showWorkspace(false);
  if (!isSupabaseConfigured) { loginPanel.querySelector('#aj-login-error').textContent = 'Konfigurasi Supabase belum diisi di js/supabase-client.js.'; return; }
  const loginForm = loginPanel.querySelector('#aj-admin-login');
  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const { error } = await requireSupabase().auth.signInWithPassword({ email: loginPanel.querySelector('#aj-admin-email').value.trim(), password: loginPanel.querySelector('#aj-admin-password').value });
    if (error) { loginPanel.querySelector('#aj-login-error').textContent = error.message; return; }
    location.reload();
  });
  try {
    const adminUser = await getAdminUser();
    if (!adminUser) { const { data: { user } } = await requireSupabase().auth.getUser(); loginPanel.querySelector('#aj-login-error').textContent = user ? 'Akun berhasil login, tetapi UID ini tidak terdaftar sebagai administrator.' : 'Silakan login untuk melanjutkan.'; return; }
  } catch (error) { loginPanel.querySelector('#aj-login-error').textContent = error.message; return; }
  showWorkspace(true);
  const logout = document.createElement('button'); logout.type = 'button'; logout.className = 'btn btn-sm'; logout.textContent = 'Logout Admin'; logout.addEventListener('click', async () => { await requireSupabase().auth.signOut(); location.reload(); });
  main.querySelector('.section-header')?.append(logout);

  const summaryEl = document.getElementById('crud-summary');
  const storageWarnEl = document.getElementById('crud-storage-warning');

  const form = document.getElementById('crud-form');
  const formTitleEl = document.getElementById('crud-form-title');
  const cancelEditBtn = document.getElementById('crud-cancel-edit-btn');
  const editIdInput = document.getElementById('crud-edit-id');
  const titleInput = document.getElementById('crud-title');
  const aliasesInput = document.getElementById('crud-aliases');
  const categoriesBox = document.getElementById('crud-categories-box');
  const descInput = document.getElementById('crud-description');
  const keywordsInput = document.getElementById('crud-keywords');
  const arabicInput = document.getElementById('crud-arabic');
  const latinInput = document.getElementById('crud-latin');
  const translationInput = document.getElementById('crud-translation');
  const sourceLabelInput = document.getElementById('crud-source-label');
  const notesInput = document.getElementById('crud-notes');
  const popularCheckbox = document.getElementById('crud-popular');
  const recommendedCheckbox = document.getElementById('crud-recommended');
  const statusSelect = document.getElementById('crud-content-status');
  const formErrorEl = document.getElementById('crud-form-error');
  const submitBtn = document.getElementById('crud-submit-btn');
  const resetFormBtn = document.getElementById('crud-reset-form-btn');

  const filterSearch = document.getElementById('crud-filter-search');
  const filterOrigin = document.getElementById('crud-filter-origin');
  const listMount = document.getElementById('crud-list');
  const deletedSection = document.getElementById('crud-deleted-section');
  const deletedListMount = document.getElementById('crud-deleted-list');

  const exportBtn = document.getElementById('crud-export-btn');
  const importInput = document.getElementById('crud-import-input');
  const resetAllBtn = document.getElementById('crud-reset-all-btn');

  let catalog = null;


  const renderCategoryCheckboxes = (selectedIds = []) => {
    clearElement(categoriesBox);
    const selectedSet = new Set(selectedIds);
    for (const cat of catalog.categories) {
      const cb = el('input', {
        type: 'checkbox',
        value: cat.id,
        checked: selectedSet.has(cat.id)
      });
      categoriesBox.appendChild(
        el('label', { className: 'checkbox-pill' }, [cb, el('span', { textContent: cat.name })])
      );
    }
  };

  const getSelectedCategoryIds = () => {
    return [...categoriesBox.querySelectorAll('input[type="checkbox"]:checked')].map((cb) => cb.value);
  };

  const clearForm = () => {
    editIdInput.value = '';
    formTitleEl.textContent = 'Tambah Sholawat Baru';
    submitBtn.textContent = 'Simpan Sholawat';
    cancelEditBtn.hidden = true;
    formErrorEl.hidden = true;
    formErrorEl.textContent = '';
    form.reset();
    renderCategoryCheckboxes([]);
  };

  const startEdit = (item) => {
    editIdInput.value = item.id;
    formTitleEl.textContent = `Edit Sholawat: ${item.title}`;
    submitBtn.textContent = 'Simpan Perubahan';
    cancelEditBtn.hidden = false;
    formErrorEl.hidden = true;

    titleInput.value = item.title;
    aliasesInput.value = (item.aliases || []).join(', ');
    renderCategoryCheckboxes(item.categoryIds || []);
    descInput.value = item.description || '';
    keywordsInput.value = (item.keywords || []).join(', ');
    arabicInput.value = (item.lyrics.arabic || []).join('\n');
    latinInput.value = (item.lyrics.latin || []).join('\n');
    translationInput.value = (item.lyrics.translation || []).join('\n');
    sourceLabelInput.value = item.sources && item.sources[0] ? item.sources[0].label : '';
    notesInput.value = item.notes || '';
    popularCheckbox.checked = Boolean(item.isPopular);
    recommendedCheckbox.checked = Boolean(item.isRecommended);
    statusSelect.value = item.contentStatus || 'draft';

    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    titleInput.focus();
  };

  const renderCrudList = () => {
    const q = filterSearch.value.trim().toLowerCase();
    const originFilter = filterOrigin.value;

    summaryEl.textContent = `Total ${catalog.items.length} data sholawat tersimpan di Supabase.`;

    const filtered = catalog.items.filter((item) => {
      if (originFilter !== 'all' && item._origin !== originFilter) return false;
      if (q && !item.title.toLowerCase().includes(q) && !(item.slug || '').includes(q)) return false;
      return true;
    });

    clearElement(listMount);
    if (filtered.length === 0) {
      listMount.appendChild(
        el('div', { className: 'state-box' }, [
          el('p', { className: 'muted', textContent: 'Tidak ada item sholawat yang sesuai filter saat ini.' })
        ])
      );
    } else {
      for (const item of filtered) {
        const badgeInfo = ORIGIN_LABELS[item._origin] || ORIGIN_LABELS.builtin;
        const catNames = item.categoryIds
          .map((cid) => catalog.categoryMap.get(cid)?.name)
          .filter(Boolean)
          .join(' · ');

        const actionBtns = [
          el('a', {
            href: getSholawatDetailUrl(item.slug),
            className: 'btn btn-sm',
            textContent: 'Lihat'
          }),
          el('button', {
            type: 'button',
            className: 'btn btn-sm',
            textContent: 'Edit',
            onClick: () => startEdit(item)
          })
        ];


        actionBtns.push(
          el('button', {
            type: 'button',
            className: 'btn btn-danger btn-sm',
            textContent: 'Hapus',
            onClick: () => {
              showConfirmModal({
                title: `Hapus "${item.title}"?`,
                message: 'Data ini akan dihapus dari database Supabase dan tidak dapat dipulihkan melalui website.',
                confirmLabel: 'Hapus',
                onConfirm: async () => {
                  await deleteSholawatRecord(item.id);
                  if (editIdInput.value === item.id) clearForm();
                  showToast(`"${item.title}" berhasil dihapus.`);
                  await refreshData();
                }
              });
            }
          })
        );

        listMount.appendChild(
          el('div', { className: 'crud-item-row' }, [
            el('div', { className: 'crud-item-info' }, [
              el('div', { style: 'display:flex; flex-wrap:wrap; align-items:center; gap:0.45rem; margin-bottom:0.2rem;' }, [
                el('strong', { textContent: item.title }),
                el('span', { className: badgeInfo.className, textContent: badgeInfo.text })
              ]),
              el('div', {
                className: 'muted',
                style: 'font-size:0.84rem;',
                textContent: `${catNames || 'Tanpa kategori'} · ${item.contentStatus === 'published' ? 'Published' : 'Draft'}`
              })
            ]),
            el('div', { className: 'crud-item-actions' }, actionBtns)
          ])
        );
      }
    }

    // Deleted built-in recovery list
    clearElement(deletedListMount);
    if (catalog.deletedBuiltInIds.length > 0) {
      deletedSection.hidden = false;
      for (const delId of catalog.deletedBuiltInIds) {
        const orig = catalog.builtInItems.find((b) => b.id === delId);
        if (!orig) continue;
        deletedListMount.appendChild(
          el('div', { className: 'crud-item-row' }, [
            el('div', { className: 'crud-item-info' }, [
              el('strong', { textContent: orig.title }),
              el('div', { className: 'muted', style: 'font-size:0.83rem;', textContent: 'Item bawaan disembunyikan' })
            ]),
            el('button', {
              type: 'button',
              className: 'btn btn-primary btn-sm',
              textContent: 'Pulihkan',
              onClick: async () => {
                restoreBuiltInSholawat(orig.id);
                showToast(`"${orig.title}" berhasil dipulihkan.`);
                await refreshData();
              }
            })
          ])
        );
      }
    } else {
      deletedSection.hidden = true;
    }
  };

  const refreshData = async () => {
    renderLoadingState(listMount, 'Memuat katalog...');
    try {
      resetCatalogCache();
      catalog = await loadCatalog(true);
      if (!editIdInput.value) {
        renderCategoryCheckboxes(getSelectedCategoryIds());
      }
      renderCrudList();
    } catch (err) {
      renderErrorState(listMount, err.message, refreshData);
    }
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!catalog) return;

    const title = titleInput.value.trim();
    const arabicLines = splitLines(arabicInput.value);

    if (!title) {
      formErrorEl.textContent = 'Judul sholawat wajib diisi.';
      formErrorEl.hidden = false;
      titleInput.focus();
      return;
    }
    if (arabicLines.length === 0) {
      formErrorEl.textContent = 'Teks Arab wajib diisi.';
      formErrorEl.hidden = false;
      arabicInput.focus();
      return;
    }
    formErrorEl.hidden = true;

    const payload = {
      title,
      aliases: splitCommaList(aliasesInput.value),
      categoryIds: getSelectedCategoryIds(),
      description: descInput.value,
      keywords: splitCommaList(keywordsInput.value),
      arabicLines,
      latinLines: splitLines(latinInput.value),
      translationLines: splitLines(translationInput.value),
      sourceLabel: sourceLabelInput.value.trim() || 'Ditambahkan melalui Kelola Sholawat',
      notes: notesInput.value,
      isPopular: popularCheckbox.checked,
      isRecommended: recommendedCheckbox.checked,
      contentStatus: statusSelect.value
    };

    const editingId = editIdInput.value.trim();
    if (editingId) {
      let res; try { res = await updateSholawatRecord(editingId, payload, catalog.items); } catch (error) { showToast(`Gagal menyimpan: ${error.message}`, true); return; }
      if (res.ok) {
        showToast(`Perubahan pada "${payload.title}" berhasil disimpan.`);
        clearForm();
        await refreshData();
      } else {
        showToast('Gagal menyimpan perubahan.', true);
      }
    } else {
      let res; try { res = await createSholawatRecord(payload, catalog.items); } catch (error) { showToast(`Gagal menyimpan: ${error.message}`, true); return; }
      if (res.ok) {
        showToast(`"${payload.title}" berhasil ditambahkan ke katalog!`);
        clearForm();
        await refreshData();
      } else {
        showToast('Gagal menyimpan sholawat.', true);
      }
    }
  });

  cancelEditBtn.addEventListener('click', clearForm);
  resetFormBtn.addEventListener('click', clearForm);
  filterSearch.addEventListener('input', renderCrudList);
  filterOrigin.addEventListener('change', renderCrudList);

  exportBtn.addEventListener('click', () => {
    if (!catalog) return;
    const jsonText = exportCatalogAsJsonString(catalog.items);
    const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sholawat.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('File sholawat.json berhasil diekspor.');
  });

  importInput.closest('label')?.setAttribute('hidden', '');
  resetAllBtn.hidden = true;
  importInput.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file || !catalog) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const count = importCustomSholawatArray(parsed, catalog.items);
      showToast(count > 0 ? `${count} sholawat baru berhasil diimpor.` : 'Tidak ada entri baru yang diimpor (slug sudah ada atau format tidak sesuai).');
      await refreshData();
    } catch (err) {
      showToast(`Gagal mengimpor JSON: ${err.message}`, true);
    } finally {
      importInput.value = '';
    }
  });

  resetAllBtn.addEventListener('click', () => {
    showConfirmModal({
      title: 'Reset Perubahan Lokal Katalog?',
      message: 'Seluruh sholawat tambahan baru, suntingan lokal, dan daftar item yang disembunyikan akan dihapus sehingga kembali ke data asli sholawat.json.',
      confirmLabel: 'Reset Katalog Lokal',
      onConfirm: async () => {
        resetAllCatalogMutations();
        clearForm();
        showToast('Perubahan katalog lokal telah direset.');
        await refreshData();
      }
    });
  });

  await refreshData();
}
