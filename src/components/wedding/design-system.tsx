import { INSTRUMENT_WORDS } from "@/lib/wedding/words";
import { DocumentShell } from "./document-shell";
import { CTA, Rosette } from "./ui";

const colors = [
  ["Architecture", "#61E9C8"],
  ["Intelligente", "#50BFFF"],
  ["Mémoire", "#B5A2FF"],
  ["Ensemble", "#F68BC9"],
];

export function DesignSystem() {
  return (
    <DocumentShell kicker="AIME® · SYSTÈME" title="Ce que l’on voit." version="1.0 RC1" date="25 décembre 2026">
      <section>
        <h2>L’identité</h2>
        <p>Une rosace. Une capsule. Une typographie, Outfit. Peu de bordures. Les mots du quotidien.</p>
        <Rosette id="hero-rosette" className="is-foot" />
      </section>
      <section>
        <h2>Les quatre couleurs</h2>
        <ul className="aw-swatches">
          {colors.map(([name, hex]) => (
            <li key={hex}><i style={{ background: hex }} /><span>{name}</span><b>{hex}</b></li>
          ))}
        </ul>
        <p>Une couleur ne porte jamais une information seule. Un mot l’accompagne.</p>
      </section>
      <section>
        <h2>La capsule</h2>
        <p>AI comprend. Le signe + crée. ME retrouve. La même capsule, sur le site et dans l’application.</p>
      </section>
      <section>
        <h2>Les douze lectures du mariage</h2>
        <ol className="aw-words">
          {INSTRUMENT_WORDS.map(([name, line]) => (
            <li key={name}><strong>{name}</strong><span>{line}</span></li>
          ))}
        </ol>
      </section>
      <section>
        <h2>Ce qui fonctionne aujourd’hui</h2>
        <p>Le mariage est l’univers opérationnel. La famille et les projets personnels sont une vision, pas une seconde application.</p>
        <CTA href="/application">Ouvrir l’application</CTA>
      </section>
    </DocumentShell>
  );
}
