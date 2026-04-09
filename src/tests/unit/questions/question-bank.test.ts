import { describe, expect, it } from 'vitest';

import { questionBank } from '../../../lib/questions/question-bank';

describe('questionBank', () => {
  it('contains 32 scored questions with eight per dimension and four options each', () => {
    expect(questionBank).toHaveLength(32);

    const counts = questionBank.reduce(
      (acc, question) => {
        acc[question.dimension] += 1;
        expect(question.options).toHaveLength(4);
        return acc;
      },
      {
        interest: 0,
        cognition: 0,
        application: 0,
        creation: 0,
      },
    );

    expect(counts).toEqual({
      interest: 8,
      cognition: 8,
      application: 8,
      creation: 8,
    });
  });

  it('covers foundational AI literacy topics in cognition questions', () => {
    const cognitionPrompts = questionBank
      .filter((question) => question.dimension === 'cognition')
      .flatMap((question) => [
        question.prompt,
        ...question.options.map((option) => option.label),
      ]);
    const cognitionText = cognitionPrompts.join('\n');

    [
      'Codex',
      'Gemini',
      'agent',
      'skills',
      'AGENTS.md',
      'RAG',
      'Prompt Engineering',
      'Context Engineering',
      'function calling',
      'embedding',
      'evals',
      'guardrails',
      'fine-tuning',
      'hallucination',
    ].forEach((term) => {
      expect(cognitionText).toContain(term);
    });
  });

  it('does not make the fourth option the best answer for every question', () => {
    const fourthOptionBestCount = questionBank.filter((question) => {
      const maxScore = Math.max(...question.options.map((option) => option.score));
      return question.options[3]?.score === maxScore;
    }).length;
    const nonFourthBestCount = questionBank.length - fourthOptionBestCount;

    expect(nonFourthBestCount).toBeGreaterThanOrEqual(10);
  });

  it('keeps option copy length balanced enough to avoid obvious visual clues', () => {
    const imbalancedQuestions = questionBank
      .map((question) => {
        const optionLengths = question.options.map((option) => option.label.length);
        return {
          id: question.id,
          spread: Math.max(...optionLengths) - Math.min(...optionLengths),
        };
      })
      .filter((question) => question.spread > 28);

    expect(imbalancedQuestions).toEqual([]);
  });
});
