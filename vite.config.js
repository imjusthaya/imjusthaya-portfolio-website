import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { readdirSync, existsSync } from 'node:fs';

// Every folder with an index.html becomes a page: the normal site, /work/..., and /world/ (the village).
function pages() {
  const out = { main: resolve(__dirname, 'index.html') };
  const walk = (dir, rel) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (!e.isDirectory() || ['node_modules', 'dist', 'src', 'site', 'content', 'scripts', '.git'].includes(e.name)) continue;
      const p = resolve(dir, e.name);
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (existsSync(resolve(p, 'index.html'))) out[r] = resolve(p, 'index.html');
      walk(p, r);
    }
  };
  walk(__dirname, '');
  return out;
}

// base './' keeps the build working on GitHub Pages and in any subfolder.
export default defineConfig({
  base: './',
  server: { host: true },
  build: { rollupOptions: { input: pages() } },
});
