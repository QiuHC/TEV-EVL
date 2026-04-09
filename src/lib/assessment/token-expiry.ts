const defaultAssessmentTokenTtlDays = 7;

export function getAssessmentTokenTtlDays(env: Pick<NodeJS.ProcessEnv, string>) {
  const configured = Number(env.ASSESSMENT_TOKEN_TTL_DAYS);
  if (!Number.isFinite(configured) || configured <= 0) {
    return defaultAssessmentTokenTtlDays;
  }

  return Math.floor(configured);
}

export function buildAssessmentExpiryDate(createdAt: Date, ttlDays: number) {
  const ttlMs = ttlDays * 24 * 60 * 60 * 1000;
  return new Date(createdAt.getTime() + ttlMs);
}

export function isAssessmentExpired(
  expiresAt: Date | string | null | undefined,
  now = new Date(),
) {
  if (!expiresAt) {
    return false;
  }

  const expiresAtDate = expiresAt instanceof Date ? expiresAt : new Date(expiresAt);
  if (Number.isNaN(expiresAtDate.getTime())) {
    return false;
  }

  return expiresAtDate.getTime() <= now.getTime();
}
