// @ts-check
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';

export default defineConfig({
  // TODO: replace with the real domain once it is known
  site: 'https://bigbites-lauenburg.de',
  integrations: [preact()],
  trailingSlash: 'ignore',
  // Use this folder's tsconfig (not the one of the other website in the parent folder)
  vite: { tsconfig: './tsconfig.json' },
});
