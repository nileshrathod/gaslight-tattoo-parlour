import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { ArtworkCategory } from '../types/studio';
import { SeoHead } from '../components/SeoHead';
import { ResilientImage } from '../components/ResilientImage';
import { EditorialGalleryGrid } from '../components/EditorialGalleryGrid';

export function ArtistDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { state } = useStudio();
  const [selectedCategory, setSelectedCategory] = useState<ArtworkCategory | 'All'>('All');

  const artist = state.artists.find((a) => a.slug === slug && a.status === 'published');

  const artistArtworks = useMemo(() => {
    if (!artist) return [];
    return [...state.artworks]
      .filter((a) => a.artistId === artist.id && a.status === 'published')
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [artist, state.artworks]);

  const artistCategories = useMemo(() => {
    const present = new Set<ArtworkCategory>();
    artistArtworks.forEach((a) => present.add(a.category));
    return Array.from(present);
  }, [artistArtworks]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return artistArtworks;
    return artistArtworks.filter((a) => a.category === selectedCategory);
  }, [artistArtworks, selectedCategory]);

  if (!artist) {
    return (
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-24 text-center space-y-4">
        <h1 className="font-serif text-4xl">Artist profile not found</h1>
        <p className="text-sm text-[#5C564D] dark:text-[#A39C91]">
          This profile may have been moved or updated.
        </p>
        <Link
          to="/artists"
          className="inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Artists
        </Link>
      </section>
    );
  }

  return (
    <>
      <SeoHead
        title={`${artist.name} — ${state.config.name}`}
        description={`${artist.name} (${artist.role}) portfolio at ${state.config.name}, ${state.config.streetAddress}, ${state.config.city}.`}
      />

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-16">
        <Link
          to="/artists"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#6E675D] dark:text-[#968F84] hover:text-[#141311] dark:hover:text-[#F3F1EC] mb-8 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to All Artists
        </Link>

        {/* Artist Split Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch pb-14 border-b border-[#E2DDD4] dark:border-[#1E1E1E]">
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] lg:h-full w-full overflow-hidden bg-[#EAE5DC] dark:bg-[#141414]">
              <ResilientImage
                src={artist.avatarUrl}
                mediaId={artist.avatarMediaId}
                alt={`${artist.name} studio portfolio preview`}
                title={artist.name}
                width={900}
                height={700}
                loading="eager"
              />
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <p className="text-xs font-medium text-[#8C6A34] dark:text-[#C8A468]">
                {artist.role}
              </p>
              <h1 className="font-serif text-4xl sm:text-6xl leading-[1.04] tracking-tight">
                {artist.name}
              </h1>
              <p className="text-base text-[#544E45] dark:text-[#A8A196] leading-relaxed max-w-2xl">
                {artist.bio}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6E675D] dark:text-[#968F84]">
                <span className="font-medium text-[#141311] dark:text-[#F3F1EC]">
                  Focus Areas:
                </span>
                <span>{artist.specialties.join(' · ')}</span>
              </div>

              {artist.availabilityNote && (
                <p className="text-xs text-[#6E675D] dark:text-[#968F84]">
                  <span className="font-medium text-[#141311] dark:text-[#F3F1EC]">
                    Consultations:
                  </span>{' '}
                  {artist.availabilityNote}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                to={`/contact?artist=${encodeURIComponent(artist.name)}`}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A] hover:bg-[#8C6A34] dark:hover:bg-[#C8A468] dark:hover:text-[#0A0A0A] transition-colors"
              >
                Enquire with {artist.name}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              {artist.instagramUrl && (
                <a
                  href={artist.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-5 py-3 text-sm font-medium border border-[#CFC8BC] dark:border-[#2B2B2B] hover:border-[#141311] dark:hover:border-[#F3F1EC] transition-colors"
                >
                  Instagram
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Individual Artist Portfolio */}
        <div className="pt-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <h2 className="font-serif text-3xl">Selected Portfolio</h2>
            {artistCategories.length > 1 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('All')}
                  className={`px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    selectedCategory === 'All'
                      ? 'bg-[#8C6A34] text-white dark:bg-[#C8A468] dark:text-[#0A0A0A]'
                      : 'border border-[#DDD7CC] dark:border-[#242424] text-[#5C564D] dark:text-[#A39C91]'
                  }`}
                >
                  All ({artistArtworks.length})
                </button>
                {artistCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      selectedCategory === cat
                        ? 'bg-[#8C6A34] text-white dark:bg-[#C8A468] dark:text-[#0A0A0A]'
                        : 'border border-[#DDD7CC] dark:border-[#242424] text-[#5C564D] dark:text-[#A39C91]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          <EditorialGalleryGrid
            artworks={filtered}
            artists={[artist]}
            emptyTitle="No pieces in this category yet"
            emptyDescription="Select All to inspect the artist's full portfolio."
            onResetFilters={() => setSelectedCategory('All')}
          />
        </div>
      </section>
    </>
  );
}
