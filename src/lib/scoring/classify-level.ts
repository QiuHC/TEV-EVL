import { maturityLevels, type MaturityLevelLabel } from '../copy/levels';

type ClassifyLevelInput = {
  overallScore: number;
  dimensionScores: Record<
    'humanCollaboration' | 'professional' | 'aiCognition' | 'aiThinking',
    number
  >;
  criticalRiskCount: number;
  criticalRiskSeverityScore: number;
};

function getBaseLevel(overallScore: number): MaturityLevelLabel {
  if (overallScore < 70) {
    return 'AI观察者';
  }
  if (overallScore < 80) {
    return 'AI尝试者';
  }
  if (overallScore < 90) {
    return 'AI使用者';
  }
  if (overallScore < 95) {
    return 'AI协作者';
  }
  return 'AI原住民';
}

function downgradeLevel(level: MaturityLevelLabel, steps: number) {
  const index = maturityLevels.findIndex((item) => item.label === level);
  const nextIndex = Math.max(0, index - steps);
  return maturityLevels[nextIndex]?.label ?? 'AI观察者';
}

function getWeakDimensionPenalty(
  dimensionScores: Record<
    'humanCollaboration' | 'professional' | 'aiCognition' | 'aiThinking',
    number
  >,
) {
  const weakestScore = Math.min(...Object.values(dimensionScores));
  return weakestScore < 5 ? 1 : 0;
}

function getCriticalRiskPenalty(
  criticalRiskSeverityScore: number,
) {
  if (criticalRiskSeverityScore >= 4) {
    return 2;
  }

  if (criticalRiskSeverityScore >= 2) {
    return 1;
  }

  return 0;
}

export function classifyLevel(input: ClassifyLevelInput) {
  const baseLevel = getBaseLevel(input.overallScore);
  const downgradeSteps =
    getWeakDimensionPenalty(input.dimensionScores) +
    getCriticalRiskPenalty(input.criticalRiskSeverityScore);

  return downgradeLevel(baseLevel, downgradeSteps);
}
