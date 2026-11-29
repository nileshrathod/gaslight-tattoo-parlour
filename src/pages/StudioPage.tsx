import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { SeoHead } from '../components/SeoHead';
import { ResilientImage } from '../components/ResilientImage';

export function StudioPage() {
  const { state } = useStudio();
  const { config } = state;

  return (
    <>
      <SeoHead
        title={`About the Studio — ${config.name}`}
        description={`Learn about ${config.name} at ${config.streetAddress}, ${config.city}, ${config.province}. Custom electric tattooing, body piercing, hygiene standards, and walk-in guidance.`}
      />

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16 lg:py-20 space-y-16 lg:space-y-24">
        {/* Intro Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-end pb-12 border-b border-[#E2DDD4] dark:border-[#1E1E1E]">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-medium text-[#8C6A34] dark:text-[#C8A468]">
              About the Parlour
            </p>
            <h1 className="font-serif text-4xl sm:text-6xl leading-[1.04] tracking-tight">
              An established Regina parlour built around lasting craft.
            </h1>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base text-[#544E45] dark:text-[#A8A196] leading-relaxed">
              {config.aboutSummary}
            </p>
          </div>
        </div>

        {/* Full-Width Architectural Photography */}
        <div className="aspect-[16/8.5] w-full overflow-hidden bg-[#EAE5DC] dark:bg-[#141414]">
          <ResilientImage
            src="/src/assets/images/studio_interior_parlour_1795956663400.jpg"
            alt="Gaslight Tattoo Parlour interior atmosphere with clean stations and framed flash sheets"
            title="The Parlour Floor"
            width={1920}
            height={1080}
            loading="eager"
          />
        </div>

        {/* Services & Practices */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
          <div className="space-y-3 pt-6 border-t border-[#D8D2C7] dark:border-[#242424]">
            <p className="font-mono text-xs text-[#8C6A34] dark:text-[#C8A468]">01</p>
            <h2 className="font-serif text-3xl">Custom Electric Tattooing</h2>
            <p className="text-sm text-[#5A544B] dark:text-[#A39C91] leading-relaxed">
              Every custom tattoo starts with a direct conversation about subject matter, scale, and placement. We prioritize clean line integrity, deliberate composition, and artwork built to settle gracefully over time.
            </p>
          </div>

          <div className="space-y-3 pt-6 border-t border-[#D8D2C7] dark:border-[#242424]">
            <p className="font-mono text-xs text-[#8C6A34] dark:text-[#C8A468]">02</p>
            <h2 className="font-serif text-3xl">Professional Body Piercing</h2>
            <p className="text-sm text-[#5A544B] dark:text-[#A39C91] leading-relaxed">
              Gaslight provides professional ear, nose, and body piercing services in a clean, private setting. Call the parlour ahead of your visit to verify piercer schedule and available jewellery options.
            </p>
          </div>

          <div className="space-y-3 pt-6 border-t border-[#D8D2C7] dark:border-[#242424]">
            <p className="font-mono text-xs text-[#8C6A34] dark:text-[#C8A468]">03</p>
            <h2 className="font-serif text-3xl">Walk-In Availability</h2>
            <p className="text-sm text-[#5A544B] dark:text-[#A39C91] leading-relaxed">
              {config.walkInNote}
            </p>
          </div>
        </div>

        {/* Location & Hours Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch pt-12 border-t border-[#E2DDD4] dark:border-[#1E1E1E]">
          <div className="lg:col-span-6 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <p className="text-xs font-medium text-[#8C6A34] dark:text-[#C8A468]">
                Location &amp; Hours
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl leading-[1.08]">
                {config.streetAddress}
              </h2>
              <p className="text-base text-[#544E45] dark:text-[#A8A196]">
                {config.city}, {config.province} {config.postalCode}, {config.country}
              </p>

              <dl className="pt-4 space-y-3 text-sm max-w-md border-t border-[#E2DDD4] dark:border-[#1E1E1E]">
                {config.hours.map((entry, idx) => (
                  <div key={idx} className="flex justify-between gap-4">
                    <dt className="text-[#5C564D] dark:text-[#A39C91]">{entry.days}</dt>
                    <dd className="font-medium tabular-nums">{entry.hours}</dd>
                  </div>
                ))}
              </dl>

              <p className="text-xs text-[#6E675D] dark:text-[#8E877C] max-w-md leading-relaxed">
                {config.hoursVerificationNote}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href={config.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A] hover:bg-[#8C6A34] dark:hover:bg-[#C8A468] dark:hover:text-[#0A0A0A] transition-colors"
              >
                Open in Google Maps
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium border border-[#CFC8BC] dark:border-[#2B2B2B] hover:border-[#141311] dark:hover:border-[#F3F1EC] transition-colors"
              >
                Consultation Enquiry
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[16/10] lg:h-full w-full overflow-hidden bg-[#EAE5DC] dark:bg-[#141414]">
              <ResilientImage
                src="/src/assets/images/hero_studio_craft_1795956659208.jpg"
                alt="Sterile tattoo workstation preparation at the parlour"
                title="Station Standards"
                width={1920}
                height={1080}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
