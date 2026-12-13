'use strict';
const $ = s => document.querySelector(s);
const esc = s =>
  String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

window.addEventListener('error', function (ev) {
  var box = document.getElementById('boot-fallback');
  var msg = document.getElementById('boot-fallback-msg');
  if (box && !document.querySelector('#view-home > *')) {
    box.hidden = false;
    if (msg && ev && ev.message) msg.textContent = '运行环境异常：' + ev.message + '。请刷新或尝试使用最新版浏览器打开。';
  }
});

const paths = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z',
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
  back: 'M20 12H4m7-7-7 7 7 7',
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

const buildMetaEl = document.querySelector('meta[name="miner-isle-build"]');
const CURRENT_BUILD = (buildMetaEl && buildMetaEl.getAttribute('content')) || '3.1.0-dev';
const APP_VERSION = CURRENT_BUILD.split('-')[0] || '3.1.0';
const RELOAD_GUARD_KEY = 'miner-isle/update-reload-guard';
const BOOT_TS = Date.now();
let hasUserInteracted = false;
let lastVersionCheck = 0;
let pendingRemoteVersion = null;
let dismissedBuildId = '';

// Clean temporary cache-buster ?_v=... from address bar right after a version-triggered reload.
(function cleanVersionQuery() {
  try {
    if (params.has('_v') && window.history && typeof window.history.replaceState === 'function') {
      const clean = new URLSearchParams(location.search);
      clean.delete('_v');
      const qs = clean.toString();
      const target = location.pathname + (qs ? '?' + qs : '') + location.hash;
      window.history.replaceState(null, '', target);
    }
  } catch (err) {}
})();

function markInteracted() {
  hasUserInteracted = true;
}
document.addEventListener('pointerdown', markInteracted, { once: true, passive: true });
document.addEventListener('keydown', markInteracted, { once: true, passive: true });

const STAGE_COUNT = 6;
const PROFILE_SCHEMA_VERSION = 3;

function createDefaultProfile() {
  return {
    schemaVersion: PROFILE_SCHEMA_VERSION,
    done: Array(STAGE_COUNT).fill(false),
    errors: Array(STAGE_COUNT).fill(0),
    first: Array(STAGE_COUNT).fill(null),
    path: 0,
    seed: 214,
    delay: 0,
    due: 0,
    lab: false,
    analogy: 'exam',
    obLevel: 'L1',
    onboarded: false,
    quickProfile: 'curious',
    plan: null,
    routes: {},
    coopBadges: [],
    ugcCreated: [],
    ugcSolved: []
  };
}

function migrateProfile(raw) {
  const base = createDefaultProfile();
  if (!raw || typeof raw !== 'object') return base;
  if (Array.isArray(raw.done) && raw.done.length === STAGE_COUNT) {
    base.done = raw.done.map(Boolean);
  }
  if (Array.isArray(raw.errors) && raw.errors.length === STAGE_COUNT) {
    base.errors = raw.errors.map(n => (Number.isInteger(n) && n >= 0 ? n : 0));
  }
  if (Array.isArray(raw.first) && raw.first.length === STAGE_COUNT) {
    base.first = raw.first.map(x => (x === true ? true : x === false ? false : null));
  }
  if (Number.isInteger(raw.path) && raw.path >= 0 && raw.path < IsleData.tracks.length) base.path = raw.path;
  if (Number.isInteger(raw.seed) && raw.seed >= 0 && raw.seed <= 99999) base.seed = raw.seed;
  if (Number.isInteger(raw.delay) && raw.delay >= 0 && raw.delay <= 2) base.delay = raw.delay;
  if (typeof raw.due === 'number' && Number.isFinite(raw.due) && raw.due >= 0) base.due = raw.due;
  if (Number.isInteger(raw.lastSeed) && raw.lastSeed >= 0 && raw.lastSeed <= 99999) base.lastSeed = raw.lastSeed;
  base.lab = Boolean(raw.lab);
  if (typeof raw.analogy === 'string' && IsleData.analogies[raw.analogy]) {
    base.analogy = raw.analogy === 'subtitle' ? 'exam' : raw.analogy;
  }
  if (raw.obLevel === 'L1' || raw.obLevel === 'L2' || raw.obLevel === 'L3') base.obLevel = raw.obLevel;
  if (typeof raw.quickProfile === 'string' && IsleData.quickProfiles.some(q => q.id === raw.quickProfile)) {
    base.quickProfile = raw.quickProfile;
  }
  if (raw.plan && typeof raw.plan === 'object' && Number.isInteger(raw.plan.startStage)) {
    const safeStage = Math.max(0, Math.min(STAGE_COUNT - 1, raw.plan.startStage));
    base.plan = Object.assign({}, raw.plan, { startStage: safeStage });
  }
  if (raw.routes && typeof raw.routes === 'object' && !Array.isArray(raw.routes)) {
    const cleanRoutes = {};
    Object.keys(raw.routes).forEach(k => {
      const r = raw.routes[k];
      if (r && Array.isArray(r.builds) && typeof r.speed === 'number' && typeof r.cost === 'number') {
        cleanRoutes[k] = { builds: r.builds.filter(b => typeof b === 'string'), speed: r.speed, cost: r.cost };
      }
    });
    base.routes = cleanRoutes;
  }
  if (Array.isArray(raw.coopBadges)) base.coopBadges = raw.coopBadges.filter(x => typeof x === 'string');
  if (Array.isArray(raw.ugcCreated)) base.ugcCreated = raw.ugcCreated.filter(x => typeof x === 'string');
  if (Array.isArray(raw.ugcSolved)) base.ugcSolved = raw.ugcSolved.filter(x => typeof x === 'string');
  // Seamless v2 -> v3 migration: returning users who already completed stages or had a plan count as onboarded.
  base.onboarded = Boolean(raw.onboarded || base.plan || base.done.some(Boolean));
  base.schemaVersion = PROFILE_SCHEMA_VERSION;
  return base;
}

let profile = createDefaultProfile();
try {
  const saved = !guest && JSON.parse(localStorage.getItem(storageKey));
  if (saved) profile = migrateProfile(saved);
} catch (err) {
  profile = createDefaultProfile();
}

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
  toastTimer = setTimeout(() => ($('#toast').className = ''), 2600);
}

let audio,
  muted = true;
