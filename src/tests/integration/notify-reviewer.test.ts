import { beforeEach, describe, expect, it } from 'vitest';

import { prisma } from '../../lib/db';
import { createAssessment } from '../../lib/assessment/create-assessment';
import { POST as submitAssessment } from '../../app/api/assessments/[token]/submit/route';
import { POST as notifyAssessmentReviewer } from '../../app/api/admin/assessments/[assessmentId]/notify/route';
import { questionBank } from '../../lib/questions/question-bank';

function buildValidResponses() {
  return questionBank.map((question) => {
    const selectedOption = question.options[3];

    return {
      questionId: question.id,
      selectedOptionId: selectedOption.id,
      selectedOptionLabel: selectedOption.label,
      selectedOptionIndex: 4,
      scorePlaceholder: selectedOption.score,
    };
  });
}

async function resetDatabase() {
  await prisma.$transaction([
    prisma.assessmentResult.deleteMany(),
    prisma.assessmentResponse.deleteMany(),
    prisma.assessment.deleteMany(),
    prisma.candidate.deleteMany(),
  ]);
}

beforeEach(async () => {
  await resetDatabase();
});

describe('notify reviewer route', () => {
  it('rejects notifications for unfinished assessments', async () => {
    const created = await createAssessment({
      candidateName: '未完成候选人',
      candidateEmail: `notify-pending-${Date.now()}@example.com`,
      internalReviewerName: '王经理',
    });

    const response = await notifyAssessmentReviewer(
      new Request(`http://localhost/api/admin/assessments/${created.assessment.id}/notify`, {
        method: 'POST',
      }),
      {
        params: Promise.resolve({ assessmentId: created.assessment.id }),
      } as never,
    );

    expect(response.status).toBe(409);
  });

  it('marks sentAt after a completed assessment notification is generated', async () => {
    const created = await createAssessment({
      candidateName: '已完成候选人',
      candidateEmail: `notify-complete-${Date.now()}@example.com`,
      internalReviewerName: '李老师',
      internalReviewerEmail: 'reviewer@example.com',
    });

    await submitAssessment(
      new Request(`http://localhost/api/assessments/${created.assessment.token}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          assessmentToken: created.assessment.token,
          responses: buildValidResponses(),
        }),
      }),
      {
        params: Promise.resolve({ token: created.assessment.token }),
      } as never,
    );

    const response = await notifyAssessmentReviewer(
      new Request(`http://localhost/api/admin/assessments/${created.assessment.id}/notify`, {
        method: 'POST',
      }),
      {
        params: Promise.resolve({ assessmentId: created.assessment.id }),
      } as never,
    );

    expect(response.status).toBe(200);

    const updatedAssessment = await prisma.assessment.findUnique({
      where: {
        id: created.assessment.id,
      },
    });

    expect(updatedAssessment?.sentAt).toBeInstanceOf(Date);
  });

  it('rejects notification attempts when reviewer email is missing', async () => {
    const created = await createAssessment({
      candidateName: '缺少接收方候选人',
      candidateEmail: `notify-no-reviewer-${Date.now()}@example.com`,
    });

    await submitAssessment(
      new Request(`http://localhost/api/assessments/${created.assessment.token}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          assessmentToken: created.assessment.token,
          responses: buildValidResponses(),
        }),
      }),
      {
        params: Promise.resolve({ token: created.assessment.token }),
      } as never,
    );

    const response = await notifyAssessmentReviewer(
      new Request(`http://localhost/api/admin/assessments/${created.assessment.id}/notify`, {
        method: 'POST',
      }),
      {
        params: Promise.resolve({ assessmentId: created.assessment.id }),
      } as never,
    );

    expect(response.status).toBe(400);

    const updatedAssessment = await prisma.assessment.findUnique({
      where: {
        id: created.assessment.id,
      },
    });

    expect(updatedAssessment?.sentAt).toBeNull();
  });

  it('rejects duplicate notifications once sentAt has been recorded', async () => {
    const created = await createAssessment({
      candidateName: '重复通知候选人',
      candidateEmail: `notify-duplicate-${Date.now()}@example.com`,
      internalReviewerName: '李老师',
      internalReviewerEmail: 'reviewer@example.com',
    });

    await submitAssessment(
      new Request(`http://localhost/api/assessments/${created.assessment.token}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          assessmentToken: created.assessment.token,
          responses: buildValidResponses(),
        }),
      }),
      {
        params: Promise.resolve({ token: created.assessment.token }),
      } as never,
    );

    const firstResponse = await notifyAssessmentReviewer(
      new Request(`http://localhost/api/admin/assessments/${created.assessment.id}/notify`, {
        method: 'POST',
      }),
      {
        params: Promise.resolve({ assessmentId: created.assessment.id }),
      } as never,
    );

    expect(firstResponse.status).toBe(200);

    const secondResponse = await notifyAssessmentReviewer(
      new Request(`http://localhost/api/admin/assessments/${created.assessment.id}/notify`, {
        method: 'POST',
      }),
      {
        params: Promise.resolve({ assessmentId: created.assessment.id }),
      } as never,
    );

    expect(secondResponse.status).toBe(409);
  });
});
