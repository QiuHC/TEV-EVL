'use client';

import type { QuestionDefinition } from '@/lib/questions/question-types';

type QuestionCardProps = {
  question: QuestionDefinition;
  stageLabel: string;
  selectedOptionId?: string;
  disabled?: boolean;
  onSelect: (question: QuestionDefinition, optionIndex: number) => void;
};

export function QuestionCard({
  question,
  stageLabel,
  selectedOptionId,
  disabled = false,
  onSelect,
}: QuestionCardProps) {
  return (
    <section
      className="rounded-[2rem] border border-slate-200 bg-white/95 p-6 shadow-soft sm:p-8"
      data-question-id={question.id}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-600">
            {stageLabel}
          </p>
          <h3 className="mt-3 text-2xl font-semibold leading-tight text-slate-950 sm:text-[2rem]">
            {question.prompt}
          </h3>
        </div>

        <span className="rounded-full border border-blue-100 bg-blue-50 px-4 py-1 text-sm font-medium text-blue-700">
          单选题
        </span>
      </div>

      <div className="mt-8 grid gap-3">
        {question.options.map((option, index) => {
          const isSelected = selectedOptionId === option.id;

          return (
            <button
              key={option.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(question, index + 1)}
              className={[
                'group w-full rounded-2xl border px-4 py-4 text-left transition-all duration-200',
                'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
                isSelected
                  ? 'border-blue-600 bg-blue-50 shadow-sm'
                  : 'border-slate-200 bg-slate-50/80 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white',
                disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer',
              ].join(' ')}
              data-option-index={index + 1}
            >
              <div className="flex items-start gap-3">
                <span
                  className={[
                    'mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold',
                    isSelected
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-slate-500 ring-1 ring-inset ring-slate-200',
                  ].join(' ')}
                >
                  {index + 1}
                </span>
                <div>
                  <p className="text-base leading-7 text-slate-800">{option.label}</p>
                  <p className="mt-1 text-xs text-slate-500">选择后会自动进入下一题</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
