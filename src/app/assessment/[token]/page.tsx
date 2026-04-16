import { notFound, redirect } from 'next/navigation';

import { AssessmentShell } from '@/components/assessment/assessment-shell';
import {
  AssessmentTokenLookupError,
  getAssessmentByToken,
} from '@/lib/assessment/get-assessment-by-token';

type AssessmentPageProps = {
  params: Promise<{
    token: string;
  }>;
};

export default async function AssessmentPage({ params }: AssessmentPageProps) {
  const resolvedParams = await params;

  try {
    const assessment = await getAssessmentByToken(resolvedParams.token);

    if (assessment.status === 'COMPLETED') {
      redirect(`/assessment/${assessment.token}/complete`);
    }

    if (assessment.isExpired) {
      return (
        <main className="min-h-screen bg-page-glow px-6 py-8 text-slate-900 sm:px-8 lg:px-12">
          <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-3xl items-center">
            <section className="w-full rounded-[2.25rem] border border-slate-200 bg-white/95 p-8 shadow-soft sm:p-10">
              <p className="text-sm font-semibold tracking-[0.24em] text-rose-600 uppercase">
                链接已失效
              </p>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950">
                这个测评链接已过期
              </h1>
              <p className="mt-5 text-base leading-7 text-slate-600">
                为了保护测评结果和候选人信息，临时链接只在限定时间内有效。请联系招聘团队重新获取新的测评链接。
              </p>
            </section>
          </div>
        </main>
      );
    }

    return (
      <AssessmentShell
        token={assessment.token}
        candidateName={assessment.candidate.name}
        initialStatus={assessment.status}
        initialStartedAt={assessment.startedAt?.toISOString() ?? null}
      />
    );
  } catch (error) {
    if (error instanceof AssessmentTokenLookupError) {
      notFound();
    }

    throw error;
  }
}
