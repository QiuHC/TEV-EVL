import { maturityLevels, type MaturityLevelLabel } from '../copy/levels';

type ClassifyLevelInput = {
  overallScore: number;
  dimensionScores: Record<'interest' | 'cognition' | 'application' | 'creation', number>;
  criticalRiskCount: number;
  criticalRiskSeverityScore: number;
};

function getBaseLevel(overallScore: number): MaturityLevelLabel {
  if (overallScore < 30) {
    return 'AI观察者';
  }
  if (overallScore < 50) {
    return 'AI尝试者';
  }
  if (overallScore < 70) {
    return 'AI使用者';
  }
  if (overallScore < 85) {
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
  dimensionScores: Record<'interest' | 'cognition' | 'application' | 'creation', number>,
) {
  const weakestScore = Math.min(...Object.values(dimensionScores));
  const cognitionScore = dimensionScores.cognition;
  const applicationScore = dimensionScores.application;
  let penalty = 0;

  if (weakestScore < 30) {
    penalty += 1;
  }

  if (cognitionScore < 35 || applicationScore < 35) {
    penalty += 1;
  }

  if (cognitionScore < 50 || applicationScore < 50) {
    penalty += 1;
  }

  return Math.min(penalty, 3);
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
