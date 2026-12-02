import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

// Relative base so the build works on any GitHub Pages sub-path.
export default defineConfig({
  base: './',
  plugins: [tailwindcss()],
  build: { outDir: 'dist', assetsDir: 'assets', sourcemap: false },
  // Private reference screenshots must never be copied into the public build.
  publicDir: 'public',
});
