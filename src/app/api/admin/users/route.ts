import { NextRequest, NextResponse } from 'next/server';
import {
  getAdminCredentials,
  getAdminSessionFromRequest,
  hashPassword,
} from '../../../../lib/admin-auth';
import {
  AdminRole,
  readAdminUsers,
  recordAuditEvent,
  saveAdminUsersList,
} from '../../../../lib/admin-store';

const VALID_ROLES = new Set<AdminRole>(['owner', 'admin', 'marketer']);

export async function GET(req: NextRequest) {
  const session = await getAdminSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const primary = getAdminCredentials();
  const customUsers = readAdminUsers().map((u) => ({
    id: u.id,
    email: u.email,
    role: u.role,
    status: u.status,
    isPrimary: false,
    created_at: u.created_at,
  }));

  const accounts = [
    {
      id: 'primary_env_admin',
      email: primary.email,
      role: 'owner' as AdminRole,
      status: 'approved' as const,
      isPrimary: true,
      created_at: '2025-12-15T00:00:00.000Z',
    },
    ...customUsers,
  ];

  return NextResponse.json({
    accounts,
    total: accounts.length,
    currentEmail: session.email,
  });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const email = String(body?.email || '').trim().toLowerCase();
    const password = String(body?.password || '');
    const role = (body?.role || 'admin') as AdminRole;

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid email address is required.' }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });
    }
    if (!VALID_ROLES.has(role)) {
      return NextResponse.json({ error: 'Invalid role.' }, { status: 400 });
    }

    const primary = getAdminCredentials();
    const users = readAdminUsers();
    if (email === primary.email || users.some((u) => u.email === email)) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const newUser = {
      id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      email,
      role,
      status: 'approved' as const,
      passwordHash,
      created_at: new Date().toISOString(),
    };

    saveAdminUsersList([...users, newUser]);

    recordAuditEvent({
      actor_email: session.email,
      action: 'create',
      entity_type: 'auth',
      entity_key: email,
      changed_fields: ['email', 'role', 'status'],
      before: null,
      after: { email, role, status: 'approved' },
    });

    return NextResponse.json({
      ok: true,
      user: {
        id: newUser.id,
        email: newUser.email,
        role: newUser.role,
        status: newUser.status,
        isPrimary: false,
        created_at: newUser.created_at,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Failed to create user.' }, { status: 500 });
  }
}
