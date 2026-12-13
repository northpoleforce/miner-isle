// Pure deterministic teaching rules. Zero DOM, network, wallet, or opaque rewards.
const Isle = (() => {
  const names = ['小橘', '薄荷', '葡萄'];
  const roles = ['矿工', '验证者', '共识观察员', '经济分析师', '节点运维', '独立矿工'];
  const levels = ['限时交付', '识破背题', '共识实验', '四本账单', '席位与快照', '陌生子网'];
  const skills = ['交付', '泛化', '共识', '四账', '运维', '迁移'];
  const modes = [
    { name: '闪电', hit: 6, ms: 120, cost: 2 },
    { name: '均衡', hit: 9, ms: 420, cost: 4 },
    { name: '深思', hit: 10, ms: 760, cost: 6 }
  ];

  const sum = xs => xs.reduce((a, b) => a + b, 0);
  const normalize = xs => {
    const total = sum(xs);
    return xs.map(x => (total ? x / total : 0));
  };
  const best = xs => xs.indexOf(Math.max(...xs));

  // Stage 1: Deadline reversal (500ms / 800ms / 300ms).
  function deliver(index, limit = 500) {
    if (!modes[index]) throw new Error('无效的模型索引');
    const cards = [modes[index], { name: '薄荷', hit: 8, ms: 390 }, { name: '葡萄', hit: 7, ms: 240 }];
    const scores = cards.map(c => (c.ms <= limit ? c.hit : 0));
    const total = sum(scores);
    return { cards, scores, total, shares: normalize(scores) };
  }

  // Stage 2: Out-of-sample probing + protecting equivalent valid implementations (2*n vs n+n).
  function probe(x) {
    if (!Number.isInteger(x) || x < 1 || x > 99) throw new Error('请出 1 到 99 之间的整数题');
    const inputs = [...new Set([2, 4, 6, x])];
    const answers = inputs.map(n => [2 * n, [2, 4, 6].includes(n) ? 2 * n : 0, n + n]);
    const passed = names.map((_, i) => answers.every((row, k) => row[i] === inputs[k] * 2));
    const scores = [400, 100, 300].map((ms, i) => (passed[i] ? (500 - ms) / 100 : 0));
    return { inputs, answers, passed, scores, shares: normalize(scores), isNovel: inputs.length > 3 };
  }

  // Stage 3: Simplified miner-side Yuma consensus clipping (kappa = 0.5).
  function yuma(rows, stake, kappa = 0.5) {
    if (
      !rows.length ||
      !rows[0].length ||
      stake.length !== rows.length ||
      rows.some(row => row.length !== rows[0].length) ||
      !(kappa > 0 && kappa <= 1) ||
      [...rows.flat(), ...stake].some(x => !Number.isFinite(x) || x < 0) ||
      !sum(stake)
    ) {
      throw new Error('检查权重矩阵、权益和共识阈值');
    }
    const s = normalize(stake);
    const w = rows.map(normalize);
    const caps = w[0].map((_, j) => {
      const order = s.map((_, i) => i).sort((a, b) => w[b][j] - w[a][j]);
      let support = 0;
      for (const i of order) {
        support += s[i];
        if (support + 1e-12 >= kappa) return w[i][j];
      }
      return 0;
    });
    const clipped = w.map(r => r.map((n, j) => Math.min(n, caps[j])));
    const aggregate = m => w[0].map((_, j) => sum(m.map((r, i) => r[j] * s[i])));
    const raw = aggregate(w);
    const rank = aggregate(clipped);
    return { s, w, caps, clipped, raw, rank, shares: normalize(rank) };
  }

  function vote(percent) {
    if (!Number.isFinite(percent) || percent <= 0 || percent >= 100) {
      throw new Error('权益百分比须在 1 到 99 之间');
    }
    const left = 100 - percent;
    const a = Math.round((left * 7) / 13);
    return yuma(
      [
        [60, 10, 30],
        [50, 20, 30],
        [0, 100, 0]
      ],
      [a, left - a, percent]
    );
  }

  // Single-column Yuma cap helper (used in Co-op Round 3 to prove why one column cannot yield final share).
  function columnCap(colWeights, stake, kappa = 0.5) {
    if (!colWeights.length || colWeights.length !== stake.length || !sum(stake)) {
      throw new Error('单列权重与权益长度不匹配');
    }
    const s = normalize(stake);
    const order = s.map((_, i) => i).sort((a, b) => colWeights[b] - colWeights[a]);
    let support = 0;
    let cap = 0;
    for (const i of order) {
      support += s[i];
      if (support + 1e-12 >= kappa) {
        cap = colWeights[i];
        break;
      }
    }
    const clipped = colWeights.map(v => Math.min(v, cap));
    const weightedSum = sum(clipped.map((v, i) => v * s[i]));
    return { s, cap, clipped, weightedSum, missingForFinalShare: true };
  }

  // Stage 4: Four Ledgers separation & business P&L stress test.
  function ledgers({
    mineScore = 9,
    rivals = [8, 7],
    poolAlpha = 1000,
    minerPct = 41,
    customerPay = 100,
    serviceRev = 600,
    computeCost = 360,
    reworkCost = 120,
    supportCost = 80
  } = {}) {
    const scores = [mineScore, ...rivals];
    const totalScore = sum(scores);
    const minerShare = totalScore > 0 ? mineScore / totalScore : 0;
    const minerBucketAlpha = (poolAlpha * minerPct) / 100;
    const earnedAlpha = minerBucketAlpha * minerShare;
    const serviceMargin = serviceRev - computeCost - reworkCost - supportCost;
    return {
      scores,
      totalScore,
      minerShare,
      poolAlpha,
      minerPct,
      minerBucketAlpha,
      earnedAlpha,
      customerPay,
      cashFromCustomer: null, // Unknown without explicit revenue-share contract
      taoEquivalent: null, // Unknown without pool reserves, slippage, and fees
      serviceRev,
      computeCost,
      reworkCost,
      supportCost,
      serviceMargin
    };
  }

  // Stage 5A: Restricted immunity boundary exercise (SN21 historical params: 256/256, 10,800 blocks).
  function vacate(candidates, immunity) {
    const eligible = candidates.filter(c => c.age >= immunity);
    if (!eligible.length) throw new Error('这个例子需要符合条件的候选节点');
    return eligible.reduce((a, b) => (a.score < b.score ? a : b)).id;
  }

  // Stage 5B: Fictional classroom metagraph + service log diagnosis (NetUID 88, Block 12,000).
  const snapshotCases = [
    {
      id: 0,
      uid: 7,
      name: '小橘 · UID 7',
      prevShare: 0,
      reqs: 0,
      valid: 0,
      log: '暂未观察到请求',
      cause: 'reachability',
      action: '先查可达性、注册状态与版本，不能直接断定模型差'
    },
    {
      id: 1,
      uid: 12,
      name: '薄荷 · UID 12',
      prevShare: 0,
      reqs: 30,
      valid: 0,
      log: '30 次缺必填字段',
      cause: 'schema',
      action: '先修响应协议字段与格式，而非盲目加显卡'
    },
    {
      id: 2,
      uid: 41,
      name: '葡萄 · UID 41',
      prevShare: 0,
      reqs: 30,
      valid: 30,
      log: '本轮权重尚未更新',
      cause: 'lag',
      action: '先查结算周期(Tempo/Epoch)、上轮日志与竞争相对分'
    }
  ];

  // Deterministic PRNG (Numerical Recipes LCG, matches verify.py exactly).
  function rng(seed) {
    let x = seed >>> 0;
    return n => {
      x = (Math.imul(1664525, x) + 1013904223) >>> 0;
      return Math.floor((x / 4294967296) * n);
    };
  }

  function shuffle(arr, draw) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = draw(i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // Stage 6: Transfer contract supporting BOTH higher-is-better AND lower-is-better (CRPS/error) tasks.
  function contract(seed) {
    const draw = rng(seed);
    const lowerMode = draw(3) === 0;
    const task = lowerMode
      ? ['概率预测 · 误差越低越好', '延迟偏差 · 误差越低越好'][draw(2)]
      : ['翻译校对 · 答对越多越好', '图像标注 · 答对越多越好', '语音转写 · 答对越多越好', '内容检索 · 答对越多越好'][draw(4)];
    const ms = 350 + 50 * draw(9);
    const cost = 3 + draw(6);
    const kind = draw(3);

    let opts;
    if (lowerMode) {
      opts = [
        { metric: 4, hit: 4, ms: ms - 130, cost: cost - 2 },
        { metric: 2, hit: 2, ms: ms + (kind === 0 ? 50 : -40), cost: cost - 1 },
        { metric: 1, hit: 1, ms: ms + (kind === 1 ? 80 : -10), cost: cost + (kind === 0 ? 1 : kind === 1 ? -1 : 0) }
      ];
    } else {
      opts = [
        { metric: 7, hit: 7, ms: ms - 130, cost: cost - 2 },
        { metric: 9, hit: 9, ms: ms + (kind === 0 ? 50 : -40), cost: cost - 1 },
        { metric: 10, hit: 10, ms: ms + (kind === 1 ? 80 : -10), cost: cost + (kind === 0 ? 1 : kind === 1 ? -1 : 0) }
      ];
    }
    shuffle(opts, draw);

    const feasible = opts.map(c => c.ms <= ms && c.cost <= cost);
    let winner = -1;
    opts.forEach((c, i) => {
      if (!feasible[i]) return;
      if (winner === -1) winner = i;
      else if (lowerMode ? c.metric < opts[winner].metric : c.metric > opts[winner].metric) winner = i;
    });

    const scores = opts.map((c, i) => (feasible[i] ? (lowerMode ? 11 - c.metric : c.metric) : 0));
    return {
      task,
      dir: lowerMode ? 'lower' : 'higher',
      ms,
      cost,
      opts,
      feasible,
      scores,
      winner
    };
  }

  // Loadout Modification Race (改造赛 — matches verify.py bit-for-bit).
  const mods = [
    { name: '量化', hit: -1, ms: -180, cost: -1 },
    { name: '二次复核', hit: 2, ms: 170, cost: 2 },
    { name: '批处理', hit: 0, ms: 100, cost: -2 },
    { name: '并行计算', hit: 0, ms: -180, cost: 2 }
  ];

  function build(index, parts) {
    const cards = Array.from(new Set(parts));
    if (cards.length > 2 || cards.some(i => !mods[i]) || !modes[index]) {
      throw new Error('这个组合不可用');
    }
    const b = { name: modes[index].name, hit: modes[index].hit, ms: modes[index].ms, cost: 2 + index * 2 };
    for (const j of cards) {
      for (const k of ['hit', 'ms', 'cost']) b[k] += mods[j][k];
    }
    return { ...b, hit: Math.min(b.hit, 10), cost: Math.max(1, b.cost), ms: Math.max(60, b.ms) };
  }

  function fits(b, goal) {
    return b.hit >= goal.hit && b.ms <= goal.ms && b.cost <= goal.cost;
  }

  function voyage(seed) {
    const draw = rng(seed);
    const combos = [[]];
    mods.forEach((_, i) => {
      combos.push([i]);
      for (let j = 0; j < i; j++) combos.push([j, i]);
    });
    const fleet = modes.flatMap((_, i) => combos.map(parts => ({ ...build(i, parts), i, parts })));
    const goals = [];
    for (const hit of [7, 8, 9, 10]) {
      for (const ms of [210, 300, 360, 400, 450, 520, 590, 620, 710, 780]) {
        for (const cost of [2, 3, 4, 5, 6, 7, 8]) {
          const goal = { hit, ms, cost };
          const wins = fleet.filter(b => fits(b, goal));
          if (wins.length >= 2 && !wins.some(b => !b.parts.length)) goals.push({ ...goal, wins });
        }
      }
    }
    return goals[draw(goals.length)];
  }

  // Personalized Onboarding & Routing Engine (Doc 02).
  function recommendPlan({
    goal = 'explore',
    backgrounds = [],
    minutes = 10,
    analogy = 'subtitle',
    calib500 = null,
    calib800 = null
  } = {}) {
    const bg = new Set(backgrounds);
    const calibPass = calib500 === 'b' && calib800 === 'a';
    const calibPartial = calib500 === 'b' || calib800 === 'a';
    const diagnosedLevel = calib500 === null ? '未观察（可随时校准）' : calibPass ? '已能按约束推理' : calibPartial ? '已抓单维约束，需补反例' : '直觉优先，建议先看示范';

    let archetypeId = 'novice';
    if (goal === 'miner' || (bg.has('coder') && !bg.has('ml_eng') && goal !== 'economics' && goal !== 'community')) {
      archetypeId = 'backend';
    } else if (goal === 'validate' || bg.has('ml_eng')) {
      archetypeId = 'researcher';
    } else if (goal === 'economics' || (bg.has('web3') && !bg.has('coder'))) {
      archetypeId = 'web3';
    } else if (goal === 'product' || bg.has('ops_biz')) {
      archetypeId = 'pm';
    } else if (goal === 'community' || bg.has('community')) {
      archetypeId = 'organizer';
    } else {
      archetypeId = 'novice';
    }

    const plans = {
      novice: {
        archetypeName: '零基础探索者',
        startStage: calibPass ? 1 : 0,
        startTab: 'home',
        recommendedTrack: 5,
        reason: calibPass
          ? '你刚才已准确完成 500ms 与 800ms 的反转判断，可直接进入「第 2 关 · 识破背题」，体验验证者视角。'
          : '先用熟悉的直播字幕场景跑完 1 次 3 分钟决策，不背术语，直接看清谁交付、谁验收、为什么会零分。',
        skipSuggestions: calibPass ? ['可跳过第 1 关基础示范', '暂不展开矩阵公式与设备配置'] : ['暂不展开钱包、代币公式与硬件参数'],
        altRoute: '也可随时打开「生态图鉴」按白话术语卡自查，或切到「四本账单」先看奖励逻辑。',
        takeaway: '一份能用自己的话讲清 Miner / Validator / Subnet 职责的判断记录。',
        nextCheck: '把时限改为 800 ms 或换成图片任务，看你能否独立说明为何最优模型改变。'
      },
      backend: {
        archetypeName: '矿工工程实践者',
        startStage: calibPass ? 4 : 0,
        startTab: 'home',
        recommendedTrack: 0,
        reason: calibPass
          ? '你已掌握约束选型，直接从「第 5 关 · 席位与快照」排查三个同为零分的节点，区分可达性、协议字段与结算滞后。'
          : '把验证者理解为独立验收服务，从一次「响应成功却零分」的限时交付切入，再进入快照排错与代码工坊。',
        skipSuggestions: ['跳过基础 API 与毫秒换算讲解', '可直接进入代码工坊导出 Python 本地测试'],
        altRoute: '可在「实战工坊 → 改造赛」挑战 78109 号航线的最低成本与最低延迟帕累托前沿。',
        takeaway: '一份可复现的零分故障排查树与通过 15 个样本的本地 miner.py。',
        nextCheck: '面对本轮请求 30/30 全过但上轮份额为 0 的快照，能否先查结算周期而非盲换显卡。'
      },
      researcher: {
        archetypeName: '验证与模型评测者',
        startStage: 1,
        startTab: 'home',
        recommendedTrack: 1,
        reason: '你熟悉验证集与泛化，直接坐上「第 2 关 · 识破背题」验证席：用留出样本抓出查表机器人，同时保护等价正确实现。',
        skipSuggestions: ['可跳过基础准确率科普', '第 6 关将重点提供 CRPS 误差反向题'],
        altRoute: '进阶可进入「第 3 关 · 共识实验」检验少数抬分与多数权益偏袒，或试玩合作沙盘《失约的字幕》。',
        takeaway: '一套包含正例、反例与等价合法变体的最小评测集设计。',
        nextCheck: '当评分方向从「高分优先」反转为「误差越低越好」时，能否避免旧习惯误判。'
      },
      web3: {
        archetypeName: '网络经济观察者',
        startStage: 3,
        startTab: 'home',
        recommendedTrack: 2,
        reason: '你已熟悉链上概念，优先进入「第 4 关 · 四本账单」，拆清学习星、任务分、协议 Alpha 分配与客户商业收入的四条边界。',
        skipSuggestions: ['跳过钱包与地址基础术语', '专注单位区分（Alpha ≠ TAO ≠ 现金）与盈亏压力测试'],
        altRoute: '随后进入「第 3 关 · 共识实验」观察 35% vs 55% 有效权益下的 Yuma 裁剪边界。',
        takeaway: '一张单位准确、明确标注「未知项」与亏损情景的四本账核算表。',
        nextCheck: '当对手进步且算力成本翻倍时，独立指出为何协议份额下降、商业账可能转亏。'
      },
      pm: {
        archetypeName: '产品与子网机制设计者',
        startStage: 0,
        startTab: calibPass ? 'workshop' : 'home',
        recommendedTrack: 3,
        reason: calibPass
          ? '推荐直接进入「实战工坊 → 合作沙盘《失约的字幕》」，体验「分数更高却引发客户投诉」的规则盲点修复。'
          : '先通过 3 分钟字幕交付理解规则如何塑造供给行为，再体验合作沙盘与机制漏洞审阅。',
        skipSuggestions: ['无需 GPU 或编程环境，跳过底层代码配置'],
        altRoute: '可进入「生态图鉴」对照 Chutes / Synth / Affine 三个真实子网的商业与评分差异。',
        takeaway: '一页可被同伴攻击测试的子网验收规范与误伤保护清单。',
        nextCheck: '若有人用极低成本钻规则空子拿高分，能否提出最小规则修复且不误杀正常答案。'
      },
      organizer: {
        archetypeName: '社区导师与生态共建者',
        startStage: calibPass ? 1 : 0,
        startTab: 'home',
        recommendedTrack: 5,
        reason: '先快速体验主线核心反转，再使用「实战工坊 → 共创挑战」把一个常见误解做成不泄底的 3 分钟挑战卡。',
        skipSuggestions: ['无需购买节点或硬件，专注引导话术、证据复核与非泄底分享'],
        altRoute: '可在「实战工坊 → 合作沙盘」直接演练 25 分钟线下/线上三人工作坊流程。',
        takeaway: '一张可被另一位新人离线载入、独立复现的「错题变关卡」挑战卡。',
        nextCheck: '另一位新人仅凭你的挑战卡，能否在无原作者提示下独立解出并说明理由。'
      }
    };

    const chosen = plans[archetypeId];
    const paceNote =
      minutes <= 3
        ? '3 分钟微体验：只专注完成 1 次反转决策并带走 1 句判断。'
        : minutes <= 10
        ? '10 分钟实验：完成核心关卡 + 对比 1 组反例条件。'
        : minutes <= 25
        ? '25 分钟实战：主线通关 + 改造赛或合作沙盘，产出一份可复核作品。'
        : '分天进阶：按 1 / 3 / 7 天间隔换题复习，沉淀专长作品集。';

    return {
      archetypeId,
      ...chosen,
      goal,
      backgrounds: [...bg],
      minutes,
      analogy,
      paceNote,
      diagnosedLevel,
      calibPass
    };
  }

  // Co-op Scenario Engine: 《失约的字幕》 (Doc 05 Section 6).
  function coopRound1(limitMs = 500, limitCost = 5) {
    const plans = [
      { id: 0, name: '海鸥', hit: 10, ms: 560, cost: 5 },
      { id: 1, name: '灯塔', hit: 9, ms: 440, cost: 4 },
      { id: 2, name: '风铃', hit: 8, ms: 250, cost: 2 }
    ];
    const valid = plans.map(p => p.ms <= limitMs && p.cost <= limitCost);
    let winner = -1;
    plans.forEach((p, i) => {
      if (!valid[i]) return;
      if (winner === -1) winner = i;
      else if (p.hit > plans[winner].hit || (p.hit === plans[winner].hit && p.cost < plans[winner].cost)) winner = i;
    });
    return { plans, valid, winner };
  }

  // UGC Challenge Card Validator & Offline Base64URL Codec ("错题变关卡").
  function validateChallenge(card) {
    if (!card || typeof card !== 'object') throw new Error('挑战卡格式无效');
    const title = String(card.title || '').trim();
    const task = String(card.task || '').trim();
    const dir = card.dir === 'lower' ? 'lower' : 'higher';
    const limitMs = Number(card.limitMs);
    const limitCost = Number(card.limitCost);
    if (!title || title.length > 40) throw new Error('标题需在 1–40 字以内');
    if (!task || task.length > 80) throw new Error('任务规则需在 1–80 字以内');
    if (!Number.isInteger(limitMs) || limitMs < 50 || limitMs > 5000) throw new Error('时限须为 50–5000 ms 整数');
    if (!Number.isInteger(limitCost) || limitCost < 1 || limitCost > 100) throw new Error('预算须为 1–100 整数');
    if (!Array.isArray(card.opts) || card.opts.length !== 3) throw new Error('须提供 3 个候选方案');

    const opts = card.opts.map((o, idx) => {
      const name = String((o && o.name) || names[idx]).trim().slice(0, 12);
      const metric = Number(o && o.metric);
      const ms = Number(o && o.ms);
      const cost = Number(o && o.cost);
      if (!Number.isFinite(metric) || metric < 0 || metric > 1000) throw new Error(`方案 ${idx + 1} 指标无效`);
      if (!Number.isInteger(ms) || ms < 10 || ms > 10000) throw new Error(`方案 ${idx + 1} 耗时无效`);
      if (!Number.isInteger(cost) || cost < 1 || cost > 200) throw new Error(`方案 ${idx + 1} 成本无效`);
      return { name, metric, ms, cost };
    });

    const feasible = opts.map(o => o.ms <= limitMs && o.cost <= limitCost);
    const viableIdx = feasible.map((ok, i) => (ok ? i : -1)).filter(i => i >= 0);
    if (!viableIdx.length) throw new Error('至少需要 1 个满足时限与预算的方案');
    if (viableIdx.length === 3 && opts.every(o => o.metric === opts[0].metric)) {
      throw new Error('三个方案表现完全相同，无法区分优劣');
    }
    const sorted = [...viableIdx].sort((a, b) =>
      dir === 'lower' ? opts[a].metric - opts[b].metric : opts[b].metric - opts[a].metric
    );
    if (sorted.length >= 2 && opts[sorted[0]].metric === opts[sorted[1]].metric) {
      throw new Error('合格方案出现并列最优，请调整指标确保唯一最优解');
    }
    if (viableIdx.length === 3) {
      throw new Error('请至少设置 1 个超限陷阱方案，才能检验同伴是否读懂硬约束');
    }

    return {
      v: 1,
      title,
      task,
      dir,
      limitMs,
      limitCost,
      flawNote: String(card.flawNote || '').trim().slice(0, 140),
      evidence: String(card.evidence || '').trim().slice(0, 140),
      opts,
      feasible,
      winner: sorted[0]
    };
  }

  function checksum(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h.toString(36).padStart(7, '0').slice(0, 7);
  }

  function utf8ToB64(str) {
    if (typeof Buffer !== 'undefined') return Buffer.from(str, 'utf8').toString('base64url');
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    bytes.forEach(b => (bin += String.fromCharCode(b)));
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function b64ToUtf8(b64) {
    if (typeof Buffer !== 'undefined') return Buffer.from(b64, 'base64url').toString('utf8');
    const pad = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
    const bin = atob(pad);
    const bytes = Uint8Array.from(bin, ch => ch.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  function encodeChallenge(rawCard) {
    const clean = validateChallenge(rawCard);
    const payload = JSON.stringify({
      v: 1,
      t: clean.title,
      k: clean.task,
      d: clean.dir === 'lower' ? 'l' : 'h',
      m: clean.limitMs,
      c: clean.limitCost,
      f: clean.flawNote,
      e: clean.evidence,
      o: clean.opts.map(x => [x.name, x.metric, x.ms, x.cost])
    });
    const encoded = utf8ToB64(payload);
    return `MI1-${checksum(encoded)}-${encoded}`;
  }

  function decodeChallenge(code) {
    const trimmed = String(code || '').trim();
    const match = /^MI1-([0-9a-z]{7})-([A-Za-z0-9_-]+)$/.exec(trimmed);
    if (!match) throw new Error('挑战码格式无效（需以 MI1- 开头）');
    const [, sig, encoded] = match;
    if (checksum(encoded) !== sig) throw new Error('挑战码校验失败，可能复制不完整或已被修改');
    const obj = JSON.parse(b64ToUtf8(encoded));
    if (obj.v !== 1 || !Array.isArray(obj.o)) throw new Error('不支持的挑战码版本');
    return validateChallenge({
      title: obj.t,
      task: obj.k,
      dir: obj.d === 'l' ? 'lower' : 'higher',
      limitMs: obj.m,
      limitCost: obj.c,
      flawNote: obj.f,
      evidence: obj.e,
      opts: obj.o.map(([name, metric, ms, cost]) => ({ name, metric, ms, cost }))
    });
  }

  function evaluateChallenge(card, pickIdx) {
    const clean = validateChallenge(card);
    if (!Number.isInteger(pickIdx) || pickIdx < 0 || pickIdx > 2) throw new Error('请选择一个方案');
    const picked = clean.opts[pickIdx];
    const ok = pickIdx === clean.winner;
    let feedback = '';
    if (ok) {
      feedback = `判断准确！「${picked.name}」在 ${clean.limitMs} ms 与 ${clean.limitCost} 点预算内取得最优${clean.dir === 'lower' ? '（误差最低）' : '（得分最高）'}。`;
    } else if (picked.ms > clean.limitMs) {
      feedback = `「${picked.name}」耗时 ${picked.ms} ms，超出 ${clean.limitMs} ms 时限，整批作废。`;
    } else if (picked.cost > clean.limitCost) {
      feedback = `「${picked.name}」成本 ${picked.cost} 点，超出 ${clean.limitCost} 点预算，无法交付。`;
    } else {
      feedback = `「${picked.name}」满足硬约束，但还有同样合格且${clean.dir === 'lower' ? '误差更低' : '得分更高'}的方案。`;
    }
    return { ok, feedback, winner: clean.winner, picked };
  }

  return {
    names,
    roles,
    levels,
    skills,
    modes,
    sum,
    normalize,
    best,
    deliver,
    probe,
    yuma,
    vote,
    columnCap,
    ledgers,
    vacate,
    snapshotCases,
    rng,
    shuffle,
    contract,
    mods,
    build,
    fits,
    voyage,
    recommendPlan,
    coopRound1,
    validateChallenge,
    encodeChallenge,
    decodeChallenge,
    evaluateChallenge
  };
})();
if (typeof module !== 'undefined') module.exports = Isle;
