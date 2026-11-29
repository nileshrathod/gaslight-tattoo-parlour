import React, { useMemo, useRef, useState } from 'react';
import { Expand } from 'lucide-react';
import { ArtistProfile, ArtworkItem } from '../types/studio';
import { ResilientImage } from './ResilientImage';
import { ArtworkLightbox } from './ArtworkLightbox';

interface EditorialGalleryGridProps {
  artworks: ArtworkItem[];
  artists: ArtistProfile[];
  initialLimit?: number;
  loadMoreStep?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  onResetFilters?: () => void;
}

/**
 * Editorial asymmetric grid mapping: mixes 2-column feature frames with portrait,
 * square, and landscape ratios so the portfolio feels curated like a monograph
 * rather than a uniform 3-column template.
 */
function getEditorialTileLayout(item: ArtworkItem, index: number): {
  colSpanClass: string;
  aspectClass: string;
} {
  if (item.featured && index === 0) {
    return {
      colSpanClass: 'sm:col-span-2 lg:col-span-7',
      aspectClass: 'aspect-[4/3] sm:aspect-[16/11]',
    };
  }
  if (index === 1) {
    return {
      colSpanClass: 'sm:col-span-2 lg:col-span-5',
      aspectClass: 'aspect-[3/4] sm:aspect-[4/5] lg:aspect-auto lg:h-full',
    };
  }
  if (item.aspectHint === 'wide') {
    return {
      colSpanClass: 'sm:col-span-2 lg:col-span-8',
      aspectClass: 'aspect-[16/10]',
    };
  }
  if (item.aspectHint === 'portrait') {
    return {
      colSpanClass: 'sm:col-span-1 lg:col-span-4',
      aspectClass: 'aspect-[3/4]',
    };
  }
  if (item.aspectHint === 'landscape') {
    return {
      colSpanClass: 'sm:col-span-2 lg:col-span-6',
      aspectClass: 'aspect-[4/3]',
    };
  }
  return {
    colSpanClass: 'sm:col-span-1 lg:col-span-4',
    aspectClass: 'aspect-square',
  };
}

export function EditorialGalleryGrid({
  artworks,
  artists,
  initialLimit = 8,
  loadMoreStep = 6,
  emptyTitle = 'No artworks match the current selection',
  emptyDescription = 'Try selecting a different style filter, artist, or gallery collection.',
  onResetFilters,
}: EditorialGalleryGridProps) {
  const [visibleCount, setVisibleCount] = useState(initialLimit);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const activeTriggerRef = useRef<HTMLElement | null>(null);

  const artistMap = useMemo(() => {
    const map = new Map<string, ArtistProfile>();
    artists.forEach((a) => map.set(a.id, a));
    return map;
  }, [artists]);

  const visibleArtworks = useMemo(
    () => artworks.slice(0, visibleCount),
    [artworks, visibleCount]
  );

  if (artworks.length === 0) {
    return (
      <div className="py-20 px-6 border border-[#E2DDD4] dark:border-[#1F1F1F] bg-white/60 dark:bg-[#111111] text-center">
        <h3 className="font-serif text-2xl text-[#141311] dark:text-[#F3F1EC] mb-2">
          {emptyTitle}
        </h3>
        <p className="text-sm text-[#615B52] dark:text-[#9E978B] max-w-md mx-auto mb-6">
          {emptyDescription}
        </p>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="px-5 py-2.5 text-sm font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A] hover:opacity-90 transition-opacity"
          >
            Show All Work
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5 lg:gap-7">
        {visibleArtworks.map((item, idx) => {
          const { colSpanClass, aspectClass } = getEditorialTileLayout(item, idx);
          const artist = artistMap.get(item.artistId);

          return (
            <article key={item.id} className={`group flex flex-col ${colSpanClass}`}>
              <button
                type="button"
                onClick={(e) => {
                  activeTriggerRef.current = e.currentTarget;
                  setLightboxIndex(idx);
                }}
                aria-label={`Inspect ${item.title} (${item.category}) in full-screen viewer`}
                className="relative w-full flex-1 text-left overflow-hidden bg-[#EAE5DC] dark:bg-[#131313] focus-visible:ring-2 focus-visible:ring-[#8C6A34] dark:focus-visible:ring-[#C8A468]"
              >
                <div className={`w-full ${aspectClass} overflow-hidden`}>
                  <ResilientImage
                    src={item.thumbnailUrl || item.imageUrl}
                    mediaId={item.thumbMediaId || item.mediaId}
                    alt={`${item.title} — ${item.category} tattoo artwork`}
                    title={item.title}
                    width={item.width}
                    height={item.height}
                    loading={idx < 2 ? 'eager' : 'lazy'}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </div>

                {/* Subtle editorial hover veil with affordance icon */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 flex items-end justify-between p-4 sm:p-5"
                >
                  <span className="text-xs font-medium text-[#F3F1EC] tracking-wide">
                    Inspect full resolution
                  </span>
                  <span className="w-9 h-9 inline-flex items-center justify-center bg-black/60 border border-white/20 text-[#F3F1EC]">
                    <Expand className="w-4 h-4" />
                  </span>
                </div>
              </button>

              {/* Clean unboxed editorial caption metadata */}
              <div className="pt-3 flex items-baseline justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-serif text-lg sm:text-xl text-[#141311] dark:text-[#F3F1EC] leading-snug truncate">
                    {item.title}
                  </h3>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#615B52] dark:text-[#9A9388]">
                    <span>{item.category}</span>
                    {artist && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{artist.name}</span>
                      </>
                    )}
                    {item.placement && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{item.placement}</span>
                      </>
                    )}
                  </div>
                </div>
                <span className="font-mono text-[11px] text-[#7D766B] dark:text-[#7D766B] tabular-nums shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </div>
            </article>
          );
        })}
      </div>

      {visibleCount < artworks.length && (
        <div className="mt-12 flex flex-col items-center gap-3">
          <p className="font-mono text-xs text-[#6E675D] dark:text-[#8E877C] tabular-nums">
            Showing {visibleArtworks.length} of {artworks.length} works
          </p>
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + loadMoreStep)}
            className="px-7 py-3 text-sm font-medium border border-[#141311] dark:border-[#F3F1EC] text-[#141311] dark:text-[#F3F1EC] hover:bg-[#141311] hover:text-[#F6F4F0] dark:hover:bg-[#F3F1EC] dark:hover:text-[#0A0A0A] transition-colors"
          >
            Load More Artwork
          </button>
        </div>
      )}

      <ArtworkLightbox
        artworks={artworks}
        currentIndex={lightboxIndex}
        artists={artists}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={(nextIdx) => setLightboxIndex(nextIdx)}
        triggerRef={activeTriggerRef}
      />
    </>
  );
}
