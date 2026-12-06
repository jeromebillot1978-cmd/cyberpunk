# Sun Pilot · Neon Skies — version Playgama

Jeu d'arcade HTML5/CSS/JS sans framework ni serveur, prêt pour [Playgama](https://playgama.com).
Toutes les fonctions de plateforme passent par le **Playgama Bridge SDK**.

## Structure

```
index.html                    ← le jeu (HTML, CSS et code du jeu)
js/playgama.js                ← couche Playgama : init SDK, sauvegarde, classements, publicités, pause, son
js/boot.js                    ← démarrage : SDK initialisé → jeu exécuté → game_ready
js/i18n.js                    ← textes anglais (par défaut) et français, langue lue via le Bridge
js/block-puzzle.js            ← mini-jeu Block Puzzle de la seconde chance (réflexion)
js/neon-hack.js               ← mini-jeu Neon Hack de la seconde chance (réflexe)
js/mini-games.js              ← 10 autres mini-jeux de la seconde chance (moteur commun)
js/chests.js                  ← Coffres Mystère progressifs (récompenses, collection, barres de progression)
js/shop.js                    ← Boutique : achats avec les CatJer
audio/                        ← musique et bruitages (mp3, licence CC0, voir audio/CREDITS.txt)
playgama-bridge-config.json   ← configuration du Bridge (classements, emplacements de pub)
fonts/                        ← polices Orbitron et Rajdhani embarquées (licence OFL)
```

## Playgama

| Fonction | Implémentation |
|---|---|
| Initialisation | `bridge.initialize()` avant le jeu, progression de chargement, puis `game_ready` |
| Sauvegarde | `bridge.storage` uniquement (difficulté, records, son, astuces vues) |
| Classements | Bridge SaaS : `best_beginner`, `best_intermediate` (principal), `best_pro` — score envoyé à chaque fin de partie |
| Seconde chance | à chaque défaite, fenêtre « Seconde chance » : mini-jeu à gagner, **sans pub**, **3 fois maximum par partie** (ensuite une chute = fin de partie, retour à zéro), tiré **au hasard** parmi 12 (2 min max chacun) : Block Puzzle, Neon Hack, Chasse aux drones, Séquence, Mémoire, Dans l'ordre, Esquive, Casse-briques, Empile, Couleurs, Calcul éclair, Nœuds → reprise exacte de la partie (score, CatJer, niveau, bonus actifs, position) |
| Anti-triche | jeton à usage unique lié à la partie, victoire du mini-jeu vérifiée par rejeu (coups du puzzle, instants des touchers du Neon Hack), statistiques signées dans `bridge.storage` |
| Statistiques | Paramètres : secondes chances obtenues, taux de victoire aux mini-jeux, pubs regardées |
| Interstitiels | `restart` : à chaque « Rejouer » ; `challenge` : après un mini-jeu gagné, avant de repartir. Fréquence décidée par le Bridge |
| Pubs récompensées | `start_bonus` (bouclier + aimant au départ), `double_coins` (doubler les CatJer de la partie), `retry_challenge` (retenter un mini-jeu perdu, une fois par partie), `free_coins` (60 CatJer gratuits dans la Boutique, toutes les 3 min), `chest_extra` (prendre une 2e carte à l'ouverture d'un coffre) |
| Bannières | `menu`, `game_over`, `pause` : uniquement sur ces écrans sans action, jamais en jeu ni par-dessus une fenêtre ; espace réservé en bas. Absentes sur Playgama même, affichées sur les plateformes partenaires qui les gèrent |
| Coffres Mystère | gagnés au temps de jeu actif : 1er ≈ 2 min, puis +5, +10, +15, +20 min, puis +25… (max 50 min) ; plus rapides en Intermédiaire (×1,15) et Pro (×1,3). Ouverts en fin de partie : 3 « ? », le joueur en choisit un. Rareté croissante (commun → rare → épique → légendaire/mythique). Récompenses : CatJer, consommables (utilisés au départ suivant), 15 montgolfières, 7 mondes, 7 effets, bonus permanents, multiplicateurs, coffres bonus. Sauvegarde `sp_chest`, écran « Collection » |
| Boutique | achats avec les CatJer : CatJer ×2 (3 min de jeu, 120), Aimant (3 min, 100), Invincible (3 min, 300), Mini-jeu bonus = 4e seconde chance (200), Bouclier de départ (50), Coffre Mystère (600). Durées décomptées seulement en jeu, cumulables (15 min max). Sauvegarde `sp_shop` |
| Réinitialisation | bouton « Réinitialiser le jeu » dans les paramètres (avec confirmation) : scores, CatJer, coffres, collection, achats, statistiques, tutoriel |
| Tutoriel | tutoriel guidé du mode Débutant joué une seule fois (`sp_tut`), bouton « Revoir le tutoriel » dans les paramètres |
| Langue | anglais par défaut, français si `platform.language` = fr (jamais la langue du navigateur) |
| Appareil | `device.type` : indications clavier masquées sur mobile/tablette, indications tactiles masquées sur ordinateur |
| Pause / son | événements `PAUSE_STATE_CHANGED` et `AUDIO_STATE_CHANGED` respectés |

Hors Playgama (ouverture locale, Vercel), le Bridge fournit une plateforme de test :
le jeu fonctionne normalement, sans pubs ni classement.

## Archive pour Playgama

Zipper le contenu du dossier (index.html à la racine) **sans** `README.md`, `package*.json`, `vercel.json`,
`robots.txt`, `sitemap.xml` et le fichier de vérification Google.
