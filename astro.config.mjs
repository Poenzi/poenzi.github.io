// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// The deploy workflow fills SITE_URL and BASE_PATH from GitHub Pages, so the site works
// unchanged under any account, repo name or custom domain.
export default defineConfig({
  site: process.env.SITE_URL || 'http://localhost:4321',
  base: process.env.BASE_PATH || '/',
  integrations: [react()],
});
