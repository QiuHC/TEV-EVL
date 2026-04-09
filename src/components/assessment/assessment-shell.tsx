'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

import { questionBank } from '@/lib/questions/question-bank';
import type { AssessmentStatus } from '@/lib/assessment/status';
import type { QuestionDefinition } from '@/lib/questions/question-types';

import { ProgressHeader } from './progress-header';
import { QuestionCard } from './question-card';
import { StageTransition } from './stage-transition';

type AssessmentResponseDraft = {
  questionId: string;
  selectedOptionId: string;
  selectedOptionLabel: string;
  selectedOptionIndex: number;
  scorePlaceholder: number;
};

type AssessmentShellProps = {
  token: string;
  candidateName: string;
  initialStatus: AssessmentStatus;
  questions?: readonly QuestionDefinition[];
};

const stageMeta = [
  {
    label: '第 1 阶段 · 主动性',
    description: '先关注候选人对 AI 的兴趣、习惯和使用动机。',
  },
  {
    label: '第 2 阶段 · 认知判断',
    description: '继续看候选人如何理解 AI 工具、代理和边界。',
  },
  {
    label: '第 3 阶段 · 实际应用',
    description: '进入落地场景，判断是否能把 AI 变成稳定协作方式。',
  },
  {
    label: '第 4 阶段 · 流程创造',
    description: '最后看候选人是否能把个人做法沉淀成流程和规范。',
  },
] as const;

function getStageIndex(questionIndex: number) {
  return Math.min(Math.floor(questionIndex / 8), stageMeta.length - 1);
}

