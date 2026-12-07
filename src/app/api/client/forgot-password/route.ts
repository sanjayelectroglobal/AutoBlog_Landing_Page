import { NextResponse } from 'next/server';
import { rateLimit, clientIp } from '@/lib/rate-limit';
import { findClientByEmail } from '@/lib/client-auth';
import { createOtp } from '@/lib/otp-store';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const rl = rateLimit('forgot-pw:' + clientIp(req), 5, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: 'Too many OTP requests. Please try again later.' },
      { status: 429 }
    );
  }

  let body: { email?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  const email = (body.email || '').trim().toLowerCase();
  if (!email) {
    return NextResponse.json({ ok: false, error: 'Email is required.' }, { status: 400 });
  }

  const client = findClientByEmail(email);
  if (!client) {
    return NextResponse.json(
      { ok: false, error: 'No account found with this email.' },
      { status: 404 }
    );
  }

  const otp = createOtp(email);
  const mailflareUrl = process.env.MAILFLARE_URL || '';

  if (mailflareUrl) {
    try {
      await fetch(`${mailflareUrl.replace(/\/$/, '')}/api/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: email,
          subject: 'AutoBlog Password Reset OTP',
          text: `Your AutoBlog password reset OTP is: ${otp}. It is valid for 10 minutes.`,
        }),
      });
    } catch {
      // Non-fatal fallback
    }
  }

  return NextResponse.json({
    ok: true,
    message: 'OTP sent to your registered email.',
  });
}
