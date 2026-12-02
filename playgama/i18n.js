/* =========================================================
   SUN PILOT — textes de la version Playgama (anglais par défaut, français)
   La langue vient uniquement de bridge.platform.language.
   ========================================================= */
'use strict';
window.SP_I18N = {
  en: {
    epDay: 'DAY', epDusk: 'DUSK', epNight: 'NIGHT', epHud: 'EPISODE {n} · {p} · {m}/{l} m', epBanner: 'EPISODE {n} · {p}', epDone: 'EPISODE COMPLETE!',
    epNext: '▶ NEXT EPISODE', epNextName: 'Next: episode {n} · {p} (a bit faster)', epBonusLbl: 'BONUS', epReached: 'Reached episode {n} · {p}',
    chTitle: 'KEEP FLYING?', chText: 'Your balloon was hit! Choose how to get your life back (once per run).', chQuiz: 'ANSWER A QUESTION', chAd: 'WATCH AN AD', chGiveUp: 'GIVE UP',
    play: '▶ PLAY', leaderboard: 'LEADERBOARD', record: 'BEST', score: 'SCORE', speed: 'SPEED', level: 'LEVEL',
    life: 'LIFE ×{n}', second: '2ND CHANCE', secondUsed: 'Second chance already used', secondTip: 'One question or one ad to get a life back (once per run)',
    shield: 'SHIELD', magnet: 'MAGNET', turbo: 'TURBO', bonus: 'Bonus +5 ◆', malus: 'Penalty −15 %',
    helpKeys: 'Hold <kbd>CLICK</kbd> or <kbd>SPACE</kbd> to rise.<br>Release to go down.',
    helpTouch: 'Hold your <kbd>FINGER</kbd> on the screen to rise.<br>Release to go down.',
    menuSmall: 'Dodge drones, high-voltage cables, holograms and hover-cars. Grab the credits, avoid the red coins! Crashed? Answer a question to keep flying (once per run).',
    pause: 'PAUSE', resume: '▶ RESUME', pauseHintKeys: 'Press P to resume', pauseHintTouch: 'Tap to resume',
    settings: 'SETTINGS', difficulty: 'DIFFICULTY', settingsNote: 'Changes apply right away.<br>A run counts in the easiest mode you used.', close: '✔ CLOSE',
    gameOver: 'GAME OVER', newRecord: 'NEW RECORD!', credits: 'CREDITS', distance: 'DISTANCE', replay: '↻ PLAY AGAIN', orSpace: 'or press Space', orTap: '',
    lbKicker: 'WORLD LEADERBOARD', lbTitle: 'TOP 10', lbLoading: 'LOADING…', lbEmpty: 'No scores yet. Be the first!', lbOff: 'Leaderboard unavailable right now.', lbSent: 'Score sent to the leaderboard',
    qzKicker: 'BALLOON HIT · SECOND CHANCE', qzTitle: 'ANSWER TO KEEP FLYING', qzOnce: 'ONCE PER RUN', qzHint: 'Press <b>1</b> to <b>4</b> or tap an answer', qzHintTouch: 'Tap an answer',
    qzGood: '✔ CORRECT!<small>+1 life: the run goes on…</small>', qzBad: '✖ WRONG ANSWER', qzWas: 'The right answer was: {a}',
    qzAd: 'Watch an ad to continue instead', qzAdFail: 'No ad available right now.',
    lifeBack: 'LIFE RESTORED!', plusLife: '+1 LIFE', shieldBroken: 'SHIELD BROKEN', smash: 'SMASH', bonusPts: 'BONUS', defused: 'DEFUSED', malusPop: 'PENALTY!', malusMsg: '−{n} POINTS',
    ceiling: 'ELECTRIC CEILING', boing: 'BOING!', levelUp: 'LEVEL {n}', recordBanner: 'NEW RECORD!', still: '⏸ STILL THERE?', ground: 'GROUND', combo: 'COMBO x{n}',
    pShield: 'SHIELD!', pMagnet: 'MAGNET!', pTurbo: 'TURBO!',
    modeBanner: 'MODE {m}', mode: 'MODE {m} · SCORE ×{x}', countedIn: 'Run counted in {m} (easiest mode used)', keyN: 'key {n}',
    tip: 'TIP', tut: 'TUTORIAL {i}/{n}', tutDone: 'TUTORIAL COMPLETE', tutSkip: 'Tutorial skipped: obstacles incoming!', tutBravo: 'Well done! You are ready. Good luck!',
    tut0Keys: 'Hold <b>click</b> or <b>space</b> to RISE', tut0Touch: 'Hold your <b>finger</b> on the screen to RISE',
    tut1: 'Release to go DOWN gently', tut2: 'Grab the credits!', tut3: 'Aim for the green circle to get through the pylon',
    hStartKeys: 'Hold to rise, release to go down', hStartTouch: 'Hold your finger to rise, release to go down',
    hGate: 'Electric pylon: fly through the gap between the arcs', hDrone: 'Drone: go around it, above or below', hHolo: 'Hologram: it blocks the way, go around it',
    hWire: '20 kV cable: fly under it', hCar: 'Hover-car: watch for the red alert on the right and change height', hDrones: 'Double drone: slip between the two',
    hCombo: 'Combo: a drone guards the pylon exit', hShield: 'Shield: it takes one hit for you', hMagnet: 'Magnet: nearby credits come to you',
    hTurbo: 'Turbo: invincible, you smash drones, holograms and cars',
    carAlert: 'CAR! CHANGE HEIGHT', rotated: 'SCREEN ROTATED', sound: 'Sound', settingsBtn: 'Settings', pauseBtn: 'Pause',
    d_beginner: 'BEGINNER', d_intermediate: 'INTERMEDIATE', d_intermediate_s: 'MEDIUM', d_pro: 'PRO',
    dd_beginner: 'Slow pace, rare obstacles, path and gaps shown, guided tutorial.',
    dd_intermediate: 'The balanced experience: normal speed, moderate obstacles, key alerts.',
    dd_pro: 'Speed +60 %, obstacle bursts, hunter drones, electric ceiling. No help.',
    df_beginner: ['Slower speed: +50 % reaction time', 'Obstacles far apart, wider gaps', 'No cars or double drones, calm drones', 'Predicted path + suggested gap in green', 'Bouncy ground, free shield at start', 'Frequent, longer power-ups, permanent mini-magnet', 'Guided tutorial + explanation of each obstacle', 'Blue coins a bit more frequent, red coins rare', 'Score ×0.3'],
    df_intermediate: ['Normal speed, gradual acceleration', 'All obstacles, in moderate numbers', 'Drones gently follow you', 'Limited help: car alert, ground alert, power-up gauges', 'Normal power-up rate', 'Short tips the first time only', 'Blue coins rare, red coins occasional', 'Score ×1.5'],
    df_pro: ['Speed +60 % from the start, snappier physics', 'Many more obstacles, all from the start', 'Moving pylons, obstacle combos', 'Hunter drones charge at you', 'Fast hover-cars, very short warning', 'Electric ceiling, no visual help', 'Rare, shorter power-ups, no tutorial', 'Blue coins very rare, red coins frequent', 'Score ×5'],
    cat_SCIENCE: 'SCIENCE', cat_SPACE: 'SPACE', cat_NATURE: 'NATURE', cat_GEO: 'GEOGRAPHY', cat_TECH: 'TECH', cat_MATH: 'MATH', cat_BODY: 'HUMAN BODY',
  },
  fr: {
    epDay: 'JOUR', epDusk: 'CRÉPUSCULE', epNight: 'NUIT', epHud: 'ÉPISODE {n} · {p} · {m}/{l} m', epBanner: 'ÉPISODE {n} · {p}', epDone: 'ÉPISODE TERMINÉ !',
    epNext: '▶ ÉPISODE SUIVANT', epNextName: 'Ensuite : épisode {n} · {p} (un peu plus rapide)', epBonusLbl: 'BONUS', epReached: 'Épisode atteint : {n} · {p}',
    chTitle: 'CONTINUER ?', chText: 'Ton ballon est touché ! Choisis comment récupérer ta vie (1 fois par partie).', chQuiz: 'RÉPONDRE À UNE QUESTION', chAd: 'VOIR UNE PUB', chGiveUp: 'ABANDONNER',
    play: '▶ JOUER', leaderboard: 'CLASSEMENT', record: 'RECORD', score: 'SCORE', speed: 'VITESSE', level: 'NIVEAU',
    life: 'VIE ×{n}', second: '2ᵉ CHANCE', secondUsed: 'Seconde chance déjà utilisée', secondTip: 'Une question ou une pub pour récupérer une vie (1 fois par partie)',
    shield: 'BOUCLIER', magnet: 'AIMANT', turbo: 'TURBO', bonus: 'Bonus +5 ◆', malus: 'Malus −15 %',
    helpKeys: 'Maintiens <kbd>CLIC</kbd> ou <kbd>ESPACE</kbd> pour monter.<br>Relâche pour redescendre.',
    helpTouch: 'Maintiens le <kbd>DOIGT</kbd> sur l\'écran pour monter.<br>Relâche pour redescendre.',
    menuSmall: 'Évite drones, câbles haute tension, hologrammes et hover-cars. Ramasse les crédits, fuis les pièces rouges ! Perdu ? Une question peut te sauver (1 fois par partie).',
    pause: 'PAUSE', resume: '▶ REPRENDRE', pauseHintKeys: 'Touche P pour reprendre', pauseHintTouch: 'Touche pour reprendre',
    settings: 'PARAMÈTRES', difficulty: 'DIFFICULTÉ', settingsNote: 'Le changement s\'applique immédiatement.<br>Une partie est comptée dans le mode le plus facile utilisé.', close: '✔ FERMER',
    gameOver: 'GAME OVER', newRecord: 'NOUVEAU RECORD !', credits: 'CRÉDITS', distance: 'DISTANCE', replay: '↻ REJOUER', orSpace: 'ou appuie sur Espace', orTap: '',
    lbKicker: 'CLASSEMENT MONDIAL', lbTitle: 'TOP 10', lbLoading: 'CHARGEMENT…', lbEmpty: 'Aucun score pour l\'instant. Sois le premier !', lbOff: 'Classement indisponible pour le moment.', lbSent: 'Score envoyé au classement',
    qzKicker: 'BALLON TOUCHÉ · SECONDE CHANCE', qzTitle: 'RÉPONDS POUR REPARTIR', qzOnce: '1 SEULE FOIS PAR PARTIE', qzHint: 'Touche <b>1</b> à <b>4</b> ou clique sur une réponse', qzHintTouch: 'Touche une réponse',
    qzGood: '✔ BONNE RÉPONSE !<small>+1 vie : la partie continue…</small>', qzBad: '✖ MAUVAISE RÉPONSE', qzWas: 'La bonne réponse était : {a}',
    qzAd: 'Voir une pub pour continuer à la place', qzAdFail: 'Pas de pub disponible pour le moment.',
    lifeBack: 'VIE RÉCUPÉRÉE !', plusLife: '+1 VIE', shieldBroken: 'BOUCLIER BRISÉ', smash: 'SMASH', bonusPts: 'BONUS', defused: 'DÉSAMORCÉE', malusPop: 'MALUS !', malusMsg: '−{n} POINTS',
    ceiling: 'PLAFOND ÉLECTRIFIÉ', boing: 'BOING !', levelUp: 'NIVEAU {n}', recordBanner: 'NOUVEAU RECORD !', still: '⏸ TOUJOURS LÀ ?', ground: 'SOL', combo: 'COMBO x{n}',
    pShield: 'BOUCLIER !', pMagnet: 'AIMANT !', pTurbo: 'TURBO !',
    modeBanner: 'MODE {m}', mode: 'MODE {m} · SCORE ×{x}', countedIn: 'Partie comptée en {m} (mode le plus facile utilisé)', keyN: 'touche {n}',
    tip: 'ASTUCE', tut: 'TUTORIEL {i}/{n}', tutDone: 'TUTORIEL TERMINÉ', tutSkip: 'Tutoriel passé : les obstacles arrivent !', tutBravo: 'Bravo ! Tu es prêt. Bonne chance !',
    tut0Keys: 'Maintiens <b>clic</b> ou <b>espace</b> pour MONTER', tut0Touch: 'Maintiens le <b>doigt</b> sur l\'écran pour MONTER',
    tut1: 'Relâche pour DESCENDRE doucement', tut2: 'Ramasse les crédits !', tut3: 'Vise le cercle vert pour traverser le pylône',
    hStartKeys: 'Maintiens pour monter, relâche pour descendre', hStartTouch: 'Maintiens le doigt pour monter, relâche pour descendre',
    hGate: 'Pylône électrique : passe par l\'ouverture entre les arcs', hDrone: 'Drone : contourne-le par le haut ou par le bas', hHolo: 'Hologramme : il bloque le passage, fais le tour',
    hWire: 'Câble 20 kV : passe en dessous', hCar: 'Hover-car : repère l\'alerte rouge à droite et change de hauteur', hDrones: 'Double drone : faufile-toi entre les deux',
    hCombo: 'Combo : un drone garde la sortie du pylône', hShield: 'Bouclier : il encaisse un choc à ta place', hMagnet: 'Aimant : les crédits proches viennent à toi',
    hTurbo: 'Turbo : invincible, tu pulvérises drones, hologrammes et voitures',
    carAlert: 'VOITURE ! CHANGE DE HAUTEUR', rotated: 'ÉCRAN TOURNÉ', sound: 'Son', settingsBtn: 'Paramètres', pauseBtn: 'Pause',
    d_beginner: 'DÉBUTANT', d_intermediate: 'INTERMÉDIAIRE', d_intermediate_s: 'INTERMÉD.', d_pro: 'PRO',
    dd_beginner: 'Rythme lent, obstacles rares, trajectoire et passages affichés, tutoriel guidé.',
    dd_intermediate: 'L\'expérience équilibrée : vitesse normale, obstacles modérés, alertes essentielles.',
    dd_pro: 'Vitesse +60 %, obstacles en rafale, drones chasseurs, plafond électrifié. Aucune aide.',
    df_beginner: ['Vitesse ralentie : +50 % de temps de réaction', 'Obstacles très espacés, ouvertures plus larges', 'Ni voitures ni doubles drones, drones calmes', 'Trajectoire prévue + passage conseillé en vert', 'Sol rebondissant, bouclier offert au départ', 'Bonus fréquents et plus longs, mini-aimant permanent', 'Tutoriel guidé + explication de chaque obstacle', 'Pièces bleues un peu plus fréquentes, pièces rouges rares', 'Score ×0,3'],
    df_intermediate: ['Vitesse normale, accélération progressive', 'Tous les obstacles, en quantité modérée', 'Drones qui suivent doucement le joueur', 'Aides limitées : alerte voiture, alerte sol, jauges de bonus', 'Bonus à fréquence normale', 'Astuces courtes uniquement la première fois', 'Pièces bleues rares, pièces rouges occasionnelles', 'Score ×1,5'],
    df_pro: ['Vitesse +60 % dès le départ, physique plus nerveuse', 'Obstacles beaucoup plus nombreux, tous dès le début', 'Pylônes mobiles, combos d\'obstacles', 'Drones chasseurs : ils foncent sur toi', 'Hover-cars rapides, alerte très courte seulement', 'Plafond électrifié, aucune aide visuelle', 'Bonus rares et plus courts, aucun tutoriel', 'Pièces bleues très rares, pièces rouges fréquentes', 'Score ×5'],
    cat_SCIENCE: 'SCIENCES', cat_SPACE: 'ESPACE', cat_NATURE: 'NATURE', cat_GEO: 'GÉOGRAPHIE', cat_TECH: 'TECHNO', cat_MATH: 'MATHS', cat_BODY: 'CORPS HUMAIN',
  },
};
window.SP_LANG = 'en';
window.spSetLang = (code) => { const c = String(code || 'en').toLowerCase().slice(0, 2); window.SP_LANG = SP_I18N[c] ? c : 'en'; document.documentElement.lang = window.SP_LANG; };
window.t = (key, vars) => {
  let s = (SP_I18N[SP_LANG] && SP_I18N[SP_LANG][key]) ?? SP_I18N.en[key] ?? key;
  if (vars && typeof s === 'string') for (const k in vars) s = s.split('{' + k + '}').join(String(vars[k]));
  return s;
};
window.spApplyI18n = () => {
  document.querySelectorAll('[data-t]').forEach(el => { el.innerHTML = t(el.dataset.t); });
  document.querySelectorAll('[data-t-label]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.tLabel)); el.title = t(el.dataset.tLabel); });
};

/* Icônes SVG (à la place des emoji) */
window.SP_ICON = (() => {
  const P = {
    shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',
    magnet: '<path d="M6 4v7a6 6 0 0 0 12 0V4"/><path d="M6 8h3M15 8h3"/>',
    turbo: '<path d="M13 2L5 13h6l-2 9 8-11h-6z" fill="currentColor"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M10 17h4"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" fill="currentColor" stroke="none"/>',
    brain: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9 10h6M9 14h6"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    soundOn: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
    soundOff: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9l5 6M21 9l-5 6"/>',
    pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
    blue: '<circle cx="12" cy="12" r="8" fill="#1e90ff" stroke="#7fd8ff"/>',
    red: '<circle cx="12" cy="12" r="8" fill="#ff2a4a" stroke="#ff9db0"/>',
  };
  return (name) => `<svg class="sp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;
})();
