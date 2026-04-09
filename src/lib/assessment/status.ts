import { AssessmentStatus as PrismaAssessmentStatus } from '@prisma/client';
import { z } from 'zod';

export const assessmentStatusValues = Object.values(
  PrismaAssessmentStatus,
) as readonly PrismaAssessmentStatus[];

export const assessmentStatusSchema = z.nativeEnum(PrismaAssessmentStatus);

export type AssessmentStatus = PrismaAssessmentStatus;

export const assessmentInitialStatus: AssessmentStatus =
  PrismaAssessmentStatus.NOT_STARTED;

export function isTerminalAssessmentStatus(status: AssessmentStatus) {
  return status === PrismaAssessmentStatus.COMPLETED;
}
