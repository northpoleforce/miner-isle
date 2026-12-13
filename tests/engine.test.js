const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../engine.js');
const D = require('../data.js');

const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-9, `${x} != ${y}`);

test('Stage 1: deadline moves change winner across 500ms, 800ms, 300ms, and exact boundaries', () => {
  assert.deepEqual(E.deliver(2).scores, [0, 8, 7]);
  assert.deepEqual(E.deliver(1).shares, [9 / 24, 8 / 24, 7 / 24]);
  assert.equal(E.best(E.deliver(0).scores), 1);
  assert.equal(E.deliver(2, 760).scores[0], 10);
  assert.equal(E.deliver(2, 759).scores[0], 0);
  // 300ms tightens out Mint (390ms) too; Flash (120ms, 6) & Grape (240ms, 7) survive.
  const tight = E.deliver(0, 300);
  assert.deepEqual(tight.scores, [6, 0, 7]);
  close(tight.shares[0], 6 / 13);
  assert.deepEqual(E.deliver(0, 10).shares, [0, 0, 0]);
});

test('Stage 2: sample repetition gives no new evidence, out-of-sample catches lookup while protecting equivalent solutions', () => {
  for (let x = 1; x <= 99; x++) {
    const d = E.probe(x);
    const exposed = [2, 4, 6].includes(x);
    assert.deepEqual(d.passed, [true, exposed, true]);
    close(d.shares[1], exposed ? 4 / 7 : 0);
    assert.equal(d.inputs.length, exposed ? 3 : 4);
    assert.equal(d.isNovel, !exposed);
  }
  for (const n of [0, 100, 1.5, NaN, '7']) assert.throws(() => E.probe(n));
});

test('Stage 3: stake-weighted Yuma clipping, normalization, majority stress case, and single-column cap', () => {
  const y = E.vote(35);
  assert.deepEqual(y.caps, [0.5, 0.2, 0.3]);
  assert.deepEqual(y.clipped[2], [0, 0.2, 0]);
  close(y.raw[1], 0.445);
  close(y.shares[0], 0.325 / 0.685);
  close(y.shares[1], 0.165 / 0.685);
  assert.equal(E.best(y.raw), 1);
  assert.equal(E.best(y.shares), 0);
  assert.deepEqual(E.vote(55).shares, [0, 1, 0]);

  // Single-column cap for Co-op Round 3
  const col = E.columnCap([0.1, 0.2, 1.0], [35, 30, 35]);
  close(col.cap, 0.2);
  close(col.weightedSum, 0.165);
  assert.equal(col.missingForFinalShare, true);

  const empty = E.yuma([[1, 0, 0], [0, 1, 0], [0, 0, 1]], [1, 1, 1]);
  assert.deepEqual(empty.shares, [0, 0, 0]);
  assert.throws(() => E.yuma([[1, 2], [1]], [1, 1]));
  assert.throws(() => E.yuma([[0, 1]], [0]));
  assert.throws(() => E.yuma([[-1, 2]], [1]));
  assert.throws(() => E.yuma([[0, 1]], [1], 1.1));
});

test('Stage 4: Four Ledgers separation, Alpha bucket shifts, rival upgrades, and business P&L loss stress', () => {
  const base = E.ledgers();
  close(base.minerShare, 9 / 24);
  close(base.earnedAlpha, 153.75);
  assert.equal(base.cashFromCustomer, null);
  assert.equal(base.taoEquivalent, null);
  assert.equal(base.serviceMargin, 40);

  const bucket35 = E.ledgers({ minerPct: 35 });
  close(bucket35.earnedAlpha, 131.25);

  const strongerRivals = E.ledgers({ rivals: [10, 10] });
  close(strongerRivals.minerShare, 9 / 29);

  const reworkSpike = E.ledgers({ reworkCost: 190 });
  assert.equal(reworkSpike.serviceMargin, -30);
});

