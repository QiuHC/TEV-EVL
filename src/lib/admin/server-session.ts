import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import {
  adminSessionCookieName,
  adminSessionMaxAgeSeconds,
  createAdminSessionToken,
  getAdminCredentialConfig,
  verifyAdminSessionToken,
} from '@/lib/admin/session';

export async function getAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(adminSessionCookieName)?.value;
  const config = getAdminCredentialConfig();

  return verifyAdminSessionToken(token, config);
}

export async function requireAdminSession() {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  return session;
}

export async function setAdminSessionCookie(email: string) {
  const config = getAdminCredentialConfig();
  if (!config.sessionSecret) {
    throw new Error('SESSION_SECRET is not configured');
  }

  const token = createAdminSessionToken({
    email,
    sessionSecret: config.sessionSecret,
  });
  const cookieStore = await cookies();

  cookieStore.set(adminSessionCookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: adminSessionMaxAgeSeconds,
  });
}

export async function clearAdminSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(adminSessionCookieName);
}
