import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useStudio } from '../context/StudioContext';

const NAV_ITEMS = [
  { to: '/gallery', label: 'Gallery' },
  { to: '/artists', label: 'Artists' },
  { to: '/studio', label: 'Studio' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { state } = useStudio();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[#141311] focus:text-[#F6F4F0] dark:focus:bg-[#F3F1EC] dark:focus:text-[#0A0A0A] text-sm font-medium"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 w-full bg-[#F6F4F0]/92 dark:bg-[#0A0A0A]/92 backdrop-blur-md border-b border-[#E2DDD4] dark:border-[#1E1E1E] safe-top">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 md:h-[72px] flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#141311] dark:text-[#F3F1EC] whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity"
          >
            {state.config.name}
          </Link>

          {/* Zone 2: 5 Concise Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 lg:gap-9"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isActive
                      ? 'text-[#141311] dark:text-[#F3F1EC] after:content-[""] after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-px after:bg-[#8C6A34] dark:after:bg-[#C8A468]'
                      : 'text-[#5C564D] dark:text-[#A39C91] hover:text-[#141311] dark:hover:text-[#F3F1EC]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Theme Toggle + Single Primary Action */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="w-10 h-10 inline-flex items-center justify-center text-[#4C473F] dark:text-[#B4ADA2] hover:text-[#141311] dark:hover:text-[#F3F1EC] hover:bg-[#EAE5DC] dark:hover:bg-[#191919] transition-colors shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="w-[18px] h-[18px]" aria-hidden="true" />
              ) : (
                <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
              )}
            </button>

            <Link
              to="/contact"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A] hover:bg-[#8C6A34] dark:hover:bg-[#C8A468] dark:hover:text-[#0A0A0A] transition-colors duration-150"
            >
              Enquire
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className="md:hidden w-11 h-11 inline-flex items-center justify-center text-[#141311] dark:text-[#F3F1EC] hover:bg-[#EAE5DC] dark:hover:bg-[#191919] transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 md:hidden bg-[#F6F4F0] dark:bg-[#0A0A0A] flex flex-col justify-between px-6 py-5 safe-top safe-bottom"
        >
          <div>
            <div className="flex items-center justify-between pb-5 border-b border-[#E2DDD4] dark:border-[#1E1E1E]">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="font-serif text-xl font-semibold text-[#141311] dark:text-[#F3F1EC]"
              >
                {state.config.name}
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="w-11 h-11 inline-flex items-center justify-center text-[#141311] dark:text-[#F3F1EC]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile links" className="mt-8 flex flex-col gap-1">
              {[
                { to: '/', label: 'Home' },
                ...NAV_ITEMS,
              ].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `py-3.5 font-serif text-3xl border-b border-[#E8E3DA] dark:border-[#1B1B1B] transition-colors ${
                      isActive
                        ? 'text-[#8C6A34] dark:text-[#C8A468]'
                        : 'text-[#141311] dark:text-[#F3F1EC]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="pt-6 border-t border-[#E2DDD4] dark:border-[#1E1E1E] space-y-4">
            <div className="text-sm text-[#5C564D] dark:text-[#A39C91] space-y-1">
              <p>
                {state.config.streetAddress}, {state.config.city}, {state.config.province}
              </p>
              <p>
                <a
                  href={state.config.phoneHref}
                  className="underline underline-offset-4 hover:text-[#141311] dark:hover:text-[#F3F1EC]"
                >
                  {state.config.phoneDisplay}
                </a>
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="flex-1 py-3 px-4 text-center text-sm font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A]"
              >
                Consultation Enquiry
              </Link>
              <button
                type="button"
                onClick={toggleTheme}
                className="py-3 px-4 text-sm font-medium border border-[#D4CEC3] dark:border-[#2A2A2A] text-[#141311] dark:text-[#F3F1EC] inline-flex items-center gap-2 whitespace-nowrap"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4" aria-hidden="true" />
                    Light
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4" aria-hidden="true" />
                    Dark
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
