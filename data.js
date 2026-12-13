// Miner Isle v3.5 Data: Less-is-More visual copy, plain-first concepts with verified official Bittensor guide excerpts & anchors, and L1/L2/L3 <=3 scenarios per tier.
const IsleData = (() => {
  // All verified scenarios (L1/L2/L3 each strictly exposes <= 3 tailored scenarios).
  const analogies = {
    exam: {
      id: 'exam',
      icon: '📝',
      name: '阅卷考试',
      short: '阅卷考试',
      hook: '超时交卷直接记零；多位考官独立打分，按权重统分排位。',
      map: '矿工 = 答题者 · 验证者 = 独立阅卷考官 · 子网 = 某科目的考纲与评分尺',
      limit: '类比边界：验证者未必手握唯一标准答案，且多数权益偏袒时裁剪也有边界。'
    },
    delivery: {
      id: 'delivery',
      icon: '🛵',
      name: '限时外卖',
      short: '限时外卖',
      hook: '菜再好吃，超过约定送达时间被拒收也拿不到有效分。',
      map: '矿工 = 出餐与骑手 · 验证者 = 抽检时效与品质的质检员 · 子网 = 派单与验收规则',
      limit: '类比边界：真实子网没有中心化平台统一发薪，协议激励与顾客付款是两本账。'
    },
    ranked: {
      id: 'ranked',
      icon: '🏆',
      name: '游戏排位',
      short: '游戏排位',
      hook: '自己水平没变，但同段位对手变强了，你的相对份额就会下降。',
      map: '矿工 = 同场选手 · 验证者 = 裁判团评分 · 周期结算 = 赛季结算与段位变化',
      limit: '类比边界：子网奖励未必赢家通吃，且虚拟胜场绝不会自动变成真实代币。'
    },
    api: {
      id: 'api',
      icon: '🔌',
      name: 'API / SLA 拨测',
      short: 'API 拨测',
      hook: 'HTTP 200 只代表连上了，不代表满足 SLA 时延、字段规范和相对排名。',
      map: '矿工 = 推理计算节点 · 验证者 = 独立拨测评测端 · Metagraph = 链上快照',
      limit: '类比边界：部分子网不靠实时 RPC 计分，而是离线批量评测模型权重或训练成果。'
    },
    eval: {
      id: 'eval',
      icon: '🧪',
      name: '留出验证评测',
      short: '留出评测',
      hook: '背熟公开样例没用，验证集看未见输入泛化与误差反向指标（CRPS ↓）。',
      map: '矿工 = 候选模型 · 验证者 = 留出测试集评测器 · 等价实现均应受保护',
      limit: '类比边界：单次抽测失败可判本轮不合格，定性作弊仍需独立复测与更多证据。'
    },
    ops: {
      id: 'ops',
      icon: '🖥️',
      name: '分布式运维排障',
      short: '运维排障',
      hook: '快照份额为 0 时，先分清无请求、协议字段错还是 Tempo 周期未结算。',
      map: 'UID = 可被替换的席位 · Immunity = 保护期 · Tempo/Epoch = 周期结算节拍',
      limit: '类比边界：保护期降低淘汰风险，不保证收益，链上快照不能直接替代服务日志。'
    },
    vote: {
      id: 'vote',
      icon: '⚖️',
      name: '加权投票统分',
      short: '加权统分',
      hook: '按有效权益而非人数决定话语权，κ 阈值削掉少数极端偏心高分。',
      map: 'Stake Weight = 有效权益 · Yuma = 裁剪汇总算法 · κ = 累计支持门槛',
      limit: '类比边界：裁剪防得住少数抬分，但挡不住超过 κ 的多数权益共同偏袒。'
    },
    ledger: {
      id: 'ledger',
      icon: '🧾',
      name: '双账本商业核算',
      short: '双账核算',
      hook: '协议 Alpha 分配与客户商业付款彼此独立，返工飙升可让高份额依然亏损。',
      map: '协议账 = 子网 Alpha 桶份额 · 商业账 = 客户收入减算力、返工与支持成本',
      limit: '类比边界：不同子网的 1 α 不等值，更不等于 TAO；缺分账协议时现金未知。'
    },
    mech: {
      id: 'mech',
      icon: '🏗️',
      name: '开放规则防套利',
      short: '机制防刷',
      hook: '设计激励先问：若有人只想低成本拿高分，会钻什么空子？',
      map: '子网维护者 = 规则制定者 · 红队抽测 = 漏洞压力测试 · 变体集 = 防误伤',
      limit: '类比边界：规则补丁若拉高耗时逼近红线，网络抖动同样会引发意外淘汰。'
    },
    // Legacy key preserved cleanly for existing v2/v3.1 localStorage profiles.
    subtitle: {
      id: 'subtitle',
      icon: '📝',
      name: '阅卷考试',
      short: '阅卷考试',
      hook: '超时交卷直接记零；多位考官独立打分，按权重统分排位。',
      map: '矿工 = 答题者 · 验证者 = 独立阅卷考官 · 子网 = 某科目的考纲与评分尺',
      limit: '类比边界：验证者未必手握唯一标准答案，且多数权益偏袒时裁剪也有边界。'
    }
  };

  // Strict per-level scenario cap: EVERY user tier shows <= 3 curated scenarios!
  const onboardingLevels = [
    {
      id: 'L1',
      quickId: 'curious',
      icon: '🌱',
      title: 'L1 · 零基础探索',
      short: '没学过代码或链，想直观听懂',
      defaultScenario: 'exam',
      preset: { goal: 'explain', backgrounds: ['ai_user'], minutes: 10 },
      scenarios: ['exam', 'delivery', 'ranked']
    },
    {
      id: 'L2',
      quickId: 'builder',
      icon: '💻',
      title: 'L2 · 工程与 AI',
      short: '写过代码、调过 API 或评过模型',
      defaultScenario: 'api',
      preset: { goal: 'miner', backgrounds: ['coder'], minutes: 25 },
      scenarios: ['api', 'eval', 'ops']
    },
    {
      id: 'L3',
      quickId: 'strategist',
      icon: '📊',
      title: 'L3 · Web3 与经济',
      short: '关心共识边界、账本与机制设计',
      defaultScenario: 'vote',
      preset: { goal: 'economics', backgrounds: ['web3'], minutes: 10 },
      scenarios: ['vote', 'ledger', 'mech']
    }
  ];

  // Scenario -> natural starting island mapping so switching scenarios aligns with the learner's focus.
  const scenarioRoutes = {
    exam: { startStage: 0, note: '从第 1 岛顺序体验限时交卷与评分反转' },
    delivery: { startStage: 0, note: '从第 1 岛直击超时拒收与硬约束' },
    ranked: { startStage: 0, note: '从第 1 岛看清相对排位与份额变化' },
    api: { startStage: 0, note: '从第 1 岛切入 SLA 时延与规范交付' },
    eval: { startStage: 1, note: '直入第 2 岛验证席，用留出样本抓背题' },
    ops: { startStage: 4, note: '直入第 5 岛运维诊室，排查保护期与三零分快照' },
    vote: { startStage: 2, note: '直入第 3 岛，亲手拉动 κ=50% 裁剪与多数边界' },
    ledger: { startStage: 3, note: '直入第 4 岛，拆清四本账与返工亏损压力测试' },
    mech: { startStage: 1, note: '从第 2 岛反套利抽测切入，再衔接共识与规则盲点' }
  };

  // Kept for backward compatibility with unit tests & profile presets.
  const quickProfiles = [
    {
      id: 'curious',
      icon: 'compass',
      title: 'L1 · 零基础探索',
      subtitle: '阅卷考试 / 限时外卖 / 游戏排位，3 分钟轻松听懂',
      preset: { goal: 'explain', backgrounds: ['ai_user'], minutes: 10, analogy: 'exam' },
      tag: '推荐新人'
    },
    {
      id: 'builder',
      icon: 'code',
      title: 'L2 · 工程与 AI',
      subtitle: 'API 拨测 / 留出验证 / 运维排障，直击工程实战',
      preset: { goal: 'miner', backgrounds: ['coder'], minutes: 25, analogy: 'api' },
      tag: '工程 / 模型'
    },
    {
      id: 'strategist',
      icon: 'coin',
      title: 'L3 · Web3 与经济',
      subtitle: '加权统分 / 双账核算 / 机制防刷，看清规则与账本',
      preset: { goal: 'economics', backgrounds: ['web3'], minutes: 10, analogy: 'vote' },
      tag: '经济 / 产品'
    }
  ];

  // 24 tiered concepts: PLAIN-FIRST (通俗在前) -> PROFESSIONAL TERM (专业在后) + VERIFIED OFFICIAL EXCERPT & FRAGMENT URL!
  const concepts = [
    {
      tier: 'A',
      icon: '🌐',
      plainTitle: '按规矩协作的 AI 网络',
      term: 'Bittensor',
      plain: '让不同团队围绕各自 AI 任务定规则、按评测结果分配激励的开放网络。',
      check: '网络里只有一种任务吗？不，每个子网各自定义任务与评分尺。',
      ref: {
        source: 'Bittensor Docs · The Network',
        section: 'Subnets & Participants',
        quote: "Bittensor is a blockchain (the subtensor chain) that coordinates and pays for useful work.",
        zhNote: '官方将 Bittensor 定义为由多个独立激励市场（子网）及矿工、验证者、质押者等角色组成的网络。',
        url: 'https://www.bittensor.com/docs/concepts/network#subnets'
      }
    },
    {
      tier: 'A',
      icon: '🏝️',
      plainTitle: '专攻一类 AI 的工作岛',
      term: 'Subnet 子网',
      plain: '一个独立的激励市场（以整数 NetUID 标识），规定具体任务与验收标准。',
      check: '两子网评分方向能相反吗？能，如正确率越高越好 vs 误差越低越好。',
      ref: {
        source: 'Bittensor Docs · The Network',
        section: 'Subnets',
        quote: 'A subnet is an independent incentive market, identified by an integer netuid.',
        zhNote: '每个子网都是独立激励市场，由唯一整数 NetUID 标识，各自决定任务与评分规则。',
        url: 'https://www.bittensor.com/docs/concepts/network#subnets'
      }
    },
    {
      tier: 'A',
      icon: '🤖',
      plainTitle: '按规范交作业的干活方',
      term: 'Miner 矿工',
      plain: '在子网注册热键、交付 AI 结果/模型/算力并竞争激励的参与者。',
      check: '显卡越贵一定赢吗？不一定，超时或格式不合规照样拿 0 分。',
      ref: {
        source: 'Bittensor Docs · Mining Guide',
        section: 'Mining Overview & UID Capacity',
        quote: 'Register a hotkey on a subnet, publish your axon, and keep your UID.',
        zhNote: '矿工需在目标子网注册热键、按规范提供服务并维持有效表现以保住席位。',
        url: 'https://www.bittensor.com/docs/guides/mining#1-scope-the-subnet'
      }
    },
    {
      tier: 'A',
      icon: '🗼',
      plainTitle: '抽查结果打分的质检员',
      term: 'Validator 验证者',
      plain: '对矿工产出做独立抽测评估，并在链上提交相对推荐权重的评测方。',
      check: '验证者一定是付费客户或出块节点吗？不是，三者职责彼此独立。',
      ref: {
        source: 'Bittensor Docs · Validating Guide',
        section: 'Set Weights',
        quote: 'Register, attract stake, score miners with weights, and manage take and childkeys.',
        zhNote: '验证者负责评估矿工表现并通过 set-weights 向链上提交相对权重向量。',
        url: 'https://www.bittensor.com/docs/guides/validating#set-weights'
      }
    },
    {
      tier: 'A',
      icon: '📐',
      plainTitle: '做什么得分的竞赛规则',
      term: 'Incentive Mechanism 激励机制',
      plain: '规定交付标准、评判尺子与权重如何转化为分配份额的整套制度。',
      check: '设计规则先问什么？先问“有人只想低成本拿高分，会钻什么空子？”',
      ref: {
        source: 'Learn Bittensor · Yuma Consensus',
        section: 'Introduction',
        quote: "Each of a subnet's validators periodically submits a vector of weights ranking the value of the work of each miner they've evaluated.",
        zhNote: '子网激励机制通过验证者周期性提交矿工价值排序，把有用工作转化为链上激励信号。',
        url: 'https://guides.learnbittensor.org/learn/yuma-consensus#introduction'
      }
    },
    {
      tier: 'A',
      icon: '🎯',
      plainTitle: '单把尺子量出的原始分',
      term: 'Score 任务分',
      plain: '某项指标测出的原始表现（如答对题数、延迟、或 CRPS 预测误差）。',
      check: '误差 2 和误差 5 哪个更好？误差类指标越低越好，先看评分方向！',
      ref: {
        source: 'Bittensor Docs · Validating Guide',
        section: 'Set Weights',
        quote: "It conforms your weights to the subnet's hyperparameters",
        zhNote: '验证者按子网规则把评分转成权重，提交时还要满足权重约束。',
        url: 'https://www.bittensor.com/docs/guides/validating#set-weights'
      }
    },

    {
      tier: 'B',
      icon: '📊',
      plainTitle: '验证者的相对推荐比例单',
      term: 'Weights 权重',
      plain: '验证者提交的、表达对各矿工相对推荐比例的归一化向量。',
      check: '考了 90 分就占 90% 份额吗？不是，权重看同场对手的相对比例。',
      ref: {
        source: 'Bittensor Docs · Validating Guide',
        section: 'Set Weights',
        quote: "set-weights is the one entry point.",
        zhNote: '验证者用 set-weights 提交符合子网约束的矿工推荐权重向量。',
        url: 'https://www.bittensor.com/docs/guides/validating#set-weights'
      }
    },
    {
      tier: 'B',
      icon: '🏋️',
      plainTitle: '汇总打分时的话语权',
      term: 'Stake Weight 有效权益',
      plain: '汇总多位验证者权重时，决定每张票实际影响力的权益口径。',
      check: '两票人数一定压过一票吗？不一定，按有效权益而非验证者人头。',
      ref: {
        source: 'Learn Bittensor · Yuma Consensus',
        section: 'Miner Emissions',
        quote: "Miner emissions are based on an aggregate ranking which is the summed rankings of validators, weighted by validators' stake.",
        zhNote: '矿工分配基于各验证者裁剪后排名的权益加权总和，而非简单人头平均。',
        url: 'https://guides.learnbittensor.org/learn/yuma-consensus#miner-emissions'
      }
    },
    {
      tier: 'B',
      icon: '⚖️',
      plainTitle: '削掉偏心高分的统分法',
      term: 'Yuma Consensus 共识',
      plain: '按有效权益裁剪异常高分并汇总矿工与验证者分配的链上共识算法。',
      check: '多数权益一起偏袒会怎样？裁剪上限被撑开，防不住多数串谋。',
      ref: {
        source: 'Learn Bittensor · Yuma Consensus',
        section: 'Clipping',
        quote: 'Clipping is designed to punish innacurate miner evaluation, especially in patterns that could constitute collusion to manipulate the accuracy of consensus to favor certain miners.',
        zhNote: 'Yuma 裁剪专门用于抑制偏离共识的异常抬分与串谋操控，保护汇总准确性。',
        url: 'https://guides.learnbittensor.org/learn/yuma-consensus#clipping'
      }
    },
    {
      tier: 'B',
      icon: '✂️',
      plainTitle: '高分不被削掉的权益门槛',
      term: 'κ 共识阈值',
      plain: '保留某档矿工权重所需的最低累计有效权益比例（教学示例 κ=0.5）。',
      check: 'κ 是矿工及格率吗？不是，它是验证者有效权益的支持门槛。',
      ref: {
        source: 'Learn Bittensor · Yuma Consensus',
        section: 'Clipping',
        quote: "Kappa is a configurable hyperparameter with default: κ = 0.5",
        zhNote: 'κ 参数决定了计算每列权重共识上限所需的累计权益支持比例。',
        url: 'https://guides.learnbittensor.org/learn/yuma-consensus#clipping'
      }
    },
    {
      tier: 'B',
      icon: '🌊',
      plainTitle: '协议按周期发出的激励池',
      term: 'Emission 发行分配',
      plain: '底层链按规则持续产生并分配给子网及参与者的协议激励数量。',
      check: '发行分配等于客户订单收入吗？不是，二者属于两本独立账。',
      ref: {
        source: 'Bittensor Docs · Emissions',
        section: 'The Per-Tempo Split',
        quote: "emission weight vector [burn, recycle, owner, validator, miner] and its gamma shares",
        zhNote: '每个子网按所有者在链上约束内设定的发行权重向量拆分协议激励桶。',
        url: 'https://www.bittensor.com/docs/concepts/emissions#the-per-tempo-split'
      }
    },
    {
      tier: 'B',
      icon: '🪙',
      plainTitle: '全网主币 vs 子网各自代币',
      term: 'TAO / Alpha',
      plain: 'TAO(τ) 是原生主单位；Alpha(α) 是各子网在池中独立计价的代币。',
      check: '不同子网的 1 α 等值吗？不等值，绝不能直接相加或等同为 TAO。',
      ref: {
        source: 'Bittensor Docs · The Network',
        section: 'TAO and Alpha',
        quote: "TAO is the chain's native token (1 TAO = 10⁹ rao). Each subnet also has its own token, alpha, traded against TAO in the subnet's pool.",
        zhNote: 'TAO 是底层链原生代币，每个子网另有各自专属的 Alpha 代币并在独立池中与 TAO 兑换。',
        url: 'https://www.bittensor.com/docs/concepts/network#tao-and-alpha'
      }
    },

    {
      tier: 'C',
      icon: '⛓️',
      plainTitle: '记账与结算的底层公链',
      term: 'Subtensor 底层链',
      plain: '维护注册、权益、权重状态并执行链上最终性与结算的底层区块链。',
      check: 'AI 推理都在链上跑吗？不，重计算通常在链外，链上只做状态结算。',
      ref: {
        source: 'Bittensor Docs · Chain Consensus',
        section: 'Chain Consensus & Yuma',
        quote: "Chain consensus decides who may produce blocks",
        zhNote: '底层链共识（PoA 下的 Aura + GRANDPA）决定账本出块与最终性，与子网内 Yuma 分属两层。',
        url: 'https://www.bittensor.com/docs/concepts/chain-consensus#chain-consensus-and-yuma-consensus'
      }
    },
    {
      tier: 'C',
      icon: '⏳',
      plainTitle: '出块节拍与一轮结算周期',
      term: 'Block / Tempo / Epoch',
      plain: 'Block 是出块节拍，Tempo 是子网周期长度，Epoch 是一轮结算窗口。',
      check: '刚交付没见到奖励就失败了吗？未必，可能本轮 Tempo 尚未结算。',
      ref: {
        source: 'Bittensor Docs · The Network',
        section: 'Emissions and Epochs',
        quote: "validators submit weights over miners during the epoch",
        zhNote: '每个子网按各自 Tempo 周期运行，验证者在周期内提交权重，周期边界统一结算。',
        url: 'https://www.bittensor.com/docs/concepts/network#emissions-and-epochs'
      }
    },
    {
      tier: 'C',
      icon: '🎟️',
      plainTitle: '子网编号与可替换的席位号',
      term: 'NetUID / UID',
      plain: 'NetUID 标识子网；UID 是你在该子网有限名额中占用的动态席位。',
      check: '两个子网里同号 UID 是同一人吗？不是，各子网独立编号。',
      ref: {
        source: 'Bittensor Docs · Mining Guide',
        section: 'UID Capacity and Eviction',
        quote: 'A subnet has a fixed number of UID slots: default 256, owner-trimmable down to a floor of 64. When the subnet is full, each new registration evicts one existing neuron.',
        zhNote: 'UID 是子网内的席位编号。席位数可配置，满员后新注册需要腾出位置。',
        url: 'https://www.bittensor.com/docs/guides/mining#3-uid-capacity-and-eviction'
      }
    },
    {
      tier: 'C',
      icon: '🔑',
      plainTitle: '资产保险箱钥匙 vs 日常工牌',
      term: 'Coldkey / Hotkey',
      plain: 'Coldkey 掌管高权限与核心资产；Hotkey 用于日常节点签名运行。',
      check: '调试求助需要发私钥吗？绝对不要向任何人泄露助记词或私钥！',
      ref: {
        source: 'Bittensor Docs · Wallets & Keys',
        section: 'Security Model',
        quote: "Match each key to the least-trusted machine that needs it",
        zhNote: '遵循最小权限原则：高权限冷钥离线妥善保管，日常运行身份与热钥分离。',
        url: 'https://www.bittensor.com/docs/concepts/wallets#security-model'
      }
    },
    {
      tier: 'C',
      icon: '📸',
      plainTitle: '某一刻的全网节点体检表',
      term: 'Metagraph 网络快照',
      plain: '某一区块时点上子网内所有 UID 节点、权重、权益与状态的快照表。',
      check: '只看快照为 0 能直接定性原因吗？不能，须配合服务与评测日志。',
      ref: {
        source: 'Bittensor Docs · Mining Guide',
        section: 'Watch Your Standing',
        quote: "btcli query metagraph --netuid 1 --json",
        zhNote: '链上快照只反映特定区块的链上状态，排错时必须结合服务日志与周期节拍对照。',
        url: 'https://www.bittensor.com/docs/guides/mining#5-watch-your-standing'
      }
    },
    {
      tier: 'C',
      icon: '🛡️',
      plainTitle: '新节点防被踢的席位护盾',
      term: 'Immunity / Pruning',
      plain: '新节点通常优先保留。非保护节点过少时，保护期内也可能被替换。',
      check: '保护期保证能赚到钱吗？不保证！保护期只影响淘汰顺序。',
      ref: {
        source: 'Bittensor Docs · Immunity Period',
        section: 'How It Works',
        quote: "the chain instead prunes the lowest-emission immune neuron",
        zhNote: '经过区块小于保护期时通常优先保留。若非保护节点过少，协议可能改选保护期内发行量最低的节点。',
        url: 'https://www.bittensor.com/docs/hyperparameters/immunity-period#how-it-works'
      }
    },

    {
      tier: 'D',
      icon: '🪣',
      plainTitle: '矿工激励桶 vs 验证分红桶',
      term: 'Incentive / Dividend',
      plain: '子网内面向矿工干活的激励桶与面向验证/质押者的分红桶各自独立。',
      check: '身兼两职怎么看收益？必须把矿工桶与验证分红桶分开核账。',
      ref: {
        source: 'Bittensor Docs · Emission Weights',
        section: 'What Each Slot Does',
        quote: 'How a subnet owner divides alpha emission between owner, validators and miners, and how root TAO stakers are paid their baseline share off the top of the validator slot every block.',
        zhNote: '子网将 Alpha 发行按所有者、验证者与矿工等独立槽位切分，各桶职责与结算互不混淆。',
        url: 'https://www.bittensor.com/docs/concepts/emission-weights#what-each-slot-does'
      }
    },
    {
      tier: 'D',
      icon: '🤝',
      plainTitle: '委托权益方与验证者抽成',
      term: 'Staker / Take',
      plain: '向验证者委托权益的质押者，及验证者按规则保留的协议分红比例。',
      check: 'Take 是客户订单抽成吗？不是，它只作用于协议验证分红桶。',
      ref: {
        source: 'Bittensor Docs · Staking & Pools',
        section: 'The Pool',
        quote: "Staking on a subnet is not a deposit — it is a swap",
        zhNote: '质押者通过子网池参与权益委托，承担池价滑点与波动风险，并非保本收息。',
        url: 'https://www.bittensor.com/docs/concepts/staking-pools#the-pool'
      }
    },
    {
      tier: 'D',
      icon: '🎫',
      plainTitle: '有效提交打分的上岗许可',
      term: 'Permit 验证许可',
      plain: '每轮按权益排名前 K 节点才获得的、有效提交矿工权重的链上资格。',
      check: '有 UID 就一定能有效设权吗？不一定，须先获得验证许可。',
      ref: {
        source: 'Bittensor Docs · Validating Guide',
        section: 'Permits',
        quote: "the top K neurons by stake weight get one",
        zhNote: '链上每轮按当前权益重新计算前 K 名授予验证许可（默认 128），无许可设权不生效。',
        url: 'https://www.bittensor.com/docs/guides/validating#permits'
      }
    },
    {
      tier: 'D',
      icon: '💬',
      plainTitle: '模型处理的文本片段',
      term: 'API Token (词元)',
      plain: '词元是模型处理的文本单位。服务可按输入、输出词元数计费，词元数不等于字数。',
      check: '处理 1,000 API token 赚 1,000 代币吗？不会，纯属同名异义！',
      ref: {
        source: 'Chutes · Public Pricing Example',
        section: 'Inference Billing',
        quote: "Uses listed input and output token rates, before caching or account discounts.",
        zhNote: '真实推理子网（如 Chutes）按词元向客户收费，与链上协议代币属于两套独立计价体系。',
        url: 'https://chutes.ai/pricing#estimate-heading'
      }
    },

    {
      tier: 'E',
      icon: '🔗',
      plainTitle: '衡量验证准确度的跨期绑定',
      term: 'Bonds 验证者债券',
      plain: 'Yuma 中记录验证者历史评估共识准确度与矿工绑定关系的跨期状态量。',
      check: '它是现实金融债券吗？不是，用于计算跨周期的验证者分红。',
      ref: {
        source: 'Learn Bittensor · Yuma Consensus',
        section: 'Bonding Mechanics',
        quote: "This then updates an exponential moving average (EMA) bond",
        zhNote: 'Bonds 是算法内的跨期绑定权重，奖励准确识别优质矿工的验证者，绝非现实债券。',
        url: 'https://guides.learnbittensor.org/learn/yuma-consensus#bonding-mechanics'
      }
    },
    {
      tier: 'E',
      icon: '🧺',
      plainTitle: '根网络与验证者篮子份额',
      term: 'Root / Beta (β)',
      plain: 'Root 是 NetUID 0；Root Reborn 中的 β 是某验证者质押篮子的份额计数。',
      check: 'β 是通用新货币吗？不是，它只是特定质押篮子的份额记账单位。',
      ref: {
        source: 'Bittensor Docs · Beta Tokens',
        section: 'Overview',
        quote: 'A share in one validator’s root basket. The count stays put. The TAO value moves.',
        zhNote: '官方极简定义：β 是单个验证者根篮子的份额计数，数量固定而对应 TAO 价值随篮子变动。',
        url: 'https://www.bittensor.com/docs/concepts/beta-tokens'
      }
    }
  ];

  const conceptByTerm = {};
  concepts.forEach(c => {
    conceptByTerm[c.term] = c;
  });

  // 3 foundational cards shown FIRST in Onboarding Step 1 (Concept-Earlier + Interactive Canvas Sync!).
  const starterConceptTerms = ['Subnet 子网', 'Miner 矿工', 'Validator 验证者'];
  const starterCanvasSync = [
    {
      term: 'Subnet 子网',
      focus: 'all',
      highlightBot: -1,
      stageIdx: 0,
      caption: '🏝️ 整片海域是一座子网工作岛：专攻一类 AI 任务，并独立规定评分尺。'
    },
    {
      term: 'Miner 矿工',
      focus: 'flow',
      highlightBot: 0,
      stageIdx: 0,
      caption: '🤖 同一子网的三位矿工在链外干活，按时沿光缆把 AI 结果送到灯塔。'
    },
    {
      term: 'Validator 验证者',
      focus: 'reward',
      highlightBot: -1,
      stageIdx: 2,
      caption: '🗼 中央灯塔抽查打分并提交权重，经共识汇总后按份额分配协议激励。'
    }
  ];

  // Interactive hotspots on the Home pixel stage (Plain-first + Official Ref button!).
  const heroHotspots = [
    {
      id: 'lighthouse',
      label: '🗼 验证灯塔',
      plainTitle: '抽查结果打分的质检员',
      term: 'Validator 验证者',
      left: 50,
      top: 40,
      focus: 'lighthouse',
      bot: -1,
      say: '定期向同一子网的三位矿工发起抽测，把结果转成相对推荐权重提交上链。'
    },
    {
      id: 'orange',
      label: '🤖 矿工小橘',
      plainTitle: '按规范交作业的干活方',
      term: 'Miner 矿工',
      left: 17.5,
      top: 76,
      focus: 'flow',
      bot: 0,
      say: '干活交付 AI 结果。注意：超出时限红线，10 题全对也会计 0 分！'
    },
    {
      id: 'mint',
      label: '🤖 薄荷 · 子网',
      plainTitle: '专攻一类 AI 的工作岛',
      term: 'Subnet 子网',
      left: 50,
      top: 89,
      focus: 'flow',
      bot: 1,
      say: '矿工薄荷在同座子网里与伙伴同场竞争——跑得最快，真的代表学会规则了吗？'
    },
    {
      id: 'grape',
      label: '🤖 葡萄 · 共识',
      plainTitle: '削掉偏心高分的统分法',
      term: 'Yuma Consensus 共识',
      left: 82.5,
      top: 76,
      focus: 'reward',
      bot: 2,
      say: '矿工葡萄提醒：多方权重经共识汇总分配 Alpha，且协议奖励与客户付款分属两本账。'
    }
  ];

  // Ultra-concise 3-Act Concept Theater (<= 28 chars per act, plain-first!).
  const theaterActs = [
    {
      id: 0,
      stepLabel: '🏝️ 1 · 工作岛',
      plainTitle: '专攻一类 AI 的工作岛',
      title: '每个子网专攻一类 AI，各自定验收规则',
      focus: 'all',
      highlightBot: -1,
      body: '不是一台超级电脑，而是由不同团队开办的开放协作岛（翻译、推理、预测……）。',
      terms: ['Bittensor', 'Subnet 子网'],
      byAnalogy: {
        exam: '像语文、数学、体育各有一套考纲与计分尺。',
        delivery: '像生鲜闪送与私房正餐各有配送规则。',
        ranked: '像不同电竞项目各有独立赛制与段位规则。',
        api: '像不同微服务各有独立 SLA 与 Schema 规范。',
        eval: '像分类、预测等任务各自拥有不同验证指标。',
        ops: '像各集群拥有独立命名空间与健康检查门槛。',
        vote: '像不同治理委员会各有独立的投票议题。',
        ledger: '像不同业务线各自独立核算激励与成本。',
        mech: '像不同众包市场各自设定防套利竞赛规则。',
        subtitle: '像不同科目各有一套独立的考纲与计分尺。'
      }
    },
    {
      id: 1,
      stepLabel: '🤖→🗼 2 · 交付抽查',
      plainTitle: '矿工交作业，灯塔抽查打分',
      title: '矿工交付结果，验证者独立抽测排权重',
      focus: 'flow',
      highlightBot: 0,
      body: '干活大多在链外执行；验证者抽测后向链上提交相对推荐比例（权重）。',
      terms: ['Miner 矿工', 'Validator 验证者', 'Weights 权重'],
      byAnalogy: {
        exam: '矿工是答题者，多位验证者是独立阅卷考官。',
        delivery: '矿工出餐配送，验证者随机抽查时效与品质。',
        ranked: '矿工同场竞技，裁判团按相对表现排出名次。',
        api: '矿工提供推理节点，验证者做外部基准拨测。',
        eval: '矿工交模型输出，验证者用留出集防背题。',
        ops: '矿工跑节点服务，验证者探测可达性与字段。',
        vote: '多位评审各自提交对候选人的推荐比例单。',
        ledger: '先按质量评出相对份额，再分别核对账本。',
        mech: '既抓低成本背题套利，也保护等价合法解。',
        subtitle: '矿工是答题者，多位验证者是独立阅卷考官。'
      }
    },
    {
      id: 2,
      stepLabel: '⚖️ 3 · 共识两账',
      plainTitle: '共识定协议份额，客户账另算',
      title: 'Yuma 裁剪汇总分 Alpha，客户现金独立记账',
      focus: 'reward',
      highlightBot: -1,
      body: '共识压制少数偏心高分；子网 Alpha 不等于 TAO，更不能直接等同客户现金。',
      terms: ['Yuma Consensus 共识', 'TAO / Alpha', 'Emission 发行分配'],
      byAnalogy: {
        exam: '统分法削掉个别极端偏心分，奖学金与学费两本账。',
        delivery: '平台内部激励池和顾客实付餐费分开核算。',
        ranked: '赛季结算看相对份额，虚拟胜场不自动变现金。',
        api: '协议层按周期结 Alpha，商业层按 API 词元计费。',
        eval: '留出评测影响验证者打分，算力返工决定商业盈亏。',
        ops: '按 Tempo 周期结算 Alpha，刚交卷未见分先查周期。',
        vote: 'κ=0.5 防少数抬分，但挡不住过半权益偏袒。',
        ledger: '学习星、任务分、Alpha 桶、客户现金严格四分账。',
        mech: '无补贴时客户愿为什么买单，才决定长期商业闭环。',
        subtitle: '统分法削掉个别偏心分，激励与商业两本账。'
      }
    }
  ];

  // 6 Theme Islands — ultra-concise visual-first copy (<= 18 char hook, icon rules!).
  const islands = [
    {
      id: 0,
      code: '01',
      port: '新手港',
      title: '限时交付',
      role: '矿工',
      gift: '小帆船',
      icon: '⛵',
      duration: '2 分钟',
      hook: '10 题全对，为何直接计 0 分？',
      brief: '看画布红色激光闸门：超 500ms 整批归零！给小橘换装核心芯。',
      terms: ['Miner 矿工', 'Subnet 子网'],
      takeawayTitle: '先过规则硬约束，再比准确度',
      takeawayBody: '最优矿工由当前子网约束定义，时限一变，冠军立刻反转。',
      nextPreview: '02 验算湾 · 炮测识破背题'
    },
    {
      id: 1,
      code: '02',
      port: '验算湾',
      title: '识破背题',
      role: '验证者',
      gift: '热气球',
      icon: '🎈',
      duration: '2 分钟',
      hook: '最快矿工，其实只会背公开题？',
      brief: '公开样例仅 2/4/6。用灯塔发一颗新整数炮弹，抓出冒烟的背题者！',
      terms: ['Validator 验证者', 'Score 任务分'],
      takeawayTitle: '留出新题防作弊 + 保护等价解法',
      takeawayBody: '2*x 与 x+x 双双通过；单次失手判本轮不合格，定性作恶须复测。',
      nextPreview: '03 共识海峡 · 激光削偏心票'
    },
    {
      id: 2,
      code: '03',
      port: '共识海峡',
      title: '共识实验',
      role: '观察员',
      gift: '风车',
      icon: '⚙️',
      duration: '3 分钟',
      hook: '一张 100% 偏心票，能操控冠军吗？',
      brief: '先猜谁第一。每列保留至少一半权益支持的最高权重，再加权、归一化。',
      terms: ['Yuma Consensus 共识', 'κ 共识阈值'],
      takeawayTitle: '权益、权重和最终份额是三个量',
      takeawayBody: '先算每列的权重上限，再按权益加权，最后除以所有列的总分。',
      nextPreview: '04 四账港湾 · 拆清四本账'
    },
    {
      id: 3,
      code: '04',
      port: '四账港湾',
      title: '四本账单',
      role: '分析师',
      gift: '星灯浮标',
      icon: '🚨',
      duration: '3 分钟',
      hook: '客户付 100 元，你稳赚 37.5 元吗？',
      brief: '四本账之间有实体锁隔离：选出唯一不混账的结论，再做返工亏损压力测试！',
      terms: ['TAO / Alpha', 'Emission 发行分配'],
      takeawayTitle: '四本账独立，缺证据写「未知」',
      takeawayBody: 'Alpha ≠ TAO ≠ 客户现金；返工暴涨可让高份额依然转亏。',
      nextPreview: '05 满员港 · 护盾与快照排错'
    },
    {
      id: 4,
      code: '05',
      port: '满员港',
      title: '席位与快照',
      role: '运维官',
      gift: '旗帜码头',
      icon: '🚩',
      duration: '3 分钟',
      hook: '三人全是 0%，该立刻买贵显卡吗？',
      brief: 'A 看护盾保护期（10,800 vs 10,801）；B 对三台 0% 节点做排错听诊！',
      terms: ['Immunity / Pruning', 'Metagraph 网络快照'],
      takeawayTitle: '先查日志与周期，别盲换显卡',
      takeawayBody: '保护期不保证席位或收益；0% 可能是无请求、字段错或结算滞后。',
      nextPreview: '06 远航区 · 误差反向新合约'
    },
    {
      id: 5,
      code: '06',
      port: '远航区',
      title: '陌生子网',
      role: '领航员',
      gift: '彩虹',
      icon: '🌈',
      duration: '3 分钟',
      hook: '规则反转（误差越低越好），还选得对吗？',
      brief: '盯紧画布顶部评分方向箭头（🎯↑ 或 📉↓）与双红线，选机并定准则！',
      terms: ['Subnet 子网', 'API Token (词元)'],
      takeawayTitle: '🎉 群岛毕业 · 可迁移心智已就位',
      takeawayBody: '先过时限与预算红线，再按评分方向择优，最后独立核算四本账。',
      nextPreview: '前往成长档案与实战工坊'
    }
  ];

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
    { id: 'novice', name: '林同学 · 零基础手机党', goal: 'explain', backgrounds: ['ai_user'], minutes: 3, analogy: 'exam' },
    { id: 'backend', name: '陈工程师 · 后端切入链', goal: 'miner', backgrounds: ['coder'], minutes: 25, analogy: 'api' },
    { id: 'researcher', name: '方研究员 · AI 模型背景', goal: 'validate', backgrounds: ['ml_eng', 'coder'], minutes: 25, analogy: 'eval' },
    { id: 'web3', name: '许同学 · 熟悉链关心回报', goal: 'economics', backgrounds: ['web3'], minutes: 10, analogy: 'vote' },
    { id: 'pm', name: '周产品 · 关注客户无 GPU', goal: 'product', backgrounds: ['ops_biz'], minutes: 15, analogy: 'mech' },
    { id: 'organizer', name: '韩组织者 · 社群带教共创', goal: 'community', backgrounds: ['community'], minutes: 10, analogy: 'exam' }
  ];

  const realSubnets = [
    {
      name: 'Chutes · 推理与算力服务',
      tag: '💵 真实商业账单',
      delivery: '托管模型推理/私有算力，按 API 词元或用时对外计费。',
      evalFocus: '区分「推理词元」「客户账单」「算力成本」与「Alpha 分配」。',
      trap: '公开定价只证明标价，不能直接推出净利润。',
      links: [
        ['公开定价', 'https://chutes.ai/pricing#estimate-heading'],
        ['矿工仓库', 'https://github.com/chutesai/chutes-miner']
      ]
    },
    {
      name: 'Synth · 概率分布预测',
      tag: '📉 评分反转 CRPS ↓',
      delivery: '提交未来多条模拟路径的概率分布，而非单点猜测。',
      evalFocus: '观测落定后按 CRPS 评估——误差越低越好！',
      trap: '习惯选最大数的新手容易把最差模型当最优。',
      links: [['任务说明', 'https://github.com/synthdataco/synth-subnet/blob/main/README.md']]
    },
    {
      name: 'Affine · 持续演进合约',
      tag: '🔄 版本核对防旧坑',
      delivery: '围绕训练数据、模型改进与自动化评测动态迭代规范。',
      evalFocus: '先核对当前生效版本与日期，不盲信过时教程。',
      trap: 'Bittensor 11 已变更旧接口，照搬老模板会直接失联。',
      links: [
        ['当前合约', 'https://affine.io/llms.txt'],
        ['项目仓库', 'https://github.com/AffineFoundation/affine']
      ]
    }
  ];

  const systemLines = [
    {
      id: 'product',
      icon: '📦',
      name: '产品线 · 真实需求',
      steps: ['需求方', '应用网关', '具体任务', '🤖 矿工交付', '服务交付'],
      flow: '需求方 → 应用网关 → 具体任务 → 矿工交付 → 服务商整合',
      note: '并非每个子网都直接从付费订单起步，也存在研究/评测型子网。',
      trap: '误区：以为每条链上权重记录都对应一笔付费订单。'
    },
    {
      id: 'eval',
      icon: '🗼',
      name: '评测线 · 质量信号',
      steps: ['🏝️ 定规则', '🗼 抽测打分', '📊 相对权重', '⏳ 周期结算', '迭代'],
      flow: '子网定规则 → 验证者抽测 → 提交相对权重 → 周期结算',
      note: 'AI 计算多在链外，Subtensor 链上记录状态与执行结算。',
      trap: '误区：以为区块链本身在跑推理，或单名验证者可独断。'
    },
    {
      id: 'econ',
      icon: '🧾',
      name: '经济线 · 双轨独立',
      steps: ['🌊 协议发行', '🪙 子网 Alpha', '🪣 矿工/验证桶', '🔒 分账边界', '💵 客户与成本'],
      flow: '轨1：协议发行 → 子网 Alpha 桶 ｜ 轨2：客户付款 − 算力与返工',
      note: '两条经济线只有在明确商业合约下才相连，绝不能混算。',
      trap: '误区：把子网 Alpha 直接当 TAO 或现金净利润。'
    },
    {
      id: 'community',
      icon: '🌱',
      name: '社区线 · 共创飞轮',
      steps: ['踩坑反例', '封装挑战卡', '同伴复核', '沉淀新关卡', '帮下一位新人'],
      flow: '发现踩坑 → 封装 MI1 挑战卡 → 同伴复核 → 沉淀新教材',
      note: '每次真实排错都沉淀为社区共享资产，拒绝拉人头返现。',
      trap: '误区：把短效发币补贴或拉新返现当成长期社区增长。'
    }
  ];

  const tracks = [
    {
      name: '矿工工程与运维',
      title: '把协议写进函数与排查树',
      desc: '完成代码工坊并导出 Python 跑通 15 样本；看懂快照与日志边界。',
      deliverable: '故障排查记录 + 本地 miner.py',
      action: 'lab',
      target: 0
    },
    {
      name: '验证与模型评测',
      title: '抓背题漏洞，也保护合法变体',
      desc: '用留出样本抓查表机器人，同时保护等价正确实现。',
      deliverable: '正例/反例/边界例最小评测集',
      action: 'jump',
      target: 1
    },
    {
      name: '网络与经济分析',
      title: '用四本账做亏损压力测试',
      desc: '严守四本账边界，定量判断对手升级与返工飙升时的止损点。',
      deliverable: '单位严谨的四本账核算表',
      action: 'jump',
      target: 3
    },
    {
      name: '子网机制设计',
      title: '测出激励边界并防低成本套利',
      desc: '对比 35% vs 55% Yuma 边界，在《失约的字幕》中修复盲点。',
      deliverable: '经红队攻击并修复的评分规范',
      action: 'coop',
      target: 2
    },
    {
      name: '应用与产品商业',
      title: '用客户验收倒推子网价值',
      desc: '对照 Chutes/Synth 明确无补贴时客户愿为何结果付费。',
      deliverable: '客户验收条件与替代基线对比',
      action: 'concepts-subnets',
      target: 0
    },
    {
      name: '导师与社区共建',
      title: '把踩过的坑变成下一人的第一课',
      desc: '将真实误解做成不泄底 MI1 挑战卡，交同伴独立复现。',
      deliverable: '经第三方复现的 UGC 挑战卡',
      action: 'ugc',
      target: 0
    }
  ];

  const rewards = [
    { level: 'L1 · 因果反馈', trigger: '每次操作即时呈现', value: '动画直观演义哪条约束改变了结果，试错不扣分。' },
    { level: 'L2 · 岛屿纪念', trigger: '首次点亮 6 座核心岛', value: '海面永久建起帆船/气球/风车/浮标/码头/彩虹。' },
    { level: 'L3 · 独立证据', trigger: '无提示换题答对说理', value: '独立首过与练习分开记录，支持 JSON 外部复算。' },
    { level: 'L4 · 帕累托纪录', trigger: '改造赛刷新成本/速度', value: '同航线多目标并列展示，拒绝单一内卷榜单。' },
    { level: 'L5 · 同伴共创', trigger: '错题卡被他人复现', value: '署名感谢与复核资格，不按拉人头计酬。' },
    { level: 'L6 · 作品评审', trigger: '提交专长毕业作品', value: '沉淀可验证作品集，公平分配导师评审时段。' },
    { level: 'L7 · 真实价值', trigger: '独立预算外部需求', value: '严格区分合同服务报酬与真实链上协议分配。' }
  ];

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
    onboardingLevels,
    scenarioRoutes,
    quickProfiles,
    starterConceptTerms,
    starterCanvasSync,
    heroHotspots,
    theaterActs,
    islands,
    interviewGoals,
    interviewBackgrounds,
    personaPresets,
    concepts,
    conceptByTerm,
    realSubnets,
    systemLines,
    tracks,
    rewards,
    sampleChallenges
  };
})();
if (typeof module !== 'undefined') module.exports = IsleData;
