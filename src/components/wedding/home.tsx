import { CTA, Go, Rosette } from "./ui";

const intentions = [
  ["Nous allons nous marier.", "C’est l’univers qui fonctionne aujourd’hui.", "/application", true],
  ["Je prépare une fête.", "Même geste, plus tard. Pas encore une application.", "", false],
  ["Je veux organiser mes documents.", "Une intention. Pas un classeur séparé.", "", false],
  ["Je souhaite transmettre mes souvenirs.", "La mémoire se prépare dans le mariage, pour l’instant.", "/transmettre", true],
  ["Je veux créer un projet.", "Créer un mariage, depuis l’application.", "/application", true],
] as const;

export function Home() {
  return (
    <div className="vx">
      <section className="vx-hero">
        <div className="vx-dusk" aria-hidden="true">
          <Rosette id="hero-rosette" className="vx-hero-rose" />
        </div>
        <div className="vx-hero-copy">
          <p className="vx-brand">AIME®</p>
          <h1>La vie. Ensemble.</h1>
          <p>Votre intelligence. Votre mémoire. Votre liberté.</p>
        </div>
      </section>

      <section className="vx-night vx-command">
        <div className="vx-capsule" aria-label="Capsule AI, création et ME">
          <span>AI</span>
          <span className="vx-orb"><Rosette id="ai-rosette" className="is-orb" /><b>+</b></span>
          <span>ME</span>
        </div>
        <h2>Une commande. Toutes les générations.</h2>
        <ul className="vx-trio">
          <li><strong>AI</strong><span>Comprendre</span></li>
          <li><strong>+</strong><span>Créer</span></li>
          <li><strong>ME</strong><span>Retrouver</span></li>
        </ul>
        <p>AI demande et anticipe. Le signe + ajoute et compose. ME garde et décide qui voit quoi. La capsule en bas de l’écran est celle qui agit.</p>
      </section>

      <section className="vx-day">
        <p className="aw-kicker">Tout commence par vous</p>
        <h2>Dites ce qui arrive.</h2>
        <ul className="vx-intents">
          {intentions.map(([title, note, href, live]) => (
            <li key={title}>
              {live && href ? (
                <Go href={href}><strong>{title}</strong><small>{note}</small></Go>
              ) : (
                <div><strong>{title}</strong><small>{note}</small><em>Vision · pas encore disponible</em></div>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="vx-night">
        <h2>À chaque moment de la vie, sa capsule.</h2>
        <ul className="vx-worlds">
          <li>
            <p><b>AI</b> <i /> <b>ME</b></p>
            <h3>Mariage</h3>
            <span>Mariés · Invités · Prestataires</span>
            <CTA href="/application" compact>Ouvrir</CTA>
          </li>
          <li>
            <p><b>AI</b> <i /> <b>ME</b></p>
            <h3>Famille</h3>
            <span>Enfants · Parents · Grands-parents</span>
            <em>Vision · pas encore disponible</em>
          </li>
          <li>
            <p><b>AI</b> <i /> <b>ME</b></p>
            <h3>Projets</h3>
            <span>Projets · Documents · Souvenirs</span>
            <em>Vision · pas encore disponible</em>
          </li>
        </ul>
      </section>

      <section className="vx-day vx-link">
        <div>
          <p className="aw-kicker">Tout devient lié</p>
          <h2>Une décision en entraîne d’autres.</h2>
          <p>Dans le mariage de démonstration, le repas est de 145 € par personne confirmée. Ajouter des invités change le repas, les places et les prestataires. Rien n’est écrit tant que vous ne validez pas.</p>
          <CTA href="/application">Voir la rosace</CTA>
        </div>
        <div className="vx-rose-stage" aria-hidden="true">
          <Rosette id="hero-rosette" />
        </div>
      </section>

      <section className="vx-duskband">
        <p className="aw-kicker">Imaginez avant de décider</p>
        <h2>Et si 20 personnes supplémentaires venaient ?</h2>
        <p>Vingt personnes de plus, au tarif de la démonstration, c’est 2 900 € de plus pour le repas. Les places et les prestataires suivent. Vous voyez les conséquences. Vous choisissez. Aucune modification réelle sans votre accord.</p>
        <CTA href="/application">Essayer dans l’application</CTA>
      </section>

      <section className="vx-day">
        <p className="aw-kicker">Ce qui vous appartient</p>
        <h2>ME garde ce qui est à vous.</h2>
        <p>Vos projets, vos décisions, vos préférences. La sauvegarde .aime est un fichier chiffré. Sans votre phrase secrète, personne ne le lit. Ce n’est pas un compte obligatoire.</p>
        <Go href="/transmettre" className="aw-textlink">Ouvrir ma sauvegarde</Go>
      </section>

      <section className="vx-night">
        <p className="aw-kicker">Avec vous. Partout · vision</p>
        <h2>Une capsule que l’on emporte.</h2>
        <p>Plus tard, la même capsule pourrait voyager entre un ordinateur, un téléphone et une clé. Aujourd’hui, elle vit dans ce navigateur, et dans le fichier .aime que vous emportez vous-même.</p>
        <p className="vx-aside">Pas de lancement automatique. Pas de synchronisation. Pas d’exécution hors tension.</p>
      </section>

      <section className="vx-diptych" aria-label="Mémoire et transmission">
        <div className="vx-panel is-album">
          <Rosette id="rosette" />
          <p>Retrouver.</p>
        </div>
        <div className="vx-panel is-hands">
          <Rosette id="ai-rosette" />
          <p>Transmettre.</p>
        </div>
      </section>

      <section className="vx-end">
        <h2>Conçu pour la vie.</h2>
        <p>Pas pour les informaticiens.</p>
        <div className="vx-capsule" aria-hidden="true">
          <span>AI</span>
          <span className="vx-orb"><Rosette id="ai-rosette" className="is-orb" /><b>+</b></span>
          <span>ME</span>
        </div>
        <CTA href="/application">Ouvrir l’application</CTA>
      </section>
    </div>
  );
}