function beep(notes = [392, 523, 659]) {
  if (muted) return;
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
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
      vol.gain.exponentialRampToValueAtTime(0.085, t + 0.01);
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

const count = () => profile.done.filter(Boolean).length;
const nextRecommendedIsland = () => {
  if (profile.plan && !profile.done[profile.plan.startStage]) return profile.plan.startStage;
  const todo = profile.done.findIndex(d => !d);
  return todo >= 0 ? todo : 0;
};

/* ==================== APP UI STATE ==================== */
const ui = {
  view: 'home', // 'home' | 'concepts' | 'map' | 'stage' | 'workshop' | 'profile'
  onboardingOpen: false,
  obStep: 0, // 0..1 (2-step concept-first onboarding!)
  obLevel: profile.obLevel || 'L1',
  theaterAct: 0, // 0..2
  heroSpot: 'orange',
  systemLineId: 'product',
  conceptFilter: 'A', // Progressive disclosure: default only Tier A (6 essential terms)
  workshopTab: 'sail', // 'sail' | 'coop' | 'lab' | 'ugc'
  obDetailOpen: false
};

// Onboarding form state (synced with Isle.recommendPlan)
let iv = {
  goal: (profile.plan && profile.plan.goal) || 'explain',
  backgrounds: profile.plan && profile.plan.backgrounds ? [...profile.plan.backgrounds] : ['ai_user'],
  minutes: (profile.plan && profile.plan.minutes) || 10,
  analogy: profile.analogy || 'subtitle',
  calib500: null,
  calib800: null
};

// Island Sandbox Stage State
const gifts = IsleData.islands.map(x => x.gift);
let limit = 500,
  stage = 0,
  pick = -1,
  model = 2,
  sample = 2,
  stake = 35,
  usedHelp = false,
  cfg = Isle.contract(profile.seed),
  seed = profile.seed,
  reason = -1;
let ledgerState = { rivalsUp: false, bucketPct: 41, reworkUp: false };
let opsMode = 'immunity';
let opsImmunity = 10800;
let passed = false,
  outcome = '',
  hint = false,
  attempts = 0,
  replayed = false,
  successTitle = '',
  revealed = false;

// Workshop State
let routeNum = 78109,
  hull = 1,
  parts = [],
  routeMsg = '',
  route = Isle.voyage(78109);
const delta = x => (x > 0 ? '+' + x : String(x));

let coop = {
  round: 1,
  r1Ms: 500,
  r1Cost: 5,
  r1Pick: -1,
  r1Checked: false,
  r2Probes: [],
  r2Checked: false,
  r3Stake: 35,
  r3MissingPick: -1,
  r3Checked: false,
  r4PayPick: -1,
  r4JitterPick: -1,
  r4Checked: false
};

let ugcActive = null,
  ugcPick = -1,
  ugcRes = null,
  ugcCodeOut = '',
  ugcErr = '';
let expression = 'x + 2',
  labPassed = false;

/* ==================== SINGLE UNIFIED CANVAS ANIMATION LOOP ==================== */
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let since = -2000,
  last = -1,
  raf = 0;

function getActiveCanvasSpec() {
  if (ui.onboardingOpen && ui.obStep === 0) {
    const act = IsleData.theaterActs[ui.theaterAct] || IsleData.theaterActs[0];
    return { el: $('#ob-theater-sea'), stageIdx: ui.theaterAct === 2 ? 2 : 0, opts: { focus: act.focus, highlightBot: act.highlightBot } };
  }
  if (ui.view === 'home') {
    const spot = IsleData.heroHotspots.find(h => h.id === ui.heroSpot) || IsleData.heroHotspots[1];
    return { el: $('#home-sea'), stageIdx: 0, opts: { focus: spot.focus, highlightBot: spot.bot } };
  }
  if (ui.view === 'concepts') {
    const act = IsleData.theaterActs[ui.theaterAct] || IsleData.theaterActs[0];
    return { el: $('#concept-sea'), stageIdx: ui.theaterAct === 2 ? 2 : 0, opts: { focus: act.focus, highlightBot: act.highlightBot } };
  }
  if (ui.view === 'stage') {
    let alertBot = -1;
    let highlightBot = -1;
    let focus = 'normal';
    let viz = null;
    if (stage === 0) {
      const d = Isle.deliver(model, limit);
      if (d.scores[0] === 0) alertBot = 0;
      else highlightBot = Isle.best(d.shares);
      viz = { kind: 'deadline', times: [Isle.modes[model].ms, 390, 240], limit: limit };
    } else if (stage === 1) {
      const d = Isle.probe(sample);
      if (replayed && !d.passed[1]) alertBot = 1;
      focus = 'lighthouse';
      viz = { kind: 'probe', probed: replayed, passed: d.passed };
    } else if (stage === 2) {
      const v = Isle.vote(stake);
      focus = revealed ? 'reward' : 'lighthouse';
      if (revealed) highlightBot = Isle.best(v.shares);
      viz = { kind: 'yuma', revealed: revealed, raw: v.raw, after: v.shares, stake: stake };
    } else if (stage === 4 && opsMode === 'immunity') {
      viz = { kind: 'shield', shielded: candidates.map(c => c.age < opsImmunity) };
    }
    return { el: $('#sea'), stageIdx: stage, opts: { focus: focus, highlightBot: highlightBot, alertBot: alertBot, viz: viz } };
  }
  return null;
}

function frame(t) {
  const spec = getActiveCanvasSpec();
  if (!spec || !spec.el) return;
  if (t - last > 62 || last < 0) {
    const ctx = spec.el.getContext('2d');
    if (ctx) {
      Archipelago.paint(
        ctx,
        reduced.matches ? 0 : t,
        reduced.matches ? 0 : Math.max(0, 1 - (t - since) / 560),
        spec.stageIdx,
        profile.done,
        spec.opts
      );
    }
    last = t;
  }
  if (!reduced.matches) raf = requestAnimationFrame(frame);
}

function redrawCanvas() {
  cancelAnimationFrame(raf);
  last = -1;
  frame(performance.now());
}
if (reduced && reduced.addEventListener) reduced.addEventListener('change', redrawCanvas);
else if (reduced && reduced.addListener) reduced.addListener(redrawCanvas);

/* ==================== HEADER & VIEW ROUTER ==================== */
function syncHeader() {
  const activeKey = ui.view === 'map' || ui.view === 'stage' ? 'adventure' : ui.view;
  document.querySelectorAll('[data-nav]').forEach(el => {
    const on = el.dataset.nav === activeKey;
    el.classList.toggle('active', on);
    if (on) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
  $('#earned').innerHTML = `${star} ${count()}/${STAGE_COUNT} · 档案`;
}

function renderActiveView() {
  const mapIds = {
    home: '#view-home',
    concepts: '#view-concepts',
    map: '#view-map',
    stage: '#view-stage',
    workshop: '#view-workshop',
    profile: '#view-profile'
  };
  Object.entries(mapIds).forEach(([k, sel]) => {
    const el = $(sel);
    if (el) el.hidden = ui.view !== k;
  });

  if (ui.view === 'home') renderHome();
  else if (ui.view === 'concepts') renderConcepts();
  else if (ui.view === 'map') renderMap();
  else if (ui.view === 'stage') renderStage();
  else if (ui.view === 'workshop') renderWorkshop();
  else if (ui.view === 'profile') renderProfile();

  renderOnboarding();
  syncHeader();
  redrawCanvas();
}

let syncingHash = false;

function buildRouteHash() {
  if (ui.view === 'home') return '#home';
  if (ui.view === 'concepts') return '#concepts';
  if (ui.view === 'map') return '#map';
  if (ui.view === 'stage') return '#island/' + (stage + 1);
  if (ui.view === 'workshop') return '#workshop/' + (ui.workshopTab || 'sail');
  if (ui.view === 'profile') return '#profile';
  return '#home';
}

function syncRouteHash(replace) {
  try {
    const nextHash = buildRouteHash();
    if (location.hash === nextHash) return;
    syncingHash = true;
    if (replace && window.history && typeof window.history.replaceState === 'function') {
      window.history.replaceState(null, '', location.pathname + location.search + nextHash);
    } else {
      location.hash = nextHash;
    }
    setTimeout(function () {
      syncingHash = false;
    }, 0);
  } catch (err) {
    syncingHash = false;
  }
}

function applyHashRoute(hashStr) {
  const clean = String(hashStr || '').replace(/^#\/?/, '').trim();
  if (!clean || clean === 'home') {
    navigate('home', { scroll: true, pushHash: false });
    return true;
  }
  if (clean === 'concepts' || clean === 'map' || clean === 'profile') {
    navigate(clean, { scroll: true, pushHash: false });
    return true;
  }
  const isleMatch = /^island\/([1-6])$/.exec(clean);
  if (isleMatch) {
    startIsland(Number(isleMatch[1]) - 1, profile.seed, { pushHash: false });
    return true;
  }
  const wsMatch = /^workshop(?:\/(sail|coop|lab|ugc))?$/.exec(clean);
  if (wsMatch) {
    ui.workshopTab = wsMatch[1] || 'sail';
    navigate('workshop', { scroll: true, pushHash: false });
    return true;
  }
  return false;
}

window.addEventListener('hashchange', function () {
  if (syncingHash) return;
  ui.onboardingOpen = false;
  applyHashRoute(location.hash);
});

function navigate(view, opts) {
  const scroll = !opts || opts.scroll !== false;
  const pushHash = !opts || opts.pushHash !== false;
  const replaceHash = Boolean(opts && opts.replaceHash);
  ui.view = view;
  closePopup();
  hideRefPopover(true);
  renderActiveView();
  if (pushHash) syncRouteHash(replaceHash);
  if (scroll) window.scrollTo({ top: 0, behavior: reduced.matches ? 'auto' : 'smooth' });
}

/* ==================== RUNTIME VERSION WATCHDOG (LONG-TERM ANTI-STALE) ==================== */
function renderUpdateBanner() {
  const bar = $('#update-banner');
  if (!bar) return;
  if (!pendingRemoteVersion || pendingRemoteVersion.buildId === dismissedBuildId) {
    bar.hidden = true;
    bar.innerHTML = '';
    return;
  }
  bar.hidden = false;
  bar.innerHTML = `<div class="wrap update-inner">
    <div><strong>✨ 发现矿工岛新版本 v${esc(pendingRemoteVersion.version)}</strong> · 当前页面为旧缓存（v${esc(
      APP_VERSION
    )}），刷新后即可体验最新功能，本地学习进度不会丢失。</div>
    <div class="update-acts">
      <button type="button" class="update-btn" data-act="apply-update">立即刷新到最新版</button>
      <button type="button" class="update-dismiss" data-act="dismiss-update">稍后再说</button>
    </div>
  </div>`;
}

function canAutoReloadFor(buildId) {
  try {
    const raw = sessionStorage.getItem(RELOAD_GUARD_KEY);
    if (!raw) return true;
    const prev = JSON.parse(raw);
    if (prev && prev.buildId === buildId && Date.now() - Number(prev.at || 0) < 30000) return false;
  } catch (err) {}
  return true;
}

function recordReloadGuard(buildId) {
  try {
    sessionStorage.setItem(RELOAD_GUARD_KEY, JSON.stringify({ buildId: buildId, at: Date.now() }));
  } catch (err) {}
}

function reloadToBuild(buildId) {
  save();
  recordReloadGuard(buildId);
  try {
    const nextParams = new URLSearchParams(location.search);
    nextParams.set('_v', buildId);
    const nextUrl = location.pathname + '?' + nextParams.toString() + buildRouteHash();
    location.replace(nextUrl);
  } catch (err) {
    location.reload();
  }
}

function checkForUpdates(opts) {
  const force = Boolean(opts && opts.force);
  const manual = Boolean(opts && opts.manual);
  if (!force && location.protocol !== 'http:' && location.protocol !== 'https:') {
    if (manual) toast('当前为离线本地文件模式（v' + APP_VERSION + '）');
    return;
  }
  if (!force && Date.now() - lastVersionCheck < 60000) return;
  if (typeof window.fetch !== 'function') return;
  lastVersionCheck = Date.now();

  const url = 'version.json?_=' + Date.now();
  fetch(url, { cache: 'no-store' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (data) {
      if (!data || typeof data.buildId !== 'string') return;
      if (data.buildId !== CURRENT_BUILD) {
        pendingRemoteVersion = {
          version: String(data.version || data.buildId.split('-')[0]),
          buildId: data.buildId,
          notes: String(data.notes || '')
        };
        if (manual) dismissedBuildId = '';
        // Smart silent upgrade ONLY during initial 3.5s before user has interacted (recovers stale cache/BFCache).
        if (!manual && !hasUserInteracted && Date.now() - BOOT_TS < 3500 && canAutoReloadFor(data.buildId)) {
          reloadToBuild(data.buildId);
          return;
        }
        renderUpdateBanner();
        if (manual) toast('发现新版本 v' + pendingRemoteVersion.version + '，可点击顶部横幅更新');
      } else if (manual) {
        toast('当前已是最新版本 v' + APP_VERSION + ' (' + CURRENT_BUILD + ')');
      }
    })
    .catch(function () {
      if (manual) toast('暂时无法连接版本检查接口，可稍后重试');
    });
}

document.addEventListener('visibilitychange', function () {
  if (document.visibilityState === 'visible') checkForUpdates({ force: false });
});
window.addEventListener('pageshow', function (ev) {
  if (ev && ev.persisted) checkForUpdates({ force: true });
});

/* ==================== OFFICIAL GUIDE REFERENCE HOVER CARD + FRAGMENT JUMP ==================== */
function getConcept(termName) {
  return IsleData.conceptByTerm[termName] || IsleData.concepts.find(x => x.term.indexOf(termName) >= 0) || null;
}

function refBtn(termName, label) {
  const c = getConcept(termName);
  if (!c || !c.ref) return '';
  const text = label || '原典';
  return `<a class="ref-btn" href="${esc(c.ref.url)}" target="_blank" rel="noopener noreferrer" data-ref="${esc(c.term)}" aria-label="查看 ${esc(
    c.term
  )} Bittensor 官方原典">📖 ${esc(text)} ↗</a>`;
}

let refShowTimer = null;
let refHideTimer = null;
let activeRefAnchor = null;
const isOfflineFile = location.protocol === 'file:';

function hideRefPopover(immediate) {
  clearTimeout(refShowTimer);
  clearTimeout(refHideTimer);
  const pop = $('#ref-popover');
  if (!pop) return;
  const doHide = function () {
    pop.hidden = true;
    activeRefAnchor = null;
  };
  if (immediate) doHide();
  else refHideTimer = setTimeout(doHide, 180);
}

function positionRefPopover(anchorEl) {
  const pop = $('#ref-popover');
  if (!pop || !anchorEl) return;
  const rect = anchorEl.getBoundingClientRect();
  const pw = pop.offsetWidth || 340;
  const ph = pop.offsetHeight || 200;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let left = rect.left + rect.width / 2 - pw / 2;
  left = Math.max(12, Math.min(vw - pw - 12, left));
  let top = rect.bottom + 10;
  if (top + ph > vh - 12 && rect.top - ph - 10 >= 12) {
    top = rect.top - ph - 10;
  } else if (top + ph > vh - 12) {
    top = Math.max(12, vh - ph - 12);
  }
  pop.style.left = Math.round(left) + 'px';
  pop.style.top = Math.round(top) + 'px';
}

function showRefPopover(anchorEl, termName, touchMode) {
  const c = getConcept(termName);
  const pop = $('#ref-popover');
  if (!c || !c.ref || !pop) return;
  clearTimeout(refHideTimer);
  activeRefAnchor = anchorEl;
  pop.innerHTML = `
    <div class="ref-pop-head">
      <span class="ref-pop-src">📖 ${esc(c.ref.source)}</span>
      <button type="button" class="plain" data-act="close-ref" aria-label="关闭原典卡" style="font-size:15px;padding:2px 6px">✕</button>
    </div>
    <div style="font-size:13px;font-weight:800;color:var(--ink);margin-bottom:6px">${esc(c.icon || '')} ${esc(c.plainTitle)} · <span class="term-sub">${esc(
      c.term
    )}</span></div>
    <blockquote class="ref-pop-quote">“${esc(c.ref.quote)}”</blockquote>
    <p class="ref-pop-zh">${esc(c.ref.zhNote)}</p>
    <div class="ref-pop-foot">
      <span>${isOfflineFile ? '离线内置原文 · 跳转需联网' : '节选：' + esc(c.ref.section)}</span>
      <a class="ref-pop-link" href="${esc(c.ref.url)}" target="_blank" rel="noopener noreferrer">${touchMode ? '跳转官方片段 ↗' : '直达原文片段 ↗'}</a>
    </div>`;
  pop.hidden = false;
  positionRefPopover(anchorEl);
}

(function bindRefPopoverEvents() {
  const pop = $('#ref-popover');
  if (!pop) return;
  document.addEventListener('mouseover', function (e) {
    const a = e.target.closest && e.target.closest('a.ref-btn[data-ref]');
    if (!a) return;
    clearTimeout(refHideTimer);
    clearTimeout(refShowTimer);
    refShowTimer = setTimeout(function () {
      showRefPopover(a, a.dataset.ref, false);
    }, 100);
  });
  document.addEventListener('mouseout', function (e) {
    const a = e.target.closest && e.target.closest('a.ref-btn[data-ref]');
    if (!a) return;
    const to = e.relatedTarget;
    if (to && (to === pop || pop.contains(to))) return;
    hideRefPopover(false);
  });
  document.addEventListener('focusin', function (e) {
    const a = e.target.closest && e.target.closest('a.ref-btn[data-ref]');
    if (!a) return;
    showRefPopover(a, a.dataset.ref, false);
  });
  document.addEventListener('focusout', function (e) {
    const a = e.target.closest && e.target.closest('a.ref-btn[data-ref]');
    if (!a) return;
    const to = e.relatedTarget;
    if (to && pop.contains(to)) return;
    hideRefPopover(false);
  });
  pop.addEventListener('mouseenter', function () {
    clearTimeout(refHideTimer);
  });
  pop.addEventListener('mouseleave', function () {
    hideRefPopover(false);
  });
  document.addEventListener('click', function (e) {
    const a = e.target.closest && e.target.closest('a.ref-btn[data-ref]');
    if (a) {
      const noHover = window.matchMedia && window.matchMedia('(hover: none)').matches;
      if (noHover && activeRefAnchor !== a) {
        e.preventDefault();
        showRefPopover(a, a.dataset.ref, true);
      }
      return;
    }
    if (!pop.hidden && !pop.contains(e.target)) hideRefPopover(true);
  });
  window.addEventListener('scroll', function () {
    if (activeRefAnchor && !pop.hidden) positionRefPopover(activeRefAnchor);
  }, { passive: true });
})();

function scenarioOptionsForCurrentLevel() {
  const lv = IsleData.onboardingLevels.find(x => x.id === ui.obLevel) || IsleData.onboardingLevels[0];
  return lv.scenarios.map(id => IsleData.analogies[id]).filter(Boolean);
}

/* ==================== VIEW 1: LESS-IS-MORE MINIMALIST HOME (欢迎港) ==================== */
function renderHome() {
  const doneCnt = count();
  const nextIdx = nextRecommendedIsland();
  const nextIsle = IsleData.islands[nextIdx];
  const isReturning = profile.onboarded || doneCnt > 0;
  const spot = IsleData.heroHotspots.find(h => h.id === ui.heroSpot) || IsleData.heroHotspots[1];

  const primaryCta =
    doneCnt === STAGE_COUNT
      ? `<button class="cta" data-act="nav" data-v="workshop">${ico('flag')} 进入实战工坊</button>`
      : isReturning
      ? `<button class="cta" data-act="enter-island" data-v="${nextIdx}">${ico('play')} 继续：${nextIsle.code} ${esc(nextIsle.port)}</button>`
      : `<button class="cta" data-act="open-onboarding">${ico('play')} 30 秒认识概念并出发</button>`;

  $('#view-home').innerHTML = `
    <div class="hero-minimal">
      <h1 class="hero-title">用一座像素岛，<span style="white-space:nowrap">3 分钟看懂 <em>Bittensor</em></span></h1>

      <div class="surface hero-stage">
        <div class="hero-world">
          <canvas id="home-sea" width="360" height="204" aria-label="矿工岛互动像素海域：点击灯塔与小机器人探索概念"></canvas>
          ${IsleData.heroHotspots
            .map(
              h => `<button class="hotspot ${h.id === 'lighthouse' ? 'tower-spot' : ''} ${
                ui.heroSpot === h.id ? 'active' : ''
              }" style="left:${h.left}%;top:${h.top}%" data-act="hero-spot" data-v="${h.id}" aria-pressed="${ui.heroSpot === h.id}">${
                h.label
              }</button>`
            )
            .join('')}
        </div>
        <div class="hero-bubble" aria-live="polite">
          <div class="hero-bubble-head">
            <div class="hero-bubble-title">
              <strong>${esc(spot.plainTitle)}</strong>
              <span class="term-sub">${esc(spot.term)}</span>
              ${refBtn(spot.term, '官方原典')}
            </div>
            <small>👆 点画布角色探索</small>
          </div>
          <p>${esc(spot.say)}</p>
        </div>
      </div>

      <div class="hero-actions">
        ${primaryCta}
        <button class="secondary" data-act="nav" data-v="map">${ico('map')} 直接逛 6 座岛</button>
        <button class="ghost-btn" data-act="nav" data-v="concepts">${ico('book')} 概念启蒙</button>
      </div>
      <div class="hero-subline">
        ${
          isReturning
            ? `<span>✦ 已点亮 <strong>${doneCnt} / ${STAGE_COUNT}</strong> 座岛</span> · <button class="ghost-btn" style="padding:2px 6px;font-size:13px" data-act="open-onboarding">重温 30 秒引导</button>`
            : `<span>🛡️ 离线免费 · 无需钱包与编程 · 悬浮「📖 原典」可看 Bittensor 官方原文</span>`
        }
      </div>
    </div>`;
}

/* ==================== SHARED COMPONENT: CONCISE 3-ACT CONCEPT THEATER ==================== */
function renderTheaterMarkup(canvasId) {
  const act = IsleData.theaterActs[ui.theaterAct] || IsleData.theaterActs[0];
  const lens = IsleData.analogies[profile.analogy] || IsleData.analogies.exam;
  return `
    <div class="theater">
      <div>
        <div class="theater-canvas-box">
          <canvas id="${canvasId}" width="360" height="204" aria-label="基础概念三幕联动动画画布"></canvas>
        </div>
        <div class="theater-acts" role="tablist" aria-label="概念小剧场幕次">
          ${IsleData.theaterActs
            .map(
              (a, i) =>
                `<button class="act-btn" data-act="theater-act" data-v="${i}" aria-pressed="${ui.theaterAct === i}">${esc(a.stepLabel)}</button>`
            )
            .join('')}
        </div>
      </div>
      <div class="theater-copy">
        <span class="pill-tag">${esc(act.plainTitle)}</span>
        <h3>${esc(act.title)}</h3>
        <p>${esc(act.body)}</p>
        <div class="theater-analogy">
          <strong>${esc(lens.icon || '📝')} ${esc(lens.short)}：</strong>${esc(act.byAnalogy[profile.analogy] || act.byAnalogy.exam)}
        </div>
        <div class="term-strip">
          ${act.terms
            .map(t => {
              const c = getConcept(t);
              return `<span class="inline" style="gap:4px"><span class="term-sub">${esc(c ? c.term : t)}</span>${refBtn(t, '原典')}</span>`;
            })
            .join('')}
        </div>
      </div>
    </div>`;
}

/* ==================== 2-STEP CONCEPT-FIRST ONBOARDING (<= 3 SCENARIOS PER LEVEL) ==================== */
function renderOnboarding() {
  const shell = $('#onboarding-shell');
  document.body.classList.toggle('ob-open', ui.onboardingOpen);
  if (!ui.onboardingOpen) {
    shell.hidden = true;
    shell.innerHTML = '';
    return;
  }
  shell.hidden = false;
  hideRefPopover(true);
  const step = ui.obStep;
  const activeLv = IsleData.onboardingLevels.find(x => x.id === ui.obLevel) || IsleData.onboardingLevels[0];
  const levelScenarios = activeLv.scenarios.map(id => IsleData.analogies[id]).filter(Boolean);
  if (!activeLv.scenarios.includes(iv.analogy)) {
    iv.analogy = activeLv.defaultScenario;
    profile.analogy = iv.analogy;
  }
  const lens = IsleData.analogies[iv.analogy] || levelScenarios[0];
  const plan = Isle.recommendPlan(iv);
  const startIsle = IsleData.islands[plan.startStage];

  let bodyHtml = '';
  let footerHtml = '';

  if (step === 0) {
    // STEP 1: CONCEPT ENLIGHTENMENT FIRST! (Plain-first -> Professional term -> Official Ref button)
    bodyHtml = `
      <div class="guide-speech">
        <img src="${portraits[0]}" alt="">
        <div>
          <h2>先花 15 秒，认识岛上 3 位核心主角</h2>
          <p>通俗一眼看懂；鼠标移到「📖 原典」可浮现官方指南原文，点击直达原文片段。</p>
        </div>
      </div>
      <div class="starter-grid">
        ${IsleData.starterConceptTerms
          .map(termKey => {
            const c = getConcept(termKey);
            return `<div class="starter-card">
              <div class="starter-icon">${esc(c.icon)}</div>
              <div class="starter-plain">${esc(c.plainTitle)}</div>
              <div class="starter-term-row">
                <span class="term-sub">${esc(c.term)}</span>
                ${refBtn(c.term, '原典')}
              </div>
              <p class="starter-desc">${esc(c.plain)}</p>
            </div>`;
          })
          .join('')}
      </div>
      <div class="theater-canvas-box" style="max-width:340px;margin:10px auto 0">
        <canvas id="ob-theater-sea" width="360" height="204"></canvas>
      </div>
      <div class="theater-acts">
        ${IsleData.theaterActs
          .map(
            (a, i) =>
              `<button class="act-btn" data-act="theater-act" data-v="${i}" aria-pressed="${ui.theaterAct === i}">${esc(a.stepLabel)}</button>`
          )
          .join('')}
      </div>`;
    footerHtml = `
      <button class="ghost-btn" data-act="ob-skip">跳过，直接逛岛</button>
      <button class="cta" data-act="ob-next">下一步：选你的熟悉场景 ${ico('arrow')}</button>`;
  } else {
    // STEP 2: STRICTLY <= 3 CURATED SCENARIOS PER LEVEL -> DIRECT DEPARTURE!
    bodyHtml = `
      <div class="guide-speech">
        <img src="${portraits[0]}" alt="">
        <div>
          <h2>选你的级别，挑 1 个最顺手的场景</h2>
          <p>每个级别只精留 3 个准确类比，选完立刻启航。</p>
        </div>
      </div>
      <div class="level-tabs" role="radiogroup" aria-label="选择你的熟悉程度">
        ${IsleData.onboardingLevels
          .map(
            lv => `<button class="level-tab" data-act="ob-level" data-v="${lv.id}" aria-pressed="${ui.obLevel === lv.id}">
              <strong>${esc(lv.icon)} ${esc(lv.title)}</strong>
              <small>${esc(lv.short)}</small>
            </button>`
          )
          .join('')}
      </div>
      <div class="quick-grid" aria-label="本级别专属 3 个场景">
        ${levelScenarios
          .map(
            sc => `<button class="quick-card" data-act="iv-analogy" data-v="${sc.id}" aria-pressed="${iv.analogy === sc.id}">
              <div class="quick-card-head"><span style="font-size:24px">${esc(sc.icon)}</span>${
              iv.analogy === sc.id ? '<span class="pill-tag sun">已选</span>' : ''
            }</div>
              <h3>${esc(sc.name)}</h3>
              <p>${esc(sc.hook)}</p>
            </button>`
          )
          .join('')}
      </div>
      <div class="analogy-preview">
        <strong>${esc(lens.icon)} ${esc(lens.name)}映射</strong>
        <p>${esc(lens.map)}</p>
        <small>${esc(lens.limit)}</small>
      </div>
      <div class="row" style="margin-top:14px">
        <button class="cta" style="flex:1" data-act="ob-finish" data-v="start">${ico('play')} 出发登岛：${startIsle.code} ${esc(startIsle.port)}（${esc(
          startIsle.title
        )}）</button>
        <button class="secondary" data-act="ob-finish" data-v="map">${ico('map')} 先逛 6 座岛</button>
      </div>
      <div class="row" style="margin-top:8px;justify-content:center">
        <button class="ghost-btn" data-act="open-calibration">老手？测一题直接跳级 ${ico('arrow')}</button>
      </div>`;
    footerHtml = `
      <button class="secondary" data-act="ob-prev">${ico('back')} 回看 3 位主角</button>
      <button class="ghost-btn" data-act="ob-skip">退出引导</button>`;
  }

  shell.innerHTML = `
    <div class="ob-frame">
      <div class="ob-top">
        <div class="inline">
          <img src="${portraits[0]}" alt="" style="width:30px">
          <strong>矿工岛 · 30 秒启蒙</strong>
          <span class="pill-tag">第 ${step + 1} / 2 步</span>
        </div>
        <div class="ob-dots" aria-hidden="true">
          ${[0, 1].map(i => `<span class="ob-dot ${i < step ? 'done' : i === step ? 'active' : ''}"></span>`).join('')}
        </div>
        <button class="sm" data-act="ob-skip">${ico('close')} 退出</button>
      </div>
      <div class="ob-card">
        ${bodyHtml}
        <div class="ob-footer">${footerHtml}</div>
      </div>
    </div>`;
}

/* ==================== VIEW 2: CONCEPT HUB (通俗在前 · 专业在后 · 原典悬浮卡) ==================== */
function renderConcepts() {
  const curScenarios = scenarioOptionsForCurrentLevel();
  const selectHtml = `<select class="analogy-select" id="concept-analogy" aria-label="切换本级别场景">${curScenarios
    .map(v => `<option value="${v.id}" ${v.id === profile.analogy ? 'selected' : ''}>${v.icon} ${v.short}</option>`)
    .join('')}</select>`;

  const activeLine = IsleData.systemLines.find(l => l.id === ui.systemLineId) || IsleData.systemLines[0];
  const tiers = [
    ['A', '入门必知 A (6)'],
    ['B', '权重共识 B (6)'],
    ['C', '链上状态 C (6)'],
    ['D', '专业进阶 D (4)'],
    ['E', '深水研究 E (2)'],
    ['ALL', '全部 24 词']
  ];
  const list = ui.conceptFilter === 'ALL' ? IsleData.concepts : IsleData.concepts.filter(c => c.tier === ui.conceptFilter);

  $('#view-concepts').innerHTML = `
    <div class="page-head">
      <div>
        <h1>概念启蒙</h1>
        <p>通俗白话在前，专业术语在后；鼠标移到「📖 原典」浮现官方原文，点击直达对应文章片段。</p>
      </div>
      <div class="inline">${selectHtml}<button class="sm" data-act="open-onboarding">${ico('compass')} 切换级别/场景</button></div>
    </div>

    <section class="section-block">
      <div class="block-title">
        <h2>① 核心概念卡（先看 A 级 6 个就够用）</h2>
        <span>悬浮「📖 原典」读官方指南原文 · 点击跳转片段</span>
      </div>
      <div class="chips">
        ${tiers
          .map(([k, label]) => `<button class="chip" data-act="concept-tier" data-v="${k}" aria-pressed="${ui.conceptFilter === k}">${label}</button>`)
          .join('')}
      </div>
      <div class="concept-grid">
        ${list
          .map(
            c => `<div class="concept-card">
              <div class="concept-plain-row">
                <span class="c-ico">${esc(c.icon || '💡')}</span>
                <strong>${esc(c.plainTitle)}</strong>
              </div>
              <div class="concept-term-line">
                <span class="term-sub">${esc(c.term)}</span>
                ${refBtn(c.term, '原典')}
              </div>
              <p>${esc(c.plain)}</p>
              <details><summary>防误解自测</summary><p style="margin-top:4px">${esc(c.check)}</p></details>
            </div>`
          )
          .join('')}
      </div>
    </section>

    <section class="section-block">
      <div class="block-title">
        <h2>② 30 秒互动图解 · 一眼看懂怎么转</h2>
        <span>点击 3 个图标切换画面</span>
      </div>
      ${renderTheaterMarkup('concept-sea')}
    </section>

    <section class="section-block">
      <div class="block-title">
        <h2>③ 系统四线图与真实子网对照</h2>
        <span>点选一条线查看流程</span>
      </div>
      <div class="line-tabs">
        ${IsleData.systemLines
          .map(
            l =>
              `<button class="line-tab" data-act="sys-line" data-v="${l.id}" aria-pressed="${ui.systemLineId === l.id}">${esc(l.icon)} ${esc(
                l.name
              )}</button>`
          )
          .join('')}
      </div>
      <div class="card-box">
        <div class="flow-rail">
          ${activeLine.steps.map(s => `<span class="flow-node">${esc(s)}</span>`).join('<span class="flow-arrow">→</span>')}
        </div>
        <p>${esc(activeLine.note)}</p>
        <p class="fine"><strong>⚠ ${esc(activeLine.trap)}</strong></p>
      </div>
      <details class="ob-details" style="margin-top:12px">
        <summary>展开查看：三大真实子网（Chutes / Synth / Affine）与七层非资金回报</summary>
        <div class="subnet-grid" style="margin-top:10px">
          ${IsleData.realSubnets
            .map(
              s => `<div class="card-box">
                <span class="pill-tag sun" style="margin-bottom:6px">${esc(s.tag)}</span>
                <h4>${esc(s.name)}</h4>
                <p>${esc(s.delivery)}</p>
                <p class="fine"><strong>陷阱：</strong>${esc(s.trap)}</p>
                <p class="fine">${s.links.map(([t, u]) => ext(u, t)).join(' · ')}</p>
              </div>`
            )
            .join('')}
        </div>
        <div class="subnet-grid" style="margin-top:10px">
          ${IsleData.rewards
            .map(r => `<div class="card-box"><h4>${esc(r.level)}</h4><p class="fine">${esc(r.value)}</p></div>`)
            .join('')}
        </div>
      </details>
    </section>

    <div class="bridge-banner">
      <div>
        <h3>概念已经清晰，去岛上亲手拨动规则吧！</h3>
        <p>直接看画布动画演义因果，试错零压力。</p>
      </div>
      <div class="inline">
        <button class="cta" data-act="enter-island" data-v="${nextRecommendedIsland()}">${ico('play')} 登岛：${IsleData.islands[nextRecommendedIsland()].code} ${esc(IsleData.islands[nextRecommendedIsland()].port)}</button>
        <button class="secondary" data-act="nav" data-v="map">${ico('map')} 全部 6 座岛</button>
      </div>
    </div>`;

  const sel = $('#concept-analogy');
  if (sel) {
    sel.onchange = () => {
      profile.analogy = sel.value;
      iv.analogy = sel.value;
      save();
      renderConcepts();
      redrawCanvas();
      toast('已切换场景：' + IsleData.analogies[profile.analogy].name);
    };
  }
}

/* ==================== VIEW 3A: ISLAND WORLD MAP (群岛总览) ==================== */
function renderMap() {
  const recIdx = nextRecommendedIsland();
  const lens = IsleData.analogies[profile.analogy] || IsleData.analogies.exam;

  $('#view-map').innerHTML = `
    <div class="page-head">
      <div>
        <h1>智能群岛 · 6 座互动岛</h1>
        <p>每座岛 1 个核心直觉，亲手拨动规则开关，点亮即可收集纪念物。</p>
      </div>
      <div class="inline">
        <span class="pill-tag sun">${esc(lens.icon || '📝')} ${esc(lens.short)}</span>
        <button class="sm" data-act="open-onboarding">${ico('compass')} 换级别 / 场景</button>
      </div>
    </div>

    <div class="souvenir-bar">
      <div class="inline">
        <strong>纪念物（${count()} / ${STAGE_COUNT}）</strong>
        <div class="souvenir-list">
          ${IsleData.islands
            .map((isle, i) => `<span class="souvenir-chip ${profile.done[i] ? 'lit' : ''}">${profile.done[i] ? esc(isle.icon) + ' ' : '○ '}${esc(isle.gift)}</span>`)
            .join('')}
        </div>
      </div>
      <button class="ghost-btn" data-act="nav" data-v="concepts">概念启蒙 ${ico('arrow')}</button>
    </div>

    <div class="island-grid">
      ${IsleData.islands
        .map((isle, i) => {
          const isDone = profile.done[i];
          const isRec = i === recIdx && !isDone;
          const badge = isDone
            ? `<span class="pill-tag">${ico('tick')} 已点亮</span>`
            : isRec
            ? `<span class="pill-tag sun">✨ 推荐</span>`
            : `<span class="pill-tag navy">自由进</span>`;
          return `<button class="island-card ${isRec ? 'recommended' : ''} ${isDone ? 'done' : ''}" data-act="enter-island" data-v="${i}">
            <div class="island-head">
              <span class="island-code">${esc(isle.icon || '🏝️')} 岛 ${isle.code} · ${esc(isle.port)}</span>
              ${badge}
            </div>
            <h3>${esc(isle.title)}</h3>
            <p class="island-hook">${esc(isle.hook)}</p>
            <div class="island-meta">
              <span>扮演 <strong>${esc(isle.role)}</strong> · ${esc(isle.duration)}</span>
              <span>纪念：${esc(isle.gift)}</span>
            </div>
          </button>`;
        })
        .join('')}
    </div>

    <div class="bridge-banner">
      <div>
        <h3>还想继续玩？去实战工坊改装矿机或共创挑战</h3>
        <p>航线改造赛 · 三人合作沙盘 · Python 矿工体验 · 错题变关卡</p>
      </div>
      <div class="inline">
        <button class="secondary" data-act="ws-open" data-v="sail">${ico('flag')} 实战工坊</button>
        <button class="ghost-btn" data-act="nav" data-v="profile">成长档案 ${ico('arrow')}</button>
      </div>
    </div>`;
}

/* ==================== VIEW 3B: SINGLE ISLAND SANDBOX STAGE ==================== */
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

function startIsland(i, number = profile.seed, navOpts) {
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
  navigate('stage', navOpts);
}

function renderStage() {
  const isle = IsleData.islands[stage];
  const curScenarios = scenarioOptionsForCurrentLevel();
  const selectHtml = `<select class="analogy-select" id="stage-analogy" aria-label="切换本级别场景">${curScenarios
    .map(v => `<option value="${v.id}" ${v.id === profile.analogy ? 'selected' : ''}>${v.icon} ${v.short}</option>`)
    .join('')}</select>`;

  $('#view-stage').innerHTML = `
    <div class="stage-bar">
      <div class="stage-crumb">
        <button class="back-btn" data-act="nav" data-v="map">${ico('back')} 群岛地图</button>
        <strong>${esc(isle.icon || '🏝️')} 岛 ${isle.code} · ${esc(isle.port)}</strong>
        <div class="stage-dots" aria-label="快速切换岛屿">
          ${IsleData.islands
            .map(
              (x, i) =>
                `<button class="stage-dot ${stage === i ? 'current' : ''} ${profile.done[i] ? 'done' : ''}" data-act="enter-island" data-v="${i}" title="${
                  x.code
                } ${x.port} · ${x.title}" ${stage === i ? 'aria-current="step"' : ''}>${profile.done[i] ? ico('tick') : i + 1}</button>`
            )
            .join('')}
        </div>
      </div>
      <div class="inline">${selectHtml}</div>
    </div>

    <div class="game">
      <div class="console">
        <div class="world" id="world">
          <canvas id="sea" width="360" height="204" aria-label="小橘、薄荷和葡萄三个矿工岛，经由线路向验证灯塔交付结果。"></canvas>
          <span class="location" id="location"></span>
          <button class="replay" data-act="replay">${ico('undo')}重置本岛</button>
          <button class="lighthouse" data-act="term" data-v="Validator 验证者" aria-label="认识验证者灯塔">🗼 验证灯塔</button>
          <div id="nameplates"></div>
        </div>
        <div class="telemetry">
          <div class="readline"><strong id="meter-title"></strong><button class="plain link" data-act="math">怎么算的 ${ico('info')}</button></div>
          <div id="meters"></div>
          <div id="evidence"></div>
        </div>
      </div>
      <article id="mission" class="panel" aria-live="polite"></article>
    </div>`;

  const sel = $('#stage-analogy');
  if (sel) {
    sel.onchange = () => {
      profile.analogy = sel.value;
      iv.analogy = sel.value;
      save();
      panel();
      toast('已切换场景：' + (IsleData.analogies[profile.analogy] || IsleData.analogies.exam).name);
    };
  }
  board();
  panel();
}

function board() {
  if (!$('#meters')) return;
  let title,
    values,
    widths,
    labels,
    note = '',
    leader = -1,
    alertIdx = -1;

  if (stage === 0) {
    const d = Isle.deliver(model, limit);
    title = '本轮矿工奖励份额';
    values = d.shares.map(pct);
    widths = d.shares;
    labels = d.cards.map(c => `${c.hit}/10 题 · ${c.ms} ms`);
    if (d.scores[0] === 0) alertIdx = 0;
    note =
      limit === 800
        ? `宽松时限 800 ms · 小橘得 ${d.scores[0]} 分。全员按时交付时，准确率决定上限。`
        : limit === 300
        ? `极限时限 300 ms · 薄荷 390 ms 也超时出局！有效总分 ${d.total} 分，小橘占 ${values[0]}。`
        : model === 2
        ? '📡 当前状态：小橘的「深思芯」用时 760 ms，超出 500 ms 截止线 260 ms，整批计 0 分。'
        : `✨ 策略生效：小橘份额从 0% 跃升至 ${values[0]}（有效总分 ${d.total} 分）。`;
    leader = Isle.best(widths);
  } else if (stage === 1) {
    const d = Isle.probe(sample);
    title = '灯塔验证者的抽测记录';
    values = d.shares.map(pct);
    widths = d.shares;
    labels = d.passed.map((ok, i) => (ok ? `通过 · ${[400, 100, 300][i]} ms` : '未通过 · 100 ms'));
    if (replayed && !d.passed[1]) alertIdx = 1;
    note =
      chart(
        ['输入', ...colTitles, '应答'],
        d.inputs.map((x, k) => [x, ...d.answers[k], 2 * x]),
        d.inputs.length > 3
      ) + '<small>注：小橘实现为 <code>2 * x</code>，葡萄实现为 <code>x + x</code>，两种等价正确写法均获保护。</small>';
    leader = Isle.best(widths);
  } else if (stage === 2) {
    const v = Isle.vote(stake);
    title = revealed ? 'Yuma 裁剪后 · 矿工份额' : '未裁剪 · 原始加权对照';
    widths = revealed ? v.shares : v.raw;
    values = widths.map(pct);
    labels = widths.map((_, i) => (revealed ? `原占比 ${pct(v.raw[i])}` : `原始加权分 ${+(v.raw[i] * 100).toFixed(1)}`));
    if (revealed) {
      note = `每列共识上限依次为 ${v.caps.map(pct).join('、')}。薄荷的 100% 推荐权重${stake > 50 ? '被过半权益保留！' : '被压制到 ' + pct(v.caps[1]) + '。'}`;
      leader = Isle.best(widths);
    }
  } else if (stage === 3) {
    const L = Isle.ledgers({
      rivals: ledgerState.rivalsUp ? [10, 10] : [8, 7],
      minerPct: ledgerState.bucketPct,
      reworkCost: ledgerState.reworkUp ? 190 : 120
    });
    title = '四本账单对照 · 彼此独立';
    values = [pct(L.minerShare), `${L.earnedAlpha.toFixed(2)} α`, '未知'];
    widths = [L.minerShare, Math.min(1, L.earnedAlpha / 200), 0.12];
    labels = [`矿工桶份额 (${L.scores[0]}/${L.totalScore})`, `默认 ${L.minerPct}% 桶 · 1000 α 池`, `客户付 ${L.customerPay} 元给平台`];
    note = `<div class="ledger-grid">
      <div class="ledger-card"><strong>① 学习账</strong>能力星 <b>${count()} / ${STAGE_COUNT}</b>（仅教学记录，不可兑币）</div>
      <div class="ledger-card"><strong>② 任务表现账</strong>答对 <b>9/10</b> · 420 ms（对手 ${L.scores[1]}/${L.scores[2]} 分）</div>
      <div class="ledger-card"><strong>③ 协议分配账</strong><b>${L.earnedAlpha.toFixed(2)} α</b>（子网 Alpha ≠ TAO，不可直接折现）</div>
      <div class="ledger-card ${L.serviceMargin < 0 ? 'warn' : ''}"><strong>④ 客户商业账</strong>客户 100 元归平台；模拟服务净余 <b>${
      L.serviceMargin >= 0 ? '+' + L.serviceMargin : L.serviceMargin
    }</b>（收600 − 算力360 − 返工${L.reworkCost} − 支持80）</div>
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
      title = '港务泊位 · SN21 历史条件虚构候选';
      values = candidates.map(x => x.score + ' 分');
      widths = candidates.map(x => x.score / 5);
      labels = candidates.map(c => '已驻港 ' + c.age.toLocaleString('en-US') + ' 块');
      note = `SN21 历史参数 · 2026-09-07 · 区块 9,016,260 · 256/256 满员 · 当前测试保护期 ${opsImmunity.toLocaleString('en-US')} 块`;
    }
  } else {
    const isLower = cfg.dir === 'lower';
    title = passed ? '新合约 · 有效表现' : isLower ? '新合约 · 预测误差（越低越好 ↓）' : '新合约 · 预计正确数（越高越好 ↑）';
    widths = cfg.opts.map((o, i) => {
      if (passed && !cfg.feasible[i]) return 0;
      return isLower ? Math.max(0.15, (6 - o.metric) / 6) : o.metric / 10;
    });
    values = cfg.opts.map((o, i) => (passed && !cfg.feasible[i] ? '超限' : isLower ? `误差 ${o.metric}` : `${o.metric}/10`));
    labels = cfg.opts.map(o => `${o.ms} ms · ${o.cost} 点`);
    note = isLower
      ? '⚠ 评分方向已反转：本题如 Synth CRPS 指标，误差越低越好！先筛时限与预算，再选最小误差。'
      : '切换新合约编号会随机出现「高分优先 ↑」与「低误差优先 ↓」两种真实子网风格。';
    if (passed) leader = cfg.winner;
  }

  $('#location').textContent = ['新手港', '验算湾', '共识海峡', '四账港湾', '满员港 · SN21', '远航区 · ' + seed][stage];
  $('#nameplates').innerHTML = names
    .map(
      (n, i) =>
        `<span class="plate ${stage === 0 && i === 0 ? 'own' : ''} ${passed && leader === i ? 'won' : ''} ${
          alertIdx === i ? 'alert' : ''
        }">${leader === i && alertIdx !== i ? star : ''}${n}${stage === 0 && i === 0 ? ' · 你' : ''}${
          alertIdx === i ? ' · 0%' : ''
        }</span>`
    )
    .join('');
  $('#meter-title').textContent = title;
  const meterHeads =
    stage === 3
      ? [`${ico('medium')} 桶份额`, `${ico('coin')} 协议账`, `${ico('shield')} 现金账`]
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
  '先划掉超过当前截止线的核心芯片；在能按时送达的方案里，谁答对的题最多？',
  '2、4、6 都在公开样例里。试着发一个 7 或 11，再对照左侧记录看看谁的输出不是 2 倍。',
  '按列单独算上限：支持薄荷 100% 的只有 C（35% 不足 50%），加上 B 的 30% 才有 65% 支持至少 20%。',
  '把四张账本分开看：学习星不兑币、Alpha 不等于 TAO、客户给平台的钱没有分账协议就不能推算矿工现金。',
  '保护期边界：经过区块 < 保护期才受保护（等于 10,800 时保护刚好结束）；快照排查则看谁请求和格式全过、仅因本轮未结算。',
  '第一步先筛掉超时或超预算的机器（等于上限仍合格），第二步务必确认本题是「越高越好 ↑」还是「误差越低越好 ↓」！'
];

