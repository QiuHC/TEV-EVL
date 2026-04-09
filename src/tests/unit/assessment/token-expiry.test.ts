import { describe, expect, it } from 'vitest';

import {
  buildAssessmentExpiryDate,
  getAssessmentTokenTtlDays,
  isAssessmentExpired,
} from '../../../lib/assessment/token-expiry';

describe('assessment token expiry', () => {
  it('uses a seven-day default TTL and allows env override', () => {
    expect(getAssessmentTokenTtlDays({})).toBe(7);
    expect(getAssessmentTokenTtlDays({ ASSESSMENT_TOKEN_TTL_DAYS: '3' })).toBe(3);
    expect(getAssessmentTokenTtlDays({ ASSESSMENT_TOKEN_TTL_DAYS: 'invalid' })).toBe(7);
  });

  it('calculates and checks assessment expiry time', () => {
    const createdAt = new Date('2026-04-08T00:00:00.000Z');
    const expiresAt = buildAssessmentExpiryDate(createdAt, 7);

    expect(expiresAt.toISOString()).toBe('2026-04-15T00:00:00.000Z');
    expect(isAssessmentExpired(expiresAt, new Date('2026-04-14T23:59:59.000Z'))).toBe(false);
    expect(isAssessmentExpired(expiresAt, new Date('2026-04-15T00:00:01.000Z'))).toBe(true);
  });
});
