import type { InterviewerReportViewModel } from '@/lib/reports/build-report';

type RiskTagsProps = {
  report: InterviewerReportViewModel;
};

function severityLabel(severity: 'medium' | 'high') {
  return severity === 'high' ? '高风险' : '需关注';
}

export function RiskTags({ report }: RiskTagsProps) {
  return (
    <article
      className="rounded-[2rem] border border-slate-200 bg-white/95 p-8 shadow-soft"
      data-report-risks
    >
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-600">
        风险标记
      </p>
      <h2 className="mt-2 text-2xl font-semibold text-slate-950">
        面试时优先核实这些信号
      </h2>

      {report.riskMarkers.length > 0 ? (
        <div className="mt-6 space-y-4">
          {report.riskMarkers.map((marker) => (
            <div
              key={`${marker.label}-${marker.questionPrompt}`}
              className="rounded-3xl border border-rose-200 bg-rose-50/80 p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-rose-950">{marker.label}</h3>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-200">
                  {severityLabel(marker.severity)}
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-rose-900/80">{marker.description}</p>
              <p className="mt-3 text-sm leading-6 text-rose-950">
                追问方向：{marker.questionPrompt}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm leading-6 text-slate-600">
          当前没有明显高风险信号，建议把重点放在稳定性、边界和协作习惯上。
        </p>
      )}
    </article>
  );
}
