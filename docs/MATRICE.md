# Matrice de provenance

| Composant | Provenance | Raison |
|---|---|---|
| Modèle `Memory`, calculs, import | Wedding `model.ts` | Contrat déjà vérifié par les tests d’archive |
| `impactOf`, `instrumentStats` | Wedding `convergence.ts` | Seule convergence explicite et réversible avant écriture |
| `seatMap` | Wedding `seat-map.js` | Une place confirmée, une table, partagée par le papier et l’écran |
| `buildComposition`, neuf formats | Wedding `composition.ts` + `edition-paper.css` | Génération réelle, pas une maquette |
| Cadran 24×144 | Wedding `dial.ts` | Géométrie d’origine conservée ; opacité des graduations relevée pour le contraste |
| Onze autres tracés | Wedding `instrument-drawings.js` | Liaisons `data-record` sur les vraies fiches |
| Grille et contraste | Wedding `grid.ts`, `chromatic.ts` | Outils de studio, pas un nuancier fictif de 1 024 |
| Coffret chiffré | Wedding `privacy.js` | AES-GCM local, phrase ≥ 14 |
| Sprite, rosace, pictogrammes | `favicon.svg`, `heritage/*.svg` | Ressources officielles, non redessinées |
| CTA nacré | Wedding `official-integration.css` (règle `.v10-discover`) | Texte à gauche, pastille à droite |
| Jetons jour/nuit | Heritage `theme.css`, réécrits dans `styles.css` | Une seule source, le fichier d’origine n’était pas importé |
| Manifeste | UCE `wedding-manifest-content.ts` | Récit le plus complet, chapitres réécrits en composants |
| Parcours Imaginer → Transmettre | Wedding `Navigation.tsx` | Étaient enfouis sous « Univers » ; devenus premier niveau |
| Capsule AI + ME | Les deux | Même geste ; AI limitée à des règles locales, dites comme telles |
| Navigation Laboratoire | UCE | Retirée du public ; patrimoine au référentiel |
| API Supabase | Les deux | Non reproductible sans secrets ; remplacée par la mémoire de l’appareil |
| Photographies Pexels citées | UCE (références seulement) | Fichiers absents des zips ; non retéléchargées |
