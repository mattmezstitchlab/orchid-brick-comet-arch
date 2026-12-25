# Architecture — AIME® Wedding

## Principe

Une mémoire. Douze lectures. Neuf expressions. Les écritures importantes passent par `impactOf` avant d’être gardées.

```
intention → mémoire → impactOf → accord → localStorage
                ↘ instruments, studio, site, accès filtrés
```

## Dossiers

- `src/lib/wedding/` — domaine, sans React sauf `store.tsx`
- `src/components/wedding/` — coquille, pupitre, studio, accès
- `src/routes/` — une route par parcours
- `src/styles.css` — jetons uniques
- `public/sprite.svg` — pictogrammes officiels (le favicon d’onglet peut différer)
- `docs/` — comparatif, matrice, installation, Cloudflare

## Persistance

Clés locales : `aime-wedding-memory-v1`, `aime-wedding-links-v1`, `aime-wedding-meta-v1`, `aime-engine-theme`, `aime-reading`.

La démonstration Camille & Gabriel est en code. La première écriture la marque personnelle. « Revenir à la démonstration » efface ces clés.

## Permissions

`projectView` est la seule forme qu’un accès non marié a le droit d’afficher. Ce contrôle est dans l’interface. Il ne remplace pas une autorisation serveur : sur cet appareil, la mémoire complète reste dans le stockage local. À ne pas utiliser avec de vraies données personnelles tant que Cloudflare (ou équivalent) ne filtre pas côté serveur.

## Ce qui n’écrit pas tout seul

Paiement, réservation, e-mail, modèle distant. La capsule AI ne fait que proposer une route à partir de mots-clés.
