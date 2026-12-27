# Charte du site public

Styles : `src/app/public.css`, limités à `.pub` (coquille publique et aperçus admin). `globals.css` reste la base commune et la charte de l'espace opérateurs.

## Trois registres

- **Minéral** (par défaut) : fond ivoire `--bg`, titres serif, filets de 1 px, relief de l'activité.
- **Graphite** (`.bx-dark`) : globe, sphères d'écosystèmes, « Idées en réseau », Founder Story Live. L'or clair `--gold-light` est réservé à ce fond.
- **Photographique** (`.bx-film`, `.bx-cover`, `.bx-split`) : accueil, événements, BIB en action, Spotlight.

## Repères

- Grille `.bx-grid` : 12, 6 puis 4 colonnes. Le placement se fait avec `at(desktop, tablette, mobile)` de `src/components/editorial/layout.tsx`.
- Rythme : `--gutter`, `--sec`, `--gap`. Pas de largeur maximale globale ; le texte courant est limité à 65–75 caractères.
- Titres : `.bx-h1`, `.bx-h2`, `.bx-h3`, `.bx-statement`. Texte : `.bx-lede`, `.bx-body`, `.bx-meta`.
- Angles droits, pas d'ombre portée. Cibles tactiles de 44 px au minimum.
- Toute animation s'arrête hors écran et avec `prefers-reduced-motion` (`src/lib/dom/motion.ts`).

## Données et honnêteté

- Relief : hauteur = valeur ÷ maximum. Les pentes entre sommets sont un guide visuel, ce que la page indique.
- Globe et sphères : aire proportionnelle à la valeur, aucun lien dessiné. Chaque scène a une liste ou un tableau équivalent.
- Un visuel généré ou d'illustration est toujours légendé comme tel (`visualCaption`).
- Startup Spotlight : aucun montant, ni affiché ni prévu dans le type `SpotlightProfile`.

## Vérifier les états remplis en local

```bash
node tests/helpers/mock-supabase.mjs 54999
```

```bash
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54999 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=test SUPABASE_SECRET_KEY=test SPOTLIGHT_FIXTURE_FILE=tests/helpers/spotlight-fixture.json pnpm dev
```

Ces données sont fictives. Le faux serveur refuse les écritures, et `SPOTLIGHT_FIXTURE_FILE` est ignoré en production.
