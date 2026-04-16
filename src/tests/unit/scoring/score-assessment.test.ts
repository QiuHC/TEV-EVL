import { describe, expect, it } from 'vitest';

import { scoreAssessment } from '../../../lib/scoring/score-assessment';
import { type QuestionDefinition } from '../../../lib/questions/question-types';

const weightedQuestions: QuestionDefinition[] = [
  {
    id: 'ai-thinking-01',
    dimension: 'aiThinking',
    dimensionWeights: [{ dimension: 'aiThinking', weight: 1 }],
    prompt: '当前阶段你最该先确认什么？',
    options: [
      { id: 'a', label: '先做最稳的拆解', score: 4 },
      { id: 'b', label: '先试跑一版答案', score: 2 },
      { id: 'c', label: '先看表达效果', score: 1 },
      { id: 'd', label: '先扩大覆盖范围', score: 3 },
    ],
  },
  {
    id: 'professional-01',
    dimension: 'professional',
    dimensionWeights: [
      { dimension: 'professional', weight: 0.75 },
      { dimension: 'aiThinking', weight: 0.25 },
    ],
    prompt: '这份材料当前更适合拿来做什么？',
    options: [
      { id: 'a', label: '当作讨论稿', score: 4 },
      { id: 'b', label: '直接做定论', score: 1 },
      { id: 'c', label: '补表达后提交', score: 2 },
      { id: 'd', label: '全部推翻重做', score: 3 },
    ],
  },
  {
    id: 'human-collab-01',
    dimension: 'humanCollaboration',
    dimensionWeights: [{ dimension: 'humanCollaboration', weight: 1 }],
    prompt: '协作流程里最不能删掉哪一层？',
    options: [
      { id: 'a', label: '人工确认升级处理', score: 4 },
      { id: 'b', label: '人工润色表达方式', score: 2 },
      { id: 'c', label: '补充几句说明', score: 3 },
      { id: 'd', label: '让模型直接发结果', score: 1 },
    ],
    criticalRisk: {
      markerId: 'no-human-handoff',
    },
  },
];

describe('scoreAssessment', () => {
  it('applies weighted scoring across primary and secondary dimensions', () => {
    const result = scoreAssessment({
      questions: weightedQuestions,
      responses: [
        { questionId: 'ai-thinking-01', selectedOptionId: 'a' },
        { questionId: 'professional-01', selectedOptionId: 'a' },
        { questionId: 'human-collab-01', selectedOptionId: 'd' },
      ],
    });

    expect(result.dimensionScores.aiThinking).toBeGreaterThan(
      result.dimensionScores.humanCollaboration,
    );
    expect(result.dimensionScores.professional).toBeGreaterThan(0);
    expect(result.overallScore).toBeGreaterThan(0);
  });

  it('detects critical risk markers and lowers confidence', () => {
    const cautiousResult = scoreAssessment({
      questions: weightedQuestions,
      responses: [
        { questionId: 'ai-thinking-01', selectedOptionId: 'a' },
        { questionId: 'professional-01', selectedOptionId: 'a' },
        { questionId: 'human-collab-01', selectedOptionId: 'a' },
      ],
    });

    const riskyResult = scoreAssessment({
      questions: weightedQuestions,
      responses: [
        { questionId: 'ai-thinking-01', selectedOptionId: 'a' },
        { questionId: 'professional-01', selectedOptionId: 'a' },
        { questionId: 'human-collab-01', selectedOptionId: 'd' },
      ],
    });

    expect(riskyResult.riskMarkers).toHaveLength(1);
    expect(riskyResult.confidence).toBeLessThan(cautiousResult.confidence);
  });

  it('collapses duplicate responses by keeping the latest answer for each question', () => {
    const result = scoreAssessment({
      questions: weightedQuestions,
      responses: [
        { questionId: 'ai-thinking-01', selectedOptionId: 'd' },
        { questionId: 'ai-thinking-01', selectedOptionId: 'a' },
        { questionId: 'professional-01', selectedOptionId: 'a' },
      ],
    });

    const dedupedResult = scoreAssessment({
      questions: weightedQuestions,
      responses: [
        { questionId: 'ai-thinking-01', selectedOptionId: 'a' },
        { questionId: 'professional-01', selectedOptionId: 'a' },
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
        { questionId: 'human-collab-01', selectedOptionId: 'd' },
        { questionId: 'human-collab-01', selectedOptionId: 'd' },
      ],
    });

    expect(result.riskMarkers).toHaveLength(1);
    expect(result.riskMarkers[0]?.questionId).toBe('human-collab-01');
  });

  it('treats incomplete assessments as provisional instead of final maturity levels', () => {
    const result = scoreAssessment({
      questions: weightedQuestions,
      responses: [{ questionId: 'ai-thinking-01', selectedOptionId: 'a' }],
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
          questionId: 'ai-thinking-01',
          selectedOptionId: 'missing-option',
          selectedOptionIndex: 1,
        },
      ],
    });

    expect(result.overallScore).toBe(100);
  });

  it('interprets selectedOptionIndex as one-based for the first three options', () => {
    const firstOption = scoreAssessment({
      questions: weightedQuestions,
      responses: [
        {
          questionId: 'ai-thinking-01',
          selectedOptionId: 'missing-option',
          selectedOptionIndex: 1,
        },
      ],
    });

    const secondOption = scoreAssessment({
      questions: weightedQuestions,
      responses: [
        {
          questionId: 'ai-thinking-01',
          selectedOptionId: 'missing-option',
          selectedOptionIndex: 2,
        },
      ],
    });

    const thirdOption = scoreAssessment({
      questions: weightedQuestions,
      responses: [
        {
          questionId: 'ai-thinking-01',
          selectedOptionId: 'missing-option',
          selectedOptionIndex: 3,
        },
      ],
    });

    expect(firstOption.overallScore).toBe(100);
    expect(secondOption.overallScore).toBe(33.3);
    expect(thirdOption.overallScore).toBe(0);
  });
});
