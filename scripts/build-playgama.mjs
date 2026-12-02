/**
 * ============================================================================
 *  Sun Pilot — build de la version Playgama (npm run build:playgama)
 * ============================================================================
 *  Le site (index.html) reste la seule source du jeu et n'est pas modifié.
 *  Ce script en produit une variante conforme aux règles Playgama :
 *    • Playgama Bridge en premier script, initialisé avant le jeu, game_ready
 *    • anglais par défaut + français (langue du Bridge), textes dans playgama/i18n.js
 *    • partie immédiate : pas de pseudo obligatoire, pas de Firebase, pas de chat
 *    • classement Playgama (Bridge SaaS) à la place du classement Firebase
 *    • stockage uniquement via le Bridge, sons et musique en fichiers (Kenney CC0,
 *      Tanner Helland CC BY 4.0), icônes SVG au lieu des emoji, Échap non utilisée
 *    • interstitiels (rejouer, pause) et vidéo récompensée « continuer » (1 fois par partie)
 *    • quiz sans politique, guerre ni religion (playgama/quiz.js)
 *    • « Bitcoins » remplacés par des crédits néon (◆)
 *  Chaque remplacement vérifie que son texte d'origine existe : si index.html
 *  change, le build échoue clairement au lieu de produire un jeu cassé.
 *  Sortie : dist-playgama/ + dist-playgama.zip
 * ============================================================================
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.join(root, 'dist-playgama');
const PG = path.join(root, 'playgama');
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

function rep(oldStr, newStr, { all = false } = {}) {
  const n = html.split(oldStr).length - 1;
  if (n === 0) throw new Error('Texte introuvable dans index.html :\n' + oldStr.slice(0, 160));
  if (!all && n > 1) throw new Error(`Texte trouvé ${n} fois (1 attendu) :\n` + oldStr.slice(0, 160));
  html = all ? html.split(oldStr).join(newStr) : html.replace(oldStr, () => newStr);
}
function cut(startStr, endStr, newStr) {
  const a = html.indexOf(startStr);
  if (a < 0) throw new Error('Début introuvable : ' + startStr.slice(0, 120));
  const b = html.indexOf(endStr, a);
  if (b < 0) throw new Error('Fin introuvable : ' + endStr.slice(0, 120));
  html = html.slice(0, a) + newStr + html.slice(b);
}

/* ---------------------------------------------------------------- <head> */
cut('<head>', '<style>', `<head>
<script src="https://bridge.playgama.com/v2/stable/playgama-bridge.js"></script>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<meta name="theme-color" content="#05010c">
<title>Sun Pilot: Neon Skies</title>
<link rel="stylesheet" href="fonts/fonts.css">
`);
rep('<html lang="fr">', '<html lang="en" class="sp-boot">');
rep('<style>', `<style>
/* ---- Version Playgama ---- */
html.sp-boot body{visibility:hidden}
.sp-ico{width:1.15em;height:1.15em;display:inline-block;vertical-align:-.2em;flex:none}
.ib .sp-ico{width:22px;height:22px;vertical-align:middle}
.sp-dot{display:inline-block;width:.8em;height:.8em;border-radius:50%;background:var(--c,#fff);box-shadow:0 0 8px var(--c,#fff);vertical-align:-.05em}
.qz-ad{display:flex;align-items:center;justify-content:center;gap:8px;margin:12px auto 0;width:100%}
.qz-ad.hidden{display:none}
.lb-list li{display:flex;gap:10px;justify-content:space-between}
.credits-note{margin-top:10px;font-size:11px;opacity:.6;line-height:1.4}
.ep-hud{margin-top:4px;font-family:var(--fh);font-size:11px;letter-spacing:1px;color:#ffe14d;text-shadow:0 0 6px #ff9d00}
.ep-hud i{display:block;height:4px;margin-top:3px;border-radius:2px;background:rgba(255,255,255,.15);overflow:hidden;max-width:180px}
.ep-hud i b{display:block;height:100%;background:linear-gradient(90deg,#ff9d00,#ff2fd0)}
.ch-text{margin:12px 0;text-align:center;color:#e6dcff;font-size:16px}
.ch-btns{display:flex;flex-direction:column;gap:10px;align-items:stretch}
.ch-btns .btn{display:flex;align-items:center;justify-content:center;gap:8px}
.ch-ad{background:linear-gradient(90deg,#1fbf6a,#39ff88)!important;color:#05210f!important}
/* Téléphone couché : boutons du haut en colonne à droite, le menu se range à leur gauche */
@media (max-height:520px) and (orientation:landscape){ #topbtns{flex-direction:column} #menu{padding-right:88px !important} #settings .panel,#over .panel,#pauseScreen .panel{margin-right:60px} }
`);

