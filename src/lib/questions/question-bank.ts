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
    id: 'ai-thinking-01',
    dimension: 'aiThinking',
    prompt:
      '你要在今天 18:00 前给负责人一页“客户满意度下降原因”的初步说明。现在最值得先确认什么？',
    options: [
      { label: '现有材料里哪些现象已经足够稳定，可以先被当作观察结果', score: 4 },
      { label: '哪一种表达方式最容易让负责人快速接受', score: 2 },
      { label: 'AI 能不能先把材料整合成一版完整分析', score: 1 },
      { label: '是否应该等全部材料补齐后再开始判断', score: 3 },
    ],
  },
  {
    id: 'ai-thinking-02',
    dimension: 'aiThinking',
    prompt:
      '面对一个信息还不完整的新任务，哪种做法更像是在控制“伪进展”风险？',
    options: [
      { label: '先明确这一步只回答哪个小问题，不急着覆盖整个任务', score: 4 },
      { label: '先让 AI 给出完整答案，再回头删掉站不住的部分', score: 1 },
      { label: '先多做几版材料，从中挑一版最像正式成果的', score: 2 },
      { label: '先暂停所有判断，只做材料归档，什么都不解释', score: 3 },
    ],
  },
  {
    id: 'ai-thinking-03',
    dimension: 'aiThinking',
    prompt:
      '当 AI 在同一个任务上每次输出都略有不同，但大方向相似时，你更该先确认什么？',
    options: [
      { label: '任务目标、输入范围和输出格式是否定义得足够稳定', score: 4 },
      { label: '是不是应该立刻换成更强的模型再试一轮', score: 2 },
      { label: '多生成几次以后，能不能挑出一版最顺眼的', score: 1 },
      { label: '把更多材料一次性丢进去，先看结果会不会自然变稳', score: 3 },
    ],
  },
  {
    id: 'ai-thinking-04',
    dimension: 'aiThinking',
    prompt:
      '负责人明天要拿你的材料开会。如果你最担心的是“过早定论”，你会优先保住哪种价值？',
    options: [
      { label: '保住边界清晰，让这版只回答少量明确问题', score: 4 },
      { label: '保住结果完整，让这版尽量像接近定稿的材料', score: 1 },
      { label: '保住会议效率，让大家先围绕一个成型框架讨论', score: 3 },
      { label: '保住表达成熟，让材料显得更像正式汇报', score: 2 },
    ],
  },
  {
    id: 'ai-thinking-05',
    dimension: 'aiThinking',
    prompt:
      '你发现某个 AI 用法在个人工作里已经提效，但现在只能优先验证一件事。你最该先看什么？',
    options: [
      { label: '当前提效是否主要依赖你个人补救和隐性判断', score: 4 },
      { label: '能不能换更强模型继续把收益拉高', score: 2 },
      { label: '能不能先包装成案例，边推广边调整细节', score: 1 },
      { label: '团队成员愿不愿意接受这种新做法', score: 3 },
    ],
    dimensionWeights: [
      { dimension: 'aiThinking', weight: 0.7 },
      { dimension: 'professional', weight: 0.3 },
    ],
  },
  {
    id: 'ai-thinking-06',
    dimension: 'aiThinking',
    prompt:
      '你在做“异常现象归因”任务时，当前材料只能支持提出若干可能方向。最不该过早追求哪种输出？',
    options: [
      { label: '读起来像已经形成最终结论的完整解释', score: 4 },
      { label: '带待验证项的假设框架', score: 2 },
      { label: '只描述现象和证据缺口的中间稿', score: 3 },
      { label: '供负责人讨论的初步归因方向', score: 1 },
    ],
  },
  {
    id: 'ai-thinking-07',
    dimension: 'aiThinking',
    prompt:
      '在资源有限的情况下，你要先提升一个方向来判断 AI 方案值不值得继续做。你最先看什么？',
    options: [
      { label: '先看稳定性是否足够，不急着追求覆盖更多场景', score: 4 },
      { label: '先把场景做大，让收益更容易被看见', score: 1 },
      { label: '先把表达做得更完整，减少别人质疑', score: 2 },
      { label: '先尽量减少人工参与，让自动化比例更高', score: 3 },
    ],
  },
  {
    id: 'ai-thinking-08',
    dimension: 'aiThinking',
    prompt:
      '如果当前版本的任务目标是“形成可讨论判断”，哪种动作最容易造成方向被过早锁死？',
    options: [
      { label: '把初步归因写成已经成立的结论并直接绑定行动建议', score: 4 },
      { label: '用统一格式整理现象、依据和待确认项', score: 2 },
      { label: '先和负责人说明这版更适合讨论而不是拍板', score: 3 },
      { label: '先保留几个并行假设，让后续验证有空间', score: 1 },
    ],
  },
  {
    id: 'ai-thinking-09',
    dimension: 'aiThinking',
    prompt:
      '一个方案看起来已经开始提效，但你还没决定是否扩大使用。哪种问题最值得先问？',
    options: [
      { label: '这个收益是不是建立在错误代价低、且出错后能靠人补回来', score: 4 },
      { label: '有没有机会尽快把人工环节再砍掉一半', score: 2 },
      { label: '能不能让更多人尽快都用起来，形成规模效果', score: 1 },
      { label: '是否可以先写成方法论，对外展示团队能力', score: 3 },
    ],
  },
  {
    id: 'ai-thinking-10',
    dimension: 'aiThinking',
    prompt:
      '当你只能在“探索方向是否正确”和“确认结果能否直接使用”之间先做一个时，哪种选择更像高质量判断？',
    options: [
      { label: '先根据当前阶段决定哪一个更值钱，而不是默认都要同时追求', score: 4 },
      { label: '先优先追求结果完整，因为完整结果更容易被接受', score: 1 },
      { label: '先优先追求自动化，让系统自己给出较完整答案', score: 2 },
      { label: '先尽量避免任何解释，全部推迟到材料齐全再说', score: 3 },
    ],
  },
  {
    id: 'human-collab-01',
    dimension: 'humanCollaboration',
    prompt:
      '你要整理一份内部复盘材料，最后会给管理层看。哪种分工方式更稳？',
    options: [
      { label: '先由人定义这次复盘必须回答的问题，再让 AI 整理证据和摘要', score: 4 },
      { label: '先让 AI 生成完整复盘稿，再由人挑重点修改', score: 2 },
      { label: '先让 AI 总结，再根据它的输出反推应聚焦的问题', score: 1 },
      { label: '先由人把结论写完，AI 只负责语言润色和排版', score: 3 },
    ],
  },
  {
    id: 'human-collab-02',
    dimension: 'humanCollaboration',
    prompt:
      '你准备做一个内部辅助工具，帮助同事整理问题并形成初步判断。第一版时间很紧，你更会优先保什么？',
    options: [
      { label: '保判断归属清晰，让 AI 先做整理，人来承担最后判断', score: 4 },
      { label: '保结果完整，尽量让 AI 一次给出完整答案', score: 2 },
      { label: '保使用门槛低，尽量覆盖更多常见场景', score: 3 },
      { label: '保输出可信感，优先让页面和表达显得更成熟', score: 1 },
    ],
  },
  {
    id: 'human-collab-03',
    dimension: 'humanCollaboration',
    prompt:
      '你要让 AI 帮团队做“每周异常信息整理”。如果第一版只能保留一个人工作用点，最不该删的是哪一类？',
    options: [
      { label: '人工确认哪些问题需要升级处理', score: 4 },
      { label: '人工润色最后输出的表达方式', score: 2 },
      { label: '人工补几句说明，让材料更完整', score: 1 },
      { label: '人工在开始前先筛掉少量低价值信息', score: 3 },
    ],
    criticalRisk: 'no-human-handoff',
  },
  {
    id: 'human-collab-04',
    dimension: 'humanCollaboration',
    prompt:
      '一个团队希望把 AI 引入月度复盘流程。为了先做出可控的小版本，你更会先让 AI 负责什么？',
    options: [
      { label: '负责整理证据、提取现象和生成结构化初稿', score: 4 },
      { label: '负责直接给出优先级判断和最终结论', score: 1 },
      { label: '负责在材料不足时补足最像样的解释', score: 2 },
      { label: '负责把所有流程自动串起来，减少人工介入', score: 3 },
    ],
  },
  {
    id: 'human-collab-05',
    dimension: 'humanCollaboration',
    prompt:
      '你准备把一个重复任务交给 AI 连续执行。上线前最值得先设计的是什么？',
    options: [
      { label: '失败后如何停下、回退，以及在哪个节点必须交回人工', score: 4 },
      { label: '如何尽量减少人工查看次数，提高自动化比例', score: 2 },
      { label: '如何把最终输出写得更完整，减少别人追问', score: 1 },
      { label: '如何让 AI 一次性覆盖更多边缘情况，少做约束', score: 3 },
    ],
    criticalRisk: 'over-automation',
  },
  {
    id: 'human-collab-06',
    dimension: 'humanCollaboration',
    prompt:
      '同事希望你帮他把 AI 用进日常工作，但他对工具不熟。你更可能先做什么？',
    options: [
      { label: '先帮他把任务拆成“AI 做什么、人做什么”两段，再让他自己跑一遍', score: 4 },
      { label: '先把你自己的高效模板直接发给他，让他先照抄', score: 2 },
      { label: '先替他把任务做完，再等他以后慢慢理解过程', score: 1 },
      { label: '先推荐几个热门工具，让他自己去试哪个顺手', score: 3 },
    ],
  },
  {
    id: 'human-collab-07',
    dimension: 'humanCollaboration',
    prompt:
      '你发现某个 AI 流程在你手里运作稳定，但新同事经常把它用偏。你更应该优先补哪一层？',
    options: [
      { label: '补适用边界、反例和检查点，而不是只补更多模板', score: 4 },
      { label: '补更长的提示词，让别人不用自己判断', score: 2 },
      { label: '补更完整的输出格式，让结果看起来更一致', score: 1 },
      { label: '补更自动化的执行步骤，尽量减少人的参与', score: 3 },
    ],
  },
  {
    id: 'human-collab-08',
    dimension: 'humanCollaboration',
    prompt:
      '对于一份需要对外发送的正式内容，你会把 AI 放在流程的哪一层最稳？',
    options: [
      { label: '让 AI 提供结构、摘要或措辞建议，事实和承诺边界由人拍板', score: 4 },
      { label: '让 AI 直接输出最终版，只要人快速过一眼即可', score: 1 },
      { label: '让 AI 先给多版选择，再从中挑一版最顺眼的发出', score: 2 },
      { label: '完全不用 AI，避免任何协作可能带来的风险', score: 3 },
    ],
    criticalRisk: 'boundary-blindness',
  },
  {
    id: 'human-collab-09',
    dimension: 'humanCollaboration',
    prompt:
      '你准备把 AI 用进“自然语言查数据 + 给建议”的工具里。第一版最值得先控制哪一层？',
    options: [
      { label: '把高影响动作统一改成“模型建议 + 人工确认”', score: 4 },
      { label: '把回答写得尽量完整，减少同事追问', score: 2 },
      { label: '让模型能自由尝试更多动作，显得更聪明', score: 1 },
      { label: '把展示页面做得更成熟，先提升信任感', score: 3 },
    ],
    criticalRisk: 'no-human-handoff',
  },
  {
    id: 'human-collab-10',
    dimension: 'humanCollaboration',
    prompt:
      '如果一个 AI 协作流程必须暂时删掉一个环节才能上线，你更可能先删掉哪类环节？',
    options: [
      { label: '删掉对表达样式和展示形式的精修，先保留判断和接管环节', score: 4 },
      { label: '删掉人工确认，让整体链路更顺一些', score: 1 },
      { label: '删掉失败回退，先保证主流程能跑起来', score: 2 },
      { label: '删掉适用边界说明，等以后再补规则', score: 3 },
    ],
    criticalRisk: 'over-automation',
  },
  {
    id: 'professional-01',
    dimension: 'professional',
    prompt:
      '你拿到一份 AI 生成的“本周问题分析”材料。它读起来很顺，但证据和判断之间连接不够扎实。你更倾向把它当成什么？',
    options: [
      { label: '可供讨论的初步整理稿，还不足以直接支持明确动作', score: 4 },
      { label: '基本够用的管理汇报，只要再润色一下就能发', score: 2 },
      { label: '完全没有价值的材料，因为证据不完整就不该保留', score: 3 },
      { label: '可以直接推动下一步动作的分析结论，只需改措辞', score: 1 },
    ],
  },
  {
    id: 'professional-02',
    dimension: 'professional',
    prompt:
      '某份 AI 分析稿的问题不是“明显错误”，而是“看起来像已经想清楚了”。此时你最该警惕什么？',
    options: [
      { label: '表达的流畅度可能掩盖证据不足，让团队过早推进动作', score: 4 },
      { label: '材料写得太长，管理层可能没有耐心看完', score: 2 },
      { label: '材料风格太像 AI 写的，影响正式感', score: 1 },
      { label: '材料如果不够完整，最好完全重做，不保留任何部分', score: 3 },
    ],
  },
  {
    id: 'professional-03',
    dimension: 'professional',
    prompt:
      '你想把 AI 引入团队周报流程。第一轮试点最值得先验证的是什么？',
    options: [
      { label: '是否真的节省时间，同时没有把复核成本推高太多', score: 4 },
      { label: '是否让文字看起来更像专业汇报', score: 1 },
      { label: '是否能尽快替代全部人工总结动作', score: 2 },
      { label: '是否能让每个人都用同一个模板输出，风格完全一致', score: 3 },
    ],
  },
  {
    id: 'professional-04',
    dimension: 'professional',
    prompt:
      '某个 AI 用法在你个人手里已经有效，但准备推广给团队前，你最该担心什么？',
    options: [
      { label: '个人补救和隐性判断一旦拿掉，这套方法可能并不稳定', score: 4 },
      { label: '团队成员未必会喜欢新的工具界面', score: 2 },
      { label: '如果太依赖 AI，团队文化可能会变差', score: 3 },
      { label: '推广后模型响应速度变慢，体验会不够丝滑', score: 1 },
    ],
  },
  {
    id: 'professional-05',
    dimension: 'professional',
    prompt:
      '你用 AI 辅助准备一份给管理者看的异常说明。现在只能多做一件事来提高材料可用性，你会优先做什么？',
    options: [
      { label: '补足“哪些判断已有依据、哪些判断仍待确认”的标记', score: 4 },
      { label: '把整体表达改得更有结论感，减少管理者追问', score: 1 },
      { label: '再补一些行业背景，让材料读起来更丰富', score: 2 },
      { label: '增加更多图表，让结论显得更有说服力', score: 3 },
    ],
  },
  {
    id: 'professional-06',
    dimension: 'professional',
    prompt:
      '如果当前 AI 输出只适合拿来辅助思考，而不适合推动执行，你最可能从哪一点看出来？',
    options: [
      { label: '它能提出方向，但不足以说明为什么现在就该做具体动作', score: 4 },
      { label: '它写得不够正式，容易影响管理层印象', score: 2 },
      { label: '它没有覆盖所有可能性，所以暂时不能看', score: 3 },
      { label: '它不是人工写的，所以原则上不能用于执行', score: 1 },
    ],
  },
  {
    id: 'ai-cognition-01',
    dimension: 'aiCognition',
    prompt:
      '某团队说：“只要把内部文档接成 RAG，并让回答附来源，这个知识问答工具第一版就足够可靠了。”这个判断最容易忽略什么？',
    options: [
      { label: '有 RAG 和来源引用，也不代表答案已经适合直接执行或拍板', score: 4 },
      { label: 'RAG 检索速度可能不够快，用户体验会下降', score: 2 },
      { label: '只要来源够多，模型一般不会再出现 hallucination', score: 1 },
      { label: '第一版范围太小，用户可能感受不到技术先进性', score: 3 },
    ],
    criticalRisk: 'no-source-check',
  },
  {
    id: 'ai-cognition-02',
    dimension: 'aiCognition',
    prompt:
      '一个同事想做多步自动化，他说：“我们直接上 agent 就行，反正 agent 会自己判断下一步。”你最想先追问哪一层限制？',
    options: [
      { label: '哪些步骤允许 agent 自主决定，哪些步骤必须有人接管', score: 4 },
      { label: '现在用的是不是最新模型，能力够不够强', score: 2 },
      { label: '是不是先把 prompt 写得更长一点，agent 就会更稳', score: 1 },
      { label: '是否可以先增加更多可调用工具，让它覆盖更广场景', score: 3 },
    ],
    criticalRisk: 'no-human-handoff',
  },
  {
    id: 'ai-cognition-03',
    dimension: 'aiCognition',
    prompt:
      '有人说：“我们给模型加了 guardrails，所以高风险输出基本就控制住了。”这句话最可能制造什么伪安全感？',
    options: [
      { label: '把输出边界控制误当成任务效果和业务可靠性已经得到保证', score: 4 },
      { label: '让模型回答变短，用户觉得不够聪明', score: 2 },
      { label: '让 fine-tuning 这类方法显得没有必要', score: 3 },
      { label: '让 function calling 更难接入，开发效率会降低', score: 1 },
    ],
    criticalRisk: 'boundary-blindness',
  },
  {
    id: 'ai-cognition-04',
    dimension: 'aiCognition',
    prompt:
      '下面哪种情况更像“问题不在模型强不强，而在方法不对路”？',
    options: [
      { label: '需要回答依赖内部资料的问题，却一直只靠 prompt 堆要求', score: 4 },
      { label: '想让文案更自然，所以尝试换更新的模型', score: 2 },
      { label: '想让表达更统一，所以调整输出格式要求', score: 3 },
      { label: '想减少人工润色，所以多生成几版候选答案', score: 1 },
    ],
  },
  {
    id: 'ai-cognition-05',
    dimension: 'aiCognition',
    prompt:
      '你在评估“自然语言查数据并触发固定动作”的工具。哪种做法更接近 function calling / tool calling 的合理价值？',
    options: [
      { label: '让模型把自然语言请求映射成固定查询和固定动作，再把高风险动作交回人工确认', score: 4 },
      { label: '让模型只要懂了意图，就可以自由决定调用哪些动作并直接执行', score: 1 },
      { label: '让模型先回答一段完整解释，再由人自己猜它想调用什么', score: 2 },
      { label: '让模型先接更多外部工具，覆盖广了以后再考虑权限和回退', score: 3 },
    ],
    criticalRisk: 'over-automation',
  },
  {
    id: 'ai-cognition-06',
    dimension: 'aiCognition',
    prompt:
      '关于 Prompt Engineering、Context Engineering、evals 和 fine-tuning，哪种判断更稳？',
    options: [
      { label: '复杂任务往往不只是改提示词，还要补上下文、设计评估，再判断要不要调模型行为', score: 4 },
      { label: '只要 prompt 写得足够细，大多数任务都不需要再考虑其他层', score: 1 },
      { label: '只要先做 fine-tuning，评估和边界控制都可以往后放', score: 2 },
      { label: '先把所有方法都上齐，通常比先判断问题在哪更保险', score: 3 },
    ],
  },
];

export const questionBank = questionSeeds.map(createQuestion);

export function getQuestionById(questionId: string) {
  return questionBank.find((question) => question.id === questionId);
}
