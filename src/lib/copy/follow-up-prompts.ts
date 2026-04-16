import {
  assessmentDimensions,
  type AssessmentDimension,
} from '../questions/question-types';
import { maturityLevelByLabel, type MaturityLevelLabel } from './levels';

export const dimensionLabels: Record<AssessmentDimension, string> = {
  humanCollaboration: '人机协作能力',
  professional: '专业能力',
  aiCognition: 'AI认知能力',
  aiThinking: 'AI思维能力',
};

type RiskMarkerInput = {
  label: string;
  questionPrompt: string;
};

type BuildFollowUpPromptsInput = {
  maturityLevel: MaturityLevelLabel | null;
  riskMarkers: readonly RiskMarkerInput[];
  dimensionScores: Record<AssessmentDimension, number>;
  limit?: number;
};

type BuildAdvancedFollowUpPromptsInput = {
  maturityLevel: MaturityLevelLabel | null;
  limit?: number;
};

function getWeakestDimension(dimensionScores: Record<AssessmentDimension, number>) {
  return assessmentDimensions.reduce((lowest, dimension) => {
    return dimensionScores[dimension] < dimensionScores[lowest] ? dimension : lowest;
  }, assessmentDimensions[0]);
}

function uniquePrompts(prompts: readonly string[]) {
  return Array.from(new Set(prompts.filter((prompt) => prompt.trim().length > 0)));
}

export function buildFollowUpPrompts(input: BuildFollowUpPromptsInput) {
  const resolvedLevel = input.maturityLevel ?? 'AI观察者';
  const level = maturityLevelByLabel.get(resolvedLevel);
  const weakestDimension = getWeakestDimension(input.dimensionScores);
  const prompts: string[] = [];

  if (input.riskMarkers.length > 0) {
    const firstRisk = input.riskMarkers[0];
    prompts.push(
      `请围绕「${firstRisk?.label ?? '风险信号'}」追问候选人：在真实工作里会如何识别、规避或升级这类问题？`,
    );
  }

  prompts.push(
    '请让候选人举一个最近真实使用 AI 的场景，并按“输入、验证、修正、交付”四步讲清楚。',
  );
  prompts.push(
    `请围绕「${dimensionLabels[weakestDimension]}」追问：候选人如何把这项能力做成稳定习惯，而不是一次性尝试？`,
  );
  prompts.push(
    '如果放到汽车门店售后或服务管理场景，请追问候选人会如何用 AI 优化客户沟通、工单整理、返修原因分析或门店周报。',
  );

  if ((level?.rank ?? 1) >= 4) {
    prompts.push(
      '请让候选人说明自己如何把个人做法沉淀成团队能复用的流程、模板或规范。',
    );
  } else {
    prompts.push(
      '请追问候选人当 AI 输出与事实不一致时，会如何核验、回退并请求人工确认。',
    );
  }

  return uniquePrompts(prompts).slice(0, input.limit ?? 4);
}

export function buildAdvancedFollowUpPrompts(
  input: BuildAdvancedFollowUpPromptsInput,
) {
  if (input.maturityLevel !== 'AI原住民') {
    return [];
  }

  const prompts = [
    '请让候选人举一个“已经明显提效，但仍然决定不继续扩大自动化”的真实场景，并说明他当时优先控制的代价是什么。',
    '请追问候选人：如果把自己当前最有效的一套 AI 用法交给团队里经验最少的人，最容易先失真的环节是什么？为什么不是别的环节？',
    '请让候选人现场拆解一个陌生业务任务，说明哪些部分会先交给 AI，哪些部分必须保留人工判断，以及这样分工背后的依据。',
    '请追问候选人：当两个方案都合理时，他通常先排什么优先级，例如速度、解释性、错误代价、覆盖范围，为什么？',
  ];

  return uniquePrompts(prompts).slice(0, input.limit ?? 3);
}