/* ---------------------------------------------------------------- interface */
cut('<div id="wrap">', '<!-- Banque de questions', `<div id="wrap">
  <canvas id="game"></canvas>
  <div id="fx"></div>

  <!-- HUD en jeu -->
  <div id="hud" class="hidden">
    <div>
      <span id="hudRecord" hidden>0</span>
      <div class="lbl" data-t="score"></div>
      <div id="score">0</div>
      <div class="coinrow">◆ <span id="coins">0</span> <span id="combo"></span></div>
      <div id="coinMsg" role="status" aria-live="polite"></div>
      <div id="epHud" class="ep-hud"></div>
      <div id="lifeHud"><span style="color:#ff2a6d">${'${SP_ICON_HEART}'}</span> <span id="lifeTxt"></span> · <span id="quizHud"></span></div>
      <div id="powers">
        <div class="pw" id="pw-shield" style="color:#00e5ff"><span class="sp-i" data-i="shield"></span> <span data-t="shield"></span> <div class="bar"><i></i></div></div>
        <div class="pw" id="pw-magnet" style="color:#ff2fd0"><span class="sp-i" data-i="magnet"></span> <span data-t="magnet"></span> <div class="bar"><i></i></div></div>
        <div class="pw" id="pw-turbo" style="color:#ff9d00"><span class="sp-i" data-i="turbo"></span> <span data-t="turbo"></span> <div class="bar"><i></i></div></div>
      </div>
    </div>
    <div class="hud-right">
      <div id="diffBadge"></div>
      <div><span data-t="record"></span> <b id="bestHud">0</b></div>
      <div><span data-t="speed"></span> <b id="speedHud">x1.0</b></div>
      <div><span data-t="level"></span> <b id="levelHud">1</b></div>
    </div>
  </div>

  <div id="topbtns">
    <button class="ib hidden" id="btnPause" data-t-label="pauseBtn"></button>
    <button class="ib" id="btnSettings" data-t-label="settingsBtn"></button>
    <button class="ib" id="btnMute" data-t-label="sound"></button>
  </div>

  <div id="banner"></div>

  <!-- Menu principal -->
  <div id="menu" class="screen">
    <div class="panel">
      <div class="title">SUN PILOT</div>
      <div class="sub">NEON SKIES</div>
      <div class="diffs" id="diffMenu"></div>
      <div class="ddesc" id="diffDescMenu"></div>
      <div class="best"><span data-t="record"></span> <span id="bestMenuLabel"></span> : <b id="bestMenu">0</b></div>
      <div class="btnrow"><button class="btn" id="btnPlay" data-t="play"></button>
      <button class="btn2 hidden" id="btnLeaderboard"><span class="sp-i" data-i="trophy"></span> <span data-t="leaderboard"></span></button></div>
      <div class="help" id="helpText"></div>
      <div class="legend">
        <span style="color:#00e5ff"><span class="sp-i" data-i="shield"></span> <span data-t="shield"></span></span>
        <span style="color:#ff2fd0"><span class="sp-i" data-i="magnet"></span> <span data-t="magnet"></span></span>
        <span style="color:#ff9d00"><span class="sp-i" data-i="turbo"></span> <span data-t="turbo"></span></span>
        <span style="color:#4fc3ff"><span class="sp-i" data-i="blue"></span> <span data-t="bonus"></span></span>
        <span style="color:#ff2a4a"><span class="sp-i" data-i="red"></span> <span data-t="malus"></span></span>
      </div>
      <div class="small" data-t="menuSmall"></div>
    </div>
  </div>

  <!-- Pause -->
  <div id="pauseScreen" class="screen hidden">
    <div class="panel">
      <div class="title" data-t="pause"></div>
      <button class="btn" id="btnResume" data-t="resume"></button>
      <div class="small" id="pauseHint"></div>
    </div>
  </div>

  <!-- Paramètres -->
  <div id="settings" class="screen hidden">
    <div class="panel">
      <div class="title" style="font-size:clamp(26px,6vw,36px)" data-t="settings"></div>
      <div class="sub" data-t="difficulty"></div>
      <div class="diffs" id="diffSettings"></div>
      <div class="ddesc" id="diffDescSettings"></div>
      <ul class="dfeat" id="diffFeatures"></ul>
      <div class="note" data-t="settingsNote"></div>
      <button class="btn" id="btnCloseSettings" data-t="close"></button>
      <div class="credits-note">Music: “Syntheticity” by Tanner Helland (CC BY 4.0) · Sound effects: Kenney (CC0)</div>
    </div>
  </div>

  <div id="tip"></div>

  <!-- Fin d'épisode : pause naturelle (interstitiel au passage à l'épisode suivant) -->
  <div id="epScreen" class="screen hidden">
    <div class="panel">
      <div class="sub" id="epDoneKicker"></div>
      <div class="title" style="font-size:clamp(24px,6vw,38px)" id="epDoneTitle"></div>
      <div class="stats">
        <div class="stat"><div class="lbl" data-t="score"></div><div class="v" id="epScore">0</div></div>
        <div class="stat"><div class="lbl" data-t="epBonusLbl"></div><div class="v" id="epBonus">0</div></div>
      </div>
      <div class="ddesc" id="epNextTxt"></div>
      <button class="btn" id="btnNextEp" data-t="epNext"></button>
      <div class="small" id="epHint"></div>
    </div>
  </div>

  <!-- Seconde chance : le joueur choisit entre une question et une vidéo (une fois par partie) -->
  <div id="chance" class="modal hidden" role="dialog" aria-modal="true" aria-labelledby="chTitle">
    <div class="modal-backdrop"></div>
    <div class="modal-win qz-win">
      <div class="modal-head"><div><div class="modal-kicker" data-t="qzKicker"></div><div class="modal-title" id="chTitle" data-t="chTitle"></div></div></div>
      <p class="ch-text" data-t="chText"></p>
      <div class="ch-btns">
        <button class="btn" id="chQuiz" type="button"><span class="sp-i" data-i="brain"></span> <span data-t="chQuiz"></span></button>
        <button class="btn ch-ad" id="chAd" type="button"><span class="sp-i" data-i="video"></span> <span data-t="chAd"></span></button>
        <button class="btn2" id="chGiveUp" type="button" data-t="chGiveUp"></button>
      </div>
    </div>
  </div>

  <!-- Game Over -->
  <div id="over" class="screen hidden">
    <div class="panel">
      <div class="go-title" data-t="gameOver"></div>
      <div class="gomode" id="goMode"></div>
      <div id="recordBadge" class="hidden"><span class="sp-i" data-i="trophy"></span> <span data-t="newRecord"></span></div>
      <div class="stats">
        <div class="stat"><div class="lbl" data-t="score"></div><div class="v" id="goScore">0</div></div>
        <div class="stat"><div class="lbl" data-t="record"></div><div class="v" id="goBest">0</div></div>
        <div class="stat"><div class="lbl" data-t="credits"></div><div class="v" id="goCoins">0</div></div>
        <div class="stat"><div class="lbl" data-t="distance"></div><div class="v" id="goDist">0 m</div></div>
      </div>
      <div class="goonline" id="goOnline"></div>
      <div class="btnrow"><button class="btn" id="btnReplay" data-t="replay"></button>
      <button class="btn2 hidden" id="btnLeaderboard2"><span class="sp-i" data-i="trophy"></span> <span data-t="leaderboard"></span></button></div>
      <div class="small" id="replayHint"></div>
    </div>
  </div>

  <!-- Classement Playgama (Bridge SaaS) -->
  <div id="lb" class="modal hidden" role="dialog" aria-modal="true" aria-labelledby="lbTitle">
    <div class="modal-backdrop" data-close></div>
    <div class="modal-win">
      <div class="modal-head">
        <div><div class="modal-kicker" data-t="lbKicker"></div><div class="modal-title" id="lbTitle"><span class="sp-i" data-i="trophy"></span> <span data-t="lbTitle"></span></div></div>
        <button class="modal-x" data-close data-t-label="close">✕</button>
      </div>
      <div class="lb-tabs" id="lbTabs" role="tablist"></div>
      <ol class="lb-list" id="lbList"></ol>
      <div class="lb-msg" id="lbMsg"></div>
    </div>
  </div>

  <!-- Seconde chance : question ou vidéo récompensée (une seule fois par partie) -->
  <div id="quiz" class="modal hidden" role="dialog" aria-modal="true" aria-labelledby="qzTitle" aria-describedby="qzQuestion">
    <div class="modal-backdrop"></div>
    <div class="modal-win qz-win">
      <div class="modal-head">
        <div><div class="modal-kicker" data-t="qzKicker"></div><div class="modal-title" id="qzTitle" data-t="qzTitle"></div></div>
      </div>
      <div class="qz-meta"><span class="qz-cat" id="qzCat"></span><span class="qz-once" data-t="qzOnce"></span></div>
      <div class="qz-q" id="qzQuestion"></div>
      <div class="qz-list" id="qzList"></div>
      <div class="qz-res" id="qzResult" role="status" aria-live="assertive"></div>
      <div class="qz-hint" id="qzHint"></div>
    </div>
  </div>
</div>

`);
html = html.replace("${SP_ICON_HEART}", '<span class="sp-i" data-i="heart"></span>');

