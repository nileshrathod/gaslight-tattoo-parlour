import { INITIAL_STUDIO_STATE } from '../data/seedData';
import {
  AspectHint,
  StoredMediaBlob,
  StudioState,
  VideoPlatform,
} from '../types/studio';

const STATE_STORAGE_KEY = 'gaslight_studio_state_v1';
const DB_NAME = 'gaslight_media_db';
const DB_VERSION = 1;
const MEDIA_STORE = 'media_blobs';

/**
 * Local-First Static Architecture Note:
 * This adapter isolates UI state from persistence. In this static client demonstration,
 * LocalBrowserStorageAdapter stores local-only preview edits in localStorage and
 * uploaded media blobs in IndexedDB. Browser edits never update the deployed site
 * for other visitors; permanent public changes are committed in src/data/seedData.ts
 * and src/assets/images/, rebuilt, and redeployed via GitHub Pages.
 */
export interface StudioStorageAdapter {
  readonly mode: 'local-demo' | 'cloud-production';
  loadState(): StudioState;
  saveState(state: StudioState): void;
  resetState(): Promise<StudioState>;
  saveMediaBlob(record: StoredMediaBlob): Promise<void>;
  getMediaBlob(id: string): Promise<StoredMediaBlob | null>;
  deleteMediaBlob(id: string): Promise<void>;
  clearAllMediaBlobs(): Promise<void>;
}

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this browser context.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(MEDIA_STORE)) {
        db.createObjectStore(MEDIA_STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Unable to open local media database.'));
  });
}

export class LocalBrowserStorageAdapter implements StudioStorageAdapter {
  readonly mode = 'local-demo' as const;

  loadState(): StudioState {
    try {
      const raw = localStorage.getItem(STATE_STORAGE_KEY);
      if (!raw) return structuredClone(INITIAL_STUDIO_STATE);
      const parsed = JSON.parse(raw) as Partial<StudioState>;
      if (!parsed || typeof parsed !== 'object' || !parsed.config) {
        return structuredClone(INITIAL_STUDIO_STATE);
      }
      return {
        ...structuredClone(INITIAL_STUDIO_STATE),
        ...parsed,
        config: {
          ...structuredClone(INITIAL_STUDIO_STATE.config),
          ...parsed.config,
        },
        artists: Array.isArray(parsed.artists)
          ? parsed.artists
          : structuredClone(INITIAL_STUDIO_STATE.artists),
        galleries: Array.isArray(parsed.galleries)
          ? parsed.galleries
          : structuredClone(INITIAL_STUDIO_STATE.galleries),
        artworks: Array.isArray(parsed.artworks)
          ? parsed.artworks
          : structuredClone(INITIAL_STUDIO_STATE.artworks),
        videos: Array.isArray(parsed.videos)
          ? parsed.videos
          : structuredClone(INITIAL_STUDIO_STATE.videos),
        enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
      };
    } catch {
      return structuredClone(INITIAL_STUDIO_STATE);
    }
  }

  saveState(state: StudioState): void {
    try {
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Failed to persist local demo state:', err);
    }
  }

  async resetState(): Promise<StudioState> {
    localStorage.removeItem(STATE_STORAGE_KEY);
    try {
      await this.clearAllMediaBlobs();
    } catch {
      // Ignore IndexedDB clear failure in restricted modes
    }
    return structuredClone(INITIAL_STUDIO_STATE);
  }

  async saveMediaBlob(record: StoredMediaBlob): Promise<void> {
    const db = await openMediaDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE, 'readwrite');
      tx.objectStore(MEDIA_STORE).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to store media blob.'));
    });
  }

  async getMediaBlob(id: string): Promise<StoredMediaBlob | null> {
    try {
      const db = await openMediaDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(MEDIA_STORE, 'readonly');
        const req = tx.objectStore(MEDIA_STORE).get(id);
        req.onsuccess = () => resolve((req.result as StoredMediaBlob | undefined) ?? null);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return null;
    }
  }

  async deleteMediaBlob(id: string): Promise<void> {
    try {
      const db = await openMediaDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(MEDIA_STORE, 'readwrite');
        tx.objectStore(MEDIA_STORE).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // Ignore deletion errors if DB unavailable
    }
  }

  async clearAllMediaBlobs(): Promise<void> {
    const db = await openMediaDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE, 'readwrite');
      tx.objectStore(MEDIA_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
}

export const storageAdapter = new LocalBrowserStorageAdapter();

// ---------- Media Processing & Validation Utilities ----------

export const ACCEPTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
];

export const ACCEPTED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];

export const MAX_IMAGE_SIZE_BYTES = 18 * 1024 * 1024; // 18 MB original quality
export const MAX_VIDEO_SIZE_BYTES = 60 * 1024 * 1024; // 60 MB local demo limit

export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return `Unsupported image format (${file.type || 'unknown'}). Supported: JPEG, PNG, WebP, AVIF.`;
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `File exceeds ${Math.round(MAX_IMAGE_SIZE_BYTES / (1024 * 1024))} MB limit (${formatFileSize(file.size)}).`;
  }
  return null;
}