const btn = (action, label, cls = 'cta', value = '', disabled = false) =>
  `<button type="button" class="${cls}" data-act="${action}" data-v="${value}" ${disabled ? 'disabled' : ''}>${label}</button>`;

const actionCards = (list, act = 'pick', selected = pick, compact = false) =>
  `<div class="choices ${compact ? 'compact' : ''}">${list
    .map(
      (item, i) =>
        `<button class="option" data-act="${act}" data-v="${i}" aria-pressed="${selected === i}"><div class="opt-main">${item}</div><span class="sel-badge">${
          selected === i ? '已选中' : '选择'
        }</span></button>`
    )
    .join('')}</div>`;

const botCards = (extra = []) =>
  actionCards(names.map((n, i) => `${face(i)}<div class="opt-copy"><strong>${n}</strong>${extra[i] || ''}</div>`), 'pick', pick, true);
const ruleBox = (s, icon = 'book', reverse = false) => `<div class="rule ${reverse ? 'reverse' : ''}">${ico(icon)} ${s}</div>`;
const promptTxt = s => `<p class="prompt">${s}</p>`;
const introTxt = s => `<p class="intro">${s}</p>`;

function explainBox() {
  if (!outcome) return '';
  return `<div class="feedback ${passed ? 'good' : ''}"><h3>${passed ? star + successTitle : '📡 实验观测结果'}</h3>${outcome}</div>`;
}

