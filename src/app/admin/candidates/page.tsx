import { prisma } from '@/lib/db';
import { CandidateTable, type CandidateTableRow } from '@/components/admin/candidate-table';
import { CreateAssessmentForm } from '@/components/admin/create-assessment-form';
import { LogoutButton } from '@/components/admin/logout-button';
import { requireAdminSession } from '@/lib/admin/server-session';
import { buildAppUrl } from '@/lib/url';

export const dynamic = 'force-dynamic';

const statusRank: Record<string, number> = {
  COMPLETED: 0,
  IN_PROGRESS: 1,
  NOT_STARTED: 2,
};

const statusMeta: Record<
  string,
  {
    label: string;
    tone: CandidateTableRow['statusTone'];
  }
> = {
  COMPLETED: { label: '已完成', tone: 'emerald' },
  IN_PROGRESS: { label: '进行中', tone: 'amber' },
  NOT_STARTED: { label: '未开始', tone: 'neutral' },
};

function formatDate(value: Date | null) {
  if (!value) {
    return '暂无';
  }

  return new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Shanghai',
  }).format(value);
}

export default async function AdminCandidatesPage() {
  await requireAdminSession();

  const assessments = await prisma.assessment.findMany({
    include: {
      candidate: true,
      result: true,
    },
    orderBy: {
      updatedAt: 'desc',
    },
  });

  const rows: CandidateTableRow[] = assessments
    .slice()
    .sort((left, right) => {
      const rankDiff = statusRank[left.status] - statusRank[right.status];
      if (rankDiff !== 0) {
        return rankDiff;
      }

      return right.updatedAt.getTime() - left.updatedAt.getTime();
    })
    .map((assessment) => {
      const meta = statusMeta[assessment.status] ?? statusMeta.NOT_STARTED;

      return {
        assessmentId: assessment.id,
        candidateName: assessment.candidate.name,
        candidateEmail: assessment.candidate.email,
        statusLabel: meta.label,
        statusTone: meta.tone,
        updatedAtLabel: formatDate(assessment.updatedAt),
        createdAtLabel: formatDate(assessment.createdAt),
        completedAtLabel: formatDate(assessment.completedAt),
        levelLabel: assessment.result?.maturityLevel ?? null,
        overallScoreLabel:
          typeof assessment.result?.overallScore === 'number'
            ? `${Math.round(assessment.result.overallScore)}`
            : null,
        candidateAssessmentHref: buildAppUrl(`/assessment/${assessment.token}`),
        reportHref: assessment.status === 'COMPLETED' ? `/reports/${assessment.id}` : null,
      };
    });

  const completedCount = rows.filter((row) => row.reportHref !== null).length;
  const inProgressCount = rows.filter((row) => row.statusLabel === '进行中').length;

  return (
    <main className="min-h-screen bg-page-glow px-6 py-8 text-slate-900 sm:px-8 lg:px-12">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <section className="rounded-[2.25rem] border border-slate-200 bg-white/95 p-8 shadow-soft sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-600">
            内部候选人列表
          </p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-4xl font-semibold tracking-tight text-slate-950">
                候选人状态与报告入口
              </h1>
              <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
                这里用于管理员创建候选人临时测评链接，并统一查看候选人的完成状态和成绩报告。
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 text-sm sm:items-end">
              <LogoutButton />
              <div className="flex flex-wrap gap-3">
                <span className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-slate-600">
                  总计 {rows.length} 人
                </span>
                <span className="rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-emerald-700">
                  已完成 {completedCount} 份
                </span>
                <span className="rounded-full border border-amber-100 bg-amber-50 px-4 py-2 text-amber-700">
                  进行中 {inProgressCount} 份
                </span>
              </div>
            </div>
          </div>
        </section>

        <CreateAssessmentForm />
        <CandidateTable rows={rows} />
      </div>
    </main>
  );
}
