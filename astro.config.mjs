// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { externalLinks } from './src/plugins/externalLinks';

// On GitHub Actions, the deploy workflow sets SITE and BASE_PATH from
// actions/configure-pages, so the right values are used for either a user site
// (https://<user>.github.io/) or a project site (https://<user>.github.io/<repo>/)
// without hard-coding the repo name. Locally they fall back to the dev server root.
const site = process.env.SITE || 'http://localhost:4321';
const base = process.env.BASE_PATH || '/';

// https://astro.build/config
export default defineConfig({
  site,
  base,
  // sitemap-index.xml, without the 404 page and the noindex styleguide
  integrations: [
    react(),
    sitemap({ filter: (page) => !/\/(404|styleguide)\/?$/.test(new URL(page).pathname) }),
  ],
  // Links to other sites in the Markdown content open in a new tab
  markdown: {
    processor: satteri({ hastPlugins: [externalLinks] }),
  },
  // Downloaded at build time and served from this site (no third-party requests at runtime).
  // The design uses Inter Medium (500) and Medium Italic only.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Inter',
      cssVariable: '--font-inter',
      weights: [500],
      styles: ['normal', 'italic'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
  ],
});
