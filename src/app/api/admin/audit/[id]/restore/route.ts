import { NextRequest, NextResponse } from 'next/server';
import { getAdminSessionFromRequest } from '../../../../../../lib/admin-auth';
import { restoreAuditEntry } from '../../../../../../lib/admin-store';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const result = restoreAuditEntry(id, session.email);
  if (!result.ok) {
    return NextResponse.json({ error: result.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, message: result.message });
}
