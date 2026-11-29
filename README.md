# Gaslight Tattoo Parlour

Responsive portfolio website, deep-zoom artwork viewer, consultation enquiry experience, and local gallery management demo built by **Krusone** for **Gaslight Tattoo Parlour** (1620 Albert Street, Regina, Saskatchewan, Canada).

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Bundler:** Vite 8
- **Styling:** Tailwind CSS v4 (dual dark/light theme with zero-flash initialization)
- **Routing:** React Router v7 (`BrowserRouter` with base-path awareness & GitHub Pages SPA fallback)
- **Icons:** Lucide React

## Local Development

### Prerequisites

- [Bun](https://bun.sh/) 1.2+ (matches the committed `bun.lock` used in CI)
- Node.js 20+ (Node 22 recommended)

### Run Locally

```bash
bun install --frozen-lockfile
bun run dev
```

*(If using npm instead of Bun, run `npm install --legacy-peer-deps` because the starter manifest pins `esbuild@^0.25.0` alongside `vite@^8.3.0`.)*

The development server runs at `http://localhost:3000`.

### Type-Check & Production Build

```bash
# Run TypeScript verification
bun run lint

# Build for root domain (e.g. custom subdomain or preview)
bun run build

# Build for GitHub Pages project subpath
VITE_BASE_PATH=/gaslight-tattoo-parlour/ bun run build

# Preview the compiled production bundle locally
bun run preview
```

## GitHub Pages Deployment

This repository includes an automated GitHub Actions workflow at `.github/workflows/deploy-pages.yml`.

### First-Time Repository Setup

1. Push the repository to GitHub (recommended name: `gaslight-tattoo-parlour`, default branch `main`).
2. In GitHub, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Push to `main` (or trigger **Deploy Gaslight Tattoo Parlour to GitHub Pages** manually from the **Actions** tab).

### How Subpath Assets & Client-Side Routing Work

- `vite.config.ts` reads `VITE_BASE_PATH` (defaulting to `/` locally and `/${repository-name}/` in GitHub Actions).
- All local artwork paths resolve through `src/utils/assetUrl.ts` using `import.meta.env.BASE_URL`, so images work cleanly under both `/gaslight-tattoo-parlour/` and a root custom domain.
- `vite.config.ts` copies `src/assets/` into `dist/src/assets/` and emits both `dist/.nojekyll` and a base-depth-aware `dist/404.html` SPA fallback paired with the path-restoration script in `index.html`. Direct visits and browser refreshes on nested routes (such as `/gallery`, `/artists/:slug`, or `/admin/gallery`) resolve reliably.

## Demonstration vs. Production Scope

### Currently Working in Browser-Local Demo Mode

- **Gallery & Artwork Management (`/admin/gallery`, `/admin/media`):** Create/edit/delete galleries, bulk assign categories/artists, reorder items, upload multiple images (JPEG, PNG, WebP, AVIF) with client-side WebP thumbnail generation while keeping full-resolution originals in **IndexedDB**, and validate/embed supported YouTube, Instagram, Facebook, or direct videos.
- **Artist & Studio Settings (`/admin/artists`, `/admin/settings`):** Edit studio metadata, artist profiles, export JSON backups, and reset demo data. All metadata persists locally in **localStorage**.
- **Consultation Enquiry Form (`/contact`):** Validates fields locally, previews reference image attachments, and records simulated enquiries in the local browser for inspection inside `/admin`.

### Required Before Live Client Production Launch

GitHub Pages hosts static frontend assets only and cannot execute server-side APIs or store private data. Before going live for Gaslight Tattoo Parlour:

1. **Replace Demo Assets:** Upload approved Gaslight studio and portfolio photography via production storage and confirm active resident artist bios, studio hours, and email destination (tracked inside `/admin/settings`).
2. **Swap `StudioStorageAdapter` (`src/services/storageAdapter.ts`):** Replace `LocalBrowserStorageAdapter` with a server-backed API connected to:
   - Authenticated studio administration (OAuth / passkey / RBAC).
   - Object storage (S3, Cloudflare R2, or GCS) with presigned uploads and server-side validation.
   - Database persistence (PostgreSQL or Firestore) with backups and audit history.
   - A spam-protected backend endpoint (e.g., Turnstile/reCAPTCHA + transactional email) to deliver real consultation enquiries to Gaslight Tattoo Parlour.

## Connecting a Future Krusone Subdomain

No `CNAME` file is committed yet so the project deploys cleanly under the default GitHub Pages URL first. When ready to connect a dedicated subdomain (for example, `gaslight.krusone.com`):

1. **Configure DNS** at the `krusone.com` DNS provider: add a `CNAME` record pointing your chosen subdomain to `<github-username>.github.io`.
2. **Set Repository Base Path Variable:** In GitHub **Settings → Secrets and variables → Actions → Variables**, add `VITE_BASE_PATH` with value `/`.
3. **Configure Custom Domain in GitHub Pages:** In **Settings → Pages → Custom domain**, enter the confirmed subdomain and enable **Enforce HTTPS** once DNS propagates.
4. **Update `public/sitemap.xml`** with the final `https://<subdomain>.krusone.com/...` URLs and re-run the deploy workflow.

No application routing or asset code changes are required to switch between the GitHub Pages subpath and the custom subdomain.
