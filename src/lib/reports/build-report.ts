import { type AssessmentStatus } from '@prisma/client';

import {
  buildAdvancedFollowUpPrompts,
  buildFollowUpPrompts,
  dimensionLabels,
} from '@/lib/copy/follow-up-prompts';
import { type MaturityLevelLabel } from '@/lib/copy/levels';
import { questionBank } from '@/lib/questions/question-bank';
import {
  buildLatestQuestionResponseMap,
  resolveQuestionOptionScore,
  type AssessmentDimension,
} from '@/lib/questions/question-types';

type JsonRecord = Record<string, unknown>;

type ReportAssessmentResult = {
  overallScore: number | null;
  maturityLevel: string | null;
  confidence: number | null;
  summary: string | null;
  dimensionBreakdown: unknown;
  riskMarkers: unknown;
  followUpPrompts: unknown;
  calculatedAt: Date | string | null;
};

export type ReportAssessment = {
  id: string;
  status: AssessmentStatus;
  createdAt: Date | string;
  startedAt: Date | string | null;
  completedAt: Date | string | null;
  candidate: {
    name: string;
    email: string | null;
  };
  internalReviewerName: string | null;
  internalReviewerEmail: string | null;
  responses?: Array<{
    questionId: string;
    selectedOptionId: string;
    selectedOptionIndex: number | null;
  }>;
  result: ReportAssessmentResult | null;
};

type ReportDimensionCard = {
  key: AssessmentDimension;
  label: string;
  score: number;
  statusLabel: string;
  note: string;
};

type ReportRiskMarker = {
  label: string;
  description: string;
  questionPrompt: string;
  severity: 'medium' | 'high';
};

export type InterviewerReportViewModel = {
  assessmentId: string;
  candidateName: string;
  candidateEmail: string | null;
  status: AssessmentStatus;
  statusLabel: string;
  judgmentHeadline: string;
  judgmentSummary: string;
  maturityLevelLabel: string;
  confidenceLabel: string;
  overallScoreLabel: string;
  levelSummary: string;
  dimensions: ReportDimensionCard[];
  riskMarkers: ReportRiskMarker[];
  followUpPrompts: string[];
  advancedFollowUpPrompts: string[];
  calculatedAtLabel: string;
  completedAtLabel: string;
  reviewerLabel: string;
  sourceSummary: string | null;
  foundationalCognitionAlert: null | {
    title: string;
    notes: string[];
  };
};

const statusLabels: Record<AssessmentStatus, string> = {
  NOT_STARTED: '未开始',
  IN_PROGRESS: '进行中',
  COMPLETED: '已完成',
};

const levelJudgments: Record<
  MaturityLevelLabel,
  { headline: string; summary: string }
> = {
  AI观察者: {
    headline: '建议继续观察',
    summary: '候选人看得懂概念，但还没有形成稳定的使用习惯，面试中应优先核实真实操作经验。',
  },
  AI尝试者: {
    headline: '建议继续验证',
    summary: '候选人愿意尝试 AI，但方法和边界还偏粗糙，适合围绕场景、验证和复盘继续追问。',
  },
  AI使用者: {
    headline: '建议重点核实',
    summary: '候选人已经能在日常任务里稳定使用 AI，下一步应确认其验证习惯和边界控制是否扎实。',
  },
  AI协作者: {
    headline: '建议评估复用能力',
    summary: '候选人开始把 AI 组织成可复用的方案或流程，适合进一步追问沉淀方式和协作表现。',
  },
  AI原住民: {
    headline: '建议评估推广能力',
    summary: '候选人有推动团队形成流程的迹象，面试时要确认其是否真的能把个人方法扩散成团队规范。',
  },
};

const foundationalCognitionQuestionIds = [
  'ai-cognition-01',
  'ai-cognition-02',
  'ai-cognition-05',
  'ai-cognition-06',
] as const;

function clampScore(score: number | null | undefined) {
  if (typeof score !== 'number' || Number.isNaN(score)) {
    return 0;
  }

  return Math.max(0, Math.min(100, Math.round(score)));
}

