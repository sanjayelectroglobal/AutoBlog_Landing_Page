import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { readSiteSettings } from '../../../lib/admin-store';

const DASHBOARD_FILE = path.join(process.cwd(), 'src', 'lib', 'data', 'dashboard-data.json');

export async function GET() {
  try {
    const raw = fs.readFileSync(DASHBOARD_FILE, 'utf-8');
    const data = JSON.parse(raw);
    const siteSettings = readSiteSettings();

    const plans = (siteSettings.offers || []).map((offer, idx) => ({
      id: offer.name.toLowerCase().includes('starter')
        ? 'starter'
        : offer.name.toLowerCase().includes('scale')
          ? 'scale'
          : 'growth',
      name: offer.name.split('(')[0].replace('Plan', '').trim(),
      price: `$${offer.price}`,
      period: '/month',
      blogs: offer.name.match(/\(([^)]+)\)/)?.[1] || '30 Blogs / Month',
      recommended: idx === 1,
      features:
        idx === 0
          ? ['5 AI-researched blogs/mo', '1 CMS Integration', 'Auto meta & schema tags']
          : idx === 1
            ? ['30 AI-researched blogs/mo', 'Unlimited CMS connections', 'Topical authority clusters']
            : ['60 AI-researched blogs/mo', 'Custom API & webhooks', 'Priority strategy support'],
    }));

    return NextResponse.json({
      ...data,
      plans,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to load dashboard data' }, { status: 500 });
  }
}
