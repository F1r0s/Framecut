import { NextRequest, NextResponse } from 'next/server';
import { DEFAULT_DICTIONARIES } from '@/lib/i18n/dictionaries';
import { getI18nConfig, saveI18nConfig } from '@/lib/i18n/store';
import { isAdminAuthenticated } from '@/lib/server/admin-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const { config, storageMode } = await getI18nConfig();
  return NextResponse.json(
    {
      config,
      storageMode,
      defaults: DEFAULT_DICTIONARIES,
    },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function PUT(req: NextRequest) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const saved = await saveI18nConfig(rawBody);
  return NextResponse.json(
    {
      config: saved.config,
      storageMode: saved.storageMode,
    },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}