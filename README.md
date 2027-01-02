# Grammaire anglaise

Un fil de cartes à balayer, pour francophones : https://boxinglab22.github.io/anglais/

- Les formes du verbe (points `fo`), les verbes irréguliers (`vb`), le vocabulaire (`vo`), et 286 notions, des Bases au C1. 160 verbes, 2 337 mots, environ 9 300 phrases.
- Barre du bas : Fil, Carrière, Exercices, Suivi, et l'aide « Comment choisir ? ».
- Sans compte. Le prénom et la progression restent dans le navigateur (`localStorage`, clé `gram2`).
- Hors ligne : l'appli par `sw.js`, les voix par IndexedDB, un thème à la fois.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `socle.js` | la base indexée, la progression, les voix |
| `choix.js` | le programme : quelle carte vient ensuite, et à quelle dose |
| `cartes.js`, `exercices.js` | les types de cartes : grammaire, puis verbes et vocabulaire |
| `apprendre.js` | la fiche d'une notion, l'exemple résolu, les questions faciles, le point de départ |
| `fiches.js` | les fiches, produites par `source/fiches.py` |
| `termes.js` | les définitions des mots de grammaire et l'aide sous le doigt |
| `ecrans.js`, `depart.js` | les feuilles de détail, Verbes, premier lancement |
| `carriere.js` | la carte de la carrière, les combats, le choix du personnage |
| `boxeurs.js` | le boxeur et la boxeuse, les huit salles, les sept ceintures |
| `jours.js` | le temps : objectif du jour, rond, série, bilan du mois |
| `gants.js` | les paires de gants, une par semaine de série |
| `exos.js`, `villes.js` | l’espace Exercices : camps, séances, passeport, et les décors des villes |
| `seances.js` | les fiches dans Exercices, et « Toutes les notions » de Suivi |
| `campN.js` | les exercices d’un camp, chargés à la demande, produits par `source/camps.py` |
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
4. Fiches : `source/fiches/` (format en tête de `source/fiches.py`). `python3 source/fiches.py` contrôle tout, dont les 40 mots par écran, puis écrit `fiches.js`. Voix : `KOK=… CLIPS=… python3 source/voix_fiches.py`.
5. Garder les identifiants et l'ordre des phrases : la progression s'appuie dessus. Ajouter à la suite.
6. Voix : `source/voix.py` et `source/colle.py` pour les notions, `source/voix_formes.py` pour le reste.
7. Changer `V` dans `sw.js`, sinon les téléphones gardent l'ancienne version.

## Apprendre avant de répondre

- Aucune question sur une notion avant son explication : sa fiche si elle existe, sinon l'ancienne carte « règle ». Tant que l'explication n'est pas vue, aucune carte n'est posée derrière (`att`).
- `S.fi[notion]` = [jour, bonnes réponses faciles, erreurs de suite, exemple vu]. `S.fg` = notions en cours : rien d'autre ne passe avant trois bonnes réponses.
- Deux erreurs de suite sur une notion qui a une fiche : la fiche revient, sans bloquer.
- `besoin(x)` dit quelle notion il faut avoir vue pour une phrase de verbe (did, had, be, -s).
- `S.dep` = réponse à « Où en es-tu ? », `S.td` = réponses du test en cours. Le test : `NIVT`, trois questions par niveau, arrêt après trois erreurs de suite.
- `ORDREB` (`carriere.js`) fixe l'ordre des Bases. `SOCLE` : ce qui passe avant les trois formes du verbe.

- Dans Exercices (`seances.js`) : une petite fiche ouvre la séance, et une notion jamais vue passe par sa fiche avant sa première question. Elle est entière si la séance a au moins trois questions dessus, sinon en un seul écran. `S.fv[notion]` = jour où elle a été lue là ; le fil la présentera quand même, avec son entraînement.
- `MOTX` liste les exercices qui portent sur un mot et pas sur une notion : ces mots sont montrés au début de la séance.
- Le grand camp n'a pas de fiche au début ; chaque correction y renvoie.

## Le temps et la série

- `S.sec[jour]` compte les secondes travaillées. Le compteur s'arrête après 90 secondes sans toucher l'écran.
- `S.jo[jour]` est écrit au moment où l'objectif est atteint, avec l'objectif du moment. Il ne change plus ensuite.
- Un jour manqué est un repos s'il n'y en a pas eu d'autre dans les six jours d'avant. Deux de suite arrêtent la série.
- Les jours sont numérotés (`rang`, `deRang`) : un changement d'heure ne décale rien.

## La carrière

- Sept étapes (`ETAPES`) : Bases, A2, B1 en deux parties, B2 en deux parties, C1. `S.car.e` est l'étape en cours, 7 veut dire « programme terminé ».
- Le combat s'ouvre quand toutes les notions de l'étape sont commencées et que 8 sur 10 sont solides. Il puise d'abord dans une réserve (`x.res`) que le fil ne montre pas.
- `S.per` vaut `h` ou `f`. Tous les titres passent par `TITRE`.

## Les exercices

- Un camp = `source/camps/NN.txt` : 10 séances de 15 lignes. Le format est en tête de `source/camps.py`.
- `python3 source/camps.py` contrôle la forme, refuse les phrases déjà utilisées dans le fil et écrit `campN.js`. `python3 source/camps.py quiz 01` pose les questions sans le corrigé.
- Voix : `KOK=… CLIPS=… python3 source/voix_camps.py 0 1`, puis `python3 source/voix_camps.py colle`. Un mp3 par séance, téléchargé camp par camp.
- Un camp n'apparaît que si son numéro est dans `PRETS` (`exos.js`) et son fichier dans `sw.js`.
- Les 12 camps sont en ligne (1 800 exercices). Le grand camp final ne contient pas de texte à lui : `grandCamp()` tire 150 exercices des 12 camps.
- Types d'écoute : `h` (entendre une phrase et la retrouver), `y` (écouter un texte et répondre). `Ø` = « (rien) ».
- Mots à deux prononciations (*live*, *read*) : la liste `MAL` de `source/voix_camps.py` corrige ce que la voix lit mal.

Dessins, phrases et code originaux. Voix : Kokoro (Apache 2.0), `bf_emma` et `bm_george`. Police : Archivo (OFL).
