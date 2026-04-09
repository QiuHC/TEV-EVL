import { describe, expect, it } from 'vitest';

import { scoreAssessment } from '../../../lib/scoring/score-assessment';
import { type QuestionDefinition } from '../../../lib/questions/question-types';

const weightedQuestions: QuestionDefinition[] = [
  {
    id: 'interest-01',
    dimension: 'interest',
    dimensionWeights: [{ dimension: 'interest', weight: 1 }],
    prompt: '你会在日常工作中主动关注新的 AI 工具吗？',
    options: [
      { id: 'a', label: '几乎不会主动关注', score: 1 },
      { id: 'b', label: '偶尔听到时会了解一下', score: 2 },
      { id: 'c', label: '会持续关注并尝试', score: 3 },
      { id: 'd', label: '会主动跟进并分享给团队', score: 4 },
    ],
  },
  {
    id: 'application-01',
    dimension: 'application',
    dimensionWeights: [
      { dimension: 'application', weight: 0.75 },
      { dimension: 'interest', weight: 0.25 },
    ],
    prompt: '你会如何把 AI 用到信息整理和复盘里？',
    options: [
      { id: 'a', label: '基本不用', score: 1 },
      { id: 'b', label: '只在别人要求时尝试', score: 2 },
      { id: 'c', label: '会自己找场景使用', score: 3 },
      { id: 'd', label: '会设计成固定工作流', score: 4 },
    ],
  },
  {
    id: 'application-02',
    dimension: 'application',
    dimensionWeights: [{ dimension: 'application', weight: 1 }],
    prompt: '你是否会对 AI 生成内容进行复核？',
    options: [
      { id: 'a', label: '大多直接照用', score: 1 },
      { id: 'b', label: '只在明显出错时检查', score: 2 },
      { id: 'c', label: '会做基础核对', score: 3 },
      { id: 'd', label: '会按场景做系统复核', score: 4 },
    ],
    criticalRisk: {
      markerId: 'no-verification',
    },
  },
];

describe('scoreAssessment', () => {
  it('applies weighted scoring across primary and secondary dimensions', () => {
    const result = scoreAssessment({
      questions: weightedQuestions,
      responses: [
        { questionId: 'interest-01', selectedOptionId: 'd' },
        { questionId: 'application-01', selectedOptionId: 'd' },
        { questionId: 'application-02', selectedOptionId: 'a' },
      ],
    });

    expect(result.dimensionScores.interest).toBeGreaterThan(
      result.dimensionScores.application,
    );
    expect(result.dimensionScores.application).toBeGreaterThan(0);
    expect(result.overallScore).toBeGreaterThan(0);
  });

  it('detects critical risk markers and lowers confidence', () => {
    const cautiousResult = scoreAssessment({
      questions: weightedQuestions,
      responses: [
        { questionId: 'interest-01', selectedOptionId: 'd' },
        { questionId: 'application-01', selectedOptionId: 'd' },
        { questionId: 'application-02', selectedOptionId: 'd' },
      ],
    });

    const riskyResult = scoreAssessment({
      questions: weightedQuestions,
      responses: [
        { questionId: 'interest-01', selectedOptionId: 'd' },
        { questionId: 'application-01', selectedOptionId: 'd' },
        { questionId: 'application-02', selectedOptionId: 'a' },
      ],
    });

    expect(riskyResult.riskMarkers).toHaveLength(1);
    expect(riskyResult.confidence).toBeLessThan(cautiousResult.confidence);
  });

  it('collapses duplicate responses by keeping the latest answer for each question', () => {
    const result = scoreAssessment({
      questions: weightedQuestions,
      responses: [
        { questionId: 'interest-01', selectedOptionId: 'a' },
        { questionId: 'interest-01', selectedOptionId: 'd' },
        { questionId: 'application-01', selectedOptionId: 'd' },
      ],
    });

    const dedupedResult = scoreAssessment({
      questions: weightedQuestions,
      responses: [
        { questionId: 'interest-01', selectedOptionId: 'd' },
        { questionId: 'application-01', selectedOptionId: 'd' },
      ],
    });

    expect(result.answeredQuestionCount).toBe(2);
    expect(result.overallScore).toBe(dedupedResult.overallScore);
    expect(result.dimensionScores).toEqual(dedupedResult.dimensionScores);
  });

  it('deduplicates risk markers using the latest response for each question', () => {
    const result = scoreAssessment({
      questions: weightedQuestions,
      responses: [
        { questionId: 'application-02', selectedOptionId: 'a' },
        { questionId: 'application-02', selectedOptionId: 'a' },
      ],
    });

    expect(result.riskMarkers).toHaveLength(1);
    expect(result.riskMarkers[0]?.questionId).toBe('application-02');
  });

  it('treats incomplete assessments as provisional instead of final maturity levels', () => {
    const result = scoreAssessment({
      questions: weightedQuestions,
      responses: [{ questionId: 'interest-01', selectedOptionId: 'd' }],
    });

    expect(result.isProvisional).toBe(true);
    expect(result.assessmentStatus).toBe('provisional');
    expect(result.maturityLevel).toBeNull();
    expect(result.overallScore).toBe(100);
  });

  it('falls back to selectedOptionIndex when selectedOptionId does not match', () => {
    const result = scoreAssessment({
      questions: weightedQuestions,
      responses: [
        {
          questionId: 'interest-01',
          selectedOptionId: 'missing-option',
          selectedOptionIndex: 1,
        },
      ],
    });

    expect(result.overallScore).toBe(0);
  });

  it('interprets selectedOptionIndex as one-based for the first three options', () => {
    const firstOption = scoreAssessment({
      questions: weightedQuestions,
      responses: [
        {
          questionId: 'interest-01',
          selectedOptionId: 'missing-option',
          selectedOptionIndex: 1,
        },
      ],
    });

    const secondOption = scoreAssessment({
      questions: weightedQuestions,
      responses: [
        {
          questionId: 'interest-01',
          selectedOptionId: 'missing-option',
          selectedOptionIndex: 2,
        },
      ],
    });

    const thirdOption = scoreAssessment({
      questions: weightedQuestions,
      responses: [
        {
          questionId: 'interest-01',
          selectedOptionId: 'missing-option',
          selectedOptionIndex: 3,
        },
      ],
    });

    expect(firstOption.overallScore).toBe(0);
    expect(secondOption.overallScore).toBe(33.3);
    expect(thirdOption.overallScore).toBe(66.7);
  });
});
