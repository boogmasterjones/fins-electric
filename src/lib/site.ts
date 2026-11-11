import { z } from 'astro/zod';
import raw from '../../data/site.json';

// Every business fact lives in data/site.json and is checked here; the build refuses a file that breaks these rules.
const sitePath = z.string().regex(/^\/[A-Za-z0-9/_.#-]*$/, 'Use a site path like /contact or /#quote');
const optionalUrl = z.union([z.literal(''), z.url({ protocol: /^https$/ })]);
const day = z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);

const siteSchema = z
  .object({
    site: z.object({
      url: z.url({ protocol: /^https$/ }).refine((u) => !u.endsWith('/') && !/\/\/www\./.test(u), 'Apex https URL, no trailing slash'),
      locale: z.string(),
      // sample -> build -> live. At "live" the audit treats placeholders and missing tracking as errors.
      stage: z.enum(['build', 'live']),
      gaMeasurementId: z.union([z.literal(''), z.string().regex(/^G-[A-Z0-9]+$/)]),
      googleSiteVerification: z.string().regex(/^[A-Za-z0-9_-]*$/),
      defaultOgImage: sitePath,
    }),
    business: z.object({
      name: z.string().min(1),
      legalName: z.string().min(1),
      kind: z.enum(['operating', 'lead-gen']),
      schemaType: z.string().regex(/^[A-Za-z]+$/),
      tagline: z.string().min(1),
      description: z.string().min(1),
      phone: z.string().regex(/^\(\d{3}\) \d{3}-\d{4}$/),
      email: z.union([z.literal(''), z.email()]),
      regionLabel: z.string().min(1),
      alsoServing: z.array(z.string()),
      // THE 24/7 SWITCH. Off until the after-hours answering (the AI receptionist) is live AND the client confirms
      // 24/7. Turning it on changes the hero chip, the hours lines, the contact page and the schema hours.
      open24h: z.boolean(),
      address: z.object({ street: z.string(), city: z.string(), region: z.string().length(2), postalCode: z.string(), showOnSite: z.boolean() }),
      hours: z.array(z.object({ days: z.array(day), opens: z.string().regex(/^\d{2}:\d{2}$/), closes: z.string().regex(/^\d{2}:\d{2}$/) })),
      hoursLabel: z.string().min(1),
      // Only what the client has confirmed. Each false fact must never be claimed in copy.
      facts: z.object({ familyOwned: z.boolean(), licensed: z.boolean(), insured: z.boolean(), freeEstimates: z.boolean() }),
      license: z.object({ number: z.string(), board: z.string(), verifyUrl: z.url(), verifiedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).nullable(),
      // The year the business opened: schema foundingDate only. Never turned into "years of experience" copy.
      foundingYear: z.number().int().min(1900).optional(),
      // Only from the live Google listing itself, with the date it was read. Never rating markup (SITE_RULES 3.2).
      rating: z.object({ value: z.number().min(1).max(5), count: z.number().int().min(1), asOf: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), source: z.literal('Google') }).nullable(),
      googleMapsUrl: optionalUrl,
      sameAs: z.array(z.url({ protocol: /^https$/ })),
    }),
    booking: z.object({ label: z.string().min(3), jobberUrl: z.url({ protocol: /^https$/ }).refine((u) => u.startsWith('https://clienthub.getjobber.com/'), 'Jobber client hub link') }),
    leads: z.object({ formName: z.string().regex(/^[a-z-]+$/), hubertClientId: z.uuid(), clientInbox: z.union([z.literal(''), z.email()]) }),
    cta: z.object({ label: z.string().min(1), href: sitePath }),
  })
  .superRefine((d, ctx) => {
    if (d.business.kind === 'lead-gen' && d.business.rating) ctx.addIssue({ code: 'custom', path: ['business', 'rating'], message: 'A lead-gen site cannot show a rating' });
    if (d.business.facts.licensed && !d.business.license) ctx.addIssue({ code: 'custom', path: ['business', 'license'], message: 'licensed is true but no verified licence is on file' });
    if (/free/i.test(d.cta.label) && !d.business.facts.freeEstimates) ctx.addIssue({ code: 'custom', path: ['cta', 'label'], message: 'The CTA claims free estimates, but business.facts.freeEstimates is false' });
    if (/893-?9092|946-?0004/.test(d.business.phone)) ctx.addIssue({ code: 'custom', path: ['business', 'phone'], message: 'That number must never be published' });
    if (d.site.stage === 'live' && !d.site.gaMeasurementId) ctx.addIssue({ code: 'custom', path: ['site', 'gaMeasurementId'], message: 'A live site needs its GA4 measurement ID' });
    if (/@(gobiggify|biggify)/i.test(d.leads.clientInbox)) ctx.addIssue({ code: 'custom', path: ['leads', 'clientInbox'], message: 'Leads go to the client, never an agency inbox' });
  });

export type SiteData = z.infer<typeof siteSchema>;
export const site: SiteData = siteSchema.parse(raw);

export function phoneHref(phone: string = site.business.phone): string {
  const digits = phone.replace(/\D/g, '');
  return `tel:+${digits.length === 10 ? `1${digits}` : digits}`;
}
export const tel = phoneHref();
export const phoneE164 = tel.replace('tel:', '');

/** "Open 24/7" or the posted hours, from the one switch. */
export const hoursText = site.business.open24h ? 'Available 24/7' : site.business.hoursLabel;

/** "Licensed & insured" only when both are confirmed in business.facts; the licence line only when a verified number is on file. */
export const licensedInsured = site.business.facts.licensed && site.business.facts.insured ? 'Licensed & insured' : null;
export const licenseLine = site.business.facts.licensed && site.business.license ? `${site.business.license.board} ${site.business.license.number}` : null;

/** The rating chip text, or null. Only shown while the read is under 45 days old (re-check monthly). */
export function ratingText(): string | null {
  const r = site.business.rating;
  if (!r) return null;
  const age = (Date.now() - Date.parse(`${r.asOf}T12:00:00Z`)) / 864e5;
  if (age > 45) return null;
  return `${r.value.toFixed(1)} on Google · ${r.count} reviews`;
}

/** True only while the fresh Google read is a full 5.0, so "5-star rated on Google" never shows when it isn't true
 * (owner, 2026-11-07: say "5 stars" wherever it is true). */
export const fiveStar = ratingText() !== null && site.business.rating?.value === 5;

// Pages are emitted as /about.html and served by Netlify as /about.
export function canonicalUrl(pathname: string): string {
  const clean = pathname.replace(/\.html$/, '').replace(/\/index$/, '').replace(/\/+$/, '');
  return `${site.site.url}${clean === '' ? '/' : clean}`;
}
