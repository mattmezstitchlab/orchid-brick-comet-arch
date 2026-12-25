# Comparatif — consolidation AIME® Wedding

Lecture seule des archives fournies, avant écriture du produit unique. Les originaux n’ont pas été modifiés.

## Archives

| | AIME Universal Composition Engine | AIME Wedding |
|---|---|---|
| Volume | ~435 fichiers, moteur universel, laboratoire, manifeste, wedding comme univers | ~78 fichiers, produit mariage |
| Architecture | Vite + React 19, React Router déclaré mais navigation historique maison, Supabase, build à scripts multiples | Vite + React 19, routeur par fragment, API `/api/memoire` et `/api/liens` Supabase |
| Ce qui fonctionne vraiment | Composition d’espaces, manifeste, navigation, capsule, si les API et le CSS publiés répondent | Douze instruments, convergence, placement, neuf supports, permissions — **à condition du backend** |
| Ce qui est démonstration | 264 formules, registre chromatique 1 024, espaces génériques | Mémoire initiale, aperçus de rôle, laboratoire |
| Manques pour un produit autonome | Verrou RLS signalé, univers hors mariage, dépendances distantes | CSS et police souvent publiés à part, images absentes du zip, pas de Design System importé (`theme.css` non branché) |

## Décision

**Noyau métier : Wedding.** C’est le seul où une modification d’invité, de date ou de table a une règle explicite, un impact lisible et des supports régénérés.

**Identité et récit : Composition Engine.** Rosace, dégradé nacré, CTA (texte à gauche, pastille à droite), manifeste « Tout commence par un lien. », capsule AI + ME, méga-menus.

**Non repris dans l’interface des mariés :** Laboratoire, espaces génériques, Supabase, formules non opérationnelles. Ils restent décrits au référentiel.

Le produit neuf ne juxtapose pas les deux applications. Il réécrit une coquille TanStack et **réutilise les modules** `model`, `convergence`, `composition`, `dial`, `drawings`, `seat-map`, `grid`, `chromatic`, `privacy`.
