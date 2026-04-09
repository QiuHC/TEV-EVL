'use client';

import Link from 'next/link';

export type CandidateTableRow = {
  assessmentId: string;
  candidateName: string;
  candidateEmail: string | null;
  statusLabel: string;
  statusTone: 'neutral' | 'blue' | 'amber' | 'emerald';
  updatedAtLabel: string;
  createdAtLabel: string;
  completedAtLabel: string;
  levelLabel: string | null;
  overallScoreLabel: string | null;
  candidateAssessmentHref: string;
  reportHref: string | null;
};

type CandidateTableProps = {
  rows: CandidateTableRow[];
};

const toneClasses: Record<CandidateTableRow['statusTone'], string> = {
  neutral: 'border-slate-200 bg-slate-50 text-slate-700',
  blue: 'border-blue-100 bg-blue-50 text-blue-700',
  amber: 'border-amber-100 bg-amber-50 text-amber-700',
  emerald: 'border-emerald-100 bg-emerald-50 text-emerald-700',
};

export function CandidateTable({ rows }: CandidateTableProps) {
  async function copyLink(link: string) {
    await navigator.clipboard.writeText(link);
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-[2rem] border border-slate-200 bg-white/95 p-8 shadow-soft">
        <p className="text-lg font-semibold text-slate-950">还没有候选人记录</p>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          先通过上方表单添加候选人，之后这里会显示临时链接、状态、成绩和报告入口。
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white/95 shadow-soft">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50/80">
          <tr className="text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            <th className="px-6 py-4">候选人</th>
            <th className="px-6 py-4">状态</th>
            <th className="px-6 py-4">成绩</th>
            <th className="px-6 py-4">时间</th>
            <th className="px-6 py-4 text-right">操作</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={row.assessmentId} className="align-top">
              <td className="px-6 py-5">
                <p className="text-base font-semibold text-slate-950">{row.candidateName}</p>
                <p className="mt-1 text-sm text-slate-500">{row.candidateEmail ?? '未提供邮箱'}</p>
                <p className="mt-2 break-all rounded-2xl bg-slate-50 px-3 py-2 text-xs text-slate-500">
                  {row.candidateAssessmentHref}
                </p>
              </td>
              <td className="px-6 py-5">
                <span
                  className={[
                    'inline-flex rounded-full border px-3 py-1 text-xs font-medium',
                    toneClasses[row.statusTone],
                  ].join(' ')}
                >
                  {row.statusLabel}
                </span>
              </td>
              <td className="px-6 py-5 text-sm text-slate-600">
                {row.reportHref ? (
                  <div>
                    <p className="font-semibold text-slate-950">
                      {row.levelLabel ?? '暂无等级'}
                    </p>
                    <p className="mt-1 text-slate-500">
                      综合分 {row.overallScoreLabel ?? '暂无'}
                    </p>
                  </div>
                ) : (
                  <span className="text-slate-500">等待完成</span>
                )}
              </td>
              <td className="px-6 py-5 text-sm text-slate-600">
                <p>创建：{row.createdAtLabel}</p>
                <p className="mt-1">完成：{row.completedAtLabel}</p>
                <p className="mt-1 text-xs text-slate-400">更新：{row.updatedAtLabel}</p>
              </td>
              <td className="space-y-2 px-6 py-5 text-right">
                <button
                  type="button"
                  onClick={() => void copyLink(row.candidateAssessmentHref)}
                  className="inline-flex rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  复制链接
                </button>
                {row.reportHref ? (
                  <Link
                    href={row.reportHref}
                    data-report-link={row.assessmentId}
                    aria-label={`查看 ${row.candidateName} 的报告（${row.candidateEmail ?? row.assessmentId}）`}
                    className="inline-flex rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    查看报告
                  </Link>
                ) : (
                  <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-500">
                    等待完成
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
