# Médias du site public

Catalogue exécutable : `src/lib/editorial/visuals.ts`. Les médias des événements, récits et témoignages viennent de l'administration, avec leurs propres droits et textes alternatifs.

## En place

| Fichier (`public/images/`) | Poids | Utilisation | Origine et droits |
| --- | --- | --- | --- |
| `editorial/home-2880.jpg` | 474 Ko | Mission (accueil), BIB en action | Canva `MAHbxK6qdms`, image générée ; fichier HD repris de la PR #73 |
| `editorial/home-mobile-1824.jpg` | 588 Ko | Même visuel, cadrage vertical sous 768 px | Canva `MAHb91dW-f8`, idem |
| `editorial/events-2496.jpg` | 520 Ko | Événements, Mission, Ressources | Canva `MAHbxGxt9Jc`, idem |
| `editorial/sob-2720.jpg` | 593 Ko | Affiche de l'accueil (repli du film), Ressources | Canva `MAHbxFcLCME`, idem |
| `editorial/newsletter-1824.jpg` | 606 Ko | Newsletter | Canva `MAHbxO0Q_TM`, idem |
| `editorial/about-2880.jpg` | 249 Ko | À propos, Spotlight | Canva `MAHbxMVUtYE`, idem |
| `brice_mimifir.jpg` | 132 Ko | Fondateurs | Déjà dans le dépôt ; droits à confirmer par BIB |
| `fadjiah_collin_mazile.jpg` | 245 Ko | Fondateurs | Déjà dans le dépôt ; droits à confirmer par BIB |

Poids d'origine : `next/image` sert des variantes réduites en WebP. Les visuels générés ne montrent personne et sont légendés comme images d'ambiance.

`ch01.jpg` à `ch04.jpg` n'ont ni provenance ni droits connus : le site ne les utilise pas.

## À fournir

| Clé | Contenu attendu | Format | Repli actuel |
| --- | --- | --- | --- |
| `HERO_FILM` | Film d'ouverture, 10 à 16 s, sans son : personnes noires qui créent, construisent, échangent | MP4 H.264, 1920 × 1080, 4 Mo au plus, et une affiche | Affiche fixe `sob` |
| `mission` | Communauté au travail | 2400 × 1600 | `home` |
| `missionPage` | Autre scène de communauté | 2400 × 1600 | `events` |
| `spotlight` | Portrait d'une personne fondatrice, avec son accord | 2000 × 2500 | `about` ; composition sans image sur l'accueil |
| `inAction` | Photo réelle d'un événement BIB | 2400 × 1600 | `home` |

### Photos repérées, à vérifier au téléchargement

Repérées pendant la PR #74, non téléchargées. La licence se vérifie sur la page de la photo.

| Clé | Piste |
| --- | --- |
| `hero` (affiche) | Unsplash `NKRNcphMEgw` |
| `mission` | Pexels `3184635` |
| `missionPage` | Unsplash `4yTHVRarfGY`, wocintechchat.com |
| `spotlight` | Portrait fourni par la startup, accord écrit |
| `inAction` | Photo d'un événement BIB, droits validés dans l'administration |

## Direction photographique

- Lumière naturelle et basse, ombres nettes, tons chauds peu saturés, un seul accent doré.
- Sujet sur le point focal, espace calme pour le titre, lisible en 21:9 comme en 4:5.
- Personnes réelles et noires au travail ; jamais une personne générée, jamais une photo de banque d'images présentée comme un membre ou un événement BIB.
- Ni logo ajouté, ni texte, ni filigrane. Les banques payantes (Unsplash+, Getty, Alamy, Shutterstock) sont exclues.

## Ajouter un média

1. Vérifier la licence, l'auteur et, pour une personne reconnaissable, son accord écrit.
2. Déposer le fichier dans `public/images/editorial/`, avec sa largeur dans le nom.
3. Renseigner `file`, les dimensions, le point focal et `source` dans `visuals.ts`, puis le texte alternatif `Visuals.<clé>` en français, anglais et espagnol.
4. Lancer `pnpm test`.
