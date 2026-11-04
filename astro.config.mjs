// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import nowrapPhone from './src/integrations/nowrap-phone.mjs';
import htmlRedirects from './src/integrations/html-redirects.mjs';

const siteData = JSON.parse(readFileSync(new URL('./data/site.json', import.meta.url), 'utf8'));

export default defineConfig({
  site: siteData.site.url,
  // Emits /about.html, which Netlify serves at /about. Keeps URLs free of trailing slashes.
  // The one stylesheet is inlined into each page: on a phone a separate CSS request is the only render-blocking
  // resource (lesson from the RST mobile pass 3).
  build: { format: 'file', inlineStylesheets: 'always' },
  trailingSlash: 'never',
  integrations: [nowrapPhone(), htmlRedirects()],
});
