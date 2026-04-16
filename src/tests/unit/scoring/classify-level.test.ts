import { describe, expect, it } from 'vitest';

import { classifyLevel } from '../../../lib/scoring/classify-level';

describe('classifyLevel', () => {
  it('downgrades one level when any dimension is below 5', () => {
    const level = classifyLevel({
      overallScore: 92,
      dimensionScores: {
        humanCollaboration: 88,
        aiCognition: 4,
        professional: 89,
        aiThinking: 86,
      },
      criticalRiskCount: 0,
      criticalRiskSeverityScore: 0,
    });

    expect(level).toBe('AI使用者');
  });

  it('uses critical-risk severity rather than count alone', () => {
    const mediumRiskLevel = classifyLevel({
      overallScore: 96,
      dimensionScores: {
        humanCollaboration: 96,
        aiCognition: 96,
        professional: 96,
        aiThinking: 96,
      },
      criticalRiskCount: 1,
      criticalRiskSeverityScore: 1,
    });

    const highRiskLevel = classifyLevel({
      overallScore: 96,
      dimensionScores: {
        humanCollaboration: 96,
        aiCognition: 96,
        professional: 96,
        aiThinking: 96,
      },
      criticalRiskCount: 1,
      criticalRiskSeverityScore: 2,
    });

    expect(mediumRiskLevel).toBe('AI原住民');
    expect(highRiskLevel).toBe('AI协作者');
  });

  it('keeps boundary scores from triggering weak-dimension downgrades', () => {
    const level = classifyLevel({
      overallScore: 94,
      dimensionScores: {
        humanCollaboration: 50,
        aiCognition: 50,
        professional: 50,
        aiThinking: 50,
      },
      criticalRiskCount: 0,
      criticalRiskSeverityScore: 0,
    });

    expect(level).toBe('AI协作者');
  });
});