/* Banque de questions et scripts Playgama */
rep('<script src="js/quiz-questions.js"></script>', '<script src="i18n.js"></script>\n<script src="quiz.js"></script>\n<script src="platform.js"></script>');

/* Le jeu attend l'initialisation du Bridge : tout le script devient une fonction lancée au démarrage */
rep("<script>\n'use strict';", "<script>\n'use strict';\nwindow.SP_MAIN = function(){");

/* ---------------------------------------------------------------- textes et données */
rep("const PNAME = { shield:'BOUCLIER !', magnet:'AIMANT ₿ !', turbo:'TURBO !' };", "const PNAME = { shield:t('pShield'), magnet:t('pMagnet'), turbo:t('pTurbo') };");
rep(`const store = {
  get(k,d){ try{ const v=localStorage.getItem(k); return v===null?d:v; }catch(e){ return d; } },
  set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
};`, `const store = SPP.store;   // stockage via le Bridge uniquement`);
rep("const DIFF_LIST = Object.values(DIFFICULTIES).sort((a,b)=>a.order-b.order);", `const DIFF_LIST = Object.values(DIFFICULTIES).sort((a,b)=>a.order-b.order);
for(const d of DIFF_LIST){ d.label=t('d_'+d.id); d.short=SP_I18N[SP_LANG]['d_'+d.id+'_s']||undefined; d.desc=t('dd_'+d.id); d.features=t('df_'+d.id); d.emoji='<span class="sp-dot" style="--c:'+d.color+'"></span>'; }`);
cut('(function migrateScoresV2(){', 'let pilotName', "const pilotId='p0';\n");
cut('/* =========================================================\n   AUDIO — tous les sons sont synthétisés', '/* =========================================================\n   CANVAS & REDIMENSIONNEMENT', `/* =========================================================
   AUDIO — fichiers enregistrés (Kenney CC0) + musique (Tanner Helland, CC BY 4.0)
   Silence si le joueur coupe le son, si la plateforme le demande,
   pendant une pause plateforme (pub) et quand la page est cachée.
   ========================================================= */
const Sound = (()=>{
  const FILES = { flap:'phaseJump1', coin:'pepSound3', power:'powerUp2', shieldBreak:'zapTwoTone', smash:'spaceTrash1', hit:'impactPunch_heavy_000',
    hit2:'lowDown', warn:'twoTone1', level:'threeTone1', pop:'pepSound5', record:'powerUp10', gameOver:'lowThreeTone', blue:'phaserUp3',
    penalty:'phaserDown2', quizOpen:'zapThreeToneUp', quizGood:'powerUp5', quizBad:'zapThreeToneDown' };
  const VOL = { flap:.35, coin:.5, hit:.9, hit2:.6 };
  let ac=null, master=null, buf={}, unlocked=false, musicOn=false, music=null;
  let muted = store.get('sp_muted','0')==='1';
  const silent=()=>muted||!SPP.audioAllowed||SPP.paused||document.hidden;
  function load(){
    try{ ac=new (window.AudioContext||window.webkitAudioContext)(); master=ac.createGain(); master.gain.value=.8; master.connect(ac.destination); }catch(e){ ac=null; }
    music=new Audio('audio/music/syntheticity.mp3'); music.loop=true; music.preload='auto';
    return Promise.all(Object.entries(FILES).map(([k,f])=>fetch('audio/sfx/'+f+'.mp3').then(r=>r.arrayBuffer())
      .then(a=>ac?new Promise((ok,ko)=>ac.decodeAudioData(a,ok,ko)):null).then(b=>{ if(b) buf[k]=b; }).catch(()=>{})));
  }
  function refresh(){
    const s=silent();
    if(ac){ if(s){ if(ac.state==='running') ac.suspend().catch(()=>{}); } else if(unlocked&&ac.state!=='running') ac.resume().catch(()=>{}); }
    if(music){ music.volume=.4; if(s||!unlocked||!musicOn) music.pause(); else music.play().catch(()=>{}); }
    const b=document.getElementById('btnMute'); if(b) b.innerHTML=SP_ICON(muted?'soundOff':'soundOn');
  }
  function play(k,v){ if(!ac||!unlocked||silent()||!buf[k]) return; try{ const s=ac.createBufferSource(), g=ac.createGain(); g.gain.value=v??VOL[k]??.7; s.buffer=buf[k]; s.connect(g).connect(master); s.start(); }catch(e){} }
  document.addEventListener('visibilitychange',refresh); SPP.onAudio(refresh);
  return {
    load, refresh,
    init(){ unlocked=true; refresh(); },
    startMusic(){ musicOn=true; refresh(); }, stopMusic(){ musicOn=false; refresh(); },
    isMuted:()=>muted,
    toggleMute(){ muted=!muted; store.set('sp_muted',muted?'1':'0'); unlocked=true; refresh(); return muted; },
    flap(){ play('flap'); }, coin(){ play('coin'); }, power(){ play('power'); }, shieldBreak(){ play('shieldBreak'); }, smash(){ play('smash'); },
    hit(){ play('hit'); play('hit2'); }, warn(){ play('warn'); }, level(){ play('level'); }, pop(){ play('pop'); }, record(){ play('record'); },
    gameOver(){ play('gameOver'); }, blue(){ play('blue'); }, penalty(){ play('penalty'); }, quizOpen(){ play('quizOpen'); }, quizGood(){ play('quizGood'); }, quizBad(){ play('quizBad'); },
  };
})();

`);
// Enseignes du décor et hologrammes : plus de références crypto
rep("const texts=['HUGO','TURBO','NEON','₿ BTC','CYBER','24/7','HODL','MOON','ラーメン','ネオン','NEXUS','BAR'];", "const texts=['HUGO','TURBO','NEON','◆ ARCADE','CYBER','24/7','SYNTH','SUN','ラーメン','ネオン','NEXUS','BAR'];");
rep("const word=pick(['CYBER','ネオン','HODL','SUN','BAR'])", "const word=pick(['CYBER','ネオン','SYNTH','SUN','BAR'])");
rep("this.txt=pick(['BUY ₿','HODL','NEO 2099','TURBO-TUN','UPGRADE','RAMEN 24H','₿ = ∞','TO THE MOON']);", "this.txt=pick(['NEON ◆','NEO 2099','TURBO-TUN','UPGRADE','RAMEN 24H','SKY CITY','ARCADE','SYNTHWAVE']);");
rep("ctx.fillText('⚡ 20 kV',", "ctx.fillText('20 kV',");
rep("ctx.fillText('VOITURE ! CHANGE DE HAUTEUR',", "ctx.fillText(t('carAlert'),");

