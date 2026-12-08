const DEFAULT_CONTACT_EMAIL = 'contact@framecut.app';
const DEFAULT_ADSENSE_CLIENT_ID = 'ca-pub-9090719814873372';

export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || DEFAULT_CONTACT_EMAIL;

export function getAdsenseAccountId(): string | null {
  const raw =
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim() ||
    DEFAULT_ADSENSE_CLIENT_ID;
  if (!raw) return null;
  const publisherId = raw.replace(/^ca-/i, '');
  return /^pub-\d{10,20}$/.test(publisherId) ? `ca-${publisherId}` : null;
}
