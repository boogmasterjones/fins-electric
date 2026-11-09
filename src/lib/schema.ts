import { canonicalUrl, phoneE164, site } from './site';

type JsonLd = Record<string, unknown>;
type Faq = { question: string; answer: string };
type Crumb = { name: string; path: string };

export const businessId = `${site.site.url}/#business`;
const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// "<" is escaped so content can never close the surrounding <script> tag.
export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/** The one business node, on every page (SITE_RULES 5.10). No rating markup for the business's own reviews (3.2). */
export function businessSchema(cities: string[], serviceNames: string[]): JsonLd {
  const { business } = site;
  const hours = business.open24h ? [{ days: ALL_DAYS, opens: '00:00', closes: '23:59' }] : business.hours;
  return {
    '@context': 'https://schema.org',
    '@type': business.schemaType,
    '@id': businessId,
    name: business.name,
    legalName: business.legalName,
    description: business.description,
    url: `${site.site.url}/`,
    telephone: phoneE164,
    ...(business.email && { email: business.email }),
    image: `${site.site.url}${site.site.defaultOgImage}`,
    logo: `${site.site.url}/images/brand/fins-electric-logo.png`,
    address: {
      '@type': 'PostalAddress',
      ...(business.address.showOnSite && business.address.street && { streetAddress: business.address.street }),
      addressLocality: business.address.city,
      addressRegion: business.address.region,
      ...(business.address.showOnSite && business.address.postalCode && { postalCode: business.address.postalCode }),
      addressCountry: 'US',
    },
    areaServed: [...cities, ...business.alsoServing.map((c) => `${c}, FL`)].map((name) => ({ '@type': 'City', name })),
    makesOffer: serviceNames.map((name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name } })),
    openingHoursSpecification: hours.map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: h.days, opens: h.opens, closes: h.closes })),
    potentialAction: { '@type': 'ScheduleAction', target: site.booking.jobberUrl, name: site.booking.label },
    ...(business.sameAs.length > 0 && { sameAs: business.sameAs }),
    ...(business.googleMapsUrl && { hasMap: business.googleMapsUrl }),
    ...(business.foundingYear && { foundingDate: String(business.foundingYear) }),
    ...(business.facts.licensed && business.license && {
      hasCredential: {
        '@type': 'EducationalOccupationalCredential',
        credentialCategory: 'license',
        name: `${business.license.board} ${business.license.number}`,
        identifier: business.license.number,
        recognizedBy: { '@type': 'GovernmentOrganization', name: 'Florida Department of Business and Professional Regulation', url: 'https://www.myfloridalicense.com/' },
      },
    }),
  };
}

export function breadcrumbSchema(crumbs: Crumb[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: canonicalUrl(c.path) })),
  };
}

export function serviceSchema(name: string, description: string, path: string, cities: string[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    serviceType: name,
    description,
    url: canonicalUrl(path),
    provider: { '@id': businessId },
    areaServed: cities.map((n) => ({ '@type': 'City', name: n })),
  };
}

export function faqSchema(faqs: Faq[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
  };
}

export function blogPostingSchema(post: { title: string; description: string; path: string; date: Date; updatedAt?: Date; image?: string; author?: string }): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    url: canonicalUrl(post.path),
    mainEntityOfPage: canonicalUrl(post.path),
    datePublished: post.date.toISOString(),
    dateModified: (post.updatedAt ?? post.date).toISOString(),
    image: `${site.site.url}${post.image ?? site.site.defaultOgImage}`,
    author: post.author ? { '@type': 'Person', name: post.author } : { '@id': businessId },
    publisher: { '@id': businessId },
  };
}
