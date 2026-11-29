import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { StudioProvider } from './context/StudioContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicLayout } from './components/PublicLayout';
import { ToastContainer } from './components/ToastContainer';
import { HomePage } from './pages/HomePage';
import { GalleryPage } from './pages/GalleryPage';
import { ArtistsPage } from './pages/ArtistsPage';
import { ArtistDetailPage } from './pages/ArtistDetailPage';
import { StudioPage } from './pages/StudioPage';
import { FaqPage } from './pages/FaqPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Lazy-load separated Studio Admin routes so public visitors download a lean initial bundle
const AdminLayout = lazy(() =>
  import('./pages/admin/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminOverview = lazy(() =>
  import('./pages/admin/AdminOverview').then((m) => ({ default: m.AdminOverview }))
);
const AdminGalleryPage = lazy(() =>
  import('./pages/admin/AdminGalleryPage').then((m) => ({ default: m.AdminGalleryPage }))
);
const AdminMediaPage = lazy(() =>
  import('./pages/admin/AdminMediaPage').then((m) => ({ default: m.AdminMediaPage }))
);
const AdminArtistsPage = lazy(() =>
  import('./pages/admin/AdminArtistsPage').then((m) => ({ default: m.AdminArtistsPage }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);

function RouteLoadingFallback() {
  return (
    <div
      className="min-h-screen flex items-center justify-center bg-[#F6F4F0] text-[#141311] dark:bg-[#0A0A0A] dark:text-[#F3F1EC]"
      role="status"
      aria-live="polite"
    >
      <span className="font-serif text-xl tracking-wide">Loading workspace…</span>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <StudioProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <Routes>
              {/* Public Website Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/artists" element={<ArtistsPage />} />
                <Route path="/artists/:slug" element={<ArtistDetailPage />} />
                <Route path="/studio" element={<StudioPage />} />
                <Route path="/faq" element={<FaqPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* Separated Studio Administration Demo Routes */}
              <Route
                path="/admin"
                element={
                  <Suspense fallback={<RouteLoadingFallback />}>
                    <AdminLayout />
                  </Suspense>
                }
              >
                <Route index element={<AdminOverview />} />
                <Route path="gallery" element={<AdminGalleryPage />} />
                <Route path="media" element={<AdminMediaPage />} />
                <Route path="artists" element={<AdminArtistsPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
          <ToastContainer />
        </StudioProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
