import { build, defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Bundles background service worker + floating content dock as standalone MV3 scripts,
 * and copies manifest.json & assets/ into dist/.
 */
function buildExtensionExtras() {
  return {
    name: 'build-extension-extras',
    async closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const copyRecursive = (src: string, dest: string) => {
        if (!fs.existsSync(src)) return;
        const stat = fs.statSync(src);
        if (stat.isDirectory()) {
          fs.mkdirSync(dest, { recursive: true });
          for (const entry of fs.readdirSync(src)) {
            copyRecursive(path.join(src, entry), path.join(dest, entry));
          }
        } else {
          fs.mkdirSync(path.dirname(dest), { recursive: true });
          fs.copyFileSync(src, dest);
        }
      };

      // Build MV3 Service Worker (dist/background.js)
      await build({
        configFile: false,
        logLevel: 'silent',
        plugins: [],
        build: {
          outDir: distDir,
          emptyOutDir: false,
          sourcemap: false,
          lib: {
            entry: path.resolve(__dirname, 'src/background/serviceWorker.ts'),
            name: 'NewTabBackground',
            formats: ['iife'],
            fileName: () => 'background.js'
          }
        }
      });

      // Build MV3 Content Script Floating Dock (dist/content-dock.js)
      await build({
        configFile: false,
        logLevel: 'silent',
        plugins: [],
        build: {
          outDir: distDir,
          emptyOutDir: false,
          sourcemap: false,
          lib: {
            entry: path.resolve(__dirname, 'src/content/floatingDock.ts'),
            name: 'NewTabFloatingDock',
            formats: ['iife'],
            fileName: () => 'content-dock.js'
          }
        }
      });

      copyRecursive(path.resolve(__dirname, 'assets'), path.join(distDir, 'assets'));

      // Write standalone manifest.json inside dist/ pointing directly to local files
      const rootManifest = JSON.parse(
        fs.readFileSync(path.resolve(__dirname, 'manifest.json'), 'utf8')
      );
      const distManifest = {
        ...rootManifest,
        chrome_url_overrides: { newtab: 'index.html' },
        background: { service_worker: 'background.js' },
        content_scripts: [
          {
            matches: ['<all_urls>'],
            js: ['content-dock.js'],
            run_at: 'document_idle'
          }
        ]
      };
      fs.writeFileSync(
        path.join(distDir, 'manifest.json'),
        JSON.stringify(distManifest, null, 2)
      );
    }
  };
}

export default defineConfig({
  plugins: [react(), buildExtensionExtras()],
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      input: path.resolve(__dirname, 'index.html')
    }
  }
});