rep("showBanner('🔄 ÉCRAN TOURNÉ');", "showBanner(t('rotated'));");
rep("ctx.fillText(blue?'₿':'✖',0,1); }", "ctx.fillText(blue?'◆':'×',0,1); }");
rep("const label='👤 '+pilotName,", "const label=pilotName,");
// Astuces, tutoriel
cut('const HINTS = {', 'const hintsThisRun', `const HINTS = {
  start:t(SPP.isTouch()?'hStartTouch':'hStartKeys'), gate:t('hGate'), drone:t('hDrone'), holo:t('hHolo'), wire:t('hWire'), car:t('hCar'),
  drones:t('hDrones'), combo:t('hCombo'), shield:t('hShield'), magnet:t('hMagnet'), turbo:t('hTurbo'),
};
`);
rep("showTip(HINTS[key], d.tutorial==='full'?3.4:2.4, d.tutorial==='full'?'ASTUCE':'');", "showTip(HINTS[key], d.tutorial==='full'?3.4:2.4, d.tutorial==='full'?t('tip'):'');");
rep("{ txt:'👆 Maintiens <b>clic</b>, <b>espace</b> ou le <b>doigt</b> pour MONTER',", "{ txt:t(SPP.isTouch()?'tut0Touch':'tut0Keys'),");
rep("{ txt:'✋ Relâche pour DESCENDRE doucement',", "{ txt:t('tut1'),");
rep("{ txt:'₿ Ramasse les Bitcoins !',", "{ txt:t('tut2'),");
rep("{ txt:'🟢 Vise le cercle vert pour traverser le pylône',", "{ txt:t('tut3'),");
rep("showTip(st.txt,0,`TUTORIEL ${Tut.step+1}/${TUT_STEPS.length}`);", "showTip(st.txt,0,t('tut',{i:Tut.step+1,n:TUT_STEPS.length}));");
rep("showTip('⏭ Tutoriel passé : les obstacles arrivent !',2.6,'TUTORIEL');", "showTip(t('tutSkip'),2.6,t('tut',{i:TUT_STEPS.length,n:TUT_STEPS.length}));");
rep("showTip('🚀 Bravo ! Tu es prêt. Bonne chance !',2.6,'TUTORIEL TERMINÉ');", "showTip(t('tutBravo'),2.6,t('tutDone'));");

// Difficulté
rep("const fmtMul=m=>String(m).replace('.',',');", "const fmtMul=m=>SP_LANG==='fr'?String(m).replace('.',','):String(m);");
rep("b.title=`${d.label} (touche ${i+1})`;", "b.title=`${d.label} (${t('keyN',{n:i+1})})`;");
rep("$('bestMenuLabel').textContent=d.emoji+' '+d.label;", "$('bestMenuLabel').innerHTML=d.emoji+' '+d.label;");
rep("bd.textContent=`${d.emoji} ${d.label} · ×${fmtMul(d.scoreMul)}`;", "bd.innerHTML=`${d.emoji} ${d.label} · ×${fmtMul(d.scoreMul)}`;");
rep("showBanner(`${d.emoji} MODE ${d.label}`); }", "showBanner(t('modeBanner',{m:d.label})); }");

