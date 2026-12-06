/* =========================================================
   BOUTIQUE — dépenser les CatJer collectés
   ---------------------------------------------------------
   Achats (prix en CatJer, pris dans la réserve du joueur) :
     coin2   CatJer ×2 pendant 3 min de jeu
     magnet  Aimant pendant 3 min de jeu
     invuln  Invincible pendant 3 min de jeu (bouclier qui se recharge aussitôt)
     chance  Mini-jeu bonus : une seconde chance de plus quand les 3 sont épuisées
     shield  Bouclier au départ de la prochaine partie
     chest   Coffre Mystère à ouvrir tout de suite
   • Les durées (3 min) ne s'écoulent QUE pendant le jeu actif
     (pas en pause, ni aux menus) ; une partie terminée avant la fin
     garde le temps restant pour la suivante. Achats cumulables
     (15 min maximum par effet).
   • Sauvegarde : clé « sp_shop ».

   API (window.Shop) :
     tick(dt)        décompte des effets (pendant une partie)
     frame(P)        applique aimant / invincibilité au ballon
     coinMul()       1 ou 2 (CatJer ×2)
     startRun()      bouclier de départ acheté
     extra() / useExtra()   mini-jeux bonus en réserve
     open() / render() / reset()
   ========================================================= */
'use strict';
window.Shop = (() => {
  const $ = id => document.getElementById(id);
  const L = () => (window.I18N && I18N.lang === 'fr') ? 'fr' : 'en';
  const nm = o => o[L()] || o.en;
  const MAX_T = 900;

  const AD_COINS = 60, AD_COOLDOWN = 180;   // CatJer offerts par pub récompensée ; délai entre deux (secondes)
  const ITEMS = {
    coin2:  { price: 120, kind: 'timed', sec: 180, ic: 'i-catjer', col: '#ffc21a', n: { fr: 'CatJer ×2', en: 'CatJer ×2' }, d: { fr: 'Chaque pièce ramassée compte double pendant 3 minutes de jeu.', en: 'Every coin you pick up counts double for 3 minutes of play.' } },
    magnet: { price: 100, kind: 'timed', sec: 180, ic: 'i-magnet', col: '#ff2fd0', n: { fr: 'Aimant', en: 'Magnet' }, d: { fr: 'Les pièces sont attirées vers toi pendant 3 minutes de jeu.', en: 'Coins fly toward you for 3 minutes of play.' } },
    invuln: { price: 300, kind: 'timed', sec: 180, ic: 'i-shield', col: '#00e5ff', n: { fr: 'Invincible', en: 'Invincible' }, d: { fr: 'Un bouclier qui se recharge aussitôt : aucun obstacle ne t\'arrête pendant 3 minutes de jeu.', en: 'A shield that recharges instantly: nothing can stop you for 3 minutes of play.' } },
    chance: { price: 200, kind: 'stock', ic: 'i-replay', col: '#39ff88', n: { fr: 'Mini-jeu bonus', en: 'Bonus mini-game' }, d: { fr: 'Une seconde chance de plus : quand tes 3 chances sont épuisées, tu peux jouer un mini-jeu en plus.', en: 'One more second chance: when your 3 chances are used up, you can play one extra mini-game.' } },
    shield: { price: 50, kind: 'stock', ic: 'i-shield', col: '#7ff8ff', n: { fr: 'Bouclier de départ', en: 'Starting shield' }, d: { fr: 'Ta prochaine partie commence avec un bouclier.', en: 'Your next run starts with a shield.' } },
    chest:  { price: 600, kind: 'instant', ic: 'i-gift', col: '#b44dff', n: { fr: 'Coffre Mystère', en: 'Mystery Chest' }, d: { fr: 'Un coffre à ouvrir tout de suite, de la même rareté que ton prochain coffre.', en: 'A chest to open right away, as rare as your next chest.' } },
  };
  const TX = {
    fr: { title: 'BOUTIQUE', wallet: 'Ta réserve', buy: 'ACHETER', missing: 'Il manque {n}', bought: 'Acheté !', active: 'Actif : {t}', stock: 'En réserve : {n}', time3: '3 min de jeu', once: 'Pour une partie',
      now: 'Tout de suite', adTitle: 'CatJer gratuits', adDesc: 'Regarde une pub jusqu\'au bout et gagne {n} CatJer.', adBtn: 'REGARDER UNE PUB · +{n}', adWait: 'De nouveau dans {t}', adLoading: 'Chargement de la pub…', adFail: 'Aucune pub disponible pour le moment.', adSkip: 'La pub n\'a pas été vue jusqu\'au bout : pas de récompense.', adOk: '+{n} CatJer !', note: 'Les 3 minutes ne s\'écoulent que pendant que tu joues. Les effets démarrent à ta prochaine partie.', shop: 'BOUTIQUE', used: 'Boutique : bouclier de départ utilisé', max: 'Maximum atteint' },
    en: { title: 'SHOP', wallet: 'Your purse', buy: 'BUY', missing: '{n} missing', bought: 'Bought!', active: 'Active: {t}', stock: 'In stock: {n}', time3: '3 min of play', once: 'For one run',
      now: 'Right away', adTitle: 'Free CatJer', adDesc: 'Watch an ad to the end and get {n} CatJer.', adBtn: 'WATCH AN AD · +{n}', adWait: 'Again in {t}', adLoading: 'Loading the ad…', adFail: 'No ad available right now.', adSkip: 'The ad was not watched to the end: no reward.', adOk: '+{n} CatJer!', note: 'The 3 minutes only run while you play. Effects start at your next run.', shop: 'SHOP', used: 'Shop: starting shield used', max: 'Maximum reached' },
  };
  const tx = (k, v) => { let s = (TX[L()] || TX.en)[k] || k; if (v) s = s.replace(/\{(\w+)\}/g, (m, x) => (x in v ? v[x] : m)); return s; };
  const fmt = n => { try { return fmtNum(n); } catch (e) { return String(n); } };
  const mmss = s => { s = Math.ceil(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  /* ---------- Sauvegarde ---------- */
  const DEF = () => ({ v: 1, t: { coin2: 0, magnet: 0, invuln: 0 }, stock: { chance: 0, shield: 0 }, bought: 0, adAt: 0 });
  let S = DEF();
  function load() {
    try { const d = JSON.parse(PG.store.get('sp_shop', '') || 'null'); if (d && typeof d === 'object') { const def = DEF(); S = Object.assign(def, d); S.t = Object.assign(def.t, d.t || {}); S.stock = Object.assign(def.stock, d.stock || {}); } } catch (e) { S = DEF(); }
  }
  let saveT = 0;
  const save = () => { saveT = 0; try { PG.store.set('sp_shop', JSON.stringify(S)); } catch (e) {} };

  /* ---------- Effets en partie ---------- */
  let hudT = 0;
  function tick(dt) {
    if (!(dt > 0)) return;
    let any = false;
    for (const k in S.t) if (S.t[k] > 0) { S.t[k] = Math.max(0, S.t[k] - dt); any = true; }
    if (!any) return;
    saveT += dt; if (saveT > 5) save();
    hudT -= dt; if (hudT <= 0) { hudT = 0.5; renderHud(); }
  }
  function frame(P) {
    if (S.t.magnet > 0) { P.magnet = Math.max(P.magnet, S.t.magnet); if (P.pmax) P.pmax.magnet = Math.max(P.pmax.magnet, ITEMS.magnet.sec); }
    if (S.t.invuln > 0) { P.shield = Math.max(P.shield, S.t.invuln); if (P.pmax) P.pmax.shield = Math.max(P.pmax.shield, ITEMS.invuln.sec); }
  }
  const coinMul = () => S.t.coin2 > 0 ? 2 : 1;
  function startRun() {
    const r = { shield: false, msg: '' };
    if (S.stock.shield > 0) { S.stock.shield--; r.shield = true; r.msg = tx('used'); save(); }
    renderHud();
    return r;
  }
  const extra = () => S.stock.chance || 0;
  function useExtra() { if (S.stock.chance > 0) { S.stock.chance--; save(); render(); } }

  /* ---------- Achat ---------- */
  function canBuy(id) {
    const it = ITEMS[id]; if (!it) return false;
    if (it.kind === 'timed' && S.t[id] + it.sec > MAX_T) return false;
    try { return wallet >= it.price; } catch (e) { return false; }
  }
  function buy(id) {
    const it = ITEMS[id]; if (!it || !canBuy(id)) return;
    wallet -= it.price; PG.store.set('sp_wallet', String(wallet)); try { renderWallet(true); } catch (e) {}
    if (it.kind === 'timed') S.t[id] = Math.min(MAX_T, S.t[id] + it.sec);
    else if (it.kind === 'stock') S.stock[id] = (S.stock[id] || 0) + 1;
    S.bought++; save();
    try { Sound.sfx('coin', 0.8, 1.2); } catch (e) {}
    renderShop(id); render();
    if (id === 'chest') { close(); setTimeout(() => { try { Chests.grant(); } catch (e) {} }, 300); }   // le coffre s'ouvre au menu / en fin de partie, ou en pause
  }

  /* ---------- CatJer gratuits (pub récompensée, facultative — règles 2.2.1 à 2.2.5) ---------- */
  let adBusy = false, adMsg = '', adMsgOk = false;
  const adWait = () => Math.max(0, AD_COOLDOWN - (Date.now() - (S.adAt || 0)) / 1000);
  function watchAd() {
    if (adBusy || adWait() > 0 || !PG.rewardedSupported()) return;
    adBusy = true; adMsg = tx('adLoading'); adMsgOk = true; renderShop();
    try { Sound.stopMusic(); Sound.setAdAudio(false); } catch (e) {}
    PG.rewardedResult('free_coins').then(r => {
      adBusy = false; try { Sound.setAdAudio(true); } catch (e) {}
      if (r === 'rewarded') {
        wallet += AD_COINS; PG.store.set('sp_wallet', String(wallet)); try { renderWallet(true); Stats.add('ads'); Sound.sfx('coin', 0.9, 1.2); } catch (e) {}
        S.adAt = Date.now(); save(); adMsg = tx('adOk', { n: AD_COINS }); adMsgOk = true;
      } else { adMsg = tx(r === 'failed' ? 'adFail' : 'adSkip'); adMsgOk = false; }
      if ($('shopModal').classList.contains('open')) renderShop();
    });
  }
  let adTimer = 0;

  /* ---------- Fenêtre ---------- */
  let shopPaused = false;
  function open() {
    if (document.querySelector('.modal.open')) return;
    adMsg = '';
    try { if (state === 'dying' || state === 'quiz') return; if (state === 'play') { holding = false; pause(true); shopPaused = true; } } catch (e) {}   // en pleine partie : pause
    renderShop();
    const m = $('shopModal'); m.classList.remove('hidden', 'closing'); void m.offsetWidth; m.classList.add('open'); document.body.classList.add('modal-open');
    try { Sound.init(); } catch (e) {}
  }
  function close() {
    const m = $('shopModal'); if (!m.classList.contains('open')) return;
    m.classList.remove('open'); m.classList.add('closing');
    setTimeout(() => {
      m.classList.add('hidden'); m.classList.remove('closing'); if (!document.querySelector('.modal.open')) document.body.classList.remove('modal-open');
      if (shopPaused) { shopPaused = false; try { if (state === 'paused') { resume(); P.invuln = Math.max(P.invuln, 1.5); } } catch (e) {} }   // reprise de la partie
    }, 240);
  }
  function renderShop(justBought) {
    $('shopTitle').textContent = tx('title');
    let w = 0; try { w = wallet; } catch (e) {}
    $('shopWallet').innerHTML = `<svg class="ic"><use href="#i-catjer"/></svg> ${tx('wallet')} <b>${fmt(w)}</b>`;
    $('shopNote').textContent = tx('note');
    // Carte « CatJer gratuits » : seulement là où les pubs récompensées existent
    let adCard = '';
    if (PG.rewardedSupported()) {
      const wt = adWait();
      adCard = `<div class="sh-item ad" style="--c:#ff2fd0">
        <div class="sh-ic"><svg class="ic"><use href="#i-video"/></svg></div>
        <div class="sh-txt"><b>${tx('adTitle')}</b><small>${tx('adDesc', { n: AD_COINS })}</small>${adMsg ? `<span class="sh-badge ${adMsgOk ? 'on' : 'bad'}">${adMsg}</span>` : ''}</div>
        <button type="button" class="sh-buy sh-ad" id="shopAd" ${adBusy || wt > 0 ? 'disabled' : ''}>${wt > 0 ? tx('adWait', { t: mmss(wt) }) : `<svg class="ic"><use href="#i-video"/></svg>${tx('adBtn', { n: AD_COINS })}`}</button>
      </div>`;
      clearInterval(adTimer); if (wt > 0) adTimer = setInterval(() => { if (!$('shopModal').classList.contains('open') || adWait() <= 0) { clearInterval(adTimer); if ($('shopModal').classList.contains('open')) renderShop(); } else { const b = $('shopAd'); if (b) b.textContent = tx('adWait', { t: mmss(adWait()) }); } }, 1000);
    }
    $('shopList').innerHTML = adCard + Object.keys(ITEMS).map(id => {
      const it = ITEMS[id], ok = canBuy(id), full = it.kind === 'timed' && S.t[id] + it.sec > MAX_T;
      const badge = it.kind === 'timed' ? (S.t[id] > 0 ? `<span class="sh-badge on">${tx('active', { t: mmss(S.t[id]) })}</span>` : `<span class="sh-badge">${tx('time3')}</span>`)
        : it.kind === 'stock' ? (S.stock[id] > 0 ? `<span class="sh-badge on">${tx('stock', { n: S.stock[id] })}</span>` : `<span class="sh-badge">${tx('once')}</span>`)
        : `<span class="sh-badge">${tx('now')}</span>`;
      const btn = full ? tx('max') : ok ? `${tx('buy')} · <svg class="ic"><use href="#i-catjer"/></svg>${fmt(it.price)}` : `<svg class="ic"><use href="#i-catjer"/></svg>${fmt(it.price)} · ${tx('missing', { n: fmt(it.price - w) })}`;
      return `<div class="sh-item ${justBought === id ? 'just' : ''}" style="--c:${it.col}">
        <div class="sh-ic"><svg class="ic"><use href="#${it.ic}"/></svg></div>
        <div class="sh-txt"><b>${nm(it.n)}</b><small>${nm(it.d)}</small>${badge}</div>
        <button type="button" class="sh-buy" data-id="${id}" ${ok ? '' : 'disabled'}>${btn}</button>
        ${justBought === id ? `<span class="sh-done">${tx('bought')}</span>` : ''}
      </div>`;
    }).join('');
    $('shopList').querySelectorAll('.sh-buy[data-id]').forEach(b => b.addEventListener('click', () => buy(b.dataset.id)));
    const ab = $('shopAd'); if (ab) ab.addEventListener('click', watchAd);
  }

  /* ---------- HUD et boutons ---------- */
  function renderHud() {
    const h = $('shopHud'); if (!h) return;
    const parts = [];
    if (S.t.coin2 > 0) parts.push(`<span style="--c:#ffc21a"><svg class="ic"><use href="#i-catjer"/></svg>×2 ${mmss(S.t.coin2)}</span>`);
    if (S.t.magnet > 0) parts.push(`<span style="--c:#ff2fd0"><svg class="ic"><use href="#i-magnet"/></svg>${mmss(S.t.magnet)}</span>`);
    if (S.t.invuln > 0) parts.push(`<span style="--c:#00e5ff"><svg class="ic"><use href="#i-shield"/></svg>${mmss(S.t.invuln)}</span>`);
    h.innerHTML = parts.join('');
  }
  function render() {
    document.querySelectorAll('[data-shop-open] span').forEach(s => s.textContent = tx('shop'));
    renderHud();
    try { updateLifeHud(); } catch (e) {}
  }
  function reset() { S = DEF(); save(); render(); }

  /* ---------- Interface ---------- */
  function initUI() {
    const css = document.createElement('style');
    css.textContent = `
#shopHud{display:flex;flex-wrap:wrap;gap:5px;margin-top:5px}
#shopHud span{display:inline-flex;align-items:center;gap:3px;padding:2px 7px;border-radius:10px;font-family:var(--fh);font-size:10px;color:#fff;border:1px solid var(--c);background:color-mix(in srgb,var(--c) 18%,transparent);box-shadow:0 0 6px var(--c)}
#shopHud .ic{width:12px;height:12px;color:var(--c)}
.cp-shop{border-color:#ffc21a!important;box-shadow:0 0 12px rgba(255,194,26,.45)!important}
#shopModal .modal-win{max-width:600px}
#shopWallet{margin-top:10px;display:flex;align-items:center;justify-content:center;gap:8px;padding:9px;border-radius:10px;background:rgba(255,194,26,.08);border:1px solid rgba(255,194,26,.5);color:#ffe9b0;font-size:15px}
#shopWallet b{font-family:var(--fh);font-size:20px;color:#ffd34d;text-shadow:0 0 8px #ffb300}
#shopWallet .ic{width:22px;height:22px}
#shopList{display:grid;gap:9px;margin-top:10px;overflow-y:auto;padding:2px}
.sh-item{position:relative;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;border:1px solid color-mix(in srgb,var(--c) 55%,transparent);background:linear-gradient(90deg,color-mix(in srgb,var(--c) 12%,transparent),rgba(20,6,40,.7))}
.sh-item.just{animation:shJust .7s ease}
@keyframes shJust{30%{transform:scale(1.03);box-shadow:0 0 26px var(--c)}}
.sh-ic{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;border:2px solid var(--c);box-shadow:0 0 12px var(--c);background:color-mix(in srgb,var(--c) 15%,transparent)}
.sh-ic .ic{width:24px;height:24px;color:var(--c)}
.sh-txt{display:flex;flex-direction:column;gap:3px;text-align:left;min-width:0}
.sh-txt b{font-family:var(--fh);font-size:14px;letter-spacing:.5px;color:#fff}
.sh-txt small{font-size:12.5px;line-height:1.3;color:#d6cbef}
.sh-badge{align-self:flex-start;margin-top:2px;padding:1px 8px;border-radius:10px;font-size:11px;color:#c9bde6;border:1px solid rgba(255,255,255,.18)}
.sh-badge.on{color:#0b0418;background:var(--c);border-color:var(--c);font-weight:700}
.sh-buy{display:inline-flex;align-items:center;gap:4px;padding:9px 12px;border-radius:10px;border:2px solid #ffc21a;background:linear-gradient(180deg,#ffd34d,#ff9d00);color:#1a0b00;font-family:var(--fh);font-weight:900;font-size:11px;letter-spacing:.5px;cursor:pointer;white-space:nowrap}
.sh-buy .ic{width:14px;height:14px}
.sh-buy:disabled{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.2);color:#9a8cbf;cursor:default}
.sh-ad{border-color:#ff2fd0;background:linear-gradient(180deg,#ff6be0,#c21fa8);color:#fff}
.sh-badge.bad{color:#ffb3c0;border-color:rgba(255,42,74,.6)}
.sh-done{position:absolute;right:12px;top:-9px;padding:1px 8px;border-radius:8px;background:#39ff88;color:#0b0418;font-family:var(--fh);font-size:10px;font-weight:900}
#shopNote{margin-top:8px;font-size:12px;color:#a99ad0}
@media (max-width:480px){.sh-item{grid-template-columns:auto 1fr;}.sh-buy{grid-column:1/-1;justify-content:center}.sh-ic{width:40px;height:40px}}
`;
    document.head.appendChild(css);
    const box = document.createElement('div');
    box.innerHTML = `
<div id="shopModal" class="modal hidden" role="dialog" aria-modal="true" aria-labelledby="shopTitle">
  <div class="modal-backdrop" data-close></div>
  <div class="modal-win">
    <div class="modal-head"><div><div class="modal-kicker"><svg class="ic"><use href="#i-catjer"/></svg> SUN PILOT</div><div class="modal-title" id="shopTitle"></div></div>
    <button class="modal-x" data-close aria-label="Close"><svg class="ic"><use href="#i-close"/></svg></button></div>
    <div id="shopWallet"></div>
    <div id="shopList"></div>
    <div id="shopNote"></div>
  </div>
</div>`;
    while (box.firstElementChild) document.body.appendChild(box.firstElementChild);
    document.querySelectorAll('#shopModal [data-close]').forEach(b => b.addEventListener('click', close));
    document.querySelectorAll('[data-shop-open]').forEach(b => b.addEventListener('click', open));
    window.addEventListener('keydown', e => { if ($('shopModal').classList.contains('open') && e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } }, true);
  }
  function init() { load(); initUI(); render(); }

  return { init, tick, frame, coinMul, startRun, extra, useExtra, open, render, reset, get pausing() { return shopPaused; }, _state: () => JSON.parse(JSON.stringify(S)) };
})();
