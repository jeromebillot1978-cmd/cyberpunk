/* =========================================================
   COFFRES MYSTÈRE PROGRESSIFS
   ---------------------------------------------------------
   • Un coffre se gagne avec le temps de jeu ACTIF (pas en pause,
     pas pendant les menus, pas en restant inactif) :
       coffre 1 : ~2 min, 2 : +5 min, 3 : +10 min, 4 : +15 min,
       5 : +20 min, puis +25, +30… (plafond 50 min).
     Le temps compte plus vite dans les modes difficiles
     (Intermédiaire ×1,15, Pro ×1,3) et avec le bonus « Horloge ».
   • Un coffre s'ouvre DÈS qu'il est gagné : la partie se met en
     pause, bannière + feu d'artifice, puis la fenêtre du coffre :
     3 « ? », le joueur en choisit un, puis découvre ce qu'il y avait
     dans les deux autres. « Reprendre la partie » relance le jeu
     (avec 2 s d'invincibilité). Un coffre non ouvert (fermeture du
     jeu…) est proposé à la fin de la partie ou au menu.
   • Rareté des coffres : 1er = commun ; 2-4 = rare ; 5-9 = épique ;
     10 et + = légendaire (chance de mythique qui augmente).
     Coffres bonus légendaires / mythiques à gagner dans les coffres.
   • Récompenses : CatJer, consommables (utilisés automatiquement
     au départ de la partie suivante), montgolfières, mondes,
     effets de traînée, bonus permanents, multiplicateurs.
   • Sauvegarde : clé « sp_chest » (sauvegarde Playgama).

   API (window.Chests) — appelée par le code du jeu :
     tick(dt, active)        temps de jeu (pendant une partie)
     skin(t)                 couleurs de la montgolfière équipée
     world()                 palette du monde équipé
     fx(dt, P)               particules de la traînée équipée
     powerBonus(kind)        secondes de bouclier/aimant en plus
     startRun()              consommables + bouclier de départ
     onGameOver(coins)       CatJer bonus + ouverture auto du coffre
     render()                barres de progression (HUD, menu, fin)
     open() / openCollection()
   ========================================================= */