// Pas de pseudo obligatoire : la partie démarre tout de suite
cut('const hasPilot=', '/* =========================================================\n   CYCLE DE PARTIE', '\n');
rep(`  if(!hasPilot()){
    if(window.SunPilotIdentity) window.SunPilotIdentity.requirePseudo();
    else showBanner(location.protocol==='file:'?'👤 JEU EN LIGNE UNIQUEMENT':'⏳ CONNEXION EN COURS…');
    return;
  }
`, '');
rep("$('goMode').innerHTML=`${cd.emoji} MODE ${cd.label} · SCORE ×${fmtMul(cd.scoreMul)}`+(cid!==diffId?`<br><span style=\"font-size:10px;opacity:.8\">Partie comptée en ${cd.label} (mode le plus facile utilisé)</span>`:'');",
  "$('goMode').innerHTML=`${cd.emoji} `+t('mode',{m:cd.label,x:fmtMul(cd.scoreMul)})+'<br>'+t('epReached',{n:episode,p:epPhase(episode)})+(cid!==diffId?`<br><span style=\"font-size:10px;opacity:.8\">${t('countedIn',{m:cd.label})}</span>`:'');");
// Fin de partie : classement Playgama à la place de l'événement Firebase
rep(`  window.dispatchEvent(new CustomEvent('sunpilot:gameover',{detail:{
    score, mode:cid, bitcoins:coinsCount, distance:Math.round(runDist/10), level, newLocalRecord:newRecord, profileId:pilotId }}));`,
  `  SPP.message('level_failed');
  SPP.setScore('best_'+cid, score).then(ok=>{ if(ok) $('goOnline').textContent=t('lbSent'); });`);
// Pause demandée par le joueur : pause naturelle → interstitiel (le Bridge décide de la fréquence)
rep("function pause(silent){ if(state!=='play') return; state='paused'; holding=false; Sound.stopMusic(); if(!silent) $('pauseScreen').classList.remove('hidden'); }",
  "function pause(silent){ if(state!=='play') return; state='paused'; holding=false; Sound.stopMusic(); if(!silent) $('pauseScreen').classList.remove('hidden'); }\nfunction playerPause(){ if(state!=='play') return; pause(); SPP.midgame(); }");

// Seconde chance
rep("  $('lifeHud').firstChild.nodeValue=`❤ VIE ×${lives} · `;", "  $('lifeTxt').textContent=t('life',{n:lives}); $('quizHud').innerHTML=SP_ICON('brain')+' '+t('second');");
rep("  $('quizHud').title=quizUsed?'Seconde chance déjà utilisée':'Une question pour récupérer une vie (1 fois par partie)';", "  $('quizHud').title=quizUsed?t('secondUsed'):t('secondTip');");
cut('  const bank=()=>(Array.isArray(window.SP_QUIZ_QUESTIONS)', '  function draw(){', `  const bank=()=>(Array.isArray(window.SP_QUIZ_BANK)?window.SP_QUIZ_BANK:[])
    .map(x=>{ const l=x[SP_LANG]||x.en; return l&&l.length===5?{cat:t('cat_'+x.c),q:l[0],a:l.slice(1)}:null; }).filter(Boolean);
`);
rep("    return { cat:src.cat||'CULTURE G', q:src.q, opts };", "    return { cat:src.cat, q:src.q, opts };");
rep("    $('qzCat').textContent='📚 '+current.cat;", "    $('qzCat').innerHTML=SP_ICON('book')+' ';  $('qzCat').append(current.cat);");
rep("    res.className='qz-res'; res.innerHTML=''; $('qzHint').classList.remove('hidden');", "    res.className='qz-res'; res.innerHTML=''; $('qzHint').classList.remove('hidden');\n    $('qzHint').innerHTML=t(SPP.isTouch()?'qzHintTouch':'qzHint');");
rep("res.className='qz-res show good'; res.innerHTML='✔ BONNE RÉPONSE !<small>❤ +1 vie récupérée : la partie continue…</small>';", "res.className='qz-res show good'; res.innerHTML=t('qzGood');");
rep("res.className='qz-res show bad'; res.innerHTML='✖ MAUVAISE RÉPONSE<small></small>';", "res.className='qz-res show bad'; res.innerHTML=t('qzBad')+'<small></small>';");
rep("res.querySelector('small').textContent='La bonne réponse était : '+current.opts[gi].t;", "res.querySelector('small').textContent=t('qzWas',{a:current.opts[gi].t});");

rep("flash={a:.3,c:'#39ff88'}; popup(P.x,P.y-60,'❤ +1 VIE','#39ff88',24);", "flash={a:.3,c:'#39ff88'}; popup(P.x,P.y-60,t('plusLife'),'#39ff88',24);");
rep("showBanner('❤ VIE RÉCUPÉRÉE !');", "showBanner(t('lifeBack'));");


