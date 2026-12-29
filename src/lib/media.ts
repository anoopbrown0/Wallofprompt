export type MediaItemType = 'image' | 'video';

export interface ProjectMediaItem {
  id: string;
  type: MediaItemType;
  url: string;
  thumbnailUrl?: string;
  alt?: string;
  isCover?: boolean;
}

export const MAX_MEDIA_ITEMS = 8;
export const MAX_GALLERY_DATA_URL_CHARS = 140000;
export const MAX_HTTP_MEDIA_URL_CHARS = 500;

const HTTP_URL_RE = /^https?:\/\/[a-zA-Z0-9.-]+(:[0-9]+)?(\/.*)?$/;
const IMAGE_DATA_URL_RE = /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/;

export function isValidMediaUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.length < 8) return false;
  if (HTTP_URL_RE.test(trimmed) && trimmed.length <= MAX_HTTP_MEDIA_URL_CHARS) return true;
  if (IMAGE_DATA_URL_RE.test(trimmed) && trimmed.length <= MAX_GALLERY_DATA_URL_CHARS) return true;
  return false;
}

export function isSafeHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  return trimmed.length >= 8 && trimmed.length <= MAX_HTTP_MEDIA_URL_CHARS && HTTP_URL_RE.test(trimmed);
}

export function detectEmbedVideo(url: string): { kind: 'youtube' | 'vimeo' | 'direct'; embedUrl: string } {
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const v = parsed.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{6,20}$/.test(v)) {
        return {
          kind: 'youtube',
          embedUrl: `https://www.youtube-nocookie.com/embed/${v}?rel=0&modestbranding=1`,
        };
      }
      const shorts = parsed.pathname.match(/^\/shorts\/([a-zA-Z0-9_-]{6,20})/);
      if (shorts) {
        return {
          kind: 'youtube',
          embedUrl: `https://www.youtube-nocookie.com/embed/${shorts[1]}?rel=0&modestbranding=1`,
        };
      }
    }
    if (host === 'youtu.be') {
      const id = parsed.pathname.replace(/^\/+/, '').split('/')[0];
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return {
          kind: 'youtube',
          embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`,
        };
      }
    }
    if (host === 'vimeo.com') {
      const id = parsed.pathname.replace(/^\/+/, '').split('/')[0];
      if (id && /^\d{5,15}$/.test(id)) {
        return {
          kind: 'vimeo',
          embedUrl: `https://player.vimeo.com/video/${id}?dnt=1`,
        };
      }
    }
  } catch {
    // Fall back to direct URL
  }
  return { kind: 'direct', embedUrl: trimmed };
}

export function sanitizeMediaList(raw: unknown): ProjectMediaItem[] {
  if (!Array.isArray(raw)) return [];
  const cleaned: ProjectMediaItem[] = [];
  const seenIds = new Set<string>();
  let totalDataChars = 0;

  for (const entry of raw) {
    if (cleaned.length >= MAX_MEDIA_ITEMS) break;
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    const id = typeof obj.id === 'string' && obj.id.trim()
      ? obj.id.trim().slice(0, 64)
      : `m_${cleaned.length}_${Date.now()}`;
    if (seenIds.has(id)) continue;
    const type: MediaItemType = obj.type === 'video' ? 'video' : 'image';
    const url = typeof obj.url === 'string' ? obj.url.trim() : '';
    if (!isValidMediaUrl(url)) continue;

    // Protect Firestore 1 MiB document budget when multiple base64 screenshots are attached
    if (url.startsWith('data:image/')) {
      if (totalDataChars + url.length > 680000) continue;
      totalDataChars += url.length;
    }

    const item: ProjectMediaItem = { id, type, url };
    if (typeof obj.thumbnailUrl === 'string' && isSafeHttpUrl(obj.thumbnailUrl)) {
      item.thumbnailUrl = obj.thumbnailUrl.trim();
    }
    if (typeof obj.alt === 'string' && obj.alt.trim()) {
      item.alt = obj.alt.trim().slice(0, 140);
    }
    if (obj.isCover === true) {
      item.isCover = true;
    }
    seenIds.add(id);
    cleaned.push(item);
  }

  // Ensure at most one cover image (prefer first image marked cover)
  let coverSet = false;
  for (const item of cleaned) {
    if (item.isCover && item.type === 'image' && !coverSet) {
      coverSet = true;
    } else if (item.isCover) {
      delete item.isCover;
    }
  }
  return cleaned;
}

export function resolveCoverFromMedia(
  media: ProjectMediaItem[] | undefined,
  fallbackUrl?: string
): string | undefined {
  if (media && media.length > 0) {
    const chosen = media.find((m) => m.isCover && m.type === 'image');
    if (chosen) return chosen.url;
    const firstImage = media.find((m) => m.type === 'image');
    if (firstImage) return firstImage.url;
  }
  return fallbackUrl;
}
