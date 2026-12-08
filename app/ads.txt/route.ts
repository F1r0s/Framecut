import { NextResponse } from 'next/server';
import { getAdsenseAccountId } from '@/lib/site';

export const runtime = 'nodejs';

export function GET() {
  const accountId = getAdsenseAccountId();
  const publisherId = accountId ? accountId.replace(/^ca-/i, '') : '';

  const body = /^pub-\d{10,20}$/.test(publisherId)
    ? `google.com, ${publisherId}, DIRECT, f08c47fec0942fa0\n`
    : '# Configure NEXT_PUBLIC_ADSENSE_CLIENT_ID to publish your Google AdSense ads.txt record.\n';

  return new NextResponse(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
