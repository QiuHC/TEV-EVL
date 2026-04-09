import type { InterviewerReportViewModel } from '@/lib/reports/build-report';

type DimensionGridProps = {
  report: InterviewerReportViewModel;
};

export function DimensionGrid({ report }: DimensionGridProps) {
  return (
    <section
      className="rounded-[2rem] border border-slate-200 bg-white/95 p-8 shadow-soft"
      data-report-dimensions
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-600">
            四维结果
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950">
            维度结果按卡片查看，避免长文阅读
          </h2>
        </div>
        <p className="text-sm text-slate-500">候选人：{report.candidateEmail ?? '未提供邮箱'}</p>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-4">
        {report.dimensions.map((dimension) => (
          <article
            key={dimension.key}
            className="rounded-3xl border border-slate-200 bg-slate-50 p-5 transition hover:-translate-y-0.5"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
              {dimension.label}
            </p>
            <div className="mt-3 flex items-end justify-between gap-3">
              <h3 className="text-3xl font-semibold text-slate-950">{dimension.score}</h3>
              <span className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                {dimension.statusLabel}
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-600">{dimension.note}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
