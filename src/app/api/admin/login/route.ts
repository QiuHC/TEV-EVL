import { NextResponse } from 'next/server';
import { z } from 'zod';

import {
  getAdminCredentialConfig,
  verifyAdminCredentials,
} from '@/lib/admin/session';
import { setAdminSessionCookie } from '@/lib/admin/server-session';

const adminLoginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(256),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid login payload' }, { status: 400 });
  }

  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid login payload', issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const config = getAdminCredentialConfig();
  if (!config.email || !config.password || !config.sessionSecret) {
    return NextResponse.json(
      { error: 'Admin credentials are not configured' },
      { status: 503 },
    );
  }

  if (!verifyAdminCredentials(parsed.data, config)) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  await setAdminSessionCookie(config.email);

  return NextResponse.json({ ok: true }, { status: 200 });
}
