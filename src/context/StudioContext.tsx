import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { storageAdapter } from '../services/storageAdapter';
import {
  ArtistProfile,
  ArtworkCategory,
  ArtworkItem,
  ConsultationEnquiry,
  GalleryCollection,
  MediaVideoItem,
  StudioConfig,
  StudioState,
  ToastMessage,
} from '../types/studio';

interface StudioContextValue {
  state: StudioState;
  toasts: ToastMessage[];
  storageMode: 'local-demo' | 'cloud-production';
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Config
  updateConfig: (patch: Partial<StudioConfig>) => void;

  // Galleries
  addGallery: (gallery: Omit<GalleryCollection, 'id' | 'createdAt' | 'updatedAt'>) => GalleryCollection;
  updateGallery: (id: string, patch: Partial<GalleryCollection>) => void;
  deleteGallery: (id: string) => void;

  // Artworks
  addArtwork: (artwork: Omit<ArtworkItem, 'id' | 'createdAt'>) => ArtworkItem;
  updateArtwork: (id: string, patch: Partial<ArtworkItem>) => void;
  deleteArtworks: (ids: string[]) => Promise<void>;
  reorderArtwork: (id: string, direction: 'up' | 'down') => void;
  bulkAssignArtworks: (
    ids: string[],
    patch: { category?: ArtworkCategory; artistId?: string; galleryId?: string; status?: 'published' | 'draft' }
  ) => void;

  // Artists
  addArtist: (artist: Omit<ArtistProfile, 'id'>) => ArtistProfile;
  updateArtist: (id: string, patch: Partial<ArtistProfile>) => void;
  deleteArtist: (id: string) => void;

  // Videos & Social Media
  addVideo: (video: Omit<MediaVideoItem, 'id' | 'createdAt'>) => MediaVideoItem;
  updateVideo: (id: string, patch: Partial<MediaVideoItem>) => void;
  deleteVideo: (id: string) => Promise<void>;

  // Enquiries
  submitEnquiry: (enquiry: Omit<ConsultationEnquiry, 'id' | 'submittedAt'>) => ConsultationEnquiry;
  deleteEnquiry: (id: string) => void;

  // Utilities
  resetDemoData: () => Promise<void>;
  exportStateJson: () => string;
}

