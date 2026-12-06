/* =========================================================
   PLAYGAMA — couche plateforme du jeu (Playgama Bridge SDK)
   ---------------------------------------------------------
   Script classique chargé avant le jeu. Tout ce qui dépend de
   Playgama passe par window.PG :
   • initialisation du Bridge (avant le jeu), progression, game_ready
   • classements Playgama (Bridge SaaS, un classement par difficulté)
   • publicités : interstitiel et vidéo récompensée
   • pause et son imposés par la plateforme, type d'appareil, langue
   • sauvegarde des réglages et records via bridge.storage
   Hors Playgama, le Bridge fournit une plateforme de test (« mock ») :
   le jeu fonctionne normalement, sans pubs ni classement.
   ========================================================= */
'use strict';
window.PG = (() => {
  const B = () => window.bridge;
  let ready = false, paused = false, audioOn = true, initPromise = null;
  const pauseFns = [], audioFns = [];

  // Clés sauvegardées (lues en une fois au démarrage, écrites groupées)
  const KEYS = ['sp_diff', 'sp_best_beginner', 'sp_best_intermediate', 'sp_best_pro', 'sp_best', 'sp_tips', 'sp_muted', 'sp_stats', 'sp_wallet', 'sp_mg', 'sp_tut', 'sp_chest', 'sp_shop'];
  const cache = {}, dirty = new Set();
  let flushTimer = null;

  function init() {
    if (initPromise) return initPromise;
    initPromise = (async () => {
      if (B()) { try { await B().initialize(); ready = true; } catch (e) { ready = false; } }
      if (!ready) return false;
      const b = B();
      audioOn = b.platform.isAudioEnabled !== false;
      b.platform.on(b.EVENT_NAME.AUDIO_STATE_CHANGED, (on) => { audioOn = !!on; audioFns.forEach(f => f(audioOn)); });
      b.platform.on(b.EVENT_NAME.PAUSE_STATE_CHANGED, (p) => { paused = !!p; pauseFns.forEach(f => f(paused)); if (paused) flush(); });
      try { if (b.advertisement.interstitialState === 'opened') paused = true; } catch (e) {}
      try {
        const values = await b.storage.get(KEYS);
        KEYS.forEach((k, i) => {
          const v = Array.isArray(values) ? values[i] : (values ? values[k] : null);
          if (v !== null && v !== undefined) cache[k] = typeof v === 'string' ? v : JSON.stringify(v);
        });
      } catch (e) {}
      document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
      window.addEventListener('pagehide', flush);
      return true;
    })();
    return initPromise;
  }

  // ---- Sauvegarde (synchrone pour le jeu, écrite par le Bridge) ----
  const store = {
    get(k, d) { return Object.prototype.hasOwnProperty.call(cache, k) ? cache[k] : d; },
    set(k, v) {
      v = String(v);
      if (cache[k] === v) return;
      cache[k] = v; dirty.add(k);
      if (flushTimer) clearTimeout(flushTimer);
      flushTimer = setTimeout(flush, 2000);
    },
  };
  function flush() {
    if (flushTimer) { clearTimeout(flushTimer); flushTimer = null; }
    if (!dirty.size || !ready) { dirty.clear(); return; }
    const keys = [...dirty]; dirty.clear();
    try { B().storage.set(keys, keys.map(k => cache[k])).catch(() => {}); } catch (e) {}
  }

  // ---- Classements Playgama ----
  // « in_game » : le jeu affiche lui-même le classement (cas de Playgama via Bridge SaaS)
  const lbType = () => { try { return ready ? B().leaderboards.type : 'not_available'; } catch (e) { return 'not_available'; } };
  const lbVisible = () => lbType() === 'in_game' || lbType() === 'native_popup';
  function setScore(id, score) {
    if (!ready || lbType() === 'not_available' || !(score > 0)) return Promise.resolve(false);
    try { return B().leaderboards.setScore(id, Math.round(score)).then(() => true, () => false); } catch (e) { return Promise.resolve(false); }
  }
  function getEntries(id) {
    if (!ready || lbType() !== 'in_game') return Promise.resolve(null);
    try { return B().leaderboards.getEntries(id).then(e => e || [], () => null); } catch (e) { return Promise.resolve(null); }
  }
  function showNativePopup(id) { try { return B().leaderboards.showNativePopup(id); } catch (e) { return Promise.resolve(); } }

  // ---- Publicités ----
  /** Interstitiel à une pause naturelle. Le Bridge décide de la fréquence ; résout toujours. */
  function interstitial(placement) {
    return new Promise((resolve) => {
      if (!ready || !B().advertisement.isInterstitialSupported) { resolve(false); return; }
      const b = B(); let done = false, opened = false;
      const onState = (st) => { if (st === 'opened') opened = true; if (st === 'closed') fin(true); if (st === 'failed') fin(false); };
      const fin = (ok) => { if (done) return; done = true; clearTimeout(t); try { b.advertisement.off(b.EVENT_NAME.INTERSTITIAL_STATE_CHANGED, onState); } catch (e) {} resolve(ok); };
      const t = setTimeout(() => { if (!opened) fin(false); }, 3000);   // sans pub ouverte en 3 s, le jeu continue
      try { b.advertisement.on(b.EVENT_NAME.INTERSTITIAL_STATE_CHANGED, onState); b.advertisement.showInterstitial(placement); } catch (e) { fin(false); }
    });
  }
  const rewardedSupported = () => ready && !!B().advertisement.isRewardedSupported;
  /** Vidéo récompensée : résout true uniquement si l'état « rewarded » est atteint. */
  /** Vidéo récompensée. Résout :
   *  'rewarded' : vue jusqu'au bout (SEUL cas où la récompense est accordée)
   *  'skipped'  : fermée avant la fin par le joueur
   *  'failed'   : pas de pub disponible, erreur, ou aucune réponse de la plateforme
   *  Ne reste jamais bloquée : sans ouverture de la pub en 4 s → 'failed'. */
  let rewardedBusy = false;
  function rewardedResult(placement) {
    return new Promise((resolve) => {
      if (!rewardedSupported() || rewardedBusy) { resolve('failed'); return; }
      const b = B(); let got = false, opened = false, done = false;
      rewardedBusy = true;
      const fin = (r) => {
        if (done) return; done = true; rewardedBusy = false; clearTimeout(t);
        try { b.advertisement.off(b.EVENT_NAME.REWARDED_STATE_CHANGED, onState); } catch (e) {}
        resolve(r);
      };
      const onState = (st) => {
        if (st === 'opened') opened = true;
        if (st === 'rewarded') got = true;
        if (st === 'closed') fin(got ? 'rewarded' : 'skipped');
        if (st === 'failed') fin(got ? 'rewarded' : 'failed');
      };
      const t = setTimeout(() => { if (!opened) fin(got ? 'rewarded' : 'failed'); }, 4000);
      try { b.advertisement.on(b.EVENT_NAME.REWARDED_STATE_CHANGED, onState); b.advertisement.showRewarded(placement); } catch (e) { fin('failed'); }
    });
  }
  const rewarded = (placement) => rewardedResult(placement).then(r => r === 'rewarded');

  // ---- Bannière (écrans sans action uniquement : menu, fin de partie, pause) ----
  // Absente sur le site Playgama lui-même, affichée sur les plateformes partenaires qui la gèrent.
  let bannerOn = false, bannerListen = false;
  const bannerSupported = () => { try { return ready && !!B().advertisement.isBannerSupported; } catch (e) { return false; } };
  function banner(show, placement) {
    if (!bannerSupported()) return;
    const b = B();
    if (!bannerListen) { bannerListen = true; try { b.advertisement.on(b.EVENT_NAME.BANNER_STATE_CHANGED, st => { if (st === 'failed' || st === 'hidden') document.body.classList.remove('pg-banner'); if (st === 'shown') document.body.classList.add('pg-banner'); }); } catch (e) {} }
    try {
      if (show && !bannerOn) { bannerOn = true; document.body.classList.add('pg-banner'); b.advertisement.showBanner('bottom', placement || 'menu'); }
      else if (!show && bannerOn) { bannerOn = false; document.body.classList.remove('pg-banner'); b.advertisement.hideBanner(); }
    } catch (e) { bannerOn = false; document.body.classList.remove('pg-banner'); }
  }

  return {
    init, store, flush,
    lbType, lbVisible, setScore, getEntries, showNativePopup,
    interstitial, rewarded, rewardedResult, rewardedSupported, banner, bannerSupported,
    get ready() { return ready; },
    get paused() { return paused; },
    get audioAllowed() { return audioOn; },
    isTouch() { try { const t = ready && B().device.type; return t === 'mobile' || t === 'tablet'; } catch (e) { return false; } },
    language() { try { return (ready && B().platform.language) || 'en'; } catch (e) { return 'en'; } },
    progress(p) { if (ready) try { B().setGameLoadingProgress(Math.max(0, Math.min(100, Math.round(p)))); } catch (e) {} },
    gameReady() { if (ready) try { B().platform.sendMessage('game_ready'); } catch (e) {} },
    message(m) { if (ready) try { B().platform.sendMessage(m); } catch (e) {} },
    onPause(f) { pauseFns.push(f); },
    onAudio(f) { audioFns.push(f); },
  };
})();
