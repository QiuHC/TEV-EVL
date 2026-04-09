import {
  buildLatestQuestionResponseMap,
  assessmentDimensions,
  type AssessmentDimension,
  type ScoreAssessmentInput,
  resolveQuestionOptionScore,
} from '../questions/question-types';
import { questionBank } from '../questions/question-bank';
import { type MaturityLevelLabel } from '../copy/levels';

import { calculateConfidence } from './confidence';
import {
  calculateCriticalRiskSeverityScore,
  detectCriticalRisks,
  type CriticalRiskMarker,
} from './critical-risks';
import { classifyLevel } from './classify-level';

type DimensionScoreBreakdown = Record<AssessmentDimension, number>;

type ScoreAssessmentResult = {
  overallScore: number;
  maturityLevel: MaturityLevelLabel | null;
  assessmentStatus: 'final' | 'provisional';
  isProvisional: boolean;
  confidence: number;
  dimensionScores: DimensionScoreBreakdown;
  dimensionBreakdown: Record<
    AssessmentDimension,
    {
      rawScore: number;
      totalWeight: number;
      questionCount: number;
    }
  >;
  riskMarkers: CriticalRiskMarker[];
  criticalRiskSeverityScore: number;
  answeredQuestionCount: number;
  totalQuestionCount: number;
  missingQuestionIds: string[];
};

function roundToOne(value: number) {
  return Math.round(value * 10) / 10;
}

function toPercentage(averageScore: number) {
  return roundToOne(((averageScore - 1) / 3) * 100);
}

export function scoreAssessment(
  input: ScoreAssessmentInput,
): ScoreAssessmentResult {
  const questions = input.questions ?? questionBank;
  const responseMap = buildLatestQuestionResponseMap(questions, input.responses);
  const dimensionTotals = assessmentDimensions.reduce(
    (acc, dimension) => {
      acc[dimension] = {
        rawScore: 0,
        totalWeight: 0,
        questionCount: 0,
      };
      return acc;
    },
    {} as ScoreAssessmentResult['dimensionBreakdown'],
  );
  const normalizedScores: number[] = [];

  for (const question of questions) {
    const response = responseMap.get(question.id);
    if (!response) {
      continue;
    }

    const optionScore = resolveQuestionOptionScore(question, response);
    if (optionScore == null) {
      continue;
    }

    normalizedScores.push((optionScore - 1) / 3);

    for (const weight of question.dimensionWeights) {
      const dimension = dimensionTotals[weight.dimension];
      dimension.rawScore += optionScore * weight.weight;
      dimension.totalWeight += weight.weight;
      dimension.questionCount += 1;
    }
  }

  const dimensionScores = assessmentDimensions.reduce(
    (acc, dimension) => {
      const breakdown = dimensionTotals[dimension];
      acc[dimension] =
        breakdown.totalWeight > 0
          ? toPercentage(breakdown.rawScore / breakdown.totalWeight)
          : 0;
      return acc;
    },
    {} as DimensionScoreBreakdown,
  );

  const overallWeight = assessmentDimensions.reduce(
    (sum, dimension) => sum + dimensionTotals[dimension].totalWeight,
    0,
  );
  const overallRaw = assessmentDimensions.reduce(
    (sum, dimension) => sum + dimensionTotals[dimension].rawScore,
    0,
  );
  const overallScore =
    overallWeight > 0 ? toPercentage(overallRaw / overallWeight) : 0;

  const riskMarkers = detectCriticalRisks(questions, input.responses);
  const criticalRiskSeverityScore =
    calculateCriticalRiskSeverityScore(riskMarkers);
  const answeredQuestionCount = responseMap.size;
  const totalQuestionCount = questions.length;
  const isProvisional = answeredQuestionCount < totalQuestionCount;

  const confidence = calculateConfidence({
    answeredQuestionCount,
    totalQuestionCount,
    normalizedScores,
    riskMarkers,
  });

  const maturityLevel = isProvisional
    ? null
    : classifyLevel({
        overallScore,
        dimensionScores,
        criticalRiskCount: riskMarkers.length,
        criticalRiskSeverityScore,
      });

  return {
    overallScore,
    maturityLevel,
    assessmentStatus: isProvisional ? 'provisional' : 'final',
    isProvisional,
    confidence,
    dimensionScores,
    dimensionBreakdown: dimensionTotals,
    riskMarkers,
    criticalRiskSeverityScore,
    answeredQuestionCount,
    totalQuestionCount,
    missingQuestionIds: questions
      .filter((question) => !responseMap.has(question.id))
      .map((question) => question.id),
  };
}
