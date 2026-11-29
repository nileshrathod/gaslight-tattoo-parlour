import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

export function NotFoundPage() {
  return (
    <>
      <SeoHead
        title="Page Not Found — Gaslight Tattoo Parlour"
        description="The requested page could not be found."
        noIndex
      />
      <section className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-10 py-24 sm:py-32 text-center space-y-5">
        <p className="font-mono text-xs text-[#8C6A34] dark:text-[#C8A468]">404</p>
        <h1 className="font-serif text-4xl sm:text-6xl">Page not found</h1>
        <p className="text-sm sm:text-base text-[#5C564D] dark:text-[#A39C91] max-w-md mx-auto">
          The page you are looking for may have moved, or the address may have been entered incorrectly.
        </p>
        <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Return Home
          </Link>
          <Link
            to="/gallery"
            className="px-6 py-3 text-sm font-medium border border-[#CFC8BC] dark:border-[#2B2B2B]"
          >
            Explore Portfolio
          </Link>
        </div>
      </section>
    </>
  );
}
