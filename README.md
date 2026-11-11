# Fins Electric — website

The website for Fins Electric (FINS ELECTRIC LLC), a family-owned electrician in Venice, FL. Built on the Biggify agency template's content contract, so Hubert (the Biggify Platform) can publish to it like every other client site. Built with Astro, deployed by Netlify from GitHub (`npm run build`, output in `dist/`). Launch steps for the owner: **LAUNCH_STEPS.md**. The look and why: **docs/identity/fins-electric.md**.

Status: **v1, built 2026-11-03, not pushed, not deployed.** `data/site.json` has `stage: "build"`.

## What lives where

| What | Where |
|---|---|
| Business facts, phone, hours, the 24/7 switch, rating (with the date it was read), Jobber link, Hubert client id | `data/site.json` |
| The three Google reviews shown, word for word | `data/reviews.json` |
| Homepage text, carousel photos and FAQ | `content/pages/home.md` |
| About, Reviews, Contact, Privacy, Terms, Thank-you | `content/pages/*.md` |
| One file per service (5) | `content/services/*.md` |
| One file per town (10) | `content/locations/*.md` |
| One file per blog post (none yet; Hubert's writer adds them) | `content/blog/*.md` |
| Photos (his own only) | `public/images/` (`team/`, `work/`, `family/`, `brand/`) |
| Old-site redirects | `public/_redirects` |
| Design and structure (human-led only) | `src/`, `public/js/main.js`, `astro.config.mjs` |

**Paths the platform may write:** `content/blog/*`, `content/pages/*`, `content/services/*`, `content/locations/*`, `data/site.json`, `public/images/*`. Everything else is off limits to automation.

## Pages and addresses

`/`, `/services`, `/services/electrical-panel-upgrades` (same address as the old site's panel page), `/services/electrical-service-upgrades`, `/services/generator-installation`, `/services/ev-charger-installation`, `/services/general-electrical`, `/locations` and 10 town pages at `/locations/<town>`, `/about`, `/reviews`, `/contact`, `/blog` (noindex until the first article), `/privacy`, `/terms`, `/thank-you` (noindex), 404. Every old finselectric.com address 301s to its best match (`public/_redirects`, 40 rules), and every page's `.html` twin 301s to its clean address (added at build).

## Content contract (the build fails on a file that breaks it: `src/content.config.ts`)

- The file name is the web address: `content/blog/my-post.md` becomes `/blog/my-post`. Lowercase, numbers and hyphens. Never rename a published file.
- `title` 10–70 characters (aim for 60), `description` 50–170 (aim for 120–160). Both unique.
- `image` looks like `/images/name.jpg` and must exist in `public/images/`; `imageAlt` is required with it.
- `faqs`: optional `question` / `answer` pairs (rendered and marked up as FAQ).
- Body headings start at `##`. Internal links have no `.html` and no trailing slash.
- Blog posts: `title`, `description`, `date`, optional `updatedAt`, `category`, `author`, `image` + `imageAlt`, `faqs`, `draft`. A CTA row is added mid-article and at the end automatically.
- Services also need `name`, `heading`, `summary`, `order`, `diagram` (`panel`, `service`, `generator`, `ev` or `circuits`: which part of the power-path drawing the page lights), and take `navLabel`, `kicker`, `heroMode` (`photo` or `diagram`), `highlights` (up to 4), `gallery` and `photosWanted` (not shown: which real photos the page still needs).
- Locations also need `city`, `region`, `county`, and take `nearby` (1–3 town slugs).

## Facts rules for this client

- Phone everywhere: **(941) 303-8839** (the tracked Telnyx line; it forwards to his cell). Never publish (941) 893-9092 (personal cell) or (941) 946-0004 (old number). The build and the audit both refuse them.
- **Confirmed facts (2026-11-09):** licensed and insured, licence EC13013714 (DBPR current to 2028-08-31), opened 2024, 24/7, standby installs + portable hookups (Generac, Kohler). **Never:** warranties/guarantees, financing, prices, "#1"/"best", years of experience, past generator installs. The audit warns on held words; `business.facts` in `data/site.json` holds only what is confirmed.
- **24/7:** `business.open24h` (the one switch). ON since the owner's word on 2026-11-03 ("24/7 is correct"). It drives the "Available 24/7" lines and the schema hours (all week, 00:00–23:59). Set it to `false` and the site shows `hoursLabel` (Mon–Fri 8–5) everywhere instead.
- **Rating:** shown only from the live Google listing with the date it was read (`business.rating.asOf`); it hides itself 45 days after that date. Re-read the listing and update `asOf` monthly. Never rating markup.
- Real photos only. The panel photos are a staged panel on a garage wall: never caption them as a customer's home. Children are never named.

## Commands

```bash
npm run dev           # local preview
npm run check         # types
npm run build         # build to dist/ (prebuild makes WebP copies and caps photos at 1600 px)
npm run audit         # SITE_RULES + this client's facts rules on dist/
npm run check:pages   # every page at 360/390/430/768/1440 in headless Chrome: sideways scroll, console errors, 404s
```

Note for this PC: Windows Smart App Control blocked the freshly installed Astro compiler binary; `node_modules/@astrojs/compiler-binding-win32-x64-msvc` is a junction to the identical file in the RST worktree. Netlify is not affected.
