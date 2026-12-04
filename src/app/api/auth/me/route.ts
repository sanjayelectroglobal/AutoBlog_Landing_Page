import { NextRequest, NextResponse } from 'next/server';
import { getAdminSessionFromRequest } from '../../../../lib/admin-auth';
import { readNotifications } from '../../../../lib/admin-store';

export async function GET(req: NextRequest) {
  const session = await getAdminSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const includeNotifications = req.nextUrl.searchParams.get('include') === 'notifications';
  const notifications = includeNotifications ? readNotifications() : undefined;
  const unread = notifications ? notifications.filter((n) => !n.read_at).length : undefined;

  return NextResponse.json({
    authenticated: true,
    email: session.email,
    role: session.role,
    ...(includeNotifications ? { notifications, unread } : {}),
  });
}
