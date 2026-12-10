import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Copies manifest.json and assets/ into dist/ so both the repo root
 * (manifest -> dist/index.html) and dist/ alone are valid unpacked Chrome extensions.
 */
function copyExtensionAssets() {
  return {
    name: 'copy-extension-assets',
    closeBundle() {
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

      copyRecursive(path.resolve(__dirname, 'assets'), path.join(distDir, 'assets'));

      // Write standalone manifest.json inside dist/ pointing directly to index.html
      const rootManifest = JSON.parse(
        fs.readFileSync(path.resolve(__dirname, 'manifest.json'), 'utf8')
      );
      const distManifest = {
        ...rootManifest,
        chrome_url_overrides: { newtab: 'index.html' }
      };
      fs.writeFileSync(
        path.join(distDir, 'manifest.json'),
        JSON.stringify(distManifest, null, 2)
      );
    }
  };
}

export default defineConfig({
  plugins: [react(), copyExtensionAssets()],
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
