import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  ArrowUpRight,
  Database,
  Images,
  LayoutDashboard,
  Menu,
  Moon,
  Settings,
  Sun,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useStudio } from '../../context/StudioContext';
import { SeoHead } from '../../components/SeoHead';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/gallery', label: 'Galleries & Artwork', icon: Images, end: false },
  { to: '/admin/media', label: 'Uploads & Video', icon: Upload, end: false },
  { to: '/admin/artists', label: 'Artists', icon: Users, end: false },
  { to: '/admin/settings', label: 'Studio Settings & Handover', icon: Settings, end: false },
];

export function AdminLayout() {
  const { theme, toggleTheme } = useTheme();
  const { state } = useStudio();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4F0] text-[#141311] dark:bg-[#0A0A0A] dark:text-[#F3F1EC]">
      <SeoHead
        title={`Studio Admin — ${state.config.name}`}
        description="Demo gallery management and studio administration portal for Gaslight Tattoo Parlour."
        noIndex
      />

      {/* Admin Top Header */}
      <header className="sticky top-0 z-40 h-16 border-b border-[#E2DDD4] dark:border-[#1E1E1E] bg-white/95 dark:bg-[#0F0F0F]/95 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setSidebarOpen((o) => !o)}
            aria-label="Toggle admin sidebar"
            className="lg:hidden w-10 h-10 inline-flex items-center justify-center border border-[#DDD7CC] dark:border-[#242424]"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="min-w-0">
            <p className="font-serif text-lg sm:text-xl font-semibold truncate">
              {state.config.name} · Admin
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="w-10 h-10 inline-flex items-center justify-center border border-[#DDD7CC] dark:border-[#242424] text-[#4C473F] dark:text-[#B4ADA2] hover:text-[#141311] dark:hover:text-[#F3F1EC] transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A] hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            Public Site
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </header>

      {/* Honest Demo Storage Disclosure Banner (Admin Only) */}
      <div className="border-b border-[#E2DDD4] dark:border-[#1E1E1E] bg-[#EFECE6] dark:bg-[#131210] px-4 sm:px-6 py-2.5 text-xs text-[#544E45] dark:text-[#B4ACA0] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Database className="w-3.5 h-3.5 text-[#8C6A34] dark:text-[#C8A468] shrink-0" aria-hidden="true" />
          <span>
            <strong>Local Demo Storage Active:</strong> Edits persist in this browser (localStorage + IndexedDB). Production publishing requires authenticated backend APIs and cloud object storage.
          </span>
        </div>
        <Link
          to="/admin/settings"
          className="underline underline-offset-4 font-medium text-[#141311] dark:text-[#F3F1EC] whitespace-nowrap"
        >
          Production Readiness Notes
        </Link>
      </div>

      <div className="flex-1 flex relative">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 border-r border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#0E0E0E] p-4">
          <nav aria-label="Admin navigation" className="space-y-1">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A]'
                        : 'text-[#544E45] dark:text-[#A39C91] hover:bg-[#F2EFE9] dark:hover:bg-[#181818] hover:text-[#141311] dark:hover:text-[#F3F1EC]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="mt-auto pt-6 border-t border-[#ECE7DE] dark:border-[#1E1E1E] text-xs text-[#6E675D] dark:text-[#8E877C] space-y-1">
            <p className="font-medium text-[#141311] dark:text-[#F3F1EC]">Krusone Client Demo</p>
            <p>Gaslight Tattoo Parlour · Regina, SK</p>
          </div>
        </aside>

        {/* Mobile Sidebar Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 w-72 max-w-[85vw] bg-white dark:bg-[#0F0F0F] border-r border-[#E2DDD4] dark:border-[#1E1E1E] p-4 flex flex-col">
              <div className="flex items-center justify-between pb-4 mb-3 border-b border-[#E2DDD4] dark:border-[#1E1E1E]">
                <span className="font-serif text-lg font-semibold">Studio Admin</span>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close admin sidebar"
                  className="p-2"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav aria-label="Mobile admin navigation" className="space-y-1">
                {ADMIN_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3.5 py-3 text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A]'
                            : 'text-[#544E45] dark:text-[#A39C91] hover:bg-[#F2EFE9] dark:hover:bg-[#181818]'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-10 max-w-[1320px]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
