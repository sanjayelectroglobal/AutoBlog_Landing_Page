import { NextResponse } from 'next/server';
import { rateLimit, clientIp } from '@/lib/rate-limit';
import { recordLeadSubmission } from '@/lib/admin-store';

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

async function signPayload(payloadB64: string): Promise<string> {
  const keyData = new TextEncoder().encode(getSecret());
  const key = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payloadB64));
  return Buffer.from(sig).toString('base64url');
}

export async function POST(req: Request) {
  const rl = rateLimit('client-login:' + clientIp(req), 5, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: 'Too many login attempts. Please try again later.' },
      { status: 429 }
    );
  }

  let body: {
    name?: string;
    email?: string;
    mobile?: string;
    website?: string;
    cms?: string;
    plan?: string;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  const name = (body.name || '').trim();
  const email = (body.email || '').trim();
  const mobile = (body.mobile || '').trim();
  const website = (body.website || '').trim();
  const cms = (body.cms || 'WordPress').trim();
  const plan = (body.plan || 'Growth').trim();

  if (!name || !email || !mobile) {
    return NextResponse.json(
      { ok: false, error: 'Name, email, and mobile number are required.' },
      { status: 400 }
    );
  }

  const timestamp = new Date().toISOString();
  const message = `Client Login | CMS: ${cms} | Plan: ${plan}`;

  let sheetSaved = false;
  let dispatchMethod = 'local-only';

  const sheetWebhook = process.env.GOOGLE_SHEET_WEBHOOK_URL;
  if (sheetWebhook) {
    try {
      const sheetRes = await fetch(sheetWebhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          mobile,
          website,
          message,
          source: 'client-login',
          timestamp,
        }),
      });
      if (sheetRes.ok) {
        sheetSaved = true;
        dispatchMethod = 'google-sheet-webhook';
      }
    } catch {
      // Non-fatal: still record in admin-store
    }
  }

  try {
    await recordLeadSubmission({
      name,
      email,
      mobile,
      website,
      message,
      source: 'client-login',
      timestamp,
      sheetSaved,
      emailSent: false,
      dispatchMethod,
    });
  } catch {
    // Non-fatal
  }

  const client = { name, email, mobile, website, cms, plan, loggedInAt: timestamp };
  const payloadB64 = Buffer.from(JSON.stringify(client), 'utf8').toString('base64url');
  const sig = await signPayload(payloadB64);
  const token = `${payloadB64}.${sig}`;

  const res = NextResponse.json({ ok: true, client });
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
    secure: process.env.NODE_ENV === 'production',
  });
  return res;
}
