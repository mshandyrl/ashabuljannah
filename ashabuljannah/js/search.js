/* Client-side search engine with Latin & Arabic normalization and relevance ranking */

// Normalize Latin/Indonesian text: lowercase, strip diacritics (ā -> a), strip apostrophes & punctuation
export function normalizeLatin(input) {
  if (typeof input !== 'string') return '';
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`ʻʼʹ]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Normalize Arabic text for search indexing ONLY (display text remains untouched)
export function normalizeArabic(input) {
  if (typeof input !== 'string') return '';
  return input
    .normalize('NFKC')
    // Remove harakat/tashkeel, Quranic marks, tatweel, and ornamental divider ۞
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06DE]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[^\u0621-\u064A0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isArabicQuery(query) {
  return /[\u0600-\u06FF]/.test(query);
}

export function createSearchIndex(items) {
  return items.map((item) => {
    const latinLines = item.lyrics.latin || [];
    const arabicLines = item.lyrics.arabic || [];
    const translationLines = item.lyrics.translation || [];

    return {
      item,
      titleNorm: normalizeLatin(item.title),
      aliasesNorm: (item.aliases || []).map(normalizeLatin).filter(Boolean),
      keywordsNorm: (item.keywords || []).map(normalizeLatin).filter(Boolean),
      descNorm: normalizeLatin(item.description || ''),
      latinLinesNorm: latinLines.map((line, idx) => ({
        norm: normalizeLatin(line),
        raw: line,
        idx
      })),
      translationLinesNorm: translationLines.map((line, idx) => ({
        norm: normalizeLatin(line),
        raw: line,
        idx
      })),
      arabicLinesNorm: arabicLines.map((line, idx) => ({
        norm: normalizeArabic(line),
        raw: line,
        idx
      }))
    };
  });
}

function buildSnippet(rawText, queryNorm, isArabic) {
  if (!rawText) return '';
  const trimmed = rawText.trim();
  if (trimmed.length <= 115) return trimmed;
  const norm = isArabic ? normalizeArabic(trimmed) : normalizeLatin(trimmed);
  const pos = norm.indexOf(queryNorm);
  if (pos === -1) return `${trimmed.slice(0, 112)}...`;
  const start = Math.max(0, pos - 28);
  const end = Math.min(trimmed.length, start + 112);
  const prefix = start > 0 ? '...' : '';
  const suffix = end < trimmed.length ? '...' : '';
  return `${prefix}${trimmed.slice(start, end).trim()}${suffix}`;
}

export function searchCatalog(index, rawQuery) {
  const trimmed = typeof rawQuery === 'string' ? rawQuery.trim() : '';
  if (!trimmed) {
    return index.map((entry) => ({
      item: entry.item,
      score: 0,
      matchField: null,
      snippet: ''
    }));
  }

  const arabicMode = isArabicQuery(trimmed);
  const queryLatin = normalizeLatin(trimmed);
  const queryArabic = normalizeArabic(trimmed);
  const tokens = (arabicMode ? queryArabic : queryLatin).split(' ').filter(Boolean);

  if (tokens.length === 0) {
    return [];
  }

  const results = [];

  for (const entry of index) {
    let score = 0;
    let matchField = null;
    let snippet = '';

    if (arabicMode) {
      for (const line of entry.arabicLinesNorm) {
        if (line.norm.includes(queryArabic)) {
          score = Math.max(score, 90);
          matchField = 'arabic';
          snippet = buildSnippet(line.raw, queryArabic, true);
          break;
        }
      }
      if (score === 0 && tokens.length > 1) {
        const joinedArabic = entry.arabicLinesNorm.map((l) => l.norm).join(' ');
        if (tokens.every((t) => joinedArabic.includes(t))) {
          score = 65;
          matchField = 'arabic';
          snippet = entry.arabicLinesNorm[0] ? entry.arabicLinesNorm[0].raw : '';
        }
      }
    } else {
      // 1. Title matching (highest priority)
      if (entry.titleNorm === queryLatin) {
        score = 120;
        matchField = 'title';
      } else if (entry.titleNorm.startsWith(queryLatin)) {
        score = 105;
        matchField = 'title';
      } else if (entry.titleNorm.includes(queryLatin)) {
        score = 92;
        matchField = 'title';
      }

      // 2. Aliases
      if (score < 90) {
        for (const alias of entry.aliasesNorm) {
          if (alias === queryLatin) {
            score = Math.max(score, 88);
            matchField = 'alias';
          } else if (alias.startsWith(queryLatin)) {
            score = Math.max(score, 82);
            matchField = 'alias';
          } else if (alias.includes(queryLatin)) {
            score = Math.max(score, 76);
            matchField = 'alias';
          }
        }
      }

      // 3. Keywords
      if (score < 75) {
        for (const kw of entry.keywordsNorm) {
          if (kw === queryLatin || kw.includes(queryLatin)) {
            score = Math.max(score, 70);
            matchField = matchField || 'keywords';
          }
        }
      }

      // 4. Latin lyrics line match
      for (const line of entry.latinLinesNorm) {
        if (line.norm.includes(queryLatin)) {
          if (score < 64) {
            score = 64;
            matchField = 'latin';
          }
          if (!snippet) {
            snippet = buildSnippet(line.raw, queryLatin, false);
          }
          break;
        }
      }

      // 5. Translation & description match
      if (score < 55) {
        for (const line of entry.translationLinesNorm) {
          if (line.norm.includes(queryLatin)) {
            score = 52;
            matchField = 'translation';
            snippet = buildSnippet(line.raw, queryLatin, false);
            break;
          }
        }
      }

      if (score < 45 && entry.descNorm.includes(queryLatin)) {
        score = 44;
        matchField = 'description';
        snippet = buildSnippet(entry.item.description, queryLatin, false);
      }

      // 6. Multi-token fallback across all Latin fields
      if (score === 0 && tokens.length > 1) {
        const combined = [
          entry.titleNorm,
          ...entry.aliasesNorm,
          ...entry.keywordsNorm,
          entry.descNorm,
          ...entry.latinLinesNorm.map((l) => l.norm),
          ...entry.translationLinesNorm.map((l) => l.norm)
        ].join(' ');
        if (tokens.every((t) => combined.includes(t))) {
          score = 38;
          matchField = 'multi';
        }
      }
    }

    if (score > 0) {
      results.push({
        item: entry.item,
        score,
        matchField,
        snippet
      });
    }
  }

  results.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title, 'id'));
  return results;
}
