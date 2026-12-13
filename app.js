'use strict';
const $ = s => document.querySelector(s);
const esc = s =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const paths = {
  pad: 'M7 6h10c3 0 4 4 5 11a2.5 2.5 0 0 1-4 2l-3-3H9l-3 3a2.5 2.5 0 0 1-4-2C3 10 4 6 7 6ZM6 11h4m-2-2v4m7-1h.1M18 10h.1',
  compass: 'M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20ZM16.2 7.8l-2 6.4-6.4 2 2-6.4 6.4-2Z',
  map: 'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2ZM9 3v15m6-12v15',
  code: 'M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2m0 3h.01',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v5m0-9v.1',
  flag: 'M5 22V3c5-4 9 5 16 1v11c-7 4-11-5-16-1',
  undo: 'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  shield: 'M12 2l8 3v6c0 5-3 9-8 11-5-2-8-6-8-11V5ZM8 12l3 3 5-6',
  external: 'M9 5H4v15h15v-5M13 4h7v7M20 4l-9 9',
  close: 'M6 6l12 12M6 18L18 6',
  tick: 'M4 12l6 6L20 6',
  mute: 'M3 9h4l5-5v16l-5-5H3ZM17 10l5 5m0-5-5 5',
  sound: 'M2 9h4l6-5v16l-6-5H2ZM16 8q4 4 0 8M19 5q6 7 0 14',
  light: 'M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4ZM10 21h4',
  star: 'M12 2l3.2 6.35 7.05 1.08-5.1 4.95 1.2 7L12 18l-6.35 3.38 1.2-7-5.1-4.95L8.8 8.35Z',
  fast: 'M13 2L4 14h7l-1 8 10-13h-8Z',
  medium: 'M3 8l9-5 9 5-9 5ZM3 12l9 5 9-5M3 16l9 5 9-5',
  deep: 'M6 6h12v12H6ZM9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4M10 10h4v4h-4Z',
  play: 'M6 3v18l14-9Z',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
  coin: 'M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20ZM9 9h6m-6 6h6m-3-9v12'
};
const ico = name => `<svg aria-hidden="true" class="${name}" viewBox="0 0 24 24"><path d="${paths[name] || paths.info}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(n => (n.innerHTML = ico(n.dataset.icon)));

const portraits = [0, 1, 2].map(Archipelago.portrait);
$('#mascot').src = portraits[0];
const face = i => `<img class="smallbot" alt="" src="${portraits[i]}">`;
const star = ico('star');
const names = Isle.names;
const pct = x => (100 * x).toFixed(1).replace(/\.0$/, '') + '%';
const mons = ['#f18a32', '#15ac94', '#9c72df'];
const storageKey = 'miner-isle/training-2';
const day = 86400000;
const params = new URLSearchParams(location.search);
const guest = params.has('demo');

const STAGE_COUNT = 6;
let profile = {
  done: Array(STAGE_COUNT).fill(false),
  errors: Array(STAGE_COUNT).fill(0),
  first: Array(STAGE_COUNT).fill(null),
  path: 0,
  seed: 214,
  delay: 0,
  due: 0,
  lab: false,
  analogy: 'subtitle',
  guideHidden: false,
  plan: null,
  routes: {},
  coopBadges: [],
  ugcCreated: [],
  ugcSolved: []
};

try {
  const saved = !guest && JSON.parse(localStorage.getItem(storageKey));
  if (saved?.done?.length === STAGE_COUNT && saved?.errors?.length === STAGE_COUNT && saved?.first?.length === STAGE_COUNT) {
    Object.assign(profile, saved);
  }
} catch {}

let silent = false;
function save() {
  if (guest) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify(profile));
  } catch {
    if (!silent) toast('本次进度只在此页面保留');
    silent = true;
  }
}

let toastTimer;
function toast(msg) {
  clearTimeout(toastTimer);
  $('#toast').textContent = msg;
  $('#toast').className = 'show';
  toastTimer = setTimeout(() => ($('#toast').className = ''), 2400);
}

let audio,
  muted = true;
function beep(notes = [392, 523, 659]) {
  if (muted) return;
  try {
    audio ||= new AudioContext();
    audio.resume();
    notes.forEach((frequency, i) => {
      const osc = audio.createOscillator(),
        vol = audio.createGain(),
        t = audio.currentTime + i * 0.095;
      osc.type = 'triangle';
      osc.frequency.value = frequency;
      osc.connect(vol);
      vol.connect(audio.destination);
      vol.gain.setValueAtTime(0.0001, t);
      vol.gain.exponentialRampToValueAtTime(0.09, t + 0.01);
      vol.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  } catch {
    muted = true;
    toast('此浏览器暂不支持音效');
  }
}
$('#sound').innerHTML = ico('mute');

const gifts = ['小帆船', '热气球', '风车', '星灯浮标', '旗帜码头', '彩虹'];
let limit = 500,
  stage = 0,
  pick = -1,
  model = 2,
  sample = 2,
  stake = 35,
  usedHelp = false,
  cfg,
  seed,
  reason = -1;
let ledgerState = { rivalsUp: false, bucketPct: 41, reworkUp: false };
let opsMode = 'immunity'; // 'immunity' | 'snapshot'
let opsImmunity = 10800;
let passed = false,
  outcome = '',
  hint = false,
  attempts = 0,
  replayed = false,
  successTitle = '',
  revealed = false;

const ctx = $('#sea').getContext('2d'),
  reduced = matchMedia('(prefers-reduced-motion: reduce)');
let since = -2000,
  last = -1,
  raf = 0;

function frame(t) {
  if (t - last > 62 || last < 0) {
    Archipelago.paint(
      ctx,
      reduced.matches ? 0 : t,
      reduced.matches ? 0 : Math.max(0, 1 - (t - since) / 560),
      stage,
      profile.done
    );
    last = t;
  }
  if (!reduced.matches) raf = requestAnimationFrame(frame);
}
function redraw() {
  cancelAnimationFrame(raf);
  last = -1;
  frame(performance.now());
}
reduced.addEventListener?.('change', redraw);

const count = () => profile.done.filter(Boolean).length;

function start(i, number = profile.seed) {
  stage = Math.max(0, Math.min(STAGE_COUNT - 1, i));
  limit = 500;
  pick = -1;
  reason = -1;
  model = 2;
  sample = 2;
  stake = 35;
  usedHelp = false;
  ledgerState = { rivalsUp: false, bucketPct: 41, reworkUp: false };
  opsMode = 'immunity';
  opsImmunity = 10800;
  seed = number;
  cfg = Isle.contract(seed);
  passed = false;
  outcome = '';
  hint = false;
  attempts = 0;
  replayed = false;
  revealed = false;
  closePopup();
  draw();
  redraw();
}

function renderGuidebar() {
  const bar = $('#guidebar');
  const lens = IsleData.analogies[profile.analogy] || IsleData.analogies.subtitle;
  const selectHtml = `<select class="analogy-select" id="analogy-lens" aria-label="选择熟悉类比视角">${Object.entries(
    IsleData.analogies
  )
    .map(([k, v]) => `<option value="${k}" ${k === profile.analogy ? 'selected' : ''}>类比视角：${v.short}</option>`)
    .join('')}</select>`;

  if (profile.guideHidden && !profile.plan) {
    bar.className = 'guidebar hidden';
    return;
  }
  if (profile.plan) {
    bar.className = 'guidebar personalized';
    bar.innerHTML = `<div class="guide-copy"><span class="guide-pill">${esc(profile.plan.archetypeName)}</span><strong>推荐第一步：</strong>第 ${profile.plan.startStage + 1} 关「${Isle.levels[profile.plan.startStage]}」· ${esc(profile.plan.diagnosedLevel)}</div>
      <div class="guide-acts">${selectHtml}<button class="guide-btn ghost" data-act="interview">查看/调整培养单</button></div>`;
  } else {
    bar.className = 'guidebar';
    bar.innerHTML = `<div class="guide-copy"><strong>👋 第一次来矿工岛？</strong>30 秒三问一题定制你的专属 Bittensor 培养方案，零基础无需钱包与硬件，也可跳过直接开玩。</div>
      <div class="guide-acts">${selectHtml}<button class="guide-btn" data-act="interview">定制专属起点</button><button class="guide-btn ghost" data-act="hide-guide">先直接玩</button></div>`;
  }
  const sel = $('#analogy-lens');
  if (sel) {
    sel.onchange = () => {
      profile.analogy = sel.value;
      save();
      panel();
      toast('已切换类比视角：' + IsleData.analogies[profile.analogy].name);
    };
  }
}

function nav() {
  $('#steps').innerHTML = Isle.levels
    .map(
      (n, i) =>
        `<button class="step ${stage === i ? 'current' : ''} ${profile.done[i] ? 'done' : ''}" data-act="jump" data-v="${i}" ${
          stage === i ? 'aria-current="step"' : ''
        }><b>${profile.done[i] ? ico('tick') : i + 1}</b>${n}</button>`
    )
    .join('<span class="dash"></span>');
  $('#earned').innerHTML = star + ` ${count()} / ${STAGE_COUNT}`;
  $('#location').textContent = ['新手港', '验算湾', '共识海峡', '四账港湾', '满员港 · SN21', '远航区 · ' + seed][stage];
  renderGuidebar();
}

const proofLink =
  'https://github.com/mikyoch/bittensor-subnet-analyses/blob/d2d421d7d9362e4eb9c90f88825691172bf1b57b/subnets/SN21_ADTAO_ANALYSIS.md#L359-L374';
const candidates = [
  { id: 0, age: 1200, score: 1 },
  { id: 1, age: 10800, score: 3 },
  { id: 2, age: 22600, score: 5 }
];
const colTitles = ['小橘', '薄荷', '葡萄'];
const chart = (headers, rows, lastRow = false) =>
  `<table><thead><tr>${headers.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows
    .map((row, i) => `<tr class="${lastRow && i === rows.length - 1 ? 'hot' : ''}">${row.map(c => `<td>${c}</td>`).join('')}</tr>`)
    .join('')}</tbody></table>`;

function board() {
  let title,
    values,
    widths,
    labels,
    note = '',
    leader = -1;

  if (stage === 0) {
    const d = Isle.deliver(model, limit);
    title = '本轮矿工奖励份额';
    values = d.shares.map(pct);
    widths = d.shares;
    labels = d.cards.map(c => `${c.hit}/10 题 · ${c.ms} ms`);
    note =
      limit === 800
        ? `宽松时限 800 ms · 小橘得 ${d.scores[0]} 分。全员按时交付时，准确率决定上限。`
        : limit === 300
        ? `极限时限 300 ms · 薄荷 390 ms 也超时出局！有效总分 ${d.total} 分，小橘占 ${values[0]}。`
        : model === 2
        ? '小橘用时 760 ms，比 500 ms 截止时间晚 260 ms，整批计 0 分。'
        : `小橘从 0% 变为 ${values[0]}。本轮三位矿工有效总分 ${d.total} 分。`;
    leader = Isle.best(widths);
  } else if (stage === 1) {
    const d = Isle.probe(sample);
    title = '验证者的测试记录';
    values = d.shares.map(pct);
    widths = d.shares;
    labels = d.passed.map((ok, i) => (ok ? `通过 · ${[400, 100, 300][i]} ms` : '未通过 · 100 ms'));
    note =
      chart(
        ['输入', ...colTitles, '应答'],
        d.inputs.map((x, k) => [x, ...d.answers[k], 2 * x]),
        d.inputs.length > 3
      ) + '<small>注：小橘实现为 <code>2 * x</code>，葡萄实现为 <code>x + x</code>，两种等价正确写法均获保护。</small>';
    leader = Isle.best(widths);
  } else if (stage === 2) {
    const v = Isle.vote(stake);
    title = revealed ? '裁剪后 · 矿工份额' : '未裁剪 · 对照结果';
    widths = revealed ? v.shares : v.raw;
    values = widths.map(pct);
    labels = widths.map((_, i) => (revealed ? `原占比 ${pct(v.raw[i])}` : `原始加权分 ${+(v.raw[i] * 100).toFixed(1)}`));
    if (revealed) {
      note = `共识上限依次为 ${v.caps.map(pct).join('、')}。薄荷的 100% 推荐权重${stake > 50 ? '被多数权益保留。' : '被压到 ' + pct(v.caps[1]) + '。'}`;
      leader = Isle.best(widths);
    }
  } else if (stage === 3) {
    const L = Isle.ledgers({
      rivals: ledgerState.rivalsUp ? [10, 10] : [8, 7],
      minerPct: ledgerState.bucketPct,
      reworkCost: ledgerState.reworkUp ? 190 : 120
    });
    title = '四本账对照 · 切勿混算';
    values = [pct(L.minerShare), `${L.earnedAlpha.toFixed(2)} α`, '未知'];
    widths = [L.minerShare, Math.min(1, L.earnedAlpha / 200), 0.12];
    labels = [
      `矿工桶份额 (${L.scores[0]}/${L.totalScore})`,
      `默认 ${L.minerPct}% 桶 · 1000 α 池`,
      `客户付 ${L.customerPay} 元给平台`
    ];
    note = `<div class="ledger-grid">
      <div class="ledger-card"><strong>① 学习账</strong>能力星 <b>${count()} / ${STAGE_COUNT}</b>（仅教学记录，不可兑币）</div>
      <div class="ledger-card"><strong>② 任务表现账</strong>答对 <b>9/10</b> · 420 ms（对手 ${L.scores[1]}/${L.scores[2]} 分）</div>
      <div class="ledger-card"><strong>③ 协议分配账</strong><b>${L.earnedAlpha.toFixed(2)} α</b>（子网 Alpha ≠ TAO，单位不可直接折现）</div>
      <div class="ledger-card ${L.serviceMargin < 0 ? 'warn' : ''}"><strong>④ 客户商业账</strong>客户 100 元归平台；模拟服务净余 <b>${
      L.serviceMargin >= 0 ? '+' + L.serviceMargin : L.serviceMargin
    }</b>（收入600 − 算力360 − 返工${L.reworkCost} − 支持80）</div>
    </div>`;
  } else if (stage === 4) {
    if (opsMode === 'snapshot') {
      title = '虚构网络快照 · NetUID 88 · 区块 12,000';
      values = ['0%', '0%', '0%'];
      widths = [0, 0, 0];
      labels = Isle.snapshotCases.map(c => `UID ${c.uid} · ${c.log}`);
      note = chart(
        ['节点', 'UID', '上轮份额', '本轮请求', '合格数', '评测日志'],
        Isle.snapshotCases.map(c => [names[c.id], c.uid, '0%', c.reqs, c.valid, c.log]),
        true
      );
    } else {
      title = '候选节点 · SN21 历史条件下的虚构数据';
      values = candidates.map(x => x.score + ' 分');
      widths = candidates.map(x => x.score / 5);
      labels = candidates.map(c => '已过 ' + c.age.toLocaleString('en-US') + ' 块');
      note = `SN21 历史参数 · 2026-09-07 · 区块 9,016,260 · 256 / 256 满员 · 当前测试保护期 ${opsImmunity.toLocaleString('en-US')} 块`;
    }
  } else {
    const isLower = cfg.dir === 'lower';
    title = passed ? '新合约 · 有效表现' : isLower ? '新合约 · 预测误差（越低越好！）' : '新合约 · 预计正确数（越高越好）';
    widths = cfg.opts.map((o, i) => {
      if (passed && !cfg.feasible[i]) return 0;
      return isLower ? Math.max(0.15, (6 - o.metric) / 6) : o.metric / 10;
    });
    values = cfg.opts.map((o, i) => (passed && !cfg.feasible[i] ? '不合格' : isLower ? `误差 ${o.metric}` : `${o.metric}/10`));
    labels = cfg.opts.map(o => `${o.ms} ms · ${o.cost} 点`);
    note = isLower
      ? '⚠ 注意评分方向反转：本题如 Synth CRPS 指标，误差越低越好！先筛时限与预算，再找最小误差。'
      : '三台矿机可选一台。更换任务编号会随机切换「高分优先」与「低误差优先」两种规则。';
    if (passed) leader = cfg.winner;
  }

  $('#nameplates').innerHTML = names
    .map(
      (n, i) =>
        `<span class="plate ${stage === 0 && i === 0 ? 'own' : ''} ${passed && leader === i ? 'won' : ''}">${leader === i ? star : ''}${n}${
          stage === 0 && i === 0 ? ' · 你' : ''
        }</span>`
    )
    .join('');
  $('#meter-title').textContent = title;
  const meterHeads =
    stage === 3
      ? [
          `${ico('medium')} 桶份额`,
          `${ico('coin')} 协议账`,
          `${ico('shield')} 现金账`
        ]
      : names.map((n, i) => `${face(i)}${n}`);
  $('#meters').innerHTML = meterHeads
    .map(
      (head, i) =>
        `<div class="reading"><div class="meta">${head}<strong>${values[i]}</strong></div><div class="bar"><b style="width:${
          widths[i] * 100
        }%;--color:${mons[i]}"></b></div><small class="${widths[i] === 0 ? 'danger' : ''}">${labels[i]}</small></div>`
    )
    .join('');
  $('#evidence').innerHTML = note;
}

