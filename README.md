# Gaslight Tattoo Parlour

Static, local-first portfolio website, deep-zoom artwork viewer, consultation enquiry experience, and local demo gallery editor built by **Krusone** for **Gaslight Tattoo Parlour** (1620 Albert Street, Regina, Saskatchewan, Canada).

Target custom domain: **`https://gaslight.krusone.com/`**

## Architecture Highlights

- **100% Static, Zero-Backend:** No Firebase, no Firestore, no external databases, no authentication servers, no API keys, and no paid hosting dependencies.
- **Tech Stack:** React 19, TypeScript, Vite 8 (`base: '/'`), Tailwind CSS v4 (dual dark/light theme with zero-flash script), React Router v7, and Lucide React icons.
- **Local Content Layer:** Public business details, studio hours, artist profiles, galleries, artwork metadata, and FAQs live in `src/data/seedData.ts`, with static image assets stored in `src/assets/images/`.
- **Local-Only Admin Demo (`/admin`):** Allows local preview editing in the browser (`localStorage` + `IndexedDB`) with JSON export and zero hardcoded client-side passwords. Browser edits do **not** update the deployed website for other visitors.

## Local Setup & Development

### Prerequisites

- [Bun](https://bun.sh/) 1.2+ (recommended; matches the committed `bun.lock` used in GitHub Actions)
- Or Node.js 20+ / npm 10+

### Install & Run Locally

```bash
# Using Bun (matches CI lockfile)
bun install --frozen-lockfile
bun run dev

# Or using npm
npm install
npm run dev
```

The development server runs at `http://localhost:3000`.

### Type-Check, Production Build & Local Preview

```bash
# TypeScript verification
npx tsc --noEmit

# Production build (outputs to dist/)
npm run build

# Preview the compiled production bundle locally
npm run preview
```

## Editing Website Content Permanently

Because this website is deployed as static files on GitHub Pages:

1. **Edit Studio Details, Artists, Galleries, or FAQs:** Update `src/data/seedData.ts`.
2. **Add or Replace Artwork Photographs:** Place optimized images inside `src/assets/images/` and reference them as `/src/assets/images/<filename>` in `src/data/seedData.ts`.
3. **Preview & Verify Locally:** Run `npx tsc --noEmit`, `npm run build`, and `npm run preview`.
4. **Publish:** Commit and push to `main` to trigger the GitHub Actions deployment workflow.

> **Note about `/admin`:** Changes made in `/admin` (uploads, gallery sorting, artist edits, settings) are stored only in your current browser (`localStorage` + `IndexedDB`) for local client demonstration. They do **not** publish automatically to other visitors.

## GitHub Pages Deployment (`https://gaslight.krusone.com/`)

This repository includes an official GitHub Actions workflow at `.github/workflows/deploy-pages.yml` using GitHub's standard Pages OIDC permissions (`contents: read`, `pages: write`, `id-token: write`)—**no personal access token or secrets are required**.

### Publishing Steps

1. Create a new GitHub repository and push this codebase to the `main` branch.
2. In GitHub, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Under **Custom domain**, enter `gaslight.krusone.com` and save.
5. Configure DNS at your domain registrar (`krusone.com`):
   - **Type:** `CNAME`
   - **Host / Name:** `gaslight`
   - **Target / Value:** `<your-github-username>.github.io`
6. Once DNS propagates and GitHub issues the TLS certificate, enable **Enforce HTTPS**.
7. Push to `main` (or run **Actions → Deploy Gaslight Tattoo Parlour to GitHub Pages → Run workflow**).

### How Root-Domain Assets & Nested Routes Work

- `vite.config.ts` sets `base: '/'` explicitly for `https://gaslight.krusone.com/`, copies `src/assets/` to `dist/src/assets/`, and emits both `dist/.nojekyll` and `dist/404.html` (`pathSegmentsToKeep = 0`).
- All local artwork paths resolve via `src/utils/assetUrl.ts` against Vite's `BASE_URL` (`/`).
- Direct visits or browser refreshes on nested routes (`/gallery`, `/artists`, `/artists/:slug`, `/studio`, `/faq`, `/contact`, `/admin/*`) hit `dist/404.html`, which encodes the route into `/?/<path>` and redirects to `/`. The inline restore script in `index.html` restores the original URL via `window.history.replaceState` before React mounts `<BrowserRouter basename={import.meta.env.BASE_URL}>`.
- `.github/workflows/deploy-pages.yml` validates that `dist/index.html`, `dist/404.html`, `dist/.nojekyll`, `dist/favicon.svg`, `dist/robots.txt`, `dist/sitemap.xml`, `dist/src/assets/images`, and every root-relative JS/CSS/icon reference exist before uploading the Pages artifact.

## Security & Demo Boundaries

- Zero API keys, tokens, credentials, or hardcoded admin passwords exist in the repository.
- `.gitignore` excludes `node_modules/`, `dist/`, `.env*`, local keys (`*.pem`, `*.key`), and service account files.
- The consultation form on `/contact` validates locally in demo mode and does not transmit data to a remote server or confirm appointments. Backend email delivery, cloud storage, or authentication should only be added if the client approves moving beyond the static demo stage.
