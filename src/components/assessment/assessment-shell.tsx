'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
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
  initialStartedAt: string | null;
  questions?: readonly QuestionDefinition[];
};

const assessmentDurationSeconds = 10 * 60;

const stageMeta = [
  {
    label: '第 1 阶段 · 人机协作能力',
    description: '先看候选人是否理解提示、工具调用、RAG 与 Agent 的落地方式。',
  },
  {
    label: '第 2 阶段 · 专业能力',
    description: '继续验证候选人对架构、数据处理、工具链与业务建模的基本功。',
  },
  {
    label: '第 3 阶段 · AI认知能力',
    description: '再看候选人对模型边界、合规、安全与技术趋势的理解深度。',
  },
  {
    label: '第 4 阶段 · AI思维能力',
    description: '最后判断候选人是否具备拆解需求、系统取舍与风险预判的思维。',
  },
] as const;

function getStageIndex(questionIndex: number) {
  if (questionIndex < 8) {
    return 0;
  }
  if (questionIndex < 16) {
    return 1;
  }
  if (questionIndex < 24) {
    return 2;
  }
  return 3;
}

export function AssessmentShell({
  token,
  candidateName,
  initialStatus,
  initialStartedAt,
  questions = questionBank,
}: AssessmentShellProps) {
  const router = useRouter();
  const [started, setStarted] = useState(initialStatus !== 'NOT_STARTED');
  const [startedAt, setStartedAt] = useState<string | null>(initialStartedAt);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [pendingSelectionId, setPendingSelectionId] = useState<string | undefined>();
  const [responses, setResponses] = useState<AssessmentResponseDraft[]>([]);
  const [stageTransitionLabel, setStageTransitionLabel] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(assessmentDurationSeconds);
  const transitionTimerRef = useRef<number | null>(null);
  const countdownIntervalRef = useRef<number | null>(null);
  const hasTimedOutRef = useRef(false);

  const submitResponses = useCallback(async (
    finalResponses: AssessmentResponseDraft[],
    options?: {
      reason?: 'manual' | 'timeout';
      timeoutMessage?: string;
    },
  ) => {
    setIsSubmitting(true);
    setErrorMessage(
      options?.reason === 'timeout'
        ? options.timeoutMessage ?? '作答时间已到，系统正在提交你当前已完成的答案。'
        : null,
    );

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
        router.push(
          options?.reason === 'timeout'
            ? `/assessment/${token}/complete?reason=timeout`
            : `/assessment/${token}/complete`,
        );
        router.refresh();
        return;
      }

      if (response.status === 400) {
        throw new Error('submit-invalid');
      }

      if (!response.ok) {
        throw new Error('submit-failed');
      }

      router.push(
        options?.reason === 'timeout'
          ? `/assessment/${token}/complete?reason=timeout`
          : `/assessment/${token}/complete`,
      );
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
  }, [router, token]);

  useEffect(() => {
    if (!started || !startedAt || isSubmitting) {
      return;
    }

    const startedAtMs = new Date(startedAt).getTime();
    if (Number.isNaN(startedAtMs)) {
      return;
    }

    const updateRemainingSeconds = () => {
      const elapsedSeconds = Math.floor((Date.now() - startedAtMs) / 1000);
      const nextRemainingSeconds = Math.max(
        assessmentDurationSeconds - elapsedSeconds,
        0,
      );
      setRemainingSeconds(nextRemainingSeconds);

      if (nextRemainingSeconds > 0 || hasTimedOutRef.current || isSubmitting) {
        return;
      }

      hasTimedOutRef.current = true;
      setErrorMessage('作答时间已到，系统正在提交你当前已完成的答案。');
      void submitResponses(responses, {
        reason: 'timeout',
        timeoutMessage: '作答时间已到，系统已自动提交你当前已完成的答案。',
      });
    };

    updateRemainingSeconds();
    countdownIntervalRef.current = window.setInterval(updateRemainingSeconds, 1000);

    return () => {
      if (countdownIntervalRef.current != null) {
        window.clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }
    };
  }, [started, startedAt, isSubmitting, responses, submitResponses]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current != null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      if (countdownIntervalRef.current != null) {
        window.clearInterval(countdownIntervalRef.current);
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

      const data = (await response.json()) as {
        startedAt?: string | null;
      };

      hasTimedOutRef.current = false;
      setStartedAt(
        typeof data?.startedAt === 'string' ? data.startedAt : new Date().toISOString(),
      );
      setRemainingSeconds(assessmentDurationSeconds);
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
      if (transitionTimerRef.current != null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      transitionTimerRef.current = window.setTimeout(() => {
        setStageTransitionLabel(null);
        setCurrentIndex(nextIndex);
        setPendingSelectionId(undefined);
      }, 900);
      return;
    }

    if (transitionTimerRef.current != null) {
      window.clearTimeout(transitionTimerRef.current);
    }
    transitionTimerRef.current = window.setTimeout(() => {
      setCurrentIndex(nextIndex);
      setPendingSelectionId(undefined);
    }, 180);
  }

  function handleGoBack() {
    if (currentIndex === 0 || isSubmitting || stageTransitionLabel || pendingSelectionId) {
      return;
    }

    if (transitionTimerRef.current != null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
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
                中间会在每 8 题切换一次阶段。开始作答后需要在 10 分钟内完成，超时会自动提交当前已答内容。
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
                  总作答时间 10 分钟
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
          remainingSeconds={remainingSeconds}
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
