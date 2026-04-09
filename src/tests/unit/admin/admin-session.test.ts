import { describe, expect, it } from 'vitest';

import {
  createAdminSessionToken,
  verifyAdminCredentials,
  verifyAdminSessionToken,
} from '../../../lib/admin/session';

const credentials = {
  email: 'admin@example.com',
  password: 'correct-horse-battery-staple',
  sessionSecret: 'test-secret-with-enough-entropy',
};

describe('admin session', () => {
  it('verifies configured admin credentials exactly', () => {
    expect(
      verifyAdminCredentials(
        { email: 'admin@example.com', password: 'correct-horse-battery-staple' },
        credentials,
      ),
    ).toBe(true);

    expect(
      verifyAdminCredentials(
        { email: 'admin@example.com', password: 'wrong-password' },
        credentials,
      ),
    ).toBe(false);
  });

  it('signs session tokens and rejects tampered or expired tokens', () => {
    const now = new Date('2026-04-08T08:00:00.000Z');
    const token = createAdminSessionToken({
      email: credentials.email,
      sessionSecret: credentials.sessionSecret,
      now,
      maxAgeSeconds: 60,
    });

    expect(
      verifyAdminSessionToken(token, {
        email: credentials.email,
        sessionSecret: credentials.sessionSecret,
        now: new Date('2026-04-08T08:00:30.000Z'),
      }),
    ).toEqual({ email: credentials.email });

    expect(
      verifyAdminSessionToken(`${token}tampered`, {
        email: credentials.email,
        sessionSecret: credentials.sessionSecret,
        now: new Date('2026-04-08T08:00:30.000Z'),
      }),
    ).toBeNull();

    expect(
      verifyAdminSessionToken(token, {
        email: credentials.email,
        sessionSecret: credentials.sessionSecret,
        now: new Date('2026-04-08T08:02:00.000Z'),
      }),
    ).toBeNull();
  });
});
