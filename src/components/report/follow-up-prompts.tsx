import type { InterviewerReportViewModel } from '@/lib/reports/build-report';

type FollowUpPromptsProps = {
  report: InterviewerReportViewModel;
};

export function FollowUpPrompts({ report }: FollowUpPromptsProps) {
  return (
    <article
      className="rounded-[2rem] border border-slate-200 bg-white/95 p-8 shadow-soft"
      data-report-follow-ups
    >
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-600">
        追问建议
      </p>
      <h2 className="mt-2 text-2xl font-semibold text-slate-950">
        2-4 个可直接用于面试的追问
      </h2>

      <ol className="mt-6 space-y-4">
        {report.followUpPrompts.map((prompt, index) => (
          <li
            key={prompt}
            className="rounded-3xl border border-slate-200 bg-slate-50 p-5"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              追问 {index + 1}
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-700">{prompt}</p>
          </li>
        ))}
      </ol>
    </article>
  );
}