export function AssessmentShell({
  token,
  candidateName,
  initialStatus,
  questions = questionBank,
}: AssessmentShellProps) {
  const router = useRouter();
  const [started, setStarted] = useState(initialStatus !== 'NOT_STARTED');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [pendingSelectionId, setPendingSelectionId] = useState<string | undefined>();
  const [responses, setResponses] = useState<AssessmentResponseDraft[]>([]);
  const [stageTransitionLabel, setStageTransitionLabel] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current != null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function startAssessment() {
    setErrorMessage(null);
    try {
      const response = await fetch(`/api/assessments/${token}/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('start-failed');
      }

      setStarted(true);
    } catch {
      setErrorMessage('开始测评失败，请稍后刷新页面重试。');
    }
  }

  function upsertResponse(nextResponse: AssessmentResponseDraft) {
    setResponses((current) => {
      const existingIndex = current.findIndex(
        (response) => response.questionId === nextResponse.questionId,
      );

      if (existingIndex >= 0) {
        const next = [...current];
        next[existingIndex] = nextResponse;
        return next;
      }

      return [...current, nextResponse];
    });
  }

  async function submitResponses(finalResponses: AssessmentResponseDraft[]) {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch(`/api/assessments/${token}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          assessmentToken: token,
          responses: finalResponses,
        }),
      });

      if (response.status === 409) {
        router.push(`/assessment/${token}/complete`);
        router.refresh();
        return;
      }

      if (response.status === 400) {
        throw new Error('submit-invalid');
      }

      if (!response.ok) {
        throw new Error('submit-failed');
      }

      router.push(`/assessment/${token}/complete`);
      router.refresh();
    } catch (error) {
      setIsSubmitting(false);
      setPendingSelectionId(undefined);
      if (error instanceof Error && error.message === 'submit-invalid') {
        setErrorMessage('提交内容校验失败，请刷新页面后重新作答。');
        return;
      }

      setErrorMessage('提交失败，请检查网络后重新尝试。');
    }
  }

  function handleSelect(question: QuestionDefinition, optionIndex: number) {
    if (isSubmitting || stageTransitionLabel || pendingSelectionId) {
      return;
    }

    const option = question.options[optionIndex - 1];
    if (!option) {
      return;
    }

    const nextResponse: AssessmentResponseDraft = {
      questionId: question.id,
      selectedOptionId: option.id,
      selectedOptionLabel: option.label,
      selectedOptionIndex: optionIndex,
      scorePlaceholder: option.score,
    };

    setPendingSelectionId(option.id);
    upsertResponse(nextResponse);

    if (currentIndex === questions.length - 1) {
      void submitResponses([
        ...responses.filter((response) => response.questionId !== question.id),
        nextResponse,
      ]);
      return;
    }

    const nextIndex = currentIndex + 1;
    const nextStageIndex = getStageIndex(nextIndex);
    const currentStageIndex = getStageIndex(currentIndex);
    const shouldTransition = nextStageIndex !== currentStageIndex;

    if (shouldTransition) {
      setStageTransitionLabel(stageMeta[nextStageIndex]?.label ?? '下一阶段');
      if (timerRef.current != null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setStageTransitionLabel(null);
        setCurrentIndex(nextIndex);
        setPendingSelectionId(undefined);
      }, 900);
      return;
    }

    if (timerRef.current != null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCurrentIndex(nextIndex);
      setPendingSelectionId(undefined);
    }, 180);
  }

  function handleGoBack() {
    if (currentIndex === 0 || isSubmitting || stageTransitionLabel || pendingSelectionId) {
      return;
    }

    if (timerRef.current != null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setErrorMessage(null);
    setCurrentIndex((index) => Math.max(index - 1, 0));
  }

  const currentQuestion = questions[currentIndex];
  const currentStageIndex = getStageIndex(currentIndex);
  const currentStage = stageMeta[currentStageIndex];
  const questionNumber = currentIndex + 1;
  const savedResponse = currentQuestion
    ? responses.find((response) => response.questionId === currentQuestion.id)
    : undefined;
  const selectedOptionId = pendingSelectionId ?? savedResponse?.selectedOptionId;

  if (!started) {
    return (
      <main className="min-h-screen bg-page-glow px-6 py-8 text-slate-900 sm:px-8 lg:px-12">
        <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-5xl items-center">
          <section className="grid w-full gap-6 rounded-[2.25rem] border border-slate-200 bg-white/95 p-8 shadow-soft lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <p className="text-sm font-semibold tracking-[0.24em] text-blue-600 uppercase">
                候选人测评
              </p>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                {candidateName}，欢迎开始你的 AI 能力测评
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">
                这份问卷共有 32 题，采用单题向导方式进行。每题都是单选，答完一题会自动进入下一题，
                中间会在每 8 题切换一次阶段。
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => void startAssessment()}
                  className="rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                >
                  开始测评
                </button>
                <p className="self-center text-sm text-slate-500">
                  预计用时 12 到 15 分钟
                </p>
              </div>

              {errorMessage ? (
                <p className="mt-4 text-sm text-rose-600">{errorMessage}</p>
              ) : null}
            </div>

            <aside className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-6">
              <p className="text-sm font-semibold text-slate-950">填写说明</p>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
                <li>• 保持真实选择即可，不需要追求“标准答案”。</li>
                <li>• 所有文案和题目都采用中文，便于直接阅读。</li>
                <li>• 每个阶段结束时会有短暂的过渡提示。</li>
              </ul>
            </aside>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-page-glow px-6 py-6 text-slate-900 sm:px-8 lg:px-12">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-5xl flex-col gap-5">
        <ProgressHeader
          questionIndex={questionNumber}
          totalQuestions={questions.length}
          stageLabel={currentStage.label}
          stageIndex={currentStageIndex + 1}
          stageTotal={stageMeta.length}
        />

        <div className="relative flex-1">
          {currentQuestion ? (
            <QuestionCard
              question={currentQuestion}
              stageLabel={currentStage.label}
              selectedOptionId={selectedOptionId}
              disabled={
                isSubmitting ||
                stageTransitionLabel !== null ||
                pendingSelectionId !== undefined
              }
              onSelect={handleSelect}
            />
          ) : null}

          {stageTransitionLabel ? (
            <StageTransition
              stageLabel={stageTransitionLabel}
              description={
                stageMeta[currentStageIndex + 1]?.description ?? '准备进入下一组题目。'
              }
            />
          ) : null}
        </div>

        {errorMessage ? (
          <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {errorMessage}
          </p>
        ) : null}

        <footer className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
          <div className="flex flex-wrap items-center gap-3">
            <span>候选人：{candidateName}</span>
            {currentIndex > 0 ? (
              <button
                type="button"
                onClick={handleGoBack}
                disabled={isSubmitting || stageTransitionLabel !== null || pendingSelectionId !== undefined}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                返回上一题
              </button>
            ) : null}
          </div>
          <span>{isSubmitting ? '正在提交答案，请稍候…' : '答题后会自动进入下一题，可随时返回修改'}</span>
        </footer>
      </div>
    </main>
  );
}
