/* Supabase-backed catalog service. Public users only receive published rows via RLS. */
import { requireSupabase, getAdminUser } from './supabase-client.js';

let cachedPromise = null;
let cachedResult = null;

if (typeof window !== 'undefined') {
  window.addEventListener('aj:catalog-changed', () => { cachedPromise = null; cachedResult = null; });
}

export function getBasePath() {
  const meta = document.querySelector('meta[name="aj-base"]');
  const val = meta ? meta.getAttribute('content') : '.';
  if (!val || val === '.') return '.';
  return val.replace(/\/+$/, '');
}
export function buildUrl(relativePath) {
  const clean = String(relativePath || '').replace(/^\/+/, '');
  const base = getBasePath();
  return base === '.' ? (clean ? `./${clean}` : './') : (clean ? `${base}/${clean}` : `${base}/`);
}
export function getSholawatDetailUrl(slug) { return buildUrl(`sholawat/detail/?slug=${encodeURIComponent(slug)}`); }
export function getCanonicalDetailUrl(slug) { return new URL(getSholawatDetailUrl(slug), window.location.href).href; }
export function getCategoryUrl(slug) { return slug ? buildUrl(`kategori/?slug=${encodeURIComponent(slug)}`) : buildUrl('kategori/'); }

function normalizeCategory(row) {
  return { id: row.id, slug: row.slug, name: row.name, description: row.description || '', sortOrder: row.sort_order ?? 999 };
}
function normalizeSholawat(row) {
  const relations = Array.isArray(row.sholawat_categories) ? row.sholawat_categories : [];
  const categoryIds = relations.map((r) => r.category_id).filter(Boolean);
  return {
    id: row.id, slug: row.slug, title: row.title,
    aliases: row.aliases || [], categoryIds,
    description: row.description || '', keywords: row.keywords || [],
    lyrics: { arabic: row.lyrics_arabic || [], latin: row.lyrics_latin || [], translation: row.lyrics_translation || [] },
    isPopular: Boolean(row.is_popular), isRecommended: Boolean(row.is_recommended),
    addedAt: row.added_at || '', updatedAt: row.updated_at || '',
    sources: Array.isArray(row.sources) ? row.sources : [],
    contentStatus: row.content_status || 'draft', notes: row.notes || '', _origin: 'builtin'
  };
}

export async function loadCatalog(forceReload = false) {
  if (!forceReload && cachedResult) return cachedResult;
  if (!forceReload && cachedPromise) return cachedPromise;
  cachedPromise = (async () => {
    const client = requireSupabase();
    const [catRes, itemRes] = await Promise.all([
      client.from('categories').select('id,slug,name,description,sort_order').order('sort_order').order('name'),
      client.from('sholawat').select('id,slug,title,aliases,description,keywords,lyrics_arabic,lyrics_latin,lyrics_translation,sources,notes,is_popular,is_recommended,content_status,added_at,updated_at,sholawat_categories(category_id)').order('title')
    ]);
    if (catRes.error) throw catRes.error;
    if (itemRes.error) throw itemRes.error;
    const categories = (catRes.data || []).map(normalizeCategory);
    const allItems = (itemRes.data || []).map(normalizeSholawat);
    const adminUser = await getAdminUser();
    const items = adminUser ? allItems : allItems.filter((x) => x.contentStatus === 'published');
    const categoryMap = new Map(categories.map((x) => [x.id, x]));
    const categoryBySlug = new Map(categories.map((x) => [x.slug, x]));
    const itemById = new Map(items.map((x) => [x.id, x]));
    const itemBySlug = new Map(items.map((x) => [x.slug, x]));
    cachedResult = { categories, items, builtInItems: items, builtInIdSet: new Set(items.map(x => x.id)), deletedBuiltInIds: [], editedBuiltInIds: [], customCount: 0, allValidatedItems: allItems, categoryMap, categoryBySlug, itemById, itemBySlug, warnings: [] };
    return cachedResult;
  })();
  try { return await cachedPromise; } catch (err) { cachedPromise = null; throw err; }
}
export function resetCatalogCache() { cachedPromise = null; cachedResult = null; }
