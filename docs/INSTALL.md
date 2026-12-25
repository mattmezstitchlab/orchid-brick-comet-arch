# Installation

Prérequis : Node 22.

```
npm install
npm run dev
```

Le serveur de développement écoute sur le port prévu par le script `dev`.

Vérifications :

```
npm run typecheck
npm run build
node --experimental-strip-types --test src/lib/wedding/domain.test.ts
```

Aucun secret n’est requis pour la démonstration. Ne pas créer de fichier `.env` dans ce dépôt.
