// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';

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
  integrations: [react()],
});