test('Stage 5: UID protection exact boundary and 3 distinct snapshot failure modes', () => {
  const c = [
    { id: 0, age: 1200, score: 1 },
    { id: 1, age: 10800, score: 3 },
    { id: 2, age: 22600, score: 5 }
  ];
  assert.equal(E.vacate(c, 10800), 1);
  assert.equal(E.vacate(c, 10801), 2);
  assert.equal(E.vacate(c, 1200), 0);
  assert.throws(() => E.vacate(c, 22601));

  assert.equal(E.snapshotCases.length, 3);
  assert.deepEqual(
    E.snapshotCases.map(x => x.cause),
    ['reachability', 'schema', 'lag']
  );
});

test('Stage 6: 10,000 generated transfer contracts cover BOTH higher & lower directions with unique feasible winners', () => {
  const positions = new Set();
  const dirs = new Set();
  const higherMetrics = new Set();
  const lowerMetrics = new Set();

  for (let n = 0; n < 10000; n++) {
    const c = E.contract(n);
    assert.deepEqual(E.contract(n), c);
    dirs.add(c.dir);
    positions.add(c.winner);

    const viable = c.opts
      .map((o, i) => ({ ...o, i }))
      .filter(b => b.ms <= c.ms && b.cost <= c.cost)
      .sort((a, b) => (c.dir === 'lower' ? a.metric - b.metric : b.metric - a.metric));

    assert.ok(viable.length >= 1, `seed ${n} has no viable option`);
    assert.equal(c.winner, viable[0].i);
    if (viable[1]) {
      assert.ok(
        c.dir === 'lower' ? viable[0].metric < viable[1].metric : viable[0].metric > viable[1].metric,
        `seed ${n} has non-unique winner`
      );
    }
    if (c.dir === 'lower') lowerMetrics.add(c.opts[c.winner].metric);
    else higherMetrics.add(c.opts[c.winner].metric);
  }
  assert.equal(positions.size, 3);
  assert.deepEqual(dirs, new Set(['higher', 'lower']));
  assert.equal(higherMetrics.size, 3);
  assert.equal(lowerMetrics.size, 3);
});

test('Onboarding interview routes all 6 archetypes accurately and adapts on calibration', () => {
  const seen = new Set();
  for (const preset of D.personaPresets) {
    const plan = E.recommendPlan(preset);
    seen.add(plan.archetypeId);
    assert.ok(plan.reason.length > 10);
    assert.ok(plan.takeaway.length > 5);
  }
  assert.equal(seen.size, 6);

  const noviceRaw = E.recommendPlan({ goal: 'explain', backgrounds: ['ai_user'] });
  assert.equal(noviceRaw.startStage, 0);
  const noviceCalib = E.recommendPlan({ goal: 'explain', backgrounds: ['ai_user'], calib500: 'b', calib800: 'a' });
  assert.equal(noviceCalib.startStage, 1);
  assert.equal(noviceCalib.calibPass, true);

  const web3Plan = E.recommendPlan({ goal: 'economics', backgrounds: ['web3'] });
  assert.equal(web3Plan.startStage, 3); // Four Ledgers
});

test('Co-op Round 1 flips winners cleanly across deadline and budget adjustments', () => {
  assert.equal(E.coopRound1(500, 5).winner, 1); // 灯塔
  assert.equal(E.coopRound1(560, 5).winner, 0); // 海鸥
  assert.equal(E.coopRound1(500, 3).winner, 2); // 风铃
});

test('Loadout voyage 78109 and 128 seeded routes have meaningful alternatives and no unmodified solution', () => {
  const g = E.voyage(78109);
  assert.equal(g.wins.length, 5);
  assert.deepEqual(E.build(1, [0, 2]), { name: '均衡', hit: 8, ms: 340, cost: 1 });
  assert.deepEqual(E.build(1, [3, 0]), { name: '均衡', hit: 8, ms: 60, cost: 5 });
  assert.throws(() => E.build(2, [1, 2, 3]));
  for (let i = 0; i < 128; i++) {
    const x = E.voyage((i * 7919) % 100000);
    assert.deepEqual(x, E.voyage((i * 7919) % 100000));
    assert.ok(x.wins.length >= 2);
    assert.ok(x.wins.every(w => E.fits(w, x) && w.parts.length > 0));
    for (let j = 0; j < 3; j++) assert.ok(!E.fits(E.build(j, []), x));
  }
});

