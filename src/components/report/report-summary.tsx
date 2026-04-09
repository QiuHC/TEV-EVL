import type { InterviewerReportViewModel } from '@/lib/reports/build-report';

type ReportSummaryProps = {
  report: InterviewerReportViewModel;
};

export function ReportSummary({ report }: ReportSummaryProps) {
  return (
    <header className="rounded-[2.25rem] border border-slate-200 bg-white/95 p-8 shadow-soft backdrop-blur sm:p-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-600">
            面试官评审报告
          </p>
          <p className="mt-4 text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
            综合判断
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
            {report.judgmentHeadline}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
            {report.judgmentSummary}
          </p>
        </div>

        <div className="flex flex-col items-end gap-2 text-sm text-slate-500">
          <span className="rounded-full border border-blue-100 bg-blue-50 px-4 py-1 font-medium text-blue-700">
            {report.statusLabel}
          </span>
          <span>查看权限：{report.reviewerLabel}</span>
          <span>报告时间：{report.calculatedAtLabel}</span>
        </div>
      </div>

      {report.foundationalCognitionAlert ? (
        <div className="mt-6 rounded-3xl border border-amber-200 bg-amber-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-700">
            认知特殊判定
          </p>
          <h2 className="mt-2 text-xl font-semibold text-amber-950">
            {report.foundationalCognitionAlert.title}
          </h2>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-amber-900">
            {report.foundationalCognitionAlert.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <section className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
            等级
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-slate-950">
            {report.maturityLevelLabel}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">{report.levelSummary}</p>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
            置信度
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-slate-950">
            {report.confidenceLabel}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            当前置信度为内部参考值，适合和面试追问一起看。
          </p>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
            总分
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-slate-950">
            {report.overallScoreLabel}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            完成时间 {report.completedAtLabel}，适合配合结果页快速复盘。
          </p>
        </section>
      </div>
    </header>
  );
}
