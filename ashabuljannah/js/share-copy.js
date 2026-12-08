/* Copy lyrics and Share (Web Share API + WhatsApp / Copy Link fallbacks) */

export function formatLyricsText(item, mode = 'all') {
  const arabic = (item.lyrics.arabic || []).filter(Boolean);
  const latin = (item.lyrics.latin || []).filter(Boolean);
  const translation = (item.lyrics.translation || []).filter(Boolean);

  if (mode === 'all') {
    const sections = [
      item.title,
      '='.repeat(Math.min(item.title.length, 40))
    ];
    if (arabic.length > 0) {
      sections.push(arabic.join('\n'));
    }
    if (latin.length > 0) {
      sections.push(`Latin:\n${latin.join('\n')}`);
    }
    if (translation.length > 0) {
      sections.push(`Terjemahan:\n${translation.join('\n')}`);
    }
    sections.push('— Ashabul Jannah');
    return sections.join('\n\n');
  }

  if (mode === 'arabic') {
    return arabic.join('\n');
  }

  if (mode === 'latin') {
    return latin.join('\n');
  }

  if (mode === 'translation') {
    return translation.join('\n');
  }

  return '';
}

export function formatSingleVerse(item, index) {
  const arabic = item.lyrics.arabic[index] || '';
  const latin = item.lyrics.latin[index] || '';
  const translation = item.lyrics.translation[index] || '';
  const parts = [];
  if (arabic) parts.push(arabic);
  if (latin) parts.push(latin);
  if (translation) parts.push(`Artinya: "${translation}"`);
  return parts.join('\n');
}

export async function copyTextToClipboard(text) {
  if (!text) return { ok: false, reason: 'empty' };

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function' && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return { ok: true, method: 'clipboard-api' };
    } catch (err) {
      // Fallback below
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    if (copied) {
      return { ok: true, method: 'execCommand' };
    }
  } catch (err) {
    // Fallback modal handled by caller
  }

  return { ok: false, reason: 'fallback-needed' };
}

export function buildWhatsAppShareUrl(title, canonicalUrl) {
  const message = `Baca lirik "${title}" di Ashabul Jannah:\n${canonicalUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export async function triggerNativeShare(title, canonicalUrl) {
  if (typeof navigator.share !== 'function') {
    return { supported: false };
  }
  try {
    await navigator.share({
      title: `${title} — Ashabul Jannah`,
      text: `Lirik sholawat "${title}" di Ashabul Jannah`,
      url: canonicalUrl
    });
    return { supported: true, shared: true };
  } catch (err) {
    if (err && err.name === 'AbortError') {
      return { supported: true, cancelled: true };
    }
    return { supported: false, error: err };
  }
}
