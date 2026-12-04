import { NextRequest, NextResponse } from 'next/server';
import { getAdminSessionFromRequest } from '../../../../lib/admin-auth';
import { readSiteSettings, saveSiteSettings } from '../../../../lib/admin-store';

export async function GET(req: NextRequest) {
  const session = await getAdminSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const site = readSiteSettings();

  return NextResponse.json({
    site,
    integrations: {
      googleSheetConnected: Boolean(process.env.GOOGLE_SHEET_WEBHOOK_URL),
      mailxConfigured: Boolean(
        process.env.MAILFLARE_URL &&
          process.env.MAILFLARE_API_KEY &&
          process.env.MAILFLARE_MAILBOX_ID
      ),
      mailxHost: process.env.MAILFLARE_URL || 'https://mailx.rapidchip.in',
      emailFrom: process.env.EMAIL_FROM || 'AutoBlog <sales@notify.mommantum.com>',
      calendarBookingUrl:
        process.env.CALENDAR_BOOKING_URL ||
        'https://calendar.app.google/TFNjVK79KmTMEgsW6',
    },
  });
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const org = body?.organization || {};
    const result = saveSiteSettings(
      {
        ...(typeof body?.baseUrl === 'string' && body.baseUrl.trim()
          ? { baseUrl: body.baseUrl.trim().replace(/\/+$/, '') }
          : {}),
        organization: {
          ...(typeof org.name === 'string' ? { name: org.name.trim() } : {}),
          ...(typeof org.legalName === 'string' ? { legalName: org.legalName.trim() } : {}),
          ...(typeof org.description === 'string' ? { description: org.description.trim() } : {}),
          ...(typeof org.slogan === 'string' ? { slogan: org.slogan.trim() } : {}),
          ...(typeof org.email === 'string' ? { email: org.email.trim() } : {}),
          ...(typeof org.telephone === 'string' ? { telephone: org.telephone.trim() } : {}),
          ...(typeof org.taxID === 'string' ? { taxID: org.taxID.trim() } : {}),
          ...(typeof org.foundingDate === 'string' ? { foundingDate: org.foundingDate.trim() } : {}),
          ...(org.founder ? { founder: org.founder } : {}),
          ...(org.address ? { address: org.address } : {}),
        },
      },
      session.email
    );

    return NextResponse.json({
      ok: true,
      persistedToDisk: result.persistedToDisk,
      site: result.settings,
      message: result.persistedToDisk
        ? 'Organization schema settings saved.'
        : 'Updated in active memory.',
    });
  } catch {
    return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 });
  }
}