function panel() {
  if (!$('#mission')) return;
  const isle = IsleData.islands[stage];
  const lens = IsleData.analogies[profile.analogy] || IsleData.analogies.exam;
  let title,
    content = '',
    task = '',
    extra = '';

  const chipBar = items =>
    `<div class="constraint-strip">${items
      .map(it => `<span class="c-chip ${it.cls || ''}">${it.text}</span>`)
      .join('')}</div>`;

  const termBar = `<div class="term-strip">${isle.terms
    .map(t => {
      const c = getConcept(t);
      const label = c ? `${c.icon || '💡'} ${c.plainTitle} · ${c.term.split(' ')[0]}` : t;
      return `<span class="inline" style="gap:4px"><button class="term-pill" data-act="term" data-v="${esc(t)}">${esc(label)}</button>${refBtn(
        t,
        '原典'
      )}</span>`;
    })
    .join('')}</div>`;

  if (stage === 0) {
    title = limit === 800 ? '放宽到 800 ms，冠军反转了吗？' : limit === 300 ? '压紧到 300 ms，谁还活着？' : '10 题全对，为何直接计 0 分？';
    content =
      chipBar([
        { text: `⏱ 截单 ≤ ${limit} ms`, cls: limit === 300 ? 'warn' : '' },
        { text: '🎯 按时看答对题数', cls: 'good' },
        { text: '⚡ 超时整批 = 0 分', cls: 'warn' }
      ]) +
      (limit === 500
        ? introTxt(isle.brief) +
          termBar +
          `<div class="analogy-note"><strong>${esc(lens.icon || '📝')} ${esc(lens.name)}：</strong>${esc(lens.hook)}<small>${esc(lens.limit)}</small></div>`
        : introTxt(limit === 800 ? '截单线放宽到 800 ms，给小橘换芯试试看！' : '压到 300 ms，留意对手薄荷（390 ms）也会超时出局！'));

    const coreMeta = [
      { label: '⚡ 闪电芯', icon: 'fast' },
      { label: '⚖️ 均衡芯', icon: 'medium' },
      { label: '🧠 深思芯', icon: 'deep' }
    ];
    task =
      promptTxt('🔧 为小橘选一块 AI 芯片') +
      actionCards(
        Isle.modes.map(
          (m, i) =>
            `${ico(coreMeta[i].icon)}<div class="opt-copy"><strong>${coreMeta[i].label}</strong><div class="spec-bars"><span class="spec-pill">${
              m.hit
            }/10 题</span><span class="spec-pill ${m.ms > limit ? 'warn' : ''}">${m.ms} ms${m.ms > limit ? ' · 超时' : ''}</span></div></div>`
        )
      ) +
      `<div class="actionbar">${btn('run', ico('play') + '装配并启动交付', 'cta', '', pick === -1)}</div>`;

    if (passed) {
      extra =
        limit === 500
          ? btn('relax', '试 800 ms 反转', 'secondary') + btn('tighten', '试 300 ms 极限', 'secondary')
          : btn('replay', '回到 500 ms', 'secondary');
    }
  } else if (stage === 1) {
    title = '最快的矿工，其实只会背题？';
    content =
      chipBar([
        { text: '📋 公开样例：2 · 4 · 6' },
        { text: '✖️ 规则：返回 2 × x', cls: 'good' },
        { text: '🛡️ 2*x 与 x+x 均合格' }
      ]) +
      introTxt(isle.brief) +
      termBar;
    task =
      `<label class="prompt inline" for="sample">🔭 灯塔抽测仪 · 发出 1–99 新整数</label>
      <form id="probe" class="sampler"><input type="number" id="sample" min="1" max="99" required step="1" value="${replayed ? sample : 7}">${btn(
        'random',
        '随机新数',
        'sm'
      )}<button type="submit">发射抽测光束</button></form>` +
      (replayed
        ? promptTxt('对照左侧结果，点出本轮不合格的矿工岛') +
          botCards(
            (() => {
              const ans = Isle.probe(sample).answers;
              return ans[ans.length - 1].map(n => `<small>新题输出：<code>${n}</code></small>`);
            })()
          ) +
          `<div class="actionbar">${btn('run', ico('play') + '记录抽检结论', 'cta', '', pick === -1)}</div>`
        : `<p class="status">发一道未公开的新整数，看画布谁冒烟露馅！</p>`);
  } else if (stage === 2) {
    const v = Isle.vote(stake);
    title = '一张 100% 偏心票，能操控冠军吗？';
    content =
      chipBar([
        { text: '⚖️ 简化 Yuma · κ = 50%' },
        { text: '✂️ 削掉少数极端高分', cls: 'warn' }
      ]) +
      introTxt(isle.brief) +
      termBar +
      chart(
        ['验证者 · 权益', ...colTitles],
        v.w.map((row, i) => [['A', 'B', 'C'][i] + ' · ' + pct(v.s[i]), ...row.map(pct)]),
        true
      );
    if (passed) {
      extra = btn('math', '逐行核对算式', 'secondary');
      content += `<p class="prompt">🎚️ 边界实验：拉动验证者 C 的权益</p>
        <div class="segments">${[35, 55]
          .map(n => `<button data-act="stress" data-v="${n}" aria-pressed="${stake === n}">C 占 ${n}% 权益${n === 55 ? '（过半）' : ''}</button>`)
          .join('')}</div>`;
    } else {
      task =
        promptTxt('🔮 先猜一猜：激光裁剪后谁会第一？') +
        botCards() +
        `<div class="actionbar">${btn('run', ico('play') + '启动 Yuma 裁剪', 'cta', '', pick === -1)}</div>`;
    }
  } else if (stage === 3) {
    title = '客户付 100 元，你稳赚 37.5 元吗？';
    content =
      chipBar([
        { text: '🔒 四本账严格隔离' },
        { text: '🪙 Alpha ≠ TAO', cls: 'warn' },
        { text: '❓ 缺证据写「未知」' }
      ]) +
      introTxt(isle.brief) +
      termBar;
    if (passed) {
      content += `<p class="prompt">🎚️ 商业压力测试：拨动变量看四本账分化</p>
        <div class="segments">
          <button data-act="ledger-rivals" aria-pressed="${ledgerState.rivalsUp}">${ledgerState.rivalsUp ? '对手升至 10/10' : '对手变强 (10/10)'}</button>
          <button data-act="ledger-bucket" aria-pressed="${ledgerState.bucketPct === 35}">矿工桶 ${ledgerState.bucketPct}%</button>
          <button data-act="ledger-rework" aria-pressed="${ledgerState.reworkUp}">${ledgerState.reworkUp ? '返工飙升至 190 (亏)' : '模拟返工飙升'}</button>
        </div>`;
      extra = btn('nav', '回概念启蒙看词条', 'secondary', 'concepts');
    } else {
      task =
        promptTxt('🔍 账本验真台：选唯一不混账的结论') +
        actionCards(
          [
            `<div class="opt-copy"><strong>稳赚 37.5 元现金</strong><small>客户 100 元 × 37.5%</small></div>`,
            `<div class="opt-copy"><strong>净得 153.75 TAO</strong><small>把子网 Alpha 当作 TAO</small></div>`,
            `<div class="opt-copy"><strong>仅确知 153.75 α（默认桶）</strong><small>现金分账与真实净利均属未知</small></div>`
          ],
          'pick',
          pick,
          true
        ) +
        `<div class="actionbar">${btn('run', ico('play') + '核验四本账结论', 'cta', '', pick === -1)}</div>`;
    }
  } else if (stage === 4) {
    content =
      `<div class="segments">
        <button data-act="ops-mode" data-v="0" aria-pressed="${opsMode === 'immunity'}">🛡️ 诊室 A · 席位保护期</button>
        <button data-act="ops-mode" data-v="1" aria-pressed="${opsMode === 'snapshot'}">🩺 诊室 B · 三零分排错</button>
      </div>` + termBar;
    if (opsMode === 'immunity') {
      title = '港口 256 席满员，谁会让出 UID？';
      content +=
        chipBar([
          { text: `🛡️ 保护期：${opsImmunity.toLocaleString('en-US')} 块` },
          { text: '🔒 驻港 < 保护期受护', cls: 'good' },
          { text: '⬇️ 其余淘汰最低分', cls: 'warn' }
        ]) +
        introTxt('看画布护盾：UID 是可被替换的席位。经过区块等于保护期时，护盾刚好解除。');
      task =
        promptTxt('⚓ 选出会被新节点替换的泊位') +
        botCards(candidates.map(c => `<small>驻港 ${c.age.toLocaleString('en-US')} 块 · 淘汰分 ${c.score}</small>`)) +
        `<div class="actionbar">${btn('run', ico('play') + '模拟新节点入港', 'cta', '', pick === -1)}</div>`;
      extra =
        btn('ops-boundary', opsImmunity === 10800 ? '试 10,801 块边界' : '回到 10,800 块', 'secondary') +
        btn('ops-mode', '进诊室 B：快照排错', 'secondary', '1');
    } else {
      title = '三人快照都是 0%，该立刻换显卡吗？';
      content +=
        chipBar([
          { text: '📋 快照 ≠ 服务日志' },
          { text: '🔍 分清：无请求 / 字段错 / 周期滞后', cls: 'warn' }
        ]) +
        introTxt('对照左侧虚构快照（NetUID 88）：找出请求与格式全过、应先查结算周期的节点。');
      task =
        promptTxt('🩺 选出应先查「结算周期滞后」的节点') +
        botCards(Isle.snapshotCases.map(c => `<small>UID ${c.uid} · 合格 ${c.valid}/${c.reqs} · ${c.log}</small>`)) +
        `<div class="actionbar">${btn('run', ico('play') + '提交诊断单', 'cta', '', pick === -1)}</div>`;
      extra = btn('ops-mode', '回诊室 A：保护期', 'secondary', '0');
    }
  } else {
    const isLower = cfg.dir === 'lower';
    title = isLower ? '评分反向了！误差越低越好 ↓' : '陌生新合约 · 领航实战考验';
    content =
      chipBar([
        { text: `⏱ ≤ ${cfg.ms} ms` },
        { text: `💰 ≤ ${cfg.cost} 点` },
        { text: isLower ? '📉 误差越低越好 ↓' : '🎯 答对越多越好 ↑', cls: isLower ? 'warn' : 'good' }
      ]) +
      introTxt(`${cfg.task}（超限即淘汰）`) +
      termBar;
    task =
      promptTxt('① 选承接本合约的矿机') +
      botCards(
        cfg.opts.map(
          c =>
            `<div class="spec-bars"><span class="spec-pill">${isLower ? '误差 ' + c.metric : c.metric + '/10'}</span><span class="spec-pill ${
              c.ms > cfg.ms ? 'warn' : ''
            }">${c.ms} ms</span><span class="spec-pill ${c.cost > cfg.cost ? 'warn' : ''}">${c.cost} 点</span></div>`
        )
      ) +
      promptTxt('② 选通用领航准则') +
      actionCards(
        ['永远选数字最大的那一项', '先过时限与预算红线，再按本题评分方向选最优', '只看速度，越快越好'].map(
          t => `<div class="opt-copy"><strong>${t}</strong></div>`
        ),
        'reason',
        reason,
        true
      ) +
      `<div class="actionbar">${btn('run', ico('play') + '确认领航方案', 'cta', '', pick === -1 || reason === -1)}</div>`;
    extra = btn('another', '换一组随机新合约', 'secondary');
  }

  const takeawayHtml = passed
    ? `<div class="takeaway-box"><strong>✦ ${esc(isle.takeawayTitle)}</strong>${esc(isle.takeawayBody)}</div>`
    : '';

  const tail = passed
    ? `${takeawayHtml}<div class="actionbar">${extra}${btn(
        'next',
        (stage === STAGE_COUNT - 1 ? '查看毕业档案' : `下一站：${IsleData.islands[stage + 1].code} ${IsleData.islands[stage + 1].port}`) +
          ico('arrow')
      )}</div>`
    : task +
      btn('hint', ico('light') + (hint ? '收起提示' : '问问向导小橘'), 'hint') +
      (hint
        ? `<div class="coach"><img src="${portraits[0]}" alt=""><div><strong>小橘提示：</strong>${
            stage === 0 && limit === 800
              ? '三种核心都 ≤ 800 ms，现在比谁答对最多就好！'
              : stage === 0 && limit === 300
              ? '先划掉超过 300 ms 的：深思、均衡和对手薄荷全超时啦！'
              : hints[stage]
          }</div></div>`
        : '');

  $('#mission').innerHTML = `
    <div class="section-head">
      <span class="tag">${stage === 0 ? face(0) : esc(isle.icon || '🏝️')} 扮演：${esc(isle.role)}</span>
      <span class="level">岛 ${isle.code} / 0${STAGE_COUNT} · 解锁「${esc(isle.gift)}」</span>
    </div>
    <h1>${title}</h1>
    ${content}
    ${explainBox()}
    ${tail}`;
}

