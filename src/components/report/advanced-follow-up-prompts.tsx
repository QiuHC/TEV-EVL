import type { InterviewerReportViewModel } from '@/lib/reports/build-report';

type AdvancedFollowUpPromptsProps = {
  report: InterviewerReportViewModel;
};

export function AdvancedFollowUpPrompts({
  report,
}: AdvancedFollowUpPromptsProps) {
  if (report.advancedFollowUpPrompts.length === 0) {
    return null;
  }

  return (
    <article
      className="rounded-[2rem] border border-amber-200 bg-amber-50/95 p-8 shadow-soft"
      data-report-advanced-follow-ups
    >
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-700">
        高难追问
      </p>
      <h2 className="mt-2 text-2xl font-semibold text-slate-950">
        用于验证高分是否真实
      </h2>
      <p className="mt-3 text-sm leading-6 text-slate-700">
        当前候选人达到「AI原住民」等级，建议通过高难追问验证其判断结构、代价意识和迁移能力，
        避免仅因测试时借助 AI 获得高分。
      </p>

      <ol className="mt-6 space-y-4">
        {report.advancedFollowUpPrompts.map((prompt, index) => (
          <li
            key={prompt}
            className="rounded-3xl border border-amber-200 bg-white/80 p-5"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
              高难追问 {index + 1}
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-800">{prompt}</p>
          </li>
        ))}
      </ol>
    </article>
  );
}
