/* =========================================================
   NEON HACK — mini-jeu de réflexe de la seconde chance
   ---------------------------------------------------------
   Une serrure néon : un curseur tourne autour du cadran.
   Le joueur touche l'écran (ou Espace / Entrée) quand le
   curseur passe dans la zone lumineuse.
   • Touché dans la zone : un verrou saute, le curseur repart
     dans l'autre sens, plus vite, et la zone suivante est plus
     étroite.
   • Touché à côté : une vie perdue (3 vies).
   Victoire : faire sauter « target » verrous avant la fin du
   chrono (90 s). Défaite : chrono écoulé ou plus de vies.

   • Partie déterministe (graine) : la position du curseur ne
     dépend que de la graine et des instants des touchers.
     verify() rejoue les touchers pour contrôler une victoire.

   API (window.NeonHack) :
     start({ canvas, seed, level, target, time, sfx, onUpdate, labels })
        → Promise<{ won, hits, lives, elapsed, taps, seed, level, target, time }>
     verify(result) → true si la victoire est cohérente
     input() (touche clavier) / pause() / resume() / abort() / resize()
   ========================================================= */
'use strict';
window.NeonHack = (() => {
  const TAU = Math.PI * 2;
  const LIVES = 3;
  const MIN_GAP = 0.12;                 // deux touchers plus rapprochés sont ignorés
  // Réglages par niveau (0 débutant, 1 intermédiaire, 2 pro) : vitesse (rad/s), accélération par verrou,
  // demi-largeur de zone (rad), rétrécissement par verrou, demi-largeur minimale
  const PARAMS = [
    { w0: 1.9, acc: 0.075, z0: 0.48, shrink: 0.014, zmin: 0.24 },
    { w0: 2.2, acc: 0.085, z0: 0.45, shrink: 0.015, zmin: 0.21 },
    { w0: 2.4, acc: 0.09, z0: 0.43, shrink: 0.015, zmin: 0.19 },
  ];

  /* ---------- Cœur logique (sans affichage) ---------- */
  function rng(seed) {   // mulberry32
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const norm = a => ((a % TAU) + TAU) % TAU;
  const angDiff = (a, b) => { let d = norm(a - b); if (d > Math.PI) d -= TAU; return d; };

  function nextZone(g, cur) {
    const P = g.P;
    const dist = 1.75 + g.R() * 2.5;                           // ~100° à ~245° devant le curseur
    return { c: norm(cur + g.dir * dist), hw: Math.max(P.zmin, P.z0 - g.hits * P.shrink) };
  }
  function newGame(seed, level) {
    const R = rng(seed), P = PARAMS[level] || PARAMS[1];
    const g = { R, P, hits: 0, lives: LIVES, a: R() * TAU, t0: 0, dir: R() < 0.5 ? 1 : -1, w: P.w0, last: -1 };
    g.zone = nextZone(g, g.a);
    return g;
  }
  const angleAt = (g, t) => norm(g.a + g.dir * g.w * (t - g.t0));
  /** Un toucher à l'instant t (secondes de jeu, arrondi au ms). Renvoie null si ignoré. */
  function tap(g, t) {
    if (g.lives <= 0 || t - g.last < MIN_GAP) return null;
    g.last = t;
    const cur = angleAt(g, t), d = Math.abs(angDiff(cur, g.zone.c)), zone = g.zone;
    g.a = cur; g.t0 = t;
    if (d <= zone.hw) {
      g.hits++; g.dir = -g.dir; g.w = g.P.w0 + g.hits * g.P.acc;
      g.zone = nextZone(g, cur);
      return { hit: true, perfect: d <= zone.hw * 0.35, at: cur, zone };
    }
    g.lives--;
    return { hit: false, at: cur, zone };
  }

  /** Rejoue une partie gagnée : graine + instants des touchers → la victoire doit se reproduire */
  function verify(res) {
    try {
      if (!res || !res.won || !Array.isArray(res.taps) || !(res.elapsed > 0) || res.elapsed > res.time + 1) return false;
      if (!(res.target >= 1) || !PARAMS[res.level]) return false;
      const g = newGame(res.seed, res.level);
      let prev = -1;
      for (const t of res.taps) {
        if (typeof t !== 'number' || !(t >= 0) || t > res.time || t <= prev) return false;
        prev = t;
        tap(g, t);
        if (g.lives <= 0) return false;
        if (g.hits >= res.target) return true;
      }
      return false;
    } catch (e) { return false; }
  }

  /* ---------- Affichage ---------- */
  let cv, ctx, opts, g, raf = 0, resolveFn = null, gen = 0;
  let W = 0, H = 0, DPR = 1, cx = 0, cy = 0, RAD = 100;
  let running = false, paused = false, ended = null, endT = 0, elapsed = 0, last = 0, introT = 0;
  let taps = [], parts = [], texts = [], rings = [], shake = 0, flashA = 0, flashC = '#fff', glow = 0, trail = [];

  function layout() {
    const r = cv.getBoundingClientRect();
    W = Math.max(200, r.width); H = Math.max(200, r.height); DPR = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    cx = W / 2; cy = H / 2; RAD = Math.max(60, Math.min(W, H) * 0.36);
  }

  function emit() {
    opts.onUpdate && opts.onUpdate({ hits: Math.min(g.hits, opts.target), target: opts.target, lives: g.lives, timeLeft: Math.max(0, opts.time - elapsed), time: opts.time, ended, intro: introT > 0 });
  }

  function doTap() {
    if (!running || paused || ended || introT > 0) return;
    const t = Math.round(elapsed * 1000) / 1000;
    const r = tap(g, t); if (!r) return;
    taps.push(t);
    const px = cx + Math.cos(r.at) * RAD, py = cy + Math.sin(r.at) * RAD;
    if (r.hit) {
      const col = r.perfect ? '#ffd400' : '#39ff88';
      for (let i = 0; i < (r.perfect ? 34 : 20); i++) { const a = Math.random() * TAU, s = 120 + Math.random() * 380; parts.push({ x: px, y: py, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.5 + Math.random() * 0.4, max: 0.9, col, s: 2 + Math.random() * 3 }); }
      rings.push({ r: RAD * 0.3, life: 0.5, max: 0.5, col });
      texts.push({ x: cx, y: cy + RAD * 0.62, txt: r.perfect ? opts.labels.perfect : opts.labels.hit, life: 0.9, max: 0.9, col, size: Math.round(RAD * 0.17) });
      glow = 1; shake = r.perfect ? 6 : 3;
      (r.perfect ? opts.sfx.perfect : opts.sfx.hit)(g.hits);
    } else {
      for (let i = 0; i < 14; i++) { const a = Math.random() * TAU, s = 80 + Math.random() * 260; parts.push({ x: px, y: py, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.4 + Math.random() * 0.3, max: 0.7, col: '#ff2a4a', s: 2 + Math.random() * 2.5 }); }
      texts.push({ x: cx, y: cy + RAD * 0.62, txt: opts.labels.miss, life: 0.9, max: 0.9, col: '#ff2a4a', size: Math.round(RAD * 0.17) });
      shake = 12; flashA = 0.35; flashC = '#ff2a4a';
      opts.sfx.miss();
    }
    emit();
    if (g.hits >= opts.target) finish(true);
    else if (g.lives <= 0) finish(false);
  }

  function finish(won) {
    if (ended) return;
    ended = won ? 'won' : 'lost'; endT = 0;
    if (won) {
      const C = ['#00f0ff', '#ff2fd0', '#39ff88', '#ffd400', '#8a3cff'];
      for (let i = 0; i < 140; i++) parts.push({ x: cx, y: cy, vx: (Math.random() - 0.5) * 900, vy: -Math.random() * 800 - 100, life: 1.2 + Math.random() * 0.8, max: 2, col: C[i % C.length], s: 3 + Math.random() * 4, g: 900, conf: true, rot: Math.random() * 6 });
      opts.sfx.win();
    } else { shake = 14; opts.sfx.lose(); }
    emit();
    const g0 = gen; setTimeout(() => { if (g0 === gen) done(); }, won ? 1900 : 1800);   // ignoré si la manche a été interrompue
  }
  function done() {
    cancelAnimationFrame(raf); raf = 0; running = false; unbind();
    const r = resolveFn; resolveFn = null;
    if (r) r({ won: ended === 'won', hits: g.hits, lives: g.lives, elapsed: +elapsed.toFixed(3), taps: taps.slice(), seed: opts.seed, level: opts.level, target: opts.target, time: opts.time });
  }

  /* ---------- Boucle ---------- */
  function frame(now) {
    raf = requestAnimationFrame(frame);
    let dt = (now - last) / 1000; last = now; if (dt > 0.05) dt = 0.05;
    if (!paused) {
      if (introT > 0) { introT -= dt; if (introT <= 0) { introT = 0; emit(); } }
      else if (!ended) {
        const before = opts.time - elapsed;
        elapsed += dt;
        if (elapsed >= opts.time) { elapsed = opts.time; finish(false); }
        if (Math.floor(before * 4) !== Math.floor((opts.time - elapsed) * 4)) emit();
      } else endT += dt;
      shake = Math.max(0, shake - dt * 30); flashA = Math.max(0, flashA - dt * 1.6); glow = Math.max(0, glow - dt * 2.5);
      for (const p of parts) { p.life -= dt; p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 2; if (!p.g) p.vy *= 1 - dt * 2; if (p.rot !== undefined) p.rot += dt * 8; }
      parts = parts.filter(p => p.life > 0);
      for (const t of texts) { t.life -= dt; t.y -= 26 * dt; }
      texts = texts.filter(t => t.life > 0);
      for (const r of rings) { r.life -= dt; r.r += RAD * 2.4 * dt; }
      rings = rings.filter(r => r.life > 0);
    }
    draw(now);
  }

  function arc(a0, a1, r, w, col, blur) {
    ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.lineWidth = w; ctx.strokeStyle = col;
    ctx.shadowColor = col; ctx.shadowBlur = blur || 0; ctx.stroke(); ctx.shadowBlur = 0;
  }
  function draw(now) {
    const T = now / 1000;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    const tLive = introT > 0 || ended ? (taps.length ? taps[taps.length - 1] : 0) : elapsed;
    const cur = ended || introT > 0 ? (ended ? g.a : angleAt(g, 0)) : angleAt(g, tLive);
    const inZone = !ended && Math.abs(angDiff(cur, g.zone.c)) <= g.zone.hw;

    // Fond du cadran
    const bg = ctx.createRadialGradient(cx, cy, RAD * 0.1, cx, cy, RAD * 1.35);
    bg.addColorStop(0, 'rgba(40,10,80,.55)'); bg.addColorStop(1, 'rgba(5,1,20,0)');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(cx, cy, RAD * 1.35, 0, TAU); ctx.fill();
    // Anneau extérieur décoratif qui tourne
    ctx.setLineDash([RAD * 0.05, RAD * 0.09]);
    arc(T * 0.3, T * 0.3 + TAU, RAD * 1.22, 2, 'rgba(0,240,255,.35)');
    ctx.setLineDash([]);
    arc(-T * 0.18, -T * 0.18 + TAU * 0.3, RAD * 1.3, 2, 'rgba(255,47,208,.35)');
    arc(-T * 0.18 + Math.PI, -T * 0.18 + Math.PI + TAU * 0.3, RAD * 1.3, 2, 'rgba(255,47,208,.35)');
    // Piste
    arc(0, TAU, RAD, RAD * 0.16, 'rgba(255,255,255,.06)');
    arc(0, TAU, RAD + RAD * 0.08, 1.5, 'rgba(0,240,255,.4)');
    arc(0, TAU, RAD - RAD * 0.08, 1.5, 'rgba(0,240,255,.4)');
    // Graduations
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * TAU, l = i % 5 ? 0.05 : 0.1;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * RAD * (1.1), cy + Math.sin(a) * RAD * 1.1);
      ctx.lineTo(cx + Math.cos(a) * RAD * (1.1 + l), cy + Math.sin(a) * RAD * (1.1 + l)); ctx.stroke();
    }
    // Zone cible
    if (!ended) {
      const z = g.zone, pulse = 0.75 + 0.25 * Math.sin(T * 8);
      const zc = inZone ? '#39ff88' : '#ff2fd0';
      ctx.globalAlpha = introT > 0 ? 0.5 : pulse;
      arc(z.c - z.hw, z.c + z.hw, RAD, RAD * 0.16, zc, inZone ? 30 : 20);
      ctx.globalAlpha = 1;
      arc(z.c - z.hw * 0.35, z.c + z.hw * 0.35, RAD, RAD * 0.05, 'rgba(255,255,255,.75)', 8);   // cœur « parfait »
    }
    // Traînée du curseur
    if (!ended && introT <= 0) {
      const len = Math.min(0.9, g.w * 0.14);
      for (let i = 0; i < 10; i++) {
        const k = i / 10, a = cur - g.dir * len * k;
        ctx.globalAlpha = (1 - k) * 0.35; ctx.fillStyle = '#00f0ff';
        ctx.beginPath(); ctx.arc(cx + Math.cos(a) * RAD, cy + Math.sin(a) * RAD, RAD * 0.07 * (1 - k * 0.6), 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    // Curseur (aiguille)
    {
      const col = ended === 'lost' ? '#ff2a4a' : ended === 'won' ? '#39ff88' : '#00f0ff';
      ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.shadowColor = col; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(cur) * RAD * 0.52, cy + Math.sin(cur) * RAD * 0.52);
      ctx.lineTo(cx + Math.cos(cur) * RAD * 1.12, cy + Math.sin(cur) * RAD * 1.12); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + Math.cos(cur) * RAD, cy + Math.sin(cur) * RAD, RAD * 0.07, 0, TAU); ctx.fill();
      ctx.shadowBlur = 0;
    }
    // Cœur de la serrure : verrous sautés
    const ir = RAD * 0.42;
    ctx.fillStyle = 'rgba(5,1,20,.85)'; ctx.beginPath(); ctx.arc(cx, cy, ir, 0, TAU); ctx.fill();
    const n = opts.target, gap = 0.08;
    for (let i = 0; i < n; i++) {
      const a0 = -Math.PI / 2 + i / n * TAU + gap / 2, a1 = -Math.PI / 2 + (i + 1) / n * TAU - gap / 2;
      arc(a0, a1, ir, RAD * 0.06, i < g.hits ? '#39ff88' : 'rgba(255,255,255,.12)', i < g.hits ? 10 + glow * 20 : 0);
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.round(RAD * (0.3 + glow * 0.06))}px Orbitron, sans-serif`;
    ctx.fillStyle = '#fff'; ctx.shadowColor = '#ff2fd0'; ctx.shadowBlur = 16;
    ctx.fillText(String(Math.min(g.hits, n)), cx, cy - RAD * 0.04);
    ctx.shadowBlur = 0;
    ctx.font = `700 ${Math.round(RAD * 0.09)}px Orbitron, sans-serif`; ctx.fillStyle = '#a99ad0';
    ctx.fillText('/ ' + n, cx, cy + RAD * 0.2);
    // Ondes et particules
    for (const r of rings) { ctx.globalAlpha = r.life / r.max; arc(0, TAU, r.r, 3, r.col, 16); }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'lighter';
    for (const p of parts) {
      ctx.globalAlpha = Math.min(1, p.life / p.max * 2); ctx.fillStyle = p.col;
      if (p.conf) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.s, -p.s / 3, p.s * 2, p.s * 0.7); ctx.restore(); }
      else { ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, TAU); ctx.fill(); }
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    for (const t of texts) {
      const k = 1 - t.life / t.max, sc = k < 0.15 ? 0.6 + k / 0.15 * 0.5 : 1.1 - Math.min(0.1, k - 0.15);
      ctx.globalAlpha = Math.min(1, t.life * 2.5); ctx.font = `900 ${Math.round(t.size * sc)}px Orbitron, sans-serif`;
      ctx.shadowColor = t.col; ctx.shadowBlur = 16; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(5,1,12,.85)';
      ctx.strokeText(t.txt, t.x, t.y); ctx.fillStyle = t.col; ctx.fillText(t.txt, t.x, t.y); ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;
    // Flash d'erreur
    if (flashA > 0) { ctx.globalAlpha = flashA; ctx.fillStyle = flashC; ctx.beginPath(); ctx.arc(cx, cy, RAD * 1.35, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    // Intro « objectif » puis 3, 2, 1, GO
    if (introT > 0) {
      ctx.fillStyle = 'rgba(5,1,12,.6)'; ctx.beginPath(); ctx.arc(cx, cy, RAD * 1.35, 0, TAU); ctx.fill();
      const c = Math.ceil(introT / 0.6), k = 1 - ((introT % 0.6) / 0.6);
      const txt = introT > 1.8 ? opts.labels.goal : (c > 0 ? String(c) : 'GO');
      ctx.font = `900 ${Math.round(RAD * (introT > 1.8 ? 0.17 : 0.55 * (1 - k * 0.3)))}px Orbitron, sans-serif`;
      ctx.fillStyle = '#fff'; ctx.shadowColor = '#ff2fd0'; ctx.shadowBlur = 24; ctx.globalAlpha = introT > 1.8 ? 1 : 1 - k * 0.6;
      wrapText(txt, cx, cy, RAD * 2, RAD * 0.22);
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    }
    // Fin : bandeau victoire / défaite
    if (ended) {
      const k = Math.min(1, endT / 0.35);
      ctx.fillStyle = ended === 'won' ? `rgba(10,60,40,${0.6 * k})` : `rgba(60,0,15,${0.65 * k})`;
      ctx.beginPath(); ctx.arc(cx, cy, RAD * 1.35, 0, TAU); ctx.fill();
      const col = ended === 'won' ? '#39ff88' : '#ff2a4a';
      ctx.font = `900 ${Math.round(RAD * 0.2 * easeOutBack(k))}px Orbitron, sans-serif`;
      ctx.fillStyle = '#fff'; ctx.shadowColor = col; ctx.shadowBlur = 30;
      wrapText(ended === 'won' ? opts.labels.win : opts.labels.lose, cx, cy, RAD * 2.2, RAD * 0.26);
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }
  function wrapText(txt, x, y, maxW, lh) {
    const words = String(txt).split(' '), lines = []; let c = '';
    for (const w of words) { const t = c ? c + ' ' + w : w; if (ctx.measureText(t).width > maxW && c) { lines.push(c); c = w; } else c = t; }
    lines.push(c);
    lines.forEach((l, i) => ctx.fillText(l, x, y + (i - (lines.length - 1) / 2) * lh));
  }
  const easeOutBack = k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };

  /* ---------- Entrées ---------- */
  const onDown = e => { e.preventDefault(); doTap(); };
  const onResize = () => { if (running) layout(); };
  function bind() { cv.addEventListener('pointerdown', onDown); window.addEventListener('resize', onResize); }
  function unbind() { if (!cv) return; cv.removeEventListener('pointerdown', onDown); window.removeEventListener('resize', onResize); }

  function start(o) {
    abort();
    opts = o; cv = o.canvas; ctx = cv.getContext('2d');
    g = newGame(o.seed, o.level);
    running = true; paused = false; ended = null; endT = 0; elapsed = 0; introT = 2.6;
    taps = []; parts = []; texts = []; rings = []; trail = []; shake = 0; flashA = 0; glow = 0;
    layout(); bind(); emit();
    last = performance.now(); raf = requestAnimationFrame(frame);
    return new Promise(res => { resolveFn = res; });
  }
  function abort() { gen++; if (raf) cancelAnimationFrame(raf); raf = 0; running = false; unbind(); resolveFn = null; }

  return {
    start, verify, abort, input: doTap,
    pause() { paused = true; },
    resume() { paused = false; last = performance.now(); },
    resize() { if (running) layout(); },
    LIVES,
    // Lecture seule, pour les tests automatiques (copies : ne permet pas de modifier la partie)
    _view() { return g ? { cur: angleAt(g, elapsed), zone: Object.assign({}, g.zone), hits: g.hits, lives: g.lives, intro: introT > 0, ended } : null; },
    // Cœur logique exposé pour les tests automatiques
    _core: { newGame, tap, angleAt, angDiff, PARAMS },
  };
})();
