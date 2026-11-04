# Fins Electric site: rules for AI builders

Read README.md first (content contract, facts rules) and docs/identity/fins-electric.md (the look and why).

- **Ownership split.** The Biggify Platform writes content only: `content/`, `data/site.json`, `public/images/`. Design and structure (`src/`, `public/js/`, `astro.config.mjs`, `netlify.toml`) are human-led. Never hard-code the business name, phone, hours or colours in content; facts come from `data/site.json`.
- **Facts.** Phone (941) 303-8839 only. Nothing on hold (licence, licensed/insured, years, warranties, brands, financing, prices, #1/best) until the client confirms it and `business.facts` is updated. Never name Stephen (spelling unconfirmed) or the children. Generators: "generator installation and hookups"; both are confirmed by the owner (2026-11-04): full standby (whole-home) generator installs, electrical side with the transfer switch, and portable hookups (inlet box, interlock, manual transfer switch), so offer both; gas work is a licensed gas contractor's job; never imply a tax break on standby units; no tax credits for EV chargers.
- **24/7** is one switch, `business.open24h`. Don't write hours or "24/7" into Markdown; the templates show them.
- **Motion** always plays (owner, 2026-10-26): no prefers-reduced-motion opt-out. One ambient (the slow glint across the brushed-steel hero and footer, plus the pulsing 24/7 light) and one signature (the power path drawing in). Don't add more effects.
- **Photos** always show in full natural colour (owner, 2026-11-04): no grayscale, duotone or desaturating filters, and no hover-to-colour.
- **Mobile** gets the same care as desktop: 16 px gutters (design A), 44 px+ tap targets, a first screen of headline + Call + quote, text 12 px or larger, no sideways scroll at 360/390/430/768.
- **Before finishing any change:** `npm run check`, `npm run build`, `npm run audit`, `npm run check:pages`. Fix every error, read every warning.
- **Never push or deploy** without the owner's say-so for this site. Commit locally.
