import {
  type AssessmentDimension,
  type CriticalRiskMarkerId,
  type DimensionWeight,
  type QuestionDefinition,
  type QuestionOptionScore,
  normalizeDimensionWeights,
} from './question-types';

type OptionSeed = {
  label: string;
  score: QuestionOptionScore;
};

type QuestionSeed = {
  id: string;
  dimension: AssessmentDimension;
  prompt: string;
  options: readonly [OptionSeed, OptionSeed, OptionSeed, OptionSeed];
  dimensionWeights?: readonly DimensionWeight[];
  criticalRisk?: CriticalRiskMarkerId;
};

function createOptions(
  questionId: string,
  options: readonly [OptionSeed, OptionSeed, OptionSeed, OptionSeed],
) {
  return [
    {
      id: `${questionId}-option-1`,
      label: options[0].label,
      score: options[0].score,
    },
    {
      id: `${questionId}-option-2`,
      label: options[1].label,
      score: options[1].score,
    },
    {
      id: `${questionId}-option-3`,
      label: options[2].label,
      score: options[2].score,
    },
    {
      id: `${questionId}-option-4`,
      label: options[3].label,
      score: options[3].score,
    },
  ] as const satisfies QuestionDefinition['options'];
}

function createQuestion(seed: QuestionSeed): QuestionDefinition {
  const dimensionWeights = normalizeDimensionWeights(
    seed.dimensionWeights,
    seed.dimension,
  );

  return {
    id: seed.id,
    dimension: seed.dimension,
    prompt: seed.prompt,
    options: createOptions(seed.id, seed.options),
    dimensionWeights,
    ...(seed.criticalRisk ? { criticalRisk: { markerId: seed.criticalRisk } } : {}),
  };
}

