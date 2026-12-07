import { BUSINESS, SERVICE_AREA, SITE_URL } from "./site";

/** Stable entity IDs reused on every page (AEO S1 §D). Never change these. */
export const ORG_ID = `${SITE_URL}/#organization`;
export const PERSON_ID = `${SITE_URL}/#phil`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

const addr = BUSINESS.address;

/**
 * The one canonical Organization entity. Plain LocalBusiness: schema.org has no cleaning or
 * janitorial subtype, and HomeAndConstructionBusiness is for contractors.
 */
export const organization = {
  "@type": "LocalBusiness",
  "@id": ORG_ID,
  name: BUSINESS.name,
  url: SITE_URL,
  telephone: BUSINESS.phoneE164,
  logo: { "@type": "ImageObject", url: BUSINESS.logo },
  image: BUSINESS.logo,
  address: {
    "@type": "PostalAddress",
    addressLocality: addr.city,
    addressRegion: addr.region,
    postalCode: addr.postal,
    addressCountry: addr.country,
  },
  areaServed: SERVICE_AREA.map((city) => ({ "@type": "City", name: city })),
  founder: { "@id": PERSON_ID },
  ...(BUSINESS.sameAs.length ? { sameAs: BUSINESS.sameAs } : {}),
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: BUSINESS.hours.days,
    opens: BUSINESS.hours.opens,
    closes: BUSINESS.hours.closes,
  },
};

/**
 * Phil, owner. No sameAs: the business's own profiles belong to the Organization, not the Person,
 * and Phil's entry points to his page on this site only (2026-10-11).
 */
export const person = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: "Magic Phil",
  alternateName: "Phil",
  jobTitle: "Founder",
  url: `${SITE_URL}/meet-magic-phil`,
  worksFor: { "@id": ORG_ID },
  knowsAbout: ["Window cleaning", "Pure-water window cleaning", "Commercial cleaning", "Janitorial services", "Pressure washing"],
};

export const website = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: SITE_URL,
  name: BUSINESS.name,
  publisher: { "@id": ORG_ID },
};

export function webPage(path: string, name: string, description: string) {
  return {
    "@type": "WebPage",
    "@id": `${SITE_URL}${path}#webpage`,
    url: `${SITE_URL}${path}`,
    name,
    description,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORG_ID },
  };
}

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${SITE_URL}${items[items.length - 1].path}#breadcrumb`,
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${SITE_URL}${it.path}`,
    })),
  };
}

/** Who a service is for. "consumer" = Audience, "business" = BusinessAudience. */
export type ServiceAudience = { kind: "consumer" | "business"; types: string[] };

export function service(
  path: string,
  name: string,
  description: string,
  audience: ServiceAudience[] = [],
) {
  const aud = audience.map((a) => ({
    "@type": a.kind === "business" ? "BusinessAudience" : "Audience",
    audienceType: a.types.length === 1 ? a.types[0] : a.types,
  }));
  return {
    "@type": "Service",
    "@id": `${SITE_URL}${path}#service`,
    name,
    description,
    serviceType: name,
    provider: { "@id": ORG_ID },
    areaServed: SERVICE_AREA.map((city) => ({ "@type": "City", name: city })),
    ...(aud.length ? { audience: aud.length === 1 ? aud[0] : aud } : {}),
    url: `${SITE_URL}${path}`,
  };
}

/** Only call this when the Q&A is VISIBLE on the page, verbatim (S1 §G). */
export function faqPage(path: string, qa: { q: string; a: string }[]) {
  return {
    "@type": "FAQPage",
    "@id": `${SITE_URL}${path}#faq`,
    mainEntity: qa.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

/** Resource article: NO dates (the copywriter's rule — none are visible, and schema must match the page). */
export function article(path: string, headline: string, description: string) {
  return {
    "@type": "Article",
    "@id": `${SITE_URL}${path}#article`,
    mainEntityOfPage: { "@id": `${SITE_URL}${path}#webpage` }, // same @id as the page's WebPage node
    headline,
    description,
    author: { "@id": PERSON_ID },
    publisher: { "@id": ORG_ID },
  };
}

export function blogPosting(opts: {
  path: string; headline: string; description: string; datePublished: string; dateModified?: string;
}) {
  return {
    "@type": "BlogPosting",
    "@id": `${SITE_URL}${opts.path}#article`,
    mainEntityOfPage: { "@id": `${SITE_URL}${opts.path}#webpage` },
    headline: opts.headline,
    description: opts.description,
    datePublished: opts.datePublished,
    dateModified: opts.dateModified ?? opts.datePublished,
    author: { "@id": PERSON_ID },
    publisher: { "@id": ORG_ID },
  };
}
