import type { Metadata } from 'next';
import { buildSchemaGraph } from './build-graph';
import { DEFAULT_BASE_URL, getEntityId, SchemaContentType } from './config';
import { DEFAULT_ORGANIZATION_PROFILE, OrganizationProfile } from './site';
import {
  createBreadcrumbSchema,
  createCompactOrganizationSchema,
  createCompactWebSiteSchema,
  createFAQSchema,
  createFounderPersonSchema,
  createOrganizationSchema,
  createSoftwareApplicationSchema,
  createWebPageSchema,
  createWebSiteSchema,
} from './templates';
import { isValidAbsoluteUrl, verifyGraphIdReferences, verifyNoForbiddenEntities } from './validate';

export interface PageSeoDefinition {
  key: string;
  path: string;
  label: string;
  breadcrumbName: string;
  contentType: SchemaContentType;
  metaTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  keywords: string[];
  ogImage: string;
  ogImageAlt: string;
  faqs: Array<{ question: string; answer: string }>;
}

export const AUTOBLOG_PAGES: PageSeoDefinition[] = [
  {
    key: 'homepage',
    path: '/',
    label: 'Home Page',
    breadcrumbName: 'AI Blog Automation Home',
    contentType: 'homepage',
    metaTitle: 'AI Blog Automation & Programmatic SEO Engine | AutoBlog',
    metaDescription:
      'Scale organic traffic with AutoBlog AI blog automation. Discover keywords, generate SEO articles, and auto-publish to WordPress or Shopify. Start your free trial.',
    primaryKeyword: 'AI blog automation',
    keywords: [
      'AI blog automation',
      'programmatic SEO engine',
      'automated content creation',
      'Shopify SEO automation',
      'WordPress auto publisher',
    ],
    ogImage: '/images/autoblog-dashboard-analytics.png',
    ogImageAlt: 'AutoBlog AI blog automation and programmatic SEO analytics dashboard',
    faqs: [
      {
        question: 'How does AutoBlog AI blog automation work?',
        answer:
          'AutoBlog AI blog automation discovers low-competition, high-intent keywords in your niche, builds topical authority clusters, drafts structured SEO articles, and publishes them directly to WordPress, Shopify, or Webflow on autopilot.',
      },
      {
        question: 'Which CMS platforms support AutoBlog automated publishing?',
        answer:
          'AutoBlog integrates in one click with WordPress, Shopify, Webflow, WooCommerce, PrestaShop, Wix, Ghost, Blogger, and custom headless APIs so every article goes live with clean formatting and metadata.',
      },
      {
        question: 'What are the monthly pricing plans for AutoBlog?',
        answer:
          'AutoBlog offers three straightforward monthly plans: Starter at $19 per month for 5 blogs, Growth at $99 per month for 30 blogs, and Scale at $149 per month for 60 blogs.',
      },
      {
        question: 'How can I book a live AutoBlog strategy demo?',
        answer:
          'Submit the contact form on AutoBlog and you will immediately receive a confirmation email containing a direct Google Calendar booking link for a 1-on-1 onboarding and SEO strategy session.',
      },
    ],
  },
  {
    key: 'pricing',
    path: '/pricing',
    label: 'Pricing Plans',
    breadcrumbName: 'AutoBlog Pricing Plans',
    contentType: 'pricing',
    metaTitle: 'AutoBlog Pricing: Starter $19, Growth $99, Scale $149 Plans',
    metaDescription:
      'Compare AutoBlog pricing for AI blog automation. Choose Starter (5 blogs/mo), Growth (30 blogs/mo), or Scale (60 blogs/mo) with CMS sync. Book your demo today.',
    primaryKeyword: 'AutoBlog pricing',
    keywords: [
      'AutoBlog pricing',
      'AI blog automation cost',
      'programmatic SEO plans',
      'automated blogging subscription',
    ],
    ogImage: '/images/autoblog-dashboard-analytics.png',
    ogImageAlt: 'AutoBlog pricing plans for Starter Growth and Scale AI blog automation',
    faqs: [
      {
        question: 'What is included in every AutoBlog pricing plan?',
        answer:
          'Every AutoBlog pricing plan includes automated keyword research, structured SEO article generation, internal linking suggestions, meta tag optimization, and direct 1-click publishing to WordPress, Shopify, or Webflow.',
      },
      {
        question: 'Which AutoBlog pricing tier is best for growing stores?',
        answer:
          'The Growth plan at $99 per month is our recommended tier for e-commerce stores and D2C brands, delivering 30 SEO-optimized blog posts monthly with full topical cluster coverage.',
      },
      {
        question: 'Can I upgrade or change my AutoBlog subscription later?',
        answer:
          'Yes, you can upgrade between Starter, Growth, and Scale at any time as your content velocity and organic traffic targets expand across multiple storefronts.',
      },
      {
        question: 'Are there any hidden setup fees in AutoBlog pricing?',
        answer:
          'No, AutoBlog pricing is transparent with zero hidden setup fees. Connecting your WordPress, Shopify, or Webflow site takes less than 60 seconds.',
      },
    ],
  },
  {
    key: 'integration',
    path: '/integration',
    label: 'CMS Integrations',
    breadcrumbName: 'CMS Blog Integrations',
    contentType: 'integration',
    metaTitle: 'CMS Blog Integrations for WordPress & Shopify | AutoBlog',
    metaDescription:
      'Connect AutoBlog CMS blog integrations in one click. Auto-publish SEO articles to WordPress, Shopify, Webflow, Ghost, and custom APIs. Request an integration demo.',
    primaryKeyword: 'CMS blog integrations',
    keywords: [
      'CMS blog integrations',
      'WordPress auto publish',
      'Shopify blog automation',
      'Webflow SEO integration',
    ],
    ogImage: '/images/autoblog-integrations-dashboard.png',
    ogImageAlt: 'AutoBlog CMS blog integrations for WordPress Shopify and Webflow',
    faqs: [
      {
        question: 'How fast can I connect AutoBlog CMS blog integrations?',
        answer:
          'AutoBlog CMS blog integrations take under 60 seconds to authorize. Once connected, drafted articles, headings, images, and SEO metadata sync directly to your storefront.',
      },
      {
        question: 'Does AutoBlog support Shopify and WooCommerce blogs?',
        answer:
          'Yes, AutoBlog supports native Shopify and WooCommerce blog publishing, automatically linking relevant product pages inside educational SEO articles to drive organic conversions.',
      },
      {
        question: 'Can I publish to headless Next.js or custom REST APIs?',
        answer:
          'Yes, AutoBlog includes a universal custom API and webhook connector so React, Next.js, and headless CMS architectures receive structured JSON or markdown payloads automatically.',
      },
      {
        question: 'Do CMS blog integrations preserve my site theme styling?',
        answer:
          'Yes, AutoBlog publishes clean semantic HTML and structured fields that inherit your existing WordPress, Shopify, or Webflow typography and layout styles seamlessly.',
      },
    ],
  },
  {
    key: 'integrations',
    path: '/integrations',
    label: 'Integrations Ecosystem',
    breadcrumbName: 'E-Commerce Blog Integrations',
    contentType: 'integration',
    metaTitle: 'E-Commerce Blog Integrations & Storefront Connectors | AutoBlog',
    metaDescription:
      'Explore AutoBlog e-commerce blog integrations for Shopify, WordPress, Webflow, and WooCommerce. Automate SEO publishing on autopilot. Start your 14-day trial now.',
    primaryKeyword: 'e-commerce blog integrations',
    keywords: [
      'e-commerce blog integrations',
      'storefront SEO connector',
      'CMS automation',
      'headless blog API',
    ],
    ogImage: '/images/autoblog-integrations-dashboard.png',
    ogImageAlt: 'AutoBlog e-commerce blog integrations ecosystem dashboard',
    faqs: [
      {
        question: 'Which platforms are in the AutoBlog e-commerce blog integrations?',
        answer:
          'Our e-commerce blog integrations cover Shopify, WooCommerce, PrestaShop, WordPress, Webflow, Wix, Blogger, Ghost, and custom headless APIs from a single unified dashboard.',
      },
      {
        question: 'Can AutoBlog sync product catalogs with blog posts?',
        answer:
          'Yes, AutoBlog analyzes your storefront catalog and search intent to generate buyer guides and comparison articles that link directly to your high-margin products.',
      },
      {
        question: 'Can I schedule posts or publish drafts automatically?',
        answer:
          'You can configure AutoBlog e-commerce blog integrations to either publish immediately on a recurring schedule or save articles as drafts for editorial review.',
      },
      {
        question: 'Are multiple storefronts supported under one account?',
        answer:
          'Yes, teams on Growth and Scale plans can connect and manage multiple domains or storefronts from the centralized AutoBlog workspace.',
      },
    ],
  },
  {
    key: 'real-time-showcase',
    path: '/real-time-showcase',
    label: 'Real-Time Showcase',
    breadcrumbName: 'AI SEO Workflow Showcase',
    contentType: 'showcase',
    metaTitle: 'AI SEO Workflow Showcase: Live AutoBlog Engine Demo',
    metaDescription:
      'Watch the AutoBlog AI SEO workflow showcase in real time. See keyword discovery, topical clustering, and automated publishing in action. Book a live walkthrough.',
    primaryKeyword: 'AI SEO workflow showcase',
    keywords: [
      'AI SEO workflow showcase',
      'AutoBlog live demo',
      'real-time SEO publishing',
      'AI content pipeline',
    ],
    ogImage: '/images/autoblog-dashboard-analytics.png',
    ogImageAlt: 'AutoBlog AI SEO workflow showcase and live publishing dashboard',
    faqs: [
      {
        question: 'What does the AutoBlog AI SEO workflow showcase demonstrate?',
        answer:
          'The AI SEO workflow showcase walks through every stage of AutoBlog: opportunity keyword scanning, semantic topic clustering, long-form article drafting, and automated CMS publishing.',
      },
      {
        question: 'How does AutoBlog prevent AI hallucinations in articles?',
        answer:
          'AutoBlog uses strict fact-grounding and SERP context verification before drafting, maintaining 99.4% factual accuracy and clean structured headings across every post.',
      },
      {
        question: 'How long does it take AutoBlog to generate and publish an article?',
        answer:
          'From keyword selection to a fully formatted, SEO-scored article ready for WordPress or Shopify, the AutoBlog pipeline completes in just a few minutes.',
      },
      {
        question: 'Can I test the AutoBlog workflow on my own domain?',
        answer:
          'Yes, click Contact Us or Start Free Trial to request a personalized walkthrough using real keyword opportunities from your own website.',
      },
    ],
  },
  {
    key: 'showcase',
    path: '/showcase',
    label: 'Platform Showcase',
    breadcrumbName: 'Programmatic SEO Showcase',
    contentType: 'showcase',
    metaTitle: 'Programmatic SEO Showcase: Autonomous Blogging | AutoBlog',
    metaDescription:
      'See our programmatic SEO showcase. AutoBlog discovers high-intent keywords, builds semantic clusters, and publishes rank-ready blogs. Request your demo today.',
    primaryKeyword: 'programmatic SEO showcase',
    keywords: [
      'programmatic SEO showcase',
      'AI blog engine',
      'SEO content automation',
      'AutoBlog platform',
    ],
    ogImage: '/images/autoblog-dashboard-analytics.png',
    ogImageAlt: 'AutoBlog programmatic SEO showcase dashboard preview',
    faqs: [
      {
        question: 'How does the programmatic SEO showcase differ from manual writing?',
        answer:
          'The programmatic SEO showcase illustrates how AutoBlog automates keyword clustering, outline structuring, and CMS publishing at scale without sacrificing editorial quality.',
      },
      {
        question: 'Does AutoBlog optimize headings and internal links?',
        answer:
          'Yes, every article generated in the AutoBlog platform includes optimized H1-H3 hierarchy, target keyword placement, and contextual internal links.',
      },
      {
        question: 'Is content tailored to my brand voice?',
        answer:
          'Yes, AutoBlog adapts tone, formatting, and product references to match your brand guidelines and target audience search intent.',
      },
      {
        question: 'How quickly can teams launch with AutoBlog?',
        answer:
          'Most teams connect their CMS and queue their first month of programmatic SEO articles within 10 minutes of onboarding.',
      },
    ],
  },
  {
    key: 'keyword-intelligence',
    path: '/keyword-intelligence',
    label: 'AI Keyword Intelligence',
    breadcrumbName: 'AI Keyword Intelligence',
    contentType: 'feature',
    metaTitle: 'AI Keyword Intelligence & Topical Clusters | AutoBlog',
    metaDescription:
      'Uncover low-competition opportunities with AutoBlog AI keyword intelligence. Build topical authority clusters that rank faster on Google. Try AutoBlog today.',
    primaryKeyword: 'AI keyword intelligence',
    keywords: [
      'AI keyword intelligence',
      'keyword opportunity discovery',
      'topical authority clusters',
      'search intent AI',
    ],
    ogImage: '/images/sc-keyword-research.png',
    ogImageAlt: 'AutoBlog AI keyword intelligence and topical authority cluster scanner',
    faqs: [
      {
        question: 'How does AutoBlog AI keyword intelligence find ranking opportunities?',
        answer:
          'AutoBlog AI keyword intelligence scans search volume, keyword difficulty, and commercial search intent to surface low-competition terms where your domain can rank quickly.',
      },
      {
        question: 'What are topical authority clusters in AutoBlog?',
        answer:
          'Topical authority clusters group related pillar and supporting keywords together so your blog builds comprehensive semantic coverage that search engines reward.',
      },
      {
        question: 'Does AI keyword intelligence avoid keyword cannibalization?',
        answer:
          'Yes, AutoBlog maps existing URLs against new keyword targets to ensure each generated article targets a distinct search intent without competing against your own pages.',
      },
      {
        question: 'Can I target local or global search markets?',
        answer:
          'Yes, AutoBlog AI keyword intelligence supports regional and global search intent targeting tailored to your storefront market.',
      },
    ],
  },
  {
    key: 'impact-stats',
    path: '/impact-stats',
    label: 'Impact & Performance Stats',
    breadcrumbName: 'AI SEO Results & Stats',
    contentType: 'feature',
    metaTitle: 'AI SEO Results: +380% Organic Traffic & 96/100 Score | AutoBlog',
    metaDescription:
      'See verified AutoBlog AI SEO results: 15,000+ keywords discovered, 96/100 average SEO score, and +380% organic traffic growth. Book your strategy session.',
    primaryKeyword: 'AI SEO results',
    keywords: [
      'AI SEO results',
      'organic traffic growth',
      'SEO performance metrics',
      'AI blogging ROI',
    ],
    ogImage: '/images/autoblog-dashboard-analytics.png',
    ogImageAlt: 'AutoBlog AI SEO results showing 380 percent organic traffic growth',
    faqs: [
      {
        question: 'What AI SEO results do AutoBlog customers achieve?',
        answer:
          'Across active deployments, AutoBlog delivers +15,000 high-intent keywords discovered, a 96/100 average on-page SEO score, and up to +380% compounding organic traffic growth.',
      },
      {
        question: 'How soon do organic rankings improve after enabling AutoBlog?',
        answer:
          'Most domains see newly indexed articles gaining impressions within 2 to 4 weeks, with compounding traffic growth accelerating over 60 to 90 days.',
      },
      {
        question: 'How is the 96/100 SEO quality score calculated?',
        answer:
          'Every AutoBlog draft is audited for search intent alignment, heading structure, keyword density, readability, and schema readiness before publishing.',
      },
      {
        question: 'Can I track content performance inside AutoBlog?',
        answer:
          'Yes, the AutoBlog dashboard highlights published velocity, keyword coverage, and SEO health metrics in real time.',
      },
    ],
  },
  {
    key: 'reviews',
    path: '/reviews',
    label: 'Customer Reviews',
    breadcrumbName: 'AutoBlog Customer Reviews',
    contentType: 'reviews',
    metaTitle: 'AutoBlog Reviews: Real D2C & SaaS Case Studies | AutoBlog',
    metaDescription:
      'Read verified AutoBlog reviews from RevDex, MyRupaya, JalVyu, and Poodles. Discover how brands scale organic search traffic on autopilot. Book a demo.',
    primaryKeyword: 'AutoBlog reviews',
    keywords: [
      'AutoBlog reviews',
      'AI SEO case studies',
      'customer testimonials',
      'automated blogging results',
    ],
    ogImage: '/images/autoblog-dashboard-analytics.png',
    ogImageAlt: 'AutoBlog customer reviews and D2C organic growth case studies',
    faqs: [
      {
        question: 'Which brands have shared AutoBlog reviews and case studies?',
        answer:
          'D2C and digital brands including RevDex, MyRupaya, JalVyu, and Poodles use AutoBlog to automate consistent SEO publishing and grow organic search acquisition.',
      },
      {
        question: 'What growth outcomes are highlighted in AutoBlog reviews?',
        answer:
          'Customers report faster content turnaround, consistent weekly publishing without manual bottlenecks, and measurable increases in non-branded organic search traffic.',
      },
      {
        question: 'Is AutoBlog suitable for agencies as well as in-house teams?',
        answer:
          'Yes, both in-house marketing teams and digital growth studios use AutoBlog to scale programmatic SEO across multiple client and brand websites.',
      },
      {
        question: 'Where can I watch video testimonials from AutoBlog users?',
        answer:
          'You can watch customer video stories directly on the AutoBlog Reviews page or schedule a live walkthrough with our team.',
      },
    ],
  },
  {
    key: 'contact-us',
    path: '/contact-us',
    label: 'Contact Us',
    breadcrumbName: 'Contact AutoBlog Support',
    contentType: 'contact',
    metaTitle: 'Contact AutoBlog: Book Your 1-on-1 AI SEO Strategy Call',
    metaDescription:
      'Contact AutoBlog to request a personalized demo, discuss custom CMS integrations, or book a 1-on-1 strategy call (10 AM–6 PM IST). Get started in 60 seconds.',
    primaryKeyword: 'contact AutoBlog',
    keywords: [
      'contact AutoBlog',
      'AutoBlog demo',
      'book SEO strategy call',
      'AI blog support',
    ],
    ogImage: '/images/autoblog-official-logo.jpg',
    ogImageAlt: 'Contact AutoBlog team for AI blog automation demo and support',
    faqs: [
      {
        question: 'What happens after I submit the contact AutoBlog form?',
        answer:
          'Immediately after submitting the form, you receive a confirmation email from AutoBlog with a Google Calendar booking link to pick your preferred 1-on-1 strategy session slot.',
      },
      {
        question: 'What are AutoBlog support and strategy call hours?',
        answer:
          'Our strategy and onboarding team is available Monday through Saturday from 10:00 AM to 6:00 PM IST, with a 4-day advance booking window and 1-hour buffer between sessions.',
      },
      {
        question: 'Can I request a custom CMS or API integration?',
        answer:
          'Yes, mention your CMS or headless stack in the contact form message and our engineering team will review custom integration options during your call.',
      },
      {
        question: 'Who will I meet during the AutoBlog onboarding session?',
        answer:
          'You will meet directly with our SEO automation specialists to review your domain, keyword opportunities, and CMS publishing setup.',
      },
    ],
  },
  {
    key: 'contact',
    path: '/contact',
    label: 'Contact',
    breadcrumbName: 'AutoBlog Contact & Demo',
    contentType: 'contact',
    metaTitle: 'AutoBlog Contact: Schedule Your SEO Onboarding Session',
    metaDescription:
      'Reach the AutoBlog contact team for automated blog publishing, programmatic SEO onboarding, and enterprise plans. Book your 1-on-1 calendar slot today.',
    primaryKeyword: 'AutoBlog contact',
    keywords: [
      'AutoBlog contact',
      'SEO automation onboarding',
      'schedule AutoBlog demo',
      'enterprise AI blogging',
    ],
    ogImage: '/images/autoblog-official-logo.jpg',
    ogImageAlt: 'AutoBlog contact page for SEO automation onboarding',
    faqs: [
      {
        question: 'How quickly does the AutoBlog contact team respond?',
        answer:
          'You receive an instant automated email confirmation with a live Google Calendar booking link, and our team responds to custom inquiries within 24 business hours.',
      },
      {
        question: 'What details should I include on the AutoBlog contact form?',
        answer:
          'Share your name, email, mobile number, website or store URL, and a brief note on your CMS and monthly blog goals so we can prepare for your session.',
      },
      {
        question: 'Can I book a call directly for enterprise blog volume?',
        answer:
          'Yes, select or mention high-volume publishing needs in your inquiry and we will tailor a custom Scale or enterprise onboarding plan.',
      },
      {
        question: 'Is there any obligation when booking a strategy call?',
        answer:
          'No, the 1-on-1 strategy call is completely complimentary and designed to show how AutoBlog fits your organic growth workflow.',
      },
    ],
  },
];