function formatPercent(value: number | null | undefined) {
  return `${clampScore(value)}%`;
}

function formatDate(value: Date | string | null, timeZone: string) {
  if (!value) {
    return '暂无';
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '暂无';
  }

  return new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone,
  }).format(date);
}

function formatScoreBand(score: number) {
  if (score >= 85) {
    return '成熟度很高';
  }

  if (score >= 70) {
    return '表现稳定';
  }

  if (score >= 50) {
    return '基础可见';
  }

  return '仍需继续验证';
}

function getDimensionNote(score: number) {
  if (score >= 85) {
    return '这一维度已经比较扎实，适合追问方法如何复制给他人。';
  }

  if (score >= 70) {
    return '这一维度已经比较稳定，可以继续确认是否能在复杂场景里保持一致。';
  }

  if (score >= 50) {
    return '这一维度有基础信号，但还需要用真实案例再核实。';
  }

  return '这一维度明显偏弱，建议在面试里优先补充证据。';
}

function normalizeDimensionScores(
  dimensionBreakdown: unknown,
  overallScore: number | null,
) {
  const breakdown = (dimensionBreakdown as JsonRecord | null | undefined) ?? {};
  const nestedScores = breakdown.dimensionScores as Partial<
    Record<AssessmentDimension, number>
  > | null | undefined;
  const legacyScores = breakdown as Partial<Record<AssessmentDimension, number>>;

  const baseScores = assessmentDimensionDefaults(overallScore);

  return {
    ...baseScores,
    ...legacyScores,
    ...(nestedScores ?? {}),
  } satisfies Record<AssessmentDimension, number>;
}

function assessmentDimensionDefaults(overallScore: number | null) {
  const score = clampScore(overallScore);
  return {
    humanCollaboration: score,
    professional: score,
    aiCognition: score,
    aiThinking: score,
  };
}

function parseRiskMarkers(value: unknown): ReportRiskMarker[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => {
      if (typeof item === 'string' && item.trim().length > 0) {
        return {
          label: item,
          description: '该风险来自旧版结果数据，建议在面试中进一步核实。',
          questionPrompt: '请候选人补充说明其在真实工作中如何识别并规避这类风险。',
          severity: 'medium' as const,
        };
      }

      if (!item || typeof item !== 'object') {
        return null;
      }

      const candidate = item as JsonRecord;
      const label = typeof candidate.label === 'string' ? candidate.label : '';
      const description =
        typeof candidate.description === 'string' ? candidate.description : '';
      const questionPrompt =
        typeof candidate.questionPrompt === 'string' ? candidate.questionPrompt : '';
      const severity = candidate.severity === 'high' ? 'high' : 'medium';
      if (!label) {
        return null;
      }

      return {
        label,
        description,
        questionPrompt,
        severity,
      };
    })
    .filter((item): item is ReportRiskMarker => item !== null);
}

function parseFollowUpPrompts(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => {
    return typeof item === 'string' && item.trim().length > 0;
  });
}

function buildFoundationalCognitionAlert(
  assessment: ReportAssessment,
  dimensionScores: Record<AssessmentDimension, number>,
) {
  if ((assessment.responses?.length ?? 0) === 0) {
    return null;
  }

  const foundationalQuestions = questionBank.filter((question) =>
    foundationalCognitionQuestionIds.includes(
      question.id as (typeof foundationalCognitionQuestionIds)[number],
    ),
  );
  const responseMap = buildLatestQuestionResponseMap(
    foundationalQuestions,
    (assessment.responses ?? []).map((response) => ({
      questionId: response.questionId,
      selectedOptionId: response.selectedOptionId,
      selectedOptionIndex: response.selectedOptionIndex ?? undefined,
    })),
  );

  const scores: number[] = [];

  for (const question of foundationalQuestions) {
    const response = responseMap.get(question.id);
    if (!response) {
      continue;
    }

    const score = resolveQuestionOptionScore(question, response);
    if (score != null) {
      scores.push(score);
    }
  }

  if (scores.length === 0) {
    return null;
  }

  const averagePercentage =
    ((scores.reduce((sum, score) => sum + score, 0) / scores.length - 1) / 3) * 100;

  if (averagePercentage > 45 && dimensionScores.aiCognition > 45) {
    return null;
  }

  return {
    title: '基础认知薄弱',
    notes: [
      '需验证是否理解主流 AI 工具差异',
      '需追问是否能独立理解和选择合适工具',
    ],
  };
}

