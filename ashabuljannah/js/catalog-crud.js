/* Supabase CRUD. LocalStorage is intentionally reserved for favorites/history/preferences. */
import { requireSupabase } from './supabase-client.js';
import { resetCatalogCache } from './data-service.js';

function notifyCatalogChanged() { resetCatalogCache(); window.dispatchEvent(new CustomEvent('aj:catalog-changed')); }
export function splitLines(text) { return String(text || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean); }
export function splitCommaList(text) { return String(text || '').split(',').map(x => x.trim()).filter(Boolean); }
export function slugifyTitle(title) { return String(title || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’`]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'sholawat'; }
export function generateUniqueSlug(title, existingItems, excludeId = null) {
  const base = slugifyTitle(title); const taken = new Set(existingItems.filter(x => x.id !== excludeId).map(x => x.slug));
  if (!taken.has(base)) return base; let i = 2; while (taken.has(`${base}-${i}`)) i++; return `${base}-${i}`;
}
function toDb(payload, existing = null) {
  const title = String(payload.title || '').trim();
  if (!title) throw new Error('Judul sholawat wajib diisi.');
  const arabic = payload.arabicLines || [];
  if (!arabic.length) throw new Error('Teks Arab wajib diisi.');
  const sourceLabel = String(payload.sourceLabel || '').trim();
  return {
    slug: generateUniqueSlug(payload.slug || title, window.__ajCurrentItems || [], existing?.id || null),
    title, aliases: payload.aliases || [], description: (payload.description || '').trim(), keywords: payload.keywords || [],
    lyrics_arabic: arabic, lyrics_latin: payload.latinLines || [], lyrics_translation: payload.translationLines || [],
    sources: sourceLabel ? [{ label: sourceLabel, url: payload.sourceUrl || '' }] : [],
    notes: (payload.notes || '').trim(), is_popular: Boolean(payload.isPopular), is_recommended: Boolean(payload.isRecommended),
    content_status: payload.contentStatus || existing?.content_status || 'draft'
  };
}
export async function createSholawatRecord(payload, existingItems = []) {
  const client = requireSupabase(); window.__ajCurrentItems = existingItems;
  const row = toDb(payload);
  const { data, error } = await client.from('sholawat').insert({ ...row, added_at: new Date().toISOString().slice(0,10) }).select('id').single();
  if (error) throw error;
  const ids = payload.categoryIds || [];
  if (ids.length) { const { error: relError } = await client.from('sholawat_categories').insert(ids.map(category_id => ({ sholawat_id: data.id, category_id }))); if (relError) { await client.from('sholawat').delete().eq('id', data.id); throw relError; } }
  notifyCatalogChanged(); return { ok: true, record: data };
}
export async function updateSholawatRecord(id, payload, currentItems = []) {
  const client = requireSupabase(); window.__ajCurrentItems = currentItems;
  const existing = currentItems.find(x => x.id === id);
  const row = toDb(payload, existing);
  const { error } = await client.from('sholawat').update(row).eq('id', id);
  if (error) throw error;
  const { error: delError } = await client.from('sholawat_categories').delete().eq('sholawat_id', id);
  if (delError) throw delError;
  const ids = payload.categoryIds || [];
  if (ids.length) { const { error: insError } = await client.from('sholawat_categories').insert(ids.map(category_id => ({ sholawat_id: id, category_id }))); if (insError) throw insError; }
  notifyCatalogChanged(); return { ok: true };
}
export async function deleteSholawatRecord(id) {
  const { error } = await requireSupabase().from('sholawat').delete().eq('id', id);
  if (error) throw error; notifyCatalogChanged(); return { ok: true };
}
export function restoreBuiltInSholawat() { return { ok: false, error: 'Pemulihan lokal sudah tidak digunakan.' }; }
export function resetAllCatalogMutations() { return true; }
export function exportCatalogAsJsonString(items) {
  return JSON.stringify(items.map(item => ({ ...item, lyrics: item.lyrics })), null, 2);
}
export async function importCustomSholawatArray() { throw new Error('Impor JSON belum disediakan pada integrasi Supabase. Tambahkan data melalui formulir admin.'); }
