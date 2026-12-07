import { NextResponse } from 'next/server';
import { verifyOtp } from '@/lib/otp-store';
import { updateClientPassword } from '@/lib/client-auth';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  let body: { email?: string; otp?: string; newPassword?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  const email = (body.email || '').trim().toLowerCase();
  const otp = (body.otp || '').trim();
  const newPassword = body.newPassword || '';

  if (!email || !otp || newPassword.length < 6) {
    return NextResponse.json(
      { ok: false, error: 'Email, 6-digit OTP, and new password (min 6 chars) are required.' },
      { status: 400 }
    );
  }

  const check = verifyOtp(email, otp);
  if (!check.ok) {
    return NextResponse.json({ ok: false, error: check.error || 'Invalid OTP.' }, { status: 400 });
  }

  const updated = updateClientPassword(email, newPassword);
  if (!updated) {
    return NextResponse.json({ ok: false, error: 'Account not found.' }, { status: 404 });
  }

  return NextResponse.json({ ok: true, message: 'Password updated! You can now Sign In.' });
}