// ---- Épisodes jour / crépuscule / nuit (objectif de distance, difficulté croissante) ----
rep("let shake=0, flash={a:0,c:'#fff'};", `let shake=0, flash={a:0,c:'#fff'};
const EP_PHASES=['epDay','epDusk','epNight'];
const EP_TINT=[ {op:'screen',c:'rgba(110,170,255,.30)'}, {op:'soft-light',c:'rgba(255,120,40,.45)'}, {op:'multiply',c:'rgba(30,20,100,.55)'} ];
const epLen=n=>900+300*(n-1);            // mètres à parcourir pour finir l'épisode n
let episode=1, epStart=0, bestEpisode=parseInt(store.get('sp_best_ep','1'),10)||1;
const epPhase=n=>t(EP_PHASES[(n-1)%3]);`);
rep("  quizUsed=false; Quiz.closeNow(); updateLifeHud(1);", "  quizUsed=false; Quiz.closeNow(); Chance.closeNow(); updateLifeHud(1);\n  episode=1; epStart=0; $('epScreen').classList.add('hidden'); setTimeout(()=>{ if(state==='play') showBanner(t('epBanner',{n:episode,p:epPhase(episode)})); },400);");
rep("  speed=CFG.baseSpeed*d.speedMul*(1+Math.min(rawProg/1400,1.2*d.speedRamp))*turboMult;", "  speed=CFG.baseSpeed*d.speedMul*(1+Math.min(rawProg/1400,1.2*d.speedRamp))*(1+0.07*(episode-1))*turboMult;");
rep("  const dx=speed*dt; scroll+=dx; runDist+=dx; curScroll=speed;", "  const dx=speed*dt; scroll+=dx; runDist+=dx; curScroll=speed;\n  if(Tut.step<0 && runDist/10-epStart>=epLen(episode)){ episodeComplete(); return; }");
rep("  if(flash.a>0){ ctx.globalAlpha=flash.a;", "  if(state!=='menu'){ const tt=EP_TINT[(episode-1)%3]; ctx.globalCompositeOperation=tt.op; ctx.fillStyle=tt.c; ctx.fillRect(0,0,W,H); ctx.globalCompositeOperation='source-over'; }\n  if(flash.a>0){ ctx.globalAlpha=flash.a;");
rep("setText('speedHud','x'+(speed/CFG.baseSpeed).toFixed(1));", "setText('speedHud','x'+(speed/CFG.baseSpeed).toFixed(1));\n  const epDone=Math.max(0,Math.min(1,(runDist/10-epStart)/epLen(episode)));\n  if(hudCache.ep!==episode+':'+Math.round(epDone*50)){ hudCache.ep=episode+':'+Math.round(epDone*50); $('epHud').innerHTML=t('epHud',{n:episode,p:epPhase(episode),m:Math.round(runDist/10-epStart),l:epLen(episode)})+'<i><b style=\"width:'+(epDone*100).toFixed(0)+'%\"></b></i>'; }");
rep("    else if(state==='paused') resume();", "    else if(state==='paused') resume();\n    else if(state==='episode') nextEpisode();");
// Seconde chance : choix question / vidéo / abandon
rep("if(!quizUsed&&Quiz.available()) Quiz.open(); else gameOver(); }", "if(!quizUsed&&(Quiz.available()||SPP.rewardedSupported())) Chance.open(); else gameOver(); }");
rep("// Bonne réponse : le ballon repart, la zone devant lui est dégagée", `// Fin d'épisode : bonus, écran de résumé, puis épisode suivant après une pause naturelle (interstitiel)
function episodeComplete(){
  state='episode'; holding=false; hideTip();
  const bonus=Math.round(100*episode*D().scoreMul); scoreF+=bonus; score=Math.floor(scoreF);
  if(episode+1>bestEpisode){ bestEpisode=episode+1; store.set('sp_best_ep',String(bestEpisode)); }
  $('epDoneKicker').textContent=t('epBanner',{n:episode,p:epPhase(episode)});
  $('epDoneTitle').textContent=t('epDone');
  $('epScore').textContent=score; $('epBonus').textContent='+'+bonus;
  $('epNextTxt').textContent=t('epNextName',{n:episode+1,p:epPhase(episode+1)});
  $('epHint').textContent=SPP.isTouch()?'':t('orSpace');
  $('epScreen').classList.remove('hidden'); $('btnPause').classList.add('hidden');
  Sound.stopMusic(); Sound.record(); flash={a:.3,c:'#ffc21a'};
  for(let i=0;i<3;i++) setTimeout(()=>firework(rand(W*.3,W*.8),rand(H*.12,H*.4)),i*220);
  SPP.message('level_completed');
}
let epBusy=false;
function nextEpisode(){
  if(state!=='episode'||epBusy) return; epBusy=true;
  SPP.midgame().then(()=>{
    epBusy=false; episode++; epStart=runDist/10;
    $('epScreen').classList.add('hidden'); $('btnPause').classList.remove('hidden');
    obstacles=obstacles.filter(o=>o.x>P.x+520); coins=coins.filter(c=>c.kind!=='red'||c.x>P.x+520);
    P.invuln=Math.max(P.invuln,1.5); P.vy=-120;
    state='play'; last=performance.now(); Sound.init(); Sound.startMusic();
    showBanner(t('epBanner',{n:episode,p:epPhase(episode)})); Sound.level();
    SPP.message('level_started');
  });
}
const Chance=(()=>{
  const el=$('chance');
  function show(){ el.classList.remove('hidden','closing'); void el.offsetWidth; el.classList.add('open'); document.body.classList.add('modal-open'); }
  function hide(){ el.classList.remove('open'); el.classList.add('hidden'); if(!document.querySelector('.modal.open')) document.body.classList.remove('modal-open'); }
  function open(){
    state='quiz'; quizUsed=true; holding=false; updateLifeHud(0); hideTip(); $('btnPause').classList.add('hidden');
    $('chQuiz').classList.toggle('hidden',!Quiz.available()); $('chAd').classList.toggle('hidden',!SPP.rewardedSupported()); $('chAd').disabled=false;
    show(); Sound.quizOpen();
  }
  $('chQuiz').addEventListener('click',()=>{ if(state!=='quiz') return; hide(); Quiz.open(); });
  $('chGiveUp').addEventListener('click',()=>{ if(state!=='quiz') return; hide(); gameOver(); });
  $('chAd').addEventListener('click',async()=>{
    if(state!=='quiz') return; const b=$('chAd'); b.disabled=true;
    const ok=await SPP.rewarded('continue');
    if(ok&&state==='quiz'){ hide(); Sound.quizGood(); revive(); }
    else { b.disabled=false; if(!ok) showBanner(t('qzAdFail')); }
  });
  return { open, closeNow:hide };
})();
// Bonne réponse : le ballon repart, la zone devant lui est dégagée`);

