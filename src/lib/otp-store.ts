interface OtpEntry {
  code: string;
  createdAt: number;
  attempts: number;
}

const otpStore = new Map<string, OtpEntry>();
const OTP_EXPIRY_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function cleanupExpiredOtps() {
  const now = Date.now();
  for (const [email, entry] of otpStore.entries()) {
    if (now - entry.createdAt > OTP_EXPIRY_MS) {
      otpStore.delete(email);
    }
  }
}

export function createOtp(email: string): string {
  cleanupExpiredOtps();
  const key = email.trim().toLowerCase();
  const code = generateOtp();
  otpStore.set(key, {
    code,
    createdAt: Date.now(),
    attempts: 0,
  });
  return code;
}

export function verifyOtp(email: string, code: string): { ok: boolean; error?: string } {
  cleanupExpiredOtps();
  const key = email.trim().toLowerCase();
  const entry = otpStore.get(key);

  if (!entry) {
    return { ok: false, error: 'OTP expired or not requested.' };
  }

  if (entry.attempts >= MAX_ATTEMPTS) {
    otpStore.delete(key);
    return { ok: false, error: 'Maximum attempts reached. Please request a new OTP.' };
  }

  entry.attempts += 1;

  if (entry.code !== code.trim()) {
    return { ok: false, error: 'Invalid OTP code.' };
  }

  otpStore.delete(key);
  return { ok: true };
}
