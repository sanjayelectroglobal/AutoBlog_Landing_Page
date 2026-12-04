import { NextRequest, NextResponse } from 'next/server';
import { getAdminSessionFromRequest, hashPassword } from '../../../../../lib/admin-auth';
import {
  AdminRole,
  readAdminUsers,
  recordAuditEvent,
  saveAdminUsersList,
} from '../../../../../lib/admin-store';

const VALID_ROLES = new Set<AdminRole>(['owner', 'admin', 'marketer']);

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  if (id === 'primary_env_admin') {
    return NextResponse.json(
      { error: 'Primary environment admin must be updated in .env.local / Vercel.' },
      { status: 400 }
    );
  }

  const users = readAdminUsers();
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: 'User not found.' }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const prev = users[idx];
  const next = { ...prev };
  const changedFields: string[] = [];

  if (typeof body.role === 'string' && VALID_ROLES.has(body.role as AdminRole)) {
    next.role = body.role as AdminRole;
    changedFields.push('role');
  }
  if (typeof body.status === 'string' && (body.status === 'approved' || body.status === 'pending')) {
    next.status = body.status;
    changedFields.push('status');
  }
  if (typeof body.password === 'string' && body.password.length >= 6) {
    next.passwordHash = await hashPassword(body.password);
    changedFields.push('password');
  }

  const updated = [...users];
  updated[idx] = next;
  saveAdminUsersList(updated);

  if (changedFields.length > 0) {
    recordAuditEvent({
      actor_email: session.email,
      action: 'update',
      entity_type: 'auth',
      entity_key: prev.email,
      changed_fields: changedFields,
      before: { role: prev.role, status: prev.status },
      after: { role: next.role, status: next.status },
    });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  if (id === 'primary_env_admin') {
    return NextResponse.json(
      { error: 'Cannot delete the primary environment admin.' },
      { status: 400 }
    );
  }

  const users = readAdminUsers();
  const target = users.find((u) => u.id === id);
  if (!target) {
    return NextResponse.json({ error: 'User not found.' }, { status: 404 });
  }
  if (target.email === session.email) {
    return NextResponse.json({ error: 'You cannot delete your own active account.' }, { status: 400 });
  }

  saveAdminUsersList(users.filter((u) => u.id !== id));

  recordAuditEvent({
    actor_email: session.email,
    action: 'delete',
    entity_type: 'auth',
    entity_key: target.email,
    changed_fields: ['deleted'],
    before: { email: target.email, role: target.role },
    after: null,
  });

  return NextResponse.json({ ok: true });
}
