# AIME® — expérience maître

25 décembre 2026. Aucun déploiement. Les moteurs n’ont pas été réécrits.

## Ce qui change pour la personne

- La page d’accueil raconte neuf temps : la vie, la capsule, l’intention, les capsules, le lien, la simulation, ME, le portable, le commencement.
- Seul le mariage est opérationnel. Famille, fête, documents et projets sont marqués « pas encore disponible ».
- Les routes `/`, `/application`, `/manifeste` et `/design-system` existent. `/mariage` ouvre la même application.
- Un seul en-tête. Une notice imprimable. Les pages publiques défilent. Seule l’application est verrouillée en hauteur.
- Les mots visibles : Calendrier, Plan de table, Messages, Suivi automatique, Créer mon projet, Voir aussi, À vous de choisir.

## Ce qui n’a pas été fait

- Aucune photographie n’a été intégrée : les images de référence ne sont pas des fichiers dont les droits sont établis.
- Pas de second moteur pour la famille ou les projets.
- Pas de promesse USB, de synchronisation, ni de conformité WCAG mesurée.
- Le calcul « +20 personnes = 2 900 € » reprend le tarif de démonstration (145 €). Ce n’est pas une écriture dans le mariage.

## Vérifications réellement exécutées

| Essai | Résultat |
|---|---|
| `tsc --noEmit` | 0 erreur |
| `npm test` | 59 tests, 59 réussites |
| Moteurs mariage (`src/lib/wedding/*.test.ts`) | 11 réussites |
| Fusion (`scripts/run-fusion-tests.mjs`) | 7 réussites |
| Mots visibles | 1 réussite |
| `/` 1440 | 200, hauteur 6362 px, défilement libre |
| `/` 390 | 200, défilement libre |
| `/application` | 200, hauteur verrouillée à l’écran, aucune erreur |
| `/design-system` | 200, défilement 2133 px |
| `/manifeste` | 200, défilement 5551 px |

Non vérifié : impression papier réelle, clavier sur les douze instruments un par un, contraste mesuré WCAG.
