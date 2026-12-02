# Sun Pilot · Neon Skies — version Playgama

Jeu d'arcade HTML5/CSS/JS sans framework ni serveur, prêt pour [Playgama](https://playgama.com).
Toutes les fonctions de plateforme passent par le **Playgama Bridge SDK**.

## Structure

```
index.html                    ← le jeu (HTML, CSS et code du jeu)
js/playgama.js                ← couche Playgama : init SDK, sauvegarde, classements, publicités, pause, son
js/boot.js                    ← démarrage : SDK initialisé → jeu exécuté → game_ready
js/quiz-questions.js          ← questions de la seconde chance
playgama-bridge-config.json   ← configuration du Bridge (classements, emplacements de pub)
fonts/                        ← polices Orbitron et Rajdhani embarquées (licence OFL)
```

## Playgama

| Fonction | Implémentation |
|---|---|
| Initialisation | `bridge.initialize()` avant le jeu, progression de chargement, puis `game_ready` |
| Sauvegarde | `bridge.storage` uniquement (difficulté, records, son, astuces vues) |
| Classements | Bridge SaaS : `best_beginner`, `best_intermediate` (principal), `best_pro` — score envoyé à chaque fin de partie |
| Pub récompensée | emplacement `continue` : continuer après une défaite (proposé à chaque défaite) |
| Interstitiel de malus | emplacement `malus` : après une pièce rouge, à la prochaine pause ou fin de partie, jamais en pleine action, 3 min minimum entre deux |
| Pause / son | événements `PAUSE_STATE_CHANGED` et `AUDIO_STATE_CHANGED` respectés |

Hors Playgama (ouverture locale, Vercel), le Bridge fournit une plateforme de test :
le jeu fonctionne normalement, sans pubs ni classement.

## Archive pour Playgama

Zipper le contenu du dossier (index.html à la racine) **sans** `README.md`, `package*.json`, `vercel.json`,
`robots.txt`, `sitemap.xml` et le fichier de vérification Google.
