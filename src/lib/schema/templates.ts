import { DEFAULT_IN_LANGUAGE, getEntityId, normalizeUrl } from './config';
import { OrganizationProfile } from './site';

function logoNode(baseUrl: string, profile: OrganizationProfile): Record<string, any> {
  return {
    '@type': 'ImageObject',
    '@id': getEntityId(baseUrl, '#logo'),
    url: profile.logo.url,
    contentUrl: profile.logo.url,
    width: profile.logo.width,
    height: profile.logo.height,
  };
}

export function createOrganizationSchema(options: {
  baseUrl: string;
  profile: OrganizationProfile;
  keywords?: string[];
}): Record<string, any> {
  const { baseUrl, profile, keywords } = options;
  const orgId = getEntityId(baseUrl, '#organization');
  const founderId = getEntityId(baseUrl, '#founder');

  return {
    '@type': 'Organization',
    '@id': orgId,
    name: profile.name,
    legalName: profile.legalName,
    alternateName: profile.alternateName,
    description: profile.description,
    slogan: profile.slogan,
    keywords: keywords?.length ? keywords.join(', ') : profile.knowsAbout.join(', '),
    knowsAbout: profile.knowsAbout,
    url: profile.url,
    logo: logoNode(baseUrl, profile),
    image: profile.logo.url,
    email: profile.email,
    telephone: profile.telephone,
    foundingDate: profile.foundingDate,
    taxID: profile.taxID,
    founder: { '@id': founderId },
    numberOfEmployees: {
      '@type': 'QuantitativeValue',
      value: profile.numberOfEmployees.value,
    },
    parentOrganization: {
      '@type': 'Organization',
      name: profile.parentOrganization.name,
      url: profile.parentOrganization.url,
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: profile.address.streetAddress,
      addressLocality: profile.address.addressLocality,
      addressRegion: profile.address.addressRegion,
      postalCode: profile.address.postalCode,
      addressCountry: profile.address.addressCountry,
    },
    contactPoint: profile.contactPoints.map((cp) => ({
      '@type': 'ContactPoint',
      telephone: cp.telephone,
      contactType: cp.contactType,
      email: cp.email,
      areaServed: 'IN',
      availableLanguage: cp.availableLanguage,
    })),
    sameAs: profile.sameAs,
  };
}

export function createCompactOrganizationSchema(options: {
  baseUrl: string;
  profile: OrganizationProfile;
}): Record<string, any> {
  const { baseUrl, profile } = options;
  return {
    '@type': 'Organization',
    '@id': getEntityId(baseUrl, '#organization'),
    name: profile.name,
    url: profile.url,
    logo: logoNode(baseUrl, profile),
  };
}

export function createFounderPersonSchema(options: {
  baseUrl: string;
  profile: OrganizationProfile;
}): Record<string, any> {
  const { baseUrl, profile } = options;
  return {
    '@type': 'Person',
    '@id': getEntityId(baseUrl, '#founder'),
    name: profile.founder.name,
    jobTitle: profile.founder.jobTitle,
    image: profile.founder.image,
    worksFor: { '@id': getEntityId(baseUrl, '#organization') },
  };
}

