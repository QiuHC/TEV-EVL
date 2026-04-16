import { notFound, redirect } from 'next/navigation';

import {
  AssessmentTokenLookupError,
  getAssessmentByToken,
} from '@/lib/assessment/get-assessment-by-token';

type CompletePageProps = {
  params: Promise<{
    token: string;
  }>;
  searchParams?: Promise<{
    reason?: string;
  }>;
};

export default async function CompletePage({
  params,
  searchParams,
}: CompletePageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const wasTimeoutSubmission = resolvedSearchParams?.reason === 'timeout';

  try {
    const assessment = await getAssessmentByToken(resolvedParams.token);

    if (assessment.status !== 'COMPLETED') {
      redirect(`/assessment/${assessment.token}`);
    }

    return (
      <main className="min-h-screen bg-page-glow px-6 py-8 text-slate-900 sm:px-8 lg:px-12">
        <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-3xl items-center">
          <section className="w-full rounded-[2.25rem] border border-slate-200 bg-white/95 p-8 shadow-soft sm:p-10">
            <p className="text-sm font-semibold tracking-[0.24em] text-blue-600 uppercase">
              提交完成
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950">
              你的测评已完成
            </h1>
            <p className="mt-5 text-base leading-7 text-slate-600">
              {wasTimeoutSubmission
                ? '作答时间已到，系统已经自动提交你当前已完成的答案。招聘团队会在内部查看结果并继续后续流程。'
                : '感谢你的认真作答，答案已经提交完成。招聘团队会在内部查看结果并继续后续流程。'}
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
                <p className="mt-2 text-base font-medium text-slate-900">已提交</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  后续流程
                </p>
                <p className="mt-2 text-base font-medium text-slate-900">
                  等待招聘团队查看
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-900">
              {wasTimeoutSubmission
                ? '本次结果基于你在 10 分钟内已完成的作答生成，并已进入内部评估流程。若后续进入面试环节，面试官会结合这次结果继续做场景化追问。'
                : '你的作答已经进入内部评估流程。若后续进入面试环节，面试官会结合这次结果继续做场景化追问。'}
            </div>
          </section>
        </div>
      </main>
    );
  } catch (error) {
    if (error instanceof AssessmentTokenLookupError) {
      notFound();
    }

    throw error;
  }
}
