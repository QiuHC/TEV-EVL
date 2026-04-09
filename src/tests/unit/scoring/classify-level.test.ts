import { describe, expect, it } from 'vitest';

import { classifyLevel } from '../../../lib/scoring/classify-level';

describe('classifyLevel', () => {
  it('downgrades a high overall score when cognition is a weak dimension', () => {
    const level = classifyLevel({
      overallScore: 92,
      dimensionScores: {
        interest: 88,
        cognition: 34,
        application: 89,
        creation: 86,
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
        interest: 86,
        cognition: 86,
        application: 86,
        creation: 86,
      },
      criticalRiskCount: 1,
      criticalRiskSeverityScore: 1,
    });

    const highRiskLevel = classifyLevel({
      overallScore: 86,
      dimensionScores: {
        interest: 86,
        cognition: 86,
        application: 86,
        creation: 86,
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
        interest: 50,
        cognition: 50,
        application: 50,
        creation: 50,
      },
      criticalRiskCount: 0,
      criticalRiskSeverityScore: 0,
    });

    expect(level).toBe('AI协作者');
  });
});