function updateProbe(x) {
  const d = Isle.probe(x);
  sample = x;
  pick = -1;
  replayed = true;
  since = performance.now();
  outcome = d.isNovel ? '' : '这道数属于公开样例（2、4、6），三位矿工早就背过了。换一个未出现过的新整数试试！';
  if (outcome) replayed = false;
  board();
  panel();
  redrawCanvas();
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
    successTitle = profile.done[stage] ? '沙盒复盘成功 · 已点亮本岛' : `岛屿新发现 · 建起「${gifts[stage]}」！`;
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
  syncHeader();
  board();
  panel();
  redrawCanvas();
}

function run() {
  if (pick === -1 || passed) return;
  if (stage === 0) {
    model = pick;
    const d = Isle.deliver(model, limit);
    if (limit === 800) {
      result(
        model === 2,
        '放宽到 800 ms 后，原来超时的深思芯按时送达，以 10 ÷ 25 = 40% 反超！最优策略永远由当前子网约束定义。',
        '这块核心虽然按时送达，但 800 ms 下答对 10 题的深思芯也合格了——再换装深思芯看看份额变化！'
      );
      return;
    }
    if (limit === 300) {
      result(
        model === 0,
        '300 ms 极限下只有闪电芯（120 ms）和葡萄（240 ms）合格，薄荷（390 ms）也超时出局！小橘拿到 6 ÷ 13 = 46.2%。',
        '在 300 ms 截单线下该核心已超时计 0 分；留意左侧，对手薄荷也受时限影响出局了！'
      );
      return;
    }
    result(
      Isle.best(d.shares) === 0,
      '少答对 1 题反而拿下第一！420 ms 满足半秒截单线拿到 9 分，三人合计 24 分，小橘占 9 ÷ 24 = 37.5%。试试点下方按钮切换 800 ms 或 300 ms 看反转！',
      model === 2
        ? '你抓住了满分精度，但 760 ms 超出 500 ms 截单线 260 ms，整批计 0 分。先满足时限红线再选高分！'
        : '闪电芯 120 ms 确实很快，但只答对 6 题，本题按时前提下看答对题数，薄荷拿了 8 分。试试更均衡的核心？'
    );
  } else if (stage === 1) {
    const r = Isle.probe(sample);
    result(
      replayed && !r.passed[pick],
      `新输入 ${sample} 应返回 ${sample * 2}，薄荷返回 0 瞬间归零；而使用 2*x 的小橘与 x+x 的葡萄双双通过。记住：一次失手判本轮不合格，定性作恶仍需独立复测。`,
      '对照左侧测试表最后一行：哪一座岛的输出不等于输入的 2 倍？'
    );
  } else if (stage === 2) {
    const v = Isle.vote(stake);
    revealed = true;
    result(
      pick === Isle.best(v.shares),
      consensusText(),
      '看左侧裁剪动画：C 仅占 35% 有效权益，撑不起薄荷的 100% 权重，上限被压到 20%，小橘顺势反超！可点「怎么算的」逐行核验。'
    );
  } else if (stage === 3) {
    result(
      pick === 2,
      '拆账非常清醒！1,000 α × 41% × 37.5% = 153.75 α（仅在默认桶假设下成立）；Alpha ≠ TAO，客户付给平台的 100 元也推不出矿工现金。拨动下方压力测试按钮看看商业账何时转亏！',
      pick === 0
        ? '客户 100 元付给了字幕平台，没有明确分账协议，不能拿矿工桶份额直接乘客户账单。'
        : '子网发放的是各自的 Alpha(α)，不同子网的 α 不等值，更不能直接等同为 TAO。'
    );
  } else if (stage === 4) {
    if (opsMode === 'immunity') {
      const target = Isle.vacate(candidates, opsImmunity);
      result(
        pick === target,
        opsImmunity === 10800
          ? '调度准确！经过 10,800 块时薄荷保护刚好到期，3 分低于葡萄的 5 分；小橘虽仅 1 分但仍在保护期。试试切到 10,801 块边界或进入诊室 B 排错！'
          : '保护期改为 10,801 块后，薄荷（10,800 块）重新受保护，此时替换唯一非保护节点葡萄！',
        pick === 0
          ? '小橘仅驻港 1,200 块，仍在保护期内。注意边界：驻港区块 ≥ 保护期才解除保护。'
          : '先划掉仍在保护期内的节点，再在其余节点里挑淘汰分最低的。'
      );
    } else {
      result(
        pick === 2,
        '运维诊断精准！葡萄本轮 30/30 全过，问题不在显卡或格式，而是本轮权重尚未更新（Tempo/Epoch 滞后）或需查上轮日志。切忌看到 0% 就盲买显卡！',
        pick === 0
          ? '观测日志：小橘本轮收到 0 个请求，应先排查网络可达性、注册状态与协议版本。'
          : '观测日志：薄荷收到 30 次请求但全缺必填字段，应先修复响应协议格式。'
      );
    }
  } else if (reason !== -1) {
    const c = cfg.opts[pick],
      w = cfg.opts[cfg.winner],
      isLower = cfg.dir === 'lower';
    const msg =
      c.ms > cfg.ms
        ? `所选矿机用时 ${c.ms} ms，超出了 ${cfg.ms} ms 截单线。`
        : c.cost > cfg.cost
        ? `所选矿机成本 ${c.cost} 点，超出了 ${cfg.cost} 点预算线。`
        : pick !== cfg.winner
        ? isLower
          ? '这台矿机合格，但还有误差更低的方案！留意本题是「误差越低越好 ↓」。'
          : '这台矿机合格，但还有答对题数更高的方案。'
        : '矿机选得很准！再核对一下第 ② 步的通用领航准则能否同时适用高分与低误差场景。';
    result(
      pick === cfg.winner && reason === 1,
      `${names[cfg.winner]}用时 ${w.ms} ms、成本 ${w.cost} 点，在双红线内取得最优（${isLower ? '误差 ' + w.metric : w.metric + '/10'}）。${
        attempts > 1 || usedHelp ? '可以点「换一组随机新合约」试试无提示一次独立通过！' : '你已在新合约下无提示独立完成迁移！'
      }`,
      msg
    );
  }
}

function consensusText() {
  const v = Isle.vote(stake);
  return stake === 35
    ? `薄荷从 ${pct(v.raw[1])} 被压至 ${pct(v.shares[1])}，小橘（${pct(v.shares[0])}）反超领先！点击下方「C 占 55% 权益」，亲眼见证多数偏袒边界。`
    : `薄荷飙升至 ${pct(v.shares[1])}！验证者 C 单独过半即可撑住 100% 上限——说明 Yuma 防得了少数抬分，但无法替代对真实质量的独立检验。`;
}

/* ==================== VIEW 4: FULL-PAGE WORKSHOP (实战工坊) ==================== */
function renderWorkshop() {
  const tabs = [
    ['sail', '改造赛 · 航线 78109'],
    ['coop', '合作沙盘 · 《失约的字幕》'],
    ['lab', '代码工坊 · miner.py'],
    ['ugc', '共创挑战 · 错题变关卡']
  ];
  $('#view-workshop').innerHTML = `
    <div class="page-head">
      <div>
        <span class="pill-tag">${ico('flag')} 高阶实践与社区共创</span>
        <h1 style="margin-top:8px">实战工坊</h1>
        <p>在这里把学到的直觉变成可复核的作品：帕累托多目标改装、三人角色沙盘、本地 Python 测试与离线共创挑战卡。</p>
      </div>
      <button class="sm" data-act="nav" data-v="map">${ico('map')} 回到群岛地图</button>
    </div>
    <div class="segments">${tabs
      .map(([id, label]) => `<button data-act="ws-tab" data-v="${id}" aria-pressed="${ui.workshopTab === id}">${label}</button>`)
      .join('')}</div>
    <div id="bench"></div>`;
  paintWorkshop();
}

function paintWorkshop() {
  if (!$('#bench')) return;
  if (ui.workshopTab === 'sail') paintSail();
  else if (ui.workshopTab === 'coop') paintCoop();
  else if (ui.workshopTab === 'lab') paintLab();
  else paintUgc();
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
  const rec = profile.routes && profile.routes[routeNum];
  if (!rec) return `【矿工岛 · 改造赛挑战】航线 ${routeNum}：目标 ≥${route.hit} 题、≤${route.ms} ms、≤${route.cost} 点。不带剧透，看看你能找到几种达标改装？`;
  return `【矿工岛 · 不泄底战报】航线 ${routeNum}\n已发现 ${rec.builds.length}/${route.wins.length} 种达标改装｜最佳耗时 ${rec.speed} ms｜最低成本 ${rec.cost} 点\n你能不看解法，在预算 ${route.cost} 点内刷新纪录吗？（打开矿工岛 → 实战工坊载入 ${routeNum}）`;
}