const hints = [
  '先排除超过时限的模型。剩下的能按时交付，谁答对的题最多？',
  '2、4、6 都在公开样例里。试试 7 或 11，比较三个输出和 2 倍应答。一次失败只判本轮，不能直接认定恶意。',
  '每位矿工按列单独算上限。支持薄荷 100% 的只有 C（35% 不足一半），加上 B 的 30% 才有 65% 支持至少 20%。',
  '把四本账拆开：学习星不可兑币、Alpha 不是 TAO、客户付给平台的钱没有分账协议就不能推出矿工现金收入。',
  '先排除仍在保护期的节点（经过区块 < 保护期；等于保护期时保护已结束），再选淘汰分最低者。快照排查则看谁的格式和请求全过、只是周期未更新。',
  '先检查时限和预算两项上限（等于上限仍合格），再确认本题是「答对越多越好」还是「误差越低越好」！'
];

const btn = (action, label, cls = 'cta', value = '', disabled = false) =>
  `<button type="button" class="${cls}" data-act="${action}" data-v="${value}" ${disabled ? 'disabled' : ''}>${label}</button>`;
const opts = (list, act = 'pick', selected = pick, compact = false) =>
  `<div class="choices ${compact ? 'compact' : ''}">${list
    .map((s, i) => `<button class="option" data-act="${act}" data-v="${i}" aria-pressed="${selected === i}">${s}<span class="radio"></span></button>`)
    .join('')}</div>`;
const matches = (extra = []) => opts(names.map((n, i) => `${face(i)}<strong>${n}</strong>${extra[i] || ''}`), 'pick', pick, true);
const rule = (s, icon = 'book') => `<div class="rule">${ico(icon)} ${s}</div>`;
const promptTxt = s => `<p class="prompt">${s}</p>`;
const intro = s => `<p class="intro">${s}</p>`;
function explain() {
  if (!outcome) return '';
  return `<div class="feedback ${passed ? 'good' : ''}"><h3>${passed ? star + successTitle : '再试一次'}</h3>${outcome}</div>`;
}
const actionBar = (label, disabled = pick === -1) => `<div class="actionbar">${btn('run', ico('play') + label, 'cta', '', disabled)}</div>`;

