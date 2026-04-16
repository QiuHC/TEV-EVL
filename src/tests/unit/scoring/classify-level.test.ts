import { describe, expect, it } from 'vitest';

import { classifyLevel } from '../../../lib/scoring/classify-level';

describe('classifyLevel', () => {
  it('downgrades a high overall score when AI cognition is a weak dimension', () => {
    const level = classifyLevel({
      overallScore: 92,
      dimensionScores: {
        humanCollaboration: 88,
        aiCognition: 34,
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
      overallScore: 86,
      dimensionScores: {
        humanCollaboration: 86,
        aiCognition: 86,
        professional: 86,
        aiThinking: 86,
      },
      criticalRiskCount: 1,
      criticalRiskSeverityScore: 1,
    });

    const highRiskLevel = classifyLevel({
      overallScore: 86,
      dimensionScores: {
        humanCollaboration: 86,
        aiCognition: 86,
        professional: 86,
        aiThinking: 86,
      },
      criticalRiskCount: 1,
      criticalRiskSeverityScore: 2,
    });

    expect(mediumRiskLevel).toBe('AI原住民');
    expect(highRiskLevel).toBe('AI协作者');
  });

  it('keeps boundary scores from triggering weak-dimension downgrades', () => {
    const level = classifyLevel({
      overallScore: 84,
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
