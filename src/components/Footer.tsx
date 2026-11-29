import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useStudio } from '../context/StudioContext';

export function Footer() {
  const { state } = useStudio();
  const { config } = state;

  return (
    <footer className="border-t border-[#E2DDD4] dark:border-[#1E1E1E] bg-[#EFECE6] dark:bg-[#0D0D0D] text-[#141311] dark:text-[#F3F1EC]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Studio Identity */}
          <div className="lg:col-span-4 space-y-4">
            <Link
              to="/"
              className="inline-block font-serif text-2xl sm:text-3xl font-semibold tracking-tight"
            >
              {config.name}
            </Link>
            <p className="text-sm text-[#5A544B] dark:text-[#A0998E] leading-relaxed max-w-sm">
              Custom electric tattooing and professional body piercing in Regina, Saskatchewan.
            </p>
            <div className="pt-2 flex items-center gap-5 text-sm">
              <a
                href={config.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#141311] dark:text-[#F3F1EC] hover:text-[#8C6A34] dark:hover:text-[#C8A468] transition-colors"
              >
                Instagram
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <a
                href={config.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#141311] dark:text-[#F3F1EC] hover:text-[#8C6A34] dark:hover:text-[#C8A468] transition-colors"
              >
                Facebook
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Visit & Contact */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="font-sans text-xs font-semibold text-[#6E675D] dark:text-[#8E877C] tracking-wider">
              Location &amp; Contact
            </h2>
            <address className="not-italic text-sm text-[#3F3B35] dark:text-[#CCC5BA] space-y-1.5 leading-relaxed">
              <p>{config.streetAddress}</p>
              <p>
                {config.city}, {config.province} {config.postalCode}
              </p>
              <p>{config.country}</p>
            </address>
            <div className="pt-1 space-y-1 text-sm">
              <p>
                <a
                  href={config.phoneHref}
                  className="hover:text-[#8C6A34] dark:hover:text-[#C8A468] transition-colors tabular-nums"
                >
                  {config.phoneDisplay}
                </a>
              </p>
              <p>
                <a
                  href={`mailto:${config.email}`}
                  className="hover:text-[#8C6A34] dark:hover:text-[#C8A468] transition-colors break-all"
                >
                  {config.email}
                </a>
              </p>
              <p className="pt-1">
                <a
                  href={config.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium underline underline-offset-4 text-[#5A544B] dark:text-[#A0998E] hover:text-[#141311] dark:hover:text-[#F3F1EC]"
                >
                  Google Maps Directions
                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                </a>
              </p>
            </div>
          </div>

          {/* Hours */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="font-sans text-xs font-semibold text-[#6E675D] dark:text-[#8E877C] tracking-wider">
              Studio Hours
            </h2>
            <dl className="space-y-2 text-sm">
              {config.hours.map((entry, idx) => (
                <div key={idx} className="flex flex-col">
                  <dt className="text-[#6E675D] dark:text-[#8E877C] text-xs">{entry.days}</dt>
                  <dd className="text-[#23201C] dark:text-[#E5E0D6] tabular-nums">
                    {entry.hours}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="text-xs text-[#6E675D] dark:text-[#8E877C] leading-relaxed">
              Walk-ins welcome when artist schedules allow. Call ahead to confirm same-day openings.
            </p>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="font-sans text-xs font-semibold text-[#6E675D] dark:text-[#8E877C] tracking-wider">
              Explore
            </h2>
            <ul className="space-y-2 text-sm text-[#3F3B35] dark:text-[#CCC5BA]">
              <li>
                <Link
                  to="/gallery"
                  className="hover:text-[#8C6A34] dark:hover:text-[#C8A468] transition-colors"
                >
                  Portfolio Gallery
                </Link>
              </li>
              <li>
                <Link
                  to="/artists"
                  className="hover:text-[#8C6A34] dark:hover:text-[#C8A468] transition-colors"
                >
                  Artists
                </Link>
              </li>
              <li>
                <Link
                  to="/studio"
                  className="hover:text-[#8C6A34] dark:hover:text-[#C8A468] transition-colors"
                >
                  About the Studio
                </Link>
              </li>
              <li>
                <Link
                  to="/faq"
                  className="hover:text-[#8C6A34] dark:hover:text-[#C8A468] transition-colors"
                >
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-[#8C6A34] dark:hover:text-[#C8A468] transition-colors"
                >
                  Consultation Enquiry
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-[#DED8CE] dark:border-[#1E1E1E] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6E675D] dark:text-[#8E877C]">
          <p>
            © {new Date().getFullYear()} {config.name}. {config.streetAddress}, {config.city},{' '}
            {config.province}.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>Demo concept by Krusone</span>
            <span aria-hidden="true">·</span>
            <Link
              to="/admin"
              className="hover:text-[#141311] dark:hover:text-[#F3F1EC] underline underline-offset-4 transition-colors"
            >
              Studio Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
