import { type AssessmentStatus } from '@prisma/client';

type NotifyReviewerInput = {
  assessmentId: string;
  assessmentStatus: AssessmentStatus;
  candidateName: string;
  candidateEmail: string | null;
  reviewerName: string | null;
  reviewerEmail: string | null;
  reportUrl: string;
};

export type ReviewerNotification = {
  channel: 'internal-reminder';
  assessmentId: string;
  candidateName: string;
  reviewerLabel: string;
  reportUrl: string;
  message: string;
  sentAt: string;
};

export class ReviewerNotificationNotReadyError extends Error {
  constructor(assessmentId: string) {
    super(`Assessment result is not ready for notification: ${assessmentId}`);
    this.name = 'ReviewerNotificationNotReadyError';
  }
}

export class ReviewerNotificationDestinationMissingError extends Error {
  constructor(assessmentId: string) {
    super(`Reviewer destination is missing for assessment ${assessmentId}`);
    this.name = 'ReviewerNotificationDestinationMissingError';
  }
}

export async function notifyReviewer(
  input: NotifyReviewerInput,
): Promise<ReviewerNotification> {
  if (input.assessmentStatus !== 'COMPLETED') {
    throw new ReviewerNotificationNotReadyError(input.assessmentId);
  }

  if (!input.reviewerEmail?.trim()) {
    throw new ReviewerNotificationDestinationMissingError(input.assessmentId);
  }

  const reviewerLabel =
    input.reviewerName ?? input.reviewerEmail ?? '内部面试官';
  const message = `候选人 ${input.candidateName} 的评审报告已准备好，可直接打开 ${input.reportUrl} 查看。`;

  return {
    channel: 'internal-reminder',
    assessmentId: input.assessmentId,
    candidateName: input.candidateName,
    reviewerLabel,
    reportUrl: input.reportUrl,
    message,
    sentAt: new Date().toISOString(),
  };
}
