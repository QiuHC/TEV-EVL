import {
  buildLatestQuestionResponseMap,
  type CriticalRiskMarkerId,
  type QuestionDefinition,
  type QuestionResponseInput,
  resolveQuestionOptionScore,
} from '../questions/question-types';

export const criticalRiskCatalog: Record<
  CriticalRiskMarkerId,
  {
    label: string;
    description: string;
    severity: 'medium' | 'high';
  }
> = {
  'blind-trust': {
    label: '盲目信任 AI 输出',
    description: '候选人倾向于看到结果就直接采用，缺少基本判断。',
    severity: 'high',
  },
  'no-verification': {
    label: '验证意识不足',
    description: '候选人对关键事实、来源或数据缺少复核习惯。',
    severity: 'high',
  },
  'no-human-handoff': {
    label: '缺少人工接管意识',
    description: '候选人不容易意识到高风险场景需要人工确认。',
    severity: 'high',
  },
  'boundary-blindness': {
    label: '边界意识不足',
    description: '候选人未能清晰识别隐私、合规或发布边界。',
    severity: 'high',
  },
  'over-automation': {
    label: '过度自动化倾向',
    description: '候选人过早把流程交给 AI，而缺少检查点设计。',
    severity: 'medium',
  },
  'no-source-check': {
    label: '缺少来源核验',
    description: '候选人习惯直接使用 AI 生成结论，而不检查来源或假设。',
    severity: 'high',
  },
};

export type CriticalRiskMarker = {
  markerId: CriticalRiskMarkerId;
  label: string;
  description: string;
  severity: 'medium' | 'high';
  questionId: string;
  questionPrompt: string;
};

export function calculateCriticalRiskSeverityScore(
  markers: readonly CriticalRiskMarker[],
) {
  return markers.reduce(
    (sum, marker) => sum + (marker.severity === 'high' ? 2 : 1),
    0,
  );
}

export function detectCriticalRisks(
  questions: readonly QuestionDefinition[],
  responses: readonly QuestionResponseInput[],
) {
  const questionById = new Map(
    questions.map((question) => [question.id, question]),
  );
  const latestResponsesByQuestionId = buildLatestQuestionResponseMap(
    questions,
    responses,
  );
  const markers: CriticalRiskMarker[] = [];

  for (const [questionId, response] of latestResponsesByQuestionId.entries()) {
    const question = questionById.get(questionId);
    if (!question?.criticalRisk) {
      continue;
    }

    const optionScore = resolveQuestionOptionScore(question, response);
    if (optionScore == null || optionScore > 2) {
      continue;
    }

    const riskDefinition = criticalRiskCatalog[question.criticalRisk.markerId];

    markers.push({
      markerId: question.criticalRisk.markerId,
      label: riskDefinition.label,
      description: riskDefinition.description,
      severity: riskDefinition.severity,
      questionId: question.id,
      questionPrompt: question.prompt,
    });
  }

  return markers;
}
