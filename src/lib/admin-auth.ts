import { NextRequest } from 'next/server';

export const ADMIN_COOKIE_NAME = 'autoblog_admin_session';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export interface AdminSessionPayload {
  email: string;
  role: 'owner' | 'admin' | 'marketer';
  exp: number;
}

function getSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    'autoblog-dev-session-secret-change-in-production'
  );
}

export function getAdminCredentials(): { email: string; password: string } {
  return {
    email: (process.env.ADMIN_EMAIL || 'admin@autoblog.in').trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || 'Admin@123',
  };
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function hmacSign(data: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return toBase64Url(new Uint8Array(sig));
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

const PBKDF2_ITERATIONS = 100_000;

/**
 * Per-user random 16-byte salt + PBKDF2-SHA256 (100,000 iterations).
 * Stored format: pbkdf2$100000$<saltBase64Url>$<hashBase64Url>
 */
export async function hashPassword(password: string): Promise<string> {
  const saltBytes = crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return `pbkdf2$${PBKDF2_ITERATIONS}$${toBase64Url(saltBytes)}$${toBase64Url(
    new Uint8Array(bits)
  )}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  if (!storedHash) return false;

  if (storedHash.startsWith('pbkdf2$')) {
    const parts = storedHash.split('$');
    if (parts.length !== 4) return false;
    const iterations = Number(parts[1]);
    const saltB64 = parts[2];
    const expectedB64 = parts[3];
    if (!iterations || !saltB64 || !expectedB64) return false;

    try {
      const saltBytes = fromBase64Url(saltB64);
      const keyMaterial = await crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(password),
        'PBKDF2',
        false,
        ['deriveBits']
      );
      const bits = await crypto.subtle.deriveBits(
        {
          name: 'PBKDF2',
          salt: saltBytes.buffer as ArrayBuffer,
          iterations,
          hash: 'SHA-256',
        },
        keyMaterial,
        256
      );
      const actualB64 = toBase64Url(new Uint8Array(bits));
      return constantTimeEqual(actualB64, expectedB64);
    } catch {
      return false;
    }
  }

  // Legacy fallback for any pre-existing unsalted/static-salted SHA-256 hash
  const enc = new TextEncoder().encode(`${getSecret()}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', enc);
  return constantTimeEqual(toBase64Url(new Uint8Array(digest)), storedHash);
}

export async function createAdminSessionToken(
  email: string,
  role: 'owner' | 'admin' | 'marketer' = 'admin'
): Promise<string> {
  const payload: AdminSessionPayload = {
    email: email.trim().toLowerCase(),
    role,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const sig = await hmacSign(encoded, getSecret());
  return `${encoded}.${sig}`;
}

export async function verifyAdminSessionToken(
  token?: string | null
): Promise<AdminSessionPayload | null> {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  try {
    const expectedSig = await hmacSign(encoded, getSecret());
    if (!constantTimeEqual(sig, expectedSig)) return null;

    const json = new TextDecoder().decode(fromBase64Url(encoded));
    const payload = JSON.parse(json) as AdminSessionPayload;
    if (!payload.email || !payload.exp || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function getAdminSessionFromRequest(
  req: NextRequest
): Promise<AdminSessionPayload | null> {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export function verifyCredentials(email: string, password: string): boolean {
  const expected = getAdminCredentials();
  const cleanEmail = email.trim().toLowerCase();
  return (
    constantTimeEqual(cleanEmail, expected.email) &&
    constantTimeEqual(password, expected.password)
  );
}
