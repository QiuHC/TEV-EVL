import { AssessmentStatus } from '@prisma/client';

import { prisma } from '@/lib/db';
import {
  AssessmentTokenExpiredError,
  getAssessmentByToken,
} from '@/lib/assessment/get-assessment-by-token';

export async function startAssessment(token: string) {
  const assessment = await getAssessmentByToken(token);

  if (assessment.isExpired) {
    throw new AssessmentTokenExpiredError(token);
  }

  if (assessment.status === AssessmentStatus.COMPLETED) {
    return assessment;
  }

  const updatedAssessment = await prisma.assessment.update({
    where: { token: assessment.token },
    data: {
      status: AssessmentStatus.IN_PROGRESS,
      startedAt: assessment.startedAt ?? new Date(),
    },
  });

  return getAssessmentByToken(updatedAssessment.token);
}
