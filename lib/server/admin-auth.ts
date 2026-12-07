import crypto from 'node:crypto';
import { cookies } from 'next/headers';

export const ADMIN_SESSION_COOKIE = 'framecut_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

export function isAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length >= 4);
}

function getSecret(): string {
  const password = process.env.ADMIN_PASSWORD?.trim();
  if (!password) {
    throw new Error('ADMIN_PASSWORD is not configured.');
  }
  return password;
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

export function verifyAdminPassword(candidate: string): boolean {
  if (!isAdminConfigured() || !candidate) return false;
  const expected = sha256Buffer(getSecret());
  const actual = sha256Buffer(candidate.trim());
  return crypto.timingSafeEqual(expected, actual);
}

function signExpiry(expiresAt: number): string {
  return crypto
    .createHmac('sha256', getSecret())
    .update(`framecut-admin:${expiresAt}`)
    .digest('hex');
}

export function createAdminSessionToken(): {
  token: string;
  maxAge: number;
} {
  const expiresAt = Date.now() + SESSION_TTL_SECONDS * 1000;
  const sig = signExpiry(expiresAt);
  return {
    token: `${expiresAt}.${sig}`,
    maxAge: SESSION_TTL_SECONDS,
  };
}

export function verifyAdminSessionToken(token: string | undefined | null): boolean {
  if (!token || !isAdminConfigured()) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const expiresAt = Number(parts[0]);
  const providedSig = parts[1];
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) return false;
  if (!/^[a-f0-9]{64}$/i.test(providedSig)) return false;

  const expectedSig = signExpiry(expiresAt);
  return crypto.timingSafeEqual(
    Buffer.from(expectedSig, 'hex'),
    Buffer.from(providedSig, 'hex')
  );
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return verifyAdminSessionToken(token);
}