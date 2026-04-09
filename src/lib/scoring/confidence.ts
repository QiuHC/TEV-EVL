import {
  calculateCriticalRiskSeverityScore,
  type CriticalRiskMarker,
} from './critical-risks';

type ConfidenceInput = {
  answeredQuestionCount: number;
  totalQuestionCount: number;
  normalizedScores: readonly number[];
  riskMarkers: readonly CriticalRiskMarker[];
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function roundToTwo(value: number) {
  return Math.round(value * 100) / 100;
}

export function calculateConfidence(input: ConfidenceInput) {
  if (input.totalQuestionCount <= 0) {
    return 0;
  }

  const completion = clamp(
    input.answeredQuestionCount / input.totalQuestionCount,
    0,
    1,
  );

  const average =
    input.normalizedScores.length > 0
      ? input.normalizedScores.reduce((sum, value) => sum + value, 0) /
        input.normalizedScores.length
      : 0;

  const variance =
    input.normalizedScores.length > 1
      ? input.normalizedScores.reduce(
          (sum, value) => sum + (value - average) ** 2,
          0,
        ) / input.normalizedScores.length
      : 0;

  const stability = 1 - clamp(Math.sqrt(variance) / 0.5, 0, 1);
  const riskSeverityScore = calculateCriticalRiskSeverityScore(input.riskMarkers);
  const riskPenalty = clamp(riskSeverityScore * 0.06, 0, 0.3);
  const confidence =
    completion * 0.42 + stability * 0.43 + (1 - riskPenalty) * 0.15;

  return roundToTwo(clamp(confidence, 0, 1));
}
