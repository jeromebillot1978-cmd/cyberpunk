/* =========================================================
   SUN PILOT — couche plateforme Playgama (Bridge SDK)
   ---------------------------------------------------------
   Utilisée uniquement par la version Playgama (npm run build:playgama).
   • Bridge initialisé avant le jeu, progression du chargement, game_ready
   • Langue (platform.language) et type d'appareil (device.type)
   • Pause et son imposés par la plateforme (pubs, onglet caché)
   • Stockage : uniquement bridge.storage (cache lu en une fois au démarrage,
     écritures groupées)
   • Interstitiels, vidéos récompensées, classements Bridge SaaS
   ========================================================= */
'use strict';
window.SPP = (() => {
  const B = () => window.bridge;
  let ready = false, paused = false, audioOn = true;
  const pauseFns = [], audioFns = [];
  const KEYS = ['sp_diff', 'sp_best_beginner', 'sp_best_intermediate', 'sp_best_pro', 'sp_tips', 'sp_muted', 'sp_quiz_seen', 'sp_best_ep'];
  const cache = {}, dirty = new Set();
  let timer = null;

  async function init() {
    if (B()) { try { await B().initialize(); ready = true; } catch (e) { ready = false; } }
    if (ready) {
      const b = B();
      audioOn = b.platform.isAudioEnabled !== false;
      b.platform.on(b.EVENT_NAME.AUDIO_STATE_CHANGED, (on) => { audioOn = !!on; audioFns.forEach(f => f()); });
      b.platform.on(b.EVENT_NAME.PAUSE_STATE_CHANGED, (p) => { paused = !!p; pauseFns.forEach(f => f(paused)); audioFns.forEach(f => f()); if (p) flush(); });
      try { if (b.advertisement.interstitialState === 'opened') paused = true; } catch (e) {}
      try {
        const values = await b.storage.get(KEYS);
        KEYS.forEach((k, i) => {
          let v = Array.isArray(values) ? values[i] : (values ? values[k] : null);
          if (v !== null && v !== undefined) cache[k] = typeof v === 'string' ? v : JSON.stringify(v);
        });
      } catch (e) {}
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
    window.addEventListener('pagehide', flush);
  }

  // ---- Stockage synchrone pour le jeu, écrit par le Bridge ----
  const store = {
    get(k, d) { return Object.prototype.hasOwnProperty.call(cache, k) ? cache[k] : d; },
    set(k, v) {
      v = String(v);
      if (cache[k] === v) return;
      cache[k] = v; dirty.add(k);
      if (timer) clearTimeout(timer);
      timer = setTimeout(flush, 2000);
    },
  };
  function flush() {
    if (timer) { clearTimeout(timer); timer = null; }
    if (!dirty.size || !ready) { dirty.clear(); return; }
    const keys = [...dirty]; dirty.clear();
    try { B().storage.set(keys, keys.map(k => cache[k])).catch(() => {}); } catch (e) {}
  }

  // ---- Pubs ----
  function midgame() {
    return new Promise((resolve) => {
      if (!ready || !B().advertisement.isInterstitialSupported) { resolve(false); return; }
      const b = B(); let done = false, opened = false;
      const onState = (st) => { if (st === 'opened') opened = true; if (st === 'closed') fin(true); if (st === 'failed') fin(false); };
      const fin = (ok) => { if (done) return; done = true; clearTimeout(t); try { b.advertisement.off(b.EVENT_NAME.INTERSTITIAL_STATE_CHANGED, onState); } catch (e) {} resolve(ok); };
      const t = setTimeout(() => { if (!opened) fin(false); }, 3000);
      try { b.advertisement.on(b.EVENT_NAME.INTERSTITIAL_STATE_CHANGED, onState); b.advertisement.showInterstitial(); } catch (e) { fin(false); }
    });
  }
  const rewardedSupported = () => ready && !!B().advertisement.isRewardedSupported;
  /** Résout true uniquement si l'état « rewarded » est atteint. */
  function rewarded(placement) {
    return new Promise((resolve) => {
      if (!rewardedSupported()) { resolve(false); return; }
      const b = B(); let ok = false;
      const onState = (st) => {
        if (st === 'rewarded') ok = true;
        if (st === 'closed' || st === 'failed') { try { b.advertisement.off(b.EVENT_NAME.REWARDED_STATE_CHANGED, onState); } catch (e) {} resolve(ok); }
      };
      try { b.advertisement.on(b.EVENT_NAME.REWARDED_STATE_CHANGED, onState); b.advertisement.showRewarded(placement); } catch (e) { resolve(false); }
    });
  }

  // ---- Classements (Bridge SaaS : type « in_game » sur Playgama) ----
  const lbType = () => { try { return ready ? B().leaderboards.type : 'not_available'; } catch (e) { return 'not_available'; } };
  function setScore(id, score) {
    if (!ready || lbType() === 'not_available' || !(score > 0)) return Promise.resolve(false);
    try { return B().leaderboards.setScore(id, Math.round(score)).then(() => true, () => false); } catch (e) { return Promise.resolve(false); }
  }
  function getEntries(id) {
    if (!ready || lbType() !== 'in_game') return Promise.resolve(null);
    try { return B().leaderboards.getEntries(id).then(e => e || [], () => null); } catch (e) { return Promise.resolve(null); }
  }
  function showNative(id) { try { return B().leaderboards.showNativePopup(id); } catch (e) { return Promise.resolve(); } }

  return {
    init, store, flush, midgame, rewarded, rewardedSupported, setScore, getEntries, showNative, lbType,
    get ready() { return ready; },
    get paused() { return paused; },
    get audioAllowed() { return audioOn; },
    language: () => (ready && B().platform.language) || 'en',
    isTouch: () => { try { const t = ready && B().device.type; return t === 'mobile' || t === 'tablet'; } catch (e) { return false; } },
    progress: (p) => { if (ready) try { B().setGameLoadingProgress(Math.round(p)); } catch (e) {} },
    gameReady: () => { if (ready) try { B().platform.sendMessage('game_ready'); } catch (e) {} },
    message: (m) => { if (ready) try { B().platform.sendMessage(m); } catch (e) {} },
    onPause: (f) => pauseFns.push(f),
    onAudio: (f) => audioFns.push(f),
  };
})();
