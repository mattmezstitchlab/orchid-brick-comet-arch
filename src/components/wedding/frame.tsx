import { useEffect, useId, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { couple } from "@/lib/wedding/model";
import { interpret } from "@/lib/wedding/catalog";
import { useWedding } from "@/lib/wedding/store";
import { CTA, Go, Icon, Modal, Rosette } from "./ui";

type Prefs = { motion: boolean; text: boolean; links: boolean; contrast: boolean };

function readPrefs(): Prefs {
  try {
    const v = JSON.parse(localStorage.getItem("aime-reading") || "{}");
    return { motion: !!v.motion, text: !!v.text, links: !!v.links, contrast: !!v.contrast };
  } catch {
    return { motion: false, text: false, links: false, contrast: false };
  }
}

function applyPrefs(p: Prefs) {
  const root = document.documentElement;
  root.dataset.prefMotion = p.motion ? "reduce" : "ok";
  root.dataset.prefText = p.text ? "large" : "base";
  root.dataset.prefLinks = p.links ? "on" : "off";
  root.dataset.prefContrast = p.contrast ? "more" : "base";
}

export function Frame({ children }: { children: React.ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { notice, review, decide, memory, ready, personal, vault } = useWedding();
  const [sheet, setSheet] = useState(false);
  const [dark, setDark] = useState(false);
  const [access, setAccess] = useState(false);
  const [guide, setGuide] = useState(false);
  const [prefs, setPrefs] = useState<Prefs>({ motion: false, text: false, links: false, contrast: false });
  const [capsule, setCapsule] = useState<"ai" | "plus" | null>(null);
  const [query, setQuery] = useState("");
  const header = useRef<HTMLElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
    void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }, []);

  useEffect(() => {
    const theme = localStorage.getItem("aime-engine-theme") === "dark";
    setDark(theme);
    document.documentElement.dataset.aimeTheme = theme ? "dark" : "light";
    document.documentElement.classList.toggle("dark", theme);
    const p = readPrefs();
    setPrefs(p);
    applyPrefs(p);
  }, []);

  useEffect(() => {
    setSheet(false);
    setCapsule(null);
  }, [path]);

  useEffect(() => {
    const el = header.current;
    if (!el) return;
    const set = () => document.documentElement.style.setProperty("--aw-header", el.offsetHeight + "px");
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!capsule) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setCapsule(null);
    };
    const out = (e: PointerEvent) => {
      const t = e.target as Node;
      if (capsule && !dock.current?.contains(t)) setCapsule(null);
    };
    document.addEventListener("keydown", esc);
    document.addEventListener("pointerdown", out);
    return () => {
      document.removeEventListener("keydown", esc);
      document.removeEventListener("pointerdown", out);
    };
  }, [capsule]);

  function theme() {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.aimeTheme = next ? "dark" : "light";
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("aime-engine-theme", next ? "dark" : "light");
    localStorage.setItem("aime-wedding-theme-v1", next ? "dark" : "light");
    window.dispatchEvent(new Event("aime-theme"));
  }

  function setPref(key: keyof Prefs) {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    applyPrefs(next);
    localStorage.setItem("aime-reading", JSON.stringify(next));
  }

  const os = path === "/mariage" || path.startsWith("/mariage/") || path === "/application" || path.startsWith("/application/");
  const ideas = interpret(query);
  const here = (href: string) => path === href || (href !== "/" && path.startsWith(href));

  return (
    <div className={"aw-app" + (os ? " is-os" : "")}>
      <a className="aw-skip" href="#contenu">Aller au contenu</a>
      <header className="aw-header" ref={header}>
        <Go href="/" className="aw-brand" current={path === "/"}>
          <Rosette id="hero-rosette" className="is-brand" />
          <span>AIME<sup>®</sup></span>
        </Go>
        <nav className="aw-nav" aria-label="Découvrir">
          <Go href="/manifeste" className={"aw-navbtn" + (here("/manifeste") ? " is-on" : "")} current={here("/manifeste")}>Le manifeste</Go>
          <Go href="/design-system" className={"aw-navbtn" + (here("/design-system") ? " is-on" : "")} current={here("/design-system")}>Le système</Go>
          {os && <Go href="/application" className="aw-navbtn is-on" current>L’application</Go>}
        </nav>
        <div className="aw-tools">
          <button type="button" className="aw-iconbtn" aria-label={dark ? "Activer le thème clair" : "Activer le thème sombre"} onClick={theme}>
            <Icon name={dark ? "sun" : "moon"} />
          </button>
          <button type="button" className="aw-iconbtn" aria-label="Notice" aria-haspopup="dialog" onClick={() => setGuide(true)}>
            <span aria-hidden="true">?</span>
          </button>
          <button type="button" className="aw-iconbtn" aria-label="Accessibilité" aria-haspopup="dialog" onClick={() => setAccess(true)}>
            <Icon name="access" />
          </button>
          <button type="button" className="aw-menu" aria-expanded={sheet} aria-controls="aw-sheet" onClick={() => setSheet(true)}>
            Menu
          </button>
          {!os && <CTA href="/application" compact>L’application</CTA>}
        </div>
      </header>
      {sheet && (
        <div className="aw-sheet" id="aw-sheet" role="dialog" aria-modal="true" aria-label="Parcours">
          <div className="aw-modal-head">
            <h2>Le mariage</h2>
            <button type="button" className="aw-iconbtn" aria-label="Fermer le menu" onClick={() => setSheet(false)}><Icon name="close" /></button>
          </div>
          <div className="aw-actions">
            <button type="button" className="aw-ghost" onClick={theme}>{dark ? "Thème clair" : "Thème sombre"}</button>
            <button type="button" className="aw-ghost" onClick={() => { setSheet(false); setAccess(true); }}>Accessibilité</button>
          </div>
          <section>
            <h3>Deux expériences</h3>
            <Go href="/manifeste"><strong>Le manifeste</strong><small>Découvrir AIME.</small></Go>
            <Go href="/application"><strong>L’application</strong><small>Les douze lectures, une mémoire.</small></Go>
            <Go href="/design-system"><strong>Le système</strong><small>Couleurs, capsule, mots.</small></Go>
          </section>
          <section>
            <h3>Actions</h3>
            <Go href="/studio"><strong>Studio</strong><small>Neuf supports, même signature.</small></Go>
            <Go href="/site"><strong>Le site</strong><small>La journée, sans les coulisses.</small></Go>
            <Go href="/transmettre"><strong>Accès et mémoire</strong><small>Rôles simulés, coffre local.</small></Go>
          </section>
        </div>
      )}
      <main id="contenu" tabIndex={-1}>{children}</main>
      {!os && (
      <footer className="aw-footer">
        <div>
          <Rosette id="rosette" className="is-foot" />
          <p>Concevoir une fois.<br /><em>Composer à l’infini.</em></p>
        </div>
        <div>
          <b>L’expérience</b>
          <Go href="/application">L’application</Go>
          <Go href="/studio">Studio</Go>
          <Go href="/instrument/jour-j">Le Jour J</Go>
          <Go href="/manifeste">Manifeste</Go>
        </div>
        <div>
          <b>Votre espace</b>
          <Go href="/transmettre">Accès et mémoire</Go>
          <Go href="/site">Site des mariés</Go>
          <button type="button" onClick={() => setAccess(true)}>Accessibilité</button>
          <Go href="/referentiel">Référentiel technique</Go>
        </div>
        <p className="aw-legal">AIME® Wedding — The Universal Wedding Experience. Démonstration locale, sans paiement ni réservation.</p>
      </footer>
      )}
      {!os && (
      <div className="aw-dock" ref={dock} role="group" aria-label="Capsule AI, AIME et ME">
        {capsule === "plus" && (
          <section className="aw-pop" aria-label="Composer">
            <p className="aw-kicker">AIME® · COMPOSITION</p>
            <h2 id={titleId}>Composer une intention.</h2>
            <Go href="/application">Ouvrir l’application</Go>
            <Go href="/studio">Studio de composition</Go>
            <Go href="/instrument/jour-j">Lire le Jour J</Go>
          </section>
        )}
        {capsule === "ai" && (
          <section className="aw-pop" aria-label="Recherche locale">
            <p className="aw-kicker">AI · RÈGLES LOCALES</p>
            <h2>Orienter, sans décider.</h2>
            <label className="aw-field">
              Intention
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Invités, budget, musique…" />
            </label>
            <ul className="aw-ideas">
              {ideas.map((i) => (
                <li key={i.href}><Go href={i.href}><strong>{i.title}</strong><small>{i.note}</small></Go></li>
              ))}
            </ul>
            <p className="aw-note">Aucun modèle distant. Les suggestions suivent des mots-clés de cet appareil.</p>
          </section>
        )}
        <button type="button" className="aw-docklabel" aria-expanded={capsule === "ai"} onClick={() => setCapsule(capsule === "ai" ? null : "ai")}>AI</button>
        <button type="button" className="aw-orb" aria-expanded={capsule === "plus"} aria-label="Ouvrir la composition" onClick={() => setCapsule(capsule === "plus" ? null : "plus")}>
          <Rosette id="ai-rosette" className="is-orb" />
          <Icon name="plus" />
        </button>
        <Go href="/transmettre#me" className="aw-docklabel">ME</Go>
      </div>
      )}
      {notice && <div className="aw-toast" role="status">{notice}</div>}
      {guide && (
        <Modal title="Comment lire AIME" kicker="NOTICE" onClose={() => setGuide(false)} wide>
          <div className="aw-notice">
            <ol>
              <li><b>1 · La capsule.</b> AI comprend. + crée. ME retrouve.</li>
              <li><b>2 · La rosace.</b> Douze lectures du même mariage. Le centre dit où vous en êtes.</li>
              <li><b>3 · Les couleurs.</b> Turquoise, bleu, violet, rose. Un mot accompagne toujours la couleur.</li>
              <li><b>4 · Votre accord.</b> Rien d’important n’est modifié sans que vous le voyiez d’abord.</li>
            </ol>
            <p>Calendrier, invités, plan de table, budget, cagnotte, prestataires, contrats, logistique, musique, messages, souvenirs, sécurité.</p>
            <div className="aw-actions">
              <button type="button" className="aw-solid" onClick={() => window.print()}>Imprimer ou enregistrer</button>
            </div>
          </div>
        </Modal>
      )}
      {access && (
        <Modal title="Lecture" kicker="ACCESSIBILITÉ" onClose={() => setAccess(false)}>
          <div className="aw-checks">
            {([
              ["motion", "Réduire les animations"],
              ["text", "Agrandir le texte"],
              ["links", "Souligner les liens"],
              ["contrast", "Renforcer les contrastes"],
            ] as const).map(([key, label]) => (
              <label key={key}><input type="checkbox" checked={prefs[key]} onChange={() => setPref(key)} />{label}</label>
            ))}
          </div>
          <p className="aw-note">Ces réglages restent sur cet appareil. Le thème jour/nuit est dans l’en-tête.</p>
        </Modal>
      )}
      {review && (
        <Modal title="Conséquences" kicker={review.action} onClose={() => decide(false)} wide>
          <p>Cette écriture met à jour {review.plan.targets.join(", ") || "la mémoire"}.</p>
          <ul className="aw-effects">
            {review.plan.effects.slice(0, 8).map((e) => (
              <li key={e.label}><span>{e.label}</span><b>{e.before}</b><em>→</em><b>{e.after}</b></li>
            ))}
          </ul>
          {review.plan.notes.map((n) => <p className="aw-note" key={n}>{n}</p>)}
          <div className="aw-actions">
            <button type="button" className="aw-ghost" onClick={() => decide(false)}>Annuler</button>
            <button type="button" className="aw-solid" onClick={() => decide(true)}>Enregistrer</button>
          </div>
        </Modal>
      )}
      {ready && (
        <p className="aw-sr">{vault === "locked" ? "Coffre verrouillé" : personal ? "Mémoire personnelle" : "Mémoire de démonstration"} · {couple(memory)}</p>
      )}
    </div>
  );
}
