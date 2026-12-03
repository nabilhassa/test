// @ts-check
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';

export default defineConfig({
  // Public address of the site. TODO: set SITE_URL (or change the default) once the real domain is known
  site: process.env.SITE_URL || 'https://bigbites-lauenburg.de',
  integrations: [preact()],
  trailingSlash: 'ignore',
  // speisekarte.html instead of speisekarte/index.html → /speisekarte opens without a redirect
  build: { format: 'file' },
  // Use this folder's tsconfig (not the one of the other website in the parent folder)
  vite: { tsconfig: './tsconfig.json' },
});
