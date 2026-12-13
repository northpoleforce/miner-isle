/* Original pixel artwork. One virtual pixel is one integer on a 360 × 204 stage. */
const Archipelago = (() => {
  const ink = '#183450';
  const palettes = [
    ['#ff9237', '#ffdf77', '#ce4c25', '#ffb645'],
    ['#22c6ad', '#baffd3', '#137c80', '#59e1b5'],
    ['#aa83f8', '#f9d7ff', '#6145ae', '#d1a2ff']
  ];
  let g;

  function rect(x, y, w, h, c) {
    g.fillStyle = c;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function disk(x, y, r, c) {
    for (let j = -r; j <= r; j++) {
      const w = Math.round(Math.sqrt(r * r - j * j));
      rect(x - w, y + j, 2 * w + 1, 1, c);
    }
  }
  function line(x, y, u, v, c, t = 1) {
    const count = Math.max(1, Math.abs(x - u), Math.abs(y - v));
    for (let i = 0; i <= count; i++) rect(x + ((u - x) * i) / count, y + ((v - y) * i) / count, t, t, c);
  }
  function diamond(x, y, w, h, c) {
    for (let j = -h; j <= h; j++) {
      const r = Math.round(w * (1 - Math.abs(j) / (h + 1)));
      rect(x - r, y + j, 2 * r + 1, 1, c);
    }
  }
  function box(x, y, w, h, k, c) {
    rect(x + k, y, w - 2 * k, h, c);
    rect(x, y + k, w, h - 2 * k, c);
    for (let i = 1; i < k; i++) rect(x + i, y + k - i, w - 2 * i, h - 2 * (k - i), c);
  }
  function bot(x, y, i, blink = false, pose = 0) {
    const [shell, glow, shade, light] = palettes[i];
    const r = (u, v, w, h, c) => rect(x + u, y + v, w, h, c);
    r(-9, -4, 7, 5, ink);
    r(2, -4, 7, 5, ink);
    r(-8, -2, 5, 1, light);
    r(3, -2, 5, 1, light);
    box(x - 9, y - 14, 18, 12, 2, ink);
    box(x - 7, y - 13, 14, 9, 2, shell);
    r(-6, -6, 12, 2, shade);
    r(-4, -10, 8, 4, ink);
    r(-2, -9, 4, 2, glow);
    for (const s of [-1, 1]) {
      const d = s === 1 ? pose : 0;
      box(x + (s === 1 ? 9 : -14), y - 12 - d, 5, 9, 1, ink);
      r(s === 1 ? 10 : -13, -11 - d, 3, 5, light);
      r(s === 1 ? 10 : -13, -8 - d, 3, 2, shade);
    }
    r(-1, -32, 2, 6, ink);
    box(x - 3, y - 36, 6, 6, 1, ink);
    r(-2, -35, 4, 4, shell);
    r(-2, -35, 2, 2, '#fff4a7');
    box(x - 16, y - 24, 32, 10, 2, ink);
    r(-15, -22, 30, 6, shade);
    box(x - 13, y - 29, 26, 19, 4, ink);
    box(x - 11, y - 27, 22, 15, 3, shell);
    r(-8, -27, 15, 2, glow);
    r(-10, -25, 4, 2, light);
    r(-8, -14, 17, 2, shade);
    box(x - 10, y - 24, 20, 11, 3, ink);
    r(-7, -23, 14, 1, '#345671');
    for (const s of [-5, 3]) {
      r(s, -21 + (blink ? 3 : 0), 3, blink ? 1 : 5, '#88ffff');
      if (!blink) r(s, -21, 3, 2, '#f4ffff');
    }
    r(-9, -16, 3, 1, '#f2a38f');
    r(6, -16, 3, 1, '#f2a38f');
  }
  function portrait(i) {
    const cvs = document.createElement('canvas');
    cvs.width = 36;
    cvs.height = 38;
    const prev = g;
    g = cvs.getContext('2d');
    bot(18, 37, i);
    g = prev;
    return cvs.toDataURL();
  }
  function cloud(x, y, s = 1) {
    const r = (u, v, w, h, c) => rect(x + u * s, y + v * s, w * s, h * s, c);
    const snow = '#fffff1',
      edge = '#dcf6fc';
    r(-24, -2, 47, 4, edge);
    r(-20, -5, 39, 6, snow);
    r(-15, -9, 29, 6, snow);
    r(-10, -13, 17, 5, snow);
    r(-7, -15, 10, 2, snow);
    r(13, -6, 5, 3, snow);
    r(19, -3, 7, 3, snow);
    r(-18, 1, 24, 2, edge);
    r(-30, 2, 4, 1, snow);
    r(29, -1, 5, 1, snow);
  }
  function tree(x, y, s, c = 0) {
    const shades = [
      ['#206b71', '#27a370', '#91da65'],
      ['#177485', '#22b497', '#71e3ae'],
      ['#996152', '#e78749', '#ffd361']
    ][c];
    rect(x - 1, y - 8, 3, 9, '#694b46');
    for (let n = 0; n < 3; n++) {
      const r = s - n;
      for (let k = 0; k < r * 1.5; k++) {
        const w = Math.floor(k / 1.52);
        rect(x - w, y - 4 - s * 1.5 - n * s * 0.68 + k, w * 2 + 1, 2, shades[0]);
        rect(x - w, y - 5 - s * 1.5 - n * s * 0.68 + k, w + 1, 2, shades[1]);
        rect(x - w, y - 5 - s * 1.5 - n * s * 0.68 + k, Math.max(1, w * 0.4), 1, shades[2]);
      }
    }
  }
  function island(x, y, w, seed) {
    const random = Isle.rng(seed);
    for (let j = 0; j < 8; j++) {
      const size = w - 5 * j;
      rect(x - size - 2, y + 18 + j, size * 2 + 6, 1, '#1c9dac');
    }
    for (let j = 0; j < 26; j++) {
      const width = random(15) + 2;
      rect(x + random(2 * w) - w - 5, y + 14 + random(14), width, 1, j % 3 ? '#80e7e3' : '#e2fef6');
    }
    for (let k = -w; k <= w; k += 4) {
      const a = 1 - Math.abs(k) / w;
      const t = y + Math.round(6 * a),
        h = Math.round(7 + 6 * a) + random(4);
      rect(x + k, t, 5, h + 2, '#175a75');
      rect(x + k, t + 1, 4, h - 1, ['#975e4d', '#97654d', '#794c45', '#ba7956'][random(4)]);
      rect(x + k, t + 3, 2, h - 5, '#ce8f5a');
      rect(x + k, t + h - 2, 3, 2, '#379e9a');
      if (random(3) === 0) rect(x + k - 1, t + 5, 2, random(4) + 2, '#2c9d72');
    }
    for (let j = -9; j <= 11; j++) {
      const v = Math.round(w * (1 - Math.pow((j - 1) / 12, 2)));
      rect(x - v, y + j, v * 2 + 1, 1, j > 8 ? '#277353' : j > 6 ? '#4cb65c' : j > 3 ? '#9bd954' : '#bce675');
    }
    for (let k = 0; k < 60; k++) {
      const u = random(w * 2) - w,
        v = random(13) - 8;
      if (Math.abs(u) < w * (1 - Math.pow(v / 11, 2))) {
        rect(x + u, y + v, random(3) + 1, 1, k % 2 ? '#88cd53' : '#e0f187');
      }
    }
    for (const d of [-1, 1]) {
      tree(x + d * (w - 12), y - 4, d === 1 ? 7 : 6, seed % 2);
      tree(x + d * (w - 6), y + 1, 4, d === 1 ? 0 : 1);
      for (let k = 0; k < 4; k++) {
        const u = x + d * (w - 15 + random(10)),
          v = y + random(5);
        rect(u, v - 2, 1, 3, '#288b63');
        rect(u - 1, v - 2, 3, 2, k % 2 ? '#fffaf2' : '#ff9a37');
      }
    }
    box(x - 20, y - 4, 40, 10, 4, '#27506a');
    box(x - 19, y - 5, 38, 9, 4, '#8097ad');
    box(x - 17, y - 5, 34, 7, 3, '#fef5ce');
    box(x - 14, y - 4, 28, 5, 2, '#8eb2b2');
    rect(x - 3, y + 4, 6, 1, '#79fcff');
  }
  function tower(x, y, t) {
    const r = (u, v, w, h, c) => rect(x + u, y + v, w, h, c);
    for (let j = 0; j < 32; j++) {
      const w = 7 + Math.floor(j / 6);
      const c = (j > 7 && j < 16) || j > 22 ? '#f55d43' : '#fff7d9';
      r(-w - 1, j - 32, 2 * w + 3, 1, ink);
      r(-w, j - 32, 2 * w + 1, 1, c);
      r(w - 4, j - 32, 5, 1, c === '#f55d43' ? '#c33e37' : '#9ac4c7');
    }
    box(x - 4, y - 9, 8, 10, 2, ink);
    r(-2, -7, 4, 8, '#437092');
    r(1, -4, 1, 1, '#fdee89');
    r(-2, -22, 4, 6, ink);
    r(-1, -21, 2, 4, '#9affff');
    box(x - 13, y - 34, 26, 5, 1, ink);
    r(-11, -33, 22, 2, '#607996');
    r(-8, -45, 16, 12, ink);
    r(-6, -44, 12, 9, '#ffb633');
    r(-4, -43, 8, 7, '#fff596');
    r(-2, -42, 4, 5, '#fff');
    r(-11, -47, 22, 3, ink);
    for (let n = 0; n < 7; n++) {
      r(-9 + n, -48 - n, 18 - 2 * n, 2, ink);
      r(-8 + n, -47 - n, 16 - 2 * n, 2, n < 3 ? '#f55d43' : '#ff9162');
    }
    r(-1, -64, 2, 11, ink);
    for (let n = 0; n < 12; n++) r(1 + n, -64 + Math.round(Math.sin(n * 0.28 + t * 0.004)), 1, 6, '#ff6743');
    for (const side of [-1, 1]) {
      for (let n = 0; n < 3; n++) r(side * (11 + n * 4) - 1, -41 + (n - 1) * 5, 3, 2, '#fffcaa');
    }
  }
  const pos = [
    [63, 124],
    [180, 151],
    [297, 124]
  ];
  function souvenir(t, earned) {
    // 0: Sailboat (交付)
    if (earned[0]) {
      const x = 31 + Math.round(9 * Math.sin(t * 0.00055)),
        y = 188 + Math.round(Math.sin(t * 0.002));
      rect(x, y - 18, 1, 19, ink);
      for (let a = 0; a < 13; a++) {
        rect(x + 1, y - 16 + a, 1 + Math.floor(a * 0.63), 1, a % 6 < 3 ? '#fff9d6' : '#ff8d46');
        rect(x - Math.floor(a * 0.51), y - 13 + a, Math.floor(a * 0.51), 1, '#fff9d6');
      }
      rect(x - 9, y, 20, 2, ink);
      rect(x - 7, y + 2, 16, 2, '#a55731');
      rect(x - 12, y + 4, 15, 1, '#cffaff');
    }
    // 1: Hot air balloon (泛化)
    if (earned[1]) {
      const x = 319,
        y = 39 + Math.sin(t * 0.002) * 2;
      rect(x - 3, y + 8, 1, 6, ink);
      rect(x + 3, y + 8, 1, 6, ink);
      rect(x - 3, y + 13, 7, 4, '#824037');
      disk(x, y, 9, '#da4548');
      disk(x, y - 1, 8, '#ff7a45');
      box(x - 3, y - 9, 7, 18, 3, '#ffe47a');
      rect(x - 5, y - 5, 2, 3, '#fff1b2');
    }
    // 2: Windmill (共识)
    if (earned[2]) {
      const x = 36,
        y = 79;
      rect(x - 2, y, 5, 13, '#fff5cf');
      rect(x + 1, y, 2, 13, '#bf8254');
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + t * 0.001;
        line(x, y, x + 11 * Math.cos(a), y + 11 * Math.sin(a), '#fffed8', 2);
      }
      disk(x + 1, y, 2, '#eb6a36');
    }
    // 3: Lantern Buoy (四本账)
    if (earned[3]) {
      const x = 114,
        y = 186 + Math.round(Math.sin(t * 0.0024 + 1));
      rect(x - 7, y + 2, 15, 2, '#cffaff');
      box(x - 5, y - 2, 11, 5, 1, ink);
      rect(x - 4, y - 1, 9, 3, '#f55d43');
      rect(x - 1, y - 10, 3, 8, ink);
      rect(x, y - 9, 1, 7, '#fff7d9');
      box(x - 3, y - 15, 7, 6, 1, ink);
      rect(x - 2, y - 14, 5, 4, '#ffe169');
      rect(x - 1, y - 13, 3, 2, '#ffffff');
    }
    // 4: Flag Pier (运维)
    if (earned[4]) {
      const x = 325,
        y = 186;
      for (let i = 0; i < 5; i++) rect(x + i * 3, y, 3, 4, i % 2 ? '#936253' : '#b57851');
      rect(x - 1, y - 1, 17, 1, '#f3bf74');
      rect(x + 4, y - 11, 2, 11, ink);
      rect(x + 6, y - 11, 9, 6, '#ffd446');
    }
    // 5: Rainbow (迁移)
    if (earned[5]) {
      for (let i = 0; i < 5; i++) {
        for (let u = 0; u < 160; u++) {
          const a = (u / 160) * Math.PI;
          rect(
            109 + (32 + i * 2) * Math.cos(a),
            53 - (32 + i * 2) * Math.sin(a),
            2,
            2,
            ['#9670cf', '#59c8dc', '#b0ec9a', '#ffeb92', '#ff927a'][i]
          );
        }
      }
    }
  }
  function paint(ctx, t, action, stage, earned = [], opts = {}) {
    g = ctx;
    const focus = opts.focus || 'normal';
    const highlightBot = Number.isInteger(opts.highlightBot) ? opts.highlightBot : -1;
    const alertBot = Number.isInteger(opts.alertBot) ? opts.alertBot : -1;
    const late = stage === 2 || stage === 5;
    const sky = g.createLinearGradient(0, 0, 0, 90);
    sky.addColorStop(0, late ? '#847aca' : '#45b4f3');
    sky.addColorStop(0.72, late ? '#ffbda4' : '#a2e8ff');
    sky.addColorStop(1, late ? '#ffdf9a' : '#ddfcfa');
    rect(0, 0, 360, 92, sky);
    disk(271, 38, 22, '#fff6be66');
    disk(271, 38, 17, '#ffed9d');
    disk(271, 38, 14, '#fffbbb');
    for (const [x, y, s] of [
      [37, 42, 1],
      [99, 33, 0.54],
      [150, 58, 0.65],
      [219, 29, 0.48],
      [318, 51, 1.08],
      [6, 23, 0.45],
      [249, 65, 0.72],
      [352, 31, 0.45]
    ]) {
      cloud(((x + 40 + t * 0.0018 * s) % 440) - 40, y, s);
    }
    const draw = Isle.rng(42);
    for (let j = 0; j < 2; j++) {
      for (let n = 0; n < 26; n++) {
        const x = draw(390) - 15,
          h = draw(22) + 7;
        for (let k = 0; k < h; k++) {
          const w = Math.round((k + 4) * 0.72);
          rect(x - w, 88 + j * 6 - h + k, w * 2, 2, j ? '#56baca' : '#8ed3e0');
          rect(x - w, 88 + j * 6 - h + k, w, 1, j ? '#6ecece' : '#a2dfe3');
        }
      }
    }
    const sea = g.createLinearGradient(0, 89, 0, 204);
    sea.addColorStop(0, '#84e6e3');
    sea.addColorStop(0.5, '#30bed1');
    sea.addColorStop(1, '#209cbd');
    rect(0, 89, 360, 116, sea);
    for (let n = 0; n < 260; n++) {
      const x = draw(370) - 5,
        y = draw(115) + 89;
      rect(x + Math.sin(t * 0.0015 + n) * 3, y, draw(y < 118 ? 10 : 6) + 1, 1, n % 4 === 0 ? '#cefff4' : '#8dfaf374');
    }
    for (let n = 0; n < 6; n++) {
      const x = [70, 76, 88, 221, 231, 237][n] + Math.sin(t * 0.0005) * 4,
        y = [49, 46, 53, 42, 39, 47][n];
      const off = Math.sin(t * 0.004 + n) > 0.4 ? 1 : -1;
      line(x - 2, y + off, x, y, '#3e6b8b');
      line(x, y, x + 2, y + off, '#3e6b8b');
    }
    for (const [x, y, s] of [
      [6, 99, 12],
      [347, 99, 10],
      [119, 94, 5],
      [235, 97, 5]
    ]) {
      rect(x - s, y - 2, s * 2, 4, '#228d89');
      rect(x - s + 1, y - 3, s * 2 - 2, 2, '#7fce72');
      tree(x, y - 3, s, 1);
      tree(x - s / 2, y - 2, Math.round(s * 0.7), 0);
    }
    souvenir(t, earned);
    island(180, 74, 36, 4);
    // Focus visual cues for theater / home hotspots
    if (focus === 'lighthouse' || focus === 'reward') {
      const pulse = 18 + Math.round(6 * Math.sin(t * 0.006));
      disk(180, 34, pulse, focus === 'reward' ? '#ffe57e55' : '#fff8b066');
      disk(180, 34, Math.max(8, pulse - 6), focus === 'reward' ? '#ffda6244' : '#b8f7ff55');
    }
    if (focus === 'all') {
      const sway = Math.round(2 * Math.sin(t * 0.004));
      disk(180, 114, 72 + sway, '#ffffff1c');
    }
    tower(180, 74, t);
    pos.forEach(([x, y], i) => {
      const dx = x - 180,
        dy = y - 80;
      const viz = opts.viz || null;
      const isTimedOut = viz && viz.kind === 'deadline' && viz.times && viz.times[i] > viz.limit;
      const isContractBlocked = viz && viz.kind === 'contract' && viz.revealed && viz.feasible && !viz.feasible[i];
      const isNoReq = viz && viz.kind === 'snapshot' && i === 0;
      const isAlert = alertBot === i || isTimedOut || isContractBlocked || isNoReq;
      const isHi = highlightBot === i;
      for (let k = 0; k < 42; k++) {
        const f = k / 42,
          xx = 180 + dx * f,
          yy = 80 + dy * f;
        if (isNoReq && k > 14 && k < 28) continue; // Broken link for UID 7 (0 requests)
        rect(xx - 1, yy, 4, 3, isAlert ? '#9c3a2b' : isHi ? '#ffba3e' : '#256d89');
        rect(xx, yy, 2, 2, isAlert ? '#ffb09c' : k % 3 ? '#e1ffe9' : '#72dfdf');
      }
      if (isTimedOut || isContractBlocked) {
        // Draw glowing red deadline/limit barrier gate blocking the out-of-spec miner!
        const gx = 180 + dx * 0.48,
          gy = 80 + dy * 0.48;
        const pulse = Math.sin(t * 0.012) > 0 ? '#ff5c45' : '#ff946b';
        rect(gx - 8, gy - 3, 17, 7, ink);
        rect(gx - 7, gy - 2, 15, 5, pulse);
        rect(gx - 5, gy - 1, 11, 2, '#fff0e6');
        // Packet stuck bouncing before the gate
        const stuckF = 0.54 + 0.34 * Math.abs(Math.sin(t * 0.002 + i));
        diamond(180 + dx * stuckF, 80 + dy * stuckF, 4, 4, ink);
        diamond(180 + dx * stuckF, 80 + dy * stuckF, 3, 3, '#ff7d66');
      } else if (viz && viz.kind === 'snapshot') {
        // Stage 5B: visualize 3 distinct 0% diagnoses on the cables
        if (i === 1) {
          // Schema error: broken orange packet stalls mid-way
          const f1 = 0.35 + 0.15 * Math.sin(t * 0.006);
          diamond(180 + dx * f1, 80 + dy * f1, 4, 4, ink);
          diamond(180 + dx * f1, 80 + dy * f1, 3, 3, '#ff9f43');
        } else if (i === 2) {
          // Lagging epoch: healthy green packets arrive cleanly at lighthouse!
          const f2 = 1 - ((t * 0.00045 + 0.2) % 1);
          diamond(180 + dx * f2, 80 + dy * f2, 4, 4, ink);
          diamond(180 + dx * f2, 80 + dy * f2, 3, 3, '#6cf2b4');
        }
      } else {
        const speed = focus === 'flow' || focus === 'reward' ? 0.00055 : 0.00026;
        const rawF = action ? Math.max(0, 1 - action) : (t * speed + i * 0.32) % 1;
        const f = focus === 'reward' ? rawF : 1 - rawF;
        if (!isAlert) {
          diamond(180 + dx * f, 80 + dy * f, isHi ? 5 : 4, isHi ? 5 : 4, ink);
          diamond(180 + dx * f, 80 + dy * f, isHi ? 4 : 3, isHi ? 4 : 3, focus === 'reward' ? '#ffe066' : palettes[i][1]);
        }
      }
    });
    pos.forEach(([x, y], i) => {
      island(x, y, 41, i + 1);
      const viz = opts.viz || null;
      const isHi = highlightBot === i;
      const isAlert = alertBot === i;
      if (isHi) {
        disk(x, y - 10, 20 + Math.round(2 * Math.sin(t * 0.008)), '#ffef9c66');
      }
      const lift = action
        ? Math.sin(action * Math.PI) * 8
        : isHi
        ? 3 + Math.sin(t * 0.007) * 2
        : Math.sin(t * 0.0028 + i * 2) * 1;
      bot(x, y - 2 - lift, i, (t + 1150 * i) % 3900 < 140, action || isHi ? 4 : 0);

      // Stage 5A: Immunity Shield Dome around protected bots!
      if (viz && viz.kind === 'shield' && viz.shielded && viz.shielded[i]) {
        const r = 24;
        for (let a = 0; a <= 18; a++) {
          const ang = (a / 18) * Math.PI;
          const sx = x + Math.cos(ang) * r;
          const sy = y - 10 - Math.sin(ang) * r;
          rect(sx - 1, sy - 1, 3, 2, a % 2 ? '#ffe985' : '#8ffff0');
        }
      }

      // Stage 2: Smoke puffs for failed lookup bot, green tick for valid bots!
      if (viz && viz.kind === 'probe' && viz.probed) {
        if (viz.passed && viz.passed[i]) {
          box(x + 12, y - 39, 11, 11, 2, ink);
          box(x + 13, y - 38, 9, 9, 1, '#1ec494');
          line(x + 15, y - 34, x + 17, y - 32, '#fff', 1);
          line(x + 17, y - 32, x + 20, y - 36, '#fff', 1);
        } else {
          for (let s = 0; s < 3; s++) {
            const p = ((t * 0.015 + s * 7) % 20);
            disk(x + 10 + Math.sin(p * 0.4) * 3, y - 34 - p, 3 + Math.floor(p / 9), '#e8eef2aa');
          }
        }
      }

      // Stage 3: Yuma weighted scores before normalization. Zero scores have zero height.
      if (viz && viz.kind === 'yuma' && viz.raw && viz.after) {
        const bx = x + 22,
          by = y - 4,
          maxH = 26;
        const hRaw = Math.round(viz.raw[i] * maxH);
        const hAfter = Math.round(viz.after[i] * maxH);
        rect(bx - 1, by - maxH - 1, 9, maxH + 2, ink);
        rect(bx, by - maxH, 7, maxH, '#e5f2f7');
        if (viz.revealed && hRaw > hAfter) {
          // Ghost clipped-off top
          rect(bx, by - hRaw, 7, hRaw - hAfter, '#ffbaa8');
          rect(bx - 3, by - hAfter, 13, 2, '#ff4d3b');
        }
        rect(bx, by - (viz.revealed ? hAfter : hRaw), 7, viz.revealed ? hAfter : hRaw, palettes[i][0]);
      }

      // Stage 4: Isolated Ledger Locks between protocol & commercial accounts!
      if (viz && viz.kind === 'ledgers') {
        const lx = x + 15,
          ly = y - 34;
        const lockCol = i === 2 && viz.loss ? '#ff684c' : '#ffcf54';
        rect(lx - 2, ly - 5, 5, 4, ink);
        rect(lx - 1, ly - 4, 3, 2, '#eef9fc');
        box(lx - 4, ly - 2, 9, 8, 1, ink);
        rect(lx - 3, ly - 1, 7, 6, lockCol);
        rect(lx, ly + 1, 1, 2, ink);
      }

      // Stage 5B: 3 distinct snapshot diagnosis badges (Disconnected X / Schema ! / Tempo Hourglass)
      if (viz && viz.kind === 'snapshot') {
        const sx = x + 12,
          sy = y - 40;
        box(sx, sy, 12, 12, 2, ink);
        if (i === 0) {
          box(sx + 1, sy + 1, 10, 10, 1, '#e85842');
          line(sx + 3, sy + 3, sx + 8, sy + 8, '#fff', 1);
          line(sx + 8, sy + 3, sx + 3, sy + 8, '#fff', 1);
        } else if (i === 1) {
          box(sx + 1, sy + 1, 10, 10, 1, '#f59f34');
          rect(sx + 5, sy + 3, 2, 4, '#fff');
          rect(sx + 5, sy + 8, 2, 2, '#fff');
        } else {
          box(sx + 1, sy + 1, 10, 10, 1, '#1ec494');
          rect(sx + 3, sy + 3, 6, 1, '#fff');
          rect(sx + 4, sy + 4, 4, 1, '#fff');
          rect(sx + 5, sy + 5, 2, 2, '#fff');
          rect(sx + 4, sy + 7, 4, 1, '#fff');
          rect(sx + 3, sy + 8, 6, 1, '#fff');
        }
      }

      if (isAlert) {
        const bob = Math.round(Math.sin(t * 0.01) * 1.5);
        box(x + 12, y - 40 + bob, 11, 13, 2, ink);
        box(x + 13, y - 39 + bob, 9, 11, 1, '#ff684c');
        rect(x + 17, y - 37 + bob, 2, 5, '#fff');
        rect(x + 17, y - 31 + bob, 2, 2, '#fff');
      }
    });

    // Stage 6: Top-center pixel direction arrow badge (higher ↑ vs lower ↓)
    if (opts.viz && opts.viz.kind === 'contract') {
      const isLow = opts.viz.dir === 'lower';
      const bx = 180,
        by = 15;
      box(bx - 13, by - 10, 26, 20, 3, ink);
      box(bx - 11, by - 8, 22, 16, 2, isLow ? '#f56e3d' : '#18b58b');
      if (isLow) {
        // Bold downward arrow ↓
        rect(bx - 2, by - 5, 4, 7, '#fff');
        rect(bx - 6, by + 1, 12, 2, '#fff');
        rect(bx - 4, by + 3, 8, 2, '#fff');
        rect(bx - 2, by + 5, 4, 2, '#fff');
      } else {
        // Bold upward arrow ↑
        rect(bx - 2, by - 5, 4, 2, '#fff');
        rect(bx - 4, by - 3, 8, 2, '#fff');
        rect(bx - 6, by - 1, 12, 2, '#fff');
        rect(bx - 2, by + 1, 4, 5, '#fff');
      }
    }
    for (const [x, y] of [
      [24, 174],
      [90, 81],
      [331, 169],
      [223, 130],
      [128, 149],
      [260, 103],
      [117, 186],
      [300, 188]
    ]) {
      const h = Math.round(1.3 + 1.2 * Math.sin(t * 0.004 + x));
      rect(x - h, y, h * 2 + 1, 1, '#ffffcc');
      rect(x, y - h, 1, 2 * h + 1, '#ffffcc');
    }
  }
  return { paint, portrait };
})();