function panel() {
  let title,
    content = '',
    task = '',
    extra = '';
  const lens = IsleData.analogies[profile.analogy] || IsleData.analogies.subtitle;

  if (stage === 0) {
    title = limit === 800 ? '多给 300 ms，答案会变吗？' : limit === 300 ? '缩紧到 300 ms，谁还活着？' : '十题全对，为什么是零分？';
    content =
      limit === 800
        ? intro('还是同一批交付任务，对手不变，只放宽截止时限到 800 ms。现在哪台模型能拿最高份额？') +
          rule('<strong>限时 800 ms</strong>。按时交卷每对 1 题得 1 分，整批超时得 0 分。', 'clock')
        : limit === 300
        ? intro('现在把时限收紧到 300 ms！对手薄荷（390 ms）也会受影响，重新检查全员有效性。') +
          rule('<strong>限时 300 ms</strong>。只有耗时 ≤ 300 ms 的矿工保留有效分。', 'clock')
        : intro('你是矿工小橘，负责交付一批任务。验证者按下方规则打分，换个模型赢过两位对手。') +
          `<div class="analogy-note"><strong>${lens.name}类比：</strong>${lens.hook}<small>${lens.limit}</small></div>` +
          rule('<strong>限时 500 ms</strong>（半秒）。按时交卷每对 1 题得 1 分，整批超时得 0 分。', 'clock');
    task =
      promptTxt('为小橘选择模型') +
      opts(Isle.modes.map((m, i) => `${ico(['fast', 'medium', 'deep'][i])}<strong>${m.name}</strong><span class="num">${m.hit} / 10　${m.ms} ms</span>`)) +
      actionBar('部署并重跑');
    if (passed) {
      extra =
        limit === 500
          ? btn('relax', '改成 800 ms', 'secondary') + btn('tighten', '压到 300 ms', 'secondary')
          : btn('replay', '回到 500 ms', 'secondary');
    }
  } else if (stage === 1) {
    title = '最快的矿工只会背题？';
    content =
      intro('现在你坐到验证者席位。三位矿工都通过了公开样例 2、4、6。出一道新题，抓出不能泛化的实现，并保护等价正确写法。') +
      rule('输入整数 x，矿工须返回 <strong>2 倍</strong>。全对才有分，越快分越高；小橘用 <code>2*x</code>、葡萄用 <code>x+x</code> 均为合法解。');
    task =
      `<label class="prompt inline" for="sample">出题 · 1 至 99 的整数</label>
      <form id="probe" class="sampler"><input type="number" id="sample" min="1" max="99" required step="1" value="${replayed ? sample : 7}">${btn(
        'random',
        '换一题',
        'sm'
      )}<button type="submit">发给矿工</button></form>` +
      (replayed
        ? promptTxt('谁在新样本上失手了？') + matches(Isle.probe(sample).answers.at(-1).map(n => `<span class="num">输出 ${n}</span>`)) + actionBar('提交判定')
        : `<p class="status">已有公开样例为 2、4、6。发送一个新整数后对照测试记录再判定。</p>`);
  } else if (stage === 2) {
    const v = Isle.vote(stake);
    title = '一张满分票能改变冠军吗？';
    content =
      intro('换到网络共识视角。验证者 C 把 100% 权重都给了薄荷。网络按有效权益计算每列支持上限。') +
      chart(
        ['验证者 · 权益', ...colTitles],
        v.w.map((row, i) => [['A', 'B', 'C'][i] + ' · ' + pct(v.s[i]), ...row.map(pct)]),
        true
      ) +
      rule('对每位矿工，保留至少 <strong>50% 有效权益</strong> 支持的最高权重（κ = 0.5），超出的异常高分会被裁掉。');
    if (passed) {
      extra = btn('math', '逐行复算', 'secondary');
      content += `<div class="segments">${[35, 55]
        .map(n => `<button data-act="stress" data-v="${n}" aria-pressed="${stake === n}">C 占 ${n}% 权益</button>`)
        .join('')}</div>`;
    } else {
      task = promptTxt('裁剪并汇总后，谁拿第一？') + matches() + actionBar('运行 Yuma 裁剪');
    }
  } else if (stage === 3) {
    title = '客户付 100 元，你稳赚 37.5 元吗？';
    content =
      intro('小橘拿到能力星、9/10 任务分和 37.5% 模拟矿工桶份额；同时有位客户付给字幕平台 100 元。下面哪句判断是严谨的？') +
      rule('四本账原则：<strong>学习记录 / 任务表现 / 协议 Alpha 分配 / 客户商业收支</strong>彼此独立，缺证据的格子必须填「未知」。', 'coin');
    if (passed) {
      content += `<p class="prompt">压力测试：改动一个条件看四本账怎么变</p>
        <div class="segments">
          <button data-act="ledger-rivals" aria-pressed="${ledgerState.rivalsUp}">${ledgerState.rivalsUp ? '对手已升至 10/10' : '对手升至 10/10'}</button>
          <button data-act="ledger-bucket" aria-pressed="${ledgerState.bucketPct === 35}">矿工桶 ${ledgerState.bucketPct}%</button>
          <button data-act="ledger-rework" aria-pressed="${ledgerState.reworkUp}">${ledgerState.reworkUp ? '返工飙升至 190 (亏)' : '模拟返工飙升'}</button>
        </div>`;
      extra = btn('atlas-rewards', '看七层奖励与合规', 'secondary');
    } else {
      task =
        promptTxt('选出唯一不混账的结论') +
        opts(
          [
            '<strong>稳赚 37.5 元</strong><span class="num">100 元 × 37.5%</span>',
            '<strong>拿 153.75 TAO</strong><span class="num">Alpha 等同 TAO</span>',
            '<strong>仅确知 153.75 α</strong><span class="num">现金与净利未知</span>'
          ],
          'pick',
          pick,
          true
        ) +
        actionBar('核对四本账');
    }
  } else if (stage === 4) {
    content = `<div class="segments">
      <button data-act="ops-mode" data-v="0" aria-pressed="${opsMode === 'immunity'}">A · 保护期边界 (SN21)</button>
      <button data-act="ops-mode" data-v="1" aria-pressed="${opsMode === 'snapshot'}">B · 零分快照排查</button>
    </div>`;
    if (opsMode === 'immunity') {
      title = '满员了，谁会失去 UID 席位？';
      content +=
        intro('子网 256/256 满员时来了新注册者。UID 是席位而非资产。按当时 SN21 保护期参数，判断谁会让出席位。') +
        rule(`<strong>保护期 ${opsImmunity.toLocaleString('en-US')} 个区块。</strong>先排除保护中节点（经过区块 &lt; 保护期），再淘汰其余最低分。`);
      task =
        promptTxt('选择被替换的节点') +
        matches(candidates.map(c => `<span class="num">${c.age.toLocaleString('en-US')} 块 · ${c.score} 分</span>`)) +
        '<p class="status">假定普通节点、无平分、非保护候选足够。等于保护期时保护已结束。</p>' +
        actionBar('模拟新注册');
      extra =
        btn('ops-boundary', opsImmunity === 10800 ? '试 10,801 块边界' : '回到 10,800 块', 'secondary') +
        btn('ops-mode', '做快照排查', 'secondary', '1');
    } else {
      title = '三人上轮都是 0%，该换显卡吗？';
      content +=
        intro('对照左侧虚构快照（NetUID 88 · 区块 12,000）：甲、乙、丙上轮份额均为 0%。请问哪位节点本轮格式和时限全过，最应先查「结算周期与上轮日志」而非换硬件？') +
        rule('链上 Metagraph 快照不能直接替代服务与评测日志；先分清<strong>无请求 / 字段错 / 周期未更新</strong>。');
      task =
        promptTxt('选出「应先查结算周期与更新滞后」的节点') +
        matches(Isle.snapshotCases.map(c => `<span class="num">UID ${c.uid} · ${c.valid}/${c.reqs}</span>`)) +
        actionBar('提交排查判断');
      extra = btn('ops-mode', '回保护期边界', 'secondary', '0');
    }
  } else {
    const isLower = cfg.dir === 'lower';
    title = isLower ? '评分反向了！你还会选吗？' : '换个子网，你还会选吗？';
    content =
      intro('面对陌生任务，选出最优可行矿机，并指出可迁移到任何子网的通用判断法则。') +
      rule(
        `<strong>${cfg.task} · 限时 ${cfg.ms} ms · 预算 ${cfg.cost} 点</strong><br>超出任一上限即淘汰。合格者按${
          isLower ? '<strong>误差越低越好</strong>' : '<strong>答对越多越好</strong>'
        }排序。`
      );
    task =
      matches(cfg.opts.map(c => `<span class="num">${isLower ? '误差 ' + c.metric : c.metric + '/10'} · ${c.ms} ms · ${c.cost} 点</span>`)) +
      promptTxt('你依据的通用法则') +
      opts(
        ['永远选数字最大的那一项', '先过时限与预算上限，再按本题评分方向选最优', '只看耗时，越快越好'].map(t => `<strong>${t}</strong>`),
        'reason',
        reason,
        true
      ) +
      actionBar('验证迁移方案', pick === -1 || reason === -1);
    extra = btn('another', '换一组新题', 'secondary');
  }

  const tail = passed
    ? `<div class="actionbar">${extra}${btn('next', (stage === STAGE_COUNT - 1 ? '查看成长地图' : '下一关') + ico('arrow'))}</div>`
    : task +
      btn('hint', ico('light') + (hint ? '收起提示' : '给我一点提示'), 'hint') +
      (hint
        ? `<p class="coach">${
            stage === 0 && limit === 800
              ? '三种模型都 ≤ 800 ms，再比较谁答对最多。'
              : stage === 0 && limit === 300
              ? '先看谁 ≤ 300 ms：深思、均衡和薄荷全超时了！'
              : hints[stage]
          }</p>`
        : '');

  $('#mission').innerHTML = `<div class="section-head"><span class="tag">${
    stage === 0 ? face(0) : ico(['', 'shield', 'medium', 'coin', 'flag', 'deep'][stage])
  } ${Isle.roles[stage]}</span><span class="level">第 ${stage + 1} / ${STAGE_COUNT} 关</span></div><h1>${title}</h1>${content}${explain()}${tail}`;
}

function draw() {
  nav();
  board();
  panel();
}

function updateProbe(x) {
  const d = Isle.probe(x);
  sample = x;
  pick = -1;
  replayed = true;
  since = performance.now();
  outcome = d.isNovel ? '' : '这道题已经出现过（属于公开样例 2、4、6），三位矿工都会。请换一个新整数！';
  if (outcome) replayed = false;
  draw();
  beep([330, 440]);
}

function useHelp() {
  usedHelp = true;
  if (profile.first[stage] === null) {
    profile.first[stage] = false;
    save();
  }
}

function result(ok, yes, no) {
  attempts++;
  passed = ok;
  outcome = ok ? yes : no;
  if (profile.first[stage] === null) profile.first[stage] = ok && !usedHelp;
  if (ok) {
    successTitle = profile.done[stage] ? '复盘成功 · 已获星' : `${Isle.skills[stage]}星 · 岛上新增${gifts[stage]}`;
    profile.done[stage] = true;
    if (stage === STAGE_COUNT - 1 && !profile.due) profile.due = Date.now() + day;
    else if (stage === STAGE_COUNT - 1 && Date.now() >= profile.due && !usedHelp && attempts === 1 && seed !== profile.lastSeed) {
      profile.delay = Math.min(profile.delay + 1, 2);
      profile.due = Date.now() + [1, 3, 7][profile.delay] * day;
    }
    if (stage === STAGE_COUNT - 1) profile.lastSeed = seed;
    beep();
  } else {
    profile.errors[stage]++;
    beep([294, 196]);
    pick = -1;
    reason = -1;
  }
  save();
  since = performance.now();
  draw();
  redraw();
}

function run() {
  if (pick === -1 || passed) return;
  if (stage === 0) {
    model = pick;
    const d = Isle.deliver(model, limit);
    if (limit === 800) {
      result(
        model === 2,
        '放宽到 800 ms 后，原来超时的深思模型按时交卷，10 ÷ 25 = 40% 反超！最优策略永远取决于当前任务约束。',
        '这个模型虽然按时交付，但 800 ms 让答对 10 题的深思模型也合格了。'
      );
      return;
    }
    if (limit === 300) {
      result(
        model === 0,
        '300 ms 下只有闪电（120 ms）和葡萄（240 ms）合格，薄荷（390 ms）也超时出局！小橘拿到 6 ÷ 13 = 46.2%，保住有效交付。',
        '在 300 ms 下该模型已超时得 0 分，同时别忘了薄荷也会受时限变化影响！'
      );
      return;
    }
    result(
      Isle.best(d.shares) === 0,
      '少答对 1 题反而夺冠！420 ms 满足时限拿到 9 分，三人合计 24 分，小橘分到 9 ÷ 24 = 37.5%。试试把时限改成 800 ms 或 300 ms！',
      model === 2
        ? '760 ms 超出 500 ms 时限，10 题全对也得 0 分。先满足交付约束再追求准确。'
        : '120 ms 很快但只答对 6 题，本题无额外速度加分，薄荷拿了 8 分。'
    );
  } else if (stage === 1) {
    const r = Isle.probe(sample);
    result(
      replayed && !r.passed[pick],
      `输入 ${sample} 应得 ${sample * 2}，薄荷返回 0，份额从 57.1% 归零；而使用 2*x 的小橘与 x+x 的葡萄双双通过。一次失败可判本轮不合格，定性作弊仍需独立复测。`,
      '看测试记录最后一行：谁的输出不等于输入的 2 倍？'
    );
  } else if (stage === 2) {
    const v = Isle.vote(stake);
    revealed = true;
    result(
      pick === Isle.best(v.shares),
      consensusText(),
      '看裁剪结果：C 只有 35% 有效权益，撑不起薄荷的 100% 权重，上限被压到 20%。点「怎么算的」逐行复核。'
    );
  } else if (stage === 3) {
    result(
      pick === 2,
      '拆账非常清醒！1,000 α × 41% × 37.5% = 153.75 α（仅在默认桶假设下成立）；Alpha 不能直接当 TAO，客户付给平台的 100 元也推不出矿工现金。点下方按钮试试对手升级与返工亏损！',
      pick === 0
        ? '客户 100 元付给了字幕平台，没有分账协议不能拿矿工桶比例乘客户账单。'
        : '子网发放的是各自的 Alpha(α)，不同子网的 Alpha 不等值，更不等于 TAO。'
    );
  } else if (stage === 4) {
    if (opsMode === 'immunity') {
      const target = Isle.vacate(candidates, opsImmunity);
      result(
        pick === target,
        opsImmunity === 10800
          ? '准确！经过 10,800 块时薄荷保护刚好结束，3 分低于葡萄的 5 分；小橘虽仅 1 分但仍在保护期。试试切到 10,801 块边界或点「做快照排查」！'
          : '保护期改为 10,801 块后，薄荷（10,800 块）重新受保护，此时淘汰唯一非保护节点葡萄！',
        pick === 0
          ? '小橘仅经过 1,200 块，仍在保护期内。注意边界：经过区块 ≥ 保护期才解除保护。'
          : '再检查每个节点是否已满保护期，再比较非保护者的淘汰分。'
      );
    } else {
      result(
        pick === 2,
        '精准排错！葡萄本轮 30/30 全部通过，问题不是硬件或格式，而是本轮权重尚未结算（Tempo/Epoch 滞后）或需查上轮日志。切忌看到 0% 就盲买显卡！',
        pick === 0
          ? '小橘本轮收到 0 个请求，应先排查可达性、注册状态与协议版本。'
          : '薄荷收到 30 次请求但 30 次均缺必填字段，应先修响应协议格式。'
      );
    }
  } else if (reason !== -1) {
    const c = cfg.opts[pick],
      w = cfg.opts[cfg.winner],
      isLower = cfg.dir === 'lower';
    const msg =
      c.ms > cfg.ms
        ? `用时 ${c.ms} ms 超出 ${cfg.ms} ms 时限。`
        : c.cost > cfg.cost
        ? `成本 ${c.cost} 点超出 ${cfg.cost} 点预算。`
        : pick !== cfg.winner
        ? isLower
          ? '还有同样合格且误差更低的方案！注意本题误差越低越好。'
          : '还有同样合格且答对更多的方案。'
        : '选对了机器！再核对一次你的通用法则能否同时适应高分优先与低误差优先。';
    result(
      pick === cfg.winner && reason === 1,
      `${names[cfg.winner]}用时 ${w.ms} ms、成本 ${w.cost} 点，在两项约束内拿下最优（${isLower ? '误差 ' + w.metric : w.metric + '/10'}）。${
        attempts > 1 || usedHelp ? '下次点「换一组新题」，尝试无提示独立迁移。' : '你已在新情境下独立完成决策与法则解释！'
      }`,
      msg
    );
  }
}

