import { NextRequest, NextResponse } from 'next/server';
import { getServerI18n } from '@/lib/i18n/store';
import { LOCALE_COOKIE_NAME } from '@/lib/i18n/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const requested =
    req.nextUrl.searchParams.get('locale') ??
    req.cookies.get(LOCALE_COOKIE_NAME)?.value ??
    null;

  const payload = await getServerI18n(requested);
  return NextResponse.json(payload, {
    status: 200,
    headers: { 'Cache-Control': 'no-store' },
  });
}