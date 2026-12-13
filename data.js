// Structured curriculum, analogies, 24 tiered concepts, real subnets, co-op & growth data.
const IsleData = (() => {
  const analogies = {
    subtitle: {
      name: '直播字幕',
      short: '直播字幕',
      hook: '直播间半秒就翻页，上一页的字幕再准，下一页才到也来不及播。',
      map: '矿工 = 做字幕转写的团队 · 验证者 = 核对错字与时延的质检员 · 子网 = 某类节目约定的交付规范',
      limit: '类比边界：真实子网没有统一电视台定价，也未必逐条按单现结。'
    },
    delivery: {
      name: '限时外卖',
      short: '外卖配送',
      hook: '菜做得再好吃，超过约定送达时间被拒收，这一单也拿不到有效分。',
      map: '矿工 = 履约骑手与后厨 · 验证者 = 抽查时效与品质的质检员 · 子网 = 某品类的派单与验收规则',
      limit: '类比边界：真实子网没有中心化平台统一发薪，协议奖励与顾客付款是两本账。'
    },
    exam: {
      name: '阅卷考试',
      short: '多考官阅卷',
      hook: '出题方规定及格线和交卷时间，多位考官打分，但每位考官的权重并不一样。',
      map: '矿工 = 答题者 · 验证者 = 独立阅卷考官 · Yuma = 限制个别极端高分的综合统分法',
      limit: '类比边界：验证者并不总持有唯一标准答案，且多数权益偏袒时统分裁剪也有边界。'
    },
    ranked: {
      name: '游戏排位',
      short: '赛季排位',
      hook: '你自己的操作水平没变，但同段位对手变强了，你的相对排名和份额就会下降。',
      map: '矿工 = 参赛选手 · 验证者 = 裁判与赛后评分 · 周期结算 = 赛季结算与段位变化',
      limit: '类比边界：子网奖励未必赢家通吃，且虚拟胜场绝不会自动变成真实代币。'
    },
    api: {
      name: 'API 服务',
      short: '后端 API',
      hook: 'HTTP 200 只代表返回成功，不代表满足 SLA 时限、字段规范和相对评分排名。',
      map: '矿工 = 推理/计算服务节点 · 验证者 = 独立拨测与基准评测端 · Metagraph = 链上状态快照',
      limit: '类比边界：有的子网不靠实时 RPC 计分，而是批量评测提交的模型、权重或训练成果。'
    }
  };

  const interviewGoals = [
    { id: 'explain', label: '向朋友讲明白 Bittensor', hint: '零基础推荐' },
    { id: 'miner', label: '知道我的模型/代码能做什么', hint: '矿工工程' },
    { id: 'validate', label: '学会判断 AI 结果靠不靠谱', hint: '验证评测' },
    { id: 'economics', label: '搞清奖励从哪来、值不值投入', hint: '经济与成本' },
    { id: 'product', label: '我有产品想法，看能否用子网解', hint: '产品/机制' },
    { id: 'community', label: '认识伙伴、共创内容或带新人', hint: '导师与社区' },
    { id: 'explore', label: '还不确定，先带我体验一局', hint: '3 分钟试玩' }
  ];

  const interviewBackgrounds = [
    { id: 'ai_user', label: '只用过聊天/生图 AI' },
    { id: 'ops_biz', label: '做过业务、表格或产品' },
    { id: 'coder', label: '写过代码、接过 API' },
    { id: 'ml_eng', label: '训练或评测过 AI 模型' },
    { id: 'web3', label: '接触过钱包、链或质押' },
    { id: 'subnet_doc', label: '读过子网文档或跑过节点' },
    { id: 'community', label: '组织过课程、社群或开源' }
  ];

  const personaPresets = [
    { id: 'novice', name: '林同学 · 零基础手机党', goal: 'explain', backgrounds: ['ai_user'], minutes: 3, analogy: 'subtitle' },
    { id: 'backend', name: '陈工程师 · 后端切入链', goal: 'miner', backgrounds: ['coder'], minutes: 25, analogy: 'api' },
    { id: 'researcher', name: '方研究员 · AI 模型背景', goal: 'validate', backgrounds: ['ml_eng', 'coder'], minutes: 25, analogy: 'exam' },
    { id: 'web3', name: '许同学 · 熟悉链关心回报', goal: 'economics', backgrounds: ['web3'], minutes: 10, analogy: 'ranked' },
    { id: 'pm', name: '周产品 · 关注客户无 GPU', goal: 'product', backgrounds: ['ops_biz'], minutes: 15, analogy: 'delivery' },
    { id: 'organizer', name: '韩组织者 · 社群带教共创', goal: 'community', backgrounds: ['community'], minutes: 10, analogy: 'subtitle' }
  ];

  // 24 core concept cards organized by priority tiers A–E (Doc 03).
  const concepts = [
    { tier: 'A', term: 'Bittensor', plain: '让不同团队按各自规则组织有用 AI 工作并按结果评价分配的网络。', check: '网络里只有一种任务吗？不，每个子网各自定义任务与评分。' },
    { tier: 'A', term: 'Subnet 子网', plain: '一类具体 AI 工作加上一套竞争、验收与分配规则。', check: '两个子网可以用相反评分方向吗？可以，如正确率越高越好 vs 误差越低越好。' },
    { tier: 'A', term: 'Miner 矿工', plain: '按子网规范交付结果、模型、数据或算力的参与者或程序。', check: '显卡越贵一定赢吗？不一定，不满足时限、格式或规则照样零分。' },
    { tier: 'A', term: 'Validator 验证者', plain: '对矿工交付做独立抽测、评估并提交相对推荐权重的评测方。', check: '验证者一定是付费客户或出块节点吗？不一定，角色职责独立。' },
    { tier: 'A', term: 'Incentive Mechanism 激励机制', plain: '规定「做什么得分、分数如何变成奖励」的整套规则。', check: '设计机制先问什么？先问「如果有人只想低成本拿高分，会钻什么空子？」' },
    { tier: 'A', term: 'Score 任务分', plain: '某一把评测尺子量出的原始表现（如答对题数、误差值、延迟）。', check: '误差 2 和误差 5 哪个好？误差类指标越低越好，先看评分方向！' },

    { tier: 'B', term: 'Weights 权重', plain: '一位验证者提交的、表达对各矿工相对推荐比例的向量。', check: '打 90 分就占 90% 份额吗？不是，权重是归一化后的相对推荐。' },
    { tier: 'B', term: 'Stake Weight 有效权益', plain: '汇总多位验证者意见时决定单票影响力的权益口径。', check: '两票一定压过一票吗？不一定，按有效权益而非验证者人数。' },
    { tier: 'B', term: 'Yuma Consensus 共识', plain: '按有效权益裁剪异常高分并汇总矿工权重的默认机制之一。', check: '多数权益一起偏袒时会怎样？裁剪上限会被撑开，防不住多数偏袒。' },
    { tier: 'B', term: 'κ 共识阈值', plain: '保留某一档矿工权重所需的最低累计有效权益比例（示例中 κ=0.5）。', check: 'κ 是矿工及格率吗？不是，它是验证者有效权益的支持门槛。' },
    { tier: 'B', term: 'Emission 发行分配', plain: '协议按链上规则产生并向子网及参与者分配的激励数量。', check: '发行量等于客户付费收入吗？不是，二者属于不同账本。' },
    { tier: 'B', term: 'TAO / Alpha', plain: 'TAO(τ) 是网络原生单位；Alpha(α) 是各工作子网各自的代币单位。', check: '不同子网的 1 α 等值吗？不等值，不能直接相加或等同为 TAO。' },

    { tier: 'C', term: 'Subtensor 底层链', plain: '记录注册、权益、权重状态并执行链上结算规则的底层区块链。', check: 'AI 推理都在链上跑吗？不，工作通常在链外，链上存状态与结算。' },
    { tier: 'C', term: 'Block / Tempo / Epoch', plain: '链出块节拍、子网周期参数与一轮权重结算上下文。', check: '刚交付没见到奖励就失败了吗？未必，可能是本轮周期尚未更新。' },
    { tier: 'C', term: 'NetUID / UID', plain: 'NetUID 是子网编号；UID 是你在该子网内可被替换的席位号。', check: '两子网的同号 UID 是同一人吗？不是，各子网独立分配席位。' },
    { tier: 'C', term: 'Coldkey / Hotkey', plain: 'Coldkey 管核心资产与高权限；Hotkey 用于日常节点运行操作。', check: '求助或学习需要发密钥吗？绝对不要向任何人泄露助记词或私钥！' },
    { tier: 'C', term: 'Metagraph 网络快照', plain: '某一区块时点上子网内全部节点、权重与状态的快照表。', check: '只看快照为 0 能定性原因吗？不能，需结合服务日志与结算周期。' },
    { tier: 'C', term: 'Immunity / Pruning', plain: '新注册节点在保护期内避免被满员替换；到期后按淘汰分竞争席位。', check: '保护期保证赚钱吗？不保证！它只保护席位，不保底收益。' },

    { tier: 'D', term: 'Incentive / Dividend', plain: '矿工侧激励桶与验证者/质押者侧分红桶的不同分配口径。', check: '同一节点兼任两职怎么看？必须把矿工所得与验证分红分开核账。' },
    { tier: 'D', term: 'Staker / Take', plain: '向验证者委托权益的质押者，以及验证者按规则保留的分红比例。', check: 'Take 是客户订单抽成吗？不是，它只作用于协议验证分红。' },
    { tier: 'D', term: 'Permit 验证许可', plain: '在特定权益与排名条件下获得有效提交权重资格的许可。', check: '有 UID 就一定能有效设权吗？不一定，须先满足许可条件。' },
    { tier: 'D', term: 'API Token (词元)', plain: '大模型推理服务计费常用的文字处理计量单位。', check: '处理 1,000 个 API token 会赚 1,000 个代币吗？不会，纯属同名异义！' },

    { tier: 'E', term: 'Bonds 验证者债券', plain: 'Yuma 中衡量验证者历史评估准确度与矿工绑定关系的跨期状态量。', check: '它是现实金融债券吗？不是，它用于计算跨周期的验证者分红。' },
    { tier: 'E', term: 'Root / Beta (β)', plain: 'Root 是 NetUID 0；Root Reborn 中的 β 是某验证者篮子的份额计数。', check: 'β 是通用新币吗？不是，它是特定质押篮子的份额记账单位。' }
  ];

  // Three real Bittensor subnets breaking single-mode stereotypes (Doc 01 Section 6).
  const realSubnets = [
    {
      name: 'Chutes · 推理与算力服务',
      tag: '真实商业账单对比',
      delivery: '托管模型推理或私有算力实例，按输入输出 API token 或用时对外计费。',
      evalFocus: '区分「推理词元 (API token)」「客户账单」「算力成本」与「协议 Alpha 分配」。',
      trap: '公开定价页只证明标价，不能直接推导矿工或网关的净利润。',
      links: [
        ['公开定价', 'https://chutes.ai/pricing'],
        ['矿工仓库', 'https://github.com/chutesai/chutes-miner']
      ]
    },
    {
      name: 'Synth · 概率分布预测',
      tag: '评分方向反转 (CRPS ↓)',
      delivery: '矿工提交多条未来可能路径构成的概率分布，而非单一猜测点。',
      evalFocus: '验证者等真实观测落定后使用 CRPS 等指标评估——误差越低越好！',
      trap: '习惯「分数越大越好」的新手容易在误差类子网把最差模型当最优。',
      links: [['任务说明', 'https://github.com/synthdataco/synth-subnet/blob/main/README.md']]
    },
    {
      name: 'Affine · 持续演进合约',
      tag: '版本核对防旧攻略',
      delivery: '围绕训练数据、模型改进与自动化评测动态更新任务规范与门槛。',
      evalFocus: '先核对当前生效版本、日期和公开证据，不盲信群聊截图或过时教程。',
      trap: 'Bittensor 11 已移除旧通信组件，直接照搬旧模板会在线上直接失联。',
      links: [
        ['当前合约', 'https://affine.io/llms.txt'],
        ['项目仓库', 'https://github.com/AffineFoundation/affine']
      ]
    }
  ];

  // 4-line system panorama (Doc 01 Section 2).
  const systemLines = [
    {
      name: '产品线 · 真实需求',
      flow: '需求方 → 应用/网关 → 具体任务 → 矿工交付 → 服务商整合 → 用户使用',
      note: '并非每个子网都直接从付费订单开始，也存在纯评测或研究型子网。'
    },
    {
      name: '评测线 · 质量信号',
      flow: '子网团队定规则 → 验证者抽测打分 → 提交相对权重 → 网络周期结算 → 反馈迭代',
      note: '工作多在链外执行，链上保存注册、权益、权重并按机制结算。'
    },
    {
      name: '经济线 · 双轨独立',
      flow: '轨1：协议发行 → 子网池 → 矿工/验证者/所有者桶 ｜ 轨2：客户付款 → 服务商收入 → 算力与返工成本',
      note: '两条经济线只有在明确商业合约下才相连，不能混算成同一笔利润。'
    },
    {
      name: '社区线 · 共创增长飞轮',
      flow: '用户/学员遇坑 → 提炼可复现反例 → 同伴独立复核 → 变成新教学关卡 → 帮助下一位新人',
      note: '矿工岛把每一次真实失败沉淀为社区共享资产，形成持续迭代的生态人才飞轮。'
    }
  ];

  // 6 specialized career tracks (Doc 03 Section 5).
  const tracks = [
    {
      name: '矿工工程与运维',
      title: '把协议写进函数与排查树',
      desc: '完成代码工坊并导出 Python 跑通 15 个样本；学会读懂网络快照与日志边界，区分交付失败、字段缺失与周期延迟。',
      deliverable: '可复现故障排查记录 + 本地 miner.py',
      action: 'lab',
      target: 0
    },
    {
      name: '验证与模型评测',
      title: '抓背题漏洞，也保护合法变体',
      desc: '设计公开样例之外的新测试，揪出查表机器人；同时加入等价正确实现与合法变体，统计漏判、误判和评测成本。',
      deliverable: '含正例/反例/边界例的最小评测集',
      action: 'jump',
      target: 1
    },
    {
      name: '网络与经济分析',
      title: '用四本账做亏损压力测试',
      desc: '严格拆清学习积分、任务分、子网 Alpha 桶份额与客户收支；在对手升级或返工增加时定量判断何时应停止投入。',
      deliverable: '单位严谨的四本账与亏损边界分析表',
      action: 'jump',
      target: 3
    },
    {
      name: '子网机制设计',
      title: '测出激励边界并防低成本套利',
      desc: '对比 35% 与 55% 有效权益的 Yuma 边界；在《失约的字幕》中修补规则盲点，让同伴红队找漏洞后再做回归验证。',
      deliverable: '经红队攻击并修复的一页评分规范',
      action: 'coop',
      target: 2
    },
    {
      name: '应用与产品商业',
      title: '用客户验收倒推子网价值',
      desc: '对照 Chutes/Synth 等真实案例，明确无补贴时客户愿为何结果买单、什么错误不可容忍以及中心化替代基线。',
      deliverable: '客户验收条件、替代对照与付费假设',
      action: 'atlas',
      target: 0
    },
    {
      name: '导师与社区共建',
      title: '把踩过的坑变成下一人的第一课',
      desc: '用「错题变关卡」把真实误解封装成不泄底挑战卡，让另一位新人无须你在场也能独立复现并讲清原理。',
      deliverable: '经第三方独立复现的 UGC 挑战卡',
      action: 'ugc',
      target: 0
    }
  ];

  // 7-layer reward architecture (Doc 06 Section 1).
  const rewards = [
    { level: 'L1 · 因果反馈', trigger: '每次决策后即时呈现', value: '立刻看见哪条硬约束改变了结果，答错不扣体力、不羞辱。' },
    { level: 'L2 · 岛屿成长纪念', trigger: '首次掌握一项核心能力', value: '在像素群岛解锁小帆船、热气球、风车、浮标、码头、彩虹（重复刷关不注水）。' },
    { level: 'L3 · 独立能力证据', trigger: '无提示换题答对并说明理由', value: '区分「首次独立通过」与「练习通过」，可导出 JSON 由独立脚本复算。' },
    { level: 'L4 · 多目标精进纪录', trigger: '改造赛刷新最低成本或最快交付', value: '同航线帕累托多解并列展示，拒绝把所有路线压进单一内卷榜单。' },
    { level: 'L5 · 共创与同伴认可', trigger: '错题卡被他人复现或纠错获采纳', value: '获得署名或匿名感谢、专题选择权与社区复核资格，不靠拉人头计分。' },
    { level: 'L6 · 作品集与导师评审', trigger: '完成专长毕业作品', value: '沉淀可验证的技术/评测/机制作品集，换取公开透明的导师评审时段。' },
    { level: 'L7 · 真实委托与协议认知', trigger: '有独立预算与验收的真实服务需求', value: '区分「合同制教育/评测服务报酬」与「真实网络协议分配」；本展示严守无资金模拟。' }
  ];

  // Preset UGC Community Challenges so learners/judges can immediately try peer cards!
  const sampleChallenges = [
    {
      title: '误差反向陷阱 · 别选最大数',
      task: '天气概率预测（CRPS 误差越低越好），限时 750 ms，预算 5 点',
      dir: 'lower',
      limitMs: 750,
      limitCost: 5,
      flawNote: '我一开始惯性选了数字最大的方案，后来才发现这一列是预测误差，越小越好！',
      evidence: '先划掉超时的 780ms 方案，再在合格者里找误差最小的 3（而不是 4）。',
      opts: [
        { name: '极准慢机', metric: 1, ms: 780, cost: 4 },
        { name: '稳健预报', metric: 3, ms: 700, cost: 4 },
        { name: '快但粗略', metric: 4, ms: 610, cost: 2 }
      ]
    },
    {
      title: '预算卡死 · 贵模型出局',
      task: '文档检索（正确题数越高越好），限时 700 ms，预算 4 点',
      dir: 'higher',
      limitMs: 700,
      limitCost: 4,
      flawNote: '只盯着 680 ms 没超时，忘了检查预算上限 4 点，把 5 点的 A 选成了冠军。',
      evidence: 'A 超预算出局；B 与 C 都合格，比较答对题数 9 > 8，选 B。',
      opts: [
        { name: '高配甲', metric: 10, ms: 680, cost: 5 },
        { name: '合算乙', metric: 9, ms: 690, cost: 4 },
        { name: '极简丙', metric: 8, ms: 450, cost: 2 }
      ]
    }
  ];

  return {
    analogies,
    interviewGoals,
    interviewBackgrounds,
    personaPresets,
    concepts,
    realSubnets,
    systemLines,
    tracks,
    rewards,
    sampleChallenges
  };
})();
if (typeof module !== 'undefined') module.exports = IsleData;
