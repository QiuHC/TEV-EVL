import { createHmac, timingSafeEqual } from 'node:crypto';

export const adminSessionCookieName = 'interview_eval_admin_session';
export const adminSessionMaxAgeSeconds = 60 * 60 * 12;

type AdminCredentialInput = {
  email: string;
  password: string;
};

type AdminCredentialConfig = {
  email: string | undefined;
  password: string | undefined;
  sessionSecret: string | undefined;
};

type CreateAdminSessionTokenInput = {
  email: string;
  sessionSecret: string;
  now?: Date;
  maxAgeSeconds?: number;
};

type VerifyAdminSessionTokenInput = {
  email: string | undefined;
  sessionSecret: string | undefined;
  now?: Date;
};

type AdminSessionPayload = {
  email: string;
  expiresAt: string;
};

function base64UrlEncode(value: string) {
  return Buffer.from(value, 'utf8').toString('base64url');
}

function base64UrlDecode(value: string) {
  return Buffer.from(value, 'base64url').toString('utf8');
}

function signPayload(encodedPayload: string, sessionSecret: string) {
  return createHmac('sha256', sessionSecret)
    .update(encodedPayload)
    .digest('base64url');
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

export function getAdminCredentialConfig(
  env: NodeJS.ProcessEnv = process.env,
): AdminCredentialConfig {
  return {
    email: env.ADMIN_EMAIL,
    password: env.ADMIN_PASSWORD,
    sessionSecret: env.SESSION_SECRET,
  };
}

export function verifyAdminCredentials(
  input: AdminCredentialInput,
  config: AdminCredentialConfig,
) {
  if (!config.email || !config.password || !config.sessionSecret) {
    return false;
  }

  return input.email.trim() === config.email && input.password === config.password;
}

export function createAdminSessionToken({
  email,
  sessionSecret,
  now = new Date(),
  maxAgeSeconds = adminSessionMaxAgeSeconds,
}: CreateAdminSessionTokenInput) {
  const payload: AdminSessionPayload = {
    email,
    expiresAt: new Date(now.getTime() + maxAgeSeconds * 1000).toISOString(),
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = signPayload(encodedPayload, sessionSecret);

  return `${encodedPayload}.${signature}`;
}

export function verifyAdminSessionToken(
  token: string | undefined | null,
  { email, sessionSecret, now = new Date() }: VerifyAdminSessionTokenInput,
) {
  if (!token || !email || !sessionSecret) {
    return null;
  }

  const [encodedPayload, signature, extra] = token.split('.');
  if (!encodedPayload || !signature || extra) {
    return null;
  }

  const expectedSignature = signPayload(encodedPayload, sessionSecret);
  if (!safeEqual(signature, expectedSignature)) {
    return null;
  }

  let payload: AdminSessionPayload;
  try {
    payload = JSON.parse(base64UrlDecode(encodedPayload)) as AdminSessionPayload;
  } catch {
    return null;
  }

  if (payload.email !== email) {
    return null;
  }

  const expiresAt = new Date(payload.expiresAt);
  if (Number.isNaN(expiresAt.getTime()) || expiresAt.getTime() <= now.getTime()) {
    return null;
  }

  return { email: payload.email };
}
