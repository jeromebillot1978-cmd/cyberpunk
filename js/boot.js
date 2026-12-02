/* =========================================================
   DÉMARRAGE — ordre imposé par Playgama :
   1. bridge.initialize() (SDK + sauvegarde chargée)
   2. exécution du code du jeu (#gameCode)
   3. progression 100 % puis message « game_ready »
   Si le SDK ne répond pas (hors ligne…), le jeu démarre quand même
   au bout de 8 s, sans pubs ni classement.
   ========================================================= */
'use strict';
(function () {
  PG.progress(10);
  const timeout = new Promise((r) => setTimeout(() => r(false), 8000));
  Promise.race([PG.init(), timeout]).catch(() => false).then(() => {
    PG.progress(60);
    const src = document.getElementById('gameCode');
    const s = document.createElement('script');
    s.text = src.textContent;
    src.remove();
    document.body.appendChild(s);          // portée globale identique à un <script> classique
    PG.progress(100);
    document.documentElement.classList.remove('pg-boot');
    PG.gameReady();
  });
})();
