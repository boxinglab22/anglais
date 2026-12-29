# Grammaire anglaise

Un fil de cartes à balayer, pour francophones : https://boxinglab22.github.io/anglais/

- 212 notions, de A2 à C1, avec 12 phrases chacune (2 544 en tout), et une règle animée par notion.
- 9 types de cartes : règle, scène, deux images, trouve l'erreur, phrase à remettre en ordre, écoute, vrai ou faux en 3 secondes, messagerie, phrase à compléter.
- Sans compte. La progression reste dans le navigateur (`localStorage`, clé `gram2`).
- Hors ligne : l'appli par `sw.js`, les voix par IndexedDB, un thème à la fois.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `fil.js` | le fil : choix des cartes, révision espacée, réponses, voix |
| `dessins.js` | les personnages et le mini-langage qui compose les scènes |
| `content.js`, `voix.js` | la base et les repères audio, produits par `source/` |
| `audio/` | un mp3 par notion |
| `source/lots/` | la base, à modifier ici |

## Modifier la base

1. Corriger un lot dans `source/lots/`, ou une image dans `source/scenes.txt`. Le format est décrit en tête de `source/lire.py`. Garder les identifiants des notions et l'ordre des phrases : la progression s'appuie dessus. Ajouter à la suite.
2. `python3 source/lire.py quiz source/lots/01.txt` pose les questions sans le corrigé ; `cle` compare avec les réponses du fichier `.rep`.
3. `python3 source/build.py`, puis `source/voix.py` et `source/colle.py` pour les voix nouvelles.
4. Changer `V` dans `sw.js`, sinon les téléphones gardent l'ancienne version.

Dessins, phrases et code originaux. Voix : Kokoro (Apache 2.0), `bf_emma` et `bm_george`. Police : Archivo (OFL).
