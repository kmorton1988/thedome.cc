import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [sveltekit()],
  build: {
    // esbuild is bundled with Vite and provides excellent minification.
    // (terser would require an extra dependency, so we keep the default here).
    minify: 'esbuild',
    cssMinify: true,
    cssCodeSplit: true,
    // Inline assets smaller than 2 KB so tiny SVGs/icons don't require extra requests.
    assetsInlineLimit: 2048,
    rollupOptions: {
      output: {
        manualChunks: {
          'lib-util': ['./src/lib/chars.js', './src/lib/slug.js'],
        },
      },
    },
  },
  css: {
    devSourcemap: false,
  },
});
