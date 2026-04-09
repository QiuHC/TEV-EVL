'use client';

type StageTransitionProps = {
  stageLabel: string;
  description: string;
};

export function StageTransition({
  stageLabel,
  description,
}: StageTransitionProps) {
  return (
    <div
      className="absolute inset-0 z-20 flex items-center justify-center rounded-[2rem] bg-white/90 px-6 text-center backdrop-blur-sm"
      data-stage-transition
      aria-live="polite"
    >
      <div className="max-w-md">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-600">
          阶段切换
        </p>
        <h3 className="mt-3 text-2xl font-semibold text-slate-950">{stageLabel}</h3>
        <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
      </div>
    </div>
  );
}
