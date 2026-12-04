import type { MetadataRoute } from 'next';
import { DEFAULT_BASE_URL } from '../lib/schema/config';
import { AUTOBLOG_PAGES } from '../lib/schema/pages';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return AUTOBLOG_PAGES.map((page) => ({
    url: page.path === '/' ? `${DEFAULT_BASE_URL}/` : `${DEFAULT_BASE_URL}${page.path}`,
    lastModified,
    changeFrequency: page.path === '/' || page.path === '/pricing' ? 'weekly' : 'monthly',
    priority: page.path === '/' ? 1.0 : page.path === '/pricing' || page.path === '/contact-us' ? 0.9 : 0.8,
  }));
}
