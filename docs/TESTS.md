# Tests exécutés dans cette consolidation

Session du 24 décembre 2026.

| Commande | Résultat |
|---|---|
| `node --experimental-strip-types --test src/lib/wedding/domain.test.ts src/lib/wedding/engines.test.ts` | 8 réussis, 0 échec. Ajout V2 : 1 024 hex uniques et coordonnées OKLCH égales au registre, 16 grilles tracées, 24 SVG radiaux officiels |
| `npm run typecheck` | succès |
| `npm run build` | succès |
| `@tanstack/react-start` | 1.170.1 (au-dessus de 1.168.60) |
| Fumée navigateur accueil, build de production `http://127.0.0.1:8081/`, 1280 et 390 | statut 200, console propre, aucune erreur de page, pas de défilement horizontal, aucune divergence avec la fumée de développement |
| Parcours production `/`, `/manifeste`, `/imaginer`, `/mariage`, `/instrument/jour-j/`, `/studio`, `/studio/faire-part`, `/transmettre`, `/site`, `/referentiel`, `/acces/demo` | statut 200, titre de page présent, un `h1` par écran, aucune erreur de page |
| Clic « Mon mariage » puis « Jour J » (navigation client, production) | `/mariage` puis `/instrument/jour-j`, aucun erreur |

Non rejoués : les 14 tests HTTP de l’archive Wedding (ils visaient Supabase / un dépôt en RAM). Non revendiqué : certification WCAG, lecteur d’écran, contraste mesuré sur chaque pixel de cadran. La carte de partage `public/og.jpg` n’a pas été produite : la carte par défaut de la plateforme reste en place.

## 25 décembre 2026 — finalisation

| Commande | Résultat |
|---|---|
| `tsc --noEmit` | succès, 0 erreur |
| `node --experimental-strip-types --test` domain + engines + vault | 10 réussis, 0 échec. Le coffre `kind: vault` ne s’ouvre pas comme un export `kind: file`, et l’inverse non plus. Le Jour J compte 144 `data-graduation` |
| Balayage Playwright, serveur de développement `http://127.0.0.1:8080` | largeurs 320, 375, 390, 430, 768, 1024, 1440. Pages `/`, `/manifeste`, `/mariage`, `/instrument/jour-j`, `/instrument/budget`, `/studio`, `/site`, `/transmettre`, `/referentiel`. Aucun défilement horizontal. La capsule ne recouvrait pas une action visible dans le viewport |
| Bouton d’orbite à 1440 | nom accessible « Jour J » (pictogramme et intitulé dans le même bouton), zone 96 × 96 |
| Thème sombre | captures 390 et activation `data-aime-theme=dark` sur `/mariage`. Pas de mesure de contraste par pixel |

Non exécuté cette session : `npm run build`, parcours clavier complet de chaque instrument, zoom navigateur, lecture d’écran, `npm ci` (le `package.json` et le `package-lock.json` n’ont pas été modifiés). Les scripts de prévisualisation Grok et `migrations/auth` restent, documentés dans `docs/INDEPENDANCE.md`, parce que les retirer casserait l’installation verrouillée. GitHub, Cloudflare et le domaine n’ont pas été touchés.
