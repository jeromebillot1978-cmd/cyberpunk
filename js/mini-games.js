/* =========================================================
   MINI-JEUX DE LA SECONDE CHANCE (10 jeux, 2 min max chacun)
   ---------------------------------------------------------
   Un moteur commun (chrono, vies, intro « 3, 2, 1 », effets,
   bandeau de fin) + 10 jeux courts au style néon :
     drones  — Tir aux drones   : touche les drones avant qu'ils s'échappent
     simon   — Séquence         : répète la suite de couleurs
     pairs   — Mémoire          : retrouve les 8 paires
     order   — Dans l'ordre     : touche les nombres de 1 à N
     dodge   — Esquive          : survis à la pluie de débris
     bricks  — Casse-briques    : détruis toutes les briques
     stack   — Empile           : empile les blocs sans les rater
     stroop  — Couleurs         : touche la couleur de l'ENCRE
     math    — Calcul éclair    : trouve le bon résultat
     whack   — Nœuds            : touche les nœuds bleus, pas les rouges

   Chaque jeu dessine dans un « terrain » logique de 400×560
   (portrait) ou 560×400 (paysage), mis à l'échelle de l'écran.

   API (window.MiniGames) :
     ids                         → liste des jeux
     cfg(id, level)              → { target, time, lives, … }
     icon(id)                    → id du symbole SVG
     start({ canvas, id, seed, level, labels, sfx, onUpdate })
        → Promise<{ won, id, progress, lives, elapsed, actions, seed, level, target, time }>
     verify(result)              → contrôle de cohérence d'une victoire
     key(code, down) / pause() / resume() / abort() / resize()
   ========================================================= */
