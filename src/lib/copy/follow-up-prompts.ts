import {
  assessmentDimensions,
  type AssessmentDimension,
} from '../questions/question-types';
import { maturityLevelByLabel, type MaturityLevelLabel } from './levels';

export const dimensionLabels: Record<AssessmentDimension, string> = {
  interest: '主动性',
  cognition: '认知判断',
  application: '实际应用',
  creation: '流程创造',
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