export function createWebSiteSchema(options: {
  baseUrl: string;
  profile: OrganizationProfile;
  description: string;
  keywords?: string[];
}): Record<string, any> {
  const { baseUrl, profile, description, keywords } = options;
  const cleanBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return {
    '@type': 'WebSite',
    '@id': getEntityId(baseUrl, '#website'),
    name: profile.name,
    alternateName: profile.alternateName,
    url: cleanBase,
    description,
    inLanguage: DEFAULT_IN_LANGUAGE,
    keywords: keywords?.length ? keywords.join(', ') : undefined,
    publisher: { '@id': getEntityId(baseUrl, '#organization') },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${cleanBase}keyword-intelligence?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function createCompactWebSiteSchema(options: {
  baseUrl: string;
  profile: OrganizationProfile;
}): Record<string, any> {
  const { baseUrl, profile } = options;
  const cleanBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return {
    '@type': 'WebSite',
    '@id': getEntityId(baseUrl, '#website'),
    url: cleanBase,
    name: profile.name,
    inLanguage: DEFAULT_IN_LANGUAGE,
    publisher: { '@id': getEntityId(baseUrl, '#organization') },
  };
}

export function createSoftwareApplicationSchema(options: {
  baseUrl: string;
  profile: OrganizationProfile;
  includeOffers?: boolean;
  keywords?: string[];
  offers?: Array<{ name: string; price: string; priceCurrency: string; path: string }>;
}): Record<string, any> {
  const { baseUrl, profile, includeOffers = true, keywords, offers } = options;
  const orgId = getEntityId(baseUrl, '#organization');

  const node: Record<string, any> = {
    '@type': 'SoftwareApplication',
    '@id': getEntityId(baseUrl, '#software'),
    name: profile.name,
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: 'AI SEO & Automated Blogging Software',
    operatingSystem: 'Web',
    url: profile.url,
    description: profile.description,
    keywords: keywords?.length ? keywords.join(', ') : undefined,
    creator: { '@id': orgId },
    publisher: { '@id': orgId },
    featureList: profile.knowsAbout,
  };

  if (includeOffers && offers && offers.length > 0) {
    node.offers = offers.map((offer) => ({
      '@type': 'Offer',
      name: offer.name,
      price: offer.price,
      priceCurrency: offer.priceCurrency,
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: offer.price,
        priceCurrency: offer.priceCurrency,
        billingDuration: 1,
        unitCode: 'MON',
      },
      url: normalizeUrl(offer.path, baseUrl),
      availability: 'https://schema.org/InStock',
    }));
  }

  return node;
}

export function createBreadcrumbSchema(options: {
  pageUrl: string;
  baseUrl: string;
  items: Array<{ name: string; path: string }>;
}): Record<string, any> {
  const { pageUrl, baseUrl, items } = options;
  return {
    '@type': 'BreadcrumbList',
    '@id': getEntityId(pageUrl, '#breadcrumb'),
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: normalizeUrl(item.path, baseUrl),
    })),
  };
}

export function createFAQSchema(options: {
  pageUrl: string;
  faqs: Array<{ question: string; answer: string }>;
}): Record<string, any> | null {
  const { pageUrl, faqs } = options;
  if (!faqs || faqs.length === 0) return null;
  return {
    '@type': 'FAQPage',
    '@id': getEntityId(pageUrl, '#faq'),
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function createWebPageSchema(options: {
  type?: 'WebPage' | 'ContactPage' | 'CollectionPage';
  pageUrl: string;
  baseUrl: string;
  name: string;
  description: string;
  image?: string;
  keywords?: string[];
  aboutTopic?: string;
  mainEntityId?: string;
  datePublished?: string;
  dateModified?: string;
  speakable?: boolean;
  breadcrumb: Record<string, any>;
  hasPart?: Record<string, any> | null;
}): Record<string, any> {
  const {
    type = 'WebPage',
    pageUrl,
    baseUrl,
    name,
    description,
    image,
    keywords,
    aboutTopic,
    mainEntityId,
    datePublished = '2025-12-15',
    dateModified = '2026-12-04',
    speakable = false,
    breadcrumb,
    hasPart,
  } = options;

  const fullImage = image ? normalizeUrl(image, baseUrl) : undefined;
  const orgId = getEntityId(baseUrl, '#organization');

  return {
    '@type': type,
    '@id': getEntityId(pageUrl, '#webpage'),
    url: pageUrl,
    name,
    description,
    inLanguage: DEFAULT_IN_LANGUAGE,
    isPartOf: { '@id': getEntityId(baseUrl, '#website') },
    publisher: { '@id': orgId },
    about: aboutTopic
      ? { '@type': 'DefinedTerm', name: aboutTopic }
      : { '@id': orgId },
    mainEntity: mainEntityId ? { '@id': mainEntityId } : undefined,
    image: fullImage,
    primaryImageOfPage: fullImage
      ? { '@type': 'ImageObject', url: fullImage }
      : undefined,
    datePublished,
    dateModified,
    keywords: keywords?.length ? keywords.join(', ') : undefined,
    speakable: speakable
      ? { '@type': 'SpeakableSpecification', cssSelector: ['h1', 'h2'] }
      : undefined,
    breadcrumb,
    hasPart: hasPart || undefined,
  };
}
