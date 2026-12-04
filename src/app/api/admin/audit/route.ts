import { NextRequest, NextResponse } from 'next/server';
import { getAdminSessionFromRequest } from '../../../../lib/admin-auth';
import { readAuditLog } from '../../../../lib/admin-store';

export async function GET(req: NextRequest) {
  const session = await getAdminSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const entityType = (req.nextUrl.searchParams.get('entity_type') || '').trim();
  const actor = (req.nextUrl.searchParams.get('actor') || '').trim().toLowerCase();

  let entries = readAuditLog();
  if (entityType) {
    entries = entries.filter((e) => e.entity_type === entityType);
  }
  if (actor) {
    entries = entries.filter((e) => e.actor_email.toLowerCase().includes(actor));
  }

  return NextResponse.json({
    entries,
    meta: { total: entries.length },
  });
}
