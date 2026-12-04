import type { MetadataRoute } from 'next';
import { DEFAULT_BASE_URL } from '../lib/schema/config';

const PRIVATE_PATHS = ['/api/', '/admin', '/admin-login'];

const AI_AGENTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Meta-ExternalAgent',
  'cohere-ai',
  'YouBot',
  'CCBot',
];

const BLOCKED_AGENTS = [
  'MJ12bot',
  'DotBot',
  'BLEXBot',
  'PetalBot',
  'DataForSeoBot',
  'ZoominfoBot',
  'magpie-crawler',
  'Bytespider',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE_PATHS },
      { userAgent: AI_AGENTS, allow: '/', disallow: PRIVATE_PATHS },
      { userAgent: BLOCKED_AGENTS, disallow: '/' },
    ],
    sitemap: `${DEFAULT_BASE_URL}/sitemap.xml`,
    host: DEFAULT_BASE_URL,
  };
}
