import { NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'crypto';

export const dynamic = 'force-dynamic';

function verifyDodoSignature(rawBody: string, signatureHeader: string, secret: string): boolean {
  if (!signatureHeader || !secret) return false;
  const expected = createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex');
  const provided = signatureHeader.replace(/^v1,/, '').trim();
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(provided, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  const rawBody = await req.text();
  const secret = process.env.DODO_PAYMENTS_WEBHOOK_SECRET || '';
  const signature = req.headers.get('webhook-signature') || '';

  if (secret && !secret.startsWith('whsec_placeholder')) {
    if (!verifyDodoSignature(rawBody, signature, secret)) {
      return NextResponse.json({ ok: false, error: 'Invalid webhook signature' }, { status: 401 });
    }
  }

  try {
    const payload = JSON.parse(rawBody) as { type?: unknown };
    if (!payload || typeof payload.type !== 'string') {
      return NextResponse.json({ ok: false, error: 'Invalid webhook payload' }, { status: 400 });
    }
    return NextResponse.json({
      ok: true,
      received: true,
      type: payload.type,
    });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON payload' }, { status: 400 });
  }
}
