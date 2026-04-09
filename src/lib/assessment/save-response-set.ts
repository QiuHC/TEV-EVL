import { AssessmentStatus, Prisma } from '@prisma/client';

import { prisma } from '@/lib/db';
import { questionBank } from '@/lib/questions/question-bank';
import { resolveQuestionOptionScore } from '@/lib/questions/question-types';
import { buildFollowUpPrompts } from '@/lib/copy/follow-up-prompts';
import {
  maturityLevelByLabel,
  type MaturityLevelLabel,
} from '@/lib/copy/levels';
import { scoreAssessment } from '@/lib/scoring/score-assessment';
import {
  saveResponseSetSchema,
  type SaveResponseSetInput,
} from '@/lib/validation/assessment';
import {
  AssessmentTokenExpiredError,
  getAssessmentByToken,
} from '@/lib/assessment/get-assessment-by-token';

export class AssessmentAlreadyCompletedError extends Error {
  constructor(token: string) {
    super(`Assessment is already completed and cannot be resubmitted: ${token}`);
    this.name = 'AssessmentAlreadyCompletedError';
  }
}

export class InvalidAssessmentResponseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidAssessmentResponseError';
  }
}

function buildResultSummary(
  maturityLevel: MaturityLevelLabel,
  overallScore: number,
  confidence: number,
  riskCount: number,
) {
  const levelSummary = maturityLevelByLabel.get(maturityLevel)?.summary;
  const riskSummary =
    riskCount > 0
      ? `识别到 ${riskCount} 个风险信号，建议面试中继续核实边界意识和验证习惯。`
      : '未发现明显的高风险信号。';

  return [
    `整体得分 ${overallScore} 分，综合等级为「${maturityLevel}」。`,
    levelSummary ?? '',
    `评分置信度约 ${(confidence * 100).toFixed(0)}%。`,
    riskSummary,
  ]
    .filter(Boolean)
    .join(' ');
}

export async function submitFinalResponseSet(input: SaveResponseSetInput) {
  const payload = saveResponseSetSchema.parse(input);
  const assessment = await getAssessmentByToken(payload.assessmentToken);

  if (assessment.isExpired) {
    throw new AssessmentTokenExpiredError(payload.assessmentToken);
  }

  if (assessment.status === AssessmentStatus.COMPLETED) {
    throw new AssessmentAlreadyCompletedError(payload.assessmentToken);
  }

  const questionById = new Map(questionBank.map((question) => [question.id, question]));
  const scoredAssessment = scoreAssessment({
    questions: questionBank,
    responses: payload.responses,
  });
  const responseData = payload.responses.map((response) => {
    const question = questionById.get(response.questionId);
    const matchedOption = question?.options.find(
      (option) => option.id === response.selectedOptionId,
    );

    if (!question || !matchedOption) {
      throw new InvalidAssessmentResponseError(
        `Invalid response payload for question ${response.questionId}`,
      );
    }

    const resolvedScore = resolveQuestionOptionScore(question, response);

    return {
      assessmentId: assessment.id,
      questionId: response.questionId,
      selectedOptionId: response.selectedOptionId,
      selectedOptionLabel: matchedOption.label,
      selectedOptionIndex: question.options.findIndex(
        (option) => option.id === matchedOption.id,
      ) + 1,
      scorePlaceholder: resolvedScore ?? matchedOption.score,
    };
  });

  const resultSummary = buildResultSummary(
    scoredAssessment.maturityLevel ?? 'AI观察者',
    scoredAssessment.overallScore,
    scoredAssessment.confidence,
    scoredAssessment.riskMarkers.length,
  );
  const followUpPrompts = buildFollowUpPrompts(
    {
      maturityLevel: scoredAssessment.maturityLevel ?? 'AI观察者',
      riskMarkers: scoredAssessment.riskMarkers,
      dimensionScores: scoredAssessment.dimensionScores,
    },
  );
  const dimensionBreakdown = {
    overallScore: scoredAssessment.overallScore,
    confidence: scoredAssessment.confidence,
    maturityLevel: scoredAssessment.maturityLevel,
    assessmentStatus: scoredAssessment.assessmentStatus,
    answeredQuestionCount: scoredAssessment.answeredQuestionCount,
    totalQuestionCount: scoredAssessment.totalQuestionCount,
    criticalRiskSeverityScore: scoredAssessment.criticalRiskSeverityScore,
    dimensionScores: scoredAssessment.dimensionScores,
    breakdown: scoredAssessment.dimensionBreakdown,
  };

  await prisma.$transaction(async (tx) => {
    const completionAttempt = await tx.assessment.updateMany({
      where: {
        id: assessment.id,
        status: {
          not: AssessmentStatus.COMPLETED,
        },
      },
      data: {
        status: AssessmentStatus.COMPLETED,
        startedAt: assessment.startedAt ?? new Date(),
        completedAt: new Date(),
      },
    });

    if (completionAttempt.count === 0) {
      throw new AssessmentAlreadyCompletedError(payload.assessmentToken);
    }

    await tx.assessmentResponse.deleteMany({
      where: {
        assessmentId: assessment.id,
      },
    });

    if (responseData.length > 0) {
      await tx.assessmentResponse.createMany({
        data: responseData,
      });
    }

    await tx.assessmentResult.upsert({
      where: {
        assessmentId: assessment.id,
      },
      update: {
        overallScore: scoredAssessment.overallScore,
        maturityLevel: scoredAssessment.maturityLevel,
        confidence: scoredAssessment.confidence,
        summary: resultSummary,
        dimensionBreakdown: dimensionBreakdown as Prisma.InputJsonValue,
        riskMarkers: scoredAssessment.riskMarkers as Prisma.InputJsonValue,
        followUpPrompts: followUpPrompts as Prisma.InputJsonValue,
        calculatedAt: new Date(),
      },
      create: {
        assessmentId: assessment.id,
        overallScore: scoredAssessment.overallScore,
        maturityLevel: scoredAssessment.maturityLevel,
        confidence: scoredAssessment.confidence,
        summary: resultSummary,
        dimensionBreakdown: dimensionBreakdown as Prisma.InputJsonValue,
        riskMarkers: scoredAssessment.riskMarkers as Prisma.InputJsonValue,
        followUpPrompts: followUpPrompts as Prisma.InputJsonValue,
        calculatedAt: new Date(),
      },
    });
  });

  return getAssessmentByToken(payload.assessmentToken);
}

export const saveResponseSet = submitFinalResponseSet;
