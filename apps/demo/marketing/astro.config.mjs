import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: '/marketing',
  outDir: '../out/marketing',
  vite: { plugins: [tailwindcss()] },
});
