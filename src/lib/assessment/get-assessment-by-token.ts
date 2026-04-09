import { Prisma } from '@prisma/client';

import { prisma } from '@/lib/db';
import { assessmentStatusSchema } from '@/lib/assessment/status';
import { isAssessmentExpired } from '@/lib/assessment/token-expiry';

export class AssessmentTokenLookupError extends Error {
  constructor(token: string) {
    super(`Assessment not found for token: ${token}`);
    this.name = 'AssessmentTokenLookupError';
  }
}

export class AssessmentTokenExpiredError extends Error {
  constructor(token: string) {
    super(`Assessment token has expired: ${token}`);
    this.name = 'AssessmentTokenExpiredError';
  }
}

export async function getAssessmentByToken(token: string) {
  const normalizedToken = token.trim();
  if (!normalizedToken) {
    throw new AssessmentTokenLookupError(token);
  }

  try {
    const assessment = await prisma.assessment.findUnique({
      where: { token: normalizedToken },
      include: {
        candidate: true,
        responses: {
          orderBy: {
            createdAt: 'asc',
          },
        },
        result: true,
      },
    });

    if (!assessment) {
      throw new AssessmentTokenLookupError(normalizedToken);
    }

    return {
      ...assessment,
      status: assessmentStatusSchema.parse(assessment.status),
      isExpired: isAssessmentExpired(assessment.expiresAt),
    };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      throw new AssessmentTokenLookupError(normalizedToken);
    }
    throw error;
  }
}