'use strict';
window.Chests = (() => {
  const $ = id => document.getElementById(id);
  const L = () => (window.I18N && I18N.lang === 'fr') ? 'fr' : 'en';
  const nm = o => o[L()] || o.en;

  /* ---------- Raretés ---------- */
  const RAR = {
    common:    { c: '#c3cbe0', fr: 'COMMUN', en: 'COMMON' },
    rare:      { c: '#3fa9ff', fr: 'RARE', en: 'RARE' },
    epic:      { c: '#b44dff', fr: 'ÉPIQUE', en: 'EPIC' },
    legendary: { c: '#ffb300', fr: 'LÉGENDAIRE', en: 'LEGENDARY' },
    mythic:    { c: '#ff2fd0', fr: 'MYTHIQUE', en: 'MYTHIC' },
  };
  const ORDER = ['common', 'rare', 'epic', 'legendary', 'mythic'];

  /* ---------- Montgolfières ---------- */
  const SUN_K = { halo: '#ff8a00', ray: ['#fff36b', '#ff9a00'], env: ['#fffbd0', '#ffd84a', '#ff9a1f', '#ff6a00'], seam: 'rgba(200,80,0,.35)', band: ['rgba(0,240,255,.35)', '#7ff8ff'], led: '#ff2fd0', skirt: '#8a3200' };
  const B = {
    sun:       { r: 'common', n: { fr: 'Soleil', en: 'Sun' }, k: SUN_K },
    mint:      { r: 'common', n: { fr: 'Menthe', en: 'Mint' }, k: { halo: '#39ff88', ray: ['#e6fff0', '#39d98a'], env: ['#f0fff6', '#a8ffcf', '#39d98a', '#0f9e5a'], seam: 'rgba(0,100,50,.35)', band: ['rgba(255,47,208,.35)', '#ff8de8'], led: '#ff2fd0', skirt: '#0b5e36' } },
    lagoon:    { r: 'common', n: { fr: 'Lagon', en: 'Lagoon' }, k: { halo: '#00b4ff', ray: ['#e0fbff', '#3fc8ff'], env: ['#eafcff', '#8fe6ff', '#2fa8ff', '#0a5fd6'], seam: 'rgba(0,50,120,.35)', band: ['rgba(255,214,0,.35)', '#ffe66b'], led: '#ffd400', skirt: '#0a3a7a' } },
    ruby:      { r: 'common', n: { fr: 'Rubis', en: 'Ruby' }, k: { halo: '#ff2a4a', ray: ['#ffe0e6', '#ff4d6d'], env: ['#ffe6ea', '#ff8fa3', '#ff2a4a', '#a3001b'], seam: 'rgba(100,0,20,.35)', band: ['rgba(0,240,255,.35)', '#7ff8ff'], led: '#ffd400', skirt: '#5e0010' } },
    grape:     { r: 'common', n: { fr: 'Raisin', en: 'Grape' }, k: { halo: '#8a3cff', ray: ['#f0e6ff', '#a66bff'], env: ['#f3ebff', '#c9a3ff', '#8a3cff', '#4b14a8'], seam: 'rgba(40,0,90,.35)', band: ['rgba(57,255,136,.35)', '#9dffc4'], led: '#39ff88', skirt: '#2a0a5e' } },
    neonpink:  { r: 'rare', n: { fr: 'Néon rose', en: 'Neon Pink' }, k: { halo: '#ff2fd0', ray: ['#ffe0fa', '#ff2fd0'], env: ['#ffe9fb', '#ff8de8', '#ff2fd0', '#9c0080'], seam: 'rgba(90,0,70,.35)', band: ['rgba(0,240,255,.5)', '#a0fbff'], led: '#00f0ff', skirt: '#5a004a' } },
    arctic:    { r: 'rare', n: { fr: 'Arctique', en: 'Arctic' }, k: { halo: '#bfe6ff', ray: ['#ffffff', '#bfe6ff'], env: ['#ffffff', '#e6f6ff', '#9fd4ff', '#5a9be6'], seam: 'rgba(60,100,160,.3)', band: ['rgba(138,60,255,.35)', '#c4a3ff'], led: '#8a3cff', skirt: '#2c4a7a' } },
    toxic:     { r: 'rare', n: { fr: 'Toxique', en: 'Toxic' }, k: { halo: '#b8ff00', ray: ['#f6ffd0', '#b8ff00'], env: ['#f8ffe0', '#d9ff66', '#8fdb00', '#3d6b00'], seam: 'rgba(30,60,0,.35)', band: ['rgba(255,47,208,.35)', '#ff8de8'], led: '#ff2fd0', skirt: '#243d00' } },
    bubblegum: { r: 'rare', n: { fr: 'Barbe à papa', en: 'Cotton Candy' }, k: { halo: '#ff9ad5', ray: ['#ffffff', '#ffb3e0'], env: ['#fff0fa', '#ffc4e8', '#c9a3ff', '#7ab8ff'], seam: 'rgba(120,60,140,.3)', band: ['rgba(255,255,255,.45)', '#ffffff'], led: '#00f0ff', skirt: '#7a3a6a' } },
    galaxy:    { r: 'epic', n: { fr: 'Galaxie', en: 'Galaxy' }, k: { halo: '#7b2ff7', ray: ['#e0d0ff', '#7b2ff7'], env: ['#c9b8ff', '#5a2fd6', '#1d0b5e', '#05010f'], seam: 'rgba(255,255,255,.12)', band: ['rgba(0,240,255,.45)', '#7ff8ff'], led: '#ffffff', skirt: '#14063a', stars: true } },
    magma:     { r: 'epic', n: { fr: 'Magma', en: 'Magma' }, k: { halo: '#ff4d00', ray: ['#ffe14d', '#ff3d00'], env: ['#ffdd66', '#ff7a00', '#c21800', '#3a0500'], seam: 'rgba(255,200,0,.35)', band: ['rgba(255,214,0,.45)', '#ffe14d'], led: '#ffd400', skirt: '#2a0300' } },
    chrome:    { r: 'epic', n: { fr: 'Chrome', en: 'Chrome' }, k: { halo: '#d0e0ff', ray: ['#ffffff', '#a0b0c8'], env: ['#ffffff', '#d6dde8', '#8a96aa', '#3a4252'], seam: 'rgba(255,255,255,.3)', band: ['rgba(0,240,255,.45)', '#7ff8ff'], led: '#00f0ff', skirt: '#2a2f3a' } },
    rainbow:   { r: 'legendary', anim: 'rainbow', n: { fr: 'Arc-en-ciel animé', en: 'Animated Rainbow' }, k: SUN_K },
    phoenix:   { r: 'legendary', anim: 'phoenix', n: { fr: 'Phénix animé', en: 'Animated Phoenix' }, k: { halo: '#ff5a00', ray: ['#fff3a0', '#ff3d00'], env: ['#fff3a0', '#ffb000', '#ff3d00', '#7a0000'], seam: 'rgba(255,220,120,.35)', band: ['rgba(255,214,0,.5)', '#fff3a0'], led: '#ffffff', skirt: '#4a0000' } },
    glitch:    { r: 'mythic', anim: 'glitch', excl: true, n: { fr: 'Holo Glitch', en: 'Holo Glitch' }, k: { halo: '#00f0ff', ray: ['#ffffff', '#00f0ff'], env: ['#e0ffff', '#00f0ff', '#ff2fd0', '#2a0050'], seam: 'rgba(255,255,255,.25)', band: ['rgba(255,47,208,.5)', '#ff8de8'], led: '#39ff88', skirt: '#1a0033' } },
    blacksun:  { r: 'mythic', anim: 'pulse', excl: true, n: { fr: 'Soleil noir', en: 'Black Sun' }, k: { halo: '#ffd700', ray: ['#fff3b0', '#ffd700'], env: ['#5a4a2a', '#2a2010', '#0d0a05', '#000000'], seam: 'rgba(255,215,0,.35)', band: ['rgba(255,215,0,.5)', '#ffe680'], led: '#ffd700', skirt: '#000000', stars: true } },
  };

  /* ---------- Mondes (palettes du décor) ---------- */
  const W = {
    neo:   { r: 'common', n: { fr: 'Néo-Tokyo', en: 'Neo-Tokyo' }, p: { sky: ['#04010d', '#150632', '#3d0e58', '#7d1763'], sun: ['#ffe14d', '#ff7a1a', '#ff2fd0'], halo: '255,60,160', far: ['#2b1655', '#150a2e'], ant: '#3a2470', win: ['rgba(0,240,255,.35)', 'rgba(255,60,200,.35)', 'rgba(255,200,80,.3)'], haze: '160,30,150', mid: ['#1d0d3a', '#0b0518'], neon: ['#00f0ff', '#ff2fd0', '#ffb300', '#8a3cff', '#39ff88'], near: ['#00f0ff', '#ff2fd0', '#ff9d00', '#8a3cff'], nearFill: '#07030f', stars: 1 } },
    dawn:  { r: 'rare', n: { fr: 'Aube menthe', en: 'Mint Dawn' }, p: { sky: ['#021014', '#06343a', '#12645e', '#5fc9a0'], sun: ['#fffbe0', '#9dffb0', '#2fe0c0'], halo: '80,255,200', far: ['#123a40', '#081c22'], ant: '#1d4a50', win: ['rgba(57,255,136,.35)', 'rgba(0,240,255,.35)', 'rgba(255,255,255,.3)'], haze: '40,180,150', mid: ['#0b2a2e', '#041214'], neon: ['#39ff88', '#00f0ff', '#b8ff4d', '#7ffff0', '#ffffff'], near: ['#39ff88', '#00f0ff', '#b8ff4d', '#7ffff0'], nearFill: '#020b0c', stars: 0.5 } },
    dusk:  { r: 'rare', n: { fr: 'Crépuscule ambre', en: 'Amber Dusk' }, p: { sky: ['#0d0402', '#3a1206', '#8a3410', '#ff9a3c'], sun: ['#fff3c0', '#ffb000', '#ff4d00'], halo: '255,140,40', far: ['#4a1e10', '#220c06'], ant: '#5a2a14', win: ['rgba(255,200,80,.4)', 'rgba(255,120,40,.35)', 'rgba(255,240,180,.3)'], haze: '255,110,40', mid: ['#2e1006', '#120502'], neon: ['#ffb300', '#ff5e1a', '#ffe14d', '#ff2a4a', '#fff3c0'], near: ['#ffb300', '#ff5e1a', '#ffe14d', '#ff2a4a'], nearFill: '#0b0402', stars: 0.4 } },
    abyss: { r: 'epic', n: { fr: 'Abysses', en: 'Abyss' }, p: { sky: ['#00020a', '#001233', '#003566', '#0077b6'], sun: ['#caf0f8', '#48cae4', '#0077b6'], halo: '72,202,228', far: ['#03224a', '#011126'], ant: '#0a3a6a', win: ['rgba(0,240,255,.4)', 'rgba(120,200,255,.3)', 'rgba(180,255,240,.3)'], haze: '0,120,200', mid: ['#021a3a', '#000814'], neon: ['#00f0ff', '#48cae4', '#90e0ef', '#7b2ff7', '#39ff88'], near: ['#00f0ff', '#48cae4', '#90e0ef', '#7b2ff7'], nearFill: '#00040c', stars: 0.7 } },
    mars:  { r: 'epic', n: { fr: 'Mars rouge', en: 'Red Mars' }, p: { sky: ['#0a0000', '#2a0303', '#6b0b0b', '#c2361c'], sun: ['#ffe0c0', '#ff6b3d', '#b3001b'], halo: '255,60,40', far: ['#3d0a0a', '#1a0303'], ant: '#4a1010', win: ['rgba(255,60,60,.4)', 'rgba(255,160,60,.35)', 'rgba(255,220,180,.3)'], haze: '200,40,20', mid: ['#2a0505', '#0d0101'], neon: ['#ff2a4a', '#ff6b3d', '#ffb300', '#ff8fa3', '#ffffff'], near: ['#ff2a4a', '#ff6b3d', '#ffb300', '#ff8fa3'], nearFill: '#080000', stars: 0.8 } },
    frost: { r: 'epic', n: { fr: 'Néon polaire', en: 'Polar Neon' }, p: { sky: ['#020617', '#0f2a5c', '#3b6fb6', '#bfe6ff'], sun: ['#ffffff', '#bfe6ff', '#7ab8ff'], halo: '190,230,255', far: ['#24406e', '#101e3a'], ant: '#2c4a7a', win: ['rgba(255,255,255,.4)', 'rgba(0,240,255,.35)', 'rgba(196,181,253,.3)'], haze: '160,210,255', mid: ['#16294d', '#070f22'], neon: ['#bfe6ff', '#ffffff', '#7ab8ff', '#c4b5fd', '#00f0ff'], near: ['#bfe6ff', '#ffffff', '#7ab8ff', '#c4b5fd'], nearFill: '#030814', stars: 1 } },
    void:  { r: 'mythic', excl: true, n: { fr: 'Monde secret : le Vide doré', en: 'Secret world: the Golden Void' }, p: { sky: ['#000000', '#0a0800', '#1c1500', '#3d2e00'], sun: ['#fff7d6', '#ffd700', '#b8860b'], halo: '255,215,0', far: ['#1a1405', '#070500'], ant: '#2a2008', win: ['rgba(255,215,0,.4)', 'rgba(255,243,176,.35)', 'rgba(255,255,255,.25)'], haze: '255,200,0', mid: ['#120d02', '#030200'], neon: ['#ffd700', '#fff3b0', '#e6b800', '#ffffff', '#ffcc33'], near: ['#ffd700', '#fff3b0', '#e6b800', '#ffcc33'], nearFill: '#000000', stars: 1.4 } },
  };

  /* ---------- Effets de traînée ---------- */
  const T = {
    none:     { r: 'common', n: { fr: 'Aucun effet', en: 'No effect' }, cols: [], rate: 0 },
    sparks:   { r: 'common', n: { fr: 'Étincelles', en: 'Sparks' }, cols: ['#7ff8ff', '#ffffff'], rate: 28, size: [2, 4] },
    smoke:    { r: 'common', n: { fr: 'Fumée pastel', en: 'Pastel Smoke' }, cols: ['#ff8de8', '#c4a3ff', '#ffffff'], rate: 18, size: [6, 11] },
    lightning:{ r: 'epic', n: { fr: 'Éclairs', en: 'Lightning' }, cols: ['#ffffff', '#7ff8ff', '#c4a3ff'], rate: 42, size: [2, 3.5], spark: true },
    stars:    { r: 'epic', n: { fr: 'Pluie d\'étoiles', en: 'Star Shower' }, cols: ['#ffe14d', '#ffffff', '#fff3b0'], rate: 26, size: [3, 6] },
    rainbow:  { r: 'legendary', n: { fr: 'Traînée arc-en-ciel', en: 'Rainbow Trail' }, cols: 'rainbow', rate: 50, size: [4, 7] },
    gold:     { r: 'mythic', excl: true, n: { fr: 'Aura dorée', en: 'Golden Aura' }, cols: ['#ffd700', '#fff3b0', '#ffffff'], rate: 60, size: [2, 6], aura: true },
    pixels:   { r: 'mythic', excl: true, n: { fr: 'Pixels holographiques', en: 'Holo Pixels' }, cols: ['#00f0ff', '#ff2fd0', '#39ff88', '#ffffff'], rate: 44, size: [3, 5], spark: true },
  };
  const CAT = { b: B, w: W, t: T };

  /* ---------- Bonus permanents et consommables ---------- */
  const PERKS = {
    coin5:   { r: 'rare', stat: 'coin', v: 0.05, n: { fr: 'Bourse +5 %', en: 'Purse +5%' }, d: { fr: 'Toutes tes parties rapportent 5 % de CatJer en plus, pour toujours.', en: 'Every run earns 5% more CatJer, forever.' } },
    shield1: { r: 'rare', stat: 'shield', v: 1, n: { fr: 'Bouclier +1 s', en: 'Shield +1 s' }, d: { fr: 'Le bouclier dure 1 seconde de plus, pour toujours.', en: 'The shield lasts 1 second longer, forever.' } },
    magnet1: { r: 'rare', stat: 'magnet', v: 1, n: { fr: 'Aimant +1 s', en: 'Magnet +1 s' }, d: { fr: 'L\'aimant dure 1 seconde de plus, pour toujours.', en: 'The magnet lasts 1 second longer, forever.' } },
    clock10: { r: 'rare', stat: 'chest', v: 0.10, n: { fr: 'Horloge chanceuse', en: 'Lucky Clock' }, d: { fr: 'Les coffres arrivent 10 % plus vite, pour toujours.', en: 'Chests arrive 10% faster, forever.' } },
    coin15:  { r: 'epic', stat: 'coin', v: 0.15, n: { fr: 'Trésor +15 %', en: 'Treasure +15%' }, d: { fr: 'Toutes tes parties rapportent 15 % de CatJer en plus, pour toujours.', en: 'Every run earns 15% more CatJer, forever.' } },
    shield3: { r: 'epic', stat: 'shield', v: 3, n: { fr: 'Super bouclier +3 s', en: 'Super Shield +3 s' }, d: { fr: 'Le bouclier dure 3 secondes de plus, pour toujours.', en: 'The shield lasts 3 seconds longer, forever.' } },
    magnet3: { r: 'epic', stat: 'magnet', v: 3, n: { fr: 'Super aimant +3 s', en: 'Super Magnet +3 s' }, d: { fr: 'L\'aimant dure 3 secondes de plus, pour toujours.', en: 'The magnet lasts 3 seconds longer, forever.' } },
    startSh: { r: 'epic', stat: 'startShield', v: 1, once: true, n: { fr: 'Bouclier de départ', en: 'Starting Shield' }, d: { fr: 'Chaque partie commence avec un bouclier de 4 secondes, pour toujours.', en: 'Every run starts with a 4-second shield, forever.' } },
    multC:   { r: 'epic', stat: 'coin', v: 0.25, mult: true, n: { fr: 'Multiplicateur CatJer ×1,25', en: 'CatJer Multiplier ×1.25' }, d: { fr: '+25 % de CatJer sur toutes tes parties, pour toujours.', en: '+25% CatJer on every run, forever.' } },
    multK:   { r: 'epic', stat: 'chest', v: 0.25, mult: true, n: { fr: 'Multiplicateur de coffres ×1,25', en: 'Chest Multiplier ×1.25' }, d: { fr: 'Les coffres arrivent 25 % plus vite, pour toujours.', en: 'Chests arrive 25% faster, forever.' } },
  };
  const CAPS = { coin: 1, chest: 1, shield: 6, magnet: 6, startShield: 1 };
  const CONS = {
    shield: { ic: 'i-shield', col: '#00e5ff', n: { fr: 'Bouclier', en: 'Shield' } },
    magnet: { ic: 'i-magnet', col: '#ff2fd0', n: { fr: 'Aimant', en: 'Magnet' } },
    turbo:  { ic: 'i-bolt', col: '#ff9d00', n: { fr: 'Turbo', en: 'Turbo' } },
    boost:  { ic: 'i-catjer', col: '#ffc21a', n: { fr: 'Bonus CatJer +25 %', en: 'CatJer Boost +25%' } },
  };

  /* ---------- Textes ---------- */
  const TX = {
    fr: {
      chest: 'COFFRE MYSTÈRE', bonusChest: 'COFFRE BONUS', next: 'Prochain Coffre Mystère : {p} %', nextShort: 'COFFRE {p} %',
      left: 'Plus que {t} avant le prochain Coffre Mystère', nextTier: 'Prochain coffre : {r}', earned: 'COFFRE MYSTÈRE OBTENU !', earnedSub: 'Ouvre-le à la fin de la partie',
      open: 'OUVRIR LE COFFRE', openN: 'OUVRIR ({n})', tapChest: 'Touche le coffre pour l\'ouvrir', pick: 'Choisis un point d\'interrogation…', missed: 'Tu aurais pu gagner…',
      equip: 'ÉQUIPER', equipped: 'ÉQUIPÉ', next2: 'COFFRE SUIVANT ({n})', cont: 'CONTINUER', collection: 'COLLECTION',
      tabB: 'Montgolfières', tabW: 'Mondes', tabT: 'Effets', tabP: 'Bonus', locked: 'À trouver dans un coffre', exclusive: 'Exclusif aux coffres',
      coins: '{n} CatJer', coinsD: 'Ajoutés à ta réserve tout de suite.', consD: 'Utilisé automatiquement au début de ta prochaine partie.', consN: '{n} × {x}',
      skinD: 'Nouvelle montgolfière pour ton pilote.', worldD: 'Nouveau décor complet pour tes parties.', trailD: 'Effet visuel qui suit ta montgolfière.',
      chestD: 'Un coffre de plus à ouvrir tout de suite !', legChest: 'Coffre légendaire', mytChest: 'Coffre mythique',
      perksTitle: 'Bonus permanents', consTitle: 'Consommables (utilisés au départ)', none: 'Aucun pour l\'instant', opened: 'Coffres ouverts : {n}',
      pCoin: 'CatJer en plus : +{v} %', pChest: 'Coffres plus rapides : +{v} %', pShield: 'Bouclier : +{v} s', pMagnet: 'Aimant : +{v} s', pStart: 'Bouclier de départ : oui',
      extraBtn: 'PUB : PRENDS AUSSI UNE 2E CARTE', extraSub: 'Regarde une pub jusqu\'au bout, puis choisis une des deux autres cartes.', extraPick: 'Choisis ta 2e carte !', extraFail: 'Aucune pub disponible pour le moment.', extraSkip: 'Pub non vue jusqu\'au bout : pas de 2e carte.', adLoading: 'Chargement de la pub…',
      used: 'Consommables utilisés : {list}', bonusCoins: '+{n} CatJer de bonus (coffres)', min: '{n} min', sec: '{n} s', owned: 'Déjà débloqué',
    },
    en: {
      chest: 'MYSTERY CHEST', bonusChest: 'BONUS CHEST', next: 'Next Mystery Chest: {p}%', nextShort: 'CHEST {p}%',
      left: 'Only {t} until the next Mystery Chest', nextTier: 'Next chest: {r}', earned: 'MYSTERY CHEST EARNED!', earnedSub: 'Open it at the end of the run',
      open: 'OPEN THE CHEST', openN: 'OPEN ({n})', tapChest: 'Tap the chest to open it', pick: 'Pick a question mark…', missed: 'You could have won…',
      equip: 'EQUIP', equipped: 'EQUIPPED', next2: 'NEXT CHEST ({n})', cont: 'CONTINUE', collection: 'COLLECTION',
      tabB: 'Balloons', tabW: 'Worlds', tabT: 'Effects', tabP: 'Bonuses', locked: 'Find it in a chest', exclusive: 'Chest exclusive',
      coins: '{n} CatJer', coinsD: 'Added to your purse right away.', consD: 'Used automatically at the start of your next run.', consN: '{n} × {x}',
      skinD: 'A new balloon for your pilot.', worldD: 'A whole new scenery for your runs.', trailD: 'A visual effect that follows your balloon.',
      chestD: 'One more chest to open right now!', legChest: 'Legendary chest', mytChest: 'Mythic chest',
      perksTitle: 'Permanent bonuses', consTitle: 'Consumables (used at start)', none: 'None yet', opened: 'Chests opened: {n}',
      pCoin: 'Extra CatJer: +{v}%', pChest: 'Faster chests: +{v}%', pShield: 'Shield: +{v} s', pMagnet: 'Magnet: +{v} s', pStart: 'Starting shield: yes',
      extraBtn: 'AD: TAKE A 2ND CARD TOO', extraSub: 'Watch an ad to the end, then pick one of the two other cards.', extraPick: 'Pick your 2nd card!', extraFail: 'No ad available right now.', extraSkip: 'Ad not watched to the end: no 2nd card.', adLoading: 'Loading the ad…',
      used: 'Consumables used: {list}', bonusCoins: '+{n} bonus CatJer (chests)', min: '{n} min', sec: '{n} s', owned: 'Already unlocked',
    },
  };
  const tx = (k, v) => { let s = (TX[L()] || TX.en)[k] || k; if (v) s = s.replace(/\{(\w+)\}/g, (m, x) => (x in v ? v[x] : m)); return s; };

  /* ---------- Sauvegarde ---------- */
  const DEF = () => ({ v: 1, prog: 0, n: 0, opened: 0, pending: [], own: { b: ['sun'], w: ['neo'], t: ['none'] }, eq: { b: 'sun', w: 'neo', t: 'none' }, perks: { coin: 0, chest: 0, shield: 0, magnet: 0, startShield: 0 }, cons: { shield: 0, magnet: 0, turbo: 0, boost: 0 } });
  let S = DEF();
  function load() {
    try {
      const d = JSON.parse(PG.store.get('sp_chest', '') || 'null');
      if (d && typeof d === 'object') {
        const def = DEF();
        S = Object.assign(def, d);
        for (const k of ['own', 'eq', 'perks', 'cons']) S[k] = Object.assign(def[k], d[k] || {});
        for (const k of ['b', 'w', 't']) { S.own[k] = (S.own[k] || []).filter(id => CAT[k][id]); if (!S.own[k].includes(def.own[k][0])) S.own[k].unshift(def.own[k][0]); if (!CAT[k][S.eq[k]] || !S.own[k].includes(S.eq[k])) S.eq[k] = def.eq[k]; }
        if (!Array.isArray(S.pending)) S.pending = [];
      }
    } catch (e) { S = DEF(); }
  }
  let saveT = 0;
  const save = () => { saveT = 0; try { PG.store.set('sp_chest', JSON.stringify(S)); } catch (e) {} };

  /* ---------- Rythme des coffres ---------- */
  const GAPS = [120, 300, 600, 900, 1200];
  const gap = n => n < GAPS.length ? GAPS[n] : Math.min(3000, 1200 + 300 * (n - GAPS.length + 1));
  const tierFor = n => n === 0 ? 'common' : n < 4 ? 'rare' : n < 9 ? 'epic' : 'legendary';
  function rate() {
    let m = 1;
    try { const id = (typeof creditedId === 'function') ? creditedId() : 'intermediate'; m = { beginner: 1, intermediate: 1.15, pro: 1.3 }[id] || 1; } catch (e) {}
    return m * (1 + Math.min(CAPS.chest, S.perks.chest));
  }
  let hudT = 0;
  function tick(dt, active) {
    if (!active || !(dt > 0)) return;
    S.prog += dt * rate();
    while (S.prog >= gap(S.n)) { S.prog -= gap(S.n); S.pending.push({ t: tierFor(S.n), num: S.n + 1 }); S.n++; earned(); }
    saveT += dt; if (saveT > 5) save();
    hudT -= dt; if (hudT <= 0) { hudT = 0.5; render(); }
  }
  function earned() {
    save(); render();
    try {
      showBanner('🎁 ' + tx('earned'), 'chest');
      Sound.record && Sound.record();
      if (typeof firework === 'function' && typeof P === 'object') { firework(P.x + 60, P.y - 40); firework(P.x + 140, P.y + 10); }
      // Ouverture immédiate : la partie se met en pause (sans écran de pause), puis le coffre s'ouvre
      if (state === 'play' && !modalOpen() && !document.querySelector('.modal.open')) {
        holding = false; pause(true); pausedByChest = true;
        setTimeout(() => { if (pausedByChest && state === 'paused') open(true); }, 650);
      }
    } catch (e) {}
  }
  function fmtLeft(sec) { return sec >= 60 ? tx('min', { n: Math.ceil(sec / 60) }) : tx('sec', { n: Math.max(1, Math.ceil(sec)) }); }

  /* ---------- Tirage des récompenses ---------- */
  const rnd = (a, b) => Math.round(a + Math.random() * (b - a));
  const pickW = list => { let s = 0; for (const [, w] of list) s += w; let r = Math.random() * s; for (const [f, w] of list) { if ((r -= w) <= 0) return f; } return list[list.length - 1][0]; };
  function item(kind, r) {
    const ids = Object.keys(CAT[kind]).filter(id => CAT[kind][id].r === r && !S.own[kind].includes(id) && !(kind === 't' && id === 'none'));
    if (!ids.length) return null;
    const id = ids[Math.floor(Math.random() * ids.length)];
    return { kind, id, r, key: kind + ':' + id };
  }
  const coins = (a, b, r) => ({ kind: 'coins', n: Math.round(rnd(a, b) / 5) * 5, r, key: 'coins' });
  const cons = (type, qty, r) => ({ kind: 'cons', type, qty, r, key: 'cons:' + type });
  function perk(r, multOnly) {
    const ids = Object.keys(PERKS).filter(id => { const p = PERKS[id]; if (p.r !== r || !!p.mult !== !!multOnly) return false; if (p.once && S.perks[p.stat] >= 1) return false; return S.perks[p.stat] + p.v <= CAPS[p.stat] + 1e-9; });
    if (!ids.length) return null;
    const id = ids[Math.floor(Math.random() * ids.length)];
    return { kind: 'perk', id, r, key: 'perk:' + id };
  }
  const chest = t => ({ kind: 'chest', t, r: t, key: 'chest:' + t });
  function pool(tier, num) {
    const myW = Math.min(3, 0.4 + 0.15 * Math.max(0, num - 10));
    return {
      common: [[() => coins(40, 80, 'common'), 3], [() => cons(Math.random() < 0.5 ? 'shield' : 'magnet', 1, 'common'), 2], [() => item('b', 'common'), 2], [() => item('t', 'common'), 2], [() => cons('boost', 1, 'common'), 1]],
      rare: [[() => item('b', 'rare'), 3], [() => item('w', 'rare'), 2], [() => perk('rare'), 3], [() => coins(250, 450, 'rare'), 2], [() => Math.random() < 0.5 ? cons('turbo', 2, 'rare') : cons(Math.random() < 0.5 ? 'shield' : 'magnet', 3, 'rare'), 2], [() => item('b', 'common'), 1], [() => item('t', 'common'), 1]],
      epic: [[() => item('w', 'epic'), 3], [() => item('b', 'epic'), 3], [() => item('t', 'epic'), 3], [() => perk('epic'), 2], [() => perk('epic', true), 2], [() => chest('legendary'), 1], [() => coins(600, 1000, 'epic'), 1], [() => item('w', 'rare'), 1], [() => item('b', 'rare'), 1]],
      legendary: [[() => item('b', 'legendary'), 3], [() => item('t', 'legendary'), 2], [() => item('w', 'mythic'), myW], [() => item('b', 'mythic'), myW], [() => item('t', 'mythic'), myW], [() => chest('mythic'), 0.8], [() => coins(1500, 2500, 'legendary'), 2], [() => item('w', 'epic'), 1], [() => item('b', 'epic'), 1], [() => item('t', 'epic'), 1], [() => perk('epic'), 1], [() => perk('epic', true), 1]],
      mythic: [[() => item('w', 'mythic'), 3], [() => item('b', 'mythic'), 3], [() => item('t', 'mythic'), 3], [() => item('b', 'legendary'), 2], [() => item('t', 'legendary'), 2], [() => coins(4000, 6000, 'mythic'), 1]],
    }[tier];
  }
  const COINS_OF = { common: [60, 100], rare: [300, 500], epic: [700, 1100], legendary: [1800, 2800], mythic: [4000, 6000] };
  function draw3(tier, num) {
    const P0 = pool(tier, num), out = [], keys = new Set();
    for (let i = 0; i < 80 && out.length < 3; i++) { const r = pickW(P0)(); if (r && !keys.has(r.key)) { keys.add(r.key); out.push(r); } }
    while (out.length < 3) { const c = COINS_OF[tier]; const r = coins(c[0], c[1], tier); r.key = 'coins' + out.length; out.push(r); }
    if (tier === 'mythic' && !out.some(o => o.r === 'mythic')) { const m = item('w', 'mythic') || item('b', 'mythic') || item('t', 'mythic'); if (m) out[0] = m; }
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }

  /* ---------- Application d'une récompense ---------- */
  function apply(o) {
    switch (o.kind) {
      case 'coins':
        try { wallet += o.n; PG.store.set('sp_wallet', String(wallet)); renderWallet(true); } catch (e) {}
        break;
      case 'cons': S.cons[o.type] = (S.cons[o.type] || 0) + o.qty; break;
      case 'perk': { const p = PERKS[o.id]; S.perks[p.stat] = Math.min(CAPS[p.stat], (S.perks[p.stat] || 0) + p.v); break; }
      case 'chest': S.pending.unshift({ t: o.t, num: 0, bonus: true }); break;
      default: if (!S.own[o.kind].includes(o.id)) S.own[o.kind].push(o.id);
    }
    save();
  }
  function equip(kind, id) {
    if (!S.own[kind].includes(id)) return;
    S.eq[kind] = id; save();
    if (kind === 'w') { try { buildBackground(); } catch (e) {} }
  }

  /* ---------- Visuels des récompenses (HTML) ---------- */
  function swatch(o) {
    if (o.kind === 'b') {
      const b = B[o.id], k = b.k;
      return `<div class="cx-bal ${b.anim ? 'anim-' + b.anim : ''}" style="--e0:${k.env[0]};--e1:${k.env[1]};--e2:${k.env[2]};--e3:${k.env[3]};--h:${k.halo};--bd:${k.band[1]}"><i></i></div>`;
    }
    if (o.kind === 'w') { const p = W[o.id].p; return `<div class="cx-world" style="--s0:${p.sky[0]};--s1:${p.sky[1]};--s2:${p.sky[2]};--s3:${p.sky[3]};--u0:${p.sun[0]};--u1:${p.sun[1]};--u2:${p.sun[2]};--n0:${p.neon[0]};--n1:${p.neon[1]}"><i></i><b></b></div>`; }
    if (o.kind === 't') { const t = T[o.id], cols = t.cols === 'rainbow' ? ['#ff2a4a', '#ffb300', '#ffe14d', '#39ff88', '#00f0ff', '#8a3cff'] : (t.cols.length ? t.cols : ['#3a3150']); return `<div class="cx-trail">${cols.concat(cols).slice(0, 7).map((c, i) => `<i style="--c:${c};--i:${i}"></i>`).join('')}</div>`; }
    if (o.kind === 'coins') return `<div class="cx-ico" style="--c:#ffc21a"><svg class="ic"><use href="#i-catjer"/></svg></div>`;
    if (o.kind === 'cons') { const c = CONS[o.type]; return `<div class="cx-ico" style="--c:${c.col}"><svg class="ic"><use href="#${c.ic}"/></svg><em>×${o.qty}</em></div>`; }
    if (o.kind === 'perk') { const p = PERKS[o.id], ic = { coin: 'i-catjer', chest: 'i-gift', shield: 'i-shield', magnet: 'i-magnet', startShield: 'i-shield' }[p.stat]; return `<div class="cx-ico perk" style="--c:${RAR[o.r].c}"><svg class="ic"><use href="#${ic}"/></svg><em>∞</em></div>`; }
    if (o.kind === 'chest') return `<div class="cx-ico" style="--c:${RAR[o.t].c}"><svg class="ic"><use href="#i-gift"/></svg></div>`;
    return '';
  }
  function title(o) {
    if (o.kind === 'coins') return tx('coins', { n: o.n.toLocaleString(L()) });
    if (o.kind === 'cons') return tx('consN', { n: o.qty, x: nm(CONS[o.type].n) });
    if (o.kind === 'perk') return nm(PERKS[o.id].n);
    if (o.kind === 'chest') return tx(o.t === 'mythic' ? 'mytChest' : 'legChest');
    return nm(CAT[o.kind][o.id].n);
  }
  function desc(o) {
    if (o.kind === 'coins') return tx('coinsD');
    if (o.kind === 'cons') return tx('consD');
    if (o.kind === 'perk') return nm(PERKS[o.id].d);
    if (o.kind === 'chest') return tx('chestD');
    const ex = CAT[o.kind][o.id].excl ? ' ' + tx('exclusive') + '.' : '';
    return tx({ b: 'skinD', w: 'worldD', t: 'trailD' }[o.kind]) + ex;
  }
  const rarPill = r => `<span class="cx-rar" style="--c:${RAR[r].c}">${RAR[r][L()]}</span>`;

  /* ---------- Fenêtre d'ouverture ---------- */
  let cur = null, phase = 'idle', chosen = -1, pausedByChest = false;
  const modalOpen = () => $('chestModal') && $('chestModal').classList.contains('open');
  function canOpen() { try { return (state === 'menu' || state === 'over') && !Ads.showing && !Bonus.busy && !document.querySelector('.modal.open'); } catch (e) { return false; } }
  function open(inGame) {
    if (!S.pending.length || modalOpen()) { if (inGame) resumeRun(); return; }
    cur = S.pending[0]; phase = 'closed'; chosen = -1;
    cur.offers = cur.offers || draw3(cur.t, Math.max(cur.num, S.n));   // tirage gardé si le joueur ferme le jeu en plein milieu
    save();
    const m = $('chestModal'), col = RAR[cur.t].c;
    m.style.setProperty('--tc', col);
    $('cxKicker').textContent = cur.bonus ? tx('bonusChest') : tx('chest') + ' #' + cur.num;
    $('cxTitle').innerHTML = rarPill(cur.t);
    $('cxHint').textContent = tx('tapChest');
    $('cxBox').className = 'cx-box tier-' + cur.t; $('cxBox').classList.remove('hidden');
    $('cxCards').innerHTML = ''; $('cxCards').classList.add('hidden'); $('cxBtns').innerHTML = '';
    m.classList.remove('hidden', 'closing'); void m.offsetWidth; m.classList.add('open'); document.body.classList.add('modal-open');
    try { Sound.init(); Sound.power && Sound.power(); } catch (e) {}
  }
  function openBox() {
    if (phase !== 'closed') return;
    phase = 'opening';
    const box = $('cxBox'); box.classList.add('opening');
    try { Sound.sfx('blue', 0.8); } catch (e) {}
    setTimeout(() => {
      box.classList.add('hidden'); phase = 'pick';
      $('cxHint').textContent = tx('pick');
      const wrap = $('cxCards'); wrap.classList.remove('hidden');
      wrap.innerHTML = cur.offers.map((o, i) => `<button type="button" class="cx-card" data-i="${i}" style="--d:${i * 0.12}s;--c:${RAR[o.r].c}"><div class="cx-in"><div class="cx-back"><span>?</span></div><div class="cx-front">${swatch(o)}${rarPill(o.r)}<b>${title(o)}</b><small>${desc(o)}</small></div></div></button>`).join('');
      wrap.querySelectorAll('.cx-card').forEach(b => b.addEventListener('click', () => pickCard(+b.dataset.i)));
      try { Sound.pop(); } catch (e) {}
    }, 900);
  }
  function pickCard(i) {
    if (phase !== 'pick') return;
    phase = 'reveal'; chosen = i;
    const o = cur.offers[i]; apply(o);
    S.pending.shift(); S.opened++; save(); render();
    const cards = [...$('cxCards').children];
    cards[i].classList.add('flip', 'chosen');
    try { Sound.sfx(ORDER.indexOf(o.r) >= 2 ? 'record' : 'coin', 0.9); } catch (e) {}
    confetti(cards[i], RAR[o.r].c, ORDER.indexOf(o.r));
    setTimeout(() => {
      cards.forEach((c, k) => { if (k !== i) c.classList.add('flip', 'other'); });
      $('cxHint').textContent = tx('missed');
      endButtons(o, true);
    }, 900);
  }
  // Boutons de fin : équiper, 2e carte contre une pub (une fois par coffre, facultatif), continuer
  function endButtons(o, offerExtra) {
    {
      const btns = [];
      if (['b', 'w', 't'].includes(o.kind)) btns.push(`<button type="button" class="btn2 cx-eq" id="cxEquip"><svg class="ic"><use href="#i-check"/></svg> ${tx('equip')}</button>`);
      if (offerExtra && PG.rewardedSupported()) btns.push(`<button type="button" class="btn2 cx-extra" id="cxExtra"><svg class="ic"><use href="#i-video"/></svg> <span>${tx('extraBtn')}<small>${tx('extraSub')}</small></span></button>`);
      const endTxt = pausedByChest ? I18N.t('cx.resume') : tx('cont'), endIc = pausedByChest ? 'i-play' : 'i-check';
      btns.push(S.pending.length ? `<button type="button" class="btn" id="cxNext"><svg class="ic"><use href="#i-gift"/></svg> ${tx('next2', { n: S.pending.length })}</button>` : `<button type="button" class="btn" id="cxClose"><svg class="ic"><use href="#${endIc}"/></svg> ${endTxt}</button>`);
      $('cxBtns').innerHTML = btns.join('');
      const eq = $('cxEquip'); if (eq) eq.addEventListener('click', () => { equip(o.kind, o.id); eq.disabled = true; eq.innerHTML = `<svg class="ic"><use href="#i-check"/></svg> ${tx('equipped')}`; try { Sound.pop(); } catch (e) {} });
      const nx = $('cxNext'); if (nx) nx.addEventListener('click', () => { close(true); setTimeout(() => open(pausedByChest), 280); });
      const cl = $('cxClose'); if (cl) cl.addEventListener('click', () => close());
      const ex = $('cxExtra'); if (ex) ex.addEventListener('click', () => extraCard(ex));
      phase = 'done';
    }
  }
  function extraCard(btn) {
    if (phase !== 'done') return;
    phase = 'ad'; btn.disabled = true; btn.querySelector('small').textContent = tx('adLoading');
    try { Sound.stopMusic(); Sound.setAdAudio(false); } catch (e) {}
    PG.rewardedResult('chest_extra').then(r => {
      try { Sound.setAdAudio(true); } catch (e) {}
      if (r !== 'rewarded') { phase = 'done'; btn.querySelector('small').textContent = tx(r === 'failed' ? 'extraFail' : 'extraSkip'); btn.disabled = r === 'failed'; return; }
      try { Stats.add('ads'); } catch (e) {}
      phase = 'pick2'; $('cxHint').textContent = tx('extraPick'); $('cxBtns').innerHTML = '';
      [...$('cxCards').children].forEach((c, k) => {
        if (k === chosen) return;
        c.classList.remove('other'); c.classList.add('pickable');
        c.addEventListener('click', () => {
          if (phase !== 'pick2') return;
          phase = 'reveal'; const o2 = cur.offers[k]; apply(o2); save(); render();
          c.classList.remove('pickable'); c.classList.add('chosen');
          [...$('cxCards').children].forEach((d, j) => { if (j !== chosen && j !== k) { d.classList.remove('pickable'); d.classList.add('other'); } });
          try { Sound.sfx('record', 0.9); } catch (e) {}
          confetti(c, RAR[o2.r].c, ORDER.indexOf(o2.r));
          setTimeout(() => endButtons(o2, false), 500);
        }, { once: true });
      });
    });
  }
  function confetti(el, col, lvl) {
    const r = el.getBoundingClientRect(), n = 18 + lvl * 14, box = $('chestModal');
    for (let k = 0; k < n; k++) {
      const s = document.createElement('i'); s.className = 'cx-conf';
      const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * (120 + lvl * 40);
      s.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;--c:${k % 3 ? col : '#fff'}`;
      box.appendChild(s); setTimeout(() => s.remove(), 1000);
    }
  }
  function close(keepPaused) {
    const m = $('chestModal'); if (!m.classList.contains('open')) return;
    m.classList.remove('open'); m.classList.add('closing'); phase = 'idle';
    setTimeout(() => {
      m.classList.add('hidden'); m.classList.remove('closing'); if (!document.querySelector('.modal.open')) document.body.classList.remove('modal-open'); render();
      if (!keepPaused) resumeRun();
    }, 240);
  }
  // Reprise de la partie mise en pause par un coffre (2 s d'invincibilité pour se replacer)
  function resumeRun() {
    if (!pausedByChest) return;
    pausedByChest = false;
    try { if (state === 'paused') { resume(); holding = false; P.invuln = Math.max(P.invuln, 2); } } catch (e) {}
  }

  /* ---------- Collection ---------- */
  let tab = 'b', colPaused = false;
  function openCollection() {
    try { if (state === 'dying' || state === 'quiz') return; if (state === 'play') { holding = false; pause(true); colPaused = true; } } catch (e) {}   // en pleine partie : pause
    const m = $('colModal'); renderCollection();
    m.classList.remove('hidden', 'closing'); void m.offsetWidth; m.classList.add('open'); document.body.classList.add('modal-open');
  }
  function closeCollection() {
    const m = $('colModal'); if (!m.classList.contains('open')) return;
    m.classList.remove('open'); m.classList.add('closing');
    setTimeout(() => {
      m.classList.add('hidden'); m.classList.remove('closing'); if (!document.querySelector('.modal.open')) document.body.classList.remove('modal-open');
      if (colPaused) { colPaused = false; try { if (state === 'paused') { resume(); P.invuln = Math.max(P.invuln, 1.5); } } catch (e) {} }   // reprise de la partie
    }, 240);
  }
  function renderCollection() {
    $('colTitle').textContent = tx('collection');
    $('colTabs').innerHTML = ['b', 'w', 't', 'p'].map(k => `<button type="button" class="lb-tab ${k === tab ? 'on' : ''}" data-k="${k}">${tx({ b: 'tabB', w: 'tabW', t: 'tabT', p: 'tabP' }[k])}</button>`).join('');
    $('colTabs').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { tab = b.dataset.k; renderCollection(); }));
    const box = $('colList');
    if (tab === 'p') {
      const p = S.perks, lines = [];
      if (p.coin) lines.push(tx('pCoin', { v: Math.round(p.coin * 100) }));
      if (p.chest) lines.push(tx('pChest', { v: Math.round(p.chest * 100) }));
      if (p.shield) lines.push(tx('pShield', { v: p.shield }));
      if (p.magnet) lines.push(tx('pMagnet', { v: p.magnet }));
      if (p.startShield) lines.push(tx('pStart'));
      const cs = Object.keys(CONS).filter(k => S.cons[k] > 0).map(k => `<li><svg class="ic" style="color:${CONS[k].col}"><use href="#${CONS[k].ic}"/></svg> ${nm(CONS[k].n)} <b>×${S.cons[k]}</b></li>`);
      box.className = 'col-perks';
      box.innerHTML = `<h4>${tx('perksTitle')}</h4><ul>${lines.length ? lines.map(l => `<li>${l}</li>`).join('') : `<li class="dim">${tx('none')}</li>`}</ul><h4>${tx('consTitle')}</h4><ul>${cs.length ? cs.join('') : `<li class="dim">${tx('none')}</li>`}</ul><p class="dim">${tx('opened', { n: S.opened })}</p>`;
      return;
    }
    const cat = CAT[tab], ids = Object.keys(cat).sort((a, b) => ORDER.indexOf(cat[a].r) - ORDER.indexOf(cat[b].r));
    box.className = 'col-grid';
    box.innerHTML = ids.map(id => {
      const it = cat[id], own = S.own[tab].includes(id), on = S.eq[tab] === id;
      if (!own) return `<div class="col-item locked" style="--c:${RAR[it.r].c}"><div class="col-sw"><span>?</span></div>${rarPill(it.r)}<small>${it.excl ? tx('exclusive') : tx('locked')}</small></div>`;
      return `<div class="col-item ${on ? 'on' : ''}" style="--c:${RAR[it.r].c}">${swatch({ kind: tab, id })}${rarPill(it.r)}<b>${nm(it.n)}</b><button type="button" class="col-eq" data-id="${id}" ${on ? 'disabled' : ''}>${on ? tx('equipped') : tx('equip')}</button></div>`;
    }).join('');
    box.querySelectorAll('.col-eq').forEach(b => b.addEventListener('click', () => { equip(tab, b.dataset.id); try { Sound.pop(); } catch (e) {} renderCollection(); }));
  }

  /* ---------- Barres de progression ---------- */
  function render() {
    const g = gap(S.n), pct = Math.min(99, Math.floor(S.prog / g * 100)), left = (g - S.prog) / rate();
    const nextR = tierFor(S.n), n = S.pending.length;
    const h = $('chestHud');
    if (h && h.querySelector('span') && h.querySelector('i')) { h.querySelector('span').textContent = tx('nextShort', { p: pct }); h.querySelector('i').style.width = pct + '%'; h.style.setProperty('--tc', RAR[nextR].c); }
    for (const id of ['chestMenu', 'chestOver']) {
      const el = $(id); if (!el) continue;
      const q = sel => el.querySelector(sel) || { style: {}, classList: { toggle() {} }, querySelector: () => ({}) };   // élément absent : rien ne casse
      el.style.setProperty('--tc', RAR[nextR].c);
      q('.cp-txt').textContent = tx('left', { t: fmtLeft(left) });
      q('.cp-pct').textContent = tx('next', { p: pct });
      q('.cp-bar i').style.width = pct + '%';
      q('.cp-tier').innerHTML = tx('nextTier', { r: rarPill(nextR) });
      const ob = q('.cp-open'); ob.classList.toggle('hidden', !n); ob.querySelector('span').textContent = n > 1 ? tx('openN', { n }) : tx('open');
    }
  }

  /* ---------- Hooks de partie ---------- */
  let runBoost = false;
  function startRun() {
    const used = []; runBoost = false;
    const r = { shield: 0, magnet: 0, turbo: 0 };
    for (const k of ['shield', 'magnet', 'turbo']) if (S.cons[k] > 0) { S.cons[k]--; r[k] = 1; used.push(nm(CONS[k].n)); }
    if (S.cons.boost > 0) { S.cons.boost--; runBoost = true; used.push(nm(CONS.boost.n)); }
    if (used.length) save();
    r.startShield = S.perks.startShield ? 4 : 0;
    r.msg = used.length ? tx('used', { list: used.join(', ') }) : '';
    return r;
  }
  function onGameOver(c) {
    const pct = Math.min(CAPS.coin, S.perks.coin) + (runBoost ? 0.25 : 0);
    runBoost = false;
    const extra = Math.round(c * pct);
    const el = $('goChestBonus');
    if (el) { el.textContent = extra > 0 ? tx('bonusCoins', { n: extra }) : ''; el.classList.toggle('hidden', !(extra > 0)); }
    save(); render();
    if (S.pending.length) setTimeout(() => { if (canOpen()) open(); }, 1300);
    return extra;
  }
  const powerBonus = kind => (kind === 'shield' || kind === 'magnet') ? Math.min(CAPS[kind], S.perks[kind] || 0) : 0;

  /* ---------- Rendu en jeu : montgolfière et traînée ---------- */
  const hsl = (h, s, l) => `hsl(${((h % 360) + 360) % 360},${s}%,${l}%)`;
  function skin(t) {
    const b = B[S.eq.b] || B.sun, k = b.k;
    if (!b.anim || b.anim === 'pulse') return b.anim === 'pulse' ? Object.assign({}, k, { pulse: 0.6 + 0.4 * Math.sin(t * 3) }) : k;
    if (b.anim === 'rainbow') {
      const h = Math.round(t * 70 / 15) * 15;   // teintes arrondies : le cache des halos reste petit
      return { halo: hsl(h, 100, 60), ray: [hsl(h + 40, 100, 85), hsl(h + 40, 100, 55)], env: [hsl(h, 100, 92), hsl(h, 100, 72), hsl(h + 30, 100, 55), hsl(h + 60, 100, 42)], seam: 'rgba(255,255,255,.25)', band: ['rgba(255,255,255,.4)', hsl(h + 180, 100, 75)], led: hsl(h + 180, 100, 60), skirt: hsl(h + 60, 80, 25) };
    }
    if (b.anim === 'phoenix') {
      const f = 0.5 + 0.5 * Math.sin(t * 9) * Math.sin(t * 5.3);
      return Object.assign({}, k, { env: [k.env[0], f > 0.5 ? '#ffd000' : k.env[1], k.env[2], k.env[3]], halo: f > 0.5 ? '#ff7a00' : '#ff3d00' });
    }
    if (b.anim === 'glitch') {
      const g = Math.floor(t * 7) % 3;
      return g === 0 ? k : g === 1 ? Object.assign({}, k, { env: ['#ffe0fa', '#ff2fd0', '#00f0ff', '#2a0050'], halo: '#ff2fd0' }) : Object.assign({}, k, { env: ['#e8fff0', '#39ff88', '#00f0ff', '#00203a'], halo: '#39ff88', glitch: true });
    }
    return k;
  }
  const world = () => (W[S.eq.w] || W.neo).p;
  let acc = 0, tAll = 0;
  function fx(dt, P) {
    tAll += dt;
    const tr = T[S.eq.t], b = B[S.eq.b];
    if (b && b.anim === 'phoenix' && Math.random() < dt * 30) emit({ x: P.x + rand(-20, 20), y: P.y + rand(-10, 30), vx: rand(-160, -60), vy: rand(-60, 20), life: rand(.4, .8), size: rand(3, 6), color: pick(['#ff7a00', '#ffd000', '#ff3d00']), drag: 1.5 });
    if (b && b.anim === 'glitch' && Math.random() < dt * 12) emit({ type: 'spark', x: P.x + rand(-26, 26), y: P.y + rand(-26, 26), vx: rand(-200, -80), vy: 0, life: .2, size: 3, color: pick(['#00f0ff', '#ff2fd0']), drag: 0 });
    if (!tr || !tr.rate) return;
    acc += dt * tr.rate;
    while (acc >= 1) {
      acc--;
      const col = tr.cols === 'rainbow' ? hsl(Math.round(tAll * 200 / 20) * 20, 100, 60) : pick(tr.cols);   // teintes arrondies (cache des halos)
      const sz = rand(tr.size[0], tr.size[1]);
      if (tr.aura) { const a = rand(0, 6.283), rr = rand(26, 40); emit({ x: P.x + Math.cos(a) * rr, y: P.y + 10 + Math.sin(a) * rr, vx: rand(-90, -30), vy: rand(-30, 10), life: rand(.4, .8), size: sz, color: col, drag: 2 }); }
      else if (tr.spark) emit({ type: 'spark', x: P.x - 20 + rand(-8, 8), y: P.y + 30 + rand(-14, 14), vx: rand(-320, -180), vy: rand(-90, 90), life: rand(.15, .3), size: sz * 0.7, color: col, drag: 1 });
      else emit({ x: P.x - 18 + rand(-6, 6), y: P.y + 40 * 0.72 + rand(-10, 10), vx: rand(-200, -110), vy: rand(-30, 30), life: rand(.35, .7), size: sz, color: col, drag: 1.6 });
    }
  }

  /* ---------- Interface (styles + fenêtres créées une seule fois) ---------- */
  function initUI() {
    const css = document.createElement('style');
    css.textContent = `
#chestHud{display:flex;align-items:center;gap:6px;margin-top:6px;font-family:var(--fh);font-size:10px;letter-spacing:1px;color:#fff;opacity:.9}
#chestHud .ic{width:14px;height:14px;color:var(--tc,#ffb300);filter:drop-shadow(0 0 4px var(--tc,#ffb300))}
#chestHud .bar{width:70px;height:5px;border-radius:3px;background:rgba(255,255,255,.15);overflow:hidden}
#chestHud .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffb300,var(--tc,#ff2fd0));transition:width .4s}
.chest-prog{margin:12px auto 4px;max-width:420px;padding:10px 12px;border-radius:12px;border:1px solid color-mix(in srgb,var(--tc,#ffb300) 60%,transparent);background:rgba(255,179,0,.06);text-align:center}
.chest-prog .cp-head{display:flex;align-items:center;justify-content:center;gap:8px;font-size:13px;color:#ffe9b0}
.chest-prog .cp-head .ic{width:20px;height:20px;color:var(--tc,#ffb300);filter:drop-shadow(0 0 6px var(--tc,#ffb300));animation:cpWob 2.4s ease-in-out infinite}
@keyframes cpWob{0%,80%,100%{transform:rotate(0)}85%{transform:rotate(-12deg)}90%{transform:rotate(10deg)}95%{transform:rotate(-6deg)}}
.chest-prog .cp-bar{height:8px;border-radius:5px;background:rgba(255,255,255,.12);overflow:hidden;margin:7px 0 5px}
.chest-prog .cp-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffb300,var(--tc,#ff2fd0));box-shadow:0 0 10px var(--tc,#ffb300);transition:width .6s}
.chest-prog .cp-meta{display:flex;justify-content:space-between;gap:8px;font-size:11px;color:#c9bde6}
.chest-prog .cp-btns{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:8px}
.chest-prog .cp-btns button{margin:0}
.cp-open{animation:cpPulse 1.1s ease-in-out infinite;border-color:#ffb300!important;box-shadow:0 0 16px rgba(255,179,0,.6)!important}
@keyframes cpPulse{50%{transform:scale(1.06)}}
.cx-rar{display:inline-block;padding:2px 8px;border-radius:10px;font-family:var(--fh);font-size:10px;font-weight:900;letter-spacing:1.5px;color:#0b0418;background:var(--c);box-shadow:0 0 10px var(--c)}
#chestModal .modal-win{max-width:620px;text-align:center;border-color:var(--tc)!important;box-shadow:0 0 40px color-mix(in srgb,var(--tc) 50%,transparent)}
#cxHint{margin:8px 0 4px;color:#e6dcff;font-size:15px;min-height:20px}
.cx-box{position:relative;width:150px;height:130px;margin:18px auto 10px;cursor:pointer;animation:cxShake 1.2s ease-in-out infinite;filter:drop-shadow(0 0 22px var(--tc))}
.cx-box.hidden{display:none}
.cx-box .lid,.cx-box .base{position:absolute;left:0;right:0;border-radius:10px;border:3px solid var(--tc);background:linear-gradient(180deg,#3a1a5e,#160a2e)}
.cx-box .lid{top:0;height:46px;transform-origin:10% 100%;transition:transform .5s cubic-bezier(.3,1.6,.5,1)}
.cx-box .base{top:42px;bottom:0}
.cx-box .lock{position:absolute;left:50%;top:32px;width:26px;height:30px;margin-left:-13px;border-radius:6px;background:var(--tc);box-shadow:0 0 14px var(--tc);z-index:2}
.cx-box .band{position:absolute;left:50%;top:0;bottom:0;width:18px;margin-left:-9px;background:color-mix(in srgb,var(--tc) 55%,transparent)}
.cx-box .q{position:absolute;left:0;right:0;top:62px;font-family:var(--fh);font-size:40px;font-weight:900;color:#fff;text-shadow:0 0 14px var(--tc)}
.cx-box.opening{animation:cxOpen .9s ease-in both}
.cx-box.opening .lid{transform:rotate(-38deg) translateY(-18px)}
.cx-box.opening::after{content:'';position:absolute;left:50%;top:40px;width:10px;height:10px;margin-left:-5px;border-radius:50%;box-shadow:0 0 80px 60px var(--tc),0 0 140px 100px #fff;animation:cxBeam .9s ease-out both}
@keyframes cxShake{0%,70%,100%{transform:rotate(0)}75%{transform:rotate(-5deg) scale(1.03)}80%{transform:rotate(5deg) scale(1.05)}85%{transform:rotate(-4deg)}90%{transform:rotate(3deg)}}
@keyframes cxOpen{0%{transform:scale(1)}40%{transform:scale(1.15) rotate(-3deg)}100%{transform:scale(.6);opacity:0}}
@keyframes cxBeam{from{opacity:0}40%{opacity:1}to{opacity:0}}
#cxCards{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:12px 0 6px;perspective:900px}
#cxCards.hidden{display:none}
.cx-card{position:relative;height:250px;padding:0;border:0;background:none;cursor:pointer;animation:cxDeal .5s cubic-bezier(.2,1.4,.4,1) both;animation-delay:var(--d)}
.cx-card:disabled{cursor:default}
@keyframes cxDeal{from{opacity:0;transform:translateY(40px) scale(.6)}}
.cx-in{position:absolute;inset:0;transition:transform .7s cubic-bezier(.3,1.3,.5,1);transform-style:preserve-3d}
.cx-card.flip .cx-in{transform:rotateY(180deg)}
.cx-back,.cx-front{position:absolute;inset:0;border-radius:14px;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;padding:10px 8px}
.cx-back{border:2px solid var(--tc);background:radial-gradient(circle at 50% 35%,#4a1c7a,#12062a);box-shadow:0 0 18px color-mix(in srgb,var(--tc) 60%,transparent)}
.cx-back span{font-family:var(--fh);font-size:64px;font-weight:900;color:#fff;text-shadow:0 0 18px var(--tc),0 0 4px #fff;animation:cxQ 1.6s ease-in-out infinite}
.cx-card:nth-child(2) .cx-back span{animation-delay:.25s}.cx-card:nth-child(3) .cx-back span{animation-delay:.5s}
@keyframes cxQ{50%{transform:scale(1.15) rotate(6deg)}}
.cx-card:not(:disabled):hover .cx-back{transform:translateY(-4px)}
.cx-front{transform:rotateY(180deg);border:2px solid var(--c);background:radial-gradient(circle at 50% 25%,color-mix(in srgb,var(--c) 30%,#12062a),#0b0418);box-shadow:0 0 22px color-mix(in srgb,var(--c) 70%,transparent)}
.cx-front b{font-family:var(--fh);font-size:13px;letter-spacing:.5px;color:#fff;line-height:1.2}
.cx-front small{font-size:11.5px;line-height:1.3;color:#d6cbef}
.cx-card.chosen{z-index:2}
.cx-card.chosen .cx-front{animation:cxGlow 1.2s ease-in-out infinite}
@keyframes cxGlow{50%{box-shadow:0 0 40px var(--c)}}
.cx-card.other{opacity:.55;filter:saturate(.6)}
.cx-card.pickable{cursor:pointer;animation:cxPick 1s ease-in-out infinite}
@keyframes cxPick{50%{transform:translateY(-6px)}}
.cx-extra{display:flex;align-items:center;gap:8px;border-color:#ff2fd0!important;box-shadow:0 0 12px rgba(255,47,208,.5)!important;text-align:left}
.cx-extra span{display:flex;flex-direction:column;gap:2px}
.cx-extra small{font-family:var(--fb,inherit);font-size:11px;letter-spacing:0;font-weight:400;opacity:.85}
.cx-conf{position:fixed;z-index:60;width:7px;height:7px;border-radius:2px;background:var(--c);box-shadow:0 0 6px var(--c);pointer-events:none;animation:cxConf 1s ease-out forwards}
@keyframes cxConf{to{transform:translate(var(--x),var(--y)) rotate(360deg);opacity:0}}
#cxBtns{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
#cxBtns .btn,#cxBtns .btn2{margin-top:6px}
.cx-bal{position:relative;width:62px;height:62px;border-radius:50%;background:radial-gradient(circle at 35% 30%,var(--e0),var(--e1) 40%,var(--e2) 78%,var(--e3));box-shadow:0 0 18px var(--h)}
.cx-bal i{position:absolute;left:4px;right:4px;top:58%;height:8px;border-radius:50%;border-bottom:3px solid var(--bd);opacity:.9}
.cx-bal::after{content:'';position:absolute;left:50%;bottom:-12px;width:18px;height:10px;margin-left:-9px;border-radius:2px;background:#2a1a40;border-top:2px solid var(--bd)}
.cx-bal.anim-rainbow{animation:cxHue 3s linear infinite}
.cx-bal.anim-phoenix{animation:cxFire .4s ease-in-out infinite alternate}
.cx-bal.anim-glitch{animation:cxGlitch .6s steps(3) infinite}
.cx-bal.anim-pulse{animation:cxPulse 1.6s ease-in-out infinite}
@keyframes cxHue{to{filter:hue-rotate(360deg)}}
@keyframes cxFire{to{box-shadow:0 0 30px #ffd000;filter:brightness(1.2)}}
@keyframes cxGlitch{33%{transform:translate(2px,-1px);filter:hue-rotate(90deg)}66%{transform:translate(-2px,1px);filter:hue-rotate(200deg)}}
@keyframes cxPulse{50%{box-shadow:0 0 34px var(--h)}}
.cx-world{position:relative;width:84px;height:58px;border-radius:8px;overflow:hidden;background:linear-gradient(180deg,var(--s0),var(--s1) 40%,var(--s2) 75%,var(--s3));box-shadow:0 0 14px var(--u1)}
.cx-world i{position:absolute;right:12px;top:14px;width:24px;height:24px;border-radius:50%;background:linear-gradient(180deg,var(--u0),var(--u1),var(--u2));box-shadow:0 0 12px var(--u1)}
.cx-world b{position:absolute;left:0;right:0;bottom:0;height:20px;background:linear-gradient(90deg,#0006 0 12%,transparent 12% 16%,#0008 16% 30%,transparent 30% 34%,#0007 34% 52%,transparent 52% 56%,#0009 56% 78%,transparent 78% 82%,#0006 82%);border-top:1px solid var(--n0)}
.cx-trail{position:relative;width:84px;height:40px}
.cx-trail i{position:absolute;top:calc(50% + sin(var(--i) * 1rad) * 10px);left:calc(var(--i) * 11px + 4px);width:calc(12px - var(--i) * 1px);height:calc(12px - var(--i) * 1px);border-radius:50%;background:var(--c);box-shadow:0 0 8px var(--c);opacity:calc(1 - var(--i) * .1)}
.cx-ico{position:relative;width:62px;height:62px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:2px solid var(--c);background:color-mix(in srgb,var(--c) 15%,transparent);box-shadow:0 0 16px var(--c)}
.cx-ico .ic{width:34px;height:34px;color:var(--c)}
.cx-ico em{position:absolute;right:-6px;bottom:-4px;font-style:normal;font-family:var(--fh);font-weight:900;font-size:13px;color:#fff;background:#0b0418;border:1px solid var(--c);border-radius:8px;padding:0 5px}
#colModal .modal-win{max-width:640px}
.col-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin-top:12px;overflow:auto;padding:4px}
.col-item{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 8px;border-radius:12px;border:1px solid color-mix(in srgb,var(--c) 55%,transparent);background:rgba(20,6,40,.7);text-align:center}
.col-item b{font-size:12.5px;color:#fff}
.col-item small{font-size:11px;color:#a99ad0}
.col-item.on{box-shadow:0 0 16px var(--c);border-color:var(--c)}
.col-item.locked .col-sw{width:62px;height:62px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:2px dashed var(--c);font-family:var(--fh);font-size:28px;font-weight:900;color:var(--c);opacity:.7}
.col-eq{margin-top:2px;padding:6px 12px;border-radius:8px;border:1px solid var(--c);background:transparent;color:#fff;font-family:var(--fh);font-size:10.5px;letter-spacing:1px;cursor:pointer}
.col-eq:disabled{background:var(--c);color:#0b0418;cursor:default}
.col-perks{margin-top:12px;text-align:left;overflow:auto}
.col-perks h4{margin:10px 0 6px;font-family:var(--fh);font-size:12px;letter-spacing:1.5px;color:#ffb300}
.col-perks ul{margin:0;padding-left:0;list-style:none;display:grid;gap:6px}
.col-perks li{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:8px;background:rgba(255,255,255,.05);font-size:14px}
.col-perks .ic{width:18px;height:18px}
.col-perks .dim{color:#a99ad0;background:none}
#goChestBonus{margin-top:6px;font-size:13px;color:#ffd34d}
#goChestBonus.hidden{display:none}
#banner.chest,.banner.chest{color:#ffd34d}
@media (max-height:560px){.chest-prog{margin:6px auto 2px;padding:6px 10px}.chest-prog .cp-meta{display:none}.chest-prog .cp-bar{margin:5px 0 4px;height:6px}.chest-prog .cp-btns{margin-top:4px}.chest-prog .cp-btns button{padding:6px 12px;font-size:11px}.chest-prog .cp-head{font-size:12px}.cx-card{height:200px}.cx-box{width:120px;height:104px;margin:8px auto}}
@media (max-width:480px){#cxCards{gap:6px}.cx-card{height:230px}.cx-front b{font-size:11.5px}.cx-front small{font-size:10.5px}.cx-bal,.cx-ico{width:50px;height:50px}.cx-world{width:70px;height:48px}.cx-back span{font-size:48px}}
`;
    document.head.appendChild(css);
    const box = document.createElement('div');
    box.innerHTML = `
<div id="chestModal" class="modal hidden" role="dialog" aria-modal="true" aria-labelledby="cxKicker">
  <div class="modal-backdrop"></div>
  <div class="modal-win">
    <div class="modal-kicker" id="cxKicker"></div>
    <div id="cxTitle" style="margin-top:6px"></div>
    <div id="cxHint"></div>
    <div class="cx-box" id="cxBox"><div class="base"></div><div class="band"></div><div class="lid"></div><div class="lock"></div><div class="q">?</div></div>
    <div id="cxCards" class="hidden"></div>
    <div id="cxBtns"></div>
  </div>
</div>
<div id="colModal" class="modal hidden" role="dialog" aria-modal="true" aria-labelledby="colTitle">
  <div class="modal-backdrop" data-close></div>
  <div class="modal-win">
    <div class="modal-head"><div><div class="modal-kicker"><svg class="ic"><use href="#i-gift"/></svg> SUN PILOT</div><div class="modal-title" id="colTitle"></div></div>
    <button class="modal-x" data-close aria-label="Close"><svg class="ic"><use href="#i-close"/></svg></button></div>
    <div class="lb-tabs" id="colTabs" role="tablist"></div>
    <div id="colList"></div>
  </div>
</div>`;
    while (box.firstElementChild) document.body.appendChild(box.firstElementChild);
    $('cxBox').addEventListener('click', openBox);
    document.querySelectorAll('#colModal [data-close]').forEach(b => b.addEventListener('click', closeCollection));
    document.querySelectorAll('[data-chest-open]').forEach(b => b.addEventListener('click', () => { if (canOpen()) open(); }));
    document.querySelectorAll('[data-chest-col]').forEach(b => b.addEventListener('click', () => { if (!document.querySelector('.modal.open')) openCollection(); }));
    window.addEventListener('keydown', e => {
      if (modalOpen()) {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault(); e.stopPropagation();
          if (phase === 'closed') openBox();
          else if (phase === 'done') { const b = $('cxNext') || $('cxClose'); if (b) b.click(); }
        }
        const d = /^(Digit|Numpad)([123])$/.exec(e.code);
        if (d && phase === 'pick') { e.preventDefault(); e.stopPropagation(); pickCard(+d[2] - 1); }
      } else if ($('colModal').classList.contains('open') && (e.code === 'Escape' || e.code === 'Enter')) { e.preventDefault(); e.stopPropagation(); closeCollection(); }
    }, true);
  }

  function init() {
    load(); initUI(); render();
    try { if (S.eq.w !== 'neo' && typeof skyCanvas !== 'undefined' && skyCanvas) buildBackground(); } catch (e) {}   // monde équipé lors d'une session précédente
  }

  return {
    init, tick, render, open, openCollection, skin, world, fx, startRun, onGameOver, powerBonus,
    get pending() { return S.pending.length; },
    get pausing() { return pausedByChest || colPaused; },   // partie en pause à cause d'un coffre ouvert
    // Coffre acheté à la boutique : même rareté que le prochain coffre, ouvert tout de suite
    grant() { S.pending.push({ t: tierFor(S.n), num: 0, bonus: true }); save(); render(); if (canOpen()) open(); },
    // Réinitialisation complète (paramètres)
    reset() { S = DEF(); save(); render(); try { buildBackground(); } catch (e) {} },
    // Pour les tests automatiques et le réglage de l'équilibrage
    _state: () => JSON.parse(JSON.stringify(S)), _gap: gap, _tier: tierFor, _draw3: draw3, _rate: rate,
    _reload() { load(); render(); try { buildBackground(); } catch (e) {} },   // relit la sauvegarde (tests)
  };
})();
