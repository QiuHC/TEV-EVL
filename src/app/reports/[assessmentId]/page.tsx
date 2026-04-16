import { notFound } from 'next/navigation';

import { prisma } from '@/lib/db';
import { buildReport } from '@/lib/reports/build-report';
import { ReportSummary } from '@/components/report/report-summary';
import { DimensionGrid } from '@/components/report/dimension-grid';
import { RiskTags } from '@/components/report/risk-tags';
import { FollowUpPrompts } from '@/components/report/follow-up-prompts';
import { AdvancedFollowUpPrompts } from '@/components/report/advanced-follow-up-prompts';
import { requireAdminSession } from '@/lib/admin/server-session';

type ReportPageProps = {
  params: Promise<{
    assessmentId: string;
  }>;
};

export default async function ReportPage({ params }: ReportPageProps) {
  await requireAdminSession();

  const { assessmentId } = await params;
  const assessment = await prisma.assessment.findUnique({
    where: { id: assessmentId },
    include: {
      candidate: true,
      responses: true,
      result: true,
    },
  });

  if (!assessment) {
    notFound();
  }

  if (assessment.status !== 'COMPLETED' || assessment.result == null) {
    return (
      <main className="min-h-screen bg-page-glow px-6 py-8 text-slate-900 sm:px-8 lg:px-12">
        <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-4xl items-center">
          <section className="w-full rounded-[2.25rem] border border-slate-200 bg-white/95 p-8 shadow-soft sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-600">
              面试官评审入口
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950">
              报告尚未生成
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">
              当前候选人的测评还未完成，系统暂时不会生成正式报告。请在候选人完成 32 题问卷后，再从内部候选人列表进入结果页。
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  候选人
                </p>
                <p className="mt-2 text-base font-medium text-slate-900">
                  {assessment.candidate.name}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  当前状态
                </p>
                <p className="mt-2 text-base font-medium text-slate-900">
                  {assessment.status === 'NOT_STARTED' ? '未开始' : '进行中'}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  说明
                </p>
                <p className="mt-2 text-base font-medium text-slate-900">
                  等待完成后生成
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>
    );
  }

  const report = buildReport(assessment);

  return (
    <main
      className="min-h-screen bg-page-glow px-6 py-8 text-slate-900 sm:px-8 lg:px-12"
      data-report-shell
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <ReportSummary report={report} />
        <DimensionGrid report={report} />
        <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <RiskTags report={report} />
          <FollowUpPrompts report={report} />
        </section>
        <AdvancedFollowUpPrompts report={report} />
      </div>
    </main>
  );
}
