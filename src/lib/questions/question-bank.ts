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
    id: 'human-collab-01',
    dimension: 'humanCollaboration',
    prompt:
      '在设计复杂业务推理任务时，如果希望同时提升输出准确率与可解释性，最优先尝试哪种 Prompt 策略？',
    options: [
      { label: '只用 Zero-Shot，并把格式要求写得更严格', score: 1 },
      { label: 'Few-Shot 配合中间推理示例，让模型显式展开思路', score: 4 },
      { label: '持续加长 System Prompt，把背景一次性写全', score: 2 },
      { label: '先把 Temperature 调低，尽量减少随机性', score: 3 },
    ],
  },
  {
    id: 'human-collab-02',
    dimension: 'humanCollaboration',
    prompt:
      '在企业 RAG 系统里，如果一味把 Top-K 召回数量调大，最容易先出现什么问题？',
    options: [
      { label: '模型推理更快，因为上下文变得更充分', score: 1 },
      { label: '上下文噪声变多，回答精度反而可能下降', score: 4 },
      { label: 'Embedding 会被自动重算，导致索引失效', score: 2 },
      { label: '回答长度会更短，但准确率通常不受影响', score: 3 },
    ],
    criticalRisk: 'no-source-check',
  },
  {
    id: 'human-collab-03',
    dimension: 'humanCollaboration',
    prompt:
      '你要设计一个“门店自动化巡检 Agent”，它会调用 `get_store_data`、`analyze_image`、`generate_report` 三个工具。哪条执行链更合理？',
    options: [
      { label: '先生成报告，再补门店数据和图片结论，最后统一修正', score: 1 },
      { label: '先拿门店信息，再分析巡检图片，最后基于两者生成报告', score: 4 },
      { label: '先分析图片并出初判，再让模型自行补足门店背景', score: 2 },
      { label: '先生成结论草稿，只有不足时再补工具调用', score: 3 },
    ],
  },
  {
    id: 'human-collab-04',
    dimension: 'humanCollaboration',
    prompt:
      '企业已有 10 万条高质量客服问答数据，预算有限，希望把开源模型调成更像自家客服的表达方式。首选方案是什么？',
    options: [
      { label: '重新做大规模预训练，让模型先学完全部领域知识', score: 1 },
      { label: '单纯依赖 RAG，让模型通过检索学会企业口吻', score: 2 },
      { label: '使用 LoRA 这类高效微调方案，重点调整表达与指令跟随', score: 4 },
      { label: '只靠 Prompt Engineering，把口吻规范全部写进提示词', score: 3 },
    ],
  },
  {
    id: 'human-collab-05',
    dimension: 'humanCollaboration',
    prompt:
      '为了缓解用户等待大模型长文本输出的体验问题，最常见且有效的工程手段是什么？',
    options: [
      { label: '前后端采用 Streaming / SSE，让结果逐步返回', score: 4 },
      { label: '把所有回答都先缓存，避免模型再生成', score: 2 },
      { label: '统一把 Temperature 调低，减少生成时长', score: 1 },
      { label: '只保留短回答模式，让模型少说一些', score: 3 },
    ],
  },
  {
    id: 'human-collab-06',
    dimension: 'humanCollaboration',
    prompt:
      '如果你要求模型“只输出 JSON”，但它偶尔还是会在前面加说明文字，哪种处理方式最稳？',
    options: [
      { label: '继续加长提示词，多次强调“不要说废话”', score: 2 },
      { label: '只把 Temperature 设为 0，让模型更克制', score: 3 },
      { label: '使用强约束提示，并在 API 层启用 JSON Mode / schema 输出', score: 4 },
      { label: '让模型先输出解释，再要求它自己二次整理成 JSON', score: 1 },
    ],
  },
  {
    id: 'human-collab-07',
    dimension: 'humanCollaboration',
    prompt:
      'RLHF（基于人类反馈的强化学习）最核心的价值是什么？',
    options: [
      { label: '让模型更快学会最新新闻和外部知识', score: 1 },
      { label: '让模型输出更符合人类偏好、安全边界与价值对齐', score: 4 },
      { label: '显著扩大模型上下文长度，减少截断问题', score: 2 },
      { label: '直接降低模型推理延迟和 GPU 成本', score: 3 },
    ],
  },
  {
    id: 'human-collab-08',
    dimension: 'humanCollaboration',
    prompt:
      '在 Multi-Agent 架构里，多个 Agent 之间最合理的协作方式更接近哪一种？',
    options: [
      { label: '只能共享同一段自然语言上下文，不能交换结构化信息', score: 1 },
      { label: '可以通过消息机制传递结构化参数或 JSON，再决定下一步动作', score: 4 },
      { label: '必须共用同一个模型实例，否则无法完成协作', score: 2 },
      { label: '最好不要互相通信，只让一个主 Agent 顺序执行全部流程', score: 3 },
    ],
  },
  {
    id: 'professional-01',
    dimension: 'professional',
    prompt:
      '在构建企业内部知识库的 RAG 系统时，最影响后续检索质量的前置步骤是什么？',
    options: [
      { label: '先把文档一次性全部向量化，不必单独考虑分块策略', score: 2 },
      { label: '设计合适的 Chunking 策略，控制切分粒度与重叠方式', score: 4 },
      { label: '优先优化 Prompt，让模型先更会理解长文档', score: 1 },
      { label: '只要 Tokenization 做好，检索粒度问题可以忽略', score: 3 },
    ],
  },
  {
    id: 'professional-02',
    dimension: 'professional',
    prompt:
      '要把企业 BigQuery 数据与 LLM 结合，做“自然语言转 SQL”报表查询，哪条链路更合理？',
    options: [
      { label: '用户提问后让 LLM 直接输出结论，不必真的执行 SQL', score: 1 },
      { label: '用户提问后先固定查全库，再让模型自己筛出需要的数据', score: 2 },
      { label: '让 LLM 结合 Schema 生成 SQL，后端校验执行，再基于结果生成解释', score: 4 },
      { label: '把所有表都导进向量库，只靠 RAG 生成 SQL 和答案', score: 3 },
    ],
  },
  {
    id: 'professional-03',
    dimension: 'professional',
    prompt:
      '下面这段批量调用大模型 API 的 Python 伪代码，最明显的性能问题是什么？',
    options: [
      { label: '模型版本太新，导致冷启动时间更长', score: 1 },
      { label: '请求串行执行，整体吞吐会被单次等待时间锁住', score: 4 },
      { label: '没有设置 Temperature，返回内容可能不够稳定', score: 2 },
      { label: '没有写 Few-Shot，模型就无法批量处理多个任务', score: 3 },
    ],
  },
  {
    id: 'professional-04',
    dimension: 'professional',
    prompt:
      '在评估检索系统排序质量时，下面哪个指标更常用来衡量“结果排得好不好”？',
    options: [
      { label: 'BLEU，因为它最能反映检索候选集合的覆盖度', score: 1 },
      { label: 'MRR / NDCG，因为它们直接关注高位结果的排序质量', score: 4 },
      { label: 'Latency，因为检索越快通常排序越准确', score: 2 },
      { label: '只看 Recall 就够了，排序质量不影响最终可用性', score: 3 },
    ],
  },
  {
    id: 'professional-05',
    dimension: 'professional',
    prompt:
      '在当前 AI IDE 与 Vibe Coding 场景中，用来标准化模型与本地/云端上下文交互的协议是什么？',
    options: [
      { label: 'REST API，因为所有本地上下文最终都要变成 HTTP 请求', score: 2 },
      { label: 'MCP，因为它就是为模型上下文接入设计的标准协议', score: 4 },
      { label: 'GraphQL，因为它最适合动态生成开发上下文', score: 3 },
      { label: 'gRPC，因为二进制协议天然比上下文协议更适合 AI 工具', score: 1 },
    ],
  },
  {
    id: 'professional-06',
    dimension: 'professional',
    prompt:
      '如果一个长文本摘要 Agent 的 BLEU 分数很高，哪种判断更稳？',
    options: [
      { label: '可以直接上线，因为字面重合高就说明摘要质量稳定', score: 1 },
      { label: '还需要人工或 LLM-as-a-Judge 评估语义一致性与幻觉风险', score: 4 },
      { label: '只要再补一些 Few-Shot 样例，就可以替代后续验收', score: 2 },
      { label: '只要把摘要输出变短，就不再需要单独评估了', score: 3 },
    ],
  },
  {
    id: 'professional-07',
    dimension: 'professional',
    prompt:
      '售后业务部门希望“让 AI 直接给出下季度保养套餐和常规维修工时的定价”。作为产品经理，更合理的需求重构是什么？',
    options: [
      { label: '让模型直接输出门店级定价，区域经理只做抽检', score: 1 },
      { label: '让模型基于历史工单、毛利和到店频次生成三套建议区间，再由售后运营与财务审批', score: 4 },
      { label: '接入竞品报价和评价后，让模型直接生成统一终版价表', score: 2 },
      { label: '先让模型自动做门店分群，再直接对高潜门店执行差异化调价', score: 3 },
    ],
    criticalRisk: 'boundary-blindness',
  },
  {
    id: 'professional-08',
    dimension: 'professional',
    prompt:
      '关于“私有化部署开源模型”和“直接调用云端闭源 API”，哪组判断更稳？',
    options: [
      { label: '私有化一定更便宜，云端一定更适合任何试点项目', score: 1 },
      { label: '私有化更利于数据合规，但算力与运维更重；云端接入更快，但要处理隐私与合规边界', score: 4 },
      { label: '两者只差部署位置，实际能力和风险几乎一样', score: 2 },
      { label: '云端模型能力通常更强，所以私有化基本没有存在意义', score: 3 },
    ],
  },
  {
    id: 'ai-cognition-01',
    dimension: 'aiCognition',
    prompt:
      'MoE（Mixture of Experts）架构近两年被大量采用，最核心的优势更接近哪一项？',
    options: [
      { label: '在大参数规模下控制实际激活参数量，兼顾能力与推理效率', score: 4 },
      { label: '天然解决幻觉问题，让模型几乎不再犯事实错误', score: 1 },
      { label: '把上下文窗口无限拉长，长文场景不再需要检索', score: 2 },
      { label: '让模型原生支持视频生成与多模态编辑', score: 3 },
    ],
  },
  {
    id: 'ai-cognition-02',
    dimension: 'aiCognition',
    prompt:
      '团队想用历史客户工单来训练客服 Agent，其中包含姓名、电话和车牌号。送入云端 Embedding 模型前，最关键的合规动作是什么？',
    options: [
      { label: '先把 Top-K 调低，避免敏感字段被过多召回', score: 2 },
      { label: '先做 PII 脱敏或去标识化，再进入向量化流程', score: 4 },
      { label: '先换成更大的模型，因为大模型通常更会保护隐私', score: 1 },
      { label: '先把字段顺序打乱，减少模型记住个人信息的概率', score: 3 },
    ],
    criticalRisk: 'boundary-blindness',
  },
  {
    id: 'ai-cognition-03',
    dimension: 'aiCognition',
    prompt:
      '针对“门店终端离线运行的实时语音识别与简单意图分类”场景，更合适的模型策略是什么？',
    options: [
      { label: '优先用端侧小模型，平衡延迟、资源占用和离线可用性', score: 4 },
      { label: '直接上百亿参数模型，能力越强越不容易出错', score: 1 },
      { label: '优先做 RAG，把全部制度资料接进去再考虑端侧约束', score: 2 },
      { label: '先上多模态大模型，哪怕端侧资源紧张也更稳妥', score: 3 },
    ],
  },
  {
    id: 'ai-cognition-04',
    dimension: 'aiCognition',
    prompt:
      '关于企业内部文本分类、标签归并这类简单任务，哪种判断更稳？',
    options: [
      { label: '参数越大的模型性价比一定越高，因为泛化能力最强', score: 1 },
      { label: '应先看任务复杂度、延迟和成本，小模型或传统方法有时更划算', score: 4 },
      { label: '只要是中文场景，就应该统一使用最大模型避免边界问题', score: 2 },
      { label: '只要把 Prompt 写够长，小模型和大模型的差别就可以忽略', score: 3 },
    ],
  },
  {
    id: 'ai-cognition-05',
    dimension: 'aiCognition',
    prompt:
      '如果 Agent 生成的内容可能有错，下面哪组 UI/UX 设计更有助于用户纠偏和自检？',
    options: [
      { label: '只放一个“重新生成”按钮，把界面做得足够干净', score: 2 },
      { label: '提供重试、反馈入口和引用来源，让用户能追溯与纠错', score: 4 },
      { label: '只加免责声明，提示“AI 可能犯错”即可', score: 1 },
      { label: '默认隐藏低置信度回答，尽量避免用户看见不稳定输出', score: 3 },
    ],
  },
  {
    id: 'ai-cognition-06',
    dimension: 'aiCognition',
    prompt:
      '把外部网页内容接进企业知识助手时，最容易被低估的安全风险是什么？',
    options: [
      { label: '网页内容太长会抬高 Embedding 成本，影响预算可控性', score: 2 },
      { label: '网页里的 Prompt Injection 可能污染回答逻辑，甚至影响工具调用', score: 4 },
      { label: '只要来源是内部收藏的网址，就不需要再做内容级清洗', score: 1 },
      { label: '先把网页转成 PDF 再接入，基本就能规避绝大多数风险', score: 3 },
    ],
    criticalRisk: 'boundary-blindness',
  },
  {
    id: 'ai-cognition-07',
    dimension: 'aiCognition',
    prompt:
      '如果要做“客服质检 + 图片工单复核”试点，预算有限且请求复杂度差异很大，哪种模型策略更合理？',
    options: [
      { label: '所有请求统一走 GPT-5.4，减少路由和治理复杂度', score: 2 },
      { label: '简单分类和抽取走轻量模型，跨模态高风险复核再路由给 GPT-5.4', score: 4 },
      { label: '全部改用本地 7B 模型，先把成本压到最低再说', score: 3 },
      { label: '先做 RAG，不需要优先区分模型能力层级', score: 1 },
    ],
  },
  {
    id: 'ai-cognition-08',
    dimension: 'aiCognition',
    prompt:
      '以下哪类企业场景，传统 RPA 往往比基于大模型的 Agent 更稳定、更划算？',
    options: [
      { label: '阅读开放式客户邮件并判断潜在情绪和意图', score: 1 },
      { label: '对模糊故障描述做多轮推理并生成跟进建议', score: 2 },
      { label: '在固定系统界面中按规则执行重复点击、录入和搬运', score: 4 },
      { label: '对跨渠道投诉内容做摘要并归纳潜在根因', score: 3 },
    ],
  },
  {
    id: 'ai-thinking-01',
    dimension: 'aiThinking',
    prompt:
      '业务部门要做一个“产值时光机”，分析过去三年的历史工单并找出潜在客户跟进机会。第一层更合理的 AI 任务拆解是什么？',
    options: [
      { label: '先做一个超长 Prompt，让模型直接给出商机名单', score: 1 },
      { label: '拆成信息提取与推荐/打分两个子任务，再决定是否串联', score: 4 },
      { label: '先把所有工单都拿去做微调，后续场景再慢慢追加', score: 2 },
      { label: '先画 UI 和报表页面，模型能力可以在开发后期再补', score: 3 },
    ],
  },
  {
    id: 'ai-thinking-02',
    dimension: 'aiThinking',
    prompt:
      '为了同时控制大模型 API 成本和回答质量，在网关层引入 Semantic Router 后，哪种思路更合理？',
    options: [
      { label: '所有 Query 都发给最强模型，减少路由误判的可能性', score: 1 },
      { label: '复杂推理与高风险任务路由给强模型，简单抽取路由给轻量模型', score: 4 },
      { label: '只要是中文 Query 就统一走小模型，先保证单位成本最低', score: 2 },
      { label: '随机分流流量，让系统自动找到最优策略即可', score: 3 },
    ],
  },
  {
    id: 'ai-thinking-03',
    dimension: 'aiThinking',
    prompt:
      '如果要把现有 RPA 系统与 AI Agent 结合，哪种协同方式更能发挥两者的优势？',
    options: [
      { label: 'Agent 解析非结构化输入并产出结构化指令，RPA 消费指令执行确定性步骤', score: 4 },
      { label: 'RPA 先读取所有邮件做分类，Agent 再把分类结果润色成说明', score: 2 },
      { label: 'Agent 直接接管旧系统操作，RPA 只负责记日志和截屏', score: 1 },
      { label: 'RPA 负责主流程，只有碰到异常时才临时把片段丢给 Agent 判断', score: 3 },
    ],
  },
  {
    id: 'ai-thinking-04',
    dimension: 'aiThinking',
    prompt:
      '给大模型描述复杂业务规则时，为什么 Markdown 分级结构往往比大段混合文字更稳？',
    options: [
      { label: '因为结构化文本更利于模型定位层级、约束和条件关系', score: 4 },
      { label: '因为 Markdown 会自动让模型进入更高推理模式', score: 1 },
      { label: '因为大段文字只适用于英文，中文必须分级描述', score: 2 },
      { label: '因为 Markdown 能显著缩短 Token 数量，所以准确率更高', score: 3 },
    ],
  },
  {
    id: 'ai-thinking-05',
    dimension: 'aiThinking',
    prompt:
      '在规划一个全新的 AI 产品时，哪组内容最值得被明确写进 PRD，而不能只放在研发口头约定里？',
    options: [
      { label: '数据与上下文来源说明，以及评估样本、验收边界和兜底策略', score: 4 },
      { label: '更细的交互稿和页面状态机，模型部分可以沿用默认实现', score: 2 },
      { label: '投放目标和增长指标，先把商业化闭环写完整', score: 1 },
      { label: '竞品截图和品牌语气手册，先确保输出风格接近品牌', score: 3 },
    ],
  },
  {
    id: 'ai-thinking-06',
    dimension: 'aiThinking',
    prompt:
      '你在设计退款 Agent。哪种系统方案最能在不显著拖慢流程的前提下降低误退款风险？',
    options: [
      { label: '所有退款都人工逐条处理，彻底取消自动化环节', score: 3 },
      { label: '低风险规则内先给建议，高风险或超阈值场景必须人工确认', score: 4 },
      { label: '把 Temperature 设为 0 并加强 Prompt，就可以直接自动退款', score: 1 },
      { label: '让模型先给置信度，超过阈值就直接执行退款动作', score: 2 },
    ],
    criticalRisk: 'no-human-handoff',
  },
  {
    id: 'ai-thinking-07',
    dimension: 'aiThinking',
    prompt:
      '面对 10 万字的内部规范手册，如果单次处理成本太高，哪种系统设计更兼顾成本与答案可追溯性？',
    options: [
      { label: '预先切分建索引，按问题检索相关片段，再基于片段回答并附出处', score: 4 },
      { label: '先压成超长总摘要，再让模型围绕摘要反复问答', score: 3 },
      { label: '先微调一个小模型记住手册，再省去检索层', score: 2 },
      { label: '只整理高频 FAQ，剩余问题统一让模型自由发挥', score: 1 },
    ],
  },
  {
    id: 'ai-thinking-08',
    dimension: 'aiThinking',
    prompt:
      '你的 AI 应用上线后，内部员工大量输入“11111”“啊啊啊”这类无意义文本，导致 API 费用暴涨。最低成本且更可持续的拦截方案是什么？',
    options: [
      { label: '在进入大模型前加轻量规则或分类器，并配合速率限制直接拒答异常流量', score: 4 },
      { label: '把这类请求统一切到最便宜模型，先压低单次调用成本', score: 3 },
      { label: '只在前端增加提示和字数限制，默认用户会自我约束', score: 1 },
      { label: '优先做缓存命中，命中失败后仍照常走大模型处理', score: 2 },
    ],
  },
];

export const questionBank = questionSeeds.map(createQuestion);

export function getQuestionById(questionId: string) {
  return questionBank.find((question) => question.id === questionId);
}