// Textes en jeu
rep("popup(c.x,c.y-20,'+'+Math.round(25*D().scoreMul)+' SMASH','#ff9d00',20);", "popup(c.x,c.y-20,'+'+Math.round(25*D().scoreMul)+' '+t('smash'),'#ff9d00',20);");
rep("popup(P.x,P.y-50,'BOUCLIER BRISÉ','#00e5ff',16);", "popup(P.x,P.y-50,t('shieldBroken'),'#00e5ff',16);");
rep("popup(c.x,c.y-18,'+'+shown+' BONUS',cfg.light,24); popup(c.x,c.y+16,'+'+cfg.btc+' ₿','#ffe14d',18);", "popup(c.x,c.y-18,'+'+shown+' '+t('bonusPts'),cfg.light,24); popup(c.x,c.y+16,'+'+cfg.btc+' ◆','#ffe14d',18);");
rep("coinFx('blue',`🔵 +${cfg.btc} ₿ · +${shown} BONUS`);", "coinFx('blue',`+${cfg.btc} ◆ · +${shown} ${t('bonusPts')}`);");
rep("popup(c.x,c.y-20,'DÉSAMORCÉE','#ff9d00',16);", "popup(c.x,c.y-20,t('defused'),'#ff9d00',16);");
rep("popup(P.x,P.y-62,'MALUS !',cfg.color,20);", "popup(P.x,P.y-62,t('malusPop'),cfg.color,20);");
rep("coinFx('red',`🔴 -${loss} RÉCOMPENSES`);", "coinFx('red',t('malusMsg',{n:loss}));");
rep("popup(P.x,P.y+40,'PLAFOND ÉLECTRIFIÉ','#ff2a4a',15);", "popup(P.x,P.y+40,t('ceiling'),'#ff2a4a',15);");
rep("popup(P.x,GROUND-110,'BOING !','#39ff88',16);", "popup(P.x,GROUND-110,t('boing'),'#39ff88',16);");
rep("if(idleTime>AFK_PAUSE){ idleTime=0; pause(); showBanner('⏸ TOUJOURS LÀ ?'); return; }", "if(idleTime>AFK_PAUSE){ idleTime=0; pause(); showBanner(t('still')); return; }");
rep("showBanner('NIVEAU '+level);", "showBanner(t('levelUp',{n:level}));");
rep("recordAnnounced=true; showBanner('🏆 NOUVEAU RECORD !','record');", "recordAnnounced=true; showBanner(t('recordBanner'),'record');");
rep("ctx.fillText('⚠ SOL',P.x,GROUND-14);", "ctx.fillText('! '+t('ground')+' !',P.x,GROUND-14);");
rep("setText('combo',combo>=5?'COMBO x'+Math.min(1+Math.floor(combo/5),4):'');", "setText('combo',combo>=5?t('combo',{n:Math.min(1+Math.floor(combo/5),4)}):'');");
// Pseudo du pilote au-dessus du ballon : supprimé (pas de compte)
rep("    if(state!=='dying') drawPilotTag(P.x,P.y-62*PS-16,a);\n", '');