'use strict';
window.MiniGames = (() => {
  const TAU = Math.PI * 2;
  const COL = { cyan: '#00f0ff', pink: '#ff2fd0', violet: '#8a3cff', orange: '#ff9d00', yellow: '#ffd400', green: '#39ff88', red: '#ff2a4a' };
  const NEON = [COL.cyan, COL.pink, COL.violet, COL.orange, COL.yellow, COL.green];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * clamp(k, 0, 1);
  function rng(seed) {   // mulberry32
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function shuffle(a, R) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  /* ---------- Dessin ---------- */
  function rr(c, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function txt(c, s, x, y, size, col, blur, maxW) {
    c.font = `900 ${Math.round(size)}px Orbitron, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (blur) { c.shadowColor = col; c.shadowBlur = blur; }
    c.fillStyle = col; c.fillText(s, x, y, maxW); c.shadowBlur = 0;
  }
  function glowFill(c, col, blur) { c.fillStyle = col; c.shadowColor = col; c.shadowBlur = blur; c.fill(); c.shadowBlur = 0; }
  function glowStroke(c, col, w, blur) { c.strokeStyle = col; c.lineWidth = w; c.shadowColor = col; c.shadowBlur = blur; c.stroke(); c.shadowBlur = 0; }
  function poly(c, x, y, r, n, rot) { c.beginPath(); for (let i = 0; i < n; i++) { const a = rot + i / n * TAU; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); }
  // 8 symboles distincts (jeu des paires)
  function symbol(c, k, x, y, r, col) {
    c.save(); c.lineJoin = 'round';
    switch (k) {
      case 0: c.beginPath(); c.arc(x, y, r, 0, TAU); break;
      case 1: rr(c, x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7, r * 0.2); break;
      case 2: poly(c, x, y + r * 0.15, r * 1.05, 3, -Math.PI / 2); break;
      case 3: poly(c, x, y, r * 1.05, 4, 0); break;
      case 4: c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * TAU, rad = i % 2 ? r * 0.45 : r * 1.05; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rad, y + Math.sin(a) * rad); } c.closePath(); break;
      case 5: c.beginPath(); { const t = r * 0.32; c.moveTo(x - t, y - r); c.lineTo(x + t, y - r); c.lineTo(x + t, y - t); c.lineTo(x + r, y - t); c.lineTo(x + r, y + t); c.lineTo(x + t, y + t); c.lineTo(x + t, y + r); c.lineTo(x - t, y + r); c.lineTo(x - t, y + t); c.lineTo(x - r, y + t); c.lineTo(x - r, y - t); c.lineTo(x - t, y - t); c.closePath(); } break;
      case 6: poly(c, x, y, r, 6, 0); break;
      default: c.beginPath(); c.arc(x, y, r, 0, TAU); c.moveTo(x + r * 0.45, y); c.arc(x, y, r * 0.45, 0, TAU, true); break;
    }
    glowFill(c, col, 14); c.restore();
  }

  /* =========================================================
     LES 10 JEUX
     Chaque jeu : make(E) → { update(dt, T), draw(c, T), down(x, y), move(x, y, on), up(x, y), key(code, down) }
     E : terrain F {w,h}, aléa R, niveau, progression, et les actions
         hit() (objectif +1), miss() (vie perdue), effets…
     ========================================================= */
  const GAMES = {};

  /* ---------- 1. TIR AUX DRONES ---------- */
  GAMES.drones = {
    icon: 'i-target', minTime: 6,
    cfg: [{ target: 14, time: 75, lives: 3 }, { target: 17, time: 75, lives: 3 }, { target: 20, time: 75, lives: 3 }],
    make(E) {
      const F = E.F, RD = 22; let ds = [], acc = 0.3, aim = null;
      function spawn() {
        const k = E.progress / E.target, left = E.R() < 0.5, y = 60 + E.R() * (F.h - 120);
        const sp = (105 + 75 * k + 22 * E.level) * (0.85 + E.R() * 0.3) * (F.w / 400);
        ds.push({ x: left ? -RD : F.w + RD, y0: y, y, vx: left ? sp : -sp, t: E.R() * 6, f: 1.4 + E.R() * 2, amp: 8 + E.R() * 24, col: [COL.pink, COL.violet, COL.orange][Math.floor(E.R() * 3)] });
      }
      return {
        update(dt) {
          const k = E.progress / E.target; acc -= dt;
          if (acc <= 0 && ds.length < 4 + E.level) { spawn(); acc = lerp(1.15, 0.55, k) - E.level * 0.08; }
          for (const d of ds) {
            d.x += d.vx * dt; d.t += dt; d.y = d.y0 + Math.sin(d.t * d.f) * d.amp;
            if ((d.vx > 0 && d.x > F.w + RD) || (d.vx < 0 && d.x < -RD)) { d.gone = 1; E.text(d.vx > 0 ? F.w - 70 : 70, clamp(d.y, 30, F.h - 30), E.labels.escaped, COL.red, 18); E.miss(); }
          }
          ds = ds.filter(d => !d.gone);
          if (aim) { aim.t -= dt; if (aim.t <= 0) aim = null; }
        },
        down(x, y) {
          aim = { x, y, t: 0.3 };
          let best = null, bd = 1e9;
          for (const d of ds) { const dd = Math.hypot(d.x - x, d.y - y); if (dd < bd) { bd = dd; best = d; } }
          if (best && bd < RD * 1.9) { ds = ds.filter(d => d !== best); E.burst(best.x, best.y, best.col, 26); E.burst(best.x, best.y, '#fff', 8, 180); E.sfx('good'); E.hit(); }
          else E.sfx('pop');
        },
        draw(c, T) {
          c.strokeStyle = 'rgba(0,240,255,.07)'; c.lineWidth = 1;
          for (let x = 0; x <= F.w; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, F.h); c.stroke(); }
          for (let y = 0; y <= F.h; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(F.w, y); c.stroke(); }
          for (const d of ds) {
            c.save(); c.translate(d.x, d.y);
            c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3;
            c.beginPath(); c.moveTo(-18, -10); c.lineTo(18, 10); c.moveTo(18, -10); c.lineTo(-18, 10); c.stroke();
            const sp = Math.abs(Math.sin(T * 40 + d.t)) * 9 + 2;
            c.fillStyle = 'rgba(200,240,255,.6)';
            for (const [px, py] of [[-18, -10], [18, -10], [-18, 10], [18, 10]]) { c.beginPath(); c.ellipse(px, py, sp, 2.2, 0, 0, TAU); c.fill(); }
            c.beginPath(); c.arc(0, 0, 12, 0, TAU); glowFill(c, d.col, 16);
            c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.fillStyle = '#12051f'; c.fill();
            c.beginPath(); c.arc(d.vx > 0 ? 2 : -2, 0, 3.6, 0, TAU); glowFill(c, COL.red, 10);
            c.restore();
          }
          if (aim) {
            c.globalAlpha = aim.t / 0.3; c.strokeStyle = COL.cyan; c.lineWidth = 2;
            c.beginPath(); c.arc(aim.x, aim.y, 16, 0, TAU); c.moveTo(aim.x - 24, aim.y); c.lineTo(aim.x - 8, aim.y); c.moveTo(aim.x + 8, aim.y); c.lineTo(aim.x + 24, aim.y);
            c.moveTo(aim.x, aim.y - 24); c.lineTo(aim.x, aim.y - 8); c.moveTo(aim.x, aim.y + 8); c.lineTo(aim.x, aim.y + 24); c.stroke(); c.globalAlpha = 1;
          }
        },
      };
    },
  };

  /* ---------- 2. SÉQUENCE (mémoire des couleurs) ---------- */
  GAMES.simon = {
    icon: 'i-sound', minTime: 8,
    cfg: [{ target: 5, time: 90, lives: 3 }, { target: 6, time: 90, lives: 3 }, { target: 7, time: 90, lives: 3 }],
    make(E) {
      const F = E.F, PC = [COL.cyan, COL.pink, COL.yellow, COL.green];
      const r4 = () => Math.floor(E.R() * 4);
      let seq = [], phase = 'show', i = -1, lit = -1, tm = 0.4, pos = 0; const press = [0, 0, 0, 0];
      for (let k = 0; k < (E.level ? 3 : 2); k++) seq.push(r4());
      const onT = () => Math.max(0.28, 0.52 - E.progress * 0.035);
      function geo() {
        const s = Math.min(F.w, F.h) * 0.34, g = s * 0.12, cx = F.w / 2, cy = F.h / 2 + 22;
        return [0, 1, 2, 3].map(k => ({ x: cx - s - g / 2 + (k % 2) * (s + g), y: cy - s - g / 2 + Math.floor(k / 2) * (s + g), s }));
      }
      function show(delay) { phase = 'show'; i = -1; lit = -1; tm = delay; }
      return {
        update(dt) {
          for (let k = 0; k < 4; k++) press[k] = Math.max(0, press[k] - dt * 3.2);
          if (phase !== 'show') return;
          tm -= dt; if (tm > 0) return;
          if (lit >= 0) { lit = -1; tm = 0.14; return; }
          i++;
          if (i >= seq.length) { phase = 'input'; pos = 0; return; }
          lit = seq[i]; press[lit] = 1; tm = onT(); E.tone(lit);
        },
        down(x, y) {
          if (phase !== 'input') return;
          const g = geo(), p = g.findIndex(q => x >= q.x && x <= q.x + q.s && y >= q.y && y <= q.y + q.s); if (p < 0) return;
          press[p] = 1; E.tone(p);
          if (p === seq[pos]) {
            pos++;
            if (pos >= seq.length) {
              E.burst(F.w / 2, F.h / 2 + 22, COL.green, 30); E.text(F.w / 2, 70, E.labels.ok, COL.green, 24); E.sfx('good'); E.hit();
              if (!E.over()) { seq.push(r4()); show(0.9); }
            }
          } else { E.miss(); if (!E.over()) show(1.1); }
        },
        draw(c, T) {
          const g = geo();
          g.forEach((q, k) => {
            const p = press[k], col = PC[k];
            rr(c, q.x, q.y, q.s, q.s, q.s * 0.18);
            c.globalAlpha = 0.16 + p * 0.84; glowFill(c, col, p * 40); c.globalAlpha = 1;
            rr(c, q.x, q.y, q.s, q.s, q.s * 0.18); glowStroke(c, col, 3, 10);
          });
          const show = phase === 'show';
          txt(c, show ? E.labels.watch : E.labels.you, F.w / 2, 40, 20, show ? COL.pink : COL.cyan, 14);
          txt(c, seq.length + '', F.w / 2, F.h / 2 + 22, 26, '#fff', 12);
        },
      };
    },
  };

  /* ---------- 3. MÉMOIRE (paires) ---------- */
  GAMES.pairs = {
    icon: 'i-grid', minTime: 5,
    cfg: [{ target: 8, time: 70, lives: 0 }, { target: 8, time: 60, lives: 0 }, { target: 8, time: 52, lives: 0 }],
    make(E) {
      const F = E.F, N = 4;
      const cards = shuffle([0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7], E.R).map(s => ({ s, open: false, done: false, f: 1 }));
      let preview = [2.4, 1.8, 1.3][E.level] || 1.8, busy = 0, first = -1, pair = null;
      const SC = [COL.cyan, COL.pink, COL.yellow, COL.green, COL.orange, COL.violet, '#ffffff', '#4da3ff'];
      function geo() { const sz = Math.min((F.w - 30) / N, (F.h - 70) / N), ox = (F.w - sz * N) / 2, oy = (F.h - sz * N) / 2 + 18; return { sz, ox, oy }; }
      return {
        update(dt) {
          if (preview > 0) { preview -= dt; if (preview <= 0) cards.forEach(cd => cd.open = false); }
          if (busy > 0) { busy -= dt; if (busy <= 0 && pair) { cards[pair[0]].open = cards[pair[1]].open = false; pair = null; } }
          for (const cd of cards) { const tg = (cd.open || cd.done || preview > 0) ? 1 : 0; cd.f += clamp(tg - cd.f, -dt * 7, dt * 7); }
        },
        down(x, y) {
          if (preview > 0 || busy > 0) return;
          const { sz, ox, oy } = geo(), cx = Math.floor((x - ox) / sz), cy = Math.floor((y - oy) / sz);
          if (cx < 0 || cy < 0 || cx >= N || cy >= N) return;
          const idx = cy * N + cx, cd = cards[idx]; if (cd.open || cd.done) return;
          cd.open = true; E.sfx('pop');
          if (first < 0) { first = idx; return; }
          const a = cards[first];
          if (a.s === cd.s) {
            a.done = cd.done = true;
            [first, idx].forEach(k => E.burst(ox + (k % N + 0.5) * sz, oy + (Math.floor(k / N) + 0.5) * sz, SC[cd.s], 14));
            E.sfx('good'); E.hit();
          } else { busy = 0.75; pair = [first, idx]; E.miss(); }
          first = -1;
        },
        draw(c) {
          const { sz, ox, oy } = geo();
          if (preview > 0) txt(c, E.labels.memorize, F.w / 2, oy - 22, 18, COL.pink, 12);
          cards.forEach((cd, k) => {
            const x = ox + (k % N) * sz + 4, y = oy + Math.floor(k / N) * sz + 4, s = sz - 8;
            const sx = Math.abs(cd.f * 2 - 1), face = cd.f > 0.5;
            c.save(); c.translate(x + s / 2, y + s / 2); c.scale(Math.max(0.04, sx), 1);
            rr(c, -s / 2, -s / 2, s, s, s * 0.14);
            if (face) {
              c.fillStyle = cd.done ? 'rgba(57,255,136,.12)' : 'rgba(20,6,40,.95)'; c.fill();
              rr(c, -s / 2, -s / 2, s, s, s * 0.14); glowStroke(c, cd.done ? COL.green : SC[cd.s], 2, 8);
              symbol(c, cd.s, 0, 0, s * 0.27, SC[cd.s]);
            } else {
              const gr = c.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2); gr.addColorStop(0, '#3a1170'); gr.addColorStop(1, '#14052b');
              c.fillStyle = gr; c.fill(); rr(c, -s / 2, -s / 2, s, s, s * 0.14); glowStroke(c, 'rgba(0,240,255,.55)', 2, 6);
              txt(c, '?', 0, 2, s * 0.36, 'rgba(255,255,255,.35)');
            }
            c.restore();
          });
        },
      };
    },
  };

  /* ---------- 4. DANS L'ORDRE (1 → N) ---------- */
  GAMES.order = {
    icon: 'i-list', minTime: 5,
    cfg: [{ target: 16, time: 45, lives: 3, n: 4 }, { target: 16, time: 38, lives: 3, n: 4 }, { target: 25, time: 55, lives: 3, n: 5 }],
    make(E) {
      const F = E.F, N = E.cfg.n, nums = shuffle(Array.from({ length: N * N }, (_, i) => i + 1), E.R);
      const fx = new Array(N * N).fill(0), bad = new Array(N * N).fill(0); let next = 1;
      function geo() { const sz = Math.min((F.w - 30) / N, (F.h - 80) / N), ox = (F.w - sz * N) / 2, oy = (F.h - sz * N) / 2 + 22; return { sz, ox, oy }; }
      return {
        update(dt) { for (let i = 0; i < fx.length; i++) { fx[i] = Math.max(0, fx[i] - dt * 3); bad[i] = Math.max(0, bad[i] - dt * 3); } },
        peek() { const { sz, ox, oy } = geo(), i = nums.indexOf(next); return i < 0 ? null : { x: ox + (i % N + 0.5) * sz, y: oy + (Math.floor(i / N) + 0.5) * sz }; },
        down(x, y) {
          const { sz, ox, oy } = geo(), cx = Math.floor((x - ox) / sz), cy = Math.floor((y - oy) / sz);
          if (cx < 0 || cy < 0 || cx >= N || cy >= N) return;
          const i = cy * N + cx, v = nums[i]; if (v < next) return;
          if (v === next) { next++; fx[i] = 1; E.burst(ox + (cx + 0.5) * sz, oy + (cy + 0.5) * sz, COL.green, 12); E.sfx('good'); E.hit(); }
          else { bad[i] = 1; E.miss(); }
        },
        draw(c) {
          const { sz, ox, oy } = geo();
          txt(c, E.labels.next + ' ' + Math.min(next, N * N), F.w / 2, oy - 26, 20, COL.cyan, 12);
          nums.forEach((v, i) => {
            const x = ox + (i % N) * sz + 4, y = oy + Math.floor(i / N) * sz + 4, s = sz - 8, done = v < next;
            rr(c, x, y, s, s, s * 0.16);
            c.fillStyle = bad[i] > 0 ? `rgba(255,42,74,${0.2 + bad[i] * 0.5})` : done ? `rgba(57,255,136,${0.08 + fx[i] * 0.5})` : 'rgba(20,6,40,.9)'; c.fill();
            rr(c, x, y, s, s, s * 0.16); glowStroke(c, done ? 'rgba(57,255,136,.5)' : bad[i] > 0 ? COL.red : 'rgba(0,240,255,.6)', 2, done ? 0 : 8);
            txt(c, String(v), x + s / 2, y + s / 2 + 1, s * 0.4, done ? 'rgba(255,255,255,.25)' : '#fff', done ? 0 : 10);
          });
        },
      };
    },
  };

  /* ---------- 5. ESQUIVE (survie) ---------- */
  GAMES.dodge = {
    icon: 'i-shield', minTime: 0, survive: true, noActions: true,
    cfg: [{ target: 30, time: 30, lives: 3 }, { target: 35, time: 35, lives: 3 }, { target: 40, time: 40, lives: 3 }],
    make(E) {
      const F = E.F, ship = { x: F.w / 2, tx: F.w / 2, y: F.h - 60, r: 15 };
      let obs = [], acc = 0.6, inv = 0, dir = 0, lines = [];
      for (let i = 0; i < 24; i++) lines.push({ x: E.R() * F.w, y: E.R() * F.h, l: 10 + E.R() * 30 });
      function spawn() {
        const k = E.elapsed / E.time, w = 40 + E.R() * F.w * 0.26;
        obs.push({ x: E.R() * (F.w - w), y: -30, w, h: 14 + E.R() * 12, vy: (170 + 190 * k + 40 * E.level) * (F.h / 560) * (0.85 + E.R() * 0.3), col: [COL.pink, COL.violet, COL.orange][Math.floor(E.R() * 3)] });
      }
      return {
        update(dt) {
          const k = E.elapsed / E.time; acc -= dt;
          if (acc <= 0) { spawn(); acc = lerp(0.65, 0.32, k) - E.level * 0.04; }
          ship.tx = clamp(ship.tx + dir * F.w * 1.1 * dt, ship.r, F.w - ship.r);
          ship.x += (ship.tx - ship.x) * Math.min(1, dt * 16);
          inv = Math.max(0, inv - dt);
          for (const o of obs) {
            o.y += o.vy * dt;
            if (inv <= 0) {
              const nx = clamp(ship.x, o.x, o.x + o.w), ny = clamp(ship.y, o.y, o.y + o.h);
              if (Math.hypot(ship.x - nx, ship.y - ny) < ship.r * 0.85) { o.gone = 1; inv = 1.3; E.burst(ship.x, ship.y, COL.red, 24); E.miss(); }
            }
          }
          obs = obs.filter(o => !o.gone && o.y < F.h + 40);
          for (const l of lines) { l.y += (300 + 300 * k) * dt; if (l.y > F.h) { l.y = -l.l; l.x = E.R() * F.w; } }
        },
        down(x) { ship.tx = clamp(x, ship.r, F.w - ship.r); },
        move(x, y, on) { if (on) ship.tx = clamp(x, ship.r, F.w - ship.r); },
        key(code, down) {
          if (code === 'ArrowLeft' || code === 'KeyA') dir = down ? -1 : (dir === -1 ? 0 : dir);
          if (code === 'ArrowRight' || code === 'KeyD') dir = down ? 1 : (dir === 1 ? 0 : dir);
        },
        draw(c, T) {
          c.strokeStyle = 'rgba(0,240,255,.18)'; c.lineWidth = 1.5;
          for (const l of lines) { c.beginPath(); c.moveTo(l.x, l.y); c.lineTo(l.x, l.y + l.l); c.stroke(); }
          for (const o of obs) { rr(c, o.x, o.y, o.w, o.h, 5); glowFill(c, o.col, 16); rr(c, o.x + 3, o.y + 3, o.w - 6, 3, 2); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); }
          if (!(inv > 0 && Math.floor(T * 14) % 2)) {
            const { x, y, r } = ship;
            c.beginPath(); c.moveTo(x, y + r + 6 + Math.random() * 8); c.lineTo(x - 6, y + r - 2); c.lineTo(x + 6, y + r - 2); c.closePath(); glowFill(c, COL.orange, 14);
            c.beginPath(); c.moveTo(x, y - r - 4); c.lineTo(x + r, y + r); c.lineTo(x, y + r * 0.5); c.lineTo(x - r, y + r); c.closePath();
            c.fillStyle = '#12051f'; c.fill(); glowStroke(c, COL.cyan, 3, 16);
          }
          txt(c, E.labels.survive, F.w / 2, 26, 16, 'rgba(255,255,255,.55)');
        },
      };
    },
  };

  /* ---------- 6. CASSE-BRIQUES ---------- */
  GAMES.bricks = {
    icon: 'i-game', minTime: 8, noActions: true,
    cfg: [{ target: 18, time: 100, lives: 3, rows: 3 }, { target: 24, time: 100, lives: 3, rows: 4 }, { target: 24, time: 90, lives: 3, rows: 4 }],
    make(E) {
      const F = E.F, cols = 6, gap = 6, bw = (F.w - 32 - gap * (cols - 1)) / cols, bh = Math.min(20, F.h * 0.04), top = 56;
      const bricks = [];
      for (let r = 0; r < E.cfg.rows; r++) for (let k = 0; k < cols; k++) bricks.push({ x: 16 + k * (bw + gap), y: top + r * (bh + gap), w: bw, h: bh, col: NEON[r % NEON.length], alive: true });
      const pad = { x: F.w / 2, tx: F.w / 2, w: F.w * (0.27 - E.level * 0.03), h: 12, y: F.h - 40 };
      const ball = { x: 0, y: 0, vx: 0, vy: 0, r: 7, stuck: true, t: 0 }; let sp = F.h * (0.66 + 0.08 * E.level), dir = 0, trail = [];
      function launch() { if (!ball.stuck) return; ball.stuck = false; const a = (E.R() - 0.5) * 0.7; ball.vx = sp * Math.sin(a); ball.vy = -sp * Math.cos(a); }
      function step(h) {
        ball.x += ball.vx * h; ball.y += ball.vy * h;
        if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); }
        if (ball.x > F.w - ball.r) { ball.x = F.w - ball.r; ball.vx = -Math.abs(ball.vx); }
        if (ball.y < ball.r) { ball.y = ball.r; ball.vy = Math.abs(ball.vy); }
        if (ball.vy > 0 && ball.y + ball.r >= pad.y && ball.y - ball.r <= pad.y + pad.h && Math.abs(ball.x - pad.x) <= pad.w / 2 + ball.r) {
          const off = clamp((ball.x - pad.x) / (pad.w / 2), -1, 1), a = off * 1.05;
          ball.vx = sp * Math.sin(a); ball.vy = -sp * Math.cos(a); ball.y = pad.y - ball.r; E.sfx('pop');
        }
        for (const b of bricks) {
          if (!b.alive) continue;
          const nx = clamp(ball.x, b.x, b.x + b.w), ny = clamp(ball.y, b.y, b.y + b.h), dx = ball.x - nx, dy = ball.y - ny;
          if (dx * dx + dy * dy <= ball.r * ball.r) {
            b.alive = false;
            const ox = Math.min(Math.abs(ball.x - b.x), Math.abs(ball.x - b.x - b.w)), oy = Math.min(Math.abs(ball.y - b.y), Math.abs(ball.y - b.y - b.h));
            if (ox < oy && (ball.x < b.x || ball.x > b.x + b.w)) ball.vx = -ball.vx; else ball.vy = -ball.vy;
            sp *= 1.012; const m = Math.hypot(ball.vx, ball.vy); ball.vx *= sp / m; ball.vy *= sp / m;
            E.burst(b.x + b.w / 2, b.y + b.h / 2, b.col, 16); E.sfx('good'); E.hit();
            return;
          }
        }
        if (ball.y > F.h + ball.r) { ball.stuck = true; ball.t = 0; E.miss(); }
      }
      return {
        update(dt) {
          pad.tx = clamp(pad.tx + dir * F.w * 1.2 * dt, pad.w / 2, F.w - pad.w / 2);
          pad.x += (pad.tx - pad.x) * Math.min(1, dt * 18);
          if (ball.stuck) { ball.x = pad.x; ball.y = pad.y - ball.r - 1; ball.t += dt; if (ball.t > 1.3) launch(); trail = []; return; }
          const n = Math.max(1, Math.ceil(sp * dt / 4));
          for (let i = 0; i < n && !ball.stuck && !E.over(); i++) step(dt / n);
          trail.push({ x: ball.x, y: ball.y }); if (trail.length > 8) trail.shift();
        },
        down(x) { pad.tx = clamp(x, pad.w / 2, F.w - pad.w / 2); launch(); },
        move(x, y, on) { if (on) pad.tx = clamp(x, pad.w / 2, F.w - pad.w / 2); },
        key(code, down) {
          if (code === 'ArrowLeft' || code === 'KeyA') dir = down ? -1 : (dir === -1 ? 0 : dir);
          if (code === 'ArrowRight' || code === 'KeyD') dir = down ? 1 : (dir === 1 ? 0 : dir);
          if (down && (code === 'Space' || code === 'Enter' || code === 'ArrowUp')) launch();
        },
        draw(c) {
          for (const b of bricks) if (b.alive) { rr(c, b.x, b.y, b.w, b.h, 4); glowFill(c, b.col, 12); rr(c, b.x + 3, b.y + 2, b.w - 6, 3, 2); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill(); }
          rr(c, pad.x - pad.w / 2, pad.y, pad.w, pad.h, 6); glowFill(c, COL.cyan, 18);
          trail.forEach((t, i) => { c.globalAlpha = i / trail.length * 0.35; c.beginPath(); c.arc(t.x, t.y, ball.r * (i / trail.length), 0, TAU); c.fillStyle = COL.pink; c.fill(); });
          c.globalAlpha = 1; c.beginPath(); c.arc(ball.x, ball.y, ball.r, 0, TAU); glowFill(c, '#fff', 16);
          if (ball.stuck) txt(c, E.labels.launch, F.w / 2, F.h * 0.62, 16, 'rgba(255,255,255,.6)');
        },
      };
    },
  };

  /* ---------- 7. EMPILE ---------- */
  GAMES.stack = {
    icon: 'i-stats', minTime: 6,
    cfg: [{ target: 12, time: 75, lives: 3 }, { target: 14, time: 75, lives: 3 }, { target: 15, time: 70, lives: 3 }],
    make(E) {
      const F = E.F, bh = F.h / 16, w0 = F.w * 0.5, baseY = F.h - 24 - bh;
      const tower = [{ x: (F.w - w0) / 2, w: w0 }]; const cur = { x: 0, w: w0, dir: 1 };
      let cam = 0, falls = [], speed = F.w * (0.5 + 0.12 * E.level);
      const ly = i => baseY - i * bh;
      const color = i => NEON[i % NEON.length];
      function drop() {
        const top = tower[tower.length - 1], i = tower.length;
        let left = Math.max(cur.x, top.x); const right = Math.min(cur.x + cur.w, top.x + top.w); let ov = right - left;
        if (ov <= 0) {
          falls.push({ x: cur.x, y: ly(i), w: cur.w, vy: 0, col: color(i) }); E.miss();
          cur.x = cur.dir > 0 ? 0 : F.w - cur.w; return;
        }
        if (Math.abs(cur.x - top.x) <= Math.max(3, bh * 0.2)) { left = top.x; ov = top.w; E.text(F.w / 2, ly(i) + cam - 30, E.labels.perfect, COL.yellow, 20); E.sfx('perfect'); }
        else {
          if (cur.x < top.x) falls.push({ x: cur.x, y: ly(i), w: top.x - cur.x, vy: 0, col: color(i) });
          else falls.push({ x: top.x + top.w, y: ly(i), w: cur.x + cur.w - top.x - top.w, vy: 0, col: color(i) });
          E.sfx('good');
        }
        tower.push({ x: left, w: ov }); E.burst(left + ov / 2, ly(i) + cam + bh / 2, color(i), 14);
        cur.w = ov; cur.dir = tower.length % 2 ? 1 : -1; cur.x = cur.dir > 0 ? 0 : F.w - cur.w;
        E.hit();
      }
      return {
        update(dt) {
          cur.x += cur.dir * speed * (1 + E.progress * 0.045) * dt;
          if (cur.x < 0) { cur.x = 0; cur.dir = 1; } if (cur.x > F.w - cur.w) { cur.x = F.w - cur.w; cur.dir = -1; }
          cam += (Math.max(0, tower.length - 8) * bh - cam) * Math.min(1, dt * 5);
          for (const f of falls) { f.vy += 1100 * dt; f.y += f.vy * dt; }
          falls = falls.filter(f => f.y + cam < F.h + 60);
        },
        down() { drop(); },
        key(code, down) { if (down && (code === 'Space' || code === 'Enter' || code === 'ArrowUp')) drop(); },
        draw(c) {
          c.fillStyle = 'rgba(0,240,255,.12)'; c.fillRect(0, baseY + bh + cam, F.w, F.h);
          tower.forEach((b, i) => { const y = ly(i) + cam; if (y > F.h + bh) return; rr(c, b.x, y + 1, b.w, bh - 2, 4); glowFill(c, color(i), 12); });
          for (const f of falls) { c.globalAlpha = 0.7; rr(c, f.x, f.y + cam + 1, f.w, bh - 2, 4); c.fillStyle = f.col; c.fill(); c.globalAlpha = 1; }
          if (!E.over()) { const y = ly(tower.length) + cam; rr(c, cur.x, y + 1, cur.w, bh - 2, 4); glowFill(c, color(tower.length), 20); }
        },
      };
    },
  };

  /* ---------- 8. COULEURS (effet Stroop) ---------- */
  GAMES.stroop = {
    icon: 'i-question', minTime: 5,
    cfg: [{ target: 14, time: 60, lives: 3 }, { target: 17, time: 60, lives: 3 }, { target: 20, time: 60, lives: 3 }],
    make(E) {
      const F = E.F, CL = [COL.cyan, COL.pink, COL.yellow, COL.green], names = [E.labels.c0, E.labels.c1, E.labels.c2, E.labels.c3];
      let word = 0, ink = 1, order = [0, 1, 2, 3], pop = 0;
      function next() {
        word = Math.floor(E.R() * 4); ink = (word + 1 + Math.floor(E.R() * 3)) % 4;
        if (E.level >= 1) shuffle(order, E.R);
        pop = 1;
      }
      next();
      function geo() { const bw = (F.w - 60) / 2, bhh = Math.min(74, F.h * 0.14), y0 = F.h - bhh * 2 - 40; return [0, 1, 2, 3].map(k => ({ x: 20 + (k % 2) * (bw + 20), y: y0 + Math.floor(k / 2) * (bhh + 16), w: bw, h: bhh })); }
      return {
        update(dt) { pop = Math.max(0, pop - dt * 4); },
        peek() { const q = geo()[order.indexOf(ink)]; return { x: q.x + q.w / 2, y: q.y + q.h / 2 }; },
        down(x, y) {
          const b = geo().findIndex(q => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h); if (b < 0) return;
          if (order[b] === ink) { E.burst(F.w / 2, F.h * 0.36, CL[ink], 20); E.sfx('good'); E.hit(); } else E.miss();
          if (!E.over()) next();
        },
        draw(c) {
          txt(c, E.labels.ink, F.w / 2, 34, 15, 'rgba(255,255,255,.7)', 0, F.w - 20);
          const s = Math.min(F.w * 0.17, 66) * (1 + pop * 0.15);
          txt(c, names[word], F.w / 2, F.h * 0.33, s, CL[ink], 22, F.w - 30);
          geo().forEach((q, k) => { rr(c, q.x, q.y, q.w, q.h, 14); c.globalAlpha = 0.85; glowFill(c, CL[order[k]], 16); c.globalAlpha = 1; rr(c, q.x + 6, q.y + 5, q.w - 12, 6, 3); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); });
        },
      };
    },
  };

  /* ---------- 9. CALCUL ÉCLAIR ---------- */
  GAMES.math = {
    icon: 'i-calc', minTime: 6,
    cfg: [{ target: 12, time: 75, lives: 3 }, { target: 14, time: 75, lives: 3 }, { target: 15, time: 75, lives: 3 }],
    make(E) {
      const F = E.F; let q = null, pop = 0;
      const ri = (a, b) => a + Math.floor(E.R() * (b - a + 1));
      function newQ() {
        const k = E.progress, L = E.level, ops = L === 0 ? ['+', '-'] : L === 1 ? ['+', '-', '×'] : ['×', '+', '-', '×'];
        const op = ops[Math.floor(E.R() * ops.length)]; let a, b, ans;
        if (op === '×') { a = ri(2, L === 2 ? 12 : 9); b = ri(2, 9); ans = a * b; }
        else { const m = 10 + k * 2 + L * 15; a = ri(2, m); b = ri(1, m); if (op === '-' && b > a) [a, b] = [b, a]; ans = op === '+' ? a + b : a - b; }
        const set = new Set([ans]);
        while (set.size < 3) { const d = ans + (E.R() < 0.5 ? -1 : 1) * ri(1, ans > 20 ? 10 : 4); if (d >= 0) set.add(d); }
        q = { s: `${a} ${op === '-' ? '−' : op} ${b}`, ans, opts: shuffle([...set], E.R) }; pop = 1;
      }
      newQ();
      function geo() { const bw = (F.w - 60) / 3, bhh = Math.min(80, F.h * 0.15), y = F.h - bhh - 46; return [0, 1, 2].map(k => ({ x: 15 + k * (bw + 15), y, w: bw, h: bhh })); }
      return {
        update(dt) { pop = Math.max(0, pop - dt * 4); },
        peek() { const r = geo()[q.opts.indexOf(q.ans)]; return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; },
        down(x, y) {
          const b = geo().findIndex(r => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h); if (b < 0) return;
          if (q.opts[b] === q.ans) { E.burst(F.w / 2, F.h * 0.36, COL.green, 20); E.sfx('good'); E.hit(); } else E.miss();
          if (!E.over()) newQ();
        },
        draw(c) {
          rr(c, 20, F.h * 0.2, F.w - 40, F.h * 0.3, 18); c.fillStyle = 'rgba(20,6,40,.85)'; c.fill(); rr(c, 20, F.h * 0.2, F.w - 40, F.h * 0.3, 18); glowStroke(c, 'rgba(255,47,208,.7)', 2, 12);
          txt(c, q.s + ' = ?', F.w / 2, F.h * 0.35, Math.min(F.w * 0.12, 50) * (1 + pop * 0.12), '#fff', 16, F.w - 60);
          geo().forEach((r, k) => { rr(c, r.x, r.y, r.w, r.h, 14); c.fillStyle = 'rgba(0,240,255,.12)'; c.fill(); rr(c, r.x, r.y, r.w, r.h, 14); glowStroke(c, COL.cyan, 2, 10); txt(c, String(q.opts[k]), r.x + r.w / 2, r.y + r.h / 2 + 1, Math.min(r.h * 0.42, 30), '#fff', 8); });
        },
      };
    },
  };

  /* ---------- 10. NŒUDS (réflexe : bleus oui, rouges non) ---------- */
  GAMES.whack = {
    icon: 'i-bolt', minTime: 8,
    cfg: [{ target: 18, time: 70, lives: 3 }, { target: 22, time: 70, lives: 3 }, { target: 25, time: 70, lives: 3 }],
    make(E) {
      const F = E.F; let act = [], acc = 0.5; const fx = new Array(9).fill(0);
      function geo() { const sz = Math.min(F.w - 30, F.h - 90) / 3, ox = (F.w - sz * 3) / 2, oy = (F.h - sz * 3) / 2 + 20; return { sz, ox, oy }; }
      function spawn() {
        const free = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i => !act.some(a => a.i === i)); if (!free.length) return;
        const bad = E.progress > 1 && E.R() < 0.17 + 0.05 * E.level;
        act.push({ i: free[Math.floor(E.R() * free.length)], bad, t: 0, dur: bad ? 1.5 : Math.max(0.62, 1.35 - E.progress * 0.025 - E.level * 0.1) });
      }
      const center = i => { const { sz, ox, oy } = geo(); return { x: ox + (i % 3 + 0.5) * sz, y: oy + (Math.floor(i / 3) + 0.5) * sz, r: sz * 0.36 }; };
      return {
        update(dt) {
          acc -= dt;
          if (acc <= 0 && act.length < (E.progress > 8 ? 3 : 2)) { spawn(); acc = Math.max(0.35, 0.9 - E.progress * 0.02 - 0.08 * E.level); }
          for (const a of act) { a.t += dt; if (a.t >= a.dur) { a.gone = 1; if (!a.bad) { const p = center(a.i); E.text(p.x, p.y, E.labels.tooLate, COL.red, 15); E.miss(); } } }
          act = act.filter(a => !a.gone);
          for (let i = 0; i < 9; i++) fx[i] = Math.max(0, fx[i] - dt * 3);
        },
        peek() { const a = act.find(b => !b.bad && b.t > 0.15); return a ? center(a.i) : null; },
        down(x, y) {
          for (const a of act) {
            const p = center(a.i);
            if (Math.hypot(x - p.x, y - p.y) <= p.r * 1.15) {
              act = act.filter(b => b !== a); fx[a.i] = 1;
              if (a.bad) { E.burst(p.x, p.y, COL.red, 20); E.miss(); } else { E.burst(p.x, p.y, COL.cyan, 18); E.sfx('good'); E.hit(); }
              return;
            }
          }
        },
        draw(c, T) {
          for (let i = 0; i < 9; i++) {
            const p = center(i), a = act.find(b => b.i === i);
            poly(c, p.x, p.y, p.r, 6, Math.PI / 6); c.fillStyle = 'rgba(20,6,40,.9)'; c.fill();
            poly(c, p.x, p.y, p.r, 6, Math.PI / 6); glowStroke(c, fx[i] > 0 ? '#fff' : 'rgba(138,60,255,.6)', 2, 6);
            if (!a) continue;
            const k = a.t / a.dur, col = a.bad ? COL.red : COL.cyan, s = Math.min(1, a.t * 8);
            poly(c, p.x, p.y, p.r * 0.72 * s, 6, Math.PI / 6); glowFill(c, col, 24);
            c.beginPath(); c.arc(p.x, p.y, p.r * 0.9, -Math.PI / 2, -Math.PI / 2 + (1 - k) * TAU); glowStroke(c, col, 3, 8);
            if (a.bad) { c.strokeStyle = '#12051f'; c.lineWidth = 5; const d = p.r * 0.28; c.beginPath(); c.moveTo(p.x - d, p.y - d); c.lineTo(p.x + d, p.y + d); c.moveTo(p.x + d, p.y - d); c.lineTo(p.x - d, p.y + d); c.stroke(); }
            else { c.beginPath(); c.arc(p.x, p.y, p.r * 0.2, 0, TAU); c.fillStyle = '#fff'; c.fill(); }
          }
        },
      };
    },
  };

  /* =========================================================
     MOTEUR COMMUN
     ========================================================= */
  let cv, ctx, opts, def, game, E, raf = 0, resolveFn = null, gen = 0;
  let W = 0, H = 0, DPR = 1, S = 1, OX = 0, OY = 0, F = { w: 400, h: 560 };
  let running = false, paused = false, ended = null, endT = 0, elapsed = 0, last = 0, introT = 0, actions = 0, pDown = false;
  let parts = [], texts = [], shake = 0, flashA = 0, flashC = '#fff';

  function layout() {
    const r = cv.getBoundingClientRect();
    W = Math.max(200, r.width); H = Math.max(200, r.height); DPR = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    S = Math.min(W / F.w, H / F.h); OX = (W - F.w * S) / 2; OY = (H - F.h * S) / 2;
  }
  function emit() {
    opts.onUpdate && opts.onUpdate({ progress: Math.min(E.progress, E.target), target: E.target, lives: E.lives, maxLives: E.maxLives, timeLeft: Math.max(0, E.time - elapsed), time: E.time, ended, intro: introT > 0, survive: !!def.survive });
  }
  function makeE(o) {
    const lvl = clamp(o.level | 0, 0, 2), c = def.cfg[lvl];
    return {
      F, R: rng(o.seed), level: lvl, cfg: c, target: c.target, time: c.time, lives: c.lives, maxLives: c.lives, progress: 0, labels: o.labels,
      get elapsed() { return elapsed; },
      over: () => !!ended,
      hit() { if (ended) return; E.progress = Math.min(E.target, E.progress + 1); emit(); if (!def.survive && E.progress >= E.target) finish(true); },
      miss() {
        if (ended) return;
        shake = Math.max(shake, 10); flashA = 0.28; flashC = COL.red; sfx('miss');
        if (E.maxLives) { E.lives--; emit(); if (E.lives <= 0) finish(false); }
      },
      burst(x, y, col, n = 16, sp = 320) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = sp * (0.3 + Math.random() * 0.7); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.4 + Math.random() * 0.4, max: 0.8, col, s: 1.5 + Math.random() * 2.5 }); } },
      text(x, y, s, col, size = 20) { texts.push({ x, y, s, col, size, life: 0.9, max: 0.9 }); },
      sfx, tone: k => opts.sfx.tone && opts.sfx.tone(k),
    };
  }
  function sfx(n) { const f = opts.sfx && opts.sfx[n]; if (f) f(E ? E.progress : 0); }

  function finish(won) {
    if (ended) return;
    ended = won ? 'won' : 'lost'; endT = 0; pDown = false;
    if (won) {
      for (let i = 0; i < 140; i++) parts.push({ x: F.w / 2, y: F.h * 0.45, vx: (Math.random() - 0.5) * 900, vy: -Math.random() * 800 - 100, life: 1.2 + Math.random() * 0.8, max: 2, col: NEON[i % NEON.length], s: 3 + Math.random() * 4, g: 900, conf: true, rot: Math.random() * 6 });
      sfx('win');
    } else { shake = 14; sfx('lose'); }
    emit();
    const g0 = gen; setTimeout(() => { if (g0 === gen) done(); }, won ? 1900 : 1800);   // ignoré si la manche a été interrompue
  }
  function done() {
    cancelAnimationFrame(raf); raf = 0; running = false; unbind();
    const r = resolveFn; resolveFn = null;
    if (r) r({ won: ended === 'won', id: opts.id, progress: E.progress, lives: E.lives, elapsed: +elapsed.toFixed(3), actions, seed: opts.seed, level: E.level, target: E.target, time: E.time });
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    let dt = (now - last) / 1000; last = now; if (dt > 0.05) dt = 0.05;
    const T = now / 1000;
    if (!paused) {
      if (introT > 0) { introT -= dt; if (introT <= 0) { introT = 0; emit(); } }
      else if (!ended) {
        const before = E.time - elapsed;
        elapsed += dt;
        if (def.survive) { const p = Math.min(E.target, Math.floor(elapsed)); if (p !== E.progress) { E.progress = p; emit(); } }
        game.update && game.update(dt, T);
        if (!ended && elapsed >= E.time) { elapsed = E.time; if (def.survive) E.progress = E.target; finish(!!def.survive); }
        if (Math.floor(before * 4) !== Math.floor((E.time - elapsed) * 4)) emit();
      } else endT += dt;
      shake = Math.max(0, shake - dt * 30); flashA = Math.max(0, flashA - dt * 1.5);
      for (const p of parts) { p.life -= dt; p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 2; if (!p.g) p.vy *= 1 - dt * 2; if (p.rot !== undefined) p.rot += dt * 8; }
      parts = parts.filter(p => p.life > 0);
      for (const t of texts) { t.life -= dt; t.y -= 28 * dt; }
      texts = texts.filter(t => t.life > 0);
    }
    draw(T);
  }
  function draw(T) {
    const c = ctx;
    c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, W, H);
    c.save();
    if (shake > 0) c.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    c.translate(OX, OY); c.scale(S, S);
    // Terrain
    rr(c, 0, 0, F.w, F.h, 14); c.fillStyle = 'rgba(5,1,20,.72)'; c.fill();
    c.save(); rr(c, 0, 0, F.w, F.h, 14); c.clip();
    game.draw(c, T);
    // Particules et textes
    c.globalCompositeOperation = 'lighter';
    for (const p of parts) {
      c.globalAlpha = Math.min(1, p.life / p.max * 2); c.fillStyle = p.col;
      if (p.conf) { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillRect(-p.s, -p.s / 3, p.s * 2, p.s * 0.7); c.restore(); }
      else { c.beginPath(); c.arc(p.x, p.y, p.s, 0, TAU); c.fill(); }
    }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    for (const t of texts) {
      c.globalAlpha = Math.min(1, t.life * 2.5); c.font = `900 ${Math.round(t.size)}px Orbitron, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 4; c.strokeStyle = 'rgba(5,1,12,.85)'; c.strokeText(t.s, t.x, t.y); c.shadowColor = t.col; c.shadowBlur = 14; c.fillStyle = t.col; c.fillText(t.s, t.x, t.y); c.shadowBlur = 0;
    }
    c.globalAlpha = 1;
    if (flashA > 0) { c.globalAlpha = flashA; c.fillStyle = flashC; c.fillRect(0, 0, F.w, F.h); c.globalAlpha = 1; }
    // Intro : objectif puis 3, 2, 1, GO
    if (introT > 0) {
      c.fillStyle = 'rgba(5,1,12,.68)'; c.fillRect(0, 0, F.w, F.h);
      const n = Math.ceil(introT / 0.6), k = 1 - ((introT % 0.6) / 0.6);
      c.shadowColor = COL.pink; c.shadowBlur = 24; c.fillStyle = '#fff';
      if (introT > 1.8) { c.font = `900 ${Math.round(Math.min(F.w, F.h) * 0.065)}px Orbitron, sans-serif`; wrap(c, opts.labels.goal, F.w / 2, F.h / 2, F.w - 40, Math.min(F.w, F.h) * 0.085); }
      else { c.globalAlpha = 1 - k * 0.6; c.font = `900 ${Math.round(Math.min(F.w, F.h) * 0.22 * (1 - k * 0.3))}px Orbitron, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n > 0 ? String(n) : 'GO', F.w / 2, F.h / 2); }
      c.shadowBlur = 0; c.globalAlpha = 1;
    }
    if (ended) {
      const k = Math.min(1, endT / 0.35), col = ended === 'won' ? COL.green : COL.red;
      c.fillStyle = ended === 'won' ? `rgba(10,60,40,${0.6 * k})` : `rgba(60,0,15,${0.65 * k})`; c.fillRect(0, 0, F.w, F.h);
      const eb = 1 + 2.70158 * Math.pow(k - 1, 3) + 1.70158 * Math.pow(k - 1, 2);
      c.font = `900 ${Math.round(Math.min(F.w, F.h) * 0.08 * eb)}px Orbitron, sans-serif`; c.fillStyle = '#fff'; c.shadowColor = col; c.shadowBlur = 30;
      wrap(c, ended === 'won' ? opts.labels.win : opts.labels.lose, F.w / 2, F.h / 2, F.w - 30, Math.min(F.w, F.h) * 0.1);
      c.shadowBlur = 0;
    }
    c.restore();
    rr(c, 0, 0, F.w, F.h, 14); glowStroke(c, ended === 'won' ? COL.green : ended === 'lost' ? COL.red : 'rgba(0,240,255,.55)', 2, 14);
    c.restore();
  }
  function wrap(c, s, x, y, maxW, lh) {
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const words = String(s).split(' '), lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    lines.push(cur); lines.forEach((l, i) => c.fillText(l, x, y + (i - (lines.length - 1) / 2) * lh));
  }

  /* ---------- Entrées ---------- */
  const pt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left - OX) / S, y: (e.clientY - r.top - OY) / S }; };
  const live = () => running && !paused && !ended && introT <= 0;
  function onDown(e) { e.preventDefault(); pDown = true; try { cv.setPointerCapture(e.pointerId); } catch (er) {} if (!live()) return; actions++; const p = pt(e); game.down && game.down(p.x, p.y); }
  function onMove(e) { if (!live()) return; const p = pt(e); game.move && game.move(p.x, p.y, pDown || e.pointerType === 'mouse'); }
  function onUp(e) { pDown = false; if (!live()) return; const p = pt(e); game.up && game.up(p.x, p.y); }
  const onResize = () => { if (running) layout(); };
  function bind() { cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp); window.addEventListener('resize', onResize); }
  function unbind() { if (!cv) return; cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointermove', onMove); cv.removeEventListener('pointerup', onUp); cv.removeEventListener('pointercancel', onUp); window.removeEventListener('resize', onResize); }

  function start(o) {
    abort();
    def = GAMES[o.id]; if (!def) return Promise.resolve({ won: false });
    opts = o; cv = o.canvas; ctx = cv.getContext('2d');
    const r = cv.getBoundingClientRect();
    F = r.width / Math.max(1, r.height) > 1.1 ? { w: 560, h: 400 } : { w: 400, h: 560 };   // terrain paysage ou portrait, fixé pour la manche
    running = true; paused = false; ended = null; endT = 0; elapsed = 0; introT = 3.4; actions = 0; pDown = false;
    parts = []; texts = []; shake = 0; flashA = 0;
    layout();
    E = makeE(o); game = def.make(E);
    bind(); emit();
    last = performance.now(); raf = requestAnimationFrame(frame);
    return new Promise(res => { resolveFn = res; });
  }
  function abort() { gen++; if (raf) cancelAnimationFrame(raf); raf = 0; running = false; unbind(); resolveFn = null; }

  /** Contrôle de cohérence d'une victoire (paramètres officiels du jeu, durée et nombre d'actions plausibles) */
  function verify(res) {
    try {
      const d = res && GAMES[res.id]; if (!d || !res.won) return false;
      const c = d.cfg[res.level]; if (!c || res.target !== c.target || res.time !== c.time) return false;
      if (!(res.elapsed > 0) || res.elapsed > c.time + 1 || res.progress < c.target) return false;
      if (d.survive) return res.elapsed >= c.time - 0.5;
      if (res.elapsed < d.minTime) return false;
      if (!d.noActions && res.actions < c.target) return false;
      return true;
    } catch (e) { return false; }
  }

  return {
    ids: Object.keys(GAMES),
    cfg: (id, level) => Object.assign({}, GAMES[id].cfg[clamp(level | 0, 0, 2)]),
    icon: id => GAMES[id] ? GAMES[id].icon : 'i-grid',
    survive: id => !!(GAMES[id] && GAMES[id].survive),
    start, verify, abort,
    key(code, down) { if (live() && game && game.key) game.key(code, down); },
    pause() { paused = true; pDown = false; },
    resume() { paused = false; last = performance.now(); },
    resize() { if (running) layout(); },
    // Lecture seule, pour les tests automatiques
    _view() { return E ? { id: opts.id, progress: E.progress, lives: E.lives, intro: introT > 0, ended, F: Object.assign({}, F), S, OX, OY, hint: game && game.peek ? game.peek() : null } : null; },
  };
})();
