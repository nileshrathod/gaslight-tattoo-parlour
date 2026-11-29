import { useEffect, useState } from 'react';
import { storageAdapter } from '../services/storageAdapter';
import { resolveAssetUrl } from '../utils/assetUrl';

/**
 * Resolves either a static URL or an IndexedDB-stored Blob into an Object URL,
 * automatically revoking temporary Object URLs when unmounted or changed.
 */
export function useResolvedMediaUrl(
  staticUrl?: string,
  mediaId?: string
): { src: string | null; loading: boolean } {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(mediaId && !staticUrl));

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;

    if (!mediaId) {
      setBlobUrl(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    storageAdapter
      .getMediaBlob(mediaId)
      .then((record) => {
        if (!active) return;
        if (record?.blob) {
          createdUrl = URL.createObjectURL(record.blob);
          setBlobUrl(createdUrl);
        } else {
          setBlobUrl(null);
        }
      })
      .catch(() => {
        if (active) setBlobUrl(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [mediaId]);

  const resolved = blobUrl || resolveAssetUrl(staticUrl) || null;
  return { src: resolved, loading };
}
