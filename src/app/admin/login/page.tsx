import { redirect } from 'next/navigation';

import { AdminLoginForm } from '@/components/admin/admin-login-form';
import { getAdminSession } from '@/lib/admin/server-session';

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect('/admin/candidates');
  }

  return (
    <main className="min-h-screen bg-page-glow px-6 py-8 text-slate-900 sm:px-8 lg:px-12">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-3xl items-center">
        <section className="w-full rounded-[2.25rem] border border-slate-200 bg-white/95 p-8 shadow-soft sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-600">
            管理员后台
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950">
            登录查看候选人测评
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-600">
            公网部署后，候选人结果只允许管理员统一查看。候选人本人通过临时链接进入问卷，不需要登录。
          </p>

          <AdminLoginForm />
        </section>
      </div>
    </main>
  );
}
