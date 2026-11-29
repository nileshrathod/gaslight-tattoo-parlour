import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Trash2 } from 'lucide-react';
import { useStudio } from '../../context/StudioContext';

export function AdminOverview() {
  const { state, deleteEnquiry } = useStudio();

  const publishedArtworks = state.artworks.filter((a) => a.status === 'published').length;
  const demoReplaceableCount = state.artworks.filter(
    (a) => a.assetStatus === 'demo-replaceable'
  ).length;
  const placeholderArtistsCount = state.artists.filter((a) => a.isPlaceholderProfile).length;

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2DDD4] dark:border-[#1E1E1E]">
        <div>
          <p className="text-xs font-medium text-[#8C6A34] dark:text-[#C8A468]">
            Studio Management
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl mt-1">Dashboard Overview</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/admin/media"
            className="px-4 py-2.5 text-sm font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A] hover:opacity-90 transition-opacity"
          >
            Upload Artwork
          </Link>
          <Link
            to="/admin/gallery"
            className="px-4 py-2.5 text-sm font-medium border border-[#CFC8BC] dark:border-[#2A2A2A]"
          >
            Manage Galleries
          </Link>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="p-5 border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212]">
          <p className="text-xs text-[#6E675D] dark:text-[#8E877C]">Published Artworks</p>
          <p className="mt-2 font-serif text-4xl tabular-nums">
            {publishedArtworks}
            <span className="text-base font-sans text-[#7D766B]"> / {state.artworks.length}</span>
          </p>
        </div>

        <div className="p-5 border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212]">
          <p className="text-xs text-[#6E675D] dark:text-[#8E877C]">Named Galleries</p>
          <p className="mt-2 font-serif text-4xl tabular-nums">{state.galleries.length}</p>
        </div>

        <div className="p-5 border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212]">
          <p className="text-xs text-[#6E675D] dark:text-[#8E877C]">Artist Profiles</p>
          <p className="mt-2 font-serif text-4xl tabular-nums">{state.artists.length}</p>
        </div>

        <div className="p-5 border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212]">
          <p className="text-xs text-[#6E675D] dark:text-[#8E877C]">Demo Enquiries</p>
          <p className="mt-2 font-serif text-4xl tabular-nums">{state.enquiries.length}</p>
        </div>
      </div>

      {/* Client Asset Replacement Checklist */}
      <section className="border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl">
              Client Handover &amp; Asset Replacement Checklist
            </h2>
            <p className="text-sm text-[#5C564D] dark:text-[#A39C91] mt-1">
              Steps required before taking Gaslight Tattoo Parlour live with approved studio media.
            </p>
          </div>
          <Link
            to="/admin/settings"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8C6A34] dark:text-[#C8A468] hover:underline underline-offset-4 whitespace-nowrap"
          >
            Full Asset Inventory
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <ol className="divide-y divide-[#ECE7DE] dark:divide-[#1E1E1E] text-sm">
          <li className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="font-medium">
                01. Replace demonstration portfolio photographs ({demoReplaceableCount} remaining)
              </p>
              <p className="text-xs text-[#6E675D] dark:text-[#8E877C] mt-0.5">
                Upload original high-resolution photographs supplied by Gaslight Tattoo Parlour via Uploads &amp; Video.
              </p>
            </div>
            <Link
              to="/admin/media"
              className="text-xs font-medium underline underline-offset-4 whitespace-nowrap"
            >
              Open Upload Manager
            </Link>
          </li>

          <li className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="font-medium">
                02. Confirm active resident artist roster ({placeholderArtistsCount} placeholder profiles)
              </p>
              <p className="text-xs text-[#6E675D] dark:text-[#8E877C] mt-0.5">
                Confirm active artists, approved biographies, specialties, and individual Instagram handles.
              </p>
            </div>
            <Link
              to="/admin/artists"
              className="text-xs font-medium underline underline-offset-4 whitespace-nowrap"
            >
              Manage Artists
            </Link>
          </li>

          <li className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="font-medium">
                03. Verify public hours, email destination, and walk-in policy
              </p>
              <p className="text-xs text-[#6E675D] dark:text-[#8E877C] mt-0.5">
                Confirm Tue–Sat 12:00 PM – 7:00 PM hours and verify gaslight1620@gmail.com with the studio owner.
              </p>
            </div>
            <Link
              to="/admin/settings"
              className="text-xs font-medium underline underline-offset-4 whitespace-nowrap"
            >
              Edit Settings
            </Link>
          </li>

          <li className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="font-medium">
                04. Connect production authentication, cloud storage, and form delivery
              </p>
              <p className="text-xs text-[#6E675D] dark:text-[#8E877C] mt-0.5">
                Swap LocalBrowserStorageAdapter for a server-backed adapter with admin login, object storage, and spam-protected email routing.
              </p>
            </div>
            <Link
              to="/admin/settings"
              className="text-xs font-medium underline underline-offset-4 whitespace-nowrap"
            >
              View Architecture Notes
            </Link>
          </li>
        </ol>
      </section>

      {/* Local Demo Consultation Enquiries */}
      <section className="border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212] p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl">
              Recent Demo Consultation Enquiries
            </h2>
            <p className="text-xs text-[#6E675D] dark:text-[#8E877C] mt-1">
              Submissions made through the public Contact page during this browser session.
            </p>
          </div>
          <Link
            to="/contact"
            className="text-xs font-medium underline underline-offset-4 whitespace-nowrap"
          >
            Test Enquiry Form
          </Link>
        </div>

        {state.enquiries.length === 0 ? (
          <p className="py-6 text-sm text-[#6E675D] dark:text-[#8E877C]">
            No consultation enquiries submitted in this browser yet.
          </p>
        ) : (
          <div className="divide-y divide-[#ECE7DE] dark:divide-[#1E1E1E]">
            {state.enquiries.map((enq) => (
              <div
                key={enq.id}
                className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 text-sm">
                    <span className="font-semibold">{enq.name}</span>
                    <span className="text-[#6E675D] dark:text-[#8E877C]">·</span>
                    <span className="text-[#5C564D] dark:text-[#A39C91]">{enq.email}</span>
                    <span className="text-[#6E675D] dark:text-[#8E877C]">·</span>
                    <span className="text-xs text-[#8C6A34] dark:text-[#C8A468]">
                      {enq.serviceType}
                    </span>
                  </div>
                  <p className="text-xs text-[#6E675D] dark:text-[#8E877C]">
                    Artist: {enq.artistPreference} · Placement: {enq.placement} · Size:{' '}
                    {enq.approximateSize}
                  </p>
                  <p className="text-sm text-[#3F3B35] dark:text-[#CCC5BA] pt-1">
                    {enq.ideaDescription}
                  </p>
                  {enq.referenceFileNames.length > 0 && (
                    <p className="text-xs font-mono text-[#6E675D] dark:text-[#8E877C]">
                      References: {enq.referenceFileNames.join(', ')}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => deleteEnquiry(enq.id)}
                  aria-label={`Delete enquiry from ${enq.name}`}
                  className="p-2 text-[#6E675D] hover:text-[#A4243B] dark:hover:text-[#F28482] self-start shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