/* ---------------------------------------------------------------- entrées */
rep("window.addEventListener('pointerup',release);", "window.addEventListener('pointerup',release);\nwindow.addEventListener('pointerdown',()=>Sound.init(),{once:true});\nwindow.addEventListener('keydown',()=>Sound.init(),{once:true});");
rep("  if(settingsOpen()){ if(k==='Escape'||k==='Enter'){ e.preventDefault(); closeSettings(); } return; }", "  if(k==='Escape') return;   // Échap n'est pas utilisée (le navigateur s'en sert pour quitter le plein écran)\n  if(settingsOpen()){ if(k==='Enter'){ e.preventDefault(); closeSettings(); } return; }");
rep("  if(k==='KeyL'&&(state==='menu'||state==='over')){ openLeaderboard(); return; }\n  if(k==='KeyC'&&(state==='menu'||state==='over')){ openChat(); return; }", "  if(k==='KeyL'&&(state==='menu'||state==='over')&&lbAvailable()){ openLeaderboard(); return; }");
rep("    else if(state==='over'&&canRestart) startGame();", "    else if(state==='over'&&canRestart) replay();");
rep("  } else if(k==='KeyP'||k==='Escape'){ state==='play'?pause():resume(); }", "  } else if(k==='KeyP'){ state==='play'?playerPause():resume(); }");
cut("function toggleMute(){", "/* =========================================================\n   DÉMARRAGE", `function toggleMute(){ Sound.init(); Sound.toggleMute(); }
$('btnMute').addEventListener('click',toggleMute);
$('btnPlay').addEventListener('click',playPressed);
// Rejouer après la fin de partie : pause naturelle → interstitiel, puis nouvelle partie
let replaying=false;
function replay(){ if(!canRestart||replaying) return; replaying=true; SPP.midgame().then(()=>{ replaying=false; startGame(); }); }
$('btnReplay').addEventListener('click',replay);
$('btnNextEp').addEventListener('click',nextEpisode);\n// Tests automatiques uniquement (adresse ?sptest)\nif(/[?&]sptest/.test(location.search)) window.SP_TEST={ endEpisode:()=>episodeComplete(), die:()=>die(), state:()=>state, episode:()=>episode };
function playPressed(){ startGame(); }
$('btnPause').addEventListener('click',()=>state==='play'?playerPause():resume());
$('btnPause').innerHTML=SP_ICON('pause'); $('btnSettings').innerHTML=SP_ICON('gear'); Sound.refresh();
$('btnResume').addEventListener('click',resume);
$('btnSettings').addEventListener('click',()=>settingsOpen()?closeSettings():openSettings());
$('btnCloseSettings').addEventListener('click',closeSettings);
// La plateforme met le jeu en pause (pub, onglet caché) : partie en pause, son coupé
SPP.onPause(p=>{ if(p) pause(); });
$('helpText').innerHTML=t(SPP.isTouch()?'helpTouch':'helpKeys');
$('pauseHint').textContent=t(SPP.isTouch()?'pauseHintTouch':'pauseHintKeys');
$('replayHint').textContent=SPP.isTouch()?'':t('orSpace');
buildDiffCards(); runMinOrder=D().order; renderDiffUI();

`);
cut("window.SunPilot = {", "</script>", `/* Classement Playgama (Bridge SaaS) : un classement par difficulté */
const lbAvailable=()=>SPP.lbType()!=='not_available';
let lbMode=null;
function renderLb(){
  const tabs=$('lbTabs'); tabs.innerHTML='';
  DIFF_LIST.forEach(d=>{ const b=document.createElement('button'); b.type='button'; b.className='lb-tab'+(d.id===lbMode?' on':''); b.innerHTML=d.emoji+' '+(d.short||d.label);
    b.addEventListener('click',()=>{ lbMode=d.id; renderLb(); }); tabs.appendChild(b); });
  const list=$('lbList'), msg=$('lbMsg'); list.innerHTML=''; msg.textContent=t('lbLoading');
  SPP.getEntries('best_'+lbMode).then(entries=>{
    if(entries===null){ msg.textContent=t('lbOff'); return; }
    if(!entries.length){ msg.textContent=t('lbEmpty'); return; }
    msg.textContent='';
    entries.slice(0,10).forEach((e,i)=>{ const li=document.createElement('li'); const n=document.createElement('span'); n.textContent=(e.rank||i+1)+'. '+(e.name||'Pilot');
      const s=document.createElement('b'); s.textContent=e.score; li.append(n,s); list.appendChild(li); });
  });
}
function openLeaderboard(){
  Sound.init();
  if(SPP.lbType()==='native_popup'){ SPP.showNative('best_'+creditedId()); return; }
  lbMode=creditedId(); renderLb();
  const el=$('lb'); el.classList.remove('hidden'); void el.offsetWidth; el.classList.add('open'); document.body.classList.add('modal-open');
}
function closeLeaderboard(){ const el=$('lb'); el.classList.remove('open'); el.classList.add('hidden'); if(!document.querySelector('.modal.open')) document.body.classList.remove('modal-open'); }
document.querySelectorAll('#lb [data-close]').forEach(b=>b.addEventListener('click',closeLeaderboard));
const lbShow=SPP.lbType()==='in_game'||SPP.lbType()==='native_popup';
$('btnLeaderboard').classList.toggle('hidden',!lbShow); $('btnLeaderboard2').classList.toggle('hidden',!lbShow);
$('btnLeaderboard').addEventListener('click',openLeaderboard);
$('btnLeaderboard2').addEventListener('click',openLeaderboard);
};  // fin de SP_MAIN

/* Démarrage : Bridge → chargement (progression) → jeu → game_ready */
(async()=>{
  await SPP.init();
  spSetLang(SPP.language());
  document.documentElement.classList.remove('sp-boot');
  SPP.progress(10);
  document.querySelectorAll('.sp-i').forEach(el=>{ el.outerHTML=SP_ICON(el.dataset.i); });
  spApplyI18n();
  window.SP_MAIN();
  SPP.progress(30);
  await Promise.race([Sound.loadAll(), new Promise(r=>setTimeout(r,8000))]);
  SPP.progress(100);
  requestAnimationFrame(()=>requestAnimationFrame(()=>SPP.gameReady()));
})();
`);
// Sound est déclaré dans SP_MAIN : on l'expose pour le chargement des fichiers
rep("const Sound = (()=>{", "const Sound = window.SP_SOUND = (()=>{");
html = html.replace("await Promise.race([Sound.loadAll(),", "await Promise.race([window.SP_SOUND.load(),");
rep('<!-- Firebase : identité du pilote + classement mondial (modules ES) -->\n<script type="module" src="js/main.js" onerror="spModuleFailed()"></script>\n', '');

// Plus aucun Bitcoin
html = html.split('₿').join('◆');
html = html.replace(/Bitcoins?/g, (m) => (m.endsWith('s') ? 'credits' : 'credit'));

/* ---------------------------------------------------------------- contrôles */
const banned = ['localStorage', 'sessionStorage', 'gstatic.com', 'googleapis', '_vercel', 'firebase', 'SunPilotIdentity', 'SunPilotChat', 'SunPilotPilots'];
for (const b of banned) {
  const i = html.indexOf(b);
  if (i >= 0) throw new Error(`Reste « ${b} » dans la version Playgama : …${html.slice(Math.max(0, i - 80), i + 80)}…`);
}

/* ---------------------------------------------------------------- sortie */
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), html);
for (const f of ['i18n.js', 'quiz.js', 'platform.js']) fs.copyFileSync(path.join(PG, f), path.join(out, f));
fs.cpSync(path.join(PG, 'fonts'), path.join(out, 'fonts'), { recursive: true });
fs.cpSync(path.join(PG, 'audio'), path.join(out, 'audio'), { recursive: true });
fs.writeFileSync(path.join(out, 'playgama-bridge-config.json'), JSON.stringify({
  saas: { publicToken: 'cmx6m2h8m04v7hi0g5nqr3rt2', leaderboards: { platforms: ['playgama', 'qa_tool'] } },
  leaderboards: [{ id: 'best_intermediate', isMain: true }, { id: 'best_beginner' }, { id: 'best_pro' }],
  advertisement: {
    interstitial: { placementFallback: 'break', placements: [{ id: 'break' }] },
    rewarded: { placementFallback: 'continue', placements: [{ id: 'continue' }] },
  },
}, null, 2));
const zip = path.join(root, 'dist-playgama.zip');
fs.rmSync(zip, { force: true });
execSync(`cd "${out}" && zip -qr "${zip}" .`);
console.log('✔ Version Playgama : dist-playgama/ → dist-playgama.zip');
