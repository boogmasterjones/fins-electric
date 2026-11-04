// Build step: every page is emitted as /name.html and served by Netlify at /name. This appends a forced 301 from each
// .html twin to its clean address to dist/_redirects, after the site's own rules in public/_redirects (SITE_RULES 5.8).
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? htmlFiles(p) : f.endsWith('.html') ? [p] : [];
  });
}

export default function htmlRedirects() {
  return {
    name: 'html-redirects',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const root = fileURLToPath(dir);
        const file = join(root, '_redirects');
        const own = existsSync(file) ? readFileSync(file, 'utf8').trimEnd() + '\n\n' : '';
        const rules = htmlFiles(root)
          .map((f) => '/' + relative(root, f).split('\\').join('/'))
          .filter((p) => p !== '/404.html')
          .sort()
          .map((p) => `${p}  ${p === '/index.html' ? '/' : p.replace(/\.html$/, '')}  301!`);
        writeFileSync(file, `${own}# Generated at build: each page's .html twin -> its clean address\n${rules.join('\n')}\n`);
        console.log(`html-redirects: ${rules.length} .html redirects appended to _redirects`);
      },
    },
  };
}
