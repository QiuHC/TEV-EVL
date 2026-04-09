import { z } from 'zod';

import { questionBank } from '@/lib/questions/question-bank';

const trimmedText = z.string().trim().min(1);
const optionalTrimmedEmail = z.preprocess((value) => {
  if (typeof value !== 'string') {
    return value;
  }

  const normalized = value.trim();
  return normalized.length > 0 ? normalized : undefined;
}, z.string().email().max(254).optional());

export const assessmentQuestionResponseSchema = z.object({
  questionId: trimmedText.max(120),
  selectedOptionId: trimmedText.max(120),
  selectedOptionLabel: z.string().trim().min(1).max(500).optional(),
  selectedOptionIndex: z.number().int().min(1).max(4).optional(),
  scorePlaceholder: z.number().optional(),
});

export const saveResponseSetSchema = z
  .object({
    assessmentToken: trimmedText.max(200),
    responses: z.array(assessmentQuestionResponseSchema).length(32),
  })
  .superRefine((payload, ctx) => {
    const questionById = new Map(questionBank.map((question) => [question.id, question]));
    const seenQuestionIds = new Set<string>();

    payload.responses.forEach((response, index) => {
      const question = questionById.get(response.questionId);
      if (!question) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Unknown questionId: ${response.questionId}`,
          path: ['responses', index, 'questionId'],
        });
        return;
      }

      const selectedOption = question.options.find(
        (option) => option.id === response.selectedOptionId,
      );
      if (!selectedOption) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Invalid selectedOptionId for ${response.questionId}`,
          path: ['responses', index, 'selectedOptionId'],
        });
      }

      if (seenQuestionIds.has(response.questionId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Duplicate questionId: ${response.questionId}`,
          path: ['responses', index, 'questionId'],
        });
        return;
      }

      seenQuestionIds.add(response.questionId);
    });
  });

export const createAssessmentSchema = z.object({
  candidateName: trimmedText.max(120),
  candidateEmail: optionalTrimmedEmail,
  internalReviewerName: z.string().trim().min(1).max(120).optional(),
  internalReviewerEmail: optionalTrimmedEmail,
});

export type AssessmentQuestionResponseInput = z.infer<
  typeof assessmentQuestionResponseSchema
>;
export type SaveResponseSetInput = z.infer<typeof saveResponseSetSchema>;
export type CreateAssessmentInput = z.infer<typeof createAssessmentSchema>;
