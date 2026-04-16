'use client';

type ProgressHeaderProps = {
  questionIndex: number;
  totalQuestions: number;
  stageLabel: string;
  stageIndex: number;
  stageTotal: number;
  remainingSeconds?: number | null;
};

export function ProgressHeader({
  questionIndex,
  totalQuestions,
  stageLabel,
  stageIndex,
  stageTotal,
  remainingSeconds = null,
}: ProgressHeaderProps) {
  const progress = Math.min(questionIndex / totalQuestions, 1);
  const answeredQuestions = Math.max(questionIndex - 1, 0);
  const remainingQuestions = Math.max(totalQuestions - answeredQuestions, 0);
  const estimatedTotalMinutes = 12;
  const remainingMinutes = Math.max(
    1,
    Math.ceil((remainingQuestions / totalQuestions) * estimatedTotalMinutes),
  );
  const hasCountdown = remainingSeconds != null;
  const safeRemainingSeconds = Math.max(remainingSeconds ?? 0, 0);
  const countdownMinutes = Math.floor(safeRemainingSeconds / 60);
  const countdownSeconds = safeRemainingSeconds % 60;
  const countdownLabel = `${countdownMinutes}:${countdownSeconds
    .toString()
    .padStart(2, '0')}`;
  const isUrgent = hasCountdown && safeRemainingSeconds <= 60;

  return (
    <header
      className="rounded-[1.75rem] border border-slate-200 bg-white/95 px-5 py-4 shadow-sm backdrop-blur"
      data-progress-header
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-600">
            评估进度
          </p>
          <h2 className="mt-1 text-lg font-semibold text-slate-950">
            {questionIndex} / {totalQuestions}
          </h2>
        </div>

        <div className="text-right text-sm text-slate-500">
          <p>
            {stageIndex} / {stageTotal} 阶段 · {stageLabel}
          </p>
          <p className={`mt-1 ${isUrgent ? 'font-semibold text-rose-600' : ''}`}>
            {hasCountdown ? `剩余作答时间 ${countdownLabel}` : `预计还需约 ${remainingMinutes} 分钟`}
          </p>
        </div>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-blue-600 transition-all duration-300"
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
        <span>已完成 {questionIndex} 题</span>
        <span>还剩 {remainingQuestions} 题</span>
      </div>
    </header>
  );
}
