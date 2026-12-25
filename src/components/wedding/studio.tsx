import { useEffect, useMemo, useState } from "react";
import { buildComposition, copies, specs } from "@/lib/wedding/composition";
import { editorialDefault } from "@/lib/wedding/composition";
import { colorRegistry, contrast, searchColors } from "@/lib/wedding/chromatic";
import { themeColors } from "@/lib/wedding/model";
import { gridFamilies } from "@/lib/wedding/grid";
import { useWedding } from "@/lib/wedding/store";
import editionCSS from "@/styles/edition-paper.css?raw";
import { Go } from "./ui";

const kinds = Object.keys(specs);

export function Studio({ initial = "" }: { initial?: string }) {
  const { memory, save, ready } = useWedding();
  const [kind, setKind] = useState(kinds.includes(initial) ? initial : "invitation");
  const [page, setPage] = useState(0);
  const [draft, setDraft] = useState(memory.identity.dedication);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [hue, setHue] = useState("");
  const [mobile, setMobile] = useState(false);
  const spec = specs[kind]!;
  const built = useMemo(() => (ready ? buildComposition(memory, kind) : null), [ready, memory, kind]);
  const ed = memory.identity.editorial || editorialDefault(memory.identity.palette);
  useEffect(() => { setDraft(memory.identity.dedication); }, [memory.identity.dedication]);

  async function patch(partial: Partial<typeof memory.identity>, action: string) {
    setErr("");
    setBusy(true);
    try {
      await save({ ...memory, identity: { ...memory.identity, ...partial } }, action);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function download() {
    if (!built) return;
    const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${spec.title}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600&display=swap"><style>body{margin:0;background:#f3f1ea}${editionCSS}</style></head><body><main>${built.pages.map((s) => `<div class="aime-edition">${s}</div>`).join("")}</main></body></html>`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    a.download = `aime-${kind}.html`;
    a.click();
  }

  return (
    <div className="aw-page">
      <p className="aw-kicker">Studio · composition réelle</p>
      <h1>Une signature. Neuf expressions.</h1>
      <p className="aw-lead">Les aperçus ci-dessous sont générés par le même compositeur que le fichier téléchargé. Ce n’est pas une maquette. L’export HTML n’embarque pas encore la police Outfit : il la demande à Google Fonts, et reste un instantané.</p>
      <div className="aw-studio">
        <form className="aw-form" onSubmit={(e) => e.preventDefault()}>
          <fieldset>
            <legend>Collection</legend>
            <div className="aw-picks">
              {Object.entries(themeColors).map(([id, c]) => (
                <button type="button" key={id} aria-pressed={memory.identity.palette === id} onClick={() => void patch({ palette: id, editorial: editorialDefault(id) }, "Collection " + c.label)}>{c.label}</button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Accent du registre · 1 024 références</legend>
            <input aria-label="Chercher une couleur officielle" placeholder="Nom, famille ou AIME-0042" value={hue} onChange={(e) => setHue(e.target.value)} />
            <div className="aw-swatches">
              {(hue.trim().length < 2
                ? colorRegistry.filter((c) => contrast(c.hex, themeColors[memory.identity.palette]!.paper) >= 4.5).slice(0, 6)
                : searchColors(hue, 8)
              ).map((s) => {
                const paper = themeColors[memory.identity.palette]!.paper;
                const ratio = contrast(s.hex, paper);
                const ok = ratio >= 4.5;
                return (
                  <button
                    type="button"
                    key={s.id}
                    className="aw-chip"
                    disabled={!ok}
                    aria-pressed={memory.identity.swatch_id === s.id}
                    title={ok ? `${s.family} · ${ratio}:1` : `Contraste ${ratio}:1, insuffisant sur ce papier`}
                    onClick={() => void patch({ swatch: s.hex, swatch_id: s.id }, "Accent " + s.id)}
                  >
                    <i style={{ background: s.hex }} />
                    <span>{s.name}<small>{s.id} · {ok ? ratio + ":1" : "illisible"}</small></span>
                  </button>
                );
              })}
            </div>
            <p className="aw-note">Seule une teinte lisible (4,5:1) peut devenir l’accent. Aucune correspondance textile n’est certifiée.</p>
          </fieldset>
          <label>Grammaire · 16 familles
            <select value={ed.kind} onChange={(e) => void patch({ editorial: { ...ed, kind: e.target.value } }, "Grille " + e.target.value)}>
              {gridFamilies.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
          <label>Colonnes
            <select value={ed.columns} onChange={(e) => void patch({ editorial: { ...ed, columns: Number(e.target.value) } }, "Colonnes")}>
              {[4, 6, 8, 12, 16].map((n) => <option key={n}>{n}</option>)}
            </select>
          </label>
          <label>Message partagé
            <textarea rows={4} value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={() => { if (draft !== memory.identity.dedication) void patch({ dedication: draft }, "Message"); }} />
          </label>
          {err && <p className="aw-error" role="alert">{err}</p>}
          {busy && <p className="aw-note">Relecture des conséquences…</p>}
        </form>
        <div>
          <div className="aw-kinds" role="tablist" aria-label="Supports">
            {kinds.map((k) => (
              <button type="button" key={k} role="tab" aria-selected={kind === k} onClick={() => { setKind(k); setPage(0); }}>{specs[k]!.title}</button>
            ))}
          </div>
          <p className="aw-note">{spec.short} · {spec.w}×{spec.h} {spec.unit} · {ready ? copies(memory, kind) : "—"} exemplaire(s) prévus, sans commande.</p>
          {kind === "site" && (
            <div className="aw-actions">
              <button type="button" className="aw-ghost" aria-pressed={!mobile} onClick={() => setMobile(false)}>Ordinateur</button>
              <button type="button" className="aw-ghost" aria-pressed={mobile} onClick={() => setMobile(true)}>Téléphone</button>
              <Go href="/site" className="aw-textlink">Ouvrir le site</Go>
            </div>
          )}
          <div className={"aw-paper" + (mobile ? " is-mobile" : "")} data-site-size={mobile ? "mobile" : "desktop"}>
            {built && <div className="aime-edition" dangerouslySetInnerHTML={{ __html: built.pages[page] || built.pages[0] || "" }} />}
          </div>
          {built && built.pages.length > 1 && (
            <div className="aw-actions">
              <button type="button" className="aw-ghost" onClick={() => setPage((page + built.pages.length - 1) % built.pages.length)}>Page précédente</button>
              <span>{page + 1} / {built.pages.length}</span>
              <button type="button" className="aw-ghost" onClick={() => setPage((page + 1) % built.pages.length)}>Page suivante</button>
            </div>
          )}
          <button type="button" className="aw-solid" onClick={download}>Télécharger le HTML</button>
        </div>
      </div>
    </div>
  );
}