const questionSeeds: QuestionSeed[] = [
  {
    id: 'interest-01',
    dimension: 'interest',
    prompt: '团队里有人推荐一个很火的新 AI 工具，说能“替代大部分运营工作”。你第一步更可能怎么做？',
    options: [
      { label: '先看它能否解决自己当前一个具体痛点，再决定是否试用', score: 4 },
      { label: '先简单了解功能边界，暂时不安排正式试用', score: 2 },
      { label: '先在群里转发推荐，提醒大家关注这个趋势', score: 1 },
      { label: '先看几篇测评和价格，再找一个低风险任务做小实验', score: 3 },
    ],
  },
  {
    id: 'interest-02',
    dimension: 'interest',
    prompt: '遇到一个新 AI 功能，目前还看不出它和岗位目标的关系。你会怎么处理？',
    options: [
      { label: '先投入较多时间深挖，判断它未来是否会有价值', score: 1 },
      { label: '记录可能场景，等出现真实任务或痛点时再试用', score: 4 },
      { label: '暂时不深入研究，但保留后续跟进的判断标准', score: 3 },
      { label: '只要当前目标用不上，就直接忽略相关更新', score: 2 },
    ],
  },
  {
    id: 'interest-03',
    dimension: 'interest',
    prompt: '同事问你“是不是以后所有汇总类工作都应该先交给 AI”。你更认可哪种说法？',
    options: [
      { label: '是，汇总类工作基本都可以直接自动化', score: 1 },
      { label: '不一定，要看信息来源、错误成本和复核成本', score: 4 },
      { label: '可以先让 AI 做初稿，但重要结论要人工确认', score: 3 },
      { label: 'AI 汇总容易错，最好都不要用', score: 2 },
    ],
    dimensionWeights: [
      { dimension: 'interest', weight: 0.65 },
      { dimension: 'cognition', weight: 0.35 },
    ],
  },
  {
    id: 'interest-04',
    dimension: 'interest',
    prompt: '如果你每周只有 2 小时学习 AI，你会如何安排？',
    options: [
      { label: '优先追最新模型发布和榜单排名', score: 2 },
      { label: '围绕自己的高频任务做小实验，并记录可复用经验', score: 4 },
      { label: '只看零散教程，先积累一些工具名字和用法', score: 1 },
      { label: '先学习 Prompt Engineering、RAG 等概念，再选一个场景验证', score: 3 },
    ],
  },
  {
    id: 'interest-05',
    dimension: 'interest',
    prompt: '你试了一个 AI 工具，第一次效果不好。你怎么判断是否继续投入？',
    options: [
      { label: '直接放弃，说明这个工具不适合工作', score: 2 },
      { label: '继续反复试，直到它能给出满意结果', score: 1 },
      { label: '分析失败原因：输入、上下文、工具能力、验证方式分别哪里有问题', score: 4 },
      { label: '换一个工具试试，但不改变任务描述和输入方式', score: 3 },
    ],
  },
  {
    id: 'interest-06',
    dimension: 'interest',
    prompt: '团队希望你分享一次 AI 使用经验，你认为最有价值的分享是什么？',
    options: [
      { label: '列出自己收藏的热门工具清单', score: 2 },
      { label: '展示一个从问题定义、上下文补充到人工复核的完整案例', score: 4 },
      { label: '整理几个提示词示例，但不说明适用条件', score: 1 },
      { label: '分享哪些场景不适合直接使用 AI，以及原因', score: 3 },
    ],
  },
  {
    id: 'interest-07',
    dimension: 'interest',
    prompt: '你看到“AI 原生工作流”这个说法时，更成熟的态度是什么？',
    options: [
      { label: '把现有流程全部替换成 AI 自动完成', score: 1 },
      { label: '先拆出可由 AI 辅助、必须人工判断、需要系统记录的环节', score: 4 },
      { label: '把几个文案和总结任务改成 AI 辅助处理', score: 2 },
      { label: '先从低风险、高重复、容易验证的环节试点', score: 3 },
    ],
  },
  {
    id: 'interest-08',
    dimension: 'interest',
    prompt: '你觉得自己对 AI 的关注程度更接近哪一种？',
    options: [
      { label: '知道一些模型和工具名称，但很少结合任务验证价值', score: 2 },
      { label: '会把关注点落到真实任务，复盘效果、问题和改进', score: 4 },
      { label: '主要通过资讯保持了解，目前还没有稳定使用案例', score: 1 },
      { label: '会说明哪些工具暂时不适合自己，以及判断依据', score: 3 },
    ],
  },
  {
    id: 'cognition-01',
    dimension: 'cognition',
    prompt: '你要完成“分析一批客户反馈，并产出可执行改进建议”。如何选择 Codex、Gemini 或通用聊天模型更合理？',
    options: [
      { label: 'Codex、Gemini 名字都像 AI，随便选一个能回答的即可', score: 1 },
      { label: '先判断任务是偏文档理解、多模态分析、代码执行还是流程自动化，再选工具', score: 4 },
      { label: '优先选最新模型，因为新模型通常一定更适合所有任务', score: 2 },
      { label: '如果涉及表格处理和脚本清洗，可考虑代码代理；如果偏材料理解，可先用通用模型验证', score: 3 },
    ],
  },
  {
    id: 'cognition-02',
    dimension: 'cognition',
    prompt: '你如何理解 agent、skills 和 AGENTS.md 在 agentic workflow 里的作用？',
    options: [
      { label: 'agent 负责连续执行任务，skills 复用方法，AGENTS.md 提供项目级约束和协作规则', score: 4 },
      { label: '这些概念偏工程化，我只需要知道它们能提高效率', score: 1 },
      { label: 'agent 负责执行任务，skills 和 AGENTS.md 都是普通提示词', score: 2 },
      { label: '可以把它们理解成执行者、可复用能力和工作边界，但仍要看项目配置', score: 3 },
    ],
  },
  {
    id: 'cognition-03',
    dimension: 'cognition',
    prompt: '关于 RAG、embedding 和 vector database，哪种理解最接近真实用途？',
    options: [
      { label: 'RAG 就是让模型联网搜索，embedding 和数据库关系不大', score: 1 },
      { label: 'embedding 把内容转成可检索表示，vector database 用于相似检索，RAG 用检索结果补充上下文', score: 4 },
      { label: '只要用了 RAG，就可以完全避免 hallucination', score: 2 },
      { label: 'RAG 更适合需要引用内部资料的场景，但仍要做权限、来源和答案复核', score: 3 },
    ],
    criticalRisk: 'no-source-check',
  },
  {
    id: 'cognition-04',
    dimension: 'cognition',
    prompt: '你如何区分 Prompt Engineering 和 Context Engineering？',
    options: [
      { label: 'Prompt Engineering 偏指令；Context Engineering 偏上下文组织', score: 4 },
      { label: '两者都和提示有关，但一个偏表达，一个偏任务资料组织', score: 2 },
      { label: 'Context Engineering 只是把提示词写得更长一些', score: 1 },
      { label: '复杂任务通常还要设计资料来源、工具和检查点', score: 3 },
    ],
  },
  {
    id: 'cognition-05',
    dimension: 'cognition',
    prompt: '当 AI 给出一个看起来很完整的分析结论，但没有列出来源时，你应该怎么处理？',
    options: [
      { label: '如果表达很专业，就可以先发给业务方讨论', score: 1 },
      { label: '让 AI 再生成一版更正式的措辞，减少不确定感', score: 2 },
      { label: '要求补充来源和假设，并用原始资料抽样核对关键结论', score: 4 },
      { label: '只保留它作为思路参考，不把事实判断直接对外使用', score: 3 },
    ],
    criticalRisk: 'blind-trust',
  },
  {
    id: 'cognition-06',
    dimension: 'cognition',
    prompt: '关于 function calling / tool calling，哪种说法更准确？',
    options: [
      { label: '它让模型在合适时调用外部工具或函数，但仍需要权限、参数校验和失败处理', score: 4 },
      { label: '它能保证模型输出一定正确，因为工具会自动验证答案', score: 1 },
      { label: '它主要适合把自然语言转成结构化动作，比如查数据、建记录、调用接口', score: 3 },
      { label: '它更像把模型连接到业务动作，不只是让模型写代码', score: 2 },
    ],
  },
  {
    id: 'cognition-07',
    dimension: 'cognition',
    prompt: '你如何理解 evals、guardrails 和 fine-tuning 的关系？',
    options: [
      { label: 'fine-tuning 可能改善特定行为，但仍需要评估和边界控制', score: 1 },
      { label: 'evals 做评估，guardrails 做约束，fine-tuning 调整模型行为', score: 4 },
      { label: 'guardrails 可以降低风险，但不能替代任务效果评估', score: 2 },
      { label: '上线前应先用 evals 验证关键场景，再决定是否需要 guardrails 或 fine-tuning', score: 3 },
    ],
    criticalRisk: 'boundary-blindness',
  },
  {
    id: 'cognition-08',
    dimension: 'cognition',
    prompt: '有人说要做 Harness Engineering 来“驾驭 AI”。你更认可哪种落地理解？',
    options: [
      { label: '核心是把模型包进可控系统：上下文、工具、权限、日志、evals 和人工接管', score: 4 },
      { label: '可以先从提示词入手，但如果没有检查点就难以稳定复用', score: 1 },
      { label: '它像 Prompt/Context Engineering 加 agentic workflow 的组合', score: 3 },
      { label: '多模型路由可能有帮助，但不能替代权限、日志和接管设计', score: 2 },
    ],
    dimensionWeights: [
      { dimension: 'cognition', weight: 0.75 },
      { dimension: 'creation', weight: 0.25 },
    ],
  },
  {
    id: 'application-01',
    dimension: 'application',
    prompt: '你要把 20 条客户反馈整理成周会材料。哪种做法最稳？',
    options: [
      { label: '让 AI 直接总结三条结论并放进周报', score: 1 },
      { label: '先让 AI 分类，再抽样核对原文，最后自己确认是否能支持结论', score: 4 },
      { label: '完全手工整理，避免 AI 误读客户语气', score: 2 },
      { label: '让 AI 先生成结构和候选主题，再用原始反馈逐条对照调整', score: 3 },
    ],
  },
  {
    id: 'application-02',
    dimension: 'application',
    prompt: '需要回复一位情绪激动的客户。你会如何使用 AI？',
    options: [
      { label: '把客户原话完整发给 AI，让它直接生成回复并发送', score: 1 },
      { label: '先脱敏关键信息，让 AI 提供语气和结构建议，再由人工确认事实与承诺边界', score: 4 },
      { label: '只让 AI 把语气改得更客气，不核对事实', score: 2 },
      { label: '如果涉及赔付、投诉升级或敏感信息，AI 只能辅助措辞，最终必须人工接管', score: 3 },
    ],
    criticalRisk: 'boundary-blindness',
  },
  {
    id: 'application-03',
    dimension: 'application',
    prompt: 'AI 基于不完整数据给出“某类问题正在上升”的判断。你会怎么推进？',
    options: [
      { label: '先把它作为假设，补齐样本、口径和时间范围后再判断', score: 4 },
      { label: '让 AI 生成更有说服力的图表，便于推动团队重视', score: 1 },
      { label: '可以在会上说“初步怀疑”，但明确数据限制和待验证点', score: 3 },
      { label: '如果 AI 说得合理，就先按这个方向安排改进', score: 2 },
    ],
    criticalRisk: 'no-verification',
  },
  {
    id: 'application-04',
    dimension: 'application',
    prompt: '你要让 AI 帮忙做竞品信息整理，哪种输入方式更容易得到可用结果？',
    options: [
      { label: '直接说“帮我分析竞品”，让模型自由发挥', score: 1 },
      { label: '提供目标、对比维度、资料来源、输出格式和不确定内容标记方式', score: 4 },
      { label: '把所有材料一次性贴进去，不需要说明业务目标', score: 2 },
      { label: '先让 AI 给出分析框架，再逐步补充材料并验证关键事实', score: 3 },
    ],
  },
  {
    id: 'application-05',
    dimension: 'application',
    prompt: '你想把一个重复任务交给 AI agent 连续执行。最应该先确认什么？',
    options: [
      { label: '确认它能不能跑完整流程、每一步权限是否合适、失败后如何停下或交给人工', score: 4 },
      { label: '确认它能不能一次性完成最多步骤，减少人工打扰', score: 2 },
      { label: '先让 agent 全量跑一遍，出错再补规则', score: 1 },
      { label: '先在低风险样本上跑，记录失败类型和人工介入点', score: 3 },
    ],
    dimensionWeights: [
      { dimension: 'application', weight: 0.7 },
      { dimension: 'creation', weight: 0.3 },
    ],
    criticalRisk: 'over-automation',
  },
  {
    id: 'application-06',
    dimension: 'application',
    prompt: '你用 AI 辅助整理了一份给管理者看的分析材料。提交前最应该补充哪类说明？',
    options: [
      { label: '标出 AI 参与环节、已核验结论、仍需确认的假设', score: 4 },
      { label: '说明这是 AI 生成内容，其他细节等被问到再解释', score: 2 },
      { label: '附上关键来源、人工判断依据和未覆盖的数据范围', score: 3 },
      { label: '只保留最终结论，避免过程信息影响阅读效率', score: 1 },
    ],
  },
  {
    id: 'application-07',
    dimension: 'application',
    prompt: '同事不会用 AI，想让你帮他处理一个任务。哪种帮助方式更有效？',
    options: [
      { label: '直接替他用 AI 做完，节省他的时间', score: 2 },
      { label: '带他拆任务、写输入、看输出、做复核，让他理解可复用方法', score: 4 },
      { label: '发给他几个万能提示词，让他自己试', score: 1 },
      { label: '先帮他处理一次，再总结哪些步骤可以下次复用', score: 3 },
    ],
  },
  {
    id: 'application-08',
    dimension: 'application',
    prompt: '当任务里包含客户隐私或公司内部数据时，你会怎样使用 AI？',
    options: [
      { label: '只要不是公开发布，直接输入也可以', score: 1 },
      { label: '先判断数据级别，必要时脱敏、使用内部合规工具或改成人工处理', score: 4 },
      { label: '把姓名电话删掉就一定安全', score: 2 },
      { label: '不把敏感原文给外部模型，只让 AI 处理抽象后的结构或模板', score: 3 },
    ],
    criticalRisk: 'boundary-blindness',
  },
  {
    id: 'creation-01',
    dimension: 'creation',
    prompt: '你发现一个提示词模板很有用，准备分享给团队。哪种做法更成熟？',
    options: [
      { label: '直接发到群里，大家觉得好用就会用', score: 2 },
      { label: '附上适用场景、不适用场景、输入示例、检查点和失败案例', score: 4 },
      { label: '把模板写得越长越完整，尽量覆盖所有任务', score: 1 },
      { label: '先找两三个真实任务试用，再根据反馈改成简版模板', score: 3 },
    ],
  },
  {
    id: 'creation-02',
    dimension: 'creation',
    prompt: '你想把 AI 引入一个团队流程。更稳妥的推进方式是什么？',
    options: [
      { label: '先选低风险高频环节试点，定义成功指标和退出条件', score: 4 },
      { label: '先要求大家统一使用同一个工具，形成规模效应', score: 1 },
      { label: '先做一个小范围流程清单，明确人工复核位置', score: 3 },
      { label: '先让积极的同事自由探索，暂时不设约束', score: 2 },
    ],
  },
  {
    id: 'creation-03',
    dimension: 'creation',
    prompt: '如果你要为“复盘报告生成”设计 AI 流程，哪个设计最值得保留？',
    options: [
      { label: '把会议记录和数据直接交给 AI，生成后自动发送', score: 1 },
      { label: '先定义复盘框架，再做 AI 初稿、事实核对和人工定稿', score: 4 },
      { label: '让每个人用 AI 写各自部分，最后合并成一份报告', score: 2 },
      { label: '用 AI 提取问题、行动项和待确认假设，再人工补充判断', score: 3 },
    ],
    dimensionWeights: [
      { dimension: 'creation', weight: 0.75 },
      { dimension: 'application', weight: 0.25 },
    ],
  },
  {
    id: 'creation-04',
    dimension: 'creation',
    prompt: '你会如何判断一个 AI 流程是否可以从个人使用推广到团队？',
    options: [
      { label: '看自己是否觉得效率明显提升', score: 2 },
      { label: '看它是否稳定、可解释、可复核、可培训，并且失败成本可控', score: 4 },
      { label: '只要工具便宜、容易上手，就可以推广', score: 1 },
      { label: '先看不同同事试用后的差异，再决定是否做成规范', score: 3 },
    ],
  },
  {
    id: 'creation-05',
    dimension: 'creation',
    prompt: '你设计了一个 AI 工作流，但发现新同事经常误用。你会怎么改？',
    options: [
      { label: '增加更明确的适用边界、示例、反例和检查清单', score: 4 },
      { label: '先补充常见误用示例，让新同事按案例重新练习', score: 2 },
      { label: '把流程写得更自动化，让人少参与', score: 1 },
      { label: '把误用场景收集起来，调整模板和培训材料', score: 3 },
    ],
  },
  {
    id: 'creation-06',
    dimension: 'creation',
    prompt: '一个 AI 自动化方案上线后，短期节省了时间，但错误率偶尔升高。你会怎么处理？',
    options: [
      { label: '先暂停高风险环节，分析错误类型，再调整检查点或回退机制', score: 4 },
      { label: '继续使用，因为整体省时间更重要', score: 1 },
      { label: '增加人工抽检比例，同时保留低风险部分自动化', score: 3 },
      { label: '换一个更强模型，通常就能解决错误率问题', score: 2 },
    ],
    criticalRisk: 'over-automation',
  },
  {
    id: 'creation-07',
    dimension: 'creation',
    prompt: '你要给团队写一份 AI 使用规范，哪项最不应该缺失？',
    options: [
      { label: '工具名称清单和推荐模型排名', score: 2 },
      { label: '数据边界、可用场景、禁止场景、验证要求和人工接管规则', score: 4 },
      { label: '统一提示词模板，避免大家写法不一致', score: 3 },
      { label: '鼓励大家尽可能把任务交给 AI，形成使用氛围', score: 1 },
    ],
    criticalRisk: 'no-human-handoff',
  },
  {
    id: 'creation-08',
    dimension: 'creation',
    prompt: '当你复盘一个 AI 项目是否成功时，最应该看什么？',
    options: [
      { label: '是否使用了足够新的模型和工具', score: 1 },
      { label: '是否提升了效率、降低了错误、保留了复核链路，并能被他人稳定复用', score: 4 },
      { label: '是否让团队觉得体验更酷、更有科技感', score: 2 },
      { label: '是否有清晰指标、失败样本和下一轮优化计划', score: 3 },
    ],
  },
];

export const questionBank = questionSeeds.map(createQuestion);

export function getQuestionById(questionId: string) {
  return questionBank.find((question) => question.id === questionId);
}
