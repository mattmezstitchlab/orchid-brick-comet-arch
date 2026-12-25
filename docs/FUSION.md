# Fusion AIME Wedding — identité du site et Agentic OS

Date des essais : 25 décembre 2026. Aucun déploiement. Aucune écriture sur GitHub.

## Principe retenu

Le site éditorial (accueil, manifeste, Outfit, rosace de marque, thèmes, accessibilité, capsule de découverte) reste la porte d’entrée.

`/mariage` ouvre l’application copiée depuis l’archive Radial Agentic OS, moteurs compris, sans les réécrire. Le chrome du site (en-tête, pied, capsule de découverte) n’est pas affiché en même temps que l’application, pour ne pas superposer deux navigations et deux capsules.

Les liens Accueil et Manifeste restent dans l’application. Studio, site des mariés et coffre restent accessibles depuis le menu du site. La liste des anciens instruments a été retirée de ce menu : l’organisation passe par les douze agents.

## Moteurs conservés tels quels

Genesis, jumeau numérique (`consequenceSimulator`), Convergence, Autopilot, Synapse, orchestrateur, formules, mémoire collective, calculs, moteur temporel, rosace.

Présents dans l’archive, donc conservés :

- 12 agents : Planning, Invités, Placement, Budget, Cagnotte, Prestataires, Contrats, Logistique, Musique, Communication, Souvenirs, Sécurité.
- 17 capacités élémentaires dans `CAPABILITY_REGISTRY`, plus les capacités transverses déjà décrites dans le même fichier.
- 9 formules dans `initialFormulas.ts`.

Les 264 formules d’une archive plus ancienne ne sont pas dans ce ZIP. Elles n’ont pas été inventées.

## Intelligence distante

Express et `@google/genai` ne sont pas embarqués. Aucune clé n’est lue dans le navigateur.

Sans réponse de `/api/ai/intent`, l’intention est planifiée localement à partir du registre de capacités et marquée « Plan déterministe local ». Ce n’est pas présenté comme un appel Gemini. Les paiements, signatures et envois restent des capacités « à connecter » ou soumises à validation.

## Sauvegarde

Le JSON clair existant est conservé. L’export `.aime` ajoute une enveloppe AES-GCM (PBKDF2, phrase secrète non stockée). Ce n’est pas le coffre éditorial `aime-vault-v1`.

## Essais réellement exécutés

Commande : `node --test scripts/run-fusion-tests.mjs`

Résultat : 7 tests, 7 réussites, 0 échec.

| Essai | Résultat observé |
|---|---|
| Mariage vierge | 0 invité, 0 prestataire, 0 contrat, champs manquants signalés, 0 appel IA |
| Genesis | scénarios économique, équilibre, expérience ; `aiCallsCount` 0 ; plafond 25 000 € respecté sur le jeu d’essai |
| Invité | +1 confirmé, puis annulation ; le traiteur est recalculé sur les confirmés restants ; le scénario `guest_cancels` s’applique |
| Cérémonie | la séquence `e4` est décalée de 120 minutes ; Convergence `ceremony_delay_120` renvoie `aiCallsCount` 0 et mobilise Planning |
| Prestataires | deux prestataires passés en retard ; Convergence `two_vendors_unavailable` produit des solutions ou des impossibilités, toujours à 0 appel IA |
| Autopilot | le second passage de la clé `fusion-once` sort `deduplicated` et ne modifie pas le mariage |
| Mémoire | une origine `gemini` ne peut pas écraser un fait `validated` ; l’export JSON se relit ; une clé d’événement répétée est ignorée |
| Sans clé | `planIntentLocally` renvoie `mode: deterministic` ; une archive `.aime` se rouvre avec la bonne phrase et échoue avec une mauvaise |

`npx tsc --noEmit` : 0 erreur.

Navigateur (Playwright, serveur local déjà lancé sur le port 8080) :

- `/`, `/manifeste`, `/mariage` répondent 200.
- `/mariage` en 1440×900 et 390×844 : aucun `pageerror`, aucun message console `error`, pas de défilement horizontal.
- Les douze agents sont dans le texte affiché. La capsule AI / + / ME est dans le viewport aux deux largeurs.
- Le bouton « Explorer mon mariage » est présent sur l’accueil.

Aucune compilation de production `npm run build` n’a été relancée pendant cette fusion. Le contrôle de types et le serveur de développement ont été utilisés.

## Limites

- Pas de Worker, D1, R2 ni Durable Object branchés.
- Les rôles du site restent une simulation. Ils ne sont pas une authentification.
- Les anciens écrans `/instrument/…` existent encore, ils ne sont plus dans le menu public.
- La capsule de découverte et la capsule de l’application sont deux composants. Un seul est monté à la fois.
- Les connecteurs e-mail, paiement et signature restent non connectés. Les libellés le disent.