function paintSail() {
  const b = Isle.build(hull, parts),
    record = profile.routes && profile.routes[routeNum];
  const checked = Isle.fits(b, route);
  const stats = [
    ['答对', b.hit, '题', b.hit >= route.hit],
    ['耗时', b.ms, 'ms', b.ms <= route.ms],
    ['成本', b.cost, '点', b.cost <= route.cost]
  ];
  $('#bench').innerHTML = `
    <div class="two-col">
      <div class="section-block" style="margin:0">
        <div class="block-title"><h2>① 选择机芯与最多 2 张改造卡</h2><span>帕累托多目标构筑</span></div>
        <div class="sampler"><label for="route-id">航线编号</label><input type="number" id="route-id" required min="0" max="99999" step="1" value="${routeNum}">${btn(
    'load-route',
    '载入',
    'sm'
  )}${btn('new-route', '换一条', 'sm')}</div>
        <div class="rule">目标合约：至少答对 <strong>${route.hit} 题</strong>、耗时 ≤ <strong>${route.ms} ms</strong>、成本 ≤ <strong>${
    route.cost
  } 点</strong>。同题支持「最低成本」与「最快交付」双纪录。</div>
        <p class="prompt">基础机芯</p>
        <div class="segments">${Isle.modes.map((m, i) => `<button data-act="hull" data-v="${i}" aria-pressed="${i === hull}">${m.name}</button>`).join('')}</div>
        <p class="prompt">叠加改造卡（至多选 2 张不同卡）</p>
        <div class="deck">${Isle.mods
          .map(
            (m, i) =>
              `<button data-act="part" data-v="${i}" aria-pressed="${parts.includes(i)}"><strong>${parts.includes(i) ? '✓ ' : ''}${
                m.name
              }</strong><br>${delta(m.hit)} 题　${delta(m.ms)} ms　${delta(m.cost)} 点</button>`
          )
          .join('')}</div>
        <p class="fine">虚构教学参数：先叠加最多两张卡，再限幅至最多 10 题、最少 60 ms、最少 1 点。</p>
      </div>

      <div class="section-block" style="margin:0">
        <div class="block-title"><h2>② 实时指标与不泄底战报</h2><span>可由 verify.py 外部独立复算</span></div>
        <div class="statusline">${stats.map(([k, v, u, ok]) => `<span class="${ok ? 'ok' : 'bad'}">${k}<b>${v} ${u}</b>${ok ? '达标' : '待调整'}</span>`).join('')}</div>
        ${routeMsg ? `<div class="feedback ${checked ? 'good' : ''}" role="status">${routeMsg}</div>` : ''}
        <div class="actionbar" style="margin-bottom:14px">${btn('launch', ico('play') + '试跑当前改装方案')}</div>
        <p class="fine">${
          record
            ? `航线 ${routeNum} 已收录 <strong>${record.builds.length} / ${route.wins.length}</strong> 种达标组合｜最佳耗时 <strong>${record.speed} ms</strong>｜最低成本 <strong>${record.cost} 点</strong>。`
            : '达标后可继续探索最低成本与最快交付两种不同解，导出 JSON 后用 <code>python3 verify.py miner-isle.json</code> 独立复核。'
        }</p>
        ${
          record
            ? `<div class="share-box">${esc(buildSailShareText())}</div><div class="inline">${btn('copy-sail', '复制不泄底挑战卡', 'sm')}${btn(
                'nav',
                '去成长档案导出 JSON',
                'sm',
                'profile'
              )}</div>`
            : ''
        }
      </div>
    </div>`;
}

function launch() {
  const b = Isle.build(hull, parts);
  if (!Isle.fits(b, route)) {
    const issues = [];
    if (b.hit < route.hit) issues.push('少答对 ' + (route.hit - b.hit) + ' 题');
    if (b.ms > route.ms) issues.push('超时 ' + (b.ms - route.ms) + ' ms');
    if (b.cost > route.cost) issues.push('超支 ' + (b.cost - route.cost) + ' 点');
    routeMsg = '📡 试跑观测：' + issues.join('，') + '。试试只换一张卡，看看另外两项指标怎么取舍。';
    beep([330, 247]);
  } else {
    if (!profile.routes) profile.routes = {};
    if (!profile.routes[routeNum]) profile.routes[routeNum] = { builds: [], speed: b.ms, cost: b.cost };
    const saveTo = profile.routes[routeNum];
    const id = [hull, ...parts.slice().sort()].join('.');
    const repeats = saveTo.builds.includes(id);
    if (!repeats) saveTo.builds.push(id);
    saveTo.speed = Math.min(saveTo.speed, b.ms);
    saveTo.cost = Math.min(saveTo.cost, b.cost);
    const cheap = Math.min(...route.wins.map(x => x.cost)),
      quick = Math.min(...route.wins.map(x => x.ms));
    routeMsg =
      (repeats ? '已收录此组合。' : '🎉 新组合达标！') +
      (b.cost === cheap ? ' 达成最低成本。' : ` 还能节省 ${b.cost - cheap} 点。`) +
      (b.ms === quick ? ' 达成最快速度。' : ` 还能提速 ${b.ms - quick} ms。`);
    save();
    beep();
  }
  paintWorkshop();
}

