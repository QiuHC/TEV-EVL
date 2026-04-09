# Interview Evaluation MVP

中文候选人 AI 能力测评 MVP，用于在面试前快速补充判断候选人的 AI 使用成熟度。当前版本以选择题为主，通过 32 道中文情境题评估候选人在 `兴趣`、`认知`、`应用`、`创造` 四个维度上的表现，并为管理员生成结果页、风险提示和追问建议。

## 当前能力

- 候选人通过临时专属链接进入测评，例如 `/assessment/<token>`。
- 管理员通过 `/admin/login` 登录后台，统一创建候选人、复制链接并查看成绩。
- 问卷为 32 道单选题，采用单题向导式流程。
- 题库覆盖 AI 基础认知与工作场景判断，包括 `Codex`、`Gemini`、`agent`、`skills`、`AGENTS.md`、`RAG`、`Prompt Engineering`、`Context Engineering`、`function calling`、`embedding`、`evals`、`guardrails`、`fine-tuning`、`hallucination` 等概念。
- 每个选项可独立配置分数，避免“固定选择第 4 项就拿高分”。
- 候选人完成后生成内部管理员报告，包含综合判断、四维得分、风险标签和追问建议。
- 内部候选人列表可查看测评状态、临时链接、综合分、等级和报告入口。
- 不接入飞书或邮件发送，管理员复制链接后通过其他渠道手动发送给候选人。

## 技术栈

- `Next.js 15` + App Router
- `React 19`
- `TypeScript`
- `Tailwind CSS`
- `Prisma`
- `PostgreSQL`
- `Vitest`
- `Playwright`
- `OpenSpec`

## 本地启动

1. 安装依赖：

```bash
npm install
```

2. 准备环境变量：

```bash
cp .env.example .env
```

默认本地数据库配置是：

```bash
DATABASE_URL="postgresql://interview_eval:interview_eval_dev@localhost:5432/interview_eval?schema=public"
APP_BASE_URL="http://127.0.0.1:3000"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="admin-dev-password"
SESSION_SECRET="local-development-session-secret-change-before-deploy"
ASSESSMENT_TOKEN_TTL_DAYS="7"
```

3. 启动本地 PostgreSQL：

```bash
npm run db:up
```

4. 初始化数据库：

```bash
npm run prisma:migrate
npm run prisma:seed
```

5. 启动开发服务：

```bash
npm run dev -- --hostname 127.0.0.1 --port 3000
```

6. 打开首页：

