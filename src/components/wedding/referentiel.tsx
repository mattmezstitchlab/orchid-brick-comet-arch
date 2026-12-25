export function Referentiel() {
  return (
    <div className="aw-page aw-doc">
      <p className="aw-kicker">Référentiel · hors navigation des mariés</p>
      <h1>D’où vient ce produit.</h1>
      <p>Deux archives ont été lues avant d’écrire. Aucune n’a été déployée. Le détail est dans les documents du projet : comparatif, matrice, architecture, installation, Cloudflare.</p>
      <h2>Choix d’architecture</h2>
      <p>Le noyau retenu est celui d’AIME Wedding : mémoire unique, douze instruments, convergence explicite, placement par identifiants, neuf compositions, projection par rôle. L’Universal Composition Engine apportait le manifeste, la rosace, le dégradé nacré, la capsule et les méga-menus, mais aussi un laboratoire, Supabase et des univers hors mariage. Ils ne sont pas dans la navigation publique.</p>
      <h2>Opérationnel ici</h2>
      <ul>
        <li>Mémoire locale, revue des conséquences, journal, import et export JSON.</li>
        <li>Coffre local AES-GCM (kind vault) : la phrase déverrouille cet appareil et n’est pas stockée. L’export .aime.json (kind file) est une copie à emporter, distincte du coffre.</li>
        <li>Application installable : manifeste autonome, mode standalone, zones de sécurité. Le cache hors ligne ne garde que la coque, jamais la mémoire. Ce n’est pas une application native.</li>
        <li>Cadran 24 h / 144 pas, déplacements de dix minutes après confirmation. Face 200 × 200, anneaux 8 à 15, marqueurs pleins, nacré officiel.</li>
        <li>Douze lectures branchées sur les mêmes chiffres.</li>
        <li>Studio : neuf HTML générés depuis la mémoire, seize familles de grille, accent choisi dans les 1 024 couleurs officielles si le contraste tient.</li>
        <li>Vingt-quatre instruments radiaux officiels : tracés réels, utilisés comme signature des supports. Les douze instruments du mariage restent les lectures éditables.</li>
        <li>Accès invité, témoin, prestataire, organisateur : projection sans budget.</li>
      </ul>
      <h2>Non connecté — ne pas le présenter comme fait</h2>
      <ul>
        <li>Compte distant, base Cloudflare, domaine par couple.</li>
        <li>Paiement, réservation, envoi de messages, signature.</li>
        <li>Modèle d’intelligence distant. AI suit des règles de mots-clés.</li>
        <li>Les 264 formules : le script #aime-formula-registry et lib/aime-reference.json sont absents des deux archives. Rien n’a été inventé. Même présentes, la source les marque « innovation proposée — non opérationnelle ».</li>
        <li>Onze supports éditoriaux : l’archive Wedding n’en compose que neuf. Les « onze vues » du document d’intégration sont les onze lectures radiales autour du Jour J, déjà dans les douze instruments.</li>
        <li>Photographies : absentes des archives sous une licence transportable. Aucun portrait n’a été inventé.</li>
        <li>Police Outfit : le WOFF2 annoncé n’est pas dans les ZIP. L’interface la demande à Google Fonts. Elle n’est pas embarquée.</li>
      </ul>
      <h2>Provenance courte</h2>
      <table>
        <thead><tr><th>Pièce</th><th>Source</th><th>Pourquoi</th></tr></thead>
        <tbody>
          <tr><td>Mémoire, convergence, placement</td><td>AIME Wedding</td><td>Seule chaîne testable de bout en bout</td></tr>
          <tr><td>Cadran et tracés radiaux</td><td>AIME Wedding, extrait du radial publié</td><td>144 graduations et données réelles</td></tr>
          <tr><td>Neuf supports</td><td>AIME Wedding, composition.ts</td><td>Même compositeur pour l’écran et le fichier</td></tr>
          <tr><td>Rosace, sprite, nacré, CTA</td><td>Favicon officiel commun</td><td>Ne pas redessiner la marque</td></tr>
          <tr><td>Manifeste</td><td>Universal Composition Engine</td><td>Récit le plus abouti, réécrit pour le mariage</td></tr>
          <tr><td>Navigation Imaginer → Transmettre</td><td>Parcours Wedding, extraits du menu Univers</td><td>Le mariage devient le premier niveau</td></tr>
          <tr><td>Laboratoire, espaces, Supabase</td><td>Non repris dans l’interface</td><td>Hors produit mariage, dépendances non reproductibles</td></tr>
        </tbody>
      </table>
    </div>
  );
}
