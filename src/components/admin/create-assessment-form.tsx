'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

type CreatedAssessment = {
  candidate: {
    name: string;
    email: string | null;
  };
  candidateAssessmentUrl: string;
};

export function CreateAssessmentForm() {
  const router = useRouter();
  const [createdAssessment, setCreatedAssessment] =
    useState<CreatedAssessment | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [copied, setCopied] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setCopied(false);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const response = await fetch('/api/admin/assessments/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        candidateName: formData.get('candidateName'),
        candidateEmail: formData.get('candidateEmail'),
      }),
    });

    if (!response.ok) {
      setError(response.status === 401 ? '登录已过期，请重新登录。' : '创建失败，请检查输入。');
      return;
    }

    const created = (await response.json()) as CreatedAssessment;
    setCreatedAssessment(created);
    form.reset();
    startTransition(() => router.refresh());
  }

  async function copyAssessmentUrl() {
    if (!createdAssessment) {
      return;
    }

    await navigator.clipboard.writeText(createdAssessment.candidateAssessmentUrl);
    setCopied(true);
  }

  return (
    <section className="rounded-[2.25rem] border border-slate-200 bg-white/95 p-8 shadow-soft sm:p-10">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-600">
        创建候选人
      </p>
      <div className="mt-4 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-slate-950">
            生成临时测评链接
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            填写候选人信息后，系统会生成一个带有效期的问卷链接。你可以复制后通过任意渠道发送给候选人。
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            候选人姓名
            <input
              name="candidateName"
              required
              maxLength={120}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-950 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
              placeholder="例如：张三"
            />
          </label>

          <label className="grid gap-2 text-sm font-medium text-slate-700">
            候选人邮箱（可选）
            <input
              name="candidateEmail"
              type="email"
              maxLength={254}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-950 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
              placeholder="candidate@example.com"
            />
          </label>

          {error ? (
            <p className="rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isPending}
            className="rounded-full bg-blue-600 px-5 py-3 text-base font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {isPending ? '创建中...' : '创建并生成链接'}
          </button>
        </form>
      </div>

      {createdAssessment ? (
        <div className="mt-6 rounded-3xl border border-blue-100 bg-blue-50 p-5">
          <p className="text-sm font-semibold text-blue-950">
            已为 {createdAssessment.candidate.name} 生成测评链接
          </p>
          <p className="mt-2 break-all rounded-2xl bg-white px-4 py-3 text-sm text-slate-700">
            {createdAssessment.candidateAssessmentUrl}
          </p>
          <button
            type="button"
            onClick={copyAssessmentUrl}
            className="mt-4 rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            {copied ? '已复制' : '复制链接'}
          </button>
        </div>
      ) : null}
    </section>
  );
}
