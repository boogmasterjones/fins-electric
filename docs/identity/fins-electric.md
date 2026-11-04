# Site identity brief: fins-electric

Written 2026-11-03 before the build, from the agency template's `docs/identity/_TEMPLATE.md`. Nothing here is invented; unconfirmed facts are marked and kept off the site.

## 1. Who they really are
- **Brand DNA:** the logo is a slate shark fin (about #2C3846) with a white glint, cutting two gulf-navy swells (about #0B3560), over a heavy black geometric "FINS ELECTRIC" in Montserrat (his vendor site loads Montserrat too). The van wrap is white with sweeping steel, navy and slate bands. What the old site did well: tap-to-call everywhere, the family photo up front, and his Jobber request form as "Schedule Service". Kept all three.
- **The person and the story:** family-owned Venice electrician (FINS ELECTRIC LLC). Reviewers say they dealt directly with the owner; one names him Stephen. **He is not named on the site** (the business profile says don't name him until he says Stephen or Steven). His wife and two young children appear in photos: Stephen OK'd all photos with his kids on 2026-11-03 (`photos_may_show_children` true). The children are never named.
- **Trade and town:** electrician, based in Venice, FL, the self-styled "Shark Tooth Capital of the World", so the fin is a real local joke, not decoration. Works Sarasota, Manatee and Charlotte counties (10 towns). Focus order: panel and service upgrades, generators, EV chargers.
- **Real photos and the best hero:** a professional shoot (2025-09-20) plus his own Google profile photos. Hero: `team/owner-at-open-van-waterfront.jpg` (DSC05121): the owner at the open back of his stocked van on the sand, water and docks behind. It shows the person, the trade and the coast in one frame, and no old phone number or licence number is visible (the van-side shots show the old 946-0004 and an unconfirmed licence number, so none are used). Panel photos are a staged panel on a garage wall: captioned "Panel work", never a customer's home. No generator photos; one EV charger photo from his Google profile.

## 2. The design decisions
- **Concept (one sentence):** the fin on the waterline: a white van-wrap site where the logo's waves carry a thin pulse of current, and one drawing shows how power runs from FPL's line through the panel to the things he installs.
- **Type:** Montserrat only, one self-hosted variable file (38 KB): 850-900 for headings like the logo, 450 for body. It is his own brand face; no other Biggify site uses it. Width-matched Arial fallback so the swap does not shift the layout.
- **Palette ("van-wrap white with slate, gulf navy and steel, electric-current blue accent"):** white and warm sand surfaces, ink #13202E, slate #2C3846 (fin), gulf navy #0B3560 (waves), deep #0B2440 bands, steel #6F93B5 (van stripes), current blue #3FA9F5 on dark and #0A62B0 on light (passes AA).
- **Signature motif from the trade:** current. The waterline's pulse (ambient) and the power path (the one in-view animation).
- **Brand mark from the logo:** the shark fin: list bullets, eyebrow marks, card and aside watermarks, the town-card ticks, the favicon.
- **Hero composition:** headline left on white; the owner-at-van photo right in a white-ringed frame, over the sweeping van-wrap livery bands, with three true-fact chips (Google rating as read, Available 24/7, Family-owned in Venice). Phone: chip, 3-line headline, the intro beside a floated half-width copy of the photo, then two 60 px buttons, Call first.
- **Card style:** white cards with the van-wrap tri-stripe swoosh in the top-right corner, outline numerals, lift and pointer glare on desktop.
- **Background atmosphere:** the logo's two swells drifting slowly along the bottom of the hero, the top of the deep bands and the footer, with a thin pulse of current running along one of them. Pauses off screen.
- **The one signature moment:** "How power reaches your home": FPL's line, the meter, the panel (breakers light up), then the circuits, the EV charger and the generator through its transfer switch, drawn once as the current flows (about 3.5 s). It explains the three focus services and why the panel sits at the heart of them; every stop links to its page. Service pages show the same drawing with their own part lit, and it is the hero visual on the generator and EV pages, which have no job photos yet.
- **Section rhythm:** white hero → deep navy band (work carousel) → white (quote form) → sand (reviews) → white (services) → deep navy (power path) → sand (family) → white (towns) → foam (FAQ) → deep footer with its waterline.

## 2b. Design A "Breaker Room" (owner's choice, 2026-11-03/04; replaces section 2 for the look)
The owner picked mockup A of three (fins-mockups c2fb34a) and asked for it on every page, with every photo in full colour.
- **Concept:** the breaker room. Graphite and brushed steel from the van wrap's slate bands, current blue as the only light. Label-maker tape for kickers and photo captions (system monospace, no extra font download).
- **Palette:** graphite #0B1016 to #18212B, slate #2C3846, steel #6F93B5, brushed aluminium #E4E8EC bands, current blue #3FA9F5 on dark and #0A62B0 on light.
- **Hero:** brushed graphite with a slow glint; headline "Trusted electricians in *Southwest Florida.*" (owner's wording) left, the owner at a panel right, and a proof card with three real job photos fanned out and the Google rating (only while the read is under 45 days old).
- **Cards:** circuits (CKT 01-05) for services, machined plates for reviews, a steel enclosure with screws for the quote form and the call cards; light glare and a 3-degree tilt under the mouse.
- **Ambient (one):** the glint across the brushed metal of the hero and footer, plus the softly pulsing 24/7 light. Pauses off screen. The hero's Call button alone carries a slow light sweep.
- **Signature (one):** "How power reaches your home" on a white enamel plate: the wires draw in once, then the breakers light. Service pages light their own stop.
- **Photos:** full natural colour everywhere; no filters (owner, 2026-11-04).
- **Section rhythm (home):** graphite hero, aluminium (work carousel), dark (quote), aluminium (reviews), dark (circuits), aluminium (power path), full-bleed family photo, aluminium (towns), dark (FAQ), brushed footer.
- **Registry fields to use when this is added to the template registry:** heroComposition "brushed-graphite hero, headline left, owner-at-panel photo right with a fanned three-photo proof card and the Google rating"; displayFont "Montserrat 850-900"; paletteFamily "graphite and brushed steel with current blue"; cardStyle "circuit cards, machined review plates, screwed steel enclosures, label-maker tape"; brandMark "the shark fin"; atmosphere "a slow glint across brushed metal and a pulsing 24/7 light".

## 3. Registry fields (v1 look, superseded by 2b) (for `docs/design-registry.json` in the template, entry "fins-electric")
```json
{
  "client": "fins-electric",
  "status": "building",
  "trade": "electrician",
  "metro": "sarasota-charlotte",
  "identity": {
    "heroComposition": "headline left on white, the owner at his open van on the waterfront in a white-ringed frame right, over the van-wrap livery bands with three true-fact chips; phone: the photo floated beside the intro",
    "displayFont": "Montserrat (850-900, the logo face)",
    "paletteFamily": "van-wrap white with slate, gulf navy and steel, electric-current blue accent",
    "cardStyle": "white cards with a van-wrap tri-stripe swoosh in the top-right corner, outline numerals, lift and glare",
    "brandMark": "the shark fin from the logo",
    "atmosphere": "the logo waterline drifting slowly with a thin pulse of current along it"
  }
}
```
Not added to the template repo in this build (no changes outside this repo); add it when the owner approves the look.

## 4. Sameness check
- **Date and sites compared:** 2026-11-03, every entry in `C:/dev/biggify-site-template/docs/design-registry.json` (Rapid, Clearvant, TBR, TBB, RST, Brunderman, Rock Solid LVP; IM, Kwekel and Jason's have no identity fields).
- **Result:** no identical identity field with any site; no other site uses Montserrat; no other signature is a wiring diagram.
- **Nearest neighbours and why they differ:** Rapid (glass navy, gold, sky blue, a dark hero with a tilting photo card and a mascot, water-drop ambient) and Clearvant (night navy with aqua and orange, condensed Oswald over a job-photo backdrop, sparkles). Fins is a light, white van-wrap hero with heavy geometric type; navy appears only as bands and the livery.
- **Side-by-side look:** NOT done with screenshots in this build. The Fins homepage (390 and 1440 screenshots) was compared with the registry descriptions only. Put it next to Rapid's and Clearvant's live homepages by eye before launch (rule 0.3).
