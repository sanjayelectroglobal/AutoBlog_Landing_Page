import { NextRequest } from 'next/server';

const PRODUCTION_HOSTS = ['autoblog.mommantum.com', 'auto-blog.electroglobal.in'];
const DEV_HOSTS = ['localhost:3000', 'localhost:3001', '127.0.0.1:3000'];

function hostOf(value: string | undefined | null): string | null {
  if (!value) return null;
  try {
    return new URL(
      value.includes('://') ? value : `https://${value}`
    ).host.toLowerCase();
  } catch {
    return null;
  }
}

export function getAllowedHosts(): string[] {
  const hosts = new Set<string>(PRODUCTION_HOSTS);
  const site = hostOf(process.env.NEXT_PUBLIC_SITE_URL);
  if (site) hosts.add(site);
  const vercel = hostOf(process.env.VERCEL_URL);
  if (vercel) hosts.add(vercel);
  for (const entry of (process.env.ALLOWED_ORIGINS || '').split(',')) {
    const h = hostOf(entry.trim());
    if (h) hosts.add(h);
  }
  if (process.env.NODE_ENV !== 'production') {
    DEV_HOSTS.forEach((h) => hosts.add(h));
  }
  return Array.from(hosts);
}

/**
 * CSRF protection for state-changing admin/auth requests.
 */
export function verifyAdminOrigin(req: NextRequest): boolean {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    return true;
  }
  const source = req.headers.get('origin') || req.headers.get('referer');
  const host = hostOf(source);
  if (!host) {
    return process.env.NODE_ENV !== 'production';
  }
  return getAllowedHosts().includes(host) || host.endsWith('.vercel.app');
}