test('UGC Challenge codec roundtrips higher & lower cards and rejects tampering or invalid cards', () => {
  for (const sample of D.sampleChallenges) {
    const code = E.encodeChallenge(sample);
    assert.match(code, /^MI1-[0-9a-z]{7}-[A-Za-z0-9_-]+$/);
    const decoded = E.decodeChallenge(code);
    assert.equal(decoded.title, sample.title);
    assert.equal(decoded.dir, sample.dir);
    assert.equal(E.evaluateChallenge(decoded, decoded.winner).ok, true);
    assert.equal(E.evaluateChallenge(decoded, (decoded.winner + 1) % 3).ok, false);

    // Tamper 1 character in payload -> must fail checksum!
    const parts = code.split('-');
    const flipped = (parts[2][0] === 'A' ? 'B' : 'A') + parts[2].slice(1);
    assert.throws(() => E.decodeChallenge(`${parts[0]}-${parts[1]}-${flipped}`));
  }

  // Reject card with no constraint trap (all 3 feasible)
  assert.throws(() =>
    E.validateChallenge({
      title: '无陷阱',
      task: '测试',
      dir: 'higher',
      limitMs: 1000,
      limitCost: 10,
      opts: [
        { name: 'A', metric: 9, ms: 200, cost: 2 },
        { name: 'B', metric: 8, ms: 200, cost: 2 },
        { name: 'C', metric: 7, ms: 200, cost: 2 }
      ]
    })
  );

  // Check all 24 concepts, 6 tracks, 7 rewards & v3.5 metadata cleanly in data.js
  assert.equal(D.concepts.length, 24);
  assert.equal(D.tracks.length, 6);
  assert.equal(D.rewards.length, 7);
  assert.equal(D.heroHotspots.length, 4);
  assert.equal(D.quickProfiles.length, 3);
  assert.equal(D.theaterActs.length, 3);
  assert.equal(D.islands.length, 6);
  for (const isle of D.islands) {
    assert.ok(isle.terms.length >= 2);
    for (const term of isle.terms) {
      assert.ok(D.conceptByTerm[term], `missing glossary entry for ${term}`);
    }
  }
});

test('v3.5 design invariants: <=3 scenarios per level, L1 uses 阅卷考试, and all 24 concepts have plain-first + official guide refs', () => {
  assert.equal(D.onboardingLevels.length, 3);
  assert.deepEqual(
    D.onboardingLevels.map(lv => lv.id),
    ['L1', 'L2', 'L3']
  );
  for (const lv of D.onboardingLevels) {
    assert.ok(lv.scenarios.length >= 1 && lv.scenarios.length <= 3, `level ${lv.id} exceeds 3 scenarios`);
    assert.ok(lv.scenarios.includes(lv.defaultScenario), `level ${lv.id} defaultScenario missing`);
    for (const sid of lv.scenarios) {
      assert.ok(D.analogies[sid], `missing scenario ${sid}`);
    }
  }
  const l1 = D.onboardingLevels[0];
  assert.deepEqual(l1.scenarios, ['exam', 'delivery', 'ranked']);
  assert.equal(D.analogies.exam.name, '阅卷考试');

  assert.equal(D.starterConceptTerms.length, 3);
  for (const st of D.starterConceptTerms) {
    assert.ok(D.conceptByTerm[st], `missing starter concept ${st}`);
  }

  for (const c of D.concepts) {
    assert.ok(c.icon && c.icon.length >= 1, `missing icon on ${c.term}`);
    assert.ok(c.plainTitle && c.plainTitle.length <= 16, `plainTitle missing/too long on ${c.term}`);
    assert.ok(c.ref && c.ref.source && c.ref.quote && c.ref.quote.length >= 25, `missing official quote on ${c.term}`);
    assert.match(c.ref.url, /^https:\/\//, `invalid ref url on ${c.term}`);
  }
});
