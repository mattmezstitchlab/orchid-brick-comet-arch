# Capacités — consolidation V2

Lecture des archives d’origine, sans modification de ces ZIP. Rien n’a été inventé pour combler un trou.

| Capacité demandée | Dans les archives | Dans le produit | Exécutable |
|---|---|---|---|
| 1 024 couleurs | `sources/v10/AIME-Couleurs-1024.json` (Universal) + réduction OKLCH `lib/v10-color-engine.js` | Registre copié, recherche d’accent dans le Studio, refus si contraste < 4,5:1 sur le papier | Oui, comme accent. Pas un nuancier de menu. Aucune correspondance textile. |
| 16 familles de grilles | Noms dans `src/lib/grid-system.ts` (Universal), tracés dans `heritage/grid.ts` (Wedding) | Les seize grammaires sont sélectionnables dans le Studio et dessinent la signature du papier | Oui |
| 24 instruments radiaux officiels | `lib/official-radial.js` | `concept(0…23)` produit un SVG. Neuf supports en portent un en signature. Les douze instruments du mariage restent les lectures éditables | Tracés oui. Ce ne sont pas vingt-quatre éditeurs de données. |
| 264 formules | Absentes. Le script `#aime-formula-registry` et `lib/aime-reference.json` ne sont pas dans les ZIP. Les documents sources disent « innovation proposée — non opérationnelle » | Non branchées | Non |
| 11 supports éditoriaux | Wedding compose **neuf** supports dans `composition.ts`. « Onze vues » désigne les lectures autour du Jour J, pas deux papiers de plus | Neuf supports, aperçu = export | Neuf oui. Dixième et onzième : absents, non inventés |
| Convergence | `src/lib/convergence.ts` (Wedding) est le moteur le plus avancé **pour le mariage**. Le résolveur d’espaces universel dépend du registre de formules manquant | Revue des conséquences avant écriture : identité, palette, budget, invités, programme | Oui, localement |

## Navigation

Cinq menus (Imaginer, Composer, Organiser, Vivre, Transmettre) retirés de l’en-tête.

Deux expériences : **Le manifeste** (découvrir) et **Mon mariage** (utiliser, pastille nacrée).

La capsule AI + ME reste. Le référentiel reste dans le pied. Studio, site, accès et les douze instruments sont des actions de contexte, plus une feuille sur petit écran.

## Ce qui n’est pas une opération réelle

Rôles invité, témoin, prestataire, organisateur : projection locale, pas une permission serveur.

Paiements, réservations, envois, agents distants : non connectés.

Chiffrement `.aime` : AES-GCM dans le navigateur, phrase secrète, pas un coffre distant.

## Ressources non embarquées

Outfit WOFF2 annoncé, absent des ZIP. Photographies sous droits vérifiés : absentes. Aucun visuel de remplacement.
