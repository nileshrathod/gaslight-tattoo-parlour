import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  CheckSquare,
  Edit3,
  Eye,
  EyeOff,
  FolderPlus,
  Search,
  Square,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useStudio } from '../../context/StudioContext';
import { ArtworkCategory, ArtworkItem, GalleryCollection } from '../../types/studio';
import { ALL_ARTWORK_CATEGORIES } from '../../data/seedData';
import { ResilientImage } from '../../components/ResilientImage';
import { processUploadedImage, storageAdapter, validateImageFile } from '../../services/storageAdapter';

export function AdminGalleryPage() {
  const {
    state,
    addGallery,
    updateGallery,
    deleteGallery,
    updateArtwork,
    deleteArtworks,
    reorderArtwork,
    bulkAssignArtworks,
    addToast,
  } = useStudio();

  // Gallery creation / editing state
  const [newGalleryTitle, setNewGalleryTitle] = useState('');
  const [newGalleryDesc, setNewGalleryDesc] = useState('');
  const [editingGallery, setEditingGallery] = useState<GalleryCollection | null>(null);

  // Artwork filters & selection
  const [filterGalleryId, setFilterGalleryId] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkCategory, setBulkCategory] = useState<ArtworkCategory | ''>('');
  const [bulkArtistId, setBulkArtistId] = useState<string>('');
  const [bulkGalleryId, setBulkGalleryId] = useState<string>('');
  const [editingArtwork, setEditingArtwork] = useState<ArtworkItem | null>(null);

  const sortedArtworks = useMemo(
    () => [...state.artworks].sort((a, b) => a.sortOrder - b.sortOrder),
    [state.artworks]
  );

  const filteredArtworks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedArtworks.filter((item) => {
      if (filterGalleryId !== 'all' && !item.galleryIds.includes(filterGalleryId)) return false;
      if (filterCategory !== 'all' && item.category !== filterCategory) return false;
      if (q) {
        const hay = `${item.title} ${item.caption} ${item.category} ${item.placement || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sortedArtworks, filterGalleryId, filterCategory, searchQuery]);

  const handleCreateGallery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGalleryTitle.trim()) return;
    const slug = newGalleryTitle
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    addGallery({
      title: newGalleryTitle.trim(),
      slug: slug || `gallery-${Date.now()}`,
      description: newGalleryDesc.trim() || 'Curated studio portfolio collection.',
      status: 'published',
      featured: false,
      sortOrder: state.galleries.length + 1,
    });
    setNewGalleryTitle('');
    setNewGalleryDesc('');
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredArtworks.length && filteredArtworks.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredArtworks.map((a) => a.id));
    }
  };

  const handleApplyBulk = () => {
    if (selectedIds.length === 0) return;
    if (!bulkCategory && !bulkArtistId && !bulkGalleryId) {
      addToast({ type: 'info', title: 'Select at least one bulk update field first' });
      return;
    }
    bulkAssignArtworks(selectedIds, {
      category: bulkCategory || undefined,
      artistId: bulkArtistId || undefined,
      galleryId: bulkGalleryId || undefined,
    });
    setSelectedIds([]);
    setBulkCategory('');
    setBulkArtistId('');
    setBulkGalleryId('');
  };

  const handleReplaceImage = async (artwork: ArtworkItem, file: File) => {
    const err = validateImageFile(file);
    if (err) {
      addToast({ type: 'error', title: 'Invalid replacement file', description: err });
      return;
    }
    try {
      const processed = await processUploadedImage(file);
      const mediaId = `media-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const thumbMediaId = `thumb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

      await storageAdapter.saveMediaBlob({
        id: mediaId,
        blob: file,
        fileName: file.name,
        mimeType: file.type,
        size: file.size,
        width: processed.width,
        height: processed.height,
        createdAt: new Date().toISOString(),
      });
      await storageAdapter.saveMediaBlob({
        id: thumbMediaId,
        blob: processed.thumbnailBlob,
        fileName: `thumb-${file.name}`,
        mimeType: processed.thumbnailBlob.type || 'image/webp',
        size: processed.thumbnailBlob.size,
        createdAt: new Date().toISOString(),
      });

      if (artwork.mediaId) await storageAdapter.deleteMediaBlob(artwork.mediaId);
      if (artwork.thumbMediaId) await storageAdapter.deleteMediaBlob(artwork.thumbMediaId);

      const updatedFields: Partial<ArtworkItem> = {
        imageUrl: '',
        thumbnailUrl: undefined,
        mediaId,
        thumbMediaId,
        width: processed.width,
        height: processed.height,
        aspectHint: processed.aspectHint,
        fileName: file.name,
        fileSizeBytes: file.size,
        assetStatus: 'studio-uploaded',
        sourceAttribution: 'Uploaded locally via Studio Admin (IndexedDB)',
      };
      updateArtwork(artwork.id, updatedFields);
      setEditingArtwork((prev) => (prev ? { ...prev, ...updatedFields } : null));
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Replacement failed',
        description: error instanceof Error ? error.message : 'Unable to process image.',
      });
    }
  };

  return (
    <div className="space-y-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2DDD4] dark:border-[#1E1E1E]">
        <div>
          <p className="text-xs font-medium text-[#8C6A34] dark:text-[#C8A468]">
            Curated Collections
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl mt-1">Galleries &amp; Artwork</h1>
        </div>
        <Link
          to="/admin/media"
          className="px-4 py-2.5 text-sm font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A] whitespace-nowrap self-start sm:self-auto"
        >
          Upload New Artwork
        </Link>
      </div>

      {/* Section 1: Named Galleries */}
      <section className="space-y-5">
        <h2 className="font-serif text-2xl sm:text-3xl">Named Galleries</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.galleries.map((gal) => {
            const count = state.artworks.filter((a) => a.galleryIds.includes(gal.id)).length;
            return (
              <div
                key={gal.id}
                className="p-5 border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212] flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#6E675D] dark:text-[#8E877C]">
                    <span>{gal.status === 'published' ? 'Published' : 'Draft'}</span>
                    <span className="font-mono tabular-nums">{count} pieces</span>
                  </div>
                  <h3 className="font-serif text-2xl">{gal.title}</h3>
                  <p className="text-xs text-[#5C564D] dark:text-[#A39C91] leading-relaxed">
                    {gal.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#ECE7DE] dark:border-[#1E1E1E] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingGallery(gal)}
                      className="font-medium hover:text-[#8C6A34] dark:hover:text-[#C8A468]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateGallery(gal.id, {
                          status: gal.status === 'published' ? 'draft' : 'published',
                        })
                      }
                      className="text-[#5C564D] dark:text-[#A39C91] hover:text-[#141311] dark:hover:text-[#F3F1EC]"
                    >
                      {gal.status === 'published' ? 'Set Draft' : 'Publish'}
                    </button>
                    <Link
                      to={`/gallery?collection=${encodeURIComponent(gal.id)}`}
                      className="text-[#5C564D] dark:text-[#A39C91] hover:text-[#141311] dark:hover:text-[#F3F1EC]"
                    >
                      Preview
                    </Link>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteGallery(gal.id)}
                    aria-label={`Delete gallery ${gal.title}`}
                    className="text-[#6E675D] hover:text-[#A4243B] dark:hover:text-[#F28482]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Add New Named Gallery Form */}
        <form
          onSubmit={handleCreateGallery}
          className="p-5 border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212] grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
        >
          <div className="md:col-span-4">
            <label htmlFor="new-gal-title" className="block text-xs font-medium mb-1.5">
              New Gallery Name
            </label>
            <input
              id="new-gal-title"
              type="text"
              required
              value={newGalleryTitle}
              onChange={(e) => setNewGalleryTitle(e.target.value)}
              placeholder="e.g. Healed Blackwork 2026"
              className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
            />
          </div>
          <div className="md:col-span-5">
            <label htmlFor="new-gal-desc" className="block text-xs font-medium mb-1.5">
              Description
            </label>
            <input
              id="new-gal-desc"
              type="text"
              value={newGalleryDesc}
              onChange={(e) => setNewGalleryDesc(e.target.value)}
              placeholder="Short editorial description for this collection..."
              className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
            />
          </div>
          <div className="md:col-span-3">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A]"
            >
              <FolderPlus className="w-4 h-4" aria-hidden="true" />
              Create Gallery
            </button>
          </div>
        </form>
      </section>

      {/* Section 2: Artwork Catalog, Reordering & Bulk Operations */}
      <section className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <h2 className="font-serif text-2xl sm:text-3xl">
            Artwork Catalog ({filteredArtworks.length})
          </h2>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by gallery"
              value={filterGalleryId}
              onChange={(e) => setFilterGalleryId(e.target.value)}
              className="px-3 py-2 text-xs bg-white dark:bg-[#121212] border border-[#D8D2C7] dark:border-[#262626]"
            >
              <option value="all">All Galleries</option>
              {state.galleries.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by category"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 text-xs bg-white dark:bg-[#121212] border border-[#D8D2C7] dark:border-[#262626]"
            >
              <option value="all">All Categories</option>
              {ALL_ARTWORK_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-[#7D766B] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search artwork..."
                className="pl-8 pr-3 py-2 text-xs bg-white dark:bg-[#121212] border border-[#D8D2C7] dark:border-[#262626]"
              />
            </div>
          </div>
        </div>

        {/* Bulk Action Toolbar */}
        <div className="p-3.5 border border-[#E2DDD4] dark:border-[#1E1E1E] bg-[#EFECE6]/70 dark:bg-[#121212] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={toggleSelectAll}
            className="inline-flex items-center gap-2 text-xs font-medium"
          >
            {selectedIds.length === filteredArtworks.length && filteredArtworks.length > 0 ? (
              <CheckSquare className="w-4 h-4 text-[#8C6A34] dark:text-[#C8A468]" />
            ) : (
              <Square className="w-4 h-4" />
            )}
            <span>
              {selectedIds.length > 0
                ? `${selectedIds.length} selected`
                : 'Select all visible'}
            </span>
          </button>

          {selectedIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Bulk assign category"
                value={bulkCategory}
                onChange={(e) => setBulkCategory(e.target.value as ArtworkCategory | '')}
                className="px-2.5 py-1.5 text-xs bg-white dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
              >
                <option value="">Set Category...</option>
                {ALL_ARTWORK_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                aria-label="Bulk assign artist"
                value={bulkArtistId}
                onChange={(e) => setBulkArtistId(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-white dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
              >
                <option value="">Assign Artist...</option>
                {state.artists.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Bulk add to gallery"
                value={bulkGalleryId}
                onChange={(e) => setBulkGalleryId(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-white dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
              >
                <option value="">Add to Gallery...</option>
                {state.galleries.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleApplyBulk}
                className="px-3 py-1.5 text-xs font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A]"
              >
                Apply
              </button>

              <button
                type="button"
                onClick={() => {
                  void deleteArtworks(selectedIds);
                  setSelectedIds([]);
                }}
                className="px-3 py-1.5 text-xs font-medium border border-[#A4243B] text-[#A4243B] dark:border-[#F28482] dark:text-[#F28482]"
              >
                Delete Selected
              </button>
            </div>
          )}
        </div>

        {/* Artwork List */}
        <div className="divide-y divide-[#E2DDD4] dark:divide-[#1E1E1E] border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212]">
          {filteredArtworks.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#6E675D] dark:text-[#8E877C]">
              No artworks match your filter.
            </p>
          ) : (
            filteredArtworks.map((art, index) => {
              const artist = state.artists.find((a) => a.id === art.artistId);
              const isSelected = selectedIds.includes(art.id);

              return (
                <div
                  key={art.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-[#FAF8F4] dark:hover:bg-[#161616] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => toggleSelect(art.id)}
                      aria-label={`Select ${art.title}`}
                      className="p-1 text-[#5C564D] dark:text-[#A39C91]"
                    >
                      {isSelected ? (
                        <CheckSquare className="w-4 h-4 text-[#8C6A34] dark:text-[#C8A468]" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>

                    <div className="w-16 h-16 shrink-0 overflow-hidden bg-[#EAE5DC] dark:bg-[#1A1A1A]">
                      <ResilientImage
                        src={art.thumbnailUrl || art.imageUrl}
                        mediaId={art.thumbMediaId || art.mediaId}
                        alt={art.title}
                        title={art.title}
                      />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <h3 className="font-serif text-xl truncate">{art.title}</h3>
                      {art.featured && (
                        <span className="text-xs font-medium text-[#8C6A34] dark:text-[#C8A468]">
                          · Featured
                        </span>
                      )}
                      {art.status === 'draft' && (
                        <span className="text-xs text-[#A4243B] dark:text-[#F28482]">· Draft</span>
                      )}
                    </div>
                    <p className="text-xs text-[#6E675D] dark:text-[#968F84]">
                      {art.category} · {artist?.name || 'Unassigned'} · {art.width}×{art.height}px ·{' '}
                      {art.assetStatus === 'demo-replaceable'
                        ? 'Demo replaceable asset'
                        : 'Studio upload'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => reorderArtwork(art.id, 'up')}
                      disabled={index === 0}
                      aria-label={`Move ${art.title} up`}
                      className="w-9 h-9 inline-flex items-center justify-center border border-[#DDD7CC] dark:border-[#262626] disabled:opacity-30"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => reorderArtwork(art.id, 'down')}
                      disabled={index === filteredArtworks.length - 1}
                      aria-label={`Move ${art.title} down`}
                      className="w-9 h-9 inline-flex items-center justify-center border border-[#DDD7CC] dark:border-[#262626] disabled:opacity-30"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateArtwork(art.id, { featured: !art.featured })}
                      aria-label={art.featured ? 'Remove featured status' : 'Mark as featured'}
                      title="Toggle featured"
                      className={`w-9 h-9 inline-flex items-center justify-center border border-[#DDD7CC] dark:border-[#262626] ${
                        art.featured ? 'text-[#8C6A34] dark:text-[#C8A468]' : 'text-[#6E675D]'
                      }`}
                    >
                      <Star className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateArtwork(art.id, {
                          status: art.status === 'published' ? 'draft' : 'published',
                        })
                      }
                      aria-label={
                        art.status === 'published' ? 'Hide artwork (draft)' : 'Publish artwork'
                      }
                      title="Toggle visibility"
                      className="w-9 h-9 inline-flex items-center justify-center border border-[#DDD7CC] dark:border-[#262626]"
                    >
                      {art.status === 'published' ? (
                        <Eye className="w-4 h-4" />
                      ) : (
                        <EyeOff className="w-4 h-4 text-[#A4243B] dark:text-[#F28482]" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingArtwork(art)}
                      aria-label={`Edit ${art.title}`}
                      className="w-9 h-9 inline-flex items-center justify-center border border-[#DDD7CC] dark:border-[#262626]"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteArtworks([art.id])}
                      aria-label={`Delete ${art.title}`}
                      className="w-9 h-9 inline-flex items-center justify-center border border-[#DDD7CC] dark:border-[#262626] hover:text-[#A4243B] dark:hover:text-[#F28482]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Edit Gallery Modal */}
      {editingGallery && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit gallery details"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div className="max-w-lg w-full bg-white dark:bg-[#141414] border border-[#DDD7CC] dark:border-[#262626] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl">Edit Gallery</h3>
              <button
                type="button"
                onClick={() => setEditingGallery(null)}
                aria-label="Close modal"
                className="p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Gallery Title</label>
                <input
                  type="text"
                  value={editingGallery.title}
                  onChange={(e) =>
                    setEditingGallery({ ...editingGallery, title: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingGallery.description}
                  onChange={(e) =>
                    setEditingGallery({ ...editingGallery, description: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingGallery(null)}
                className="px-4 py-2 text-xs font-medium border border-[#D8D2C7] dark:border-[#262626]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  updateGallery(editingGallery.id, {
                    title: editingGallery.title,
                    description: editingGallery.description,
                  });
                  setEditingGallery(null);
                }}
                className="px-4 py-2 text-xs font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A]"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Artwork Modal (Metadata + Image Replacement) */}
      {editingArtwork && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit artwork metadata"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="max-w-xl w-full bg-white dark:bg-[#141414] border border-[#DDD7CC] dark:border-[#262626] p-6 space-y-4 my-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl">Edit Artwork</h3>
              <button
                type="button"
                onClick={() => setEditingArtwork(null)}
                aria-label="Close modal"
                className="p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Title</label>
                <input
                  type="text"
                  value={editingArtwork.title}
                  onChange={(e) =>
                    setEditingArtwork({ ...editingArtwork, title: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Category</label>
                <select
                  value={editingArtwork.category}
                  onChange={(e) =>
                    setEditingArtwork({
                      ...editingArtwork,
                      category: e.target.value as ArtworkCategory,
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
                >
                  {ALL_ARTWORK_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Artist</label>
                <select
                  value={editingArtwork.artistId}
                  onChange={(e) =>
                    setEditingArtwork({ ...editingArtwork, artistId: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
                >
                  {state.artists.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Placement</label>
                <input
                  type="text"
                  value={editingArtwork.placement || ''}
                  onChange={(e) =>
                    setEditingArtwork({ ...editingArtwork, placement: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Caption / Notes</label>
              <textarea
                rows={2}
                value={editingArtwork.caption}
                onChange={(e) =>
                  setEditingArtwork({ ...editingArtwork, caption: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
              />
            </div>

            <div>
              <p className="text-xs font-medium mb-1.5">Assigned Galleries</p>
              <div className="flex flex-wrap gap-3">
                {state.galleries.map((g) => {
                  const checked = editingArtwork.galleryIds.includes(g.id);
                  return (
                    <label key={g.id} className="inline-flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          const next = e.target.checked
                            ? [...editingArtwork.galleryIds, g.id]
                            : editingArtwork.galleryIds.filter((id) => id !== g.id);
                          setEditingArtwork({ ...editingArtwork, galleryIds: next });
                        }}
                      />
                      <span>{g.title}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-[#ECE7DE] dark:border-[#222222]">
              <label className="block text-xs font-medium mb-1.5">
                Replace Original Image File (Non-Destructive IndexedDB Upload)
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleReplaceImage(editingArtwork, file);
                }}
                className="text-xs file:mr-3 file:px-3 file:py-1.5 file:border-0 file:bg-[#EAE5DC] dark:file:bg-[#242424] file:text-xs"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingArtwork(null)}
                className="px-4 py-2 text-xs font-medium border border-[#D8D2C7] dark:border-[#262626]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  updateArtwork(editingArtwork.id, {
                    title: editingArtwork.title,
                    category: editingArtwork.category,
                    artistId: editingArtwork.artistId,
                    placement: editingArtwork.placement,
                    caption: editingArtwork.caption,
                    galleryIds: editingArtwork.galleryIds,
                  });
                  setEditingArtwork(null);
                }}
                className="px-4 py-2 text-xs font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A]"
              >
                Save Artwork
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