function paintCoop() {
  const r = coop.round;
  const r1 = Isle.coopRound1(coop.r1Ms, coop.r1Cost);
  const r3 = Isle.columnCap([0.1, 0.2, 1.0], coop.r3Stake === 55 ? [24, 21, 55] : [35, 30, 35]);

  let body = `<div class="section-block">
    <div class="block-title"><h2>合作沙盘 · 《失约的字幕》</h2><span>单人推演 / 3 人轮换工作坊（约 25 分钟）</span></div>
    <p class="fine" style="margin-bottom:12px">依次扮演<strong>交付者 / 验证者 / 客户代表</strong>，四轮贯通硬约束、漏判与误伤、单列共识盲点及商业边界。</p>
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
      ${actionCards(
        r1.plans.map(p => `<div class="opt-copy"><strong>${p.name}</strong><small>${p.hit}/10 · ${p.ms}ms · ${p.cost}点</small></div>`),
        'coop-r1-pick',
        coop.r1Pick,
        true
      )}
      ${btn('coop-r1-check', '揭晓本轮结果', 'cta block', '', coop.r1Pick === -1)}
      ${
        coop.r1Checked
          ? `<div class="feedback ${coop.r1Pick === r1.winner ? 'good' : ''}" style="margin-top:12px"><h3>${
              coop.r1Pick === r1.winner ? '领航员判断准确！' : '📡 观测结论'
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
      <p>客户反馈：灯塔错的那 1 条是<strong>嘉宾姓名</strong>，风铃错的是无关语气词。验证者有 <strong>2 个补测名额</strong>，你会选哪两项？</p>
      <div class="chips">${probes
        .map((t, i) => `<button class="chip" data-act="coop-r2-probe" data-v="${i}" aria-pressed="${coop.r2Probes.includes(i)}">${t}</button>`)
        .join('')}</div>
      ${btn('coop-r2-check', '运行补测方案', 'cta block', '', coop.r2Probes.length !== 2)}
      ${
        coop.r2Checked
          ? `<div class="feedback ${ok2 ? 'good' : ''}" style="margin-top:12px"><h3>${ok2 ? '校对员直击漏判与误判！' : '📡 还可以更稳健'}</h3>推荐选<strong>样本二 + 样本三</strong>：样本二抓新姓名漏判，样本三保护合法变体不误拒！
            <p style="margin-top:6px">随后给灯塔打入姓名核对补丁（+50ms、+1点 → 变为 <strong>10/10 · 490ms · 5点</strong>），仅剩 <strong>10ms 余量</strong>——埋下第 4 轮抖动悬念！</p></div>`
          : ''
      }</div>`;
  } else if (r === 3) {
    body += `<div class="card-box"><h4>第 3 轮 · 只看一列权重，能算最终份额吗？（网络视角）</h4>
      <p>新批次只公布<strong>灯塔这一列</strong>的推荐权重：甲(35%)给 10%、乙(30%)给 20%、丙(35%)给 100%。按简化 Yuma（κ=0.5）裁剪后，灯塔单列加权和为 <strong>${(
        r3.weightedSum * 100
      ).toFixed(1)}%</strong>（上限 ${pct(r3.cap)}）。</p>
      <div class="segments">
        <button data-act="coop-r3-stake" data-v="35" aria-pressed="${coop.r3Stake === 35}">丙占 35% (上限 20%)</button>
        <button data-act="coop-r3-stake" data-v="55" aria-pressed="${coop.r3Stake === 55}">丙占 55% (上限 100%)</button>
      </div>
      <p class="prompt">复核员追问：为什么不能把 16.5% 直接报成灯塔的最终矿工份额？</p>
      ${actionCards(
        ['因为还没乘以客户支付的金额', '因为缺少其他矿工列的裁剪加权和（缺少归一化分母）', '因为 16.5% 已经就是最终份额'].map(
          t => `<div class="opt-copy"><strong>${t}</strong></div>`
        ),
        'coop-r3-pick',
        coop.r3MissingPick,
        true
      )}
      ${btn('coop-r3-check', '提交网络复盘', 'cta block', '', coop.r3MissingPick === -1)}
      ${
        coop.r3Checked
          ? `<div class="feedback ${coop.r3MissingPick === 1 ? 'good' : ''}" style="margin-top:12px"><h3>${
              coop.r3MissingPick === 1 ? '复核员抓住了核心盲点！' : '📡 核对归一化公式'
            }</h3>16.5% 只是灯塔单列的分子，缺其他矿工列的加权和就无法计算分母（完整矩阵中总和 68.5%，最终 16.5/68.5 = 24.1%）。当丙占 55% 时上限升至 100%。</div>`
          : ''
      }</div>`;
  } else {
    const ok4 = coop.r4PayPick === 1 && coop.r4JitterPick === 1;
    body += `<div class="card-box"><h4>第 4 轮 · 客户加价与 20ms 悬念（收官复盘）</h4>
      <p class="prompt">1. 如果客户愿意多付一倍服务费，上一轮的网络权重表一定会改变吗？</p>
      ${actionCards(
        ['一定改变，钱越多权重越高', '不一定，客户付费与链上验证权重分属两本账'].map(t => `<div class="opt-copy"><strong>${t}</strong></div>`),
        'coop-r4-pay',
        coop.r4PayPick,
        true
      )}
      <p class="prompt">2. 下局悬念：若直播出现 20 ms 额外抖动，打过补丁的灯塔（490 ms）在 500 ms 限时下会怎样？</p>
      ${actionCards(
        ['仍以 10/10 获胜', '490 + 20 = 510 ms 超时出局！需追问抖动是全网共性还是单机偶发'].map(
          t => `<div class="opt-copy"><strong>${t}</strong></div>`
        ),
        'coop-r4-jit',
        coop.r4JitterPick,
        true
      )}
      ${btn('coop-r4-check', '完成沙盘推演', 'cta block', '', coop.r4PayPick === -1 || coop.r4JitterPick === -1)}
      ${
        coop.r4Checked
          ? `<div class="feedback ${ok4 ? 'good' : ''}" style="margin-top:12px"><h3>${
              ok4 ? '🎉 合作沙盘通关！' : '📡 核对两个关键结论'
            }</h3>你已完整体验交付者、验证者与客户三重视角！现在可以切到「共创挑战」，把今天发现的一个真实盲点封装成不泄底挑战卡交给下一位新人。</div>`
          : ''
      }</div>`;
  }
  body += `</div>`;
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
    <div class="two-col">
      <div class="section-block" style="margin:0">
        <div class="block-title"><h2>① 编写最小矿工函数</h2><span>受限安全解释器</span></div>
        <p class="fine">沿用第 2 岛合约：给你整数 x，返回它的两倍。初始 <code>x + 2</code> 仅在 x=2 碰巧对。试试改成 <code>x * 2</code> 或等价写法 <code>x + x</code>。</p>
        <pre>def mine(x: int) -&gt; int:
    return <input id="expr" aria-label="矿工表达式" maxlength="24" autocomplete="off" spellcheck="false"></pre>
        <p class="fine">安全机制：页面使用受限双操作数算术解释器测试，不执行任意脚本。</p>
        <div class="inline" style="margin-top:12px">${btn('check', ico('play') + '运行本地评测')}${btn('download', '下载 miner.py', 'secondary')}</div>
        <div id="live" role="status">试试让输出同时满足 2 → 4 和 7 → 14（<code>x * 2</code> 或 <code>x + x</code> 均通过）。</div>
      </div>

      <div class="section-block" style="margin:0">
        <div class="block-title"><h2>② 从模拟走向真实子网</h2><span>只读观察优先，绝不盲上资金</span></div>
        <ol style="padding-left:1.3em;color:#35566e;line-height:1.7;font-size:14.5px">
          <li>下载后在本机执行 <code>python3 miner.py</code>（内置 15 个可复现样本与独立校验器）。</li>
          <li>精读目标真实子网交付规范，例如 ${ext('https://github.com/synthdataco/synth-subnet/blob/main/README.md', 'Synth')}（误差越低越好）。</li>
          <li>安装新版 ${ext(official, 'Bittensor SDK')} 后，用只读命令观察公开链上状态（留意 Bittensor v11 通信接口迁移）：</li>
        </ol>
        <pre>btcli query metagraph --netuid 1 --json
btcli query subnet-hyperparameters --netuid 1 --json</pre>
      </div>
    </div>`;
  $('#expr').value = expression;
  $('#expr').oninput = () => {
    $('#live').textContent = '表达式已更改，点击「运行本地评测」验证。';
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
    (labPassed ? '🎉 全部通过！点击「下载 miner.py」即可在本机运行 15 个样本。' : '📡 找到反例了！加上固定常数和翻倍并不等价。');
  if (labPassed) {
    profile.lab = true;
    save();
    beep();
  }
  return labPassed;
}

function paintUgc() {
  const presets = IsleData.sampleChallenges;
  const activeHtml = ugcActive
    ? (() => {
        const isL = ugcActive.dir === 'lower';
        return `<div class="card-box" style="margin-top:12px">
          <h4>🎯 正在挑战：${esc(ugcActive.title)}</h4>
          <p>${esc(ugcActive.task)}（限时 ${ugcActive.limitMs} ms · 预算 ${ugcActive.limitCost} 点 · ${isL ? '误差越低越好 ↓' : '指标越高越好 ↑'}）</p>
          ${actionCards(
            ugcActive.opts.map(
              o =>
                `<div class="opt-copy"><strong>${esc(o.name)}</strong><small>${isL ? '误差 ' + o.metric : o.metric + ' 分'} · ${o.ms} ms · ${
                  o.cost
                } 点</small></div>`
            ),
            'ugc-pick',
            ugcPick,
            true
          )}
          ${btn('ugc-solve', '提交同伴复核', 'cta block', '', ugcPick === -1)}
          ${
            ugcRes
              ? `<div class="feedback ${ugcRes.ok ? 'good' : ''}" style="margin-top:10px"><h3>${ugcRes.ok ? '🎉 同伴复核通过！' : '📡 核对硬约束'}</h3>${esc(
                  ugcRes.feedback
                )}${ugcRes.ok && ugcActive.flawNote ? `<p style="margin-top:6px"><strong>原作者踩坑复盘：</strong>${esc(ugcActive.flawNote)}</p>` : ''}</div>`
              : ''
          }
        </div>`;
      })()
    : `<p class="fine" style="margin-top:10px">点上方社区样例卡，或粘贴同伴发来的离线 <code>MI1-...</code> 挑战码即可立即试玩。</p>`;

  $('#bench').innerHTML = `
    <div class="two-col">
      <div class="section-block" style="margin:0">
        <div class="block-title"><h2>① 试玩社区样例 / 导入挑战码</h2><span>离线校验不泄底</span></div>
        <div class="chips">${presets
          .map((c, i) => `<button class="chip" data-act="ugc-preset" data-v="${i}">试玩：${esc(c.title)}</button>`)
          .join('')}</div>
        <div class="sampler">
          <input id="ugc-import" type="text" placeholder="粘贴 MI1-... 离线挑战码" style="flex:1;width:auto;text-align:left;padding:0 10px;font-size:13px">
          ${btn('ugc-load', '载入挑战', 'sm')}
        </div>
        ${activeHtml}
      </div>

      <div class="section-block" style="margin:0">
        <div class="block-title"><h2>② 制作「错题变关卡」挑战卡</h2><span>带 FNV-1a 防篡改校验</span></div>
        <div class="field-grid">
          <label class="field">卡片标题<input id="u-title" value="新盲点 · 别漏看预算" maxlength="40"></label>
          <label class="field">评分方向<select id="u-dir"><option value="higher">指标越高越好（如正确率）</option><option value="lower">指标越低越好（如 CRPS 误差）</option></select></label>
          <label class="field">任务说明<input id="u-task" value="实时字幕转写，超时或超预算整批淘汰" maxlength="80"></label>
          <label class="field">原作者踩坑复盘（解出后揭晓）<input id="u-flaw" value="之前只看了最高分，忽略了预算上限" maxlength="120"></label>
          <label class="field">限时 (ms)<input id="u-ms" type="number" value="500" min="50" max="5000"></label>
          <label class="field">预算 (点)<input id="u-cost" type="number" value="4" min="1" max="100"></label>
        </div>
        <p class="fine">设置 3 个方案（名称 / 指标 / 耗时ms / 成本点），须含至少 1 个超限陷阱与唯一最优解：</p>
        <div class="opt-row"><input id="u-n0" value="重型机"><input id="u-m0" type="number" value="10"><input id="u-t0" type="number" value="480"><input id="u-c0" type="number" value="6"></div>
        <div class="opt-row"><input id="u-n1" value="稳健机"><input id="u-m1" type="number" value="9"><input id="u-t1" type="number" value="420"><input id="u-c1" type="number" value="4"></div>
        <div class="opt-row"><input id="u-n2" value="极速机"><input id="u-m2" type="number" value="7"><input id="u-t2" type="number" value="190"><input id="u-c2" type="number" value="2"></div>
        ${ugcErr ? `<div class="feedback">${esc(ugcErr)}</div>` : ''}
        ${btn('ugc-create', '校验并生成离线挑战码', 'cta block')}
        ${
          ugcCodeOut
            ? `<div class="share-box">【矿工岛 · 共创挑战码】\n${esc(ugcCodeOut)}\n（不含答案！复制到「实战工坊 → 共创挑战」即可离线挑战并由 verify.py 核验）</div>
               <div class="inline">${btn('ugc-copy', '复制挑战码', 'sm')}${btn('ugc-play-own', '立即试玩这张卡', 'sm')}</div>`
            : ''
        }
      </div>
    </div>`;
}

/* ==================== VIEW 5: FULL-PAGE PROFILE (成长档案) ==================== */
function renderProfile() {
  const todo = profile.done.findIndex(d => !d);
  const weak = profile.errors.indexOf(Math.max(...profile.errors));
  const target = todo >= 0 ? todo : profile.errors[weak] ? weak : STAGE_COUNT - 1;
  const t = IsleData.tracks[profile.path] || IsleData.tracks[0];
  const lens = IsleData.analogies[profile.analogy] || IsleData.analogies.exam;
  const curLv = IsleData.onboardingLevels.find(x => x.id === ui.obLevel) || IsleData.onboardingLevels[0];
  const shareSummary = `【矿工岛 · 学习成长卡片】已点亮 ${count()}/${STAGE_COUNT} 座能力岛（首次独立通过 ${
    profile.first.filter(x => x === true).length
  } 项）｜改造赛 ${Object.keys(profile.routes || {}).length} 条航线｜共创挑战 ${profile.ugcCreated.length} 张\n不剧透答案：十题全对也可能零分，3 分钟来逛逛看！`;

  $('#view-profile').innerHTML = `
    <div class="page-head">
      <div>
        <span class="pill-tag sun">${star} 已收集 ${count()} / ${STAGE_COUNT} 件岛屿纪念物</span>
        <h1 style="margin-top:8px">我的成长档案与专长出口</h1>
        <p>严格区分「首次独立通过」与「练习通过」，重复刷旧岛不注水；所有记录仅保存在本机浏览器，不上传隐私。</p>
      </div>
      <div class="inline">
        ${btn('copy-map', '复制不泄底成长卡', 'secondary')}
        ${btn('receipt', '导出可复核 JSON', 'cta')}
      </div>
    </div>

    <div class="two-col">
      <div class="section-block" style="margin:0">
        <div class="block-title"><h2>① 六维核心能力档案</h2><span>点击任一项直达对应岛屿</span></div>
        <div class="skill-grid">
          ${IsleData.islands
            .map(
              (isle, i) => `<button class="skill-row" data-act="enter-island" data-v="${i}">
                <div><strong>${isle.code} · ${esc(isle.title)}</strong><small>${esc(isle.port)} · 纪念：${esc(isle.gift)}</small></div>
                <span class="pill-tag ${profile.done[i] ? '' : 'navy'}">${
                profile.done[i] ? (profile.first[i] ? '首次独立通过' : '练习通过') : '待探索'
              }</span>
              </button>`
            )
            .join('')}
        </div>
        <p class="fine" style="margin-top:12px"><strong>下一步建议：</strong>${
          todo >= 0
            ? `推荐前往「${IsleData.islands[todo].code} ${IsleData.islands[todo].port} · ${IsleData.islands[todo].title}」。`
            : profile.errors[weak]
            ? `「${Isle.levels[weak]}」曾有 ${profile.errors[weak]} 次观测调整，适合顺手复盘边界。`
            : '六座岛屿已全部点亮！试试换一组随机陌生合约，或去实战工坊制作你的共创挑战卡。'
        }${
          profile.due
            ? Date.now() >= profile.due
              ? ' 新的隔日间隔复习已到期！'
              : ' 建议隔日复习日期：' + new Date(profile.due).toLocaleDateString('zh-CN')
            : ''
        }</p>
        <div class="inline" style="margin-top:10px">
          ${btn('enter-island', '去逛：' + IsleData.islands[target].port, 'sm', target)}
          ${btn('another', '换一道陌生新合约', 'sm')}
          ${btn('ws-open', '改造赛 · ' + Object.keys(profile.routes || {}).length + ' 条', 'sm', 'sail')}
          ${btn('ws-open', '共创挑战 · ' + profile.ugcCreated.length + ' 张', 'sm', 'ugc')}
        </div>
      </div>

      <div class="section-block" style="margin:0">
        <div class="block-title"><h2>② 我的学习路线与偏好设置</h2><button class="sm" data-act="open-onboarding">${ico('compass')} 重新定制引导</button></div>
        <div class="card-box">
          <div class="row">
            <strong>${esc(curLv.icon)} ${esc(curLv.title)} · ${esc(profile.plan ? profile.plan.archetypeName : '自由探索')}</strong>
            <span class="pill-tag">${esc(lens.icon || '📝')} ${esc(lens.name)}</span>
          </div>
          <p style="margin-top:6px">${esc(
            profile.plan ? profile.plan.reason : '你可以随时打开 30 秒引导切换级别与熟悉场景。'
          )}</p>
          <p class="fine">代码工坊：${profile.lab ? '已通过本地测试' : '待体验'} · 共创复核：制作 ${profile.ugcCreated.length} 张 / 解题 ${
    profile.ugcSolved.length
  } 张。</p>
        </div>

        <h3 style="margin:16px 0 8px;font-size:17px">③ 六条专长发展路径（按作品验收，不限编程背景）</h3>
        <div class="chips">${IsleData.tracks
          .map((tr, i) => `<button class="chip" data-act="path" data-v="${i}" aria-pressed="${profile.path === i}">${esc(tr.name)}</button>`)
          .join('')}</div>
        <div class="card-box">
          <h4>${esc(t.title)}</h4>
          <p>${esc(t.desc)}</p>
          <p class="fine"><strong>毕业作品标准：</strong>${esc(t.deliverable)}</p>
          <div style="margin-top:10px">${btn('track-go', '立即开展此专长实战', 'cta block', profile.path)}</div>
        </div>

        <div class="share-box" style="margin-top:12px">${esc(shareSummary)}</div>
        <div class="card-box" style="margin-top:12px">
          <div class="row">
            <div>
              <strong>版本与本机数据管理</strong>
              <p class="fine" style="margin-top:2px">当前版本：<code>v${esc(APP_VERSION)}</code>（构建 <code>${esc(CURRENT_BUILD)}</code>）· ${
                guest ? '访客试玩模式，刷新即重置。' : '记录仅保存于本机浏览器，支持随时检查更新或清空重置。'
              }</p>
            </div>
            <div class="inline">
              ${btn('check-update', '检查更新', 'sm')}
              ${btn('confirm-reset', '重置本机进度', 'sm danger-sm')}
            </div>
          </div>
        </div>
        <p class="fine" style="margin-top:8px">导出 JSON 后可用仓库脚本 <code>python3 verify.py miner-isle.json</code> 独立复算改造赛与挑战码校验和。</p>
      </div>
    </div>`;
}

/* ==================== UTILITY MODALS (STRICTLY KEPT LIGHTWEIGHT) ==================== */
const dialog = $('#popup');
function popup(title, html) {
  $('#dialog-title').textContent = title;
  $('#inside').innerHTML = html;
  if (typeof dialog.showModal === 'function') {
    if (!dialog.open) dialog.showModal();
  } else {
    dialog.setAttribute('open', '');
    dialog.classList.add('dialog-fallback');
  }
  dialog.scrollTop = 0;
}
function closePopup() {
  if (typeof dialog.close === 'function') {
    if (dialog.open) dialog.close();
  } else {
    dialog.removeAttribute('open');
    dialog.classList.remove('dialog-fallback');
  }
}

const ext = (href, text) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`;
const official = 'https://www.bittensor.com/docs/';
const yumaUrl = 'https://guides.learnbittensor.org/learn/yuma-consensus';

function openTermPopup(termName) {
  const c = getConcept(termName);
  if (!c) return;
  const refBlock = c.ref
    ? `<h3>📖 Bittensor 官方指南原典</h3>
       <div class="card-box">
         <p class="fine" style="margin-bottom:6px"><strong>${esc(c.ref.source)}</strong> · ${esc(c.ref.section)}</p>
         <blockquote class="ref-pop-quote">“${esc(c.ref.quote)}”</blockquote>
         <p style="margin-top:6px">${esc(c.ref.zhNote)}</p>
         <p style="margin-top:8px"><a class="ref-pop-link" href="${esc(c.ref.url)}" target="_blank" rel="noopener noreferrer">直达官方文章片段 ↗</a></p>
       </div>`
    : '';
  popup(
    `${c.icon || '💡'} ${c.plainTitle}`,
    `<div class="inline" style="margin-bottom:10px">
       <span class="term-sub" style="font-size:13.5px">${esc(c.term)}</span>
       <span class="tier-badge tier-${c.tier}">优先级 ${c.tier}</span>
     </div>
     <h3 style="margin-top:6px">通俗白话</h3>
     <p>${esc(c.plain)}</p>
     <h3>防误解小自测</h3>
     <div class="card-box"><p>${esc(c.check)}</p></div>
     ${refBlock}
     <div class="row" style="margin-top:14px">
       ${btn('close', '懂了，继续当前页面', 'cta')}
       ${btn('nav', '去概念启蒙看全部 24 词', 'secondary', 'concepts')}
     </div>`
  );
}

function openCalibrationModal() {
  const plan = Isle.recommendPlan(iv);
  popup(
    '老手快速校准 · 可选跳级小测',
    `<p>这道题完全可选，不影响新手体验。答出 500 ms 与 800 ms 的反转，系统会为你推荐高阶起点或直通陌生子网挑战。</p>
     <div class="card-box">
       <p>限时交卷 <strong>500 ms</strong>，超期整批作废。甲答对 10 题（760 ms），乙答对 9 题（420 ms）。</p>
       <div class="row" style="margin-top:8px">
         <span>500 ms 选谁？</span>
         <div class="chips" style="margin:0">
           <button class="chip" data-act="cal-c500" data-v="a" aria-pressed="${iv.calib500 === 'a'}">甲 (10/10 · 760ms)</button>
           <button class="chip" data-act="cal-c500" data-v="b" aria-pressed="${iv.calib500 === 'b'}">乙 (9/10 · 420ms)</button>
         </div>
       </div>
       <div class="row" style="margin-top:8px">
         <span>放宽到 800 ms 呢？</span>
         <div class="chips" style="margin:0">
           <button class="chip" data-act="cal-c800" data-v="a" aria-pressed="${iv.calib800 === 'a'}">改选甲 (10/10)</button>
           <button class="chip" data-act="cal-c800" data-v="b" aria-pressed="${iv.calib800 === 'b'}">仍选乙 (9/10)</button>
         </div>
       </div>
     </div>
     <p style="margin-top:10px"><strong>当前评估：</strong>${esc(plan.diagnosedLevel)} → 推荐从「${IsleData.islands[plan.startStage].code} ${esc(
      IsleData.islands[plan.startStage].port
    )}」开始。</p>
     <div class="row" style="margin-top:14px">
       ${btn('cal-apply', '按校准起点出发', 'cta')}
       ${btn('cal-challenge', '直通第 6 岛陌生迁移挑战', 'secondary')}
     </div>`
  );
}

function sources() {
  popup(
    '协议依据、数据与模拟边界',
    `<h3>哪些规则来自 Bittensor 官方？</h3>
    <p>${ext(official + 'guides/mining', '矿工指南')} · ${ext(official + 'guides/validating', '验证者指南')} · ${ext(
      official + 'concepts/emission-weights',
      '发行权重'
    )} · ${ext(official + 'hyperparameters/epoch-consensus', '结算模式')}。不同子网各自规定任务、交付与评分，能力星与岛屿纪念物没有货币价值。</p>
    <h3>第 1、2、4、6 岛 · 教学合约与四本账</h3>
    <p>时限、预算、机型与客户账单为教学设定。第 4 岛默认 18%/41%/41% 仅为新子网历史默认示例，各子网在约束内可调整。翻倍题借用${ext(
      'https://guides.learnbittensor.org/local-build/mine-validate',
      '旧 Localnet 教程'
    )}概念，但 Bittensor 11 通信栈已变更（见${ext(official + 'migration', '迁移说明')}）。误差反向题参考 ${ext(
      'https://github.com/synthdataco/synth-subnet/blob/main/README.md',
      'Synth CRPS 说明'
    )}。</p>
    <h3>第 3 岛 · 矿工侧简化 Yuma</h3>
    <p>依据${ext(yumaUrl, 'Yuma 共识公式')}与${ext(official + 'internals/consensus', '共识机制')}，假设三名验证者均有效、κ = 0.5，采用浮点计算，省略活跃掩码、定点数舍入、债券(bonds)、验证者分红与跨周期状态。另存在 Null 结算模式。</p>
    <h3>第 5 岛 · 历史条件与虚构快照</h3>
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
  popup('本岛怎么算 · 透明规则审计', docs[stage] + btn('sources', '查看协议依据与合规边界', 'sm'));
}

/* ==================== EXPORT & HELPERS ==================== */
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
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(
      () => toast(label),
      () => toast('请手动全选复制上方文本')
    );
  } else {
    toast('请手动全选复制上方文本');
  }
}

