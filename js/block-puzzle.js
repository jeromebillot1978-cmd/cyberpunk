/* =========================================================
   BLOCK PUZZLE — mini-jeu de la seconde chance
   ---------------------------------------------------------
   Grille 8×8, 3 pièces à placer par glisser-déposer (souris ou
   doigt). Une ligne ou une colonne pleine disparaît.
   Victoire : effacer « target » lignes avant la fin du chrono.
   Défaite : chrono écoulé, ou plus aucune pièce ne rentre.

   • Partie déterministe (graine) : la même graine + les mêmes
     coups redonnent exactement la même partie. verify() rejoue
     les coups pour contrôler une victoire (anti-triche).
   • Génération « bienveillante » : la grille démarre avec des
     rangées presque pleines et les pièces proposées aident
     souvent à finir une ligne → parties de 30 s à 2 min.

   API (window.BlockPuzzle) :
     start({ canvas, seed, target, time, assist, sfx, onUpdate, labels })
        → Promise<{ won, lines, elapsed, moves, seed, target, assist }>
     verify(result) → true si la victoire est cohérente
     pause() / resume() / abort() / resize()
   ========================================================= */
'use strict';
window.BlockPuzzle = (() => {
  const N = 8;
  const COLORS = ['#00f0ff', '#ff2fd0', '#8a3cff', '#ff9d00', '#ffd400', '#39ff88'];
  // Formes : liste de [ligne, colonne]
  const SHAPES = [
    [[0,0]],
    [[0,0],[0,1]], [[0,0],[1,0]],
    [[0,0],[0,1],[0,2]], [[0,0],[1,0],[2,0]],
    [[0,0],[0,1],[1,0]], [[0,0],[0,1],[1,1]], [[0,0],[1,0],[1,1]], [[0,1],[1,0],[1,1]],
    [[0,0],[0,1],[1,0],[1,1]],
    [[0,0],[0,1],[0,2],[0,3]], [[0,0],[1,0],[2,0],[3,0]],
    [[0,0],[1,0],[2,0],[2,1]], [[0,0],[0,1],[0,2],[1,0]], [[0,0],[0,1],[1,1],[2,1]], [[0,2],[1,0],[1,1],[1,2]],
    [[0,1],[1,1],[2,1],[2,0]], [[0,0],[1,0],[1,1],[1,2]], [[0,0],[0,1],[1,0],[2,0]], [[0,0],[0,1],[0,2],[1,2]],
    [[0,0],[0,1],[0,2],[1,1]], [[0,1],[1,0],[1,1],[2,1]], [[0,1],[1,0],[1,1],[1,2]], [[0,0],[1,0],[1,1],[2,0]],
    [[0,1],[0,2],[1,0],[1,1]], [[0,0],[0,1],[1,1],[1,2]], [[0,0],[1,0],[1,1],[2,1]], [[0,1],[1,0],[1,1],[2,0]],
  ];
  const WEIGHT = SHAPES.map(s => s.length === 1 ? 0.6 : s.length === 2 ? 1.1 : s.length === 3 ? 1.3 : 0.75);
  const DIM = SHAPES.map(s => ({ h: 1 + Math.max(...s.map(c => c[0])), w: 1 + Math.max(...s.map(c => c[1])) }));

  /* ---------- Cœur logique (sans affichage) ---------- */
  function rng(seed) {   // mulberry32
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const fits = (b, s, r, c) => SHAPES[s].every(([dr, dc]) => { const y = r + dr, x = c + dc; return y >= 0 && y < N && x >= 0 && x < N && !b[y * N + x]; });
  function anyFit(b, s) { for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (fits(b, s, r, c)) return true; return false; }
  function fullLines(b) {
    const rows = [], cols = [];
    for (let i = 0; i < N; i++) {
      let fr = true, fc = true;
      for (let j = 0; j < N; j++) { if (!b[i * N + j]) fr = false; if (!b[j * N + i]) fc = false; }
      if (fr) rows.push(i); if (fc) cols.push(i);
    }
    return { rows, cols };
  }
  function linesIfPlaced(b, s, r, c) {
    const t = b.slice(); SHAPES[s].forEach(([dr, dc]) => { t[(r + dr) * N + c + dc] = 1; });
    const f = fullLines(t); return f.rows.length + f.cols.length;
  }
  function canClear(b, s) { for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (fits(b, s, r, c) && linesIfPlaced(b, s, r, c) > 0) return true; return false; }
  function weightedShape(R) { let sum = 0; for (const w of WEIGHT) sum += w; let x = R() * sum; for (let i = 0; i < WEIGHT.length; i++) { x -= WEIGHT[i]; if (x <= 0) return i; } return 0; }

  function newGame(seed, assist) {
    const R = rng(seed), b = new Array(N * N).fill(0), col = new Array(N * N).fill(0);
    // Départ : 3 rangées du bas presque pleines + quelques blocs isolés (lignes rapides à finir)
    for (let r = N - 3; r < N; r++) {
      const holes = new Set(); const nh = 2 + Math.floor(R() * 2);
      while (holes.size < nh) holes.add(Math.floor(R() * N));
      for (let c = 0; c < N; c++) if (!holes.has(c)) { b[r * N + c] = 1; col[r * N + c] = 1 + Math.floor(R() * COLORS.length); }
    }
    for (let k = 0; k < 3; k++) { const i = (N - 4) * N + Math.floor(R() * N); b[i] = 1; col[i] = 1 + Math.floor(R() * COLORS.length); }
    // Aucune colonne ne doit être pleine au départ
    for (let c = 0; c < N; c++) { let full = true; for (let r = 0; r < N; r++) if (!b[r * N + c]) full = false; if (full) { b[(N - 1) * N + c] = 0; col[(N - 1) * N + c] = 0; } }
    const g = { R, b, col, tray: [null, null, null], lines: 0, assist };
    refill(g); return g;
  }
  function refill(g) {
    for (let i = 0; i < 3; i++) {
      let s;
      if (g.R() < g.assist) {
        const helpers = []; for (let k = 0; k < SHAPES.length; k++) if (canClear(g.b, k)) helpers.push(k);
        s = helpers.length ? helpers[Math.floor(g.R() * helpers.length)] : weightedShape(g.R);
      } else s = weightedShape(g.R);
      g.tray[i] = { s, color: 1 + Math.floor(g.R() * COLORS.length) };
    }
    // Au moins une pièce doit pouvoir être posée
    if (!g.tray.some(p => anyFit(g.b, p.s))) {
      const order = SHAPES.map((sh, k) => k).sort((x, y) => SHAPES[x].length - SHAPES[y].length);
      const ok = order.find(k => anyFit(g.b, k));
      if (ok !== undefined) g.tray[0] = { s: ok, color: g.tray[0].color };
    }
  }
  /** Joue un coup. Renvoie null si impossible, sinon { rows, cols, cells } */
  function play(g, slot, r, c) {
    const p = g.tray[slot]; if (!p || !fits(g.b, p.s, r, c)) return null;
    const cells = SHAPES[p.s].map(([dr, dc]) => [r + dr, c + dc]);
    cells.forEach(([y, x]) => { g.b[y * N + x] = 1; g.col[y * N + x] = p.color; });
    const f = fullLines(g.b);
    const cleared = [];
    f.rows.forEach(y => { for (let x = 0; x < N; x++) cleared.push([y, x, g.col[y * N + x]]); });
    f.cols.forEach(x => { for (let y = 0; y < N; y++) cleared.push([y, x, g.col[y * N + x]]); });
    cleared.forEach(([y, x]) => { g.b[y * N + x] = 0; g.col[y * N + x] = 0; });
    g.lines += f.rows.length + f.cols.length;
    g.tray[slot] = null;
    if (g.tray.every(t => !t)) refill(g);
    return { rows: f.rows, cols: f.cols, cells, cleared, color: p.color };
  }
  const stuck = g => g.tray.every(p => !p || !anyFit(g.b, p.s));

  /** Rejoue une partie gagnée : graine + coups → la victoire doit se reproduire à l'identique */
  function verify(res) {
    try {
      if (!res || !res.won || !Array.isArray(res.moves) || !(res.elapsed > 0) || res.elapsed > res.time + 1) return false;
      if (res.elapsed < res.moves.length * 0.25) return false;          // coups impossiblement rapides
      const g = newGame(res.seed, res.assist);
      for (const m of res.moves) { if (!play(g, m[0], m[1], m[2])) return false; if (g.lines >= res.target) return true; }
      return false;
    } catch (e) { return false; }
  }

  /* ---------- Affichage et contrôles ---------- */
  let cv, ctx, opts, g, raf = 0, resolveFn = null, gen = 0;
  let W = 0, H = 0, DPR = 1, cell = 30, gx = 0, gy = 0, land = false, slots = [];
  let sprites = {}, spriteSize = 0;
  let running = false, paused = false, ended = null, endT = 0, elapsed = 0, last = 0, introT = 0;
  let drag = null, hover = null, moves = [], combo = 0, comboT = 0, shake = 0;
  let pops = [], fades = [], parts = [], texts = [], trayIn = [0, 0, 0];

  function layout() {
    const r = cv.getBoundingClientRect();
    W = Math.max(200, r.width); H = Math.max(200, r.height); DPR = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    land = W / H > 1.15;
    const pad = 8;
    if (land) {
      cell = Math.floor(Math.min((H - pad * 2) / N, (W - pad * 2) / (N + 0.5 + 3.4)));
      const tw = 3.4 * cell, total = N * cell + 0.5 * cell + tw;
      gx = Math.round((W - total) / 2); gy = Math.round((H - N * cell) / 2);
      const tx = gx + N * cell + 0.5 * cell;
      slots = [0, 1, 2].map(i => ({ x: tx, y: gy + i * (N * cell / 3), w: tw, h: N * cell / 3 }));
    } else {
      cell = Math.floor(Math.min((W - pad * 2) / N, (H - pad * 2) / (N + 0.4 + 3.3)));
      const total = N * cell + 0.4 * cell + 3.3 * cell;
      gx = Math.round((W - N * cell) / 2); gy = Math.round(Math.max(pad, (H - total) / 2));
      const ty = gy + N * cell + 0.4 * cell, sw = Math.min(W - pad * 2, N * cell * 1.15) / 3, sx = (W - sw * 3) / 2;
      slots = [0, 1, 2].map(i => ({ x: sx + i * sw, y: ty, w: sw, h: 3.3 * cell }));
    }
    buildSprites();
  }
  function buildSprites() {
    spriteSize = cell; sprites = {};
    const gpad = Math.ceil(cell * 0.35);
    COLORS.forEach((col, i) => {
      const s = Math.ceil((cell + gpad * 2) * DPR), c = document.createElement('canvas'); c.width = c.height = s;
      const x = c.getContext('2d'); x.scale(DPR, DPR);
      const o = gpad + 1.5, w = cell - 3, rad = cell * 0.2;
      x.shadowColor = col; x.shadowBlur = cell * 0.35;
      const gr = x.createLinearGradient(0, o, 0, o + w); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.18, col); gr.addColorStop(1, shade(col, -0.45));
      x.fillStyle = gr; rrect(x, o, o, w, w, rad); x.fill(); x.shadowBlur = 0;
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1.2; rrect(x, o + 2, o + 2, w - 4, w - 4, rad * 0.7); x.stroke();
      x.fillStyle = 'rgba(255,255,255,.22)'; rrect(x, o + 4, o + 3, w - 8, w * 0.28, rad * 0.5); x.fill();
      sprites[i + 1] = { c, pad: gpad };
    });
  }
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
    r = Math.round(r * (1 + k)); gg = Math.round(gg * (1 + k)); b = Math.round(b * (1 + k));
    return `rgb(${Math.max(0, r)},${Math.max(0, gg)},${Math.max(0, b)})`;
  }
  function rrect(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function blit(color, x, y, size, alpha = 1) {
    const sp = sprites[color]; if (!sp) return;
    const k = size / spriteSize, p = sp.pad * k;
    ctx.globalAlpha = alpha; ctx.drawImage(sp.c, x - p, y - p, size + p * 2, size + p * 2); ctx.globalAlpha = 1;
  }

  /* ---------- Entrées ---------- */
  function pt(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function trayScale() { return Math.min(0.62, ...[0, 1, 2].map(i => { const p = g.tray[i]; if (!p) return 1; const d = DIM[p.s]; return Math.min((slots[i].w * 0.86) / (d.w * cell), (slots[i].h * 0.86) / (d.h * cell)); })); }
  function onDown(e) {
    if (!running || paused || ended || introT > 0) return;
    const p = pt(e);
    for (let i = 0; i < 3; i++) {
      const s = slots[i]; if (!g.tray[i]) continue;
      if (p.x >= s.x && p.x <= s.x + s.w && p.y >= s.y && p.y <= s.y + s.h) {
        drag = { slot: i, x: p.x, y: p.y, touch: e.pointerType !== 'mouse' };
        try { cv.setPointerCapture(e.pointerId); } catch (er) {}
        opts.sfx.pick && opts.sfx.pick(); updateHover(); e.preventDefault(); return;
      }
    }
  }
  function onMove(e) { if (!drag) return; const p = pt(e); drag.x = p.x; drag.y = p.y; updateHover(); e.preventDefault(); }
  function onUp(e) {
    if (!drag) return;
    const d = drag; drag = null;
    if (hover && hover.ok) place(d.slot, hover.r, hover.c);
    else { opts.sfx.invalid && opts.sfx.invalid(); trayIn[d.slot] = 0.35; }
    hover = null; e && e.preventDefault && e.preventDefault();
  }
  function dragOrigin() {
    const d = DIM[g.tray[drag.slot].s];
    const ox = drag.x - d.w * cell / 2;
    const oy = drag.touch ? drag.y - d.h * cell - cell * 0.9 : drag.y - d.h * cell / 2;
    return { ox, oy };
  }
  function updateHover() {
    if (!drag) { hover = null; return; }
    const { ox, oy } = dragOrigin();
    const c = Math.round((ox - gx) / cell), r = Math.round((oy - gy) / cell);
    const s = g.tray[drag.slot].s;
    if (fits(g.b, s, r, c)) {
      const t = g.b.slice(); SHAPES[s].forEach(([dr, dc]) => { t[(r + dr) * N + c + dc] = 1; });
      hover = { r, c, ok: true, lines: fullLines(t) };
    } else hover = null;
  }

  /* ---------- Coups, effets ---------- */
  function place(slot, r, c) {
    const res = play(g, slot, r, c); if (!res) return;
    moves.push([slot, r, c]);
    const now = performance.now();
    res.cells.forEach(([y, x]) => pops.push({ y, x, t: now }));
    const n = res.rows.length + res.cols.length;
    if (n) {
      combo++; comboT = 2.2;
      res.cleared.forEach(([y, x, col], k) => {
        fades.push({ y, x, col, t: now + k * 6 });
        const cx = gx + (x + 0.5) * cell, cy = gy + (y + 0.5) * cell, cc = COLORS[(col || 1) - 1];
        for (let i = 0; i < 4; i++) parts.push({ x: cx, y: cy, vx: (Math.random() - 0.5) * 420, vy: (Math.random() - 0.8) * 420, life: 0.6 + Math.random() * 0.4, max: 1, col: cc, s: 2 + Math.random() * 3 });
      });
      const label = (n > 1 ? opts.labels.lines.replace('{n}', n) : opts.labels.line) + (combo > 1 ? '  ' + opts.labels.combo.replace('{n}', combo) : '');
      const ty = gy + ((res.rows.length ? res.rows[0] : res.cleared[0][0]) + 0.5) * cell;
      texts.push({ x: gx + N * cell / 2, y: Math.max(gy + cell, Math.min(gy + (N - 1) * cell, ty)), txt: label, life: 1.2, max: 1.2, col: n > 1 || combo > 1 ? '#ffd400' : '#ffffff', size: Math.round(cell * (n > 1 ? 0.62 : 0.5)) });
      shake = Math.min(10, 3 + n * 2);
      (n > 1 || combo > 1 ? opts.sfx.combo : opts.sfx.clear)();
    } else { combo = 0; opts.sfx.place(); }
    if (g.tray.every(t => t)) trayIn = [1, 1, 1];      // nouvelle série de pièces : elles glissent en place
    emit();
    if (g.lines >= opts.target) finish(true);
    else if (stuck(g)) finish(false);
  }
  function finish(won) {
    if (ended) return;
    ended = won ? 'won' : 'lost'; endT = 0; drag = null; hover = null;
    if (won) {
      for (let i = 0; i < 140; i++) parts.push({ x: W / 2, y: gy + N * cell * 0.45, vx: (Math.random() - 0.5) * 900, vy: -Math.random() * 800 - 100, life: 1.2 + Math.random() * 0.8, max: 2, col: COLORS[i % COLORS.length], s: 3 + Math.random() * 4, g: 900, conf: true, rot: Math.random() * 6 });
      opts.sfx.win();
    } else { shake = 14; opts.sfx.lose(); }
    emit();
    const g0 = gen; setTimeout(() => { if (g0 === gen) done(); }, won ? 1900 : 1800);   // ignoré si la manche a été interrompue
  }
  function done() {
    cancelAnimationFrame(raf); raf = 0; running = false; unbind();
    const r = resolveFn; resolveFn = null;
    if (r) r({ won: ended === 'won', lines: g.lines, elapsed: +elapsed.toFixed(2), moves: moves.slice(), seed: opts.seed, target: opts.target, assist: opts.assist, time: opts.time });
  }
  function emit() { opts.onUpdate && opts.onUpdate({ lines: Math.min(g.lines, opts.target), target: opts.target, timeLeft: Math.max(0, opts.time - elapsed), time: opts.time, ended, intro: introT > 0 }); }

  /* ---------- Boucle ---------- */
  function frame(now) {
    raf = requestAnimationFrame(frame);
    let dt = (now - last) / 1000; last = now; if (dt > 0.05) dt = 0.05;
    if (!paused) {
      if (introT > 0) { introT -= dt; if (introT <= 0) { introT = 0; emit(); } }
      else if (!ended) { elapsed += dt; if (elapsed >= opts.time) { elapsed = opts.time; finish(false); } }
      else endT += dt;
      comboT -= dt; shake = Math.max(0, shake - dt * 30);
      for (let i = 0; i < 3; i++) trayIn[i] = Math.max(0, trayIn[i] - dt * 4);
      for (const p of parts) { p.life -= dt; p.vy += (p.g || 600) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 1.5; if (p.rot !== undefined) p.rot += dt * 8; }
      parts = parts.filter(p => p.life > 0);
      for (const t of texts) { t.life -= dt; t.y -= 30 * dt; }
      texts = texts.filter(t => t.life > 0);
      if (!ended && Math.floor((opts.time - elapsed) * 4) !== Math.floor((opts.time - elapsed + dt) * 4)) emit();
    }
    draw(now);
  }
  function draw(now) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    // Plateau
    ctx.fillStyle = 'rgba(5,1,20,.75)'; rrect(ctx, gx - 6, gy - 6, N * cell + 12, N * cell + 12, 10); ctx.fill();
    ctx.strokeStyle = ended === 'won' ? '#39ff88' : ended === 'lost' ? '#ff2a4a' : 'rgba(0,240,255,.55)'; ctx.lineWidth = 2;
    ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 14; ctx.stroke(); ctx.shadowBlur = 0;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      ctx.fillStyle = (r + c) % 2 ? 'rgba(255,255,255,.035)' : 'rgba(255,255,255,.06)';
      rrect(ctx, gx + c * cell + 2, gy + r * cell + 2, cell - 4, cell - 4, cell * 0.16); ctx.fill();
    }
    // Lignes qui seraient effacées (aperçu)
    if (hover && hover.ok) {
      ctx.fillStyle = 'rgba(255,255,255,.13)';
      hover.lines.rows.forEach(r => ctx.fillRect(gx, gy + r * cell, N * cell, cell));
      hover.lines.cols.forEach(c => ctx.fillRect(gx + c * cell, gy, cell, N * cell));
    }
    // Blocs posés
    const lostK = ended === 'lost' ? Math.min(1, endT / 0.9) : 0;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const col = g.col[r * N + c]; if (!col) continue;
      let size = cell;
      const pop = pops.find(p => p.y === r && p.x === c);
      if (pop) { const k = (now - pop.t) / 220; if (k < 1) size = cell * (0.75 + 0.25 * easeOutBack(k)); }
      const off = (cell - size) / 2;
      if (lostK > 0 && (N - r) / N < lostK + 0.15) { ctx.globalAlpha = 0.9; ctx.fillStyle = '#3a3150'; rrect(ctx, gx + c * cell + 2, gy + r * cell + 2, cell - 4, cell - 4, cell * 0.2); ctx.fill(); ctx.globalAlpha = 1; continue; }
      blit(col, gx + c * cell + off, gy + r * cell + off, size);
    }
    pops = pops.filter(p => now - p.t < 240);
    // Blocs effacés : flash blanc puis disparition
    for (const f of fades) {
      const k = (now - f.t) / 380; if (k < 0 || k > 1) continue;
      const s = cell * (1 - k * 0.6), off = (cell - s) / 2;
      blit(f.col || 1, gx + f.x * cell + off, gy + f.y * cell + off, s, 1 - k);
      ctx.globalAlpha = (1 - k) * 0.8; ctx.fillStyle = '#fff'; rrect(ctx, gx + f.x * cell + off, gy + f.y * cell + off, s, s, s * 0.2); ctx.fill(); ctx.globalAlpha = 1;
    }
    fades = fades.filter(f => now - f.t < 400);
    // Fantôme de la pièce déplacée
    if (drag && hover && hover.ok) {
      const p = g.tray[drag.slot];
      SHAPES[p.s].forEach(([dr, dc]) => blit(p.color, gx + (hover.c + dc) * cell, gy + (hover.r + dr) * cell, cell, 0.38));
    }
    // Plateau des pièces
    const ts = trayScale();
    for (let i = 0; i < 3; i++) {
      const s = slots[i], p = g.tray[i];
      ctx.fillStyle = 'rgba(255,255,255,.03)'; rrect(ctx, s.x + 4, s.y + 4, s.w - 8, s.h - 8, 10); ctx.fill();
      if (!p || (drag && drag.slot === i)) continue;
      const d = DIM[p.s], cs = cell * ts, ok = anyFit(g.b, p.s);
      const k = easeOutCubic(1 - trayIn[i]);
      const px = s.x + (s.w - d.w * cs) / 2 + (land ? 0 : (1 - k) * 40), py = s.y + (s.h - d.h * cs) / 2 + (land ? (1 - k) * 40 : 0);
      SHAPES[p.s].forEach(([dr, dc]) => blit(ok ? p.color : 1, px + dc * cs, py + dr * cs, cs, (ok ? 1 : 0.28) * k));
    }
    // Pièce tenue
    if (drag) {
      const p = g.tray[drag.slot], { ox, oy } = dragOrigin();
      SHAPES[p.s].forEach(([dr, dc]) => blit(p.color, ox + dc * cell, oy + dr * cell, cell, 0.95));
    }
    // Particules et textes
    ctx.globalCompositeOperation = 'lighter';
    for (const p of parts) {
      ctx.globalAlpha = Math.min(1, p.life / p.max * 2); ctx.fillStyle = p.col;
      if (p.conf) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.s, -p.s / 3, p.s * 2, p.s * 0.7); ctx.restore(); }
      else { ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 7); ctx.fill(); }
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const t of texts) {
      const k = 1 - t.life / t.max, sc = k < 0.15 ? 0.6 + k / 0.15 * 0.5 : 1.1 - Math.min(0.1, (k - 0.15));
      ctx.globalAlpha = Math.min(1, t.life * 2.5); ctx.font = `900 ${Math.round(t.size * sc)}px Orbitron, sans-serif`;
      ctx.shadowColor = t.col; ctx.shadowBlur = 16; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(5,1,12,.85)'; ctx.strokeText(t.txt, t.x, t.y, N * cell - 12); ctx.fillStyle = t.col; ctx.fillText(t.txt, t.x, t.y, N * cell - 12); ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;
    // Intro « 3, 2, 1 » puis GO
    if (introT > 0) {
      ctx.fillStyle = 'rgba(5,1,12,.55)'; ctx.fillRect(gx - 6, gy - 6, N * cell + 12, N * cell + 12);
      const n = Math.ceil(introT / 0.6), k = 1 - ((introT % 0.6) / 0.6);
      const txt = introT > 1.8 ? opts.labels.goal : (n > 0 ? String(n) : 'GO');
      ctx.font = `900 ${Math.round(cell * (introT > 1.8 ? 0.55 : 1.6 * (1 - k * 0.3)))}px Orbitron, sans-serif`;
      ctx.fillStyle = '#fff'; ctx.shadowColor = '#ff2fd0'; ctx.shadowBlur = 24; ctx.globalAlpha = introT > 1.8 ? 1 : 1 - k * 0.6;
      wrapText(txt, gx + N * cell / 2, gy + N * cell / 2, N * cell - 20, cell * 0.7);
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    }
    // Fin : bandeau victoire / défaite
    if (ended) {
      const k = Math.min(1, endT / 0.35);
      ctx.fillStyle = ended === 'won' ? `rgba(10,60,40,${0.55 * k})` : `rgba(60,0,15,${0.6 * k})`;
      ctx.fillRect(gx - 6, gy - 6, N * cell + 12, N * cell + 12);
      const col = ended === 'won' ? '#39ff88' : '#ff2a4a';
      ctx.font = `900 ${Math.round(cell * 0.78 * easeOutBack(k))}px Orbitron, sans-serif`;
      ctx.fillStyle = '#fff'; ctx.shadowColor = col; ctx.shadowBlur = 30;
      wrapText(ended === 'won' ? opts.labels.win : opts.labels.lose, gx + N * cell / 2, gy + N * cell / 2, N * cell - 16, cell * 0.9);
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }
  function wrapText(txt, x, y, maxW, lh) {
    const words = String(txt).split(' '), lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    lines.push(cur);
    lines.forEach((l, i) => ctx.fillText(l, x, y + (i - (lines.length - 1) / 2) * lh));
  }
  const easeOutBack = k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
  const easeOutCubic = k => 1 - Math.pow(1 - k, 3);

  const onResize = () => { if (running) layout(); };
  function bind() {
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
    window.addEventListener('resize', onResize);
  }
  function unbind() {
    if (!cv) return;
    cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointermove', onMove);
    cv.removeEventListener('pointerup', onUp); cv.removeEventListener('pointercancel', onUp);
    window.removeEventListener('resize', onResize);
  }

  function start(o) {
    abort();
    opts = o; cv = o.canvas; ctx = cv.getContext('2d');
    g = newGame(o.seed, o.assist);
    running = true; paused = false; ended = null; endT = 0; elapsed = 0; introT = 3.4;
    drag = null; hover = null; moves = []; combo = 0; comboT = 0; shake = 0; pops = []; fades = []; parts = []; texts = []; trayIn = [1, 1, 1];
    layout(); bind(); emit();
    last = performance.now(); raf = requestAnimationFrame(frame);
    return new Promise(res => { resolveFn = res; });
  }
  function abort() { gen++; if (raf) cancelAnimationFrame(raf); raf = 0; running = false; unbind(); resolveFn = null; }

  return {
    start, verify, abort,
    pause() { paused = true; if (drag) onUp(); },
    resume() { paused = false; last = performance.now(); },
    resize() { if (running) layout(); },
    // Lecture seule, pour les tests automatiques (copies : ne permet pas de modifier la partie)
    _view() { return g ? { gx, gy, cell, slots: slots.map(o => Object.assign({}, o)), board: g.b.slice(), tray: g.tray.map(t => t && t.s), lines: g.lines, intro: introT > 0, ended } : null; },
    // Cœur logique exposé pour les tests de durée (simulation)
    _core: { newGame, play, stuck, fits, SHAPES, DIM, N },
  };
})();