export function validateVideoFile(file: File): string | null {
  if (!ACCEPTED_VIDEO_TYPES.includes(file.type)) {
    return `Unsupported video format (${file.type || 'unknown'}). Supported: MP4, WebM, MOV.`;
  }
  if (file.size > MAX_VIDEO_SIZE_BYTES) {
    return `Video exceeds ${Math.round(MAX_VIDEO_SIZE_BYTES / (1024 * 1024))} MB demo storage limit.`;
  }
  return null;
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function computeAspectHint(width: number, height: number): AspectHint {
  if (!width || !height) return 'square';
  const ratio = width / height;
  if (ratio >= 1.55) return 'wide';
  if (ratio >= 1.15) return 'landscape';
  if (ratio <= 0.85) return 'portrait';
  return 'square';
}

/**
 * Extracts natural dimensions and generates a non-destructive WebP/JPEG display
 * thumbnail derivative (max 800px edge) while keeping the original file untouched.
 */
export function processUploadedImage(file: File): Promise<{
  width: number;
  height: number;
  aspectHint: AspectHint;
  thumbnailBlob: Blob;
}> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const width = img.naturalWidth || 1200;
      const height = img.naturalHeight || 1200;
      const aspectHint = computeAspectHint(width, height);

      const maxEdge = 840;
      const scale = Math.min(1, maxEdge / Math.max(width, height));
      const targetW = Math.max(1, Math.round(width * scale));
      const targetH = Math.max(1, Math.round(height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(objectUrl);
        resolve({ width, height, aspectHint, thumbnailBlob: file });
        return;
      }
      ctx.drawImage(img, 0, 0, targetW, targetH);
      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(objectUrl);
          resolve({
            width,
            height,
            aspectHint,
            thumbnailBlob: blob ?? file,
          });
        },
        'image/webp',
        0.84
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Unable to decode image "${file.name}".`));
    };
    img.src = objectUrl;
  });
}

// ---------- Video & Social Media URL Parser ----------

export interface ParsedSocialVideo {
  valid: boolean;
  platform: VideoPlatform;
  normalizedUrl: string;
  embedUrl?: string;
  embeddable: boolean;
  note: string;
  error?: string;
}

export function parseMediaUrl(rawUrl: string): ParsedSocialVideo {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      valid: false,
      platform: 'direct-url',
      normalizedUrl: '',
      embeddable: false,
      note: '',
      error: 'Please enter a valid video or social media URL.',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
  } catch {
    return {
      valid: false,
      platform: 'direct-url',
      normalizedUrl: trimmed,
      embeddable: false,
      note: '',
      error: 'URL format is invalid. Include https:// and a valid domain.',
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      valid: false,
      platform: 'direct-url',
      normalizedUrl: trimmed,
      embeddable: false,
      note: '',
      error: 'Only http:// and https:// URLs are supported.',
    };
  }

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

  // YouTube
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') {
    let videoId = '';
    if (host === 'youtu.be') {
      videoId = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
    } else if (parsed.pathname.startsWith('/shorts/')) {
      videoId = parsed.pathname.split('/')[2] ?? '';
    } else if (parsed.pathname.startsWith('/embed/')) {
      videoId = parsed.pathname.split('/')[2] ?? '';
    } else {
      videoId = parsed.searchParams.get('v') ?? '';
    }

    if (/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
      return {
        valid: true,
        platform: 'youtube',
        normalizedUrl: parsed.toString(),
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
        embeddable: true,
        note: 'Official YouTube privacy-enhanced embed ready.',
      };
    }
    return {
      valid: true,
      platform: 'youtube',
      normalizedUrl: parsed.toString(),
      embeddable: false,
      note: 'Detected a YouTube channel or playlist URL. Provide an individual video or Shorts URL for inline playback; a fallback link will be displayed.',
    };
  }

  // Instagram
  if (host === 'instagram.com' || host === 'instagr.am') {
    const match = parsed.pathname.match(/^\/(p|reel|tv)\/([a-zA-Z0-9_-]+)/);
    if (match) {
      const kind = match[1];
      const code = match[2];
      return {
        valid: true,
        platform: 'instagram',
        normalizedUrl: parsed.toString(),
        embedUrl: `https://www.instagram.com/${kind}/${code}/embed/captioned/`,
        embeddable: true,
        note: 'Official Instagram post/reel embed generated. Private, age-restricted, or deleted posts will automatically display a direct fallback link.',
      };
    }
    return {
      valid: true,
      platform: 'instagram',
      normalizedUrl: parsed.toString(),
      embeddable: false,
      note: 'Instagram profile pages cannot be embedded directly without Meta API authorization. A curated studio link card will be displayed instead.',
    };
  }

  // Facebook
  if (host === 'facebook.com' || host === 'm.facebook.com' || host === 'fb.watch') {
    const isVideoOrReel =
      host === 'fb.watch' ||
      parsed.pathname.includes('/videos/') ||
      parsed.pathname.includes('/reel/') ||
      parsed.pathname.includes('/watch');
    if (isVideoOrReel) {
      return {
        valid: true,
        platform: 'facebook',
        normalizedUrl: parsed.toString(),
        embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
          parsed.toString()
        )}&show_text=false`,
        embeddable: true,
        note: 'Official Facebook video embed plugin generated. Availability depends on the post’s public privacy settings and browser cookie rules.',
      };
    }
    return {
      valid: true,
      platform: 'facebook',
      normalizedUrl: parsed.toString(),
      embeddable: false,
      note: 'Facebook page or non-video post detected. Because privacy settings often block iframes, a styled studio card with a direct fallback link will be shown.',
    };
  }

  // Direct video URL
  if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(parsed.pathname)) {
    return {
      valid: true,
      platform: 'direct-url',
      normalizedUrl: parsed.toString(),
      embedUrl: parsed.toString(),
      embeddable: true,
      note: 'Direct HTML5 video stream URL detected. Playback requires the remote host to permit cross-origin video loading.',
    };
  }

  return {
    valid: false,
    platform: 'direct-url',
    normalizedUrl: parsed.toString(),
    embeddable: false,
    note: '',
    error:
      'Supported sources: YouTube, Instagram, Facebook, or direct .mp4 / .webm video URLs.',
  };
}