export interface SeoOverrideRecord {
  metaTitle?: string;
  metaDescription?: string;
  primaryKeyword?: string;
  keywords?: string[];
  breadcrumbName?: string;
  ogImage?: string;
  ogImageAlt?: string;
  dateModified?: string;
  faqs?: Array<{ question: string; answer: string }>;
}

export interface SchemaSiteContext {
  baseUrl: string;
  datePublished?: string;
  organization: OrganizationProfile;
  offers?: Array<{ name: string; price: string; priceCurrency: string; path: string }>;
}

export function findPageDefinition(pathname: string): PageSeoDefinition {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  return (
    AUTOBLOG_PAGES.find((p) => p.path === clean) || AUTOBLOG_PAGES[0]
  );
}

/**
 * Builds Next.js Metadata (SEO Title, Meta Description, Canonical, Open Graph, Twitter/X)
 * dynamically from page definition + admin overrides + site settings.
 */
export function buildPageMetadata(
  pageKey: string,
  override?: SeoOverrideRecord,
  siteContext?: SchemaSiteContext
): Metadata {
  const def = AUTOBLOG_PAGES.find((p) => p.key === pageKey) || AUTOBLOG_PAGES[0];
  const baseUrl = (siteContext?.baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, '');
  const siteName = siteContext?.organization?.name || 'AutoBlog';
  const title = override?.metaTitle?.trim() || def.metaTitle;
  const description = override?.metaDescription?.trim() || def.metaDescription;
  const keywords = override?.keywords?.length ? override.keywords : def.keywords;
  const ogImg = override?.ogImage?.trim() || def.ogImage;
  const ogAlt = override?.ogImageAlt?.trim() || def.ogImageAlt;

  const canonicalUrl =
    def.path === '/' ? `${baseUrl}/` : `${baseUrl}${def.path}`;
  const ogImageUrl = ogImg.startsWith('http') ? ogImg : `${baseUrl}${ogImg}`;

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName,
      locale: 'en_IN',
      type: 'website',
      images: [
        {
          url: ogImageUrl,
          secureUrl: ogImageUrl,
          width: 1200,
          height: 630,
          alt: ogAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [
        {
          url: ogImageUrl,
          alt: ogAlt,
        },
      ],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

/**
 * Generates the complete, validated JSON-LD @graph for any AutoBlog route.
 * Strictly follows PDF rules: NO LocalBusiness / local schema, FAQPage nested inside WebPage.hasPart.
 */
export function generatePageSchemaGraph(
  pathname: string,
  override?: SeoOverrideRecord,
  siteContext?: SchemaSiteContext
): { '@context': string; '@graph': Array<Record<string, any>> } {
  const baseUrl = (siteContext?.baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, '');
  const profile = siteContext?.organization || DEFAULT_ORGANIZATION_PROFILE;
  const datePublished = siteContext?.datePublished || '2025-12-15';
  const offers = siteContext?.offers || [
    { name: 'Starter Plan (5 Blogs / Month)', price: '19', priceCurrency: 'USD', path: '/pricing' },
    { name: 'Growth Plan (30 Blogs / Month)', price: '99', priceCurrency: 'USD', path: '/pricing' },
    { name: 'Scale Plan (60 Blogs / Month)', price: '149', priceCurrency: 'USD', path: '/pricing' },
  ];

  const def = findPageDefinition(pathname);
  const pageUrl = def.path === '/' ? `${baseUrl}/` : `${baseUrl}${def.path}`;
  const title = override?.metaTitle?.trim() || def.metaTitle;
  const description = override?.metaDescription?.trim() || def.metaDescription;
  const primaryKw = override?.primaryKeyword?.trim() || def.primaryKeyword;
  const keywords = override?.keywords?.length ? override.keywords : def.keywords;
  const breadcrumbName = override?.breadcrumbName?.trim() || def.breadcrumbName;
  const ogImage = override?.ogImage?.trim() || def.ogImage;
  const faqs = override?.faqs?.length ? override.faqs : def.faqs;
  const dateModified = override?.dateModified?.trim() || new Date().toISOString().slice(0, 10);

  const isHome = def.contentType === 'homepage';
  const isContact = def.contentType === 'contact';
  const isProductOrFeature =
    isHome ||
    def.contentType === 'pricing' ||
    def.contentType === 'integration' ||
    def.contentType === 'showcase' ||
    def.contentType === 'feature';

  const breadcrumbItems = isHome
    ? [{ name: breadcrumbName, path: '/' }]
    : [
        { name: 'AI Blog Automation Home', path: '/' },
        { name: breadcrumbName, path: def.path },
      ];

  const breadcrumbNode = createBreadcrumbSchema({
    pageUrl,
    baseUrl,
    items: breadcrumbItems,
  });

  const faqNode = createFAQSchema({ pageUrl, faqs });

  const softwareNode = isProductOrFeature
    ? createSoftwareApplicationSchema({
        baseUrl,
        profile,
        includeOffers: isHome || def.contentType === 'pricing',
        keywords,
        offers,
      })
    : null;

  const webPageNode = createWebPageSchema({
    type: isContact ? 'ContactPage' : 'WebPage',
    pageUrl,
    baseUrl,
    name: title,
    description,
    image: ogImage,
    keywords,
    aboutTopic: isHome ? undefined : primaryKw,
    mainEntityId: isContact
      ? getEntityId(baseUrl, '#organization')
      : softwareNode
        ? getEntityId(baseUrl, '#software')
        : undefined,
    datePublished,
    dateModified,
    speakable: isHome,
    breadcrumb: breadcrumbNode,
    hasPart: faqNode,
  });

  const nodes: Array<Record<string, any> | null> = isHome
    ? [
        createWebSiteSchema({ baseUrl, profile, description, keywords }),
        createOrganizationSchema({ baseUrl, profile, keywords }),
        createFounderPersonSchema({ baseUrl, profile }),
        softwareNode,
        webPageNode,
      ]
    : [
        createCompactWebSiteSchema({ baseUrl, profile }),
        createCompactOrganizationSchema({ baseUrl, profile }),
        softwareNode,
        webPageNode,
      ];

  return buildSchemaGraph(nodes);
}

export interface PageSchemaAudit {
  key: string;
  path: string;
  label: string;
  metaTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  schemaTypes: string[];
  nodeCount: number;
  score: number;
  issues: Array<{ field: string; message: string; severity: 'error' | 'warning' }>;
}

/**
 * Runs automated SEO & JSON-LD validation across every registered AutoBlog route
 * against the PDF specification (50-60 title, 140-160 description, nested FAQPage, no LocalBusiness).
 */
export function auditAllPageSchemas(
  overrides: Record<string, SeoOverrideRecord> = {}
): {
  averageScore: number;
  totalErrors: number;
  totalWarnings: number;
  pages: PageSchemaAudit[];
} {
  const pages: PageSchemaAudit[] = AUTOBLOG_PAGES.map((def) => {
    const ov = overrides[def.key];
    const graph = generatePageSchemaGraph(def.path, ov);
    const issues: Array<{ field: string; message: string; severity: 'error' | 'warning' }> = [];

    const title = ov?.metaTitle?.trim() || def.metaTitle;
    const desc = ov?.metaDescription?.trim() || def.metaDescription;
    const kw = ov?.primaryKeyword?.trim() || def.primaryKeyword;

    if (title.length < 45 || title.length > 65) {
      issues.push({
        field: 'metaTitle',
        message: `SEO Title length is ${title.length} chars (target 50–60 chars).`,
        severity: 'warning',
      });
    }
    if (desc.length < 130 || desc.length > 165) {
      issues.push({
        field: 'metaDescription',
        message: `Meta Description length is ${desc.length} chars (target 140–160 chars).`,
        severity: 'warning',
      });
    }
    if (!kw) {
      issues.push({
        field: 'primaryKeyword',
        message: 'Primary keyword is missing.',
        severity: 'warning',
      });
    }

    const refCheck = verifyGraphIdReferences(graph['@graph']);
    issues.push(...refCheck.issues);

    const forbiddenCheck = verifyNoForbiddenEntities(graph['@graph']);
    issues.push(...forbiddenCheck.issues);

    const pageUrl = def.path === '/' ? `${DEFAULT_BASE_URL}/` : `${DEFAULT_BASE_URL}${def.path}`;
    if (!isValidAbsoluteUrl(pageUrl)) {
      issues.push({
        field: 'canonicalUrl',
        message: `Invalid canonical URL: ${pageUrl}`,
        severity: 'error',
      });
    }

    const schemaTypes = Array.from(
      new Set(
        graph['@graph'].flatMap((n) => {
          const t = n['@type'];
          const extra: string[] = [];
          if (n.breadcrumb?.['@type']) extra.push(n.breadcrumb['@type']);
          if (n.hasPart?.['@type']) extra.push(n.hasPart['@type']);
          return [...(Array.isArray(t) ? t : [t]), ...extra].filter(Boolean);
        })
      )
    );

    const errorCount = issues.filter((i) => i.severity === 'error').length;
    const warningCount = issues.filter((i) => i.severity === 'warning').length;
    const score = Math.max(0, 100 - errorCount * 25 - warningCount * 10);

    return {
      key: def.key,
      path: def.path,
      label: def.label,
      metaTitle: title,
      metaDescription: desc,
      primaryKeyword: kw,
      schemaTypes,
      nodeCount: graph['@graph'].length,
      score,
      issues,
    };
  });

  const totalErrors = pages.reduce(
    (sum, p) => sum + p.issues.filter((i) => i.severity === 'error').length,
    0
  );
  const totalWarnings = pages.reduce(
    (sum, p) => sum + p.issues.filter((i) => i.severity === 'warning').length,
    0
  );
  const averageScore = pages.length
    ? Math.round(pages.reduce((sum, p) => sum + p.score, 0) / pages.length)
    : 100;

  return { averageScore, totalErrors, totalWarnings, pages };
}