function consensusText() {
  const v = Isle.vote(stake);
  return stake === 35
    ? `薄荷从 ${pct(v.raw[1])} 降为 ${pct(v.shares[1])}，小橘（${pct(v.shares[0])}）反超！切到 C 占 55%，亲眼看多数权益偏袒时的裁剪边界。`
    : `薄荷拿到 ${pct(v.shares[1])}！C 单独过半即可撑住自己的权重，说明裁剪防得了少数抬分，却不能替代对真实质量的独立验证。`;
}

const dialog = $('#popup');
function popup(title, html) {
  $('#dialog-title').textContent = title;
  $('#inside').innerHTML = html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function closePopup() {
  if (dialog.open) dialog.close();
}

const ext = (href, text) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`;
const official = 'https://www.bittensor.com/docs/';
const yumaUrl = 'https://guides.learnbittensor.org/learn/yuma-consensus';

/* ==================== ONBOARDING INTERVIEW (Doc 02) ==================== */
let iv = { goal: 'explain', backgrounds: [], minutes: 10, analogy: profile.analogy, calib500: null, calib800: null };
function openInterview() {
  const bg = new Set(iv.backgrounds);
  const plan = Isle.recommendPlan(iv);
  popup(
    '起点访谈 · 30 秒定制你的培养方案',
    `<p>先了解你的目标和经历，再推荐起点与可跳过内容。今天不用装软件、连钱包或花钱，也可以随时改主意或直接跳过。</p>
    <div class="row"><strong>快捷体验六类典型学员：</strong></div>
    <div class="chips">${IsleData.personaPresets
      .map(p => `<button class="chip" data-act="iv-preset" data-v="${p.id}">${p.name}</button>`)
      .join('')}</div>
    <h3>1 · 今天离开这里时，最想带走什么？</h3>
    <div class="chips">${IsleData.interviewGoals
      .map(g => `<button class="chip" data-act="iv-goal" data-v="${g.id}" aria-pressed="${iv.goal === g.id}">${g.label}</button>`)
      .join('')}</div>
    <h3>2 · 下面哪些事你已经做过？（可多选，不靠自评初中高）</h3>
    <div class="chips">${IsleData.interviewBackgrounds
      .map(b => `<button class="chip" data-act="iv-bg" data-v="${b.id}" aria-pressed="${bg.has(b.id)}">${b.label}</button>`)
      .join('')}</div>
    <h3>3 · 今天方便学多久？最熟悉哪个类比？</h3>
    <div class="segments">${[3, 10, 25, 60]
      .map(m => `<button data-act="iv-min" data-v="${m}" aria-pressed="${iv.minutes === m}">${m === 60 ? '分几天学' : m + ' 分钟'}</button>`)
      .join('')}</div>
    <div class="chips">${Object.entries(IsleData.analogies)
      .map(([k, v]) => `<button class="chip" data-act="iv-analogy" data-v="${k}" aria-pressed="${iv.analogy === k}">${v.name}</button>`)
      .join('')}</div>
    <h3>可选 · 一题快速校准（没有排名，答错也给提示）</h3>
    <div class="card-box">
      <p>直播字幕限时 <strong>500 ms</strong>，超期整批作废。甲答对 10 条（760 ms），乙答对 9 条（420 ms）。</p>
      <div class="row">
        <span>500 ms 选谁？</span>
        <div class="chips" style="margin:0">
          <button class="chip" data-act="iv-c500" data-v="a" aria-pressed="${iv.calib500 === 'a'}">甲 (10/10 · 760ms)</button>
          <button class="chip" data-act="iv-c500" data-v="b" aria-pressed="${iv.calib500 === 'b'}">乙 (9/10 · 420ms)</button>
        </div>
      </div>
      <div class="row">
        <span>放宽到 800 ms 呢？</span>
        <div class="chips" style="margin:0">
          <button class="chip" data-act="iv-c800" data-v="a" aria-pressed="${iv.calib800 === 'a'}">改选甲 (10/10)</button>
          <button class="chip" data-act="iv-c800" data-v="b" aria-pressed="${iv.calib800 === 'b'}">仍选乙 (9/10)</button>
        </div>
      </div>
    </div>
    <div class="plan-card">
      <h3>🎯 你的专属培养单 · ${esc(plan.archetypeName)}</h3>
      <p><strong>为什么从这里开始：</strong>${esc(plan.reason)}</p>
      <div class="plan-grid">
        <div class="plan-box"><b>推荐第一步</b>第 ${plan.startStage + 1} 关「${Isle.levels[plan.startStage]}」<br><small>${esc(plan.paceNote)}</small></div>
        <div class="plan-box"><b>校准状态与可跳过</b>${esc(plan.diagnosedLevel)}<br><small>${plan.skipSuggestions.map(esc).join('；')}</small></div>
        <div class="plan-box"><b>今天带走的作品</b>${esc(plan.takeaway)}</div>
        <div class="plan-box"><b>下一次独立检验</b>${esc(plan.nextCheck)}</div>
      </div>
      <p class="fine"><strong>替代路线：</strong>${esc(plan.altRoute)}</p>
    </div>
    <div class="row">
      ${btn('iv-apply', '就从这里开始', 'cta')}
    </div>
    <div class="row">
      ${btn('iv-challenge', '太简单，直接给我陌生挑战', 'secondary')}
      ${btn('close', '先跳过，自己随便逛', 'secondary')}
    </div>`
  );
}

/* ==================== WORKBENCH: SAIL + COOP + LAB + UGC ==================== */
let workshopTab = 'sail';
let routeNum = 78109,
  hull = 1,
  parts = [],
  routeMsg = '',
  route = Isle.voyage(78109);
const delta = x => (x > 0 ? '+' + x : String(x));

// Co-op 《失约的字幕》 state
let coop = {
  round: 1,
  r1Ms: 500,
  r1Cost: 5,
  r1Pick: -1,
  r1Checked: false,
  r2Probes: [],
  r2Patched: false,
  r2Checked: false,
  r3Stake: 35,
  r3MissingPick: -1,
  r3Checked: false,
  r4PayPick: -1,
  r4JitterPick: -1,
  r4Checked: false
};

// UGC Challenge state
let ugcActive = null; // decoded playable card
let ugcPick = -1;
let ugcRes = null;
let ugcCodeOut = '';
let ugcErr = '';

let expression = 'x + 2',
  labPassed = false;

function openWorkshop(tab = workshopTab) {
  workshopTab = tab;
  const tabs = [
    ['sail', '改造赛'],
    ['coop', '合作沙盘'],
    ['lab', '代码工坊'],
    ['ugc', '共创挑战']
  ];
  popup(
    '实战工坊 · 策略、协作、代码与共创',
    `<div class="segments">${tabs
      .map(([id, label]) => `<button data-act="ws-tab" data-v="${id}" aria-pressed="${workshopTab === id}">${label}</button>`)
      .join('')}</div><div id="bench"></div>`
  );
  paintWorkshop();
}

function paintWorkshop() {
  if (!$('#bench')) return;
  const oldTop = dialog.scrollTop;
  if (workshopTab === 'sail') paintSail();
  else if (workshopTab === 'coop') paintCoop();
  else if (workshopTab === 'lab') paintLab();
  else paintUgc();
  dialog.scrollTop = oldTop;
}

function setRoute(n) {
  routeNum = n;
  route = Isle.voyage(n);
  hull = 1;
  parts = [];
  routeMsg = '';
  paintWorkshop();
}

function buildSailShareText() {
  const rec = profile.routes?.[routeNum];
  if (!rec) return `【矿工岛 · 改造赛挑战】航线 ${routeNum}：目标 ≥${route.hit} 题、≤${route.ms} ms、≤${route.cost} 点。不带剧透，看看你能找到几种达标改装？`;
  return `【矿工岛 · 不泄底战报】航线 ${routeNum}\n已发现 ${rec.builds.length}/${route.wins.length} 种达标改装｜最佳耗时 ${rec.speed} ms｜最低成本 ${rec.cost} 点\n你能不看解法，在预算 ${route.cost} 点内刷新纪录吗？（打开矿工岛 → 改造赛载入 ${routeNum}）`;
}

function paintSail() {
  const b = Isle.build(hull, parts),
    record = profile.routes?.[routeNum];
  const checked = Isle.fits(b, route);
  const stats = [
    ['答对', b.hit, '题', b.hit >= route.hit],
    ['耗时', b.ms, 'ms', b.ms <= route.ms],
    ['成本', b.cost, '点', b.cost <= route.cost]
  ];
  $('#bench').innerHTML = `
    <div class="sampler"><label for="route-id">航线编号</label><input type="number" id="route-id" required min="0" max="99999" step="1" value="${routeNum}">${btn(
    'load-route',
    '载入',
    'sm'
  )}${btn('new-route', '换一条', 'sm')}</div>
    <div class="rule">目标：至少答对 <strong>${route.hit} 题</strong>、耗时 ≤ <strong>${route.ms} ms</strong>、成本 ≤ <strong>${
    route.cost
  } 点</strong>。分享编号即可离线复现，同题多解支持最低成本与最快交付双纪录。</div>
    <div class="segments">${Isle.modes.map((m, i) => `<button data-act="hull" data-v="${i}" aria-pressed="${i === hull}">${m.name}</button>`).join('')}</div>
    <div class="deck">${Isle.mods
      .map(
        (m, i) =>
          `<button data-act="part" data-v="${i}" aria-pressed="${parts.includes(i)}"><strong>${parts.includes(i) ? '✓ ' : ''}${
            m.name
          }</strong><br>${delta(m.hit)} 题　${delta(m.ms)} ms　${delta(m.cost)} 点</button>`
      )
      .join('')}</div>
    <p class="fine">虚构参数。先叠加最多两张卡，再限幅至最多 10 题、最少 60 ms、最少 1 点。</p>
    <div class="statusline">${stats.map(([k, v, u, ok]) => `<span class="${ok ? 'ok' : 'bad'}">${k}<b>${v} ${u}</b>${ok ? '达标' : '待调整'}</span>`).join('')}</div>
    ${routeMsg ? `<div class="feedback ${checked ? 'good' : ''}" role="status">${routeMsg}</div>` : ''}
    ${btn('launch', ico('play') + '试跑合约')}
    <p class="fine">${
      record
        ? `这条航线已收录 ${record.builds.length} / ${route.wins.length} 种合格组合。最佳耗时 ${record.speed} ms，最低成本 ${record.cost} 点。`
        : '达标后继续寻找最低成本与最快速度两种不同解，并可导出 JSON 由 verify.py 独立复算。'
    }</p>
    ${record ? `<div class="share-box">${esc(buildSailShareText())}</div>${btn('copy-sail', '复制不泄底挑战卡', 'sm')}` : ''}`;
}

function launch() {
  const b = Isle.build(hull, parts);
  if (!Isle.fits(b, route)) {
    const issues = [];
    if (b.hit < route.hit) issues.push('少答对 ' + (route.hit - b.hit) + ' 题');
    if (b.ms > route.ms) issues.push('超时 ' + (b.ms - route.ms) + ' ms');
    if (b.cost > route.cost) issues.push('超支 ' + (b.cost - route.cost) + ' 点');
    routeMsg = issues.join('，') + '。试试只换一张卡，观察另外两项指标如何取舍。';
    beep([330, 247]);
  } else {
    profile.routes ||= {};
    const saveTo = (profile.routes[routeNum] ||= { builds: [], speed: b.ms, cost: b.cost });
    const id = [hull, ...parts.slice().sort()].join('.');
    const repeats = saveTo.builds.includes(id);
    if (!repeats) saveTo.builds.push(id);
    saveTo.speed = Math.min(saveTo.speed, b.ms);
    saveTo.cost = Math.min(saveTo.cost, b.cost);
    const cheap = Math.min(...route.wins.map(x => x.cost)),
      quick = Math.min(...route.wins.map(x => x.ms));
    routeMsg =
      (repeats ? '已收录此组合。' : '新组合达标！') +
      (b.cost === cheap ? ' 达成最低成本。' : ` 还能节省 ${b.cost - cheap} 点。`) +
      (b.ms === quick ? ' 达成最快速度。' : ` 还能提速 ${b.ms - quick} ms。`);
    save();
    beep();
  }
  paintWorkshop();
  $('#bench .feedback')?.scrollIntoView({ block: 'nearest' });
}

function paintCoop() {
  const r = coop.round;
  const r1 = Isle.coopRound1(coop.r1Ms, coop.r1Cost);
  const r3 = Isle.columnCap([0.1, 0.2, 1.0], coop.r3Stake === 55 ? [24, 21, 55] : [35, 30, 35]);

  let body = `<p>25 分钟多人轮换 / 单人推演沙盘（源自设计文档 05）。依次扮演<strong>交付者 / 验证者 / 客户代表</strong>，四轮打通约束、盲点、单列共识与商业边界。</p>
    <div class="segments">${[1, 2, 3, 4].map(n => `<button data-act="coop-round" data-v="${n}" aria-pressed="${r === n}">第 ${n} 轮</button>`).join('')}</div>`;

  if (r === 1) {
    body += `<div class="card-box"><h4>第 1 轮 · 谁值得登台（交付者视角）</h4>
      <p>当前条件：限时 <strong>${coop.r1Ms} ms</strong>、预算 ≤ <strong>${coop.r1Cost} 点</strong>，合格者按正确条数排名，平分比成本。</p>
      ${chart(['方案', '答对', '耗时', '成本'], r1.plans.map(p => [p.name, p.hit + '/10', p.ms + ' ms', p.cost + ' 点']))}
      <div class="segments">
        <button data-act="coop-r1-env" data-v="500,5" aria-pressed="${coop.r1Ms === 500 && coop.r1Cost === 5}">标准 500ms/5点</button>
        <button data-act="coop-r1-env" data-v="560,5" aria-pressed="${coop.r1Ms === 560}">放宽 560ms</button>
        <button data-act="coop-r1-env" data-v="500,3" aria-pressed="${coop.r1Cost === 3}">压预算 3点</button>
      </div>
      ${opts(r1.plans.map(p => `<strong>${p.name}</strong><span class="num">${p.hit}/10 · ${p.ms}ms · ${p.cost}点</span>`), 'coop-r1-pick', coop.r1Pick, true)}
      ${btn('coop-r1-check', '揭晓本轮结果', 'cta', '', coop.r1Pick === -1)}
      ${
        coop.r1Checked
          ? `<div class="feedback ${coop.r1Pick === r1.winner ? 'good' : ''}"><h3>${
              coop.r1Pick === r1.winner ? '领航员判断准确！' : '再核对约束条件'
            }</h3>当前最优为 <strong>${r1.plans[r1.winner].name}</strong>。500ms/5点选灯塔；放宽到 560ms 海鸥反超；压预算到 3点 风铃胜出！</div>`
          : ''
      }</div>`;
  } else if (r === 2) {
    const probes = [
      '样本一：重复昨天所有旧字幕',
      '样本二：加入未出现过的新嘉宾姓名与标准拼写',
      '样本三：加入嘉宾授权的两种合法异写（防误伤）',
      '样本四：全部换成静音音频，只测速度'
    ];
    const ok2 = coop.r2Probes.length === 2 && coop.r2Probes.includes(1) && coop.r2Probes.includes(2);
    body += `<div class="card-box"><h4>第 2 轮 · 分数更高，观众却投诉了（验证者视角）</h4>
      <p>客户反馈：灯塔错的那 1 条是<strong>嘉宾姓名</strong>，风铃错的是无关语气词。下轮要求姓名必对，验证者有 <strong>2 个补测名额</strong>，你会选哪两项？</p>
      <div class="chips">${probes
        .map((t, i) => `<button class="chip" data-act="coop-r2-probe" data-v="${i}" aria-pressed="${coop.r2Probes.includes(i)}">${t}</button>`)
        .join('')}</div>
      ${btn('coop-r2-check', '运行补测方案', 'cta', '', coop.r2Probes.length !== 2)}
      ${
        coop.r2Checked
          ? `<div class="feedback ${ok2 ? 'good' : ''}"><h3>${ok2 ? '校对员直击漏判与误判！' : '还能更稳健'}</h3>推荐选<strong>样本二 + 样本三</strong>：样本二抓新姓名漏判，样本三保护合法变体不误拒！
            <p style="margin-top:8px">此时客户提议给灯塔加一次姓名核对补丁（+50ms、+1点 → 变为 <strong>10/10 · 490ms · 5点</strong>）。灯塔重回第一，但只剩 <strong>10ms 余量</strong>——埋下第 4 轮抖动悬念！</p></div>`
          : ''
      }</div>`;
  } else if (r === 3) {
    body += `<div class="card-box"><h4>第 3 轮 · 只看一列权重，能算最终份额吗？（网络视角）</h4>
      <p>新批次只公布<strong>灯塔这一列</strong>的推荐权重：甲(35%权益)给 10%、乙(30%)给 20%、丙(35%)给 100%。按简化 Yuma（κ=0.5）裁剪后，灯塔单列加权和为 <strong>${(
        r3.weightedSum * 100
      ).toFixed(1)}%</strong>（上限 ${pct(r3.cap)}）。</p>
      <div class="segments">
        <button data-act="coop-r3-stake" data-v="35" aria-pressed="${coop.r3Stake === 35}">丙占 35% (上限 20%)</button>
        <button data-act="coop-r3-stake" data-v="55" aria-pressed="${coop.r3Stake === 55}">丙占 55% (上限 100%)</button>
      </div>
      <p class="prompt">复核员追问：为什么不能把 16.5% 直接报成灯塔的最终矿工份额？</p>
      ${opts(
        ['因为还没乘以客户支付的金额', '因为缺少其他矿工列的裁剪加权和（缺少归一化分母）', '因为 16.5% 已经就是最终份额'].map(t => `<strong>${t}</strong>`),
        'coop-r3-pick',
        coop.r3MissingPick,
        true
      )}
      ${btn('coop-r3-check', '提交网络复盘', 'cta', '', coop.r3MissingPick === -1)}
      ${
        coop.r3Checked
          ? `<div class="feedback ${coop.r3MissingPick === 1 ? 'good' : ''}"><h3>${
              coop.r3MissingPick === 1 ? '复核员抓住了核心盲点！' : '再看归一化公式'
            }</h3>16.5% 只是灯塔单列的分子，缺其他矿工列的加权和就无法计算分母（完整矩阵中总和 68.5%，最终 16.5/68.5 = 24.1%）。而当丙占 55% 时上限升至 100%，单靠共识裁剪已挡不住多数偏袒。</div>`
          : ''
      }</div>`;
  } else {
    const ok4 = coop.r4PayPick === 1 && coop.r4JitterPick === 1;
    body += `<div class="card-box"><h4>第 4 轮 · 客户加价与 20ms 悬念（收官复盘）</h4>
      <p class="prompt">1. 如果客户愿意多付一倍服务费，上一轮的网络权重表一定会改变吗？</p>
      ${opts(['一定改变，钱越多权重越高', '不一定，客户付费与链上验证权重分属两本账'].map(t => `<strong>${t}</strong>`), 'coop-r4-pay', coop.r4PayPick, true)}
      <p class="prompt">2. 下局悬念：如果直播出现 20 ms 额外抖动，打过姓名补丁的灯塔（490 ms）在 500 ms 限时下会怎样？</p>
      ${opts(['仍以 10/10 获胜', '490 + 20 = 510 ms 超时出局！需追问抖动是全局还是单机'].map(t => `<strong>${t}</strong>`), 'coop-r4-jit', coop.r4JitterPick, true)}
      ${btn('coop-r4-check', '完成沙盘推演', 'cta', '', coop.r4PayPick === -1 || coop.r4JitterPick === -1)}
      ${
        coop.r4Checked
          ? `<div class="feedback ${ok4 ? 'good' : ''}"><h3>${
              ok4 ? '🎉 合作沙盘通关！' : '检查两个关键结论'
            }</h3>恭喜完整经历交付者、验证者与客户三视角！你现在可以切到「共创挑战」，把今天发现的一个真实盲点做成不泄底挑战卡交给下一位新人。</div>`
          : ''
      }</div>`;
  }
  $('#bench').innerHTML = body;
}

function program() {
  return `"""Miner Isle | Offline toy exercise. Run with python3 miner.py. No network or wallet."""
from random import Random


def mine(x: int) -> int:
    return ${expression}


def validate(x: int, output: int) -> int:
    return int(output == 2 * x)


if __name__ == "__main__":
    samples = [2, 4, 6, 0, -3] + Random(214).sample(range(7, 200), 10)
    points = sum(validate(x, mine(x)) for x in samples)
    print(f"Passed {points}/{len(samples)}")
    if points != len(samples):
        raise SystemExit("Check mine(x) on an unseen input.")
    print("Next: inspect a real subnet README (e.g., Synth / Chutes) before deploying.")
`;
}

function paintLab() {
  $('#bench').innerHTML = `
    <p>沿用第 2 关合约：给你整数 x，返回它的两倍。起始函数 <code>x + 2</code> 只在 x=2 时碰巧对。改成 <code>x * 2</code> 或等价实现 <code>x + x</code> 并验证。</p>
    <pre>def mine(x: int) -&gt; int:
    return <input id="expr" aria-label="矿工表达式" maxlength="24" autocomplete="off" spellcheck="false"></pre>
    <p class="fine">页面使用受限双操作数算术解释器测试，不执行任意用户输入代码。</p>
    <div class="row">${btn('check', '运行本地评测')}${btn('download', '下载 Python', 'secondary')}</div>
    <div id="live" role="status">试试让输出同时满足 2 → 4 和 7 → 14（<code>x * 2</code> 或 <code>x + x</code> 均通过）。</div>
    <h3>从模拟走到真实子网</h3>
    <ol>
      <li>下载后在本机运行 <code>python3 miner.py</code>（含 15 个可复现样本与独立校验器）。</li>
      <li>读真实子网的交付规范，如 ${ext('https://github.com/synthdataco/synth-subnet/blob/main/README.md', 'Synth')}（误差越低越好）。</li>
      <li>安装新版 ${ext(official, 'Bittensor SDK')} 后，用只读命令观察公开状态（注意 v11 接口迁移）：</li>
    </ol>
    <pre>btcli query metagraph --netuid 1 --json
btcli query subnet-hyperparameters --netuid 1 --json</pre>`;
  $('#expr').value = expression;
  $('#expr').oninput = () => {
    $('#live').textContent = '代码已改变，请重新评测。';
    labPassed = false;
  };
}

function checkCode() {
  const mat = /^(x|0|[1-9][0-9]{0,4})\s*([+*-])\s*(x|0|[1-9][0-9]{0,4})$/.exec($('#expr').value.trim());
  if (!mat) {
    $('#live').textContent = '只支持两个操作数的单行算式，例如 x * 2 或 x + x。';
    return false;
  }
  const [, a, op, b] = mat;
  expression = `${a} ${op} ${b}`;
  const tests = [2, 4, 6, 0, -3, 7 + Math.floor(Math.random() * 90)];
  const rows = tests.map(x => {
    const u = a === 'x' ? x : Number(a),
      v = b === 'x' ? x : Number(b);
    const z = op === '+' ? u + v : op === '-' ? u - v : u * v;
    return [x, z, x * 2, z === x * 2 ? '通过' : '不符'];
  });
  labPassed = rows.every(r => r[3] === '通过');
  $('#live').innerHTML =
    chart(['输入', '你的输出', '应答', '结果'], rows, true) +
    (labPassed ? '全部通过！可以下载 miner.py 在本机执行 15 个样本。' : '找到反例了。加上固定常数和翻倍并不等价。');
  if (labPassed) {
    profile.lab = true;
    save();
    beep();
  }
  return labPassed;
}

function paintUgc() {
  const presets = IsleData.sampleChallenges;
  let html = `<p>社区增长飞轮核心（文档 05）：<strong>把你踩过的坑做成一道不泄底的挑战卡</strong>。生成离线 <code>MI1-...</code> 挑战码发给同伴，对方导入解题并独立复核。</p>
    <h3>① 试玩社区样例 / 导入同伴挑战码</h3>
    <div class="chips">${presets
      .map((c, i) => `<button class="chip" data-act="ugc-preset" data-v="${i}">试玩：${esc(c.title)}</button>`)
      .join('')}</div>
    <div class="sampler">
      <input id="ugc-import" type="text" placeholder="粘贴 MI1-... 挑战码" style="flex:1;width:auto;text-align:left;padding:0 10px;font-size:13px">
      ${btn('ugc-load', '载入挑战', 'sm')}
    </div>`;

  if (ugcActive) {
    const isL = ugcActive.dir === 'lower';
    html += `<div class="card-box">
      <h4>🎯 正在挑战：${esc(ugcActive.title)}</h4>
      <p>${esc(ugcActive.task)}（限时 ${ugcActive.limitMs} ms · 预算 ${ugcActive.limitCost} 点 · ${isL ? '误差越低越好' : '指标越高越好'}）</p>
      ${opts(
        ugcActive.opts.map(
          o => `<strong>${esc(o.name)}</strong><span class="num">${isL ? '误差 ' + o.metric : o.metric + ' 分'} · ${o.ms} ms · ${o.cost} 点</span>`
        ),
        'ugc-pick',
        ugcPick,
        true
      )}
      ${btn('ugc-solve', '提交同伴复核', 'cta', '', ugcPick === -1)}
      ${
        ugcRes
          ? `<div class="feedback ${ugcRes.ok ? 'good' : ''}"><h3>${ugcRes.ok ? '🎉 同伴复核通过！' : '再查硬约束'}</h3>${esc(ugcRes.feedback)}${
              ugcRes.ok && ugcActive.flawNote ? `<p style="margin-top:6px"><strong>原作者踩坑复盘：</strong>${esc(ugcActive.flawNote)}</p>` : ''
            }</div>`
          : ''
      }
    </div>`;
  }

  html += `<h3>② 制作你的「错题变关卡」挑战卡</h3>
    <div class="card-box">
      <div class="field-grid">
        <label class="field">卡片标题<input id="u-title" value="新盲点 · 别漏看预算" maxlength="40"></label>
        <label class="field">评分方向<select id="u-dir"><option value="higher">指标越高越好（如正确率）</option><option value="lower">指标越低越好（如 CRPS 误差）</option></select></label>
        <label class="field">任务说明<input id="u-task" value="实时字幕转写，超时或超预算整批淘汰" maxlength="80"></label>
        <label class="field">原作者踩坑说明（解题后揭晓）<input id="u-flaw" value="之前只看了最高分，忽略了预算上限" maxlength="120"></label>
        <label class="field">限时 (ms)<input id="u-ms" type="number" value="500" min="50" max="5000"></label>
        <label class="field">预算 (点)<input id="u-cost" type="number" value="4" min="1" max="100"></label>
      </div>
      <p class="fine">设置 3 个方案（名称 / 指标 / 耗时ms / 成本点），须含至少 1 个超限陷阱与唯一最优解：</p>
      <div class="opt-row"><input id="u-n0" value="重型机"><input id="u-m0" type="number" value="10"><input id="u-t0" type="number" value="480"><input id="u-c0" type="number" value="6"></div>
      <div class="opt-row"><input id="u-n1" value="稳健机"><input id="u-m1" type="number" value="9"><input id="u-t1" type="number" value="420"><input id="u-c1" type="number" value="4"></div>
      <div class="opt-row"><input id="u-n2" value="极速机"><input id="u-m2" type="number" value="7"><input id="u-t2" type="number" value="190"><input id="u-c2" type="number" value="2"></div>
      ${ugcErr ? `<div class="feedback">${esc(ugcErr)}</div>` : ''}
      ${btn('ugc-create', '校验并生成离线挑战码', 'cta')}
      ${
        ugcCodeOut
          ? `<div class="share-box">【矿工岛 · 共创挑战码】\n${esc(ugcCodeOut)}\n（不含答案！复制到「实战工坊 → 共创挑战」即可离线挑战并由 verify.py 核验）</div>
             <div class="row">${btn('ugc-copy', '复制挑战码', 'sm')}${btn('ugc-play-own', '立即试玩这张卡', 'sm')}</div>`
          : ''
      }
    </div>`;

  $('#bench').innerHTML = html;
}

/* ==================== ECOSYSTEM ATLAS (Docs 01, 03, 06) ==================== */
let atlasTab = 'system';
let conceptFilter = 'ALL';

function openAtlas(tab = atlasTab) {
  atlasTab = tab;
  const tabs = [
    ['system', '系统四线图'],
    ['concepts', '24 张概念卡'],
    ['subnets', '真实子网对照'],
    ['rewards', '七层奖励与合规']
  ];
  popup(
    'Bittensor 生态图鉴 · 系统模型与概念地图',
    `<div class="segments">${tabs
      .map(([id, label]) => `<button data-act="atlas-tab" data-v="${id}" aria-pressed="${atlasTab === id}">${label}</button>`)
      .join('')}</div><div id="atlas-body"></div>`
  );
  paintAtlas();
}

function paintAtlas() {
  const el = $('#atlas-body');
  if (!el) return;
  if (atlasTab === 'system') {
    el.innerHTML = `<p>从一份字幕订单看懂 Bittensor 的链、子网、代币、客户与社区如何系统运转（源自《01 Bittensor 全景》）。</p>
      ${IsleData.systemLines
        .map(l => `<div class="card-box"><h4>${l.name}</h4><p><strong>${l.flow}</strong></p><p class="fine">${l.note}</p></div>`)
        .join('')}
      <h3>两种容易混淆的「共识」</h3>
      <p><strong>Subtensor 底层链共识</strong>（PoA 下的 Aura + GRANDPA）决定「哪本账有效」；<strong>子网内机制</strong>（如默认 Yuma 或 Null 模式）决定「谁的工作值得多少权重」。AI 计算多在链外执行，链上保存注册、权益与结算状态。</p>`;
  } else if (atlasTab === 'concepts') {
    const tiers = [
      ['ALL', '全部 (24)'],
      ['A', '必修 A (入门)'],
      ['B', '必修 B (权重)'],
      ['C', '必修 C (链态)'],
      ['D', '专业 D (进阶)'],
      ['E', '研究 E (深水)']
    ];
    const list = conceptFilter === 'ALL' ? IsleData.concepts : IsleData.concepts.filter(c => c.tier === conceptFilter);
    el.innerHTML = `<p>按优先级分层引入概念，避免一上来背 20 个英文词。点击每张卡片的「防误解自测」校验理解。</p>
      <div class="chips">${tiers
        .map(([k, label]) => `<button class="chip" data-act="concept-tier" data-v="${k}" aria-pressed="${conceptFilter === k}">${label}</button>`)
        .join('')}</div>
      <div class="concept-grid">${list
        .map(
          c => `<div class="concept-card"><div class="concept-head"><strong>${c.term}</strong><span class="tier-badge tier-${c.tier}">${c.tier}</span></div>
          <p>${c.plain}</p><details><summary>防误解自测</summary><p>${c.check}</p></details></div>`
        )
        .join('')}</div>`;
  } else if (atlasTab === 'subnets') {
    el.innerHTML = `<p>用三个真实子网打破「Bittensor 只有一种题型 / 越准越好」的单一想象：</p>
      ${IsleData.realSubnets
        .map(
          s => `<div class="card-box"><h4>${s.name} <span class="badge">${s.tag}</span></h4>
          <p><strong>交付内容：</strong>${s.delivery}</p>
          <p><strong>教学重点：</strong>${s.evalFocus}</p>
          <p><strong>常见陷阱：</strong>${s.trap}</p>
          <p class="fine">一手资料：${s.links.map(([t, u]) => ext(u, t)).join(' · ')}</p></div>`
        )
        .join('')}`;
  } else {
    el.innerHTML = `<p>学会一件事当场有回馈，留下作品长期有价值，帮人解决真实问题才有可验收的报酬（源自《06 学习奖励与真实回报》）。</p>
      ${IsleData.rewards
        .map(r => `<div class="card-box"><h4>${r.level}</h4><p><strong>触发证据：</strong>${r.trigger}</p><p>${r.value}</p></div>`)
        .join('')}
      <h3>合规与深圳场边界</h3>
      <p>本演示严守离线无资金教学模拟：<strong>不连钱包、不发币、不承诺收益、不按拉人头计酬</strong>（参照${ext(
        'https://www.csrc.gov.cn/csrc/c100028/c7614318/content.shtml',
        '银发〔2026〕42号'
      )}）。学习积分不可兑换代币；真实网络分配由链上规则与适用地区法规决定，可能为零或亏损。</p>`;
  }
}

/* ==================== GROWTH MAP & RECEIPT ==================== */
function openMap() {
  const todo = profile.done.findIndex(d => !d);
  const weak = profile.errors.indexOf(Math.max(...profile.errors));
  const target = todo >= 0 ? todo : profile.errors[weak] ? weak : STAGE_COUNT - 1;
  const t = IsleData.tracks[profile.path] || IsleData.tracks[0];
  const shareSummary = `【矿工岛 · 学习成长卡片】已完成 ${count()}/${STAGE_COUNT} 项核心能力（首次独立通过 ${
    profile.first.filter(x => x === true).length
  } 项）｜改造赛 ${Object.keys(profile.routes || {}).length} 条航线｜共创挑战 ${profile.ugcCreated.length} 张\n不剧透答案：十题全对也可能零分，3 分钟来试试看！`;

  popup(
    '成长地图 · 六维能力档案与专长出口',
    `<div class="row"><strong>${star} ${count()} / ${STAGE_COUNT} 颗能力星</strong><div>${btn('copy-map', '复制成长卡片', 'sm')} ${btn(
      'receipt',
      '导出 JSON 记录',
      'sm'
    )}</div></div>
    <p>首次过关解锁岛屿纪念物；「首次独立通过」与「练习通过」严格分开记录，重复刷题不注水。</p>
    ${Isle.levels
      .map((n, i) =>
        btn(
          'jump',
          `<span><strong>${i + 1} · ${n}</strong><small>${
            ['500/800/300ms 限时交付', '留出样本识破背题与等价保护', 'Yuma 35%/55% 共识边界', '四本账拆解与亏损压力测试', 'SN21 保护期与零分快照排查', '高分/低误差双方向迁移'][
              i
            ]
          }</small></span><span class="badge">${profile.done[i] ? (profile.first[i] ? '首次独立通过' : '练习通过') : '待挑战'}</span>`,
          'option',
          i
        )
      )
      .join('')}
    <h3>下一步建议</h3>
    <p>${
      todo >= 0
        ? '建议先完成「' + Isle.levels[todo] + '」。'
        : profile.errors[weak]
        ? '「' + Isle.levels[weak] + '」曾出现 ' + profile.errors[weak] + ' 次失误，建议复盘边界。'
        : '六大核心已齐！换一道新题或制作一张共创挑战卡检验迁移。'
    }${
      profile.due
        ? Date.now() >= profile.due
          ? ' 新的间隔复习已到期。'
          : ' 下次间隔复习建议在 ' + new Date(profile.due).toLocaleDateString('zh-CN') + ' 无提示换题验证。'
        : ''
    }</p>
    <div class="row">${btn('jump', '去练「' + Isle.levels[target] + '」', 'sm', target)}${btn('another', '换陌生题复习', 'sm')}${btn(
      'ws-open',
      '改造赛 · ' + Object.keys(profile.routes || {}).length + ' 条航线',
      'sm',
      'sail'
    )}${btn('ws-open', '共创挑战 · ' + profile.ugcCreated.length + ' 张', 'sm', 'ugc')}</div>
    <h3>六条专长发展路径（按作品验收，不限编程背景）</h3>
    <div class="chips">${IsleData.tracks
      .map((tr, i) => `<button class="chip" data-act="path" data-v="${i}" aria-pressed="${profile.path === i}">${tr.name}</button>`)
      .join('')}</div>
    <div class="card-box">
      <h4>${t.title}</h4>
      <p>${t.desc}</p>
      <p class="fine"><strong>毕业作品要求：</strong>${t.deliverable}</p>
      ${btn('track-go', '立即开展此专长实战', 'cta', profile.path)}
    </div>
    <div class="share-box">${esc(shareSummary)}</div>
    <p class="fine">代码工坊：${profile.lab ? '已通过本地测试' : '待完成'} · 共创复核：制作 ${profile.ugcCreated.length} 张 / 解决 ${
      profile.ugcSolved.length
    } 张。${guest ? '当前为访客模式，刷新重置。' : '记录仅保存在本机浏览器，不上传隐私。'}</p>`
  );
}

/* ==================== HELP, MATH & SOURCES ==================== */
function sources() {
  popup(
    '协议依据、数据与模拟边界',
    `<h3>哪些规则来自 Bittensor 官方？</h3>
    <p>${ext(official + 'guides/mining', '矿工指南')} · ${ext(official + 'guides/validating', '验证者指南')} · ${ext(
      official + 'concepts/emission-weights',
      '发行权重'
    )} · ${ext(official + 'hyperparameters/epoch-consensus', '结算模式')}。不同子网各自规定任务、交付与评分，能力星与虚拟点数没有货币价值。</p>
    <h3>第 1、2、4、6 关 · 教学合约与四本账</h3>
    <p>时限、预算、机型与客户账单为教学设定。第 4 关默认 18%/41%/41% 仅为新子网历史默认示例，各子网在约束内可调整。翻倍题借用${ext(
      'https://guides.learnbittensor.org/local-build/mine-validate',
      '旧 Localnet 教程'
    )}概念，但 Bittensor 11 通信栈已变更（见${ext(official + 'migration', '迁移说明')}）。误差反向题参考 ${ext(
      'https://github.com/synthdataco/synth-subnet/blob/main/README.md',
      'Synth CRPS 说明'
    )}。</p>
    <h3>第 3 关 · 矿工侧简化 Yuma</h3>
    <p>依据${ext(yumaUrl, 'Yuma 共识公式')}与${ext(official + 'internals/consensus', '共识机制')}，假设三名验证者均有效、κ = 0.5，采用浮点计算，省略活跃掩码、定点数舍入、债券(bonds)、验证者分红与跨周期状态。另存在 Null 结算模式。</p>
    <h3>第 5 关 · 历史条件与虚构快照</h3>
    <p>${ext(proofLink, '第三方 SN21 历史记录')}报告 2026-09-07 区块 9,016,260 为 256/256 满员、保护期 10,800 块；三名候选人与 NetUID 88 快照均为教学虚构。真实规则另含所有者特例与平分处理（见${ext(
      official + 'hyperparameters/immunity-period',
      '保护期说明'
    )}）。</p>
    <h3>深圳场合规声明</h3>
    <p>离线无资金模拟，不组织真实挖矿、不接入钱包或交易、不按拉人头计酬，遵循${ext(
      'https://www.csrc.gov.cn/csrc/c100028/c7614318/content.shtml',
      '银发〔2026〕42号'
    )}精神。学习效果与商业转化均属待验证假设。</p>`
  );
}

function math() {
  const m = Isle.deliver(model, limit),
    d = Isle.probe(sample),
    y = Isle.vote(stake),
    L = Isle.ledgers({
      rivals: ledgerState.rivalsUp ? [10, 10] : [8, 7],
      minerPct: ledgerState.bucketPct,
      reworkCost: ledgerState.reworkUp ? 190 : 120
    });
  const docs = [
    `<p>整批超过 ${limit} ms 得 0 分，否则每答对一题得 1 分（假设验证者口径一致）。</p>
    ${chart(['矿工', '答对', '耗时', '有效分', '份额'], m.cards.map((c, i) => [names[i], c.hit, c.ms + ' ms', m.scores[i], pct(m.shares[i])]))}
    <p>小橘份额 = ${m.scores[0]} ÷ ${m.total} = ${pct(m.shares[0])}。</p>`,

    `<p>预期输出为输入乘 2。任一题出错整批得 0 分；全对时速度分 = (500 − 耗时) ÷ 100，再归一化。</p>
    ${chart(['矿工', '实现', '耗时', '有效分', '份额'], names.map((n, i) => [n, ['2*x', '背表{2,4,6}', 'x+x'][i], [400, 100, 300][i] + ' ms', d.scores[i], pct(d.shares[i])]))}`,

    `<h3>1 · 原始权重矩阵</h3>${chart(['验证者 · 权益', ...colTitles], y.w.map((row, i) => [['A', 'B', 'C'][i] + ' · ' + pct(y.s[i]), ...row.map(pct)]))}
    <h3>2 · 按列计算 κ = 0.5 支持上限</h3>
    <p>每列从高到低累计有效权益，首次达到 ≥ 50% 时的权重即为该列上限。${
      stake === 35 ? '薄荷的 100% 仅有 C 的 35%，加上 B 的 30% 共 65% 支持 ≥ 20%，故上限为 20%。' : 'C 单独持有 55% 有效权益，直接撑起薄荷的 100% 上限。'
    }</p>
    ${chart(['裁剪后', ...colTitles], [...y.clipped.map((r, i) => [['A', 'B', 'C'][i], ...r.map(pct)]), ['列上限', ...y.caps.map(pct)]], true)}
    <h3>3 · 权益加权并统一归一化（总分 ${(Isle.sum(y.rank) * 100).toFixed(1)}）</h3>
    ${chart(['矿工', '原始分', '裁剪后', '最终份额'], names.map((n, i) => [n, +(y.raw[i] * 100).toFixed(2), +(y.rank[i] * 100).toFixed(2), pct(y.shares[i])]))}`,

    `<p>四本账逐项拆算（所有数字均为教学示例）：</p>
    <ul>
      <li><strong>矿工桶份额</strong>：${L.scores[0]} ÷ (${L.scores.join(' + ')}) = ${pct(L.minerShare)}</li>
      <li><strong>协议 Alpha 分配</strong>：${L.poolAlpha} α × ${L.minerPct}% 桶 × ${pct(L.minerShare)} = <strong>${L.earnedAlpha.toFixed(2)} α</strong>（不等于 TAO）</li>
      <li><strong>客户商业收支</strong>：服务收款 ${L.serviceRev} − 算力 ${L.computeCost} − 返工 ${L.reworkCost} − 支持 ${L.supportCost} = <strong>${
      L.serviceMargin
    }</strong>；客户另付 100 元归平台，矿工现金分成为「未知」。</li>
    </ul>`,

    `<p>保护期边界：<code>age &lt; immunity</code> 处于保护，<code>age &gt;= immunity</code> 已结束保护可被满员替换。</p>
    ${chart(['节点', '经过区块', '仍在保护', '淘汰分'], candidates.map(c => [names[c.id], c.age, c.age < opsImmunity ? '是' : '否', c.score]))}
    <p>快照排查要点：链上份额为 0 可能源于无请求(UID 7)、字段错(UID 12)或结算周期滞后(UID 41)，不能混为一谈。</p>`,

    `<p>本题编号 ${seed}（${cfg.dir === 'lower' ? '误差越低越好' : '答对越多越好'}）。硬约束：耗时 ≤ ${cfg.ms} ms 且成本 ≤ ${cfg.cost} 点。</p>
    ${chart(
      ['矿工', cfg.dir === 'lower' ? '误差' : '答对', '耗时', '成本', '资格'],
      cfg.opts.map((o, i) => [names[i], o.metric, o.ms + ' ms', o.cost + ' 点', cfg.feasible[i] ? '合格' : '超限'])
    )}`
  ];
  popup('本关怎么算', docs[stage] + btn('sources', '查看协议依据与合规边界', 'sm'));
}

function help() {
  popup(
    '三分钟认识矿工岛',
    `<p>矿工岛把 Bittensor 子网画成一片群岛。先通过「起点访谈」按你的背景推荐路线，再在同一组矿工上切换<strong>矿工、验证者、共识观察员、经济分析师、运维</strong>五种视角，最后把踩过的坑做成同伴也能复现的挑战卡。</p>
    <h3>五大入口怎么用</h3>
    <ul>
      <li><strong>训练场</strong>：六关主线，每关改变一个条件，看见分数、权重与账本如何反转。</li>
      <li><strong>起点访谈</strong>：三问一题定制专属培养单，零基础、程序员、研究员、Web3、产品、社区各有入口。</li>
      <li><strong>实战工坊</strong>：改造赛（多目标帕累托优化）、合作沙盘《失约的字幕》、代码工坊、共创挑战。</li>
      <li><strong>生态图鉴</strong>：系统四线图、24 张分层概念卡、Chutes/Synth/Affine 真实子网与七层奖励。</li>
      <li><strong>成长地图</strong>：六维能力档案（独立首过与练习分开）、六条专长出口与可复算 JSON 导出。</li>
    </ul>
    <div class="row">${btn('interview', '30 秒定制我的起点', 'cta')}${btn('close', '直接体验第 1 关', 'secondary')}</div>`
  );
}

function download(filename, source, type) {
  const obj = URL.createObjectURL(new Blob([source], { type })),
    el = document.createElement('a');
  el.href = obj;
  el.download = filename;
  (dialog.open ? dialog : document.body).append(el);
  el.click();
  el.remove();
  setTimeout(() => URL.revokeObjectURL(obj), 5000);
}

function copyText(text, label = '已复制到剪贴板') {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(
      () => toast(label),
      () => toast('请手动全选复制上方卡片文本')
    );
  } else {
    toast('请手动全选复制上方卡片文本');
  }
}

function receipt() {
  download(
    'miner-isle.json',
    JSON.stringify(
      {
        game: 'Miner Isle 2',
        status: 'Local practice only. Unverified self-report.',
        exported: new Date().toISOString(),
        archetype: profile.plan?.archetypeId || 'direct',
        track: (IsleData.tracks[profile.path] || IsleData.tracks[0]).name,
        progress: Isle.levels.map((name, i) => ({
          name,
          passed: profile.done[i],
          independentFirstPass: profile.first[i],
          mistakes: profile.errors[i]
        })),
        lastTransferSeed: profile.lastSeed || null,
        reviewAfter: profile.due ? new Date(profile.due).toISOString() : null,
        codeCheck: profile.lab,
        routes: profile.routes || {},
        ugcChallenges: profile.ugcCreated || [],
        ugcSolvedCount: (profile.ugcSolved || []).length,
        currentExperiment: { level: stage + 1, limit, model, sample, stake, seed, passed }
      },
      null,
      2
    ),
    'application/json'
  );
}

function another() {
  const now = Isle.contract(profile.seed);
  do {
    profile.seed = (profile.seed + 7919) % 100000;
  } while (Isle.contract(profile.seed).winner === now.winner && Isle.contract(profile.seed).dir === now.dir);
  save();
  start(STAGE_COUNT - 1);
}

function focusPlay() {
  if (innerWidth <= 760) $('#mission').scrollIntoView({ block: 'nearest', behavior: reduced.matches ? 'instant' : 'smooth' });
}

document.addEventListener('submit', e => {
  if (e.target.id === 'probe') {
    e.preventDefault();
    updateProbe(Number($('#sample').value));
    focusPlay();
  }
});

document.addEventListener('keydown', e => {
  if (e.target.id === 'expr' && e.key === 'Enter') checkCode();
});

document.addEventListener('click', e => {
  const b = e.target.closest('button[data-act]');
  if (!b || b.disabled) return;
  const act = b.dataset.act;
  const rawV = b.dataset.v;
  const v = Number(rawV);

  switch (act) {
    case 'pick':
    case 'reason': {
      if (act === 'pick') pick = v;
      else reason = v;
      b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(b === x)));
      const submit = $('[data-act="run"]');
      if (submit) submit.disabled = pick < 0 || (stage === STAGE_COUNT - 1 && reason < 0);
      beep([420]);
      break;
    }
    case 'run':
      run();
      focusPlay();
      break;
    case 'jump':
      start(v);
      break;
    case 'another':
      another();
      break;
    case 'home':
      closePopup();
      window.scrollTo(0, 0);
      break;
    case 'replay':
      start(stage, seed);
      break;
    case 'relax':
      limit = 800;
      passed = false;
      pick = -1;
      outcome = '';
      hint = false;
      draw();
      break;
    case 'tighten':
      limit = 300;
      passed = false;
      pick = -1;
      outcome = '';
      hint = false;
      draw();
      break;
    case 'hide-guide':
      profile.guideHidden = true;
      save();
      renderGuidebar();
      break;

    /* Interview actions */
    case 'interview':
      openInterview();
      break;
    case 'iv-preset': {
      const p = IsleData.personaPresets.find(x => x.id === rawV);
      if (p) {
        iv = { ...iv, goal: p.goal, backgrounds: [...p.backgrounds], minutes: p.minutes, analogy: p.analogy };
        openInterview();
      }
      break;
    }
    case 'iv-goal':
      iv.goal = rawV;
      openInterview();
      break;
    case 'iv-bg':
      if (iv.backgrounds.includes(rawV)) iv.backgrounds = iv.backgrounds.filter(x => x !== rawV);
      else iv.backgrounds.push(rawV);
      openInterview();
      break;
    case 'iv-min':
      iv.minutes = v;
      openInterview();
      break;
    case 'iv-analogy':
      iv.analogy = rawV;
      openInterview();
      break;
    case 'iv-c500':
      iv.calib500 = rawV;
      openInterview();
      break;
    case 'iv-c800':
      iv.calib800 = rawV;
      openInterview();
      break;
    case 'iv-apply': {
      const plan = Isle.recommendPlan(iv);
      profile.plan = plan;
      profile.analogy = plan.analogy;
      profile.path = plan.recommendedTrack;
      profile.guideHidden = false;
      save();
      if (plan.startTab === 'workshop') {
        start(plan.startStage);
        openWorkshop('coop');
      } else {
        start(plan.startStage);
      }
      toast(`已生成「${plan.archetypeName}」专属培养单`);
      break;
    }
    case 'iv-challenge':
      profile.plan = Isle.recommendPlan(iv);
      save();
      start(STAGE_COUNT - 1);
      toast('直通陌生子网迁移挑战！');
      break;

    /* Stage 4 ledger stress toggles */
    case 'ledger-rivals':
      ledgerState.rivalsUp = !ledgerState.rivalsUp;
      draw();
      break;
    case 'ledger-bucket':
      ledgerState.bucketPct = ledgerState.bucketPct === 41 ? 35 : 41;
      draw();
      break;
    case 'ledger-rework':
      ledgerState.reworkUp = !ledgerState.reworkUp;
      draw();
      break;

    /* Stage 5 mode & boundary toggles */
    case 'ops-mode':
      opsMode = v === 1 ? 'snapshot' : 'immunity';
      passed = false;
      pick = -1;
      outcome = '';
      hint = false;
      draw();
      break;
    case 'ops-boundary':
      opsImmunity = opsImmunity === 10800 ? 10801 : 10800;
      passed = false;
      pick = -1;
      outcome = '';
      draw();
      break;

    /* Workshop */
    case 'workshop':
    case 'sail':
      openWorkshop('sail');
      break;
    case 'lab':
      openWorkshop('lab');
      break;
    case 'ws-open':
    case 'ws-tab':
      openWorkshop(rawV);
      break;
    case 'hull':
      hull = v;
      routeMsg = '';
      paintWorkshop();
      break;
    case 'part':
      if (parts.includes(v)) parts = parts.filter(n => n !== v);
      else if (parts.length < 2) parts.push(v);
      else {
        routeMsg = '两张卡已装满，先点一张已选卡卸下。';
        paintWorkshop();
        break;
      }
      routeMsg = '';
      paintWorkshop();
      break;
    case 'launch':
      launch();
      break;
    case 'new-route': {
      let next = routeNum,
        goal;
      do {
        next = (next + 7919) % 100000;
        goal = Isle.voyage(next);
      } while (goal.hit === route.hit && goal.cost === route.cost && goal.ms === route.ms);
      setRoute(next);
      break;
    }
    case 'load-route': {
      const input = $('#route-id');
      if (input.reportValidity()) setRoute(Number(input.value));
      break;
    }
    case 'copy-sail':
      copyText(buildSailShareText(), '已复制不泄底改造赛战报');
      break;

    /* Co-op actions */
    case 'coop-round':
      coop.round = v;
      paintWorkshop();
      break;
    case 'coop-r1-env': {
      const [ms, cost] = rawV.split(',').map(Number);
      coop.r1Ms = ms;
      coop.r1Cost = cost;
      coop.r1Pick = -1;
      coop.r1Checked = false;
      paintWorkshop();
      break;
    }
    case 'coop-r1-pick':
      coop.r1Pick = v;
      coop.r1Checked = false;
      paintWorkshop();
      break;
    case 'coop-r1-check':
      coop.r1Checked = true;
      beep();
      paintWorkshop();
      break;
    case 'coop-r2-probe':
      if (coop.r2Probes.includes(v)) coop.r2Probes = coop.r2Probes.filter(x => x !== v);
      else if (coop.r2Probes.length < 2) coop.r2Probes.push(v);
      coop.r2Checked = false;
      paintWorkshop();
      break;
    case 'coop-r2-check':
      coop.r2Checked = true;
      beep();
      paintWorkshop();
      break;
    case 'coop-r3-stake':
      coop.r3Stake = v;
      paintWorkshop();
      break;
    case 'coop-r3-pick':
      coop.r3MissingPick = v;
      coop.r3Checked = false;
      paintWorkshop();
      break;
    case 'coop-r3-check':
      coop.r3Checked = true;
      beep();
      paintWorkshop();
      break;
    case 'coop-r4-pay':
      coop.r4PayPick = v;
      coop.r4Checked = false;
      paintWorkshop();
      break;
    case 'coop-r4-jit':
      coop.r4JitterPick = v;
      coop.r4Checked = false;
      paintWorkshop();
      break;
    case 'coop-r4-check':
      coop.r4Checked = true;
      beep();
      paintWorkshop();
      break;

    /* UGC actions */
    case 'ugc-preset':
      ugcActive = Isle.validateChallenge(IsleData.sampleChallenges[v]);
      ugcPick = -1;
      ugcRes = null;
      paintWorkshop();
      break;
    case 'ugc-load':
      try {
        ugcActive = Isle.decodeChallenge($('#ugc-import').value);
        ugcPick = -1;
        ugcRes = null;
        ugcErr = '';
        toast('已载入离线挑战卡');
      } catch (err) {
        toast(err.message);
      }
      paintWorkshop();
      break;
    case 'ugc-pick':
      ugcPick = v;
      ugcRes = null;
      paintWorkshop();
      break;
    case 'ugc-solve':
      if (ugcActive && ugcPick >= 0) {
        ugcRes = Isle.evaluateChallenge(ugcActive, ugcPick);
        if (ugcRes.ok) {
          const code = Isle.encodeChallenge(ugcActive);
          profile.ugcSolved ||= [];
          if (!profile.ugcSolved.includes(code)) {
            profile.ugcSolved.push(code);
            save();
          }
          beep();
        } else {
          beep([294, 196]);
        }
        paintWorkshop();
      }
      break;
    case 'ugc-create':
      try {
        const card = {
          title: $('#u-title').value,
          task: $('#u-task').value,
          dir: $('#u-dir').value,
          limitMs: Number($('#u-ms').value),
          limitCost: Number($('#u-cost').value),
          flawNote: $('#u-flaw').value,
          opts: [0, 1, 2].map(i => ({
            name: $(`#u-n${i}`).value,
            metric: Number($(`#u-m${i}`).value),
            ms: Number($(`#u-t${i}`).value),
            cost: Number($(`#u-c${i}`).value)
          }))
        };
        const code = Isle.encodeChallenge(card);
        ugcCodeOut = code;
        ugcErr = '';
        profile.ugcCreated ||= [];
        if (!profile.ugcCreated.includes(code)) {
          profile.ugcCreated.push(code);
          save();
        }
        beep();
        toast('挑战卡校验通过，已生成离线挑战码！');
      } catch (err) {
        ugcErr = err.message;
        beep([294, 196]);
      }
      paintWorkshop();
      break;
    case 'ugc-copy':
      copyText(ugcCodeOut, '已复制离线挑战码');
      break;
    case 'ugc-play-own':
      if (ugcCodeOut) {
        ugcActive = Isle.decodeChallenge(ugcCodeOut);
        ugcPick = -1;
        ugcRes = null;
        paintWorkshop();
      }
      break;

    /* Atlas */
    case 'atlas':
      openAtlas('system');
      break;
    case 'atlas-rewards':
      openAtlas('rewards');
      break;
    case 'atlas-tab':
      atlasTab = rawV;
      openAtlas(atlasTab);
      break;
    case 'concept-tier':
      conceptFilter = rawV;
      paintAtlas();
      break;

    /* Map & tracks */
    case 'map':
      openMap();
      break;
    case 'path':
      profile.path = v;
      save();
      openMap();
      break;
    case 'track-go': {
      const tr = IsleData.tracks[v] || IsleData.tracks[0];
      if (tr.action === 'lab') openWorkshop('lab');
      else if (tr.action === 'coop') openWorkshop('coop');
      else if (tr.action === 'ugc') openWorkshop('ugc');
      else if (tr.action === 'atlas') openAtlas('subnets');
      else start(tr.target);
      break;
    }
    case 'copy-map':
      copyText(
        `【矿工岛 · 成长卡片】已完成 ${count()}/${STAGE_COUNT} 项核心能力（独立首过 ${profile.first.filter(x => x === true).length} 项）｜改造赛 ${
          Object.keys(profile.routes || {}).length
        } 条航线｜共创挑战 ${profile.ugcCreated.length} 张`,
        '已复制成长分享卡'
      );
      break;

    /* Lab & common */
    case 'check':
      checkCode();
      break;
    case 'download':
      if (checkCode()) download('miner.py', program(), 'text/x-python');
      break;
    case 'receipt':
      receipt();
      break;
    case 'close':
      closePopup();
      break;
    case 'help':
      help();
      break;
    case 'math':
      if (!passed && stage === 2) useHelp();
      math();
      break;
    case 'sources':
      sources();
      break;
    case 'sound':
      muted = !muted;
      beep([523, 659]);
      $('#sound').innerHTML = ico(muted ? 'mute' : 'sound');
      $('#sound').setAttribute('aria-label', muted ? '开启音效' : '关闭音效');
      break;
    case 'hint':
      useHelp();
      hint = !hint;
      panel();
      if (hint) $('.coach')?.scrollIntoView({ block: 'nearest' });
      break;
    case 'next':
      if (stage === STAGE_COUNT - 1) openMap();
      else start(stage + 1);
      break;
    case 'random': {
      let n = 7 + Math.floor(Math.random() * 91);
      if (n === Number($('#sample').value)) n++;
      $('#sample').value = n;
      break;
    }
    case 'stress':
      stake = v;
      outcome = consensusText();
      since = performance.now();
      beep([392, 523]);
      draw();
      break;
  }
});

if (guest) $('footer span').innerHTML = ico('shield') + '访客试玩 · 刷新即重置 · 无真实资金或代币承诺';

start(0);

// Support offline deep links: ?route=78109 or ?challenge=MI1-...
if (params.has('route')) {
  const n = Number(params.get('route'));
  if (Number.isInteger(n) && n >= 0 && n <= 99999) {
    setRoute(n);
    openWorkshop('sail');
  }
} else if (params.has('challenge')) {
  try {
    ugcActive = Isle.decodeChallenge(params.get('challenge'));
    openWorkshop('ugc');
  } catch {}
}
