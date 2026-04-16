import { describe, expect, it } from 'vitest';
import { AssessmentStatus } from '@prisma/client';

import { buildReport } from '../../../lib/reports/build-report';

describe('buildReport', () => {
  it('builds a judgment-first interviewer report from persisted assessment data', () => {
    const report = buildReport(
      {
        id: 'assessment-1',
        status: AssessmentStatus.COMPLETED,
        createdAt: new Date('2026-04-03T01:00:00.000Z'),
        startedAt: new Date('2026-04-03T01:10:00.000Z'),
        completedAt: new Date('2026-04-03T01:45:00.000Z'),
        candidate: {
          name: '张敏',
          email: 'zhangmin@example.com',
        },
        internalReviewerName: '李老师',
        internalReviewerEmail: 'reviewer@example.com',
        responses: [
          {
            questionId: 'ai-cognition-01',
            selectedOptionId: 'ai-cognition-01-option-2',
            selectedOptionIndex: 1,
          },
          {
            questionId: 'ai-cognition-02',
            selectedOptionId: 'ai-cognition-02-option-2',
            selectedOptionIndex: 2,
          },
          {
            questionId: 'ai-cognition-05',
            selectedOptionId: 'ai-cognition-05-option-2',
            selectedOptionIndex: 2,
          },
          {
            questionId: 'ai-cognition-06',
            selectedOptionId: 'ai-cognition-06-option-2',
            selectedOptionIndex: 2,
          },
        ],
        result: {
          overallScore: 74,
          maturityLevel: 'AI使用者',
          confidence: 0.82,
          summary: '原始 summary 不应成为 report 的唯一来源。',
          calculatedAt: new Date('2026-04-03T01:46:00.000Z'),
          dimensionBreakdown: {
            dimensionScores: {
              humanCollaboration: 72,
              professional: 78,
              aiCognition: 70,
              aiThinking: 76,
            },
          },
          riskMarkers: [
            {
              label: '复核习惯不足',
              description: '候选人复核意识不强。',
              questionPrompt: '当 AI 输出和事实不一致时会怎么处理？',
              severity: 'high',
            },
          ],
          followUpPrompts: ['持久化追问 1', '持久化追问 2'],
        },
      },
      {
        timeZone: 'Asia/Shanghai',
      },
    );

    expect(report.candidateName).toBe('张敏');
    expect(report.judgmentSummary).toContain('AI使用者');
    expect(report.maturityLevelLabel).toBe('AI使用者');
    expect(report.confidenceLabel).toBe('82%');
    expect(report.overallScoreLabel).toBe('74 分');
    expect(report.dimensions).toHaveLength(4);
    expect(report.dimensions[0]?.label).toBe('人机协作能力');
    expect(report.riskMarkers).toHaveLength(1);
    expect(report.followUpPrompts).toEqual(['持久化追问 1', '持久化追问 2']);
    expect(report.advancedFollowUpPrompts).toEqual([]);
    expect(report.completedAtLabel).toContain('2026');
    expect(report.reviewerLabel).toBe('管理员统一查看');
    expect(report.sourceSummary).toBe('原始 summary 不应成为 report 的唯一来源。');
    expect(report.judgmentHeadline).toBe('建议重点核实');
    expect(report.foundationalCognitionAlert?.title).toBe('基础认知薄弱');
    expect(report.foundationalCognitionAlert?.notes).toContain('需验证是否理解主流 AI 工具差异');
  });

  it('supports legacy persisted dimension and risk shapes from seeded data', () => {
    const report = buildReport({
      id: 'assessment-legacy',
      status: AssessmentStatus.COMPLETED,
      createdAt: new Date('2026-04-03T01:00:00.000Z'),
      startedAt: new Date('2026-04-03T01:10:00.000Z'),
      completedAt: new Date('2026-04-03T01:45:00.000Z'),
      candidate: {
        name: '赵雪',
        email: 'zhaoxue@example.com',
      },
      internalReviewerName: '孙总',
      internalReviewerEmail: 'reviewer@example.com',
      responses: [
        {
          questionId: 'ai-cognition-01',
          selectedOptionId: 'ai-cognition-01-option-2',
          selectedOptionIndex: null,
        },
        {
          questionId: 'ai-cognition-02',
          selectedOptionId: 'ai-cognition-02-option-2',
          selectedOptionIndex: null,
        },
      ],
      result: {
        overallScore: 74,
        maturityLevel: 'AI使用者',
        confidence: 0.82,
        summary: 'legacy summary',
        calculatedAt: new Date('2026-04-03T01:46:00.000Z'),
        dimensionBreakdown: {
          humanCollaboration: 72,
          professional: 78,
          aiCognition: 70,
          aiThinking: 76,
        },
        riskMarkers: ['复核习惯不足'],
        followUpPrompts: ['历史追问'],
      },
    });

    expect(report.dimensions.find((item) => item.key === 'humanCollaboration')?.score).toBe(72);
    expect(report.riskMarkers[0]?.label).toBe('复核习惯不足');
    expect(report.followUpPrompts).toEqual(['历史追问']);
    expect(report.foundationalCognitionAlert?.title).toBe('基础认知薄弱');
  });
});
