# Grammaire anglaise

Un fil de cartes à balayer, pour francophones : https://boxinglab22.github.io/anglais/

- Les formes du verbe (points `fo`), les verbes irréguliers (`vb`), le vocabulaire (`vo`), et 286 notions, des Bases au C1. 160 verbes, 2 337 mots, environ 9 300 phrases.
- Barre du bas : Fil, Parcours, Verbes, Suivi, et l'aide « Comment choisir ? ».
- Sans compte. Le prénom et la progression restent dans le navigateur (`localStorage`, clé `gram2`).
- Hors ligne : l'appli par `sw.js`, les voix par IndexedDB, un thème à la fois.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `socle.js` | la base indexée, la progression, les voix |
| `choix.js` | le programme : quelle carte vient ensuite, et à quelle dose |
| `cartes.js`, `exercices.js` | les types de cartes : grammaire, puis verbes et vocabulaire |
| `termes.js` | les définitions des mots de grammaire et l'aide sous le doigt |
| `ecrans.js`, `depart.js` | Parcours, Verbes, premier lancement |
| `jours.js` | le temps : objectif du jour, rond, série, bilan du mois |
| `gants.js` | les paires de gants, une par semaine de série |
| `suivi.js` | Suivi : Jour, Mois, Acquis, Réglages, et la feuille du rond |
| `guide.js` | la carte « Aujourd’hui », la visite, le mode d’emploi |
| `fil.css`, `plus.css` | les styles |
| `dessins.js` | les personnages et le mini-langage qui compose les scènes |
| `content.js`, `formes.js`, `mots.js`, `voix.js` | les contenus et les repères audio, produits par `source/` |
| `audio/` | un mp3 par notion, par verbe et par mot |

## Modifier les contenus

1. Notions, des Bases au C1 : `source/lots/` et `source/scenes.txt` (format en tête de `source/lire.py`), puis `python3 source/build.py`.
2. Verbes et points : `source/verbes/`, `source/formes/`, liste dans `source/verbes.txt`. `python3 source/lire_formes.py quiz` pose les questions sans le corrigé, puis `python3 source/build_formes.py`.
3. Mots : `source/mots_plus/` (une ligne par mot), `source/mots_phrases/` (trois phrases par mot, liste dans `source/mots.txt`). `python3 source/lire_mots.py` contrôle la forme, `python3 source/build_mots.py` choisit les mauvaises réponses et écrit `mots.js`.
4. Garder les identifiants et l'ordre des phrases : la progression s'appuie dessus. Ajouter à la suite.
5. Voix : `source/voix.py` et `source/colle.py` pour les notions, `source/voix_formes.py` pour le reste.
6. Changer `V` dans `sw.js`, sinon les téléphones gardent l'ancienne version.

## Le temps et la série

- `S.sec[jour]` compte les secondes travaillées. Le compteur s'arrête après 90 secondes sans toucher l'écran.
- `S.jo[jour]` est écrit au moment où l'objectif est atteint, avec l'objectif du moment. Il ne change plus ensuite.
- Un jour manqué est un repos s'il n'y en a pas eu d'autre dans les six jours d'avant. Deux de suite arrêtent la série.
- Les jours sont numérotés (`rang`, `deRang`) : un changement d'heure ne décale rien.

Dessins, phrases et code originaux. Voix : Kokoro (Apache 2.0), `bf_emma` et `bm_george`. Police : Archivo (OFL).
