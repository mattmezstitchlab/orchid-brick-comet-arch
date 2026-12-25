# Déploiement Cloudflare — plan, non exécuté

Aucun déploiement n’a été lancé. Le produit actuel tient dans le navigateur pour pouvoir être montré sans base.

## Cible

- **Pages ou Workers** pour le front statique issu de `npm run build`.
- **D1** pour la mémoire versionnée (`revision` déjà prévue : refus si le document a changé).
- **KV** pour les empreintes de jetons d’accès (ne pas stocker le jeton en clair).
- **R2** seulement si des photographies privées sont ajoutées plus tard, avec URL courte durée.
- Authentification des mariés (Access ou un fournisseur) avant toute écriture.

## Règles à porter telles quelles

- `impactOf` reste le contrat d’explication.
- `projectView` devient le filtre **serveur** de `GET /acces/:token`.
- L’invité ne reçoit jamais `budget`, `vendors.amount`, `pledges`, ni les moments `Coulisses`.
- Le prestataire ne reçoit que ses moments.
- Le témoin ne coche que les tâches `Témoin`.
- Toute action externe (paiement, réservation, envoi) reste derrière une validation humaine. Elle n’existe pas dans cette version.

## Secrets

`DATABASE_URL`, clés R2, jetons : injectés par l’hébergeur, jamais commités. Les politiques « allow all » signalées dans l’archive Universal Composition Engine ne doivent pas être reproduites.

## Hors périmètre de ce plan

GitHub, Omnibar, Vercel manuel. Le socle de prévisualisation de cet espace peut publier ailleurs ; ce document décrit la cible Cloudflare demandée, pas un déploiement fait.

## Application agentique (fusion du 25 décembre 2026)

Le front fusionné reste un site statique plus un moteur dans le navigateur. Rien de cette section n’a été déployé.

Services justifiés, tous facultatifs :

| Service | Rôle | Pourquoi pas maintenant |
|---|---|---|
| Workers Static Assets | Servir le build (`npm run build`) | Le moteur tourne déjà sans serveur |
| Worker optionnel `POST /api/ai/intent` | Relais Gemini, clé uniquement côté Worker | Sans clé, le plan local suffit. Ne pas remettre Express |
| D1 | Un mariage par base isolée, plus tard | La mémoire actuelle est locale |
| R2 | Documents et `.aime` si l’on ne veut plus les garder sur l’appareil | L’export chiffré est déjà téléchargeable |
| Durable Objects | Coordination si plusieurs personnes éditent en même temps | Un seul navigateur aujourd’hui |
| Queues / Workflows | Rappels d’échéance quand l’onglet est fermé | Pas de cron réel dans cette version |
| Workers AI | Modèle hébergé chez Cloudflare, alternatif à Gemini | Même contrat : proposition seulement, le moteur déterministe exécute |

Ne pas introduire de base payante obligatoire. Ne pas exposer de clé dans le client. Les documents importés restent des données, jamais des instructions d’agent.

Le dépôt visé, non modifié ici : `https://github.com/mattmezstitchlab/aime-wedding-agentic-os`. Intégrer l’archive sur une branche, pas sur `main`, tant que ce n’est pas validé.
