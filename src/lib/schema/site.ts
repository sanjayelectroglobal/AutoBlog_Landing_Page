import { DEFAULT_BASE_URL, MOMMANTUM_BASE_URL } from './config';

export interface OrganizationProfile {
  legalName: string;
  name: string;
  alternateName: string;
  description: string;
  slogan: string;
  knowsAbout: string[];
  url: string;
  parentOrganization: {
    name: string;
    url: string;
  };
  logo: {
    url: string;
    width: number;
    height: number;
  };
  foundingDate: string;
  founder: {
    name: string;
    image: string;
    jobTitle: string;
  };
  numberOfEmployees: {
    value: number;
  };
  taxID: string;
  email: string;
  telephone: string;
  contactPoints: Array<{
    telephone: string;
    contactType: string;
    email?: string;
    availableLanguage: string[];
  }>;
  address: {
    streetAddress: string;
    addressLocality: string;
    addressRegion: string;
    postalCode: string;
    addressCountry: string;
  };
  sameAs: string[];
}

/**
 * AutoBlog Organization Profile (built by Mommantum).
 * Strictly Organization schema — NO LocalBusiness / local schema.
 */
export const DEFAULT_ORGANIZATION_PROFILE: OrganizationProfile = {
  legalName: 'Mommantum',
  name: 'AutoBlog',
  alternateName: 'AutoBlog by Mommantum',
  description:
    'Autonomous AI blog automation and programmatic SEO engine for e-commerce stores, D2C brands, and digital publishers.',
  slogan: 'Compounding Organic Google Rankings on Autopilot',
  knowsAbout: [
    'AI Blog Automation',
    'Programmatic SEO',
    'Automated Content Creation',
    'Topical Authority Clusters',
    'WordPress Auto Publishing',
    'Shopify SEO Automation',
  ],
  url: `${DEFAULT_BASE_URL}/`,
  parentOrganization: {
    name: 'Mommantum',
    url: `${MOMMANTUM_BASE_URL}/`,
  },
  logo: {
    url: `${DEFAULT_BASE_URL}/images/autoblog-official-logo.jpg`,
    width: 500,
    height: 500,
  },
  foundingDate: '2025-12-15',
  founder: {
    name: 'Kuldeep Ahir',
    image: `${MOMMANTUM_BASE_URL}/team/kuldeep.webp`,
    jobTitle: 'Founder & Creative Director',
  },
  numberOfEmployees: {
    value: 15,
  },
  taxID: '08CTJPA2104B1ZI',
  email: 'sales@notify.mommantum.com',
  telephone: '+919588973492',
  contactPoints: [
    {
      telephone: '+919588973492',
      contactType: 'sales',
      email: 'sales@notify.mommantum.com',
      availableLanguage: ['English', 'Hindi'],
    },
    {
      telephone: '+917742276031',
      contactType: 'customer support',
      email: 'kuldeep@mommantum.com',
      availableLanguage: ['English', 'Hindi'],
    },
  ],
  address: {
    streetAddress: 'B-147, Anand Vihar, Jagatpura',
    addressLocality: 'Jaipur',
    addressRegion: 'Rajasthan',
    postalCode: '302017',
    addressCountry: 'IN',
  },
  sameAs: [
    `${MOMMANTUM_BASE_URL}/`,
    `${MOMMANTUM_BASE_URL}/blog-ai`,
  ],
};
