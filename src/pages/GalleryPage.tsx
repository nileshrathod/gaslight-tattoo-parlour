import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { ArtworkCategory } from '../types/studio';
import { SeoHead } from '../components/SeoHead';
import { EditorialGalleryGrid } from '../components/EditorialGalleryGrid';
import { VideoEmbedCard } from '../components/VideoEmbedCard';

export function GalleryPage() {
  const { state } = useStudio();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialGallery = searchParams.get('collection') || 'all';
  const initialCategory = (searchParams.get('style') as ArtworkCategory | 'All') || 'All';
  const initialArtist = searchParams.get('artist') || 'all';

  const [activeTab, setActiveTab] = useState<'artwork' | 'video'>('artwork');
  const [selectedGalleryId, setSelectedGalleryId] = useState<string>(initialGallery);
  const [selectedCategory, setSelectedCategory] = useState<ArtworkCategory | 'All'>(
    initialCategory
  );
  const [selectedArtistId, setSelectedArtistId] = useState<string>(initialArtist);
  const [query, setQuery] = useState('');

  const publishedGalleries = useMemo(
    () =>
      [...state.galleries]
        .filter((g) => g.status === 'published')
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [state.galleries]
  );

  const publishedArtists = useMemo(
    () =>
      [...state.artists]
        .filter((a) => a.status === 'published')
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [state.artists]
  );

  const publishedArtworks = useMemo(
    () =>
      [...state.artworks]
        .filter((a) => a.status === 'published')
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [state.artworks]
  );

  // Only show categories supported by actual published portfolio works
  const availableCategories = useMemo(() => {
    const present = new Set<ArtworkCategory>();
    publishedArtworks.forEach((a) => present.add(a.category));
    return state.config.categories.filter((cat) => present.has(cat));
  }, [publishedArtworks, state.config.categories]);

  const filteredArtworks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publishedArtworks.filter((art) => {
      if (selectedGalleryId !== 'all' && !art.galleryIds.includes(selectedGalleryId)) {
        return false;
      }
      if (selectedCategory !== 'All' && art.category !== selectedCategory) {
        return false;
      }
      if (selectedArtistId !== 'all' && art.artistId !== selectedArtistId) {
        return false;
      }
      if (q) {
        const artistName =
          publishedArtists.find((a) => a.id === art.artistId)?.name.toLowerCase() || '';
        const haystack = `${art.title} ${art.caption} ${art.category} ${
          art.placement || ''
        } ${artistName}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    publishedArtworks,
    selectedGalleryId,
    selectedCategory,
    selectedArtistId,
    query,
    publishedArtists,
  ]);

  const publishedVideos = useMemo(
    () =>
      state.videos.filter((v) => {
        if (v.status !== 'published') return false;
        if (selectedGalleryId !== 'all' && !v.galleryIds.includes(selectedGalleryId)) {
          return false;
        }
        return true;
      }),
    [state.videos, selectedGalleryId]
  );

  const activeCollection = publishedGalleries.find((g) => g.id === selectedGalleryId);

  const resetFilters = () => {
    setSelectedGalleryId('all');
    setSelectedCategory('All');
    setSelectedArtistId('all');
    setQuery('');
    setSearchParams({});
  };

  return (
    <>
      <SeoHead
        title={`Portfolio Gallery — ${state.config.name}`}
        description={`Browse custom tattoo portfolios, black and grey, traditional, fine line, realism, and flash studies from ${state.config.name} in Regina, Saskatchewan.`}
      />

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16 lg:py-20">
        {/* Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E2DDD4] dark:border-[#1E1E1E]">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-medium text-[#8C6A34] dark:text-[#C8A468]">
              Portfolio Archive
            </p>
            <h1 className="font-serif text-4xl sm:text-6xl leading-[1.04] tracking-tight">
              {activeCollection ? activeCollection.title : 'Studio Portfolio'}
            </h1>
            <p className="text-sm sm:text-base text-[#5C564D] dark:text-[#A39C91] leading-relaxed">
              {activeCollection
                ? activeCollection.description
                : 'Click any piece to open the full-screen viewer with magnification, pan, and keyboard navigation.'}
            </p>
          </div>

          {/* Media Type Switcher */}
          <div
            role="tablist"
            aria-label="Portfolio media type"
            className="inline-flex items-center p-1 bg-[#EAE5DC] dark:bg-[#141414] border border-[#DDD7CC] dark:border-[#242424] self-start lg:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'artwork'}
              onClick={() => setActiveTab('artwork')}
              className={`px-4 py-2 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === 'artwork'
                  ? 'bg-white dark:bg-[#222222] text-[#141311] dark:text-[#F3F1EC] shadow-xs'
                  : 'text-[#615B52] dark:text-[#9A9388] hover:text-[#141311] dark:hover:text-[#F3F1EC]'
              }`}
            >
              Artwork ({publishedArtworks.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'video'}
              onClick={() => setActiveTab('video')}
              className={`px-4 py-2 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === 'video'
                  ? 'bg-white dark:bg-[#222222] text-[#141311] dark:text-[#F3F1EC] shadow-xs'
                  : 'text-[#615B52] dark:text-[#9A9388] hover:text-[#141311] dark:hover:text-[#F3F1EC]'
              }`}
            >
              Video &amp; Social ({state.videos.filter((v) => v.status === 'published').length})
            </button>
          </div>
        </div>

        {/* Named Gallery Collection Selector */}
        {publishedGalleries.length > 0 && (
          <div className="py-5 border-b border-[#E2DDD4] dark:border-[#1E1E1E] flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#6E675D] dark:text-[#8E877C] mr-2">Collection:</span>
            <button
              type="button"
              onClick={() => setSelectedGalleryId('all')}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                selectedGalleryId === 'all'
                  ? 'bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A]'
                  : 'text-[#5C564D] dark:text-[#A39C91] hover:text-[#141311] dark:hover:text-[#F3F1EC] border border-[#DDD7CC] dark:border-[#242424]'
              }`}
            >
              All Collections
            </button>
            {publishedGalleries.map((gal) => (
              <button
                key={gal.id}
                type="button"
                onClick={() => setSelectedGalleryId(gal.id)}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedGalleryId === gal.id
                    ? 'bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A]'
                    : 'text-[#5C564D] dark:text-[#A39C91] hover:text-[#141311] dark:hover:text-[#F3F1EC] border border-[#DDD7CC] dark:border-[#242424]'
                }`}
              >
                {gal.title}
              </button>
            ))}
          </div>
        )}

        {activeTab === 'artwork' ? (
          <>
            {/* Style, Artist & Search Filter Bar */}
            <div className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* Verified Style Filter Buttons */}
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Filter by tattoo style"
              >
                <button
                  type="button"
                  onClick={() => setSelectedCategory('All')}
                  aria-pressed={selectedCategory === 'All'}
                  className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                    selectedCategory === 'All'
                      ? 'bg-[#8C6A34] text-white dark:bg-[#C8A468] dark:text-[#0A0A0A]'
                      : 'bg-white dark:bg-[#141414] border border-[#DDD7CC] dark:border-[#242424] text-[#4A453E] dark:text-[#B5AEA2] hover:border-[#8C6A34] dark:hover:border-[#C8A468]'
                  }`}
                >
                  All Work
                </button>
                {availableCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    aria-pressed={selectedCategory === cat}
                    className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                      selectedCategory === cat
                        ? 'bg-[#8C6A34] text-white dark:bg-[#C8A468] dark:text-[#0A0A0A]'
                        : 'bg-white dark:bg-[#141414] border border-[#DDD7CC] dark:border-[#242424] text-[#4A453E] dark:text-[#B5AEA2] hover:border-[#8C6A34] dark:hover:border-[#C8A468]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Artist Dropdown + Search */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <label className="sr-only" htmlFor="gallery-artist-filter">
                  Filter by artist
                </label>
                <select
                  id="gallery-artist-filter"
                  value={selectedArtistId}
                  onChange={(e) => setSelectedArtistId(e.target.value)}
                  className="px-3.5 py-2 text-xs sm:text-sm bg-white dark:bg-[#141414] border border-[#DDD7CC] dark:border-[#242424] text-[#141311] dark:text-[#F3F1EC] min-w-[180px]"
                >
                  <option value="all">All Artists</option>
                  {publishedArtists.map((artist) => (
                    <option key={artist.id} value={artist.id}>
                      {artist.name}
                    </option>
                  ))}
                </select>

                <div className="relative">
                  <Search
                    className="w-4 h-4 text-[#7D766B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <label className="sr-only" htmlFor="gallery-search">
                    Search portfolio artwork
                  </label>
                  <input
                    id="gallery-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search style, placement..."
                    className="w-full sm:w-56 pl-9 pr-8 py-2 text-xs sm:text-sm bg-white dark:bg-[#141414] border border-[#DDD7CC] dark:border-[#242424] text-[#141311] dark:text-[#F3F1EC] placeholder:text-[#888175]"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7D766B] hover:text-[#141311] dark:hover:text-[#F3F1EC]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Active Filter Summary */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3 text-xs text-[#6E675D] dark:text-[#968F84]">
              <p className="font-mono tabular-nums">
                {filteredArtworks.length}{' '}
                {filteredArtworks.length === 1 ? 'piece' : 'pieces'} displayed
                {selectedCategory !== 'All' ? ` · ${selectedCategory}` : ''}
                {selectedArtistId !== 'all'
                  ? ` · ${
                      publishedArtists.find((a) => a.id === selectedArtistId)?.name || ''
                    }`
                  : ''}
              </p>
              {(selectedGalleryId !== 'all' ||
                selectedCategory !== 'All' ||
                selectedArtistId !== 'all' ||
                query) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="underline underline-offset-4 hover:text-[#141311] dark:hover:text-[#F3F1EC]"
                >
                  Reset filters
                </button>
              )}
            </div>

            <EditorialGalleryGrid
              artworks={filteredArtworks}
              artists={publishedArtists}
              initialLimit={8}
              loadMoreStep={6}
              onResetFilters={resetFilters}
            />
          </>
        ) : (
          <div className="pt-8">
            {publishedVideos.length === 0 ? (
              <div className="py-16 px-6 border border-[#E2DDD4] dark:border-[#1E1E1E] text-center">
                <h2 className="font-serif text-2xl mb-2">No video or social entries yet</h2>
                <p className="text-sm text-[#5C564D] dark:text-[#A39C91]">
                  Videos and official social links assigned to this collection will appear here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                {publishedVideos.map((vid) => (
                  <VideoEmbedCard key={vid.id} item={vid} />
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </>
  );
}
