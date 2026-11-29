import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

function normalizeBasePath(raw?: string): string {
  if (!raw || raw.trim() === '' || raw.trim() === '/') return '/';
  const cleaned = raw.trim().replace(/^\/+|\/+$/g, '');
  return `/${cleaned}/`;
}

export default defineConfig(() => {
  const base = normalizeBasePath(process.env.VITE_BASE_PATH);
  const pathSegmentsToKeep = base === '/' ? 0 : base.split('/').filter(Boolean).length;

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so local URLs like
      // "<base>src/assets/images/..." (e.g. generate_image output) resolve
      // on both root domains and GitHub Pages subpaths. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          // Generate GitHub Pages SPA fallback (dist/404.html) matching the active base depth
          // and .nojekyll so static assets bypass Jekyll processing.
          if (fs.existsSync(distDir)) {
            const spa404Html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Gaslight Tattoo Parlour</title>
    <script>
      var pathSegmentsToKeep = ${pathSegmentsToKeep};
      var l = window.location;
      l.replace(
        l.protocol + '//' + l.hostname + (l.port ? ':' + l.port : '') +
        l.pathname.split('/').slice(0, 1 + pathSegmentsToKeep).join('/') + '/?/' +
        l.pathname.slice(1).split('/').slice(pathSegmentsToKeep).join('/').replace(/&/g, '~and~') +
        (l.search ? '&' + l.search.slice(1).replace(/&/g, '~and~') : '') +
        l.hash
      );
    </script>
  </head>
  <body></body>
</html>
`;
            fs.writeFileSync(path.join(distDir, '404.html'), spa404Html, 'utf8');
            fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf8');
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
