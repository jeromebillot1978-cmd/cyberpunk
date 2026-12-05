/* =========================================================
   TRADUCTIONS — anglais (langue par défaut et de secours) + français
   ---------------------------------------------------------
   La langue vient UNIQUEMENT du Bridge Playgama (platform.language),
   jamais du navigateur. Toute langue non traduite → anglais.
   Utilisation dans le jeu : t('clé', {variable: valeur})
   Dans le HTML : data-i18n="clé" (texte), data-i18n-html="clé" (HTML),
   data-i18n-label="clé" (aria-label + title).
   ========================================================= */
'use strict';
window.I18N = (() => {
  const STR = {
    en: {
      'hud.score': 'SCORE', 'hud.best': 'BEST', 'hud.speed': 'SPEED', 'hud.level': 'LEVEL',
      'hud.life': 'LIFE ×{n}',
      'pw.shield': 'SHIELD', 'pw.magnet': 'MAGNET', 'pw.turbo': 'TURBO',
      'pname.shield': 'SHIELD!', 'pname.magnet': 'MAGNET!', 'pname.turbo': 'TURBO!',
      'btn.pause': 'Pause', 'btn.settings': 'Settings', 'btn.sound': 'Sound',
      'btn.play': 'PLAY', 'btn.leaderboard': 'LEADERBOARD', 'btn.resume': 'RESUME', 'btn.close': 'CLOSE', 'btn.replay': 'PLAY AGAIN',
      'menu.best': 'BEST',
      'help.desktop': 'Hold <kbd>CLICK</kbd> or <kbd>SPACE</kbd> to rise.<br>Release to go down.',
      'help.touch': 'Hold your finger on the screen to rise.<br>Lift it to go down.',
      'legend.shield': 'Shield', 'legend.magnet': 'Magnet', 'legend.turbo': 'Turbo',
      'legend.blue': 'Bonus +5', 'legend.red': 'Penalty −15 %',
      'menu.small': 'Dodge drones, high-voltage cables, holograms and hover-cars. Grab the CatJer coins and avoid the red ones! Crashed? Win a quick mini-game (Block Puzzle or Neon Hack) to get a second chance.',
      'pause.title': 'PAUSE', 'pause.key': 'Press P to resume',
      'settings.title': 'SETTINGS', 'settings.diff': 'DIFFICULTY',
      'settings.note': 'Changes apply instantly, no restart needed.<br>A run counts in the easiest mode you used.',
      'go.record': 'NEW RECORD!', 'go.distance': 'DISTANCE', 'go.key': 'or press Space',
      'go.mode': 'MODE {m} · SCORE ×{x}', 'go.credited': 'Run counted in {m} (easiest mode used)',
      'go.sent': 'Score sent to the leaderboard',
      'lb.kicker': 'LEADERBOARD', 'lb.unavailable': 'Leaderboard unavailable right now.', 'lb.empty': 'No scores yet: be the first!', 'lb.pilot': 'Pilot',
      'wallet': 'CATJER RESERVE', 'ad.start': 'AD · START BONUS', 'ad.startSub': 'Watch an ad: start with a shield + magnet',
      'ad.startGo': 'SHIELD + MAGNET!', 'ad.double': 'AD · DOUBLE YOUR CATJER', 'ad.doubleSub': 'Watch an ad: +{n} CatJer in your reserve',
      'ad.doubled': 'CATJER DOUBLED!', 'ad.doubledSub': '+{n} CatJer added to your reserve', 'ad.none': 'NO REWARD: AD NOT FINISHED',
      'sc.kicker': 'BALLOON HIT', 'sc.title': 'SECOND CHANCE', 'sc.keep': 'WIN IT ALL BACK, RIGHT WHERE YOU CRASHED:',
      'sc.powers': 'POWER-UPS',
      'sc.step1': 'Watch an ad', 'sc.step2': 'Win the Block Puzzle: clear {n} lines', 'sc.step2h': 'Win Neon Hack: crack {n} locks', 'sc.step3': 'Resume your run',
      'sc.ad': 'WATCH AN AD', 'sc.adSub': 'Reward: a mini-game challenge (once per run)',
      'sc.adUsed': 'Already used in this run', 'sc.adNone': 'Ad unavailable here', 'sc.adLoading': 'Loading the ad…',
      'sc.no': 'NO THANKS', 'sc.play': 'PLAY THE CHALLENGE', 'sc.playSub': 'Win the mini-game to resume (once per run)',
      'sc.noReward': 'NO CHALLENGE UNLOCKED', 'sc.noRewardSub': 'The ad was not watched to the end. Try again or end the run.',
      'sc.back': 'SECOND CHANCE!', 'sc.noAd': 'NO AD AVAILABLE', 'sc.noAdSub': 'Not your fault: play the challenge anyway.',
      'bp.lines': 'LINES', 'bp.help': 'Drag the pieces onto the grid. Full rows and columns disappear.',
      'bp.goal': 'CLEAR {n} LINES', 'bp.line': 'LINE!', 'bp.linesN': '{n} LINES!', 'bp.combo': 'COMBO x{n}',
      'bp.win': 'YOU WIN! BACK IN THE SKY', 'bp.lose': 'CHALLENGE FAILED',
      'hk.locks': 'LOCKS', 'hk.help': 'Tap the screen (or Space) when the cursor is in the glowing zone. A miss costs a life.',
      'hk.goal': 'CRACK {n} LOCKS', 'hk.hit': 'ACCESS!', 'hk.perfect': 'PERFECT!', 'hk.miss': 'ERROR',
      'st.title': 'STATISTICS', 'st.chances': 'SECOND CHANCES', 'st.rate': 'CHALLENGES WON', 'st.ads': 'ADS WATCHED',
      'b.rotated': 'SCREEN ROTATED', 'b.mode': 'MODE {m}', 'b.lifeBack': 'LIFE RECOVERED!', 'b.still': 'STILL THERE?',
      'b.level': 'LEVEL {n}', 'b.record': 'NEW RECORD!',
      'p.life': '+1 LIFE', 'p.smash': 'SMASH', 'p.shieldBroken': 'SHIELD BROKEN', 'p.bonus': 'BONUS',
      'p.defused': 'DEFUSED', 'p.malus': 'PENALTY!', 'p.ceiling': 'ELECTRIC CEILING', 'p.boing': 'BOING!',
      'c.blue': '+{c} CATJER · +{p} BONUS', 'c.red': '-{p} POINTS',
      'w.car': 'CAR! CHANGE ALTITUDE', 'w.ground': 'GROUND', 'w.cable': '20 kV',
      'tut.label': 'TUTORIAL {i}/{n}', 'tut.done': 'TUTORIAL COMPLETE', 'tut.tip': 'TIP',
      'tut.1.desktop': 'Hold <b>click</b> or <b>space</b> to RISE', 'tut.1.touch': 'Hold your <b>finger</b> on the screen to RISE',
      'tut.2': 'Let go to come DOWN gently',
      'tut.3': 'Grab the CatJer coins!',
      'tut.4': 'Aim for the green circle to get through the pylon',
      'tut.skip': 'Tutorial skipped: obstacles incoming!', 'tut.ready': 'Well done! You are ready. Good luck!',
      'h.start.desktop': 'Hold to rise, release to go down', 'h.start.touch': 'Hold to rise, let go to go down',
      'h.gate': 'Electric pylon: fly through the gap between the arcs',
      'h.drone': 'Drone: go around it, above or below',
      'h.holo': 'Hologram: it blocks the way, fly around it',
      'h.wire': '20 kV cable: fly under it',
      'h.car': 'Hover-car: watch the red alert on the right and change altitude',
      'h.drones': 'Double drone: squeeze between the two',
      'h.combo': 'Combo: a drone guards the pylon exit',
      'h.shield': 'Shield: it takes one hit for you',
      'h.magnet': 'Magnet: nearby CatJer coins fly to you',
      'h.turbo': 'Turbo: invincible, you smash drones, holograms and cars',
      'score': 'Score ×{x}', 'key': '{m} (key {k})',
      'd.beginner.label': 'BEGINNER', 'd.intermediate.label': 'INTERMEDIATE', 'd.intermediate.short': 'INTERM.', 'd.pro.label': 'PRO',
      'd.beginner.desc': 'Slow pace, rare obstacles, path and gaps shown, guided tutorial.',
      'd.intermediate.desc': 'The balanced experience: normal speed, moderate obstacles, key alerts.',
      'd.pro.desc': 'Speed +60 %, obstacle bursts, hunter drones, electric ceiling. No help.',
      'd.beginner.f': ['Slower speed: +50 % reaction time', 'Widely spaced obstacles, bigger gaps', 'No cars or double drones, calm drones', 'Predicted path + suggested gap in green', 'Bouncy ground, free shield at the start', 'Frequent, longer power-ups, permanent mini-magnet', 'Guided tutorial + explanation of each obstacle', 'Blue coins a bit more frequent, red coins rare', 'Score ×0.3'],
      'd.intermediate.f': ['Normal speed, gradual acceleration', 'All obstacles, in moderate numbers', 'Drones gently follow you', 'Limited help: car alert, ground alert, power-up gauges', 'Normal power-up frequency', 'Short tips the first time only', 'Blue coins rare, red coins occasional', 'Score ×1.5'],
      'd.pro.f': ['Speed +60 % from the start, snappier physics', 'Many more obstacles, all from the start', 'Moving pylons, obstacle combos', 'Hunter drones: they rush at you', 'Fast hover-cars, very short audio alert only', 'Electric ceiling, no visual help', 'Rare, shorter power-ups, no tutorial', 'Blue coins very rare, red coins frequent', 'Score ×5'],
    },
    fr: {
      'hud.score': 'SCORE', 'hud.best': 'RECORD', 'hud.speed': 'VITESSE', 'hud.level': 'NIVEAU',
      'hud.life': 'VIE ×{n}',
      'pw.shield': 'BOUCLIER', 'pw.magnet': 'AIMANT', 'pw.turbo': 'TURBO',
      'pname.shield': 'BOUCLIER !', 'pname.magnet': 'AIMANT !', 'pname.turbo': 'TURBO !',
      'btn.pause': 'Pause', 'btn.settings': 'Paramètres', 'btn.sound': 'Son',
      'btn.play': 'JOUER', 'btn.leaderboard': 'CLASSEMENT', 'btn.resume': 'REPRENDRE', 'btn.close': 'FERMER', 'btn.replay': 'REJOUER',
      'menu.best': 'RECORD',
      'help.desktop': 'Maintiens <kbd>CLIC</kbd> ou <kbd>ESPACE</kbd> pour monter.<br>Relâche pour redescendre.',
      'help.touch': 'Maintiens le doigt sur l\'écran pour monter.<br>Relâche pour redescendre.',
      'legend.shield': 'Bouclier', 'legend.magnet': 'Aimant', 'legend.turbo': 'Turbo',
      'legend.blue': 'Bonus +5', 'legend.red': 'Malus −15 %',
      'menu.small': 'Évite drones, câbles haute tension, hologrammes et hover-cars. Ramasse les pièces CatJer, fuis les pièces rouges ! Perdu ? Gagne un mini-jeu (Block Puzzle ou Neon Hack) pour obtenir une seconde chance.',
      'pause.title': 'PAUSE', 'pause.key': 'Touche P pour reprendre',
      'settings.title': 'PARAMÈTRES', 'settings.diff': 'DIFFICULTÉ',
      'settings.note': 'Le changement s\'applique immédiatement, sans redémarrer.<br>Une partie est comptée dans le mode le plus facile utilisé.',
      'go.record': 'NOUVEAU RECORD !', 'go.distance': 'DISTANCE', 'go.key': 'ou appuie sur Espace',
      'go.mode': 'MODE {m} · SCORE ×{x}', 'go.credited': 'Partie comptée en {m} (mode le plus facile utilisé)',
      'go.sent': 'Score envoyé au classement',
      'lb.kicker': 'CLASSEMENT', 'lb.unavailable': 'Classement indisponible pour le moment.', 'lb.empty': 'Aucun score pour l\'instant : sois le premier !', 'lb.pilot': 'Pilote',
      'wallet': 'RÉSERVE CATJER', 'ad.start': 'PUB · BONUS DE DÉPART', 'ad.startSub': 'Regarde une pub : pars avec bouclier + aimant',
      'ad.startGo': 'BOUCLIER + AIMANT !', 'ad.double': 'PUB · DOUBLE TES CATJER', 'ad.doubleSub': 'Regarde une pub : +{n} CatJer dans ta réserve',
      'ad.doubled': 'CATJER DOUBLÉS !', 'ad.doubledSub': '+{n} CatJer ajoutés à ta réserve', 'ad.none': 'PAS DE RÉCOMPENSE : PUB NON TERMINÉE',
      'sc.kicker': 'BALLON TOUCHÉ', 'sc.title': 'SECONDE CHANCE', 'sc.keep': 'RÉCUPÈRE TOUT, LÀ OÙ TU ES TOMBÉ :',
      'sc.powers': 'BONUS',
      'sc.step1': 'Regarde une pub', 'sc.step2': 'Gagne le Block Puzzle : efface {n} lignes', 'sc.step2h': 'Gagne Neon Hack : crochète {n} verrous', 'sc.step3': 'Reprends ta partie',
      'sc.ad': 'REGARDER UNE PUB', 'sc.adSub': 'Récompense : un défi mini-jeu (une fois par partie)',
      'sc.adUsed': 'Déjà utilisée pendant cette partie', 'sc.adNone': 'Pub indisponible ici', 'sc.adLoading': 'Chargement de la pub…',
      'sc.no': 'NON MERCI', 'sc.play': 'JOUER LE DÉFI', 'sc.playSub': 'Gagne le mini-jeu pour reprendre (une fois par partie)',
      'sc.noReward': 'DÉFI NON DÉBLOQUÉ', 'sc.noRewardSub': 'La pub n\'a pas été vue jusqu\'au bout. Réessaie ou termine la partie.',
      'sc.back': 'SECONDE CHANCE !', 'sc.noAd': 'AUCUNE PUB DISPONIBLE', 'sc.noAdSub': 'Ce n\'est pas ta faute : joue le défi quand même.',
      'bp.lines': 'LIGNES', 'bp.help': 'Glisse les pièces dans la grille. Les lignes et colonnes pleines disparaissent.',
      'bp.goal': 'EFFACE {n} LIGNES', 'bp.line': 'LIGNE !', 'bp.linesN': '{n} LIGNES !', 'bp.combo': 'COMBO x{n}',
      'bp.win': 'GAGNÉ ! RETOUR DANS LE CIEL', 'bp.lose': 'DÉFI PERDU',
      'hk.locks': 'VERROUS', 'hk.help': 'Touche l\'écran (ou Espace) quand le curseur est dans la zone lumineuse. Une erreur coûte une vie.',
      'hk.goal': 'CROCHÈTE {n} VERROUS', 'hk.hit': 'ACCÈS !', 'hk.perfect': 'PARFAIT !', 'hk.miss': 'ERREUR',
      'st.title': 'STATISTIQUES', 'st.chances': 'SECONDES CHANCES', 'st.rate': 'DÉFIS GAGNÉS', 'st.ads': 'PUBS REGARDÉES',
      'b.rotated': 'ÉCRAN TOURNÉ', 'b.mode': 'MODE {m}', 'b.lifeBack': 'VIE RÉCUPÉRÉE !', 'b.still': 'TOUJOURS LÀ ?',
      'b.level': 'NIVEAU {n}', 'b.record': 'NOUVEAU RECORD !',
      'p.life': '+1 VIE', 'p.smash': 'SMASH', 'p.shieldBroken': 'BOUCLIER BRISÉ', 'p.bonus': 'BONUS',
      'p.defused': 'DÉSAMORCÉE', 'p.malus': 'MALUS !', 'p.ceiling': 'PLAFOND ÉLECTRIFIÉ', 'p.boing': 'BOING !',
      'c.blue': '+{c} CATJER · +{p} BONUS', 'c.red': '-{p} POINTS',
      'w.car': 'VOITURE ! CHANGE DE HAUTEUR', 'w.ground': 'SOL', 'w.cable': '20 kV',
      'tut.label': 'TUTORIEL {i}/{n}', 'tut.done': 'TUTORIEL TERMINÉ', 'tut.tip': 'ASTUCE',
      'tut.1.desktop': 'Maintiens <b>clic</b> ou <b>espace</b> pour MONTER', 'tut.1.touch': 'Maintiens le <b>doigt</b> sur l\'écran pour MONTER',
      'tut.2': 'Relâche pour DESCENDRE doucement',
      'tut.3': 'Ramasse les pièces CatJer !',
      'tut.4': 'Vise le cercle vert pour traverser le pylône',
      'tut.skip': 'Tutoriel passé : les obstacles arrivent !', 'tut.ready': 'Bravo ! Tu es prêt. Bonne chance !',
      'h.start.desktop': 'Maintiens pour monter, relâche pour descendre', 'h.start.touch': 'Maintiens pour monter, relâche pour descendre',
      'h.gate': 'Pylône électrique : passe par l\'ouverture entre les arcs',
      'h.drone': 'Drone : contourne-le par le haut ou par le bas',
      'h.holo': 'Hologramme : il bloque le passage, fais le tour',
      'h.wire': 'Câble 20 kV : passe en dessous',
      'h.car': 'Hover-car : repère l\'alerte rouge à droite et change de hauteur',
      'h.drones': 'Double drone : faufile-toi entre les deux',
      'h.combo': 'Combo : un drone garde la sortie du pylône',
      'h.shield': 'Bouclier : il encaisse un choc à ta place',
      'h.magnet': 'Aimant : les pièces CatJer proches viennent à toi',
      'h.turbo': 'Turbo : invincible, tu pulvérises drones, hologrammes et voitures',
      'score': 'Score ×{x}', 'key': '{m} (touche {k})',
      'd.beginner.label': 'DÉBUTANT', 'd.intermediate.label': 'INTERMÉDIAIRE', 'd.intermediate.short': 'INTERMÉD.', 'd.pro.label': 'PRO',
      'd.beginner.desc': 'Rythme lent, obstacles rares, trajectoire et passages affichés, tutoriel guidé.',
      'd.intermediate.desc': 'L\'expérience équilibrée : vitesse normale, obstacles modérés, alertes essentielles.',
      'd.pro.desc': 'Vitesse +60 %, obstacles en rafale, drones chasseurs, plafond électrifié. Aucune aide.',
      'd.beginner.f': ['Vitesse ralentie : +50 % de temps de réaction', 'Obstacles très espacés, ouvertures plus larges', 'Ni voitures ni doubles drones, drones calmes', 'Trajectoire prévue + passage conseillé en vert', 'Sol rebondissant, bouclier offert au départ', 'Bonus fréquents et plus longs, mini-aimant permanent', 'Tutoriel guidé + explication de chaque obstacle', 'Pièces bleues un peu plus fréquentes, pièces rouges rares', 'Score ×0,3'],
      'd.intermediate.f': ['Vitesse normale, accélération progressive', 'Tous les obstacles, en quantité modérée', 'Drones qui suivent doucement le joueur', 'Aides limitées : alerte voiture, alerte sol, jauges de bonus', 'Bonus à fréquence normale', 'Astuces courtes uniquement la première fois', 'Pièces bleues rares, pièces rouges occasionnelles', 'Score ×1,5'],
      'd.pro.f': ['Vitesse +60 % dès le départ, physique plus nerveuse', 'Obstacles beaucoup plus nombreux, tous dès le début', 'Pylônes mobiles, combos d\'obstacles', 'Drones chasseurs : ils foncent sur toi', 'Hover-cars rapides, alerte sonore très courte seulement', 'Plafond électrifié, aucune aide visuelle', 'Bonus rares et plus courts, aucun tutoriel', 'Pièces bleues très rares, pièces rouges fréquentes', 'Score ×5'],
    },
  };
  let lang = 'en';
  function setLang(code) {
    const c = String(code || '').toLowerCase().slice(0, 2);
    lang = STR[c] ? c : 'en';
    document.documentElement.lang = lang;
    return lang;
  }
  function raw(k) { return (k in STR[lang]) ? STR[lang][k] : STR.en[k]; }
  function t(k, vars) {
    let s = raw(k);
    if (s === undefined) return k;
    if (typeof s !== 'string') return s;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, v) => (v in vars ? vars[v] : m));
    return s;
  }
  function apply(root) {
    const r = root || document;
    r.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    r.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
    r.querySelectorAll('[data-i18n-label]').forEach(el => { const v = t(el.dataset.i18nLabel); el.setAttribute('aria-label', v); el.title = v; });
  }
  return { setLang, t, apply, get lang() { return lang; } };
})();
window.t = window.I18N.t;
