import { describe, expect, it, beforeEach } from 'vitest';

import { prisma } from '../../lib/db';
import { createAssessment } from '../../lib/assessment/create-assessment';
import { questionBank } from '../../lib/questions/question-bank';
import { POST as submitAssessment } from '../../app/api/assessments/[token]/submit/route';
import { getAssessmentByToken } from '../../lib/assessment/get-assessment-by-token';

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

describe('assessment submit route', () => {
  it('accepts a valid 32-answer submission and persists the completed result', async () => {
    const created = await createAssessment({
      candidateName: '测试候选人',
      candidateEmail: `candidate-${Date.now()}@example.com`,
    });

    const body = {
      assessmentToken: created.assessment.token,
      responses: buildValidResponses(),
    };

    const response = await submitAssessment(
      new Request(`http://localhost/api/assessments/${created.assessment.token}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      }),
      {
        params: Promise.resolve({ token: created.assessment.token }),
      } as never,
    );

    expect(response.status).toBe(200);

    const payload = await response.json();
    expect(payload.status).toBe('COMPLETED');

    const persisted = await getAssessmentByToken(created.assessment.token);
    expect(persisted.status).toBe('COMPLETED');
    expect(persisted.completedAt).toBeInstanceOf(Date);
    expect(persisted.responses).toHaveLength(32);
    expect(persisted.result?.overallScore).not.toBeNull();
    expect(persisted.result?.summary).toContain('整体得分');
    expect(persisted.result?.followUpPrompts).toBeTruthy();
  });

  it('rejects invalid payloads', async () => {
    const created = await createAssessment({
      candidateName: '非法 payload 候选人',
      candidateEmail: `invalid-${Date.now()}@example.com`,
    });

    const response = await submitAssessment(
      new Request(`http://localhost/api/assessments/${created.assessment.token}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          assessmentToken: created.assessment.token,
          responses: buildValidResponses().slice(0, 31),
        }),
      }),
      {
        params: Promise.resolve({ token: created.assessment.token }),
      } as never,
    );

    expect(response.status).toBe(400);
  });

  it('persists completed status and prevents resubmission', async () => {
    const created = await createAssessment({
      candidateName: '完成状态候选人',
      candidateEmail: `completed-${Date.now()}@example.com`,
    });

    const body = {
      assessmentToken: created.assessment.token,
      responses: buildValidResponses(),
    };

    const firstResponse = await submitAssessment(
      new Request(`http://localhost/api/assessments/${created.assessment.token}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      }),
      {
        params: Promise.resolve({ token: created.assessment.token }),
      } as never,
    );

    expect(firstResponse.status).toBe(200);

    const completed = await getAssessmentByToken(created.assessment.token);
    expect(completed.status).toBe('COMPLETED');
    expect(completed.startedAt).toBeInstanceOf(Date);
    expect(completed.completedAt).toBeInstanceOf(Date);
    expect(completed.result?.calculatedAt).toBeInstanceOf(Date);
    expect(completed.result?.dimensionBreakdown).toEqual(
      expect.objectContaining({
        overallScore: expect.any(Number),
      }),
    );

    const secondResponse = await submitAssessment(
      new Request(`http://localhost/api/assessments/${created.assessment.token}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      }),
      {
        params: Promise.resolve({ token: created.assessment.token }),
      } as never,
    );

    expect(secondResponse.status).toBe(409);
  });

  it('canonicalizes response metadata from the question bank instead of trusting the payload', async () => {
    const created = await createAssessment({
      candidateName: '元数据校验候选人',
      candidateEmail: `canonical-${Date.now()}@example.com`,
    });

    const tamperedResponses = buildValidResponses().map((response) => ({
      ...response,
      selectedOptionLabel: '被篡改的标签',
      selectedOptionIndex: 1,
      scorePlaceholder: 99,
    }));

    const response = await submitAssessment(
      new Request(`http://localhost/api/assessments/${created.assessment.token}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          assessmentToken: created.assessment.token,
          responses: tamperedResponses,
        }),
      }),
      {
        params: Promise.resolve({ token: created.assessment.token }),
      } as never,
    );

    expect(response.status).toBe(200);

    const persisted = await getAssessmentByToken(created.assessment.token);
    const firstQuestion = questionBank[0];
    const firstResponse = persisted.responses.find(
      (responseItem) => responseItem.questionId === firstQuestion?.id,
    );
    const canonicalOption = firstQuestion?.options[3];

    expect(firstResponse?.selectedOptionLabel).toBe(canonicalOption?.label);
    expect(firstResponse?.selectedOptionIndex).toBe(4);
    expect(firstResponse?.scorePlaceholder).toBe(canonicalOption?.score);
  });
});