function receipt() {
  download(
    'miner-isle.json',
    JSON.stringify(
      {
        game: 'Miner Isle 2',
        uiVersion: APP_VERSION,
        buildId: CURRENT_BUILD,
        status: 'Local practice only. Unverified self-report.',
        exported: new Date().toISOString(),
        archetype: (profile.plan && profile.plan.archetypeId) || 'direct',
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
  startIsland(STAGE_COUNT - 1);
}

function focusPlay() {
  var m = $('#mission');
  if (innerWidth <= 760 && m && m.scrollIntoView) m.scrollIntoView({ block: 'nearest', behavior: reduced.matches ? 'auto' : 'smooth' });
}

/* ==================== GLOBAL EVENT DELEGATION ==================== */
document.addEventListener('submit', e => {
  if (e.target.id === 'probe') {
    e.preventDefault();
    updateProbe(Number($('#sample').value));
    focusPlay();
  }
});

document.addEventListener('keydown', e => {
  if (e.target.id === 'expr' && e.key === 'Enter') checkCode();
  if (e.key === 'Escape') {
    hideRefPopover(true);
    if (ui.onboardingOpen && !dialog.open) {
      ui.onboardingOpen = false;
      renderActiveView();
    }
  }
});

document.addEventListener('click', e => {
  const b = e.target.closest('button[data-act], summary[data-act]');
  if (!b || b.disabled) return;
  const act = b.dataset.act;
  const rawV = b.dataset.v;
  const v = Number(rawV);

  switch (act) {
    /* Primary Navigation & Home */
    case 'close-ref':
      hideRefPopover(true);
      break;
    case 'nav':
      ui.onboardingOpen = false;
      navigate(rawV);
      break;
    case 'hero-spot':
      ui.heroSpot = rawV;
      since = performance.now();
      beep([440]);
      renderHome();
      redrawCanvas();
      break;

    /* 2-Step Concept-First Onboarding */
    case 'open-onboarding':
      closePopup();
      hideRefPopover(true);
      ui.onboardingOpen = true;
      ui.obStep = 0;
      ui.theaterAct = 0;
      renderActiveView();
      break;
    case 'ob-skip':
      ui.onboardingOpen = false;
      profile.onboarded = true;
      save();
      renderActiveView();
      break;
    case 'ob-next':
      ui.obStep = Math.min(1, ui.obStep + 1);
      beep([440, 554]);
      renderOnboarding();
      redrawCanvas();
      break;
    case 'ob-prev':
      ui.obStep = Math.max(0, ui.obStep - 1);
      renderOnboarding();
      redrawCanvas();
      break;
    case 'ob-level': {
      const lv = IsleData.onboardingLevels.find(x => x.id === rawV);
      if (lv) {
        ui.obLevel = lv.id;
        profile.obLevel = lv.id;
        profile.quickProfile = lv.quickId;
        iv = {
          ...iv,
          goal: lv.preset.goal,
          backgrounds: [...lv.preset.backgrounds],
          minutes: lv.preset.minutes,
          analogy: lv.defaultScenario
        };
        profile.analogy = lv.defaultScenario;
        save();
        beep([420]);
        renderOnboarding();
      }
      break;
    }
    case 'ob-theater-next':
      ui.theaterAct = Math.min(2, ui.theaterAct + 1);
      since = performance.now();
      beep([440, 523]);
      renderOnboarding();
      redrawCanvas();
      break;
    case 'ob-toggle-detail':
      ui.obDetailOpen = !ui.obDetailOpen;
      break;
    case 'ob-quick': {
      const q = IsleData.quickProfiles.find(x => x.id === rawV);
      if (q) {
        profile.quickProfile = q.id;
        iv = { ...iv, ...q.preset, backgrounds: [...q.preset.backgrounds] };
        profile.analogy = q.preset.analogy;
        save();
        beep([420]);
        renderOnboarding();
      }
      break;
    }
    case 'iv-preset': {
      const p = IsleData.personaPresets.find(x => x.id === rawV);
      if (p) {
        iv = { ...iv, goal: p.goal, backgrounds: [...p.backgrounds], minutes: p.minutes, analogy: p.analogy };
        profile.analogy = p.analogy;
        save();
        renderOnboarding();
      }
      break;
    }
    case 'iv-goal':
      iv.goal = rawV;
      renderOnboarding();
      break;
    case 'iv-bg':
      if (iv.backgrounds.includes(rawV)) iv.backgrounds = iv.backgrounds.filter(x => x !== rawV);
      else iv.backgrounds.push(rawV);
      renderOnboarding();
      break;
    case 'iv-min':
      iv.minutes = v;
      renderOnboarding();
      break;
    case 'iv-analogy':
      iv.analogy = rawV;
      profile.analogy = rawV;
      save();
      beep([420]);
      renderOnboarding();
      break;
    case 'ob-finish': {
      const plan = Isle.recommendPlan(iv);
      profile.plan = plan;
      profile.analogy = plan.analogy;
      profile.path = plan.recommendedTrack;
      profile.onboarded = true;
      save();
      ui.onboardingOpen = false;
      if (rawV === 'map') navigate('map');
      else if (rawV === 'concepts') navigate('concepts');
      else if (plan.startTab === 'workshop') {
        ui.workshopTab = 'coop';
        navigate('workshop');
      } else {
        startIsland(plan.startStage);
      }
      toast(`已启用「${plan.archetypeName}」路线 · ${(IsleData.analogies[profile.analogy] || IsleData.analogies.exam).short}视角`);
      break;
    }

    /* Optional Veteran Calibration Modal */
    case 'open-calibration':
      openCalibrationModal();
      break;
    case 'cal-c500':
      iv.calib500 = rawV;
      openCalibrationModal();
      break;
    case 'cal-c800':
      iv.calib800 = rawV;
      openCalibrationModal();
      break;
    case 'cal-apply': {
      const plan = Isle.recommendPlan(iv);
      profile.plan = plan;
      profile.analogy = plan.analogy;
      profile.path = plan.recommendedTrack;
      profile.onboarded = true;
      save();
      ui.onboardingOpen = false;
      closePopup();
      startIsland(plan.startStage);
      toast(`已按校准直达：${IsleData.islands[plan.startStage].code} ${IsleData.islands[plan.startStage].port}`);
      break;
    }
    case 'cal-challenge':
      profile.plan = Isle.recommendPlan(iv);
      profile.onboarded = true;
      save();
      ui.onboardingOpen = false;
      closePopup();
      startIsland(STAGE_COUNT - 1);
      toast('直通第 6 岛 · 陌生子网迁移挑战！');
      break;

    /* Concept Theater & Concept Hub */
    case 'theater-act':
      ui.theaterAct = v;
      since = performance.now();
      beep([420]);
      if (ui.onboardingOpen) renderOnboarding();
      else renderConcepts();
      redrawCanvas();
      break;
    case 'sys-line':
      ui.systemLineId = rawV;
      renderConcepts();
      redrawCanvas();
      break;
    case 'concept-tier':
      ui.conceptFilter = rawV;
      renderConcepts();
      redrawCanvas();
      break;
    case 'term':
      openTermPopup(rawV);
      break;

    /* Island Sandbox Actions */
    case 'enter-island':
    case 'jump':
      ui.onboardingOpen = false;
      startIsland(v);
      break;
    case 'pick':
    case 'reason': {
      if (act === 'pick') pick = v;
      else reason = v;
      b.parentElement.querySelectorAll('button.option').forEach(x => {
        const on = b === x;
        x.setAttribute('aria-pressed', String(on));
        const badge = x.querySelector('.sel-badge');
        if (badge) badge.textContent = on ? '已选中' : '选择';
      });
      const submit = $('[data-act="run"]');
      if (submit) submit.disabled = pick < 0 || (stage === STAGE_COUNT - 1 && reason < 0);
      beep([420]);
      break;
    }
    case 'run':
      run();
      focusPlay();
      break;
    case 'another':
      another();
      break;
    case 'replay':
      startIsland(stage, seed);
      break;
    case 'relax':
      limit = 800;
      passed = false;
      pick = -1;
      outcome = '';
      hint = false;
      board();
      panel();
      redrawCanvas();
      break;
    case 'tighten':
      limit = 300;
      passed = false;
      pick = -1;
      outcome = '';
      hint = false;
      board();
      panel();
      redrawCanvas();
      break;
    case 'ledger-rivals':
      ledgerState.rivalsUp = !ledgerState.rivalsUp;
      board();
      panel();
      break;
    case 'ledger-bucket':
      ledgerState.bucketPct = ledgerState.bucketPct === 41 ? 35 : 41;
      board();
      panel();
      break;
    case 'ledger-rework':
      ledgerState.reworkUp = !ledgerState.reworkUp;
      board();
      panel();
      break;
    case 'ops-mode':
      opsMode = v === 1 ? 'snapshot' : 'immunity';
      passed = false;
      pick = -1;
      outcome = '';
      hint = false;
      board();
      panel();
      break;
    case 'ops-boundary':
      opsImmunity = opsImmunity === 10800 ? 10801 : 10800;
      passed = false;
      pick = -1;
      outcome = '';
      board();
      panel();
      break;
    case 'stress':
      stake = v;
      outcome = consensusText();
      since = performance.now();
      beep([392, 523]);
      board();
      panel();
      redrawCanvas();
      break;
    case 'hint':
      useHelp();
      hint = !hint;
      panel();
      if (hint) {
        var cEl = $('.coach');
        if (cEl && cEl.scrollIntoView) cEl.scrollIntoView({ block: 'nearest' });
      }
      break;
    case 'next':
      if (stage === STAGE_COUNT - 1) navigate('profile');
      else startIsland(stage + 1);
      break;
    case 'random': {
      let n = 7 + Math.floor(Math.random() * 91);
      if (n === Number($('#sample').value)) n++;
      $('#sample').value = n;
      break;
    }

    /* Workshop */
    case 'ws-open':
      ui.workshopTab = rawV || 'sail';
      ui.onboardingOpen = false;
      navigate('workshop');
      break;
    case 'ws-tab':
      ui.workshopTab = rawV;
      renderWorkshop();
      syncRouteHash(false);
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
        routeMsg = '两张卡槽已满，先点一张已选卡卸下。';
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

    /* Co-op */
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

    /* UGC */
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
          if (!profile.ugcSolved) profile.ugcSolved = [];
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
        if (!profile.ugcCreated) profile.ugcCreated = [];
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

    /* Code Lab & Profile Tracks */
    case 'check':
      checkCode();
      break;
    case 'download':
      if (checkCode()) download('miner.py', program(), 'text/x-python');
      break;
    case 'path':
      profile.path = v;
      save();
      renderProfile();
      break;
    case 'track-go': {
      const tr = IsleData.tracks[v] || IsleData.tracks[0];
      if (tr.action === 'lab') {
        ui.workshopTab = 'lab';
        navigate('workshop');
      } else if (tr.action === 'coop') {
        ui.workshopTab = 'coop';
        navigate('workshop');
      } else if (tr.action === 'ugc') {
        ui.workshopTab = 'ugc';
        navigate('workshop');
      } else if (tr.action === 'concepts-subnets' || tr.action === 'atlas') {
        navigate('concepts');
      } else {
        startIsland(tr.target);
      }
      break;
    }
    case 'copy-map':
      copyText(
        `【矿工岛 · 成长卡片】已点亮 ${count()}/${STAGE_COUNT} 座能力岛（独立首过 ${profile.first.filter(x => x === true).length} 项）｜改造赛 ${
          Object.keys(profile.routes || {}).length
        } 条航线｜共创挑战 ${profile.ugcCreated.length} 张`,
        '已复制不泄底成长卡'
      );
      break;
    case 'receipt':
      receipt();
      break;

    /* Runtime Update & Local Data Reset */
    case 'apply-update':
      if (pendingRemoteVersion) reloadToBuild(pendingRemoteVersion.buildId);
      else location.reload();
      break;
    case 'dismiss-update':
      if (pendingRemoteVersion) dismissedBuildId = pendingRemoteVersion.buildId;
      renderUpdateBanner();
      break;
    case 'check-update':
      checkForUpdates({ force: true, manual: true });
      break;
    case 'confirm-reset':
      popup(
        '确认重置本机学习进度？',
        `<p>此操作只会清除保存在你当前浏览器 <code>localStorage</code> 中的学习星、改造赛记录与偏好设定，不会影响任何外部账户或资金。</p>
         <p class="fine">如需留存当前成果，建议先取消并点击「导出可复核 JSON」。</p>
         <div class="row" style="margin-top:14px">
           ${btn('do-reset', '确认清空并重新开始', 'cta')}
           ${btn('close', '先保留当前进度', 'secondary')}
         </div>`
      );
      break;
    case 'do-reset':
      try {
        localStorage.removeItem(storageKey);
      } catch (err) {}
      profile = createDefaultProfile();
      ui.obLevel = 'L1';
      iv = { goal: 'explain', backgrounds: ['ai_user'], minutes: 10, analogy: 'exam', calib500: null, calib800: null };
      ui.onboardingOpen = false;
      closePopup();
      navigate('home', { replaceHash: true });
      toast('已清空本机进度，欢迎重新登岛！');
      break;

    /* Common Modals & Sound */
    case 'close':
      closePopup();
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
  }
});

if (guest) $('.site-footer span').innerHTML = ico('shield') + '访客试玩 · 刷新即重置 · 无真实资金或代币承诺';

/* ==================== INITIALIZATION & DEEP-LINK ROUTING ==================== */
(function boot() {
  if (params.has('route')) {
    const n = Number(params.get('route'));
    if (Number.isInteger(n) && n >= 0 && n <= 99999) {
      routeNum = n;
      route = Isle.voyage(n);
      ui.workshopTab = 'sail';
      navigate('workshop', { scroll: false, replaceHash: true });
      setTimeout(function () { checkForUpdates({ force: false }); }, 1500);
      return;
    }
  }
  if (params.has('challenge')) {
    try {
      ugcActive = Isle.decodeChallenge(params.get('challenge'));
      ui.workshopTab = 'ugc';
      navigate('workshop', { scroll: false, replaceHash: true });
      setTimeout(function () { checkForUpdates({ force: false }); }, 1500);
      return;
    } catch (err) {}
  }
  if (params.has('island')) {
    const n = Number(params.get('island'));
    if (Number.isInteger(n) && n >= 1 && n <= STAGE_COUNT) {
      startIsland(n - 1, profile.seed, { scroll: false, replaceHash: true });
      setTimeout(function () { checkForUpdates({ force: false }); }, 1500);
      return;
    }
  }
  if (params.has('onboarding')) {
    ui.onboardingOpen = true;
    navigate('home', { scroll: false, replaceHash: true });
    setTimeout(function () { checkForUpdates({ force: false }); }, 1500);
    return;
  }
  const reqView = params.get('view');
  if (['home', 'concepts', 'map', 'workshop', 'profile'].includes(reqView)) {
    navigate(reqView, { scroll: false, replaceHash: true });
    setTimeout(function () { checkForUpdates({ force: false }); }, 1500);
    return;
  }
  if (location.hash && applyHashRoute(location.hash)) {
    setTimeout(function () { checkForUpdates({ force: false }); }, 1500);
    return;
  }
  navigate('home', { scroll: false, replaceHash: true });
  setTimeout(function () { checkForUpdates({ force: false }); }, 1500);
})();
