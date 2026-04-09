import { randomBytes } from 'node:crypto';
import { prisma } from '@/lib/db';
import { type CreateAssessmentInput } from '@/lib/validation/assessment';
import { assessmentInitialStatus } from '@/lib/assessment/status';
import {
  buildAssessmentExpiryDate,
  getAssessmentTokenTtlDays,
} from '@/lib/assessment/token-expiry';

function createAssessmentToken() {
  return randomBytes(24).toString('base64url');
}

export async function createAssessment(input: CreateAssessmentInput) {
  const payload = input;
  const token = createAssessmentToken();
  const createdAt = new Date();
  const expiresAt = buildAssessmentExpiryDate(
    createdAt,
    getAssessmentTokenTtlDays(process.env),
  );

  const candidate = payload.candidateEmail
    ? await prisma.candidate.upsert({
        where: { email: payload.candidateEmail },
        update: { name: payload.candidateName },
        create: {
          name: payload.candidateName,
          email: payload.candidateEmail,
        },
      })
    : await prisma.candidate.create({
        data: { name: payload.candidateName },
      });

  const assessment = await prisma.assessment.create({
    data: {
      token,
      status: assessmentInitialStatus,
      candidateId: candidate.id,
      internalReviewerName: payload.internalReviewerName,
      internalReviewerEmail: payload.internalReviewerEmail,
      expiresAt,
    },
  });

  return {
    candidate,
    assessment,
    candidateAssessmentUrl: `/assessment/${assessment.token}`,
    internalReportUrl: `/reports/${assessment.id}`,
  };
}
