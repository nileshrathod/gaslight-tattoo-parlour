import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { SeoHead } from '../components/SeoHead';
import { ResilientImage } from '../components/ResilientImage';

export function ArtistsPage() {
  const { state } = useStudio();

  const publishedArtists = useMemo(
    () =>
      [...state.artists]
        .filter((a) => a.status === 'published')
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [state.artists]
  );

  return (
    <>
      <SeoHead
        title={`Artists — ${state.config.name}`}
        description={`Explore resident artist portfolios and specialties at ${state.config.name} in Regina, Saskatchewan.`}
      />

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16 lg:py-20">
        <div className="max-w-2xl space-y-3 pb-12 border-b border-[#E2DDD4] dark:border-[#1E1E1E]">
          <p className="text-xs font-medium text-[#8C6A34] dark:text-[#C8A468]">
            Studio Roster
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl leading-[1.04] tracking-tight">
            Artists &amp; Individual Portfolios
          </h1>
          <p className="text-base text-[#5C564D] dark:text-[#A39C91] leading-relaxed">
            Each artist brings a distinct discipline and visual voice. Browse individual galleries to find the style aligned with your concept before submitting a consultation enquiry.
          </p>
        </div>

        {publishedArtists.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-serif text-2xl">Artist profiles are currently being updated.</p>
            <Link
              to="/contact"
              className="mt-4 inline-block text-sm underline underline-offset-4"
            >
              Contact the studio directly
            </Link>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {publishedArtists.map((artist) => {
              const artistWorks = state.artworks.filter(
                (w) => w.artistId === artist.id && w.status === 'published'
              );
              return (
                <article
                  key={artist.id}
                  className="group flex flex-col border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212]"
                >
                  <Link
                    to={`/artists/${artist.slug}`}
                    className="block aspect-[4/3] overflow-hidden bg-[#EAE5DC] dark:bg-[#161616]"
                  >
                    <ResilientImage
                      src={artist.avatarUrl}
                      mediaId={artist.avatarMediaId}
                      alt={`${artist.name} featured artwork`}
                      title={artist.name}
                      width={800}
                      height={600}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </Link>

                  <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-6">
                    <div className="space-y-3">
                      <p className="text-xs text-[#6E675D] dark:text-[#968F84]">
                        {artist.role}
                      </p>
                      <h2 className="font-serif text-3xl text-[#141311] dark:text-[#F3F1EC]">
                        <Link
                          to={`/artists/${artist.slug}`}
                          className="hover:text-[#8C6A34] dark:hover:text-[#C8A468] transition-colors"
                        >
                          {artist.name}
                        </Link>
                      </h2>
                      <p className="text-sm text-[#5A544B] dark:text-[#A39C91] leading-relaxed">
                        {artist.bio}
                      </p>
                      <p className="text-xs text-[#6E675D] dark:text-[#968F84] pt-1">
                        {artist.specialties.join(' · ')}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#ECE7DE] dark:border-[#1E1E1E] flex flex-wrap items-center justify-between gap-3 text-xs">
                      <span className="font-mono text-[#6E675D] dark:text-[#8E877C] tabular-nums">
                        {artistWorks.length} portfolio{' '}
                        {artistWorks.length === 1 ? 'piece' : 'pieces'}
                      </span>

                      <div className="flex items-center gap-4">
                        {artist.instagramUrl && (
                          <a
                            href={artist.instagramUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 text-[#5C564D] dark:text-[#A39C91] hover:text-[#141311] dark:hover:text-[#F3F1EC]"
                          >
                            Instagram
                            <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                          </a>
                        )}
                        <Link
                          to={`/artists/${artist.slug}`}
                          className="inline-flex items-center gap-1 font-medium text-[#141311] dark:text-[#F3F1EC] group-hover:text-[#8C6A34] dark:group-hover:text-[#C8A468] transition-colors"
                        >
                          View Profile
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
