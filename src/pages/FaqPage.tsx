import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { STUDIO_FAQ_ITEMS } from '../data/seedData';
import { SeoHead } from '../components/SeoHead';

export function FaqPage() {
  const { state } = useStudio();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <>
      <SeoHead
        title={`Frequently Asked Questions — ${state.config.name}`}
        description={`Answers about custom tattoo consultations, walk-in availability, body piercing, and session preparation at ${state.config.name} in Regina, Saskatchewan.`}
      />

      <section className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16 lg:py-20">
        <div className="space-y-3 pb-10 border-b border-[#E2DDD4] dark:border-[#1E1E1E]">
          <p className="text-xs font-medium text-[#8C6A34] dark:text-[#C8A468]">
            Client Guidance
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl leading-[1.04] tracking-tight">
            Frequently Asked Questions
          </h1>
          <p className="text-base text-[#5C564D] dark:text-[#A39C91] leading-relaxed max-w-2xl">
            Essential information on enquiries, walk-ins, piercing services, and preparing for your visit to {state.config.streetAddress}.
          </p>
        </div>

        <div className="divide-y divide-[#E2DDD4] dark:divide-[#1E1E1E]">
          {STUDIO_FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            return (
              <div key={item.question} className="py-5 sm:py-6">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="w-full flex items-center justify-between gap-6 text-left group"
                >
                  <span className="font-serif text-2xl sm:text-3xl text-[#141311] dark:text-[#F3F1EC] group-hover:text-[#8C6A34] dark:group-hover:text-[#C8A468] transition-colors">
                    {item.question}
                  </span>
                  <span className="w-9 h-9 inline-flex items-center justify-center border border-[#DDD7CC] dark:border-[#242424] text-[#5C564D] dark:text-[#A39C91] shrink-0">
                    {isOpen ? (
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    )}
                  </span>
                </button>
                {isOpen && (
                  <div id={panelId} className="mt-4 pr-0 sm:pr-14">
                    <p className="text-sm sm:text-base text-[#544E45] dark:text-[#A8A196] leading-relaxed">
                      {item.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-14 p-7 sm:p-9 border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="font-serif text-2xl sm:text-3xl">Have a specific question?</h2>
            <p className="text-sm text-[#5C564D] dark:text-[#A39C91]">
              Reach us at{' '}
              <a
                href={state.config.phoneHref}
                className="underline underline-offset-4 text-[#141311] dark:text-[#F3F1EC]"
              >
                {state.config.phoneDisplay}
              </a>{' '}
              or send a consultation enquiry online.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A] hover:bg-[#8C6A34] dark:hover:bg-[#C8A468] dark:hover:text-[#0A0A0A] transition-colors whitespace-nowrap shrink-0"
          >
            Contact the Studio
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