function getLevelSummary(level: MaturityLevelLabel | null) {
  if (!level) {
    return {
      label: '待生成',
      headline: '待补充判断',
      summary: '当前结果还不完整，建议等候答卷完成后再做正式判断。',
    };
  }

  return {
    label: level,
    ...(levelJudgments[level] ?? levelJudgments['AI观察者']),
  };
}

export function buildReport(
  assessment: ReportAssessment,
  options?: {
    timeZone?: string;
  },
): InterviewerReportViewModel {
  const timeZone = options?.timeZone ?? 'Asia/Shanghai';
  const result = assessment.result;
  const overallScore = clampScore(result?.overallScore);
  const maturityLevel = result?.maturityLevel as MaturityLevelLabel | null;
  const confidence = clampScore((result?.confidence ?? 0) * 100);
  const level = getLevelSummary(maturityLevel);
  const dimensionScores = normalizeDimensionScores(
    result?.dimensionBreakdown,
    result?.overallScore ?? null,
  );
  const riskMarkers = parseRiskMarkers(result?.riskMarkers);
  const persistedFollowUpPrompts = parseFollowUpPrompts(result?.followUpPrompts);
  const followUpPrompts =
    persistedFollowUpPrompts.length > 0
      ? persistedFollowUpPrompts
      : buildFollowUpPrompts({
          maturityLevel,
          riskMarkers,
          dimensionScores,
        });
  const advancedFollowUpPrompts = buildAdvancedFollowUpPrompts({
    maturityLevel,
  });

  const dimensions: ReportDimensionCard[] = (
    Object.entries(dimensionLabels) as Array<[AssessmentDimension, string]>
  ).map(([key, label]) => {
    const score = clampScore(dimensionScores[key]);
    return {
      key,
      label,
      score,
      statusLabel: formatScoreBand(score),
      note: getDimensionNote(score),
    };
  });

  const strongestRisk = riskMarkers[0];
  const foundationalCognitionAlert = buildFoundationalCognitionAlert(
    assessment,
    dimensionScores,
  );
  const judgmentSummary =
    maturityLevel == null
      ? '答卷尚未完成，当前只能先把分数信号当作临时参考。'
      : `${assessment.candidate.name} 当前更接近「${level.label}」阶段。${level.summary}${foundationalCognitionAlert ? ` ${foundationalCognitionAlert.title}，建议优先核实工具理解和选择能力。` : strongestRisk ? ` 需要优先核实「${strongestRisk.label}」。` : ' 当前未见明显高风险信号。'}`;

  return {
    assessmentId: assessment.id,
    candidateName: assessment.candidate.name,
    candidateEmail: assessment.candidate.email,
    status: assessment.status,
    statusLabel: statusLabels[assessment.status],
    judgmentHeadline: level.headline,
    judgmentSummary,
    maturityLevelLabel: level.label,
    confidenceLabel: formatPercent(confidence),
    overallScoreLabel: `${overallScore} 分`,
    levelSummary: level.summary,
    dimensions,
    riskMarkers,
    followUpPrompts,
    advancedFollowUpPrompts,
    calculatedAtLabel: formatDate(result?.calculatedAt ?? null, timeZone),
    completedAtLabel: formatDate(assessment.completedAt, timeZone),
    reviewerLabel: '管理员统一查看',
    sourceSummary: result?.summary ?? null,
    foundationalCognitionAlert,
  };
}
