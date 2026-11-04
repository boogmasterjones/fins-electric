# Fins Electric site: rules for AI builders

Read README.md first (content contract, facts rules) and docs/identity/fins-electric.md (the look and why).

- **Ownership split.** The Biggify Platform writes content only: `content/`, `data/site.json`, `public/images/`. Design and structure (`src/`, `public/js/`, `astro.config.mjs`, `netlify.toml`) are human-led. Never hard-code the business name, phone, hours or colours in content; facts come from `data/site.json`.
- **Facts.** Phone (941) 303-8839 only. Nothing on hold (licence, licensed/insured, years, warranties, brands, financing, prices, #1/best) until the client confirms it and `business.facts` is updated. Never name Stephen (spelling unconfirmed) or the children. Generators: "generator installation and hookups"; gas work is a licensed gas contractor's job; never imply a tax break on standby units; no tax credits for EV chargers.
- **24/7** is one switch, `business.open24h`. Don't write hours or "24/7" into Markdown; the templates show them.
- **Motion** always plays (owner, 2026-10-26): no prefers-reduced-motion opt-out. One ambient (the waterline) and one signature (the power path). Don't add more effects.
- **Mobile** gets the same care as desktop: 20 px gutters, 48 px+ tap targets, a 3-line phone hero, no sideways scroll at 360/390/430.
- **Before finishing any change:** `npm run check`, `npm run build`, `npm run audit`, `npm run check:pages`. Fix every error, read every warning.
- **Never push or deploy** without the owner's say-so for this site. Commit locally.
