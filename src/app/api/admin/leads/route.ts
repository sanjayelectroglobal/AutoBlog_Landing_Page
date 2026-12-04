import { NextRequest, NextResponse } from 'next/server';
import { getAdminSessionFromRequest } from '../../../../lib/admin-auth';
import { readLeadsLog } from '../../../../lib/admin-store';

export async function GET(req: NextRequest) {
  const session = await getAdminSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const q = (req.nextUrl.searchParams.get('q') || '').trim().toLowerCase();
  const status = (req.nextUrl.searchParams.get('status') || '').trim();
  const source = (req.nextUrl.searchParams.get('source') || '').trim();

  let leads = readLeadsLog();
  if (q) {
    leads = leads.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.mobile.toLowerCase().includes(q) ||
        l.website.toLowerCase().includes(q) ||
        l.message.toLowerCase().includes(q)
    );
  }
  if (status) {
    leads = leads.filter((l) => l.status === status);
  }
  if (source) {
    leads = leads.filter((l) => l.source === source);
  }

  return NextResponse.json({
    leads,
    meta: { total: leads.length },
    sheetConnected: Boolean(process.env.GOOGLE_SHEET_WEBHOOK_URL),
    sheetUrl:
      'https://docs.google.com/spreadsheets/d/1whAWG4cE6ThP8wo3SY2ty_LTfT-AbdvMzDpyYzA6GM8/edit?gid=0#gid=0',
    calendarUrl:
      process.env.CALENDAR_BOOKING_URL ||
      'https://calendar.app.google/TFNjVK79KmTMEgsW6',
  });
}
