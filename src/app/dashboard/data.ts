export type DashTab =
  | 'dashboard'
  | 'blogs'
  | 'automations'
  | 'ideas'
  | 'calendar'
  | 'templates'
  | 'integrations'
  | 'analytics'
  | 'settings';

export interface BlogRow {
  id: string;
  title: string;
  category: string;
  source: string;
  status: 'Scheduled' | 'Published' | 'Draft';
  date: string;
  views: string;
  seoScore: number;
  thumb: string;
}

export interface IntegrationItem {
  id: string;
  name: string;
  category: 'Website & CMS' | 'E-commerce' | 'No-Code' | 'Mobile & App' | 'API & Others';
  description: string;
  icon: string;
  connected: boolean;
}

export const INITIAL_BLOGS: BlogRow[] = [
  {
    id: 'b1',
    title: 'How Programmatic SEO Drives 3x Organic Traffic for D2C Stores',
    category: 'SEO Growth',
    source: 'Weekly SEO Blog',
    status: 'Scheduled',
    date: '12/04/2026',
    views: '8.4k',
    seoScore: 94,
    thumb: '/images/autoblog-dashboard-analytics.png',
  },
  {
    id: 'b2',
    title: 'WordPress vs Shopify Blogging: Complete Automation Guide',
    category: 'CMS Guide',
    source: 'Product Update Roundup',
    status: 'Published',
    date: '16/07/2026',
    views: '15.6k',
    seoScore: 96,
    thumb: '/images/autoblog-integrations-dashboard.png',
  },
  {
    id: 'b3',
    title: 'Topical Authority Clusters: Rank Faster Without Backlinks',
    category: 'Strategy',
    source: 'Educational Blog',
    status: 'Draft',
    date: '18/07/2026',
    views: '12.1k',
    seoScore: 89,
    thumb: '/images/sc-keyword-research.png',
  },
  {
    id: 'b4',
    title: '10 High-Intent Long-Tail Keywords Your Competitors Missed',
    category: 'Keywords',
    source: 'Weekly SEO Blog',
    status: 'Scheduled',
    date: '21/07/2026',
    views: '6.2k',
    seoScore: 91,
    thumb: '/images/sc-dashboard.png',
  },
  {
    id: 'b5',
    title: 'Automating Internal Links & Schema Markup on Autopilot',
    category: 'Technical SEO',
    source: 'Educational Blog',
    status: 'Published',
    date: '25/07/2026',
    views: '9.7k',
    seoScore: 95,
    thumb: '/images/autoblog-realtime-1.png',
  },
];

export const INITIAL_KEYWORDS = [
  { rank: 1, keyword: 'ai blog automation for shopify', volume: '12,000', opportunity: 'High' as const },
  { rank: 2, keyword: 'programmatic seo tools for d2c', volume: '8,900', opportunity: 'High' as const },
  { rank: 3, keyword: 'automated wordpress blog publisher', volume: '15,000', opportunity: 'Medium' as const },
  { rank: 4, keyword: 'topical authority cluster generator', volume: '9,200', opportunity: 'High' as const },
  { rank: 5, keyword: 'webflow cms seo automation', volume: '6,800', opportunity: 'Medium' as const },
];

export const INITIAL_INTEGRATIONS: IntegrationItem[] = [
  { id: 'wordpress', name: 'WordPress', category: 'Website & CMS', description: 'Connect your WordPress site to automatically create and publish blogs.', icon: '/images/integrations-icons/wordpress.png', connected: true },
  { id: 'shopify', name: 'Shopify', category: 'E-commerce', description: 'Publish product blogs and SEO content to your Shopify store.', icon: '/images/integrations-icons/shopify.png', connected: false },
  { id: 'prestashop', name: 'PrestaShop', category: 'E-commerce', description: 'Automatically publish blogs to your PrestaShop store.', icon: '/images/integrations-icons/prestashop.png', connected: false },
  { id: 'woocommerce', name: 'WooCommerce', category: 'E-commerce', description: 'Integrate with WooCommerce for seamless blog publishing.', icon: '/images/integrations-icons/woocommerce.png', connected: false },
  { id: 'webflow', name: 'Webflow', category: 'No-Code', description: 'Publish SEO blogs directly to your Webflow site.', icon: '/images/integrations-icons/webflow.png', connected: false },
  { id: 'wix', name: 'Wix', category: 'No-Code', description: 'Automatically create and publish blogs to your Wix website.', icon: '/images/integrations-icons/wix.png', connected: false },
  { id: 'custom-api', name: 'Custom API', category: 'API & Others', description: 'Use our API to integrate with any platform or custom website.', icon: '/images/integrations-icons/custom-api.png', connected: false },
  { id: 'blogger', name: 'Blogger', category: 'Website & CMS', description: 'Publish blogs to your Blogger site.', icon: '/images/integrations-icons/blogger.png', connected: false },
  { id: 'flutter', name: 'Flutter', category: 'Mobile & App', description: 'Integrate with your Flutter app to manage blog content.', icon: '/images/integrations-icons/flutter.png', connected: false },
  { id: 'react', name: 'React', category: 'Mobile & App', description: 'Use our SDK to integrate blog features into your React app.', icon: '/images/integrations-icons/react.png', connected: false },
  { id: 'nextjs', name: 'Next.js', category: 'API & Others', description: 'Easily integrate blog publishing in your Next.js application.', icon: '/images/integrations-icons/nextjs.png', connected: false },
  { id: 'ghost', name: 'Ghost', category: 'Website & CMS', description: 'Publish blogs to your Ghost CMS.', icon: '/images/integrations-icons/ghost.png', connected: false },
];

export const PRICING_PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    price: '$19',
    period: '/month',
    blogs: '5 SEO Blogs / month',
    description: 'Ideal for solo founders and new stores getting started with automated SEO.',
    features: ['5 AI-researched blogs/mo', '1 CMS Integration', 'Auto meta & schema tags'],
    recommended: false,
  },
  {
    id: 'growth',
    name: 'Growth',
    price: '$99',
    period: '/month',
    blogs: '30 SEO Blogs / month',
    description: 'Best for growing D2C brands and agencies scaling organic search.',
    features: ['30 AI-researched blogs/mo', 'Unlimited CMS connections', 'Topical authority clusters'],
    recommended: true,
  },
  {
    id: 'scale',
    name: 'Scale',
    price: '$149',
    period: '/month',
    blogs: '60 SEO Blogs / month',
    description: 'High-velocity programmatic SEO for multi-storefront teams.',
    features: ['60 AI-researched blogs/mo', 'Custom API & webhooks', 'Priority strategy support'],
    recommended: false,
  },
];
