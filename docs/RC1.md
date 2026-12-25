# AIME® Wedding 1.0 RC1 — rapport de consolidation

Date : 25 décembre 2026. Aucun déploiement. Le dépôt GitHub n’a pas été modifié.
Dépôt visé, non écrit : https://github.com/mattmezstitchlab/aime-wedding-agentic-os

## Ce qui a changé, sans toucher aux moteurs

- Un seul en-tête, celui de l’accueil : rosace, AIME®, Manifeste, thème, accessibilité, menu. Sur l’application, « Mon mariage » est l’état courant.
- Capsule officielle AI · rosace · ME, sur le site et dans l’application. La rosace centrale ouvre la composition.
- Les scénarios A, B et C ne sont plus dans l’en-tête. Ils sont dans la simulation (capsule AI, et la vue linéaire).
- Les douze intitulés de la rosace sont plus grands et plus contrastés. Les rayons, les angles et les orbites n’ont pas changé.
- Le thème clair/sombre de l’en-tête commande aussi l’application.
- `wrangler.jsonc` : nom `aime-wedding-agentic-os`, `compatibility_date` 2026-12-17, dossier `dist`, repli SPA.
- Archive `.aime` versionnée (`version: 1`, produit `AIME Wedding 1.0 RC1`, date). Le contenu est chiffré AES-GCM. Le nom du couple n’apparaît pas dans l’enveloppe.

## Essais réellement exécutés

| Essai | Résultat |
|---|---|
| `npx tsc --noEmit` | 0 erreur |
| `node --test scripts/run-fusion-tests.mjs` | 7 tests, 7 réussites |
| Mariage vierge | 0 invité, 0 prestataire, 0 contrat |
| Genesis | 3 scénarios, 0 appel distant |
| Invité | ajout, annulation, traiteur recalculé |
| Cérémonie +120 min | Convergence locale |
| Deux prestataires en retard | Convergence locale |
| Autopilot | second passage `deduplicated` |
| Mémoire | un fait validé n’est pas écrasé |
| `.aime` | version 1, AES-GCM, nom absent du fichier, restauration OK, mauvaise phrase refusée |
| `npm run build` sans clé API | succès. `DATABASE_URL` absent : migration ignorée, comme prévu |

## Déploiement Cloudflare — non exécuté

1. `npm ci`
2. `npm run build` (aucune clé requise)
3. Vérifier que `dist/index.html` et `dist/assets` existent
4. `npx wrangler deploy` depuis ce dossier, sur une branche de prévisualisation
5. Ne pas publier sur le domaine principal avant validation

`wrangler.jsonc` sert les fichiers de `dist`. Une route inconnue renvoie `index.html` (`not_found_handling: single-page-application`). Gemini, D1, R2 et Durable Objects restent facultatifs et non branchés.

## Limites

- Le build principal reste celui de TanStack Start (sortie `.vercel/output`). `dist` est la copie statique préparée pour Cloudflare.
- Les rôles du site restent une simulation.
- Les 264 formules absentes de l’archive d’origine n’ont pas été inventées. Neuf formules et dix-sept capacités élémentaires sont conservées.
- Les connecteurs e-mail, paiement et signature restent non connectés.
