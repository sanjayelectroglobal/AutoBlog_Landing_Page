import { NextResponse } from 'next/server';
import { rateLimit, clientIp } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

const PRODUCT_ENV_MAP: Record<string, string | undefined> = {
  starter: process.env.DODO_PRODUCT_STARTER,
  growth: process.env.DODO_PRODUCT_GROWTH,
  scale: process.env.DODO_PRODUCT_SCALE,
};

export async function POST(req: Request) {
  const rl = rateLimit('dodo-checkout:' + clientIp(req), 10, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: 'Too many checkout attempts. Please try again later.' },
      { status: 429 }
    );
  }

  let body: { planId?: string; email?: string; name?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  const planId = typeof body.planId === 'string' ? body.planId.trim().toLowerCase() : '';
  if (!planId || !(planId in PRODUCT_ENV_MAP)) {
    return NextResponse.json({ ok: false, error: 'Invalid or missing planId.' }, { status: 400 });
  }

  const email = typeof body.email === 'string' ? body.email.trim().slice(0, 160) : '';
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ ok: false, error: 'Invalid email address.' }, { status: 400 });
  }

  const apiKey = process.env.DODO_PAYMENTS_API_KEY || '';
  const productId = PRODUCT_ENV_MAP[planId] || '';

  if (!apiKey || apiKey.startsWith('your_') || !productId || productId.startsWith('pdt_placeholder')) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        error: 'Dodo Payments is not configured yet.',
      },
      { status: 400 }
    );
  }

  const env = process.env.DODO_PAYMENTS_ENVIRONMENT === 'live_mode' ? 'live' : 'test';
  const baseUrl = env === 'live' ? 'https://live.dodopayments.com' : 'https://test.dodopayments.com';
  const origin = req.headers.get('origin') || 'http://localhost:3000';

  try {
    const res = await fetch(`${baseUrl}/checkouts`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        product_cart: [{ product_id: productId, quantity: 1 }],
        customer: {
          email: email || undefined,
          name: name || undefined,
        },
        return_url: new URL(`/dashboard?payment=success&plan=${encodeURIComponent(planId)}`, origin).toString(),
      }),
    });

    const data = await res.json();
    if (!res.ok || !data?.checkout_url) {
      return NextResponse.json(
        { ok: false, error: 'Failed to create Dodo checkout session.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true, checkout_url: data.checkout_url });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Unable to reach Dodo Payments API.' },
      { status: 502 }
    );
  }
}