const StudioContext = createContext<StudioContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StudioState>(() => storageAdapter.loadState());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    storageAdapter.saveState(state);
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = makeId('toast');
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const updateConfig = useCallback(
    (patch: Partial<StudioConfig>) => {
      setState((prev) => ({
        ...prev,
        config: { ...prev.config, ...patch },
      }));
      addToast({ type: 'success', title: 'Studio settings saved locally' });
    },
    [addToast]
  );

  const addGallery = useCallback(
    (gallery: Omit<GalleryCollection, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: GalleryCollection = {
        ...gallery,
        id: makeId('gallery'),
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) => ({
        ...prev,
        galleries: [...prev.galleries, created],
      }));
      addToast({ type: 'success', title: `Gallery "${created.title}" created` });
      return created;
    },
    [addToast]
  );

  const updateGallery = useCallback(
    (id: string, patch: Partial<GalleryCollection>) => {
      setState((prev) => ({
        ...prev,
        galleries: prev.galleries.map((g) =>
          g.id === id ? { ...g, ...patch, updatedAt: new Date().toISOString() } : g
        ),
      }));
      addToast({ type: 'success', title: 'Gallery updated' });
    },
    [addToast]
  );

  const deleteGallery = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        galleries: prev.galleries.filter((g) => g.id !== id),
        artworks: prev.artworks.map((a) => ({
          ...a,
          galleryIds: a.galleryIds.filter((gid) => gid !== id),
        })),
        videos: prev.videos.map((v) => ({
          ...v,
          galleryIds: v.galleryIds.filter((gid) => gid !== id),
        })),
      }));
      addToast({ type: 'info', title: 'Gallery removed' });
    },
    [addToast]
  );

  const addArtwork = useCallback((artwork: Omit<ArtworkItem, 'id' | 'createdAt'>) => {
    const created: ArtworkItem = {
      ...artwork,
      id: makeId('art'),
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      artworks: [...prev.artworks, created],
    }));
    return created;
  }, []);

  const updateArtwork = useCallback(
    (id: string, patch: Partial<ArtworkItem>) => {
      setState((prev) => ({
        ...prev,
        artworks: prev.artworks.map((a) => (a.id === id ? { ...a, ...patch } : a)),
      }));
      addToast({ type: 'success', title: 'Artwork updated' });
    },
    [addToast]
  );

  const deleteArtworks = useCallback(
    async (ids: string[]) => {
      const idSet = new Set(ids);
      const targets = state.artworks.filter((a) => idSet.has(a.id));
      for (const item of targets) {
        if (item.mediaId) await storageAdapter.deleteMediaBlob(item.mediaId);
        if (item.thumbMediaId) await storageAdapter.deleteMediaBlob(item.thumbMediaId);
      }
      setState((prev) => ({
        ...prev,
        artworks: prev.artworks.filter((a) => !idSet.has(a.id)),
      }));
      addToast({
        type: 'info',
        title: `${ids.length} ${ids.length === 1 ? 'artwork' : 'artworks'} deleted`,
      });
    },
    [state.artworks, addToast]
  );

  const reorderArtwork = useCallback((id: string, direction: 'up' | 'down') => {
    setState((prev) => {
      const sorted = [...prev.artworks].sort((a, b) => a.sortOrder - b.sortOrder);
      const idx = sorted.findIndex((item) => item.id === id);
      if (idx === -1) return prev;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= sorted.length) return prev;
      const copy = [...sorted];
      [copy[idx], copy[swapIdx]] = [copy[swapIdx], copy[idx]];
      const normalized = copy.map((item, index) => ({ ...item, sortOrder: index + 1 }));
      return { ...prev, artworks: normalized };
    });
  }, []);

  const bulkAssignArtworks = useCallback(
    (
      ids: string[],
      patch: {
        category?: ArtworkCategory;
        artistId?: string;
        galleryId?: string;
        status?: 'published' | 'draft';
      }
    ) => {
      const idSet = new Set(ids);
      setState((prev) => ({
        ...prev,
        artworks: prev.artworks.map((a) => {
          if (!idSet.has(a.id)) return a;
          const nextGalleryIds =
            patch.galleryId && !a.galleryIds.includes(patch.galleryId)
              ? [...a.galleryIds, patch.galleryId]
              : a.galleryIds;
          return {
            ...a,
            category: patch.category ?? a.category,
            artistId: patch.artistId ?? a.artistId,
            status: patch.status ?? a.status,
            galleryIds: nextGalleryIds,
          };
        }),
      }));
      addToast({
        type: 'success',
        title: `Updated ${ids.length} selected ${ids.length === 1 ? 'artwork' : 'artworks'}`,
      });
    },
    [addToast]
  );

  const addArtist = useCallback(
    (artist: Omit<ArtistProfile, 'id'>) => {
      const created: ArtistProfile = {
        ...artist,
        id: makeId('artist'),
      };
      setState((prev) => ({
        ...prev,
        artists: [...prev.artists, created],
      }));
      addToast({ type: 'success', title: `Artist profile "${created.name}" added` });
      return created;
    },
    [addToast]
  );

  const updateArtist = useCallback(
    (id: string, patch: Partial<ArtistProfile>) => {
      setState((prev) => ({
        ...prev,
        artists: prev.artists.map((a) => (a.id === id ? { ...a, ...patch } : a)),
      }));
      addToast({ type: 'success', title: 'Artist profile saved' });
    },
    [addToast]
  );

  const deleteArtist = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        artists: prev.artists.filter((a) => a.id !== id),
      }));
      addToast({ type: 'info', title: 'Artist profile removed' });
    },
    [addToast]
  );

  const addVideo = useCallback(
    (video: Omit<MediaVideoItem, 'id' | 'createdAt'>) => {
      const created: MediaVideoItem = {
        ...video,
        id: makeId('vid'),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        videos: [created, ...prev.videos],
      }));
      addToast({ type: 'success', title: `Media "${created.title}" added` });
      return created;
    },
    [addToast]
  );

  const updateVideo = useCallback(
    (id: string, patch: Partial<MediaVideoItem>) => {
      setState((prev) => ({
        ...prev,
        videos: prev.videos.map((v) => (v.id === id ? { ...v, ...patch } : v)),
      }));
      addToast({ type: 'success', title: 'Media item updated' });
    },
    [addToast]
  );

  const deleteVideo = useCallback(
    async (id: string) => {
      const target = state.videos.find((v) => v.id === id);
      if (target?.mediaId) {
        await storageAdapter.deleteMediaBlob(target.mediaId);
      }
      setState((prev) => ({
        ...prev,
        videos: prev.videos.filter((v) => v.id !== id),
      }));
      addToast({ type: 'info', title: 'Media item deleted' });
    },
    [state.videos, addToast]
  );

  const submitEnquiry = useCallback(
    (enquiry: Omit<ConsultationEnquiry, 'id' | 'submittedAt'>) => {
      const created: ConsultationEnquiry = {
        ...enquiry,
        id: makeId('enq'),
        submittedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        enquiries: [created, ...prev.enquiries],
      }));
      addToast({
        type: 'success',
        title: 'Consultation enquiry received (Demo)',
        description: 'Stored locally in this browser for review in Studio Admin.',
      });
      return created;
    },
    [addToast]
  );

  const deleteEnquiry = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        enquiries: prev.enquiries.filter((e) => e.id !== id),
      }));
      addToast({ type: 'info', title: 'Enquiry removed' });
    },
    [addToast]
  );

  const resetDemoData = useCallback(async () => {
    const fresh = await storageAdapter.resetState();
    setState(fresh);
    addToast({
      type: 'info',
      title: 'Demo content restored to defaults',
      description: 'Local browser edits and uploaded demo media were cleared.',
    });
  }, [addToast]);

  const exportStateJson = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const value = useMemo<StudioContextValue>(
    () => ({
      state,
      toasts,
      storageMode: storageAdapter.mode,
      addToast,
      dismissToast,
      updateConfig,
      addGallery,
      updateGallery,
      deleteGallery,
      addArtwork,
      updateArtwork,
      deleteArtworks,
      reorderArtwork,
      bulkAssignArtworks,
      addArtist,
      updateArtist,
      deleteArtist,
      addVideo,
      updateVideo,
      deleteVideo,
      submitEnquiry,
      deleteEnquiry,
      resetDemoData,
      exportStateJson,
    }),
    [
      state,
      toasts,
      addToast,
      dismissToast,
      updateConfig,
      addGallery,
      updateGallery,
      deleteGallery,
      addArtwork,
      updateArtwork,
      deleteArtworks,
      reorderArtwork,
      bulkAssignArtworks,
      addArtist,
      updateArtist,
      deleteArtist,
      addVideo,
      updateVideo,
      deleteVideo,
      submitEnquiry,
      deleteEnquiry,
      resetDemoData,
      exportStateJson,
    ]
  );

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}

export function useStudio(): StudioContextValue {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    throw new Error('useStudio must be used inside StudioProvider');
  }
  return ctx;
}
