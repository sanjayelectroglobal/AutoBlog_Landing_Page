import { NextRequest, NextResponse } from 'next/server';
import { getAdminSessionFromRequest } from '../../../../lib/admin-auth';
import { readLeadsLog, readSeoOverrides } from '../../../../lib/admin-store';
import { auditAllPageSchemas, AUTOBLOG_PAGES } from '../../../../lib/schema/pages';

export async function GET(req: NextRequest) {
  const session = await getAdminSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const overrides = readSeoOverrides();
  const audit = auditAllPageSchemas(overrides);
  const leads = readLeadsLog();

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const sevenDaysAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  const thirtyDaysAgo = now.getTime() - 30 * 24 * 60 * 60 * 1000;

  let today = 0;
  let week = 0;
  let month = 0;
  let unread = 0;
  const bySource: Record<string, number> = {};
  const trendMap = new Map<string, number>();

  for (let i = 29; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    trendMap.set(d.toISOString().slice(0, 10), 0);
  }

  for (const lead of leads) {
    const ts = Date.parse(lead.created_at) || now.getTime();
    if (ts >= startOfToday) today += 1;
    if (ts >= sevenDaysAgo) week += 1;
    if (ts >= thirtyDaysAgo) {
      month += 1;
      const src = lead.source || 'contact';
      bySource[src] = (bySource[src] || 0) + 1;
    }
    if (lead.status === 'new') unread += 1;
    const dayKey = new Date(ts).toISOString().slice(0, 10);
    if (trendMap.has(dayKey)) {
      trendMap.set(dayKey, (trendMap.get(dayKey) || 0) + 1);
    }
  }

  const trend = Array.from(trendMap.entries()).map(([date, count]) => ({ date, count }));
  const schemaTypesCount = Array.from(
    new Set(audit.pages.flatMap((p) => p.schemaTypes))
  ).length;

  return NextResponse.json({
    leads: {
      today,
      week,
      month,
      total: leads.length,
      unread,
      bySource,
      trend,
      recent: leads.slice(0, 5),
      sheetConnected: Boolean(process.env.GOOGLE_SHEET_WEBHOOK_URL),
    },
    seo: {
      totalPages: AUTOBLOG_PAGES.length,
      averageScore: audit.averageScore,
      errors: audit.totalErrors,
      warnings: audit.totalWarnings,
      schemaTypesCount,
    },
    integrations: {
      googleSheet: Boolean(process.env.GOOGLE_SHEET_WEBHOOK_URL),
      mailxApi: Boolean(
        process.env.MAILFLARE_URL &&
          process.env.MAILFLARE_API_KEY &&
          process.env.MAILFLARE_MAILBOX_ID
      ),
      calendarBooking: Boolean(process.env.CALENDAR_BOOKING_URL),
    },
  });
}
