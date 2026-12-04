import { NextRequest, NextResponse } from 'next/server';
import { getAdminSessionFromRequest } from '../../../../../lib/admin-auth';
import { LeadStatus, updateLeadEntry } from '../../../../../lib/admin-store';

const VALID_STATUSES = new Set<LeadStatus>(['new', 'contacted', 'qualified', 'closed', 'spam']);

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json().catch(() => ({}));
  const patch: { status?: LeadStatus; notes?: string } = {};

  if (typeof body.status === 'string' && VALID_STATUSES.has(body.status as LeadStatus)) {
    patch.status = body.status as LeadStatus;
  }
  if (typeof body.notes === 'string') {
    patch.notes = body.notes;
  }

  const updated = updateLeadEntry(id, patch, session.email);
  if (!updated) {
    return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
  }

  return NextResponse.json({ ok: true, lead: updated });
}
