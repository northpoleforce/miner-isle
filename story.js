/* Miner Isle — Integrated Bilingual Scenario Opening ("The Last Light / 最后一盏灯") */
(function () {
  'use strict';

  var ROLES = ['creator', 'miner', 'validator'];
  var ROLE_STYLE = [
    { color: '#ff9237', soft: '#fff3e2', border: '#e07b28', bot: 0 },
    { color: '#22c6ad', soft: '#e5f8f2', border: '#149a86', bot: 1 },
    { color: '#aa83f8', soft: '#f3edff', border: '#7b58c9', bot: 2 }
  ];
  var SCORES = [[95, 65], [75, 95]];
  var PROTOCOL_NAMES = ['Subnet Creator', 'Miner', 'Validator'];
  var OFFICIAL_DOCS = 'https://www.bittensor.com/docs';
  var NAVY = '#193954';
  var SKIN = '#fffef7';
  var GOLD = '#ffba3e';

  var COPY = {
    zh: {
      brandSub: 'Miner Isle',
      actPill: '🎬 故事导入 · 最后一盏灯',
      backHome: '返回矿工岛',
      kickers: ['20:00 · 城市中心', '20:01 · 紧急警报', '20:05 · 能源控制中心', '公开挑战 · 恢复供电'],
      title: ['最后一盏灯', '全城停电了！', '向全城发出求助', '你想成为谁？'],
      line: [
        '晚上八点，车流穿过海湾街口，办公楼里还亮着灯。',
        '红绿灯熄灭，办公系统中断。能源控制中心拉响警报。',
        '工程师试遍了手头的方案，靠一支队伍还不够。',
        '三个人，三种身份，一个共同的使命。'
      ],
      bubble: ['再改最后一版！', '我还没保存！', '谁有好办法？'],
      next: ['接下来呢？', '查看警报', '选择角色'],
      skipStory: '直接选角',
      backAria: '上一页',
      roles: ['提案者', '贡献者', '验证者'],
      identity: ['城市创新项目负责人', '独立 AI 工程师', '系统评测专家'],
      isleMap: ['矿工岛 · 定义子网规则', '矿工岛 · 小橘/薄荷矿工', '矿工岛 · 验证灯塔'],
      quote: [
        '我不一定有答案，但我知道怎么把对的人召集起来。',
        '有意思的难题，还有激励机会。让我试试！',
        '看着不错？先跑一遍测试再说。'
      ],
      challengeTitle: '恢复城市供电',
      draft: '草稿',
      defaultGoal: '预设目标',
      goalPrefix: '目标',
      question: [
        '想让哪类方案得高分？',
        '你要提交哪个方案？',
        '哪份贡献应该获得更高权重？'
      ],
      goals: ['恢复速度', '系统稳定性'],
      objectives: ['尽快恢复供电', '优先保证供电稳定'],
      objectiveHint: '得分越高越好',
      plans: ['速度优化方案', '稳定性优化方案'],
      mineTag: '我的提交',
      resetWarn: '更换目标将清除之前的提交和评分。',
      submit: ['发布挑战', '提交解决方案', '验证贡献'],
      result: [
        '挑战已发布，网络正在响应。',
        '方案已进入竞争，等待网络评价。',
        '你的评分将参与网络评估。'
      ],
      compare: [
        'A 的速度高出 20 分（95 对 75）。',
        'B 的稳定性高出 30 分（95 对 65）。'
      ],
      explain: [
        '子网创建者把需求变成可重复评测的任务，设计评价与激励规则。',
        '矿工用模型、算法或算力等服务参与竞争，有机会按表现获得激励。',
        '验证者按子网规则评测矿工，多方评分经过汇总，影响激励分配。'
      ],
      flowTitle: '共享智能，这就是 Bittensor。',
      flow: ['定义任务', '贡献智能', '评价质量', '分配激励'],
      flowRoles: ['创建者', '矿工', '验证者', '网络'],
      pickPrompt: '点击人物，体验你的角色',
      tryAnother: '再试一个角色',
      viewEnding: '查看结局 · 登上矿工岛',
      replay: '重新体验',
      iamPrefix: '我是',
      youArePrefix: '你的身份：',
      endingTitle: '一个难题，无数智慧。',
      skipTitle: '下一个挑战，来自你。',
      bridgeTitle: '远方的矿工岛灯塔已点亮！',
      bridgeDesc: '60 秒体验完开放智能协作——现在登上像素矿工岛，看看为什么「十题全对却拿零分」，亲手拨动真实 Bittensor 规则。',
      ctaEnterIsle: '登上矿工岛开始探索',
      ctaConcepts: '30 秒概念启蒙',
      pitchLink: '路演演示',
      metaCompliance: '离线教学模拟 · 点灯仅计进度，无真实资金或代币承诺',
      officialDocs: '官方文档',
      goalFirst: '优先。',
      resetDone: '已重置原来的提交和评分。',
      submittedPlan: '已提交方案 ',
      planMatch: '，符合目标。',
      planMismatch: '，另一项更占优。',
      judgeCorrect: '判断正确！',
      judgeMismatch: '另一项更符合目标。',
      doneSuffix: '，已完成',
      soundAria: '音效开关',
      closeAria: '关闭弹窗',
      langBtn: 'EN',
      langAria: 'Switch to English'
    },
    en: {
      brandSub: 'Miner Isle',
      actPill: '🎬 Story Intro · The Last Light',
      backHome: 'Back to Miner Isle',
      kickers: ['20:00 · Downtown Bay', '20:01 · Emergency Alert', '20:05 · Energy Control', 'Open Challenge · Restore Power'],
      title: ['The Last Light', 'Lights out!', 'An open call', 'Choose your role'],
      line: [
        '8 PM. Traffic fills the bayfront streets. The office lights are still on.',
        'Traffic lights go dark. Screens go blank. The energy control center sounds the alarm.',
        'The city is going dark. No single team has the answer.',
        'Three people. Three roles. One mission.'
      ],
      bubble: ['One last edit!', 'I didn’t save!', 'Any ideas?'],
      next: ['What happens next?', 'Check the alert', 'Meet the team'],
      skipStory: 'Skip story',
      backAria: 'Back',
      roles: ['Visionary', 'Problem Solver', 'Intelligence Judge'],
      identity: ['City innovation lead', 'Independent AI engineer', 'Systems evaluator'],
      isleMap: ['Miner Isle · Subnet Rules', 'Miner Isle · Bot Miners', 'Miner Isle · Lighthouse'],
      quote: [
        'I don’t have all the answers. But I know how to bring the right minds together.',
        'An interesting problem. A meaningful reward. I think I can solve this.',
        'A good-looking solution isn’t necessarily a good solution. Let’s test it.'
      ],
      challengeTitle: 'Restore the City',
      draft: 'Draft',
      defaultGoal: 'Default',
      goalPrefix: 'Goal',
      question: [
        'Which goal should earn a higher score?',
        'Which solution will you submit?',
        'Which solution deserves more weight?'
      ],
      goals: ['Speed', 'Stability'],
      objectives: ['Restore power quickly', 'Keep the system reliable'],
      objectiveHint: ' · Higher scores win',
      plans: ['Speed Optimizer', 'Stability Optimizer'],
      mineTag: 'Mine',
      resetWarn: 'Changing goals clears old submissions and scores.',
      submit: ['Publish Challenge', 'Submit Solution', 'Validate Contribution'],
      result: [
        'Your challenge is live. The network is listening.',
        'Your solution is now competing with other contributions.',
        'You’ve helped the network recognize valuable intelligence.'
      ],
      compare: [
        'A leads on speed by 20 points (95 vs 75).',
        'B leads on stability by 30 points (95 vs 65).'
      ],
      explain: [
        'Subnet creators define repeatable tasks and design scoring and incentive rules.',
        'Miners compete with models, algorithms or compute services. Performance can earn incentives.',
        'Validators assess miners against subnet rules. The network combines their scores to help allocate incentives.'
      ],
      flowTitle: 'Shared intelligence. This is Bittensor.',
      flow: ['Challenge', 'Contribution', 'Evaluation', 'Incentive'],
      flowRoles: ['Creator', 'Miner', 'Validator', 'Network'],
      pickPrompt: 'Pick a character to begin',
      tryAnother: 'Try another role',
      viewEnding: 'View ending · Enter Miner Isle',
      replay: 'Replay',
      iamPrefix: 'The ',
      youArePrefix: 'You are a ',
      endingTitle: 'One challenge. Many minds.',
      skipTitle: 'The next challenge could be yours.',
      bridgeTitle: 'The Miner Isle Lighthouse is lit!',
      bridgeDesc: 'You just felt how open intelligence works — now step onto Miner Isle to see why 10/10 accuracy can score 0% and test real rules hands-on.',
      ctaEnterIsle: 'Explore Miner Isle',
      ctaConcepts: '30s Concept Guide',
      pitchLink: 'Pitch Deck',
      metaCompliance: 'Offline simulation · Progress lights only, no real funds or payouts',
      officialDocs: 'Official docs',
      goalFirst: ' comes first. ',
      resetDone: 'Previous submissions and scores cleared.',
      submittedPlan: 'You submitted ',
      planMatch: ', a match. ',
      planMismatch: ', but the other plan leads. ',
      judgeCorrect: 'Correct! ',
      judgeMismatch: 'The other plan fits better. ',
      doneSuffix: ', completed',
      soundAria: 'Sound effects',
      closeAria: 'Close',
      langBtn: '中文',
      langAria: '切换到中文'
    }
  };

  var ICON_PATHS = {
    arrow: 'M5 19 19 5M5 5h14v14',
    right: 'M4 12h16m-7-7 7 7-7 7',
    replay: 'M3 11a9 9 0 1 1 2 7M3 4v7h7',
    bulb: 'M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9ZM10 22h4M12 18v-7l2-2m-2 2-2-2',
    check: 'M4 12l5 5L20 6',
    close: 'M6 6l12 12M18 6 6 18',
    sound: 'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 4q8 8 0 16',
    mute: 'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6'
  };
  function iconSvg(name, size) {
    var s = size || 18;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ICON_PATHS[name] + '"/></svg>';
  }

  function getPortraits() {
    if (typeof Archipelago !== 'undefined' && Archipelago.portrait) {
      return [0, 1, 2].map(Archipelago.portrait);
    }
    return ['#ff9237', '#22c6ad', '#aa83f8'].map(function (c) {
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 38"><rect x="5" y="9" width="26" height="19" rx="5" fill="#193954"/><rect x="7" y="11" width="22" height="15" rx="4" fill="' + c + '"/><rect x="9" y="14" width="18" height="9" rx="3" fill="#193954"/><rect x="12" y="16" width="4" height="5" fill="#88ffff"/><rect x="20" y="16" width="4" height="5" fill="#88ffff"/></svg>';
      return 'data:image/svg+xml,' + encodeURIComponent(svg);
    });
  }

  var audioCtx = null;
  function chime(idx) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      var freqs = [392, 523.25, 659.25, 783.99];
      osc.type = 'triangle';
      osc.frequency.value = freqs[idx % freqs.length];
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.36);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.4);
    } catch (e) {}
  }

  function roleArtBody(idx, panic) {
    if (idx === 0) {
      return '<path stroke-width="7" d="M79 167 68 208l-10 2m48-42 14 42h12"/>' +
        '<path stroke-width="6" d="M75 125q-23 1-38 20l26 13m54-29q27-6 44-32"/>' +
        '<path fill="#ff9237" d="M72 112q21-9 40 0l17 60q-31 6-74-2Z"/>' +
        '<path fill="' + SKIN + '" d="m77 113 17 23 14-25"/>' +
        '<path d="M96 138v11" stroke-width="3"/>' +
        '<circle cx="161" cy="97" r="7" fill="' + SKIN + '"/>' +
        '<g transform="rotate(14 167 64)">' +
          '<path fill="' + GOLD + '" d="M159 81c-1-9-9-10-9-23a17 17 0 0 1 34 0c0 12-10 16-10 23Z"/>' +
          '<path d="M167 79V64m-5-4 5 5 5-5M161 86h11" stroke-width="3"/>' +
          '<path d="m167 29 1-10m18 19 6-7m-45 6-7-8" stroke-width="4" stroke="#ffba3e"/>' +
        '</g>' +
        '<g transform="rotate(-9 89 75)">' +
          '<circle fill="' + NAVY + '" cx="39" cy="33" r="22"/>' +
          '<path d="M29 30q4-9 13-9" stroke="' + SKIN + '" stroke-width="3"/>' +
          '<path fill="' + SKIN + '" d="M35 70Q34 23 87 22q51 0 55 45 7 50-49 54-59 4-58-51Z"/>' +
          '<path fill="' + NAVY + '" d="M42 87C16 51 48 20 84 21q38-1 52 27-16 0-35-15-6 21-53 34Z"/>' +
          '<path fill="' + SKIN + '" d="M48 83q-18-9-15 5 2 10 16 8"/>' +
          '<circle cx="43" cy="99" r="5" fill="' + GOLD + '" stroke-width="3"/>' +
          '<path d="M80 59q4-5 10-5m22-4q6-1 10 3" stroke-width="3.5"/>' +
          '<g fill="' + NAVY + '" stroke="none"><circle cx="89" cy="71" r="5"/><circle cx="119" cy="67" r="5"/><path d="M99 84q11 2 19-5-2 13-10 13-6 0-9-8Z"/></g>' +
          '<path stroke="#ff9f79" stroke-width="7" d="M68 87h8m50-6h4"/>' +
        '</g>';
    }
    if (idx === 1) {
      var face = panic
        ? '<path d="M76 67l10-5m31 0 11 5"/><circle cx="88" cy="81" r="10" fill="white"/><circle cx="122" cy="81" r="10" fill="white"/><circle cx="89" cy="82" r="1.8" fill="' + NAVY + '"/><circle cx="122" cy="82" r="1.8" fill="' + NAVY + '"/><ellipse cx="105" cy="105" rx="7" ry="10" fill="#ff7d5e"/>'
        : '<path d="m81 71 12 4m25-2 11-5" stroke-width="4"/><path d="M77 93h6m45-1h5" stroke="#ffad89" stroke-width="6"/><g fill="' + NAVY + '" stroke="none"><circle cx="91" cy="84" r="4.5"/><circle cx="122" cy="83" r="4.5"/></g><path d="M103 100q7 2 13-3" stroke-width="4"/><path fill="#ff8e72" stroke-width="3" d="M108 101q4 13 10 6l-3-9Z"/>';
      return '<path stroke-width="7" d="m87 164 9 45H85m25-45 22 43 11-1"/>' +
        '<path fill="#22c6ad" d="M77 112C48 95 36 120 63 130l-7 43q32 6 70-1l-11-59Z"/>' +
        '<path d="M65 129q-30 25-5 33l17 3" stroke-width="7"/>' +
        '<g transform="rotate(8 94 72)">' +
          '<path fill="' + SKIN + '" d="M38 74Q37 25 90 25q60-1 59 50 0 48-55 48-57 0-56-49Z"/>' +
          '<path fill="' + NAVY + '" d="M43 85 23 61l18-1q-10-4-18-21 16 4 27-5l-7-16 25 5Q80 14 75 7q18 1 25 15l28-10-7 14q26-7 41 12l-14 3q14 6 10 31l-17-19-13 9 2-18q-5 10-33 15l5-15q-10 11-34 13l3-11-19 20Z"/>' +
          '<path d="M53 83q-18-8-16 4 1 9 15 9" fill="' + SKIN + '"/>' + face +
        '</g>' +
        '<path d="M160 92q15-23 16-3 0 7-16 3Z" fill="#70d8ff" stroke-width="3"/>' +
        '<path d="m76 126 4 15" stroke-width="3"/>' +
        '<path fill="#a9c8d6" d="M68 163h79l4 11H76Z"/>' +
        '<path fill="#e3f3f8" d="M93 174l11-47q1-5 6-5h63q5 0 4 5l-12 47Z"/>' +
        '<path d="m142 134-13 17h8l-3 12 13-18h-8Z" fill="' + GOLD + '" stroke="' + NAVY + '" stroke-width="2"/>' +
        '<path d="M70 170q-10-3-7-11 2-8 12-6l6 6-8 1Z" fill="' + SKIN + '" stroke-width="4"/>';
    }
    return '<path stroke-width="7" d="m89 164-8 45H70m43-44 2 44h11"/>' +
      '<path fill="#9b74ea" d="M75 112h49l9 61q-40 4-69-1Z"/>' +
      '<path fill="' + SKIN + '" d="m81 118 14 17 6-11 8 10 10-17"/>' +
      '<path d="M101 127v41" stroke-width="3"/>' +
      '<path d="M77 134q-19 27-37 11" stroke-width="6"/>' +
      '<g transform="rotate(-7 97 75)">' +
        '<path fill="' + NAVY + '" d="M44 113q-10-22-6-51Q43 17 95 17q56 0 61 49l5 44q-15 7-41 5l-56 3Z"/>' +
        '<path fill="' + SKIN + '" d="M54 72q-1-36 42-36 49-1 49 41 0 45-46 44-45-1-45-49Z"/>' +
        '<path fill="' + NAVY + '" d="M51 66q-3-37 43-38 38-1 50 29l-15-2-10-15 1 15-47 2 2-11-11 14Z"/>' +
        '<path stroke="' + GOLD + '" stroke-width="4" d="m48 55 12-13m-9 20 11-12"/>' +
        '<path d="M109 93h6m-56-1h4" stroke="#ffa584" stroke-width="6"/>' +
        '<path d="M45 75h18m37 1q5-5 13 0" stroke-width="4"/>' +
        '<circle cx="81" cy="76" r="18" fill="#fffdf6"/>' +
        '<circle cx="136" cy="74" r="28" fill="#e6f9ff" stroke-width="6"/>' +
        '<g stroke="none" fill="' + NAVY + '"><circle cx="87" cy="76" r="4.5"/><circle cx="139" cy="74" r="10"/><circle cx="143" cy="70" r="3.5" fill="white"/></g>' +
        '<path d="m92 102 9 1" stroke-width="4"/><path d="M151 97l12 29" stroke-width="10"/>' +
      '</g>' +
      '<path d="M130 147q25 20 34-24" stroke-width="6"/><circle cx="164" cy="121" r="7" fill="' + SKIN + '"/>' +
      '<path d="M26 132q-12-16-5-17 6-1 10 10 7-7 14-4l-2 15q-2 11-14 7-10-3-9-11Z" fill="' + SKIN + '" stroke-width="4"/>';
  }

  function renderPortrait(idx, active, panic, uid) {
    var sparkle = active
      ? '<path d="M171 148q1 14 14 15-13 2-14 16-2-14-14-16 12-1 14-15ZM20 76q2 10 10 11-8 1-10 12-1-11-10-12 9-1 10-11Z" fill="#ffda66" stroke="' + NAVY + '" stroke-width="3"/>'
      : '';
    return '<svg class="ll-portrait" viewBox="0 0 200 220" aria-hidden="true">' +
      '<defs><filter id="' + uid + '" x="-10%" y="-10%" width="120%" height="120%">' +
        '<feMorphology in="SourceAlpha" operator="dilate" radius="3.6" result="outline"/>' +
        '<feFlood flood-color="#ffffff"/>' +
        '<feComposite in2="outline" operator="in"/>' +
        '<feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>' +
      '</filter></defs>' +
      '<g filter="url(#' + uid + ')" fill="none" stroke="' + NAVY + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">' +
        roleArtBody(idx, panic) + sparkle +
      '</g></svg>';
  }

  var BUILDINGS = [
    [0, 174, 78], [72, 254, 76], [141, 142, 64], [203, 208, 58], [260, 282, 99],
    [355, 248, 86], [435, 198, 62], [494, 266, 52], [542, 240, 98],
    [642, 294, 84], [724, 232, 66], [786, 282, 58],
    [988, 258, 76], [1062, 224, 88],
    [1148, 286, 68], [1214, 194, 58], [1268, 128, 66], [1330, 189, 80], [1402, 158, 56]
  ];

  var skylineCache = '';
  function getSkylineSvg() {
    if (skylineCache) return skylineCache;
    var farLayers = '';
    for (var u = 0; u < 2; u++) {
      var b = '';
      for (var x = 0; x < 40; x++) {
        var bayDip = (x >= 23 && x <= 26) ? 95 : 0;
        var h = Math.max(24, 176 + Math.abs(x - 20) * 4 + ((x * 137 + u * 67) % 98) - u * 58 - bayDip);
        b += '<g transform="translate(' + (x * 37) + ' ' + (424 - h) + ')"><path d="M0 360V0h11v-9h22v9h12v360Z"/>' +
          (x % 4 === 1 && !bayDip ? '<path d="M8 0l6-26h7v-38h2v38h7l5 26Z"/>' : '') + '</g>';
      }
      farLayers += '<g class="ll-far-' + u + '">' + b + '</g>';
    }
    var bldgs = '';
    var tones = ['#2a5275', '#346085', '#214463'];
    for (var m = 0; m < BUILDINGS.length; m++) {
      var box = BUILDINGS[m];
      var bx = box[0], by = box[1], bw = box[2];
      var zone = Math.min(2, Math.floor((bx + 30) / 480));
      var cols = Math.floor((bw - 18) / 13);
      var rows = Math.floor((408 - by) / 18);
      var wins = '';
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var op = ((r * 3 + c * 7 + m) % 5 === 0) ? ' opacity="0.28"' : '';
          wins += '<rect x="' + (7 + c * 13) + '" y="' + (10 + r * 18) + '" width="' + (m % 2 ? 6 : 9) + '" height="' + (m % 2 ? 10 : 6) + '"' + op + '/>';
        }
      }
      bldgs += '<g transform="translate(' + bx + ' ' + by + ')">' +
        (m % 3 !== 1 ? '<path fill="#1b3a56" d="M10 1v-12h24V1M18-10v-26h2v26"/>' : '') +
        '<rect width="' + bw + '" height="' + (414 - by) + '" fill="' + tones[m % 3] + '"/>' +
        '<path fill="#17334c" d="M' + (bw - 14) + ' 0h14v' + (414 - by) + 'h-14z"/>' +
        '<g class="ll-windows" data-zone="' + zone + '">' + wins + '</g></g>';
    }
    var lighthouse =
      '<g class="ll-bay-lh" transform="translate(914 402)">' +
        '<g class="ll-lh-beam">' +
          '<polygon points="0,-148 -155,-190 -155,-106" fill="#ffdf77" opacity="0.34"/>' +
          '<polygon points="0,-148 155,-190 155,-106" fill="#ffdf77" opacity="0.34"/>' +
          '<circle cx="0" cy="-148" r="28" fill="#ffdf77" opacity="0.48"/>' +
        '</g>' +
        '<path d="M-58 8h116v12h-116z" fill="#17617a"/>' +
        '<path d="M-52 1h104v9h-104z" fill="#9a644e"/>' +
        '<path d="M-56 -6h112v9h-112z" fill="#6cc95b"/>' +
        '<path d="M-50 -10h100v5h-100z" fill="#a8e474"/>' +
        '<polygon points="-40,-10 -49,-10 -40,-32 -31,-10" fill="#1e8a74"/>' +
        '<polygon points="-28,-10 -34,-10 -28,-24 -22,-10" fill="#27b28f"/>' +
        '<polygon points="39,-10 30,-10 39,-32 48,-10" fill="#1e8a74"/>' +
        '<polygon points="27,-10 21,-10 27,-24 33,-10" fill="#27b28f"/>' +
        '<rect x="-15" y="-114" width="30" height="108" fill="#fff7d9" stroke="#193954" stroke-width="3"/>' +
        '<rect x="-14" y="-98" width="28" height="22" fill="#f55d43"/>' +
        '<rect x="-14" y="-54" width="28" height="22" fill="#f55d43"/>' +
        '<rect x="-6" y="-24" width="12" height="19" rx="3" fill="#2c5c80" stroke="#193954" stroke-width="2.5"/>' +
        '<rect x="-21" y="-122" width="42" height="8" rx="2" fill="#466c8c" stroke="#193954" stroke-width="3"/>' +
        '<rect x="-13" y="-146" width="26" height="24" fill="#ffda66" stroke="#193954" stroke-width="3"/>' +
        '<rect x="-7" y="-141" width="14" height="14" fill="#fffbe0"/>' +
        '<polygon points="-19,-146 19,-146 0,-166" fill="#f55d43" stroke="#193954" stroke-width="3" stroke-linejoin="round"/>' +
        '<rect x="-2" y="-180" width="4" height="14" fill="#193954"/>' +
        '<polygon points="2,-180 20,-174 2,-168" fill="#ff6743"/>' +
      '</g>';
    var waves = '';
    for (var w = 0; w < 38; w++) {
      waves += '<rect x="' + ((w * 41 + 12) % 1410) + '" y="' + (413 + ((w * 13) % 28)) + '" width="' + (14 + (w % 4) * 7) + '" height="2.5" rx="1" fill="' + (w % 3 === 0 ? '#cefff4' : '#7aeae4') + '"/>';
    }
    var bayStrip =
      '<rect class="ll-bay-water" x="0" y="408" width="1440" height="40"/>' +
      '<g class="ll-zone-refl" data-zone="0" fill="#ffda66"><rect x="90" y="415" width="76" height="4" rx="2"/><rect x="190" y="424" width="110" height="4" rx="2"/><rect x="330" y="418" width="84" height="4" rx="2"/></g>' +
      '<g class="ll-zone-refl" data-zone="1" fill="#ffda66"><rect x="520" y="416" width="90" height="4" rx="2"/><rect x="676" y="422" width="88" height="5" rx="2"/><rect x="810" y="417" width="76" height="4" rx="2"/></g>' +
      '<g class="ll-zone-refl" data-zone="2" fill="#ffda66"><rect x="980" y="416" width="95" height="4" rx="2"/><rect x="1130" y="425" width="110" height="4" rx="2"/><rect x="1290" y="417" width="82" height="4" rx="2"/></g>' +
      '<g class="ll-bay-shimmer">' + waves + '</g>';
    var fg = '';
    for (var f = 0; f < 18; f++) {
      if (f === 10 || f === 11) continue;
      fg += '<path transform="translate(' + (f * 84 - 12) + ' ' + (322 + ((f * 67) % 72)) + ')" d="M0 92V0H14V-8H45V0H90V92Z"/>';
    }
    var tlXs = [148, 590, 1170];
    var tls = '';
    for (var ti = 0; ti < tlXs.length; ti++) {
      tls += '<g transform="translate(' + tlXs[ti] + ' 378)">' +
        '<rect x="8" width="5" height="68" fill="#132f4b"/>' +
        '<rect y="-22" width="22" height="48" rx="6" fill="#193954" stroke="#0e2438" stroke-width="2.5"/>' +
        '<circle cx="11" cy="-11" r="4.8" stroke="none" class="ll-tl-red" data-zone="' + ti + '" fill="#3d5870"/>' +
        '<circle cx="11" cy="2" r="4.8" stroke="none" fill="#3d5870"/>' +
        '<circle cx="11" cy="15" r="4.8" stroke="none" class="ll-tl-green" data-zone="' + ti + '" fill="#3d5870"/>' +
      '</g>';
    }
    var carXs = [18, 265, 510, 855, 1050, 1290];
    var carFills = ['#fff7d9', '#ff9237', '#22c6ad'];
    var cars = '';
    for (var ci = 0; ci < carXs.length; ci++) {
      cars += '<g transform="translate(' + carXs[ci] + ' ' + (ci % 2 ? 458 : 443) + ')"><g class="ll-car">' +
        '<path fill="' + carFills[ci % 3] + '" d="M0 24V9L12 6L23 -8H56L71 6L88 10L90 24Z"/>' +
        '<path fill="#274b69" d="M16 6L25-5H53L65 6ZM40-6V6"/>' +
        '<path stroke="#ffef99" stroke-width="5" d="M81 14H89"/>' +
        '<circle cx="18" cy="24" r="8" fill="#132f4b"/><circle cx="69" cy="24" r="8" fill="#132f4b"/>' +
      '</g></g>';
    }
    skylineCache = '<svg class="ll-city" aria-hidden="true" viewBox="0 0 1440 515" preserveAspectRatio="none">' +
      '<defs>' +
        '<path id="ll-m-cloud" d="M0 22q4-9 25-8Q35 1 51 7Q86-34 120 8q21-5 31 8l34 6Z"/>' +
        '<g id="ll-m-pole" fill="#193954" stroke="#193954">' +
          '<path d="M-4 0H4L8 430H-9Z M-49 18h98v5h-98z M-38 48h76v5h-76z"/>' +
          '<path d="M-42 22L0 63L42 22M-30 51L0 83L30 51" fill="none" stroke-width="3"/>' +
          '<path transform="translate(-42 6)" d="M-2 12V0H2V12M-4 4h8v2h-8Z"/>' +
          '<path transform="translate(-22 6)" d="M-2 12V0H2V12M-4 4h8v2h-8Z"/>' +
          '<path transform="translate(22 6)" d="M-2 12V0H2V12M-4 4h8v2h-8Z"/>' +
          '<path transform="translate(42 6)" d="M-2 12V0H2V12M-4 4h8v2h-8Z"/>' +
          '<rect x="6" y="65" width="18" height="31" rx="3"/>' +
        '</g>' +
      '</defs>' +
      '<g stroke="#193954" stroke-width="2.5" stroke-linejoin="round" fill="#ffda66">' +
        '<path d="M1157 10a32 32 0 1 0 32 37Q1151 47 1157 10Z"/>' +
        '<path d="M1072 34l3 9 9 3-9 3-3 9-3-9-9-3 9-3ZM1220 52l2 7 7 2-7 2-2 7-2-7-7-2 7-2ZM387 62l3 10 10 3-10 3-3 10-3-10-10-3 10-3Z"/>' +
      '</g>' +
      '<g class="ll-cloud"><use href="#ll-m-cloud" x="175" y="46"/><use href="#ll-m-cloud" transform="translate(345 118) scale(.62)"/><use href="#ll-m-cloud" x="1038" y="68"/><use href="#ll-m-cloud" x="815" y="132"/></g>' +
      '<g class="ll-sparkles" fill="#fff8b0"><path d="M295 86l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z"/><path d="M720 120l4 11 11 4-11 4-4 11-4-11-11-4 11-4Z"/><path d="M1010 92l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/></g>' +
      farLayers + lighthouse + bldgs +
      '<g fill="#193954">' + fg + '<use href="#ll-m-pole" x="92" y="48"/><use href="#ll-m-pole" transform="translate(1350 75) scale(.86)"/></g>' +
      '<use href="#ll-m-pole" transform="translate(485 152) scale(.56)"/>' +
      '<use href="#ll-m-pole" transform="translate(1038 154) scale(.56)"/>' +
      '<g fill="none" stroke="#193954" stroke-width="2.2"><path d="M-10 24L50 56Q286 216 510 156M-10 7L134 56Q293 166 510 156M-10 83L60 98Q285 254 510 176M1450 40L1386 82Q1220 202 1014 158M1450 17L1314 82Q1165 182 1014 158M1450 90L1379 119Q1185 252 1014 182"/></g>' +
      bayStrip +
      '<g stroke="#132f4b" stroke-width="3" stroke-linejoin="round">' +
        '<path fill="#193954" d="M0 446H1440V515H0Z"/>' +
        '<path d="M0 446H1440M0 509H1440" stroke="#7fb2c4" stroke-width="4"/>' +
        '<path d="M0 480H1440" stroke="#fff7d9" stroke-width="3" stroke-dasharray="36 46"/>' +
        tls + '<g id="ll-m-traffic">' + cars + '</g><use href="#ll-m-traffic" x="-1440"/>' +
      '</g></svg>';
    return skylineCache;
  }

  function createStory(container, opts) {
    var options = opts || {};
    var portraits = getPortraits();
    var state = {
      answers: {},
      activeRole: null,
      page: 0,
      en: !!options.en,
      selectedChoice: null,
      showResult: false,
      didReset: false,
      soundOn: !!options.soundOn
    };

    window.lastLightEvents = window.lastLightEvents || [];
    var bootNow = performance.now();
    var firstInteractionMs;
    function track(name, extra) {
      var elapsedMs = Math.round(performance.now() - bootNow);
      if (name !== 'landing_view' && firstInteractionMs === undefined) firstInteractionMs = elapsedMs;
      var detail = Object.assign({ name: name, elapsedMs: elapsedMs, firstInteractionMs: firstInteractionMs }, extra || {});
      window.lastLightEvents.push(detail);
      try { window.dispatchEvent(new CustomEvent('last-light', { detail: detail })); } catch (e) {}
    }

    function getCopy() { return state.en ? COPY.en : COPY.zh; }
    function completedCount() { return Object.keys(state.answers).length; }
    function lightsArray() {
      if (state.page === 0) return [true, true, true];
      return ROLES.map(function (r) { return state.answers[r] !== undefined; });
    }
    function skyMode() {
      if (state.page === 0) return 'evening';
      if (state.page === 1) return 'blackout';
      if (state.page === 2) return 'call';
      var n = completedCount();
      return n >= 3 ? 'restored' : 'dawn' + n;
    }

    function buildTitleIcon() {
      if (state.page === 0) {
        return '<svg class="ll-title-icon" viewBox="0 0 78 92" aria-hidden="true">' +
          '<g stroke="#193954" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" fill="none">' +
            '<path d="M28 66C28 54 13 50 15 34C18 6 62 8 62 36C62 51 48 55 48 66Z" fill="#ffba3e"/>' +
            '<path d="M33 73h12m-10 7h8M38 66V45l-8-9m8 9 9-10"/>' +
            '<path stroke="#ff9237" d="M38 6V1M9 16l-6-5m65 5 6-6M6 39H1m69 0h6"/>' +
          '</g></svg>';
      }
      if (state.page === 1) {
        return '<svg class="ll-title-icon" viewBox="0 0 80 72" aria-hidden="true">' +
          '<g stroke-width="5" stroke-linecap="round" stroke-linejoin="round">' +
            '<path d="M8 25h54v31H8zM67 36h4v9h-4" stroke="#ffffff" fill="none"/>' +
            '<path stroke="#ff684c" fill="#ff684c" d="M16 33h4v15h-4ZM22 15V7M11 17 4 11M34 16l5-7"/>' +
          '</g></svg>';
      }
      return '';
    }

    function buildDialogInner() {
      var t = getCopy();
      var rIdx = state.activeRole ? ROLES.indexOf(state.activeRole) : 0;
      var style = state.activeRole ? ROLE_STYLE[rIdx] : { color: '#ffba3e', soft: '#fff3cf', border: '#193954', bot: 0 };
      var count = completedCount();
      var goal = state.answers.creator !== undefined ? state.answers.creator : 0;
      var isEnding = count === 3 && state.showResult;
      var protocolName = state.activeRole ? PROTOCOL_NAMES[rIdx] : 'Bittensor';
      var planLetter = state.selectedChoice === 0 ? 'A' : 'B';

      var badgeText = state.activeRole ? t.identity[rIdx] : 'Bittensor · Miner Isle';
      var companionHtml = state.activeRole
        ? '<span class="ll-comp-chip"><img src="' + portraits[style.bot] + '" alt="">' + t.isleMap[rIdx] + '</span>'
        : '';

      var heading = state.showResult
        ? (isEnding ? t.endingTitle : state.activeRole ? t.youArePrefix + protocolName : t.skipTitle)
        : t.iamPrefix + t.roles[rIdx];

      var bodyHtml = '';
      if (state.activeRole && !state.showResult) {
        var subBadge = rIdx === 0
          ? t.draft
          : (state.answers.creator === undefined ? t.defaultGoal : t.goalPrefix) + ' · ' + t.goals[goal];
        var optsHtml = [0, 1].map(function (idx) {
          var pressed = state.selectedChoice === idx;
          var label = (idx ? 'B · ' : 'A · ') + (rIdx ? t.plans[idx] : t.objectives[idx]);
          var mine = (rIdx === 2 && state.answers.miner === idx) ? '<span class="ll-opt-mine">' + t.mineTag + '</span>' : '';
          var sub = rIdx
            ? SCORES[idx].map(function (sc, qi) {
                return '<strong class="' + (qi === goal ? 'll-focus' : '') + '">' + t.goals[qi] + ' ' + sc + '</strong>';
              }).join('')
            : '<span>' + t.goals[idx] + t.objectiveHint + '</span>';
          return '<button type="button" class="ll-opt-btn" data-ll-choice="' + idx + '" aria-pressed="' + pressed + '">' +
            '<span class="ll-opt-title">' + label + mine + '</span>' +
            '<span class="ll-opt-sub">' + sub + '</span>' +
            '<span class="ll-opt-radio">' + (pressed ? iconSvg('check', 13) : '') + '</span>' +
          '</button>';
        }).join('');

        var warnHtml = (rIdx === 0 && (state.answers.miner !== undefined || state.answers.validator !== undefined))
          ? '<p class="ll-notice">⚠️ ' + t.resetWarn + '</p>'
          : '';

        bodyHtml =
          '<p class="ll-quote">“' + t.quote[rIdx] + '”</p>' +
          '<div class="ll-challenge">' +
            '<div class="ll-ch-head"><span class="ll-chip">⚡ ' + t.challengeTitle + '</span><span class="ll-chip goal">' + subBadge + '</span></div>' +
            '<h3>' + t.question[rIdx] + '</h3>' +
            '<div class="ll-options">' + optsHtml + '</div>' +
            warnHtml +
          '</div>' +
          '<button type="button" class="ll-cta ll-block" data-ll-submit="1"' + (state.selectedChoice === null ? ' disabled' : '') + '>' +
            t.submit[rIdx] + ' ' + iconSvg('right', 18) +
          '</button>';
      } else {
        var fbHtml = '';
        if (state.activeRole) {
          var detail = rIdx === 0
            ? t.goals[goal] + t.goalFirst + (state.didReset ? t.resetDone : '')
            : rIdx === 1
            ? t.submittedPlan + planLetter + (state.selectedChoice === goal ? t.planMatch : t.planMismatch) + t.compare[goal]
            : (state.selectedChoice === goal ? t.judgeCorrect : t.judgeMismatch) + t.compare[goal];
          fbHtml =
            '<div data-ll-feedback="1" role="status">' +
              '<div class="ll-signal">' + t.result[rIdx] + '</div>' +
              '<p class="ll-fb-p">' + detail + '</p>' +
              '<p class="ll-fb-p">' + (isEnding ? '<strong>' + protocolName + ' · </strong>' : '') + t.explain[rIdx] + '</p>' +
            '</div>';
        }
        var flowHtml = (state.activeRole || isEnding)
          ? '<div class="ll-network">' +
              (isEnding ? '<strong class="ll-net-title">' + t.flowTitle + '</strong>' : '') +
              '<div class="ll-flow-grid">' +
                t.flow.map(function (step, di) {
                  return '<div class="ll-flow-step' + (state.activeRole && di === rIdx ? ' active' : '') + '">' + step + '<em>' + t.flowRoles[di] + '</em></div>';
                }).join('') +
              '</div></div>'
          : '';
        var bridgeHtml = (!state.activeRole || isEnding)
          ? '<div class="ll-bridge">' +
              '<div class="ll-avatars"><img src="' + portraits[0] + '" alt=""><img src="' + portraits[1] + '" alt=""><img src="' + portraits[2] + '" alt=""></div>' +
              '<div class="ll-bridge-copy"><strong>' + t.bridgeTitle + '</strong>' + t.bridgeDesc + '</div>' +
            '</div>'
          : '';
        var hasContinue = state.activeRole && !isEnding;
        var continueBtn = hasContinue
          ? '<button type="button" class="ll-cta ll-block" data-ll-close-dlg="1">' + t.tryAnother + ' ' + iconSvg('right', 18) + '</button>'
          : '';
        var enterClass = hasContinue ? 'll-secondary' : 'll-cta';
        var ctaGrid =
          '<div class="ll-ctas">' +
            '<button type="button" class="' + enterClass + '" data-ll-enter-isle="1">' + t.ctaEnterIsle + ' ' + iconSvg('right', 17) + '</button>' +
            '<button type="button" class="ll-secondary" data-ll-open-concepts="1">' + t.ctaConcepts + ' ' + iconSvg('right', 16) + '</button>' +
          '</div>';
        bodyHtml = fbHtml + flowHtml + bridgeHtml + continueBtn + ctaGrid;
      }

      var cardStyle = '--ll-role:' + style.color + ';--ll-soft:' + style.soft + ';--ll-border:' + style.border;
      return '<article class="ll-card" style="' + cardStyle + '">' +
        '<div class="ll-card-top">' +
          '<div class="ll-badge-row"><span class="ll-role-pill">' + badgeText + '</span>' + companionHtml + '</div>' +
          '<div class="ll-card-tools">' +
            '<button type="button" class="ll-sm" data-ll-lang="1" aria-label="' + t.langAria + '">' + t.langBtn + '</button>' +
            '<button type="button" class="ll-sq" data-ll-close-dlg="1" aria-label="' + t.closeAria + '">' + iconSvg('close', 17) + '</button>' +
          '</div>' +
        '</div>' +
        '<h2 id="ll-m-heading" tabindex="-1">' + heading + '</h2>' +
        bodyHtml +
        '<div class="ll-card-meta">' +
          '<span>' + t.metaCompliance + '</span>' +
          '<div class="ll-meta-links">' +
            '<a href="pitch.html" target="_blank" rel="noopener">' + t.pitchLink + ' ↗</a>' +
            '<a href="' + OFFICIAL_DOCS + '" target="_blank" rel="noopener noreferrer">' + t.officialDocs + ' ↗</a>' +
            '<button type="button" data-ll-replay="1">' + iconSvg('replay', 14) + ' ' + t.replay + '</button>' +
          '</div>' +
        '</div>' +
      '</article>';
    }

    function syncCity() {
      var lights = lightsArray();
      var allLit = lights[0] && lights[1] && lights[2];
      var isBlackout = state.page === 1;
      container.querySelectorAll('.ll-windows[data-zone]').forEach(function (el) {
        el.classList.toggle('lit', !!lights[Number(el.getAttribute('data-zone'))]);
      });
      container.querySelectorAll('.ll-zone-refl[data-zone]').forEach(function (el) {
        el.classList.toggle('lit', !!lights[Number(el.getAttribute('data-zone'))]);
      });
      container.querySelectorAll('.ll-tl-green[data-zone]').forEach(function (el) {
        el.setAttribute('fill', lights[Number(el.getAttribute('data-zone'))] ? '#22c6ad' : '#3d5870');
      });
      container.querySelectorAll('.ll-tl-red[data-zone]').forEach(function (el) {
        el.setAttribute('fill', isBlackout ? '#ff5c45' : '#3d5870');
      });
      container.querySelectorAll('.ll-car').forEach(function (el) {
        el.classList.toggle('moving', allLit);
      });
    }

    function render(shouldFocusDlg) {
      var t = getCopy();
      var isTeam = state.page === 3;
      var lights = lightsArray();
      var count = completedCount();
      var sky = skyMode();

      var stageActorHtml = isTeam
        ? '<div class="ll-team">' +
            (count === 3
              ? '<svg class="ll-connections" viewBox="0 0 100 20" aria-hidden="true">' +
                  '<path d="M18 16Q34 -1 50 16Q66 -1 82 16" stroke="#ffba3e" stroke-width="0.65" stroke-linecap="round" fill="none" stroke-dasharray="1.8 1.2"/>' +
                  '<circle cx="34" cy="7.5" r="0.95" fill="#ffda66" stroke="#193954" stroke-width="0.3"/>' +
                  '<circle cx="66" cy="7.5" r="0.95" fill="#ffda66" stroke="#193954" stroke-width="0.3"/>' +
                '</svg>'
              : '') +
            ROLES.map(function (role, idx) {
              var done = !!lights[idx];
              var st = ROLE_STYLE[idx];
              return '<button type="button" data-ll-role="' + role + '" class="' + (done ? 'is-done' : '') + '" style="--ll-role:' + st.color + '" aria-label="' + t.roles[idx] + (done ? t.doneSuffix : '') + '">' +
                renderPortrait(idx, done, false, 'llm-team-' + idx) +
                '<span class="ll-tag">' + t.roles[idx] +
                  (done ? '<span class="ll-tag-check">' + iconSvg('check', 13) + '</span>' : '<span class="ll-tag-arrow">' + iconSvg('arrow', 16) + '</span>') +
                '</span></button>';
            }).join('') +
          '</div>'
        : '<div class="ll-actor">' +
            '<span class="ll-speech">' + t.bubble[state.page] + '</span>' +
            renderPortrait(state.page === 2 ? 0 : 1, false, state.page === 1, 'llm-actor-' + state.page) +
          '</div>';

      var footerHtml = isTeam
        ? '<div class="ll-progress">' + iconSvg('bulb', 20) +
            '<div class="ll-pbars">' + lights.map(function (on) { return '<i class="' + (on ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
            '<span class="ll-pnum">' + count + '/3</span>' +
          '</div>' +
          (count === 3
            ? '<button type="button" class="ll-cta" data-ll-ending="1">' + t.viewEnding + ' ' + iconSvg('right', 18) + '</button>'
            : '<strong class="ll-fhint">' + (count ? t.tryAnother : t.pickPrompt) + '</strong>') +
          '<button type="button" class="ll-ghost" data-ll-replay="1">' + iconSvg('replay', 16) + ' ' + t.replay + '</button>'
        : '<div class="ll-pages">' +
            (state.page > 0 ? '<button type="button" data-ll-back="1" aria-label="' + t.backAria + '">←</button>' : '') +
            '<span>0' + (state.page + 1) + '<i>/</i>03</span>' +
            [0, 1, 2].map(function (idx) { return '<b class="' + (idx === state.page ? 'current' : '') + '"></b>'; }).join('') +
          '</div>' +
          '<button type="button" class="ll-cta" data-ll-next="1">' + t.next[state.page] + ' ' + iconSvg('right', 18) + '</button>' +
          '<button type="button" class="ll-ghost" data-ll-skip-story="1">' + t.skipStory + ' »</button>';

      container.innerHTML =
        '<div class="ll-app" lang="' + (state.en ? 'en' : 'zh-CN') + '" data-progress="' + count + '" data-page="' + state.page + '">' +
          '<header class="ll-header">' +
            '<div class="ll-brand-wrap">' +
              '<button type="button" class="ll-brand" data-ll-close-shell="1">' +
                '<img class="ll-mascot" src="' + portraits[0] + '" alt="">' +
                '<strong>矿工岛</strong><span>' + t.brandSub + '</span>' +
              '</button>' +
              '<span class="ll-act-pill">' + t.actPill + '</span>' +
            '</div>' +
            '<div class="ll-htools">' +
              '<button type="button" class="ll-sm" data-ll-lang="1" aria-label="' + t.langAria + '">' + t.langBtn + '</button>' +
              '<button type="button" class="ll-sq" data-ll-sound="1" aria-label="' + t.soundAria + '" aria-pressed="' + state.soundOn + '">' +
                iconSvg(state.soundOn ? 'sound' : 'mute', 17) +
              '</button>' +
              '<button type="button" class="ll-exit" data-ll-close-shell="1">' + t.backHome + ' ' + iconSvg('close', 15) + '</button>' +
            '</div>' +
          '</header>' +
          '<section class="ll-stage" data-sky="' + sky + '">' +
            '<div class="ll-intro" aria-live="polite">' +
              '<div class="ll-kicker"><span class="ll-kdot"></span>' + t.kickers[state.page] + '</div>' +
              '<div><h1 class="ll-h1">' + t.title[state.page] + buildTitleIcon() + '</h1></div>' +
              '<p class="ll-lead">' + t.line[state.page] + '</p>' +
            '</div>' +
            getSkylineSvg() +
            stageActorHtml +
          '</section>' +
          '<footer class="ll-footer">' + footerHtml + '</footer>' +
          '<dialog id="ll-m-dialog" class="ll-dialog" aria-labelledby="ll-m-heading">' + buildDialogInner() + '</dialog>' +
        '</div>';

      syncCity();

      var dlg = container.querySelector('#ll-m-dialog');
      if (dlg) {
        dlg.addEventListener('cancel', function (ev) {
          ev.preventDefault();
          closeDialog();
        });
        dlg.addEventListener('click', function (ev) {
          if (ev.target === dlg) closeDialog();
        });
        if (shouldFocusDlg || state.activeRole || state.showResult) {
          if (!dlg.open) dlg.showModal();
          var h2 = dlg.querySelector('h2');
          if (h2 && shouldFocusDlg) h2.focus();
        }
      }
    }

    function goPage(nextPage) {
      if (nextPage < 0) nextPage = 0;
      if (nextPage > 3) return;
      if (state.page === 0 && nextPage > 0) track('experience_start', { page: nextPage });
      state.page = nextPage;
      if (state.soundOn) chime(nextPage === 1 ? 0 : nextPage);
      render(false);
    }

    function openRole(role) {
      var goal = state.answers.creator !== undefined ? state.answers.creator : 0;
      track('role_click', { role: role, goal: goal });
      state.activeRole = role;
      state.selectedChoice = state.answers[role] !== undefined ? state.answers[role] : null;
      state.showResult = false;
      state.didReset = false;
      render(true);
    }

    function submitRole() {
      if (!state.activeRole || state.selectedChoice === null) return;
      var role = state.activeRole;
      var choice = state.selectedChoice;
      var prevGoal = state.answers.creator !== undefined ? state.answers.creator : 0;
      var isGoalChange = role === 'creator' && choice !== prevGoal;
      var hadDependents = state.answers.miner !== undefined || state.answers.validator !== undefined;
      var prevCount = completedCount();

      var nextAnswers = isGoalChange ? { creator: choice } : Object.assign({}, state.answers);
      nextAnswers[role] = choice;
      var nextCount = Object.keys(nextAnswers).length;
      var payload = { role: role, choice: choice, goal: nextAnswers.creator !== undefined ? nextAnswers.creator : 0, completed: nextCount, reset: isGoalChange };
      track('task_submit', payload);
      if (state.answers[role] === undefined || isGoalChange) track('role_complete', payload);
      if (nextCount === 3 && prevCount !== 3) track('experience_complete', Object.assign({}, payload, { answers: nextAnswers }));

      state.answers = nextAnswers;
      state.didReset = isGoalChange && hadDependents;
      state.showResult = true;
      if (state.soundOn) chime(nextCount);
      render(true);
    }

    function closeDialog() {
      var dlg = container.querySelector('#ll-m-dialog');
      if (dlg && dlg.open) dlg.close();
      state.activeRole = null;
      state.showResult = false;
      state.selectedChoice = null;
      render(false);
    }

    function replayAll() {
      var dlg = container.querySelector('#ll-m-dialog');
      if (dlg && dlg.open) dlg.close();
      state.answers = {};
      state.activeRole = null;
      state.showResult = false;
      state.selectedChoice = null;
      state.didReset = false;
      state.page = 0;
      render(false);
    }

    function onClick(ev) {
      var btn = ev.target.closest('button');
      if (!btn) return;
      if (btn.hasAttribute('data-ll-lang')) { state.en = !state.en; render(false); return; }
      if (btn.hasAttribute('data-ll-sound')) { if (!state.soundOn) chime(0); state.soundOn = !state.soundOn; render(false); return; }
      if (btn.hasAttribute('data-ll-next')) { goPage(state.page + 1); return; }
      if (btn.hasAttribute('data-ll-back')) { goPage(state.page - 1); return; }
      if (btn.hasAttribute('data-ll-skip-story')) { goPage(3); return; }
      if (btn.hasAttribute('data-ll-role')) { openRole(btn.getAttribute('data-ll-role')); return; }
      if (btn.hasAttribute('data-ll-choice')) { state.selectedChoice = Number(btn.getAttribute('data-ll-choice')); render(false); return; }
      if (btn.hasAttribute('data-ll-submit')) { submitRole(); return; }
      if (btn.hasAttribute('data-ll-close-dlg')) { closeDialog(); return; }
      if (btn.hasAttribute('data-ll-replay')) { replayAll(); return; }
      if (btn.hasAttribute('data-ll-ending')) { state.activeRole = null; state.showResult = true; render(true); return; }
      if (btn.hasAttribute('data-ll-close-shell')) {
        if (options.onClose) options.onClose();
        return;
      }
      if (btn.hasAttribute('data-ll-enter-isle')) {
        var d1 = container.querySelector('#ll-m-dialog');
        if (d1 && d1.open) d1.close();
        if (options.onEnterIsle) options.onEnterIsle(completedCount());
        return;
      }
      if (btn.hasAttribute('data-ll-open-concepts')) {
        var d2 = container.querySelector('#ll-m-dialog');
        if (d2 && d2.open) d2.close();
        if (options.onOpenConcepts) options.onOpenConcepts();
        return;
      }
    }

    function onKeydown(ev) {
      if (container.hidden) return;
      var dlg = container.querySelector('#ll-m-dialog');
      var dlgOpen = !!(dlg && dlg.open);
      if (dlgOpen) return;
      if (ev.key === 'ArrowRight' || ev.key === ' ') {
        ev.preventDefault();
        if (state.page < 3) goPage(state.page + 1);
        else if (completedCount() === 3) { state.activeRole = null; state.showResult = true; render(true); }
      } else if (ev.key === 'ArrowLeft' && state.page > 0) {
        ev.preventDefault();
        goPage(state.page - 1);
      } else if (state.page === 3 && (ev.key === '1' || ev.key === '2' || ev.key === '3')) {
        openRole(ROLES[Number(ev.key) - 1]);
      }
    }

    container.addEventListener('click', onClick);
    document.addEventListener('keydown', onKeydown);
    track('landing_view');
    render(false);

    return {
      isDialogOpen: function () {
        var dlg = container.querySelector('#ll-m-dialog');
        return !!(dlg && dlg.open);
      },
      closeDialog: closeDialog,
      destroy: function () {
        var dlg = container.querySelector('#ll-m-dialog');
        if (dlg && dlg.open) dlg.close();
        container.removeEventListener('click', onClick);
        document.removeEventListener('keydown', onKeydown);
        container.innerHTML = '';
      }
    };
  }

  window.LastLightStory = { mount: createStory };
})();
