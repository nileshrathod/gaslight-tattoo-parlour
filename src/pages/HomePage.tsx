import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { SeoHead } from '../components/SeoHead';
import { ResilientImage } from '../components/ResilientImage';
import { EditorialGalleryGrid } from '../components/EditorialGalleryGrid';

export function HomePage() {
  const { state } = useStudio();
  const { config } = state;

  const publishedArtists = useMemo(
    () =>
      [...state.artists]
        .filter((a) => a.status === 'published')
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [state.artists]
  );

  const featuredArtworks = useMemo(
    () =>
      [...state.artworks]
        .filter((a) => a.status === 'published')
        .sort((a, b) => {
          if (a.featured !== b.featured) return a.featured ? -1 : 1;
          return a.sortOrder - b.sortOrder;
        })
        .slice(0, 6),
    [state.artworks]
  );

  return (
    <>
      <SeoHead
        title={`${config.name} — Custom Tattoos & Piercing in ${config.city}, ${config.province}`}
        description={`Custom electric tattooing and professional body piercing at ${config.streetAddress}, ${config.city}, ${config.province}. Explore portfolios, resident artists, and consultation enquiries.`}
      />

      {/* 1. Editorial Split-Screen Hero */}
      <section className="border-b border-[#E2DDD4] dark:border-[#1E1E1E]">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Typographic Column */}
          <div className="lg:col-span-5 px-4 sm:px-6 lg:px-10 py-12 sm:py-16 lg:py-24 flex flex-col justify-between gap-10">
            <div className="space-y-6">
              <p className="text-xs sm:text-sm text-[#6E675D] dark:text-[#9A9388]">
                {config.streetAddress} · {config.city}, {config.province}
              </p>

              <h1 className="font-serif text-[clamp(2.5rem,4.5vw,4.15rem)] leading-[1.04] tracking-tight text-[#141311] dark:text-[#F3F1EC]">
                {config.heroHeadline}
              </h1>

              <p className="text-base text-[#544E45] dark:text-[#AAA398] leading-relaxed max-w-md">
                {config.heroSubheadline}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/gallery"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A] hover:bg-[#8C6A34] dark:hover:bg-[#C8A468] dark:hover:text-[#0A0A0A] transition-colors whitespace-nowrap"
                >
                  Explore the Work
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium border border-[#CFC8BC] dark:border-[#2B2B2B] text-[#141311] dark:text-[#F3F1EC] hover:border-[#141311] dark:hover:border-[#F3F1EC] transition-colors whitespace-nowrap"
                >
                  Contact the Studio
                </Link>
              </div>
            </div>

            <a
              href="#selected-work"
              className="hidden lg:inline-flex items-center gap-2 text-xs text-[#6E675D] dark:text-[#8E877C] hover:text-[#141311] dark:hover:text-[#F3F1EC] transition-colors w-fit"
            >
              <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Scroll to curated portfolio</span>
            </a>
          </div>

          {/* Right Full-Height Studio Photography */}
          <div className="lg:col-span-7 relative min-h-[320px] sm:min-h-[440px] lg:min-h-[640px] border-t lg:border-t-0 lg:border-l border-[#E2DDD4] dark:border-[#1E1E1E]">
            <ResilientImage
              src="/src/assets/images/hero_studio_craft_1795956659208.jpg"
              alt="Tattoo artist preparing sterile ink and needle setup inside the parlour"
              title="Gaslight Tattoo Parlour"
              width={1920}
              height={1080}
              loading="eager"
              fetchPriority="high"
              containerClassName="relative w-full h-full overflow-hidden bg-[#141414]"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Full-Width Verified Studio Information Strip Below Hero Split */}
        <div className="border-t border-[#E2DDD4] dark:border-[#1E1E1E] bg-[#EFECE6]/70 dark:bg-[#0E0E0E]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            <div>
              <p className="text-xs text-[#6E675D] dark:text-[#8E877C]">Address</p>
              <p className="mt-1 text-sm font-medium text-[#141311] dark:text-[#F3F1EC]">
                {config.streetAddress}, {config.city}, {config.province}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6E675D] dark:text-[#8E877C]">Services</p>
              <p className="mt-1 text-sm font-medium text-[#141311] dark:text-[#F3F1EC]">
                Custom Electric Tattoos · Body Piercing
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6E675D] dark:text-[#8E877C]">Listed Hours</p>
              <p className="mt-1 text-sm font-medium text-[#141311] dark:text-[#F3F1EC] tabular-nums">
                {config.hours[0]?.days}: {config.hours[0]?.hours}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6E675D] dark:text-[#8E877C]">Telephone</p>
              <p className="mt-1 text-sm font-medium text-[#141311] dark:text-[#F3F1EC] tabular-nums">
                <a
                  href={config.phoneHref}
                  className="hover:text-[#8C6A34] dark:hover:text-[#C8A468] transition-colors"
                >
                  {config.phoneDisplay}
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Immediate Editorial Portfolio Preview */}
      <section
        id="selected-work"
        className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-24"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-14">
          <div className="space-y-2.5 max-w-xl">
            <p className="text-xs font-medium text-[#8C6A34] dark:text-[#C8A468]">
              Selected Works
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl leading-[1.08] tracking-tight">
              A portfolio built for close inspection.
            </h2>
            <p className="text-sm sm:text-base text-[#5C564D] dark:text-[#A39C91] leading-relaxed">
              Select any piece to inspect full-resolution needlework, shading, and placement detail with zoom and pan controls.
            </p>
          </div>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#141311] dark:text-[#F3F1EC] hover:text-[#8C6A34] dark:hover:text-[#C8A468] underline underline-offset-8 transition-colors whitespace-nowrap shrink-0"
          >
            View Complete Gallery ({state.artworks.filter((a) => a.status === 'published').length})
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <EditorialGalleryGrid
          artworks={featuredArtworks}
          artists={publishedArtists}
          initialLimit={6}
        />
      </section>

      {/* Subtle Editorial Marquee Divider */}
      <div
        aria-hidden="true"
        className="overflow-hidden border-y border-[#E2DDD4] dark:border-[#1E1E1E] py-4 bg-[#EFECE6]/50 dark:bg-[#0E0E0E]"
      >
        <div className="flex w-max animate-editorial-marquee gap-12 text-xs sm:text-sm text-[#6E675D] dark:text-[#8E877C] tracking-wide whitespace-nowrap">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-12">
              <span>Custom Electric Tattooing</span>
              <span>·</span>
              <span>Professional Body Piercing</span>
              <span>·</span>
              <span>1620 Albert Street, Regina</span>
              <span>·</span>
              <span>Walk-Ins When Schedules Permit</span>
              <span>·</span>
              <span>Consultations by Enquiry</span>
              <span>·</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Studio Overview & Services */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6">
            <div className="aspect-[16/10] w-full overflow-hidden bg-[#EAE5DC] dark:bg-[#141414]">
              <ResilientImage
                src="/src/assets/images/studio_interior_parlour_1795956663400.jpg"
                alt="Interior view of a calm, clean tattoo parlour with framed flash walls and leather stations"
                title="Gaslight Studio Floor"
                width={1920}
                height={1080}
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-medium text-[#8C6A34] dark:text-[#C8A468]">
              The Parlour
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl leading-[1.08] tracking-tight">
              Composed craft, unhurried consultations.
            </h2>
            <p className="text-base text-[#544E45] dark:text-[#A8A196] leading-relaxed">
              {config.aboutSummary}
            </p>

            <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-[#E2DDD4] dark:border-[#1E1E1E]">
              <div className="space-y-1.5">
                <h3 className="font-serif text-2xl">01. Custom Tattooing</h3>
                <p className="text-sm text-[#5C564D] dark:text-[#9E978C] leading-relaxed">
                  Collaborative design tailored to anatomy, longevity, and personal reference, from single-session work to multi-session projects.
                </p>
              </div>
              <div className="space-y-1.5">
                <h3 className="font-serif text-2xl">02. Body Piercing</h3>
                <p className="text-sm text-[#5C564D] dark:text-[#9E978C] leading-relaxed">
                  Clean, professional ear, nose, and body piercing performed with strict hygiene standards and clear aftercare guidance.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <Link
                to="/studio"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#141311] dark:text-[#F3F1EC] hover:text-[#8C6A34] dark:hover:text-[#C8A468] underline underline-offset-8 transition-colors"
              >
                Read About the Studio &amp; Walk-Ins
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Resident Artist Showcase */}
      <section className="border-t border-[#E2DDD4] dark:border-[#1E1E1E] bg-[#EFECE6]/45 dark:bg-[#0D0D0D]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-2.5 max-w-xl">
              <p className="text-xs font-medium text-[#8C6A34] dark:text-[#C8A468]">
                Artist Portfolios
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl leading-[1.08] tracking-tight">
                Find the right hand for your piece.
              </h2>
            </div>
            <Link
              to="/artists"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#141311] dark:text-[#F3F1EC] hover:text-[#8C6A34] dark:hover:text-[#C8A468] underline underline-offset-8 transition-colors whitespace-nowrap"
            >
              All Artist Portfolios
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-8">
            {publishedArtists.map((artist) => {
              const count = state.artworks.filter(
                (a) => a.artistId === artist.id && a.status === 'published'
              ).length;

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
                      alt={`${artist.name} portfolio preview`}
                      title={artist.name}
                      width={800}
                      height={600}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </Link>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-2">
                      <p className="text-xs text-[#6E675D] dark:text-[#968F84]">
                        {artist.specialties.join(' · ')}
                      </p>
                      <h3 className="font-serif text-2xl sm:text-3xl text-[#141311] dark:text-[#F3F1EC]">
                        <Link
                          to={`/artists/${artist.slug}`}
                          className="hover:text-[#8C6A34] dark:hover:text-[#C8A468] transition-colors"
                        >
                          {artist.name}
                        </Link>
                      </h3>
                      <p className="text-sm text-[#5A544B] dark:text-[#A39C91] leading-relaxed line-clamp-3">
                        {artist.bio}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#ECE7DE] dark:border-[#1E1E1E] flex items-center justify-between text-xs">
                      <span className="font-mono text-[#6E675D] dark:text-[#8E877C] tabular-nums">
                        {count} {count === 1 ? 'work' : 'works'}
                      </span>
                      <Link
                        to={`/artists/${artist.slug}`}
                        className="inline-flex items-center gap-1 font-medium text-[#141311] dark:text-[#F3F1EC] group-hover:text-[#8C6A34] dark:group-hover:text-[#C8A468] transition-colors"
                      >
                        View Portfolio
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Visit & Consultation CTA */}
      <section className="border-t border-[#E2DDD4] dark:border-[#1E1E1E]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-medium text-[#8C6A34] dark:text-[#C8A468]">
                Visit or Enquire
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl leading-[1.08] tracking-tight">
                Start a conversation about your next piece.
              </h2>
              <p className="text-base text-[#544E45] dark:text-[#A8A196] leading-relaxed max-w-lg">
                Share your concept, approximate scale, and placement through our consultation enquiry form, or call the shop directly regarding walk-in availability.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A] hover:bg-[#8C6A34] dark:hover:bg-[#C8A468] dark:hover:text-[#0A0A0A] transition-colors"
                >
                  Submit Consultation Enquiry
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <a
                  href={config.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-5 py-3.5 text-sm font-medium border border-[#CFC8BC] dark:border-[#2B2B2B] text-[#141311] dark:text-[#F3F1EC] hover:border-[#141311] dark:hover:border-[#F3F1EC] transition-colors"
                >
                  Directions on Google Maps
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212] p-7 sm:p-9 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <p className="text-xs text-[#6E675D] dark:text-[#8E877C]">Studio Address</p>
                  <p className="text-sm font-medium leading-relaxed">
                    {config.streetAddress}
                    <br />
                    {config.city}, {config.province} {config.postalCode}
                  </p>
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs text-[#6E675D] dark:text-[#8E877C]">Direct Contact</p>
                  <p className="text-sm font-medium tabular-nums">
                    <a
                      href={config.phoneHref}
                      className="hover:text-[#8C6A34] dark:hover:text-[#C8A468] transition-colors"
                    >
                      {config.phoneDisplay}
                    </a>
                  </p>
                  <p className="text-sm text-[#5C564D] dark:text-[#A39C91] break-all">
                    <a
                      href={`mailto:${config.email}`}
                      className="hover:text-[#8C6A34] dark:hover:text-[#C8A468] transition-colors"
                    >
                      {config.email}
                    </a>
                  </p>
                </div>
              </div>

              <div className="pt-5 border-t border-[#ECE7DE] dark:border-[#1E1E1E] space-y-2">
                <p className="text-xs text-[#6E675D] dark:text-[#8E877C]">Hours</p>
                <dl className="space-y-1.5 text-sm">
                  {config.hours.map((entry, idx) => (
                    <div key={idx} className="flex flex-wrap justify-between gap-2">
                      <dt className="text-[#5C564D] dark:text-[#A39C91]">{entry.days}</dt>
                      <dd className="font-medium tabular-nums">{entry.hours}</dd>
                    </div>
                  ))}
                </dl>
                <p className="pt-2 text-xs text-[#6E675D] dark:text-[#8E877C] leading-relaxed">
                  {config.walkInNote}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
