import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  AdminSessionPayload,
  createAdminSessionToken,
  verifyCredentials,
  verifyPassword,
} from '../../../../lib/admin-auth';
import { readAdminUsers } from '../../../../lib/admin-store';
import { verifyAdminOrigin } from '../../../../lib/origin-check';
import { clientIp, rateLimit, resetRateLimit } from '../../../../lib/rate-limit';

export async function POST(req: NextRequest) {
  if (!verifyAdminOrigin(req)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const ip = clientIp(req);
  const limiterKey = `login:${ip}`;
  const limit = rateLimit(limiterKey, 5, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many sign-in attempts. Please try again later.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const body = await req.json();
    const email = String(body?.email || '');
    const password = String(body?.password || '');

    if (!email.trim() || !password) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    let matchedRole: AdminSessionPayload['role'] | null = null;
    const cleanEmail = email.trim().toLowerCase();

    if (verifyCredentials(cleanEmail, password)) {
      matchedRole = 'owner';
    } else {
      const users = readAdminUsers();
      const found = users.find((u) => u.email === cleanEmail && u.status === 'approved');
      if (found && (await verifyPassword(password, found.passwordHash))) {
        matchedRole = found.role;
      }
    }

    if (!matchedRole) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    resetRateLimit(limiterKey);
    const token = await createAdminSessionToken(cleanEmail, matchedRole);

    const res = NextResponse.json({
      ok: true,
      email: cleanEmail,
      role: matchedRole,
    });

    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24,
    });

    return res;
  } catch {
    return NextResponse.json(
      { error: 'Unable to process login request.' },
      { status: 500 }
    );
  }
}
