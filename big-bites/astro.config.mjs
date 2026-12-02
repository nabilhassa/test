// @ts-check
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';

export default defineConfig({
  // Netlify sets URL to the site's address; TODO: real domain once it is known
  site: process.env.URL || 'https://bigbites-lauenburg.de',
  integrations: [preact()],
  trailingSlash: 'ignore',
  // Use this folder's tsconfig (not the one of the other website in the parent folder)
  vite: { tsconfig: './tsconfig.json' },
});
