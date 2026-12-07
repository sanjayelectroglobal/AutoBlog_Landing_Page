import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { consumeBlogQuota, getClientUsage, PLAN_CONFIG } from '@/lib/plan-limits';

export const dynamic = 'force-dynamic';

const COOKIE_NAME = 'autoblog_client_session';

function getSecret(): string {
  return (
    process.env.CLIENT_SESSION_SECRET ||
    process.env.ADMIN_SESSION_SECRET ||
    process.env.ADMIN_PASSCODE ||
    'autoblog-client-dev-secret-change-me'
  );
}

async function verifyToken(token: string) {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;

  const keyData = new TextEncoder().encode(getSecret());
  const key = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify']
  );

  const sigBuf = Buffer.from(sigB64, 'base64url');
  const valid = await crypto.subtle.verify(
    'HMAC',
    key,
    sigBuf,
    new TextEncoder().encode(payloadB64)
  );
  if (!valid) return null;

  try {
    return JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.json(
      { ok: false, error: 'Please login first to create blogs.' },
      { status: 401 }
    );
  }

  const client = await verifyToken(token);
  if (!client?.email) {
    return NextResponse.json({ ok: false, error: 'Invalid session.' }, { status: 401 });
  }

  const rawPlan = String(client.plan || 'starter').toLowerCase();
  const plan = (rawPlan in PLAN_CONFIG ? rawPlan : 'starter') as keyof typeof PLAN_CONFIG;
  const limit = PLAN_CONFIG[plan].maxBlogs;

  const allowed = consumeBlogQuota(client.email, plan);
  const used = getClientUsage(client.email, plan);

  if (!allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: `Monthly limit reached (${used}/${limit} blogs for ${plan.toUpperCase()} plan). Upgrade to create more.`,
        used,
        limit,
        plan,
      },
      { status: 403 }
    );
  }

  return NextResponse.json({ ok: true, used, limit, plan });
}
