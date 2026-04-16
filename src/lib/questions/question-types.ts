export const assessmentDimensions = [
  'humanCollaboration',
  'professional',
  'aiCognition',
  'aiThinking',
] as const;

export type AssessmentDimension = (typeof assessmentDimensions)[number];

export const questionOptionScores = [1, 2, 3, 4] as const;

export type QuestionOptionScore = (typeof questionOptionScores)[number];

export type QuestionOption = {
  id: string;
  label: string;
  score: QuestionOptionScore;
};

export type DimensionWeight = {
  dimension: AssessmentDimension;
  weight: number;
};

export const assessmentDimensionSet = new Set<AssessmentDimension>(
  assessmentDimensions,
);

export type CriticalRiskMarkerId =
  | 'blind-trust'
  | 'no-verification'
  | 'no-human-handoff'
  | 'boundary-blindness'
  | 'over-automation'
  | 'no-source-check';

export type CriticalRiskConfig = {
  markerId: CriticalRiskMarkerId;
};

export type QuestionDefinition = {
  id: string;
  dimension: AssessmentDimension;
  prompt: string;
  options: readonly [QuestionOption, QuestionOption, QuestionOption, QuestionOption];
  dimensionWeights: readonly DimensionWeight[];
  criticalRisk?: CriticalRiskConfig;
};

export type QuestionResponseInput = {
  questionId: string;
  selectedOptionId: string;
  // External payloads use 1-based option positions: 1, 2, 3, 4.
  selectedOptionIndex?: number;
};

export type ScoreAssessmentInput = {
  questions?: readonly QuestionDefinition[];
  responses: readonly QuestionResponseInput[];
};

export function buildLatestQuestionResponseMap(
  questions: readonly { id: string }[],
  responses: readonly QuestionResponseInput[],
) {
  const questionIds = new Set(questions.map((question) => question.id));
  const latestResponsesByQuestionId = new Map<string, QuestionResponseInput>();

  for (const response of responses) {
    if (questionIds.has(response.questionId)) {
      latestResponsesByQuestionId.set(response.questionId, response);
    }
  }

  return latestResponsesByQuestionId;
}

export function normalizeDimensionWeights(
  weights: readonly DimensionWeight[] | undefined,
  fallbackDimension: AssessmentDimension,
) {
  const validWeights =
    weights
      ?.filter((weight) => {
        return (
          assessmentDimensionSet.has(weight.dimension) &&
          Number.isFinite(weight.weight) &&
          weight.weight > 0
        );
      }) ?? [];

  const totalWeight = validWeights.reduce(
    (sum, weight) => sum + weight.weight,
    0,
  );

  if (totalWeight <= 0) {
    return [{ dimension: fallbackDimension, weight: 1 }];
  }

  return validWeights.map((weight) => ({
    dimension: weight.dimension,
    weight: weight.weight / totalWeight,
  }));
}

export function resolveQuestionOptionScore(
  question: Pick<QuestionDefinition, 'options'>,
  response: QuestionResponseInput,
) {
  const matchedOption = question.options.find(
    (option) => option.id === response.selectedOptionId,
  );

  if (matchedOption) {
    return matchedOption.score;
  }

  const selectedOptionIndex = response.selectedOptionIndex;
  if (selectedOptionIndex == null || !Number.isInteger(selectedOptionIndex)) {
    return null;
  }

  if (selectedOptionIndex < 1 || selectedOptionIndex > question.options.length) {
    return null;
  }

  return question.options[selectedOptionIndex - 1]?.score ?? null;
}