[http://127.0.0.1:3000](http://127.0.0.1:3000)

## 常用页面

- 首页：[http://127.0.0.1:3000](http://127.0.0.1:3000)
- 管理员登录：[http://127.0.0.1:3000/admin/login](http://127.0.0.1:3000/admin/login)
- 管理员候选人列表：[http://127.0.0.1:3000/admin/candidates](http://127.0.0.1:3000/admin/candidates)
- 候选人问卷页：`/assessment/<token>`
- 候选人完成页：`/assessment/<token>/complete`
- 管理员报告页：`/reports/<assessmentId>`

注意：候选人问卷链接必须来自数据库里的真实 token。如果打开旧链接出现 `404 This page could not be found.`，通常表示该 token 在当前本地 PostgreSQL 数据库中不存在，需要重新创建测评。

## 创建一个测试候选人问卷

推荐从管理员后台创建候选人并复制链接：

1. 打开 `/admin/login`，使用 `.env` 里的 `ADMIN_EMAIL` 和 `ADMIN_PASSWORD` 登录。
2. 进入 `/admin/candidates`。
3. 填写候选人姓名和邮箱，点击创建。
4. 复制页面返回的候选人问卷链接，通过你自己的渠道发送给候选人。

开发环境下也可以直接调创建接口，但接口需要携带管理员登录后的 Cookie。未登录请求会返回 `401 Unauthorized`，所以一般不建议用裸 `curl` 作为主流程。

示例响应类似下面的数据：

```json
{
  "assessmentId": "cmno...",
  "assessmentToken": "...",
  "status": "NOT_STARTED",
  "candidateAssessmentUrl": "/assessment/...",
  "internalReportUrl": "/reports/..."
}
```

把 `candidateAssessmentUrl` 拼到本地地址后即可打开候选人问卷：

```text
http://127.0.0.1:3000/assessment/<assessmentToken>
```

候选人完成 32 题后，再打开返回的 `internalReportUrl` 查看正式报告：

```text
http://127.0.0.1:3000/reports/<assessmentId>
```

如果重复使用同一个 `candidateEmail`，接口会复用候选人记录并创建新的测评。为了避免混淆，测试时建议每次换一个邮箱。

## 业务流程

1. 管理员登录后台，为候选人创建专属测评链接。
2. 管理员复制 `/assessment/<token>` 链接，并通过现有渠道发给候选人。
3. 候选人进入问卷，点击开始并完成 32 道选择题。
4. 系统保存答题结果，计算综合分、四维得分、成熟度等级、风险提示和追问建议。
5. 管理员通过 `/admin/candidates` 或 `/reports/<assessmentId>` 查看结果。
6. 面试中可根据报告里的风险提示和追问建议进行补充验证。

## 给 HR 的理论依据

这套测评建议定位为 `面试前补充判断工具`，而不是自动录用或淘汰工具。它的目标是用标准化问卷提前收集候选人的 AI 使用成熟度证据，帮助面试官更快识别候选人在 AI 认知、实际应用、风险意识和方法沉淀上的差异，并把结果转化为后续面试追问线索。

### 1. 为什么可以用标准化问卷做面试前补充判断

人员选拔测评的关键不是“题目看起来高级”，而是要做到：明确测什么、用统一流程施测、用一致规则评分、把结果用于与工作相关的判断。SIOP 的《Principles for the Validation and Use of Personnel Selection Procedures》把人员选拔程序定义为用于测量与工作行为相关构念的程序，并强调分数推论的准确性、内容域、可靠性和有效性证据。对应到本项目：

- `明确构念`：测评不泛泛地问“会不会 AI”，而是拆成 `兴趣`、`认知`、`应用`、`创造` 四个可解释维度。
- `标准化施测`：所有候选人收到同样结构的 32 道中文选择题，避免不同面试官临场提问导致信息不可比。
- `一致评分`：每个选项都有独立分数，系统统一计算四维得分、综合等级、风险标签和追问建议。
- `审慎使用`：结果只作为面试前补充证据，不能替代面试官判断、岗位胜任力评估或最终录用决策。

这意味着它更接近“结构化筛查 + 面试准备材料”，不是人格测评，也不是黑箱 AI 评价。

### 2. 为什么以情境判断题为主

本项目的 32 题采用的是接近 `Situational Judgment Test（情境判断测验，SJT）` 的形式：给出工作中常见的问题或两难场景，让候选人从多个处理方式中选择更合适的做法。SJT 在人员选拔中常用于考察候选人的程序性判断、工作相关决策和非纯知识型能力。相比开放题或纯自评题，它有三个优势：

- `更客观`：候选人不需要长篇自述，减少表达能力、包装能力对结果的干扰。
- `更可比`：同一题目和同一评分规则适用于不同候选人，便于横向比较。
- `更接近工作行为`：题目不是问“你是否喜欢 AI”，而是看候选人在资料整理、客户沟通、数据验证、隐私处理、流程沉淀等场景里如何决策。

我们刻意没有把题目绑定汽车售后背景，是为了避免把“行业经验”误判成“AI 能力”。对候选人端使用通用工作场景，对面试端再通过追问建议转译到具体岗位和业务场景，这样更公平。

### 3. 为什么四维模型是合理的

四维模型可以和现有数字能力、AI 素养与 AI 风险治理框架对齐：

- `兴趣` 对应学习动机、主动探索和持续改进意愿。AI 工具变化快，只知道某个工具名不够，关键是候选人是否能把关注转化成低风险、小步验证的工作实验。
- `认知` 对应 AI 基础认知、边界判断、验证意识、隐私和人工接管。UNESCO 的 AI 能力框架强调 AI 基础、伦理、应用和系统设计；NIST AI 风险管理框架强调可信 AI 需要关注有效可靠、安全、透明可解释、隐私和公平等特征。因此本项目在认知题里覆盖 `Codex`、`Gemini`、`agent`、`skills`、`AGENTS.md`、`RAG`、`embedding`、`function calling`、`evals`、`guardrails`、`fine-tuning`、`hallucination` 等概念，但重点不是背名词，而是判断候选人是否理解它们的适用场景和风险边界。
- `应用` 对应把 AI 用进真实工作任务的能力。它关注候选人能否在信息整理、分析辅助、沟通文本、重复任务处理等场景里设计输入、检查输出、保留人工判断。
- `创造` 对应从个人单点使用升级为可复用方法的能力。它关注候选人能否沉淀模板、检查清单、流程规范、团队协作方式，以及知道什么时候不应盲目推广自动化。

这四个维度不是彼此割裂的。一个候选人可能很关注 AI，但缺少验证意识；也可能知道很多术语，却不能落地到工作流。因此系统同时输出四维分数和短板风险，而不是只给一个总分。

### 4. 为什么采用五级标尺

五级标尺的价值是把分数翻译成 HR 和业务方更容易理解的行为成熟度，而不是让大家解读一堆小数。当前五级为：

- `1级 AI观察者`：知道 AI 是什么，但还没有形成稳定、可复用的使用方式。
- `2级 AI尝试者`：会在零散任务里尝试 AI，但使用方法、验证习惯和边界意识不稳定。
- `3级 AI使用者`：能把 AI 用到常见工作任务中，能完成一定提效，但仍依赖较多人工补位。
- `4级 AI协作者`：能根据场景设计更稳的使用方式，知道如何补充上下文、验证结果、控制风险，并能和 AI 形成稳定协作。
- `5级 AI原住民`：能把 AI 方法沉淀为团队可复用的模板、流程或规范，并带动他人正确使用。

五级不是“越会用工具越高”，而是看候选人是否同时具备学习动机、基础认知、实际落地和方法沉淀。尤其是 `认知` 和 `应用` 维度如果明显偏低，即使总分不错，也不应直接判到高等级。

### 5. HR 使用边界和建议

- 适合用于 `面试前补充判断`：帮助面试官提前了解候选人的 AI 使用成熟度，准备更有针对性的追问。
- 不建议单独用于 `自动淘汰`：测评结果应与简历、作品、面试表现、岗位要求一起综合判断。
- 建议把低分或风险标签转化为追问，而不是直接定性候选人。例如出现“验证意识弱”，面试中可以追问“你如何确认 AI 输出没有事实错误？”
- 建议在试运行阶段持续复盘题目质量：观察候选人作答分布、面试官反馈和后续面试验证情况，再迭代题库和阈值。

参考资料：

- SIOP, `Considerations and Recommendations for the Validation and Use of AI-Based Assessments for Employee Selection`, 2023: https://www.siop.org/wp-content/uploads/legacy/SIOP%20Considerations%20and%20Recommendations%20for%20the%20Validation%20and%20Use%20of%20AI-Based%20Assessments%20for%20Employee%20Selection%20010323.pdf
- Campion, Palmer & Campion, `Structuring Employment Interviews to Improve Reliability, Validity, and Users' Reactions`, 1998: https://doi.org/10.1111/1467-8721.ep10773001
- McDaniel et al., `Use of situational judgment tests to predict job performance: a clarification of the literature`, 2001: https://pubmed.ncbi.nlm.nih.gov/11519656/
- McDaniel et al., `Situational judgment tests, response instructions, and validity: A meta-analysis`, 2007: https://doi.org/10.1111/j.1744-6570.2007.00065.x
- UNESCO, `AI competency framework for students`, 2024: https://www.unesco.org/en/articles/ai-competency-framework-students
- European Commission JRC, `Digital Competence Framework for Citizens (DigComp)`: https://joint-research-centre.ec.europa.eu/scientific-activities-z/education-and-training/digital-transformation-education/digital-competence-framework-citizens-digcomp_en
- NIST, `AI Risk Management Framework FAQ`: https://www.nist.gov/itl/ai-risk-management-framework/ai-risk-management-framework-faqs

## 评分与题库说明

测评使用四维模型：

- `兴趣`：是否主动关注 AI，并能把关注转化为有价值的工作实验。
- `认知`：是否理解 AI 工具、概念、边界、验证、隐私和人工接管。
- `应用`：是否能把 AI 放进真实工作任务中，而不是只停留在聊天或生成文本。
- `创造`：是否能把单点使用沉淀为模板、流程、规范或团队可复用方法。

成熟度等级使用五级标尺：

- `1级 AI观察者`
- `2级 AI尝试者`
- `3级 AI使用者`
- `4级 AI协作者`
- `5级 AI原住民`

题库位置：

```text
src/lib/questions/question-bank.ts
```

评分相关逻辑位置：

```text
src/lib/scoring/
src/lib/reports/
```

## OpenSpec 与 Superpowers 工作流

本项目使用 OpenSpec 和 Superpowers-style skill discipline。项目级规则见：

```text
AGENTS.md
```

当前核心 OpenSpec change：

```text
openspec/changes/design-ai-capability-assessment/
```

常用 OpenSpec 命令：

```bash
npm run opsx:list
npm run opsx:show -- design-ai-capability-assessment
npm run opsx:validate -- --changes
```

## Vercel + Supabase 部署

当前推荐部署组合是 `Vercel + Supabase`：

- `Vercel` 负责托管 Next.js 应用。
- `Supabase` 负责托管 PostgreSQL 数据库。

建议流程：

1. 在 Supabase 创建一个新项目。
2. 在 Supabase 的数据库连接信息里复制运行时连接串和直连连接串。
3. 在 Vercel 导入这个仓库。
4. 在 Vercel Project Settings 的 Environment Variables 中配置：

```bash
DATABASE_URL="Supabase pooled / transaction pooler 连接串"
DIRECT_URL="Supabase direct connection 连接串"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="部署后请替换成强密码"
SESSION_SECRET="部署后请替换成长随机字符串"
ASSESSMENT_TOKEN_TTL_DAYS="7"
APP_BASE_URL="https://你的 Vercel 公网域名"
```

如果暂时不配置 `APP_BASE_URL`，代码会尝试使用 Vercel 注入的 `VERCEL_PROJECT_PRODUCTION_URL` 或 `VERCEL_URL` 作为公网基础地址；正式使用时仍建议显式配置 `APP_BASE_URL`，避免候选人链接生成到错误域名或预览域名。

Vercel 的 Build Command 建议配置为：

```bash
npm run vercel-build
```

这个脚本会执行：

```bash
prisma generate && prisma migrate deploy && next build
```

其中 `prisma migrate deploy` 会把已提交的 Prisma migration 应用到 Supabase PostgreSQL。不要在生产环境使用 `prisma migrate dev`。

如果不希望 Vercel 每次构建都自动跑迁移，也可以把 Vercel Build Command 改回 `npm run build`，并在每次上线前本地手动执行：

```bash
DATABASE_URL="Supabase pooled 连接串" DIRECT_URL="Supabase direct 连接串" npm run prisma:deploy
```

## 开发与验证命令

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

端到端测试：

```bash
npm run test:e2e
```

如果 Playwright 浏览器依赖缺失，需要先安装浏览器依赖：

```bash
npx playwright install
```

本地数据库脚本：

```bash
npm run db:up
npm run db:down
```

## 常见问题

### 候选人链接打开是 404

通常是 token 对应的测评记录不在当前本地 PostgreSQL 数据库中。重新调用 `/api/admin/assessments/create` 生成一个新链接即可。

### 本地没有 docker 命令

当前本地 Postgres 默认通过 Docker Compose 启动。如果执行 `npm run db:up` 提示 `docker: command not found`，需要先安装并启动 Docker Desktop，或者把 `.env` 中的 `DATABASE_URL` 改成你已有的 PostgreSQL 服务地址。

### 页面显示 Internal Server Error

如果刚改过题库或页面，Next.js dev server 的热更新缓存偶尔会残留旧编译块。先重启开发服务：

```bash
npm run dev -- --hostname 127.0.0.1 --port 3000
```

如果仍然异常，可以停止服务后清理 `.next` 再启动：

```bash
rm -rf .next
npm run dev -- --hostname 127.0.0.1 --port 3000
```

### 管理员报告页没有正式报告

报告页只对 `COMPLETED` 状态的测评展示正式结果。候选人需要先完成 32 题提交，或使用 seed 中已完成的样例数据。
