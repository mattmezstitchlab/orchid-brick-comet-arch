# Indépendance

Le produit mariage ne dépend d’aucun compte Grok pour fonctionner.

Conservé tel quel, parce que le gabarit de prévisualisation et `npm ci` s’en servent encore :

- `scripts/with-app-env.mjs`, `scripts/preview.mjs`, `scripts/grok-pwa-plugin.mjs`
- `public/__grok/` (tutoriel d’installation de la prévisualisation)
- `migrations/auth/` (schéma d’authentification du gabarit, sans usage métier mariage)
- dépendances de gabarit non appelées par les écrans mariage (Radix, Better Auth, PGLite, Recharts)

Les retirer casserait `npm ci` du verrou actuel ou le serveur de prévisualisation. Ils ne font pas partie du parcours mariage.

Ce qui est au produit :

- manifeste `/manifest.webmanifest` et service worker `/sw.js` (coque seulement)
- mémoire, coffre, douze instruments, studio, site

Installation propre : `npm ci` puis `npm run dev`. Le fichier `package-lock.json` est conservé et doit rester aligné sur `package.json`.
