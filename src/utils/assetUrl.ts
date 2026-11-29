/**
 * Resolves static local asset paths beneath Vite's configured BASE_URL so images
 * load reliably on root domains (e.g., AI Studio preview or future custom subdomain)
 * AND GitHub Pages project subpaths (e.g., /gaslight-tattoo-parlour/).
 */
export function resolveAssetUrl(path?: string): string | undefined {
  if (!path) return path;
  if (/^(https?:|blob:|data:|mailto:|tel:)/i.test(path)) {
    return path;
  }

  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;

  if (normalizedBase !== '/' && path.startsWith(normalizedBase)) {
    return path;
  }

  const cleanPath = path.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}
