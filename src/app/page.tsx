const entryPoints = [
  {
    title: '候选人问卷链接',
    description: '候选人通过专属链接进入评估流程，按题目逐步完成中文问卷。',
    tag: '外部填写',
  },
  {
    title: '内部评审页',
    description: '面试官和招聘团队在内部页面查看评分、风险提示与追问建议。',
    tag: '内部查看',
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-page-glow px-6 py-10 text-slate-900 sm:px-8 lg:px-12">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-5xl items-center">
        <div className="grid w-full gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <section className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-8 shadow-soft backdrop-blur-sm sm:p-10">
            <p className="text-sm font-semibold tracking-[0.24em] text-blue-600 uppercase">
              Interview Evaluation MVP
            </p>
            <h1 className="mt-4 max-w-2xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
              中文优先的候选人评估基础页
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">
              这是一个临时首页，用来确认 Next.js 15、App Router 和 Tailwind 的基础骨架是否工作正常。
              后续会在同一套应用里承载候选人问卷链接和内部评审页面。
            </p>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {entryPoints.map((entry) => (
                <article
                  key={entry.title}
                  className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold text-slate-900">{entry.title}</h2>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-500">
                      {entry.tag}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{entry.description}</p>
                </article>
              ))}
            </div>
          </section>

          <aside className="rounded-[2rem] border border-slate-200 bg-slate-950 p-8 text-white shadow-soft">
            <p className="text-sm font-medium text-blue-200">基础说明</p>
            <p className="mt-4 text-xl font-semibold text-white">轻量、明亮、适合中文工作流</p>
            <ul className="mt-6 space-y-4 text-sm leading-6 text-slate-300">
              <li>• 候选人通过独立问卷链接完成填写。</li>
              <li>• 内部评审页只面向面试官与招聘团队。</li>
              <li>• 界面保持克制、干净，接近 Google 产品的轻视觉。</li>
              <li>• 这里先保留最小骨架，方便后续逐步接入真实功能。</li>
            </ul>
            <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Status</p>
              <p className="mt-2 text-lg font-semibold">Foundation ready</p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
