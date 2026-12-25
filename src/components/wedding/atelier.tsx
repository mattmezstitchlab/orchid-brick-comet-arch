import { useEffect, useMemo, useState } from "react";
import { instrumentBy, instruments, type InstrumentCode } from "@/lib/wedding/catalog";
import { instrumentStats } from "@/lib/wedding/convergence";
import { instrumentDrawing } from "@/lib/wedding/drawings";
import { counts, couple, dateFr, euro, hour, minute, ordered, tables, uid, type Collection, type Memory, type Row } from "@/lib/wedding/model";
import { useWedding } from "@/lib/wedding/store";
import { Dial } from "./dial";
import { Go, Icon, Modal } from "./ui";

const collectionOf: Record<string, Collection | "placement"> = {
  "jour-j": "moments",
  "compte-a-rebours": "tasks",
  budget: "vendors",
  invites: "guests",
  confirmations: "guests",
  cagnotte: "pledges",
  organisation: "tasks",
  prestataires: "vendors",
  musique: "tracks",
  documents: "documents",
  souvenirs: "souvenirs",
  placement: "placement",
};

function rowsOf(m: Memory, kind: string): Row[] {
  if (kind === "placement") return tables(m).filter((t) => t.seats.length).map((t) => ({ id: String(t.number), title: "Table " + t.number, seats: t.seats.join(" · ") }));
  if (kind === "jour-j") return ordered(m);
  const col = collectionOf[kind] as Collection;
  const list = m[col] || [];
  if (col === "tasks") return [...list].sort((a, b) => String(a.due).localeCompare(String(b.due)));
  return list;
}

function summary(m: Memory, kind: string, row?: Row) {
  if (!row) return "Aucune fiche.";
  if (kind === "placement") return String(row.seats || "Table vide");
  if (kind === "jour-j") return `${row.time} · ${row.duration} min · ${row.place} · ${row.lane}`;
  if (kind === "budget" || kind === "prestataires") return `${row.category} · ${euro(Number(row.amount) || 0)} prévus · ${row.status}`;
  if (kind === "invites" || kind === "confirmations") return `${row.confirmed} présent(s) sur ${row.count} · ${Number(row.count) - Number(row.confirmed) - Number(row.declined || 0)} en attente`;
  if (kind === "cagnotte") return euro(Number(row.amount) || 0) + " · promesse déclarée, sans paiement";
  if (kind === "musique") return `${row.artist} · ${m.moments.find((t) => t.id === row.moment_id)?.title || "À programmer"}`;
  if (kind === "organisation" || kind === "compte-a-rebours") return `${dateFr(String(row.due), true)} · ${row.role} · ${row.done ? "Terminée" : "À préparer"}`;
  if (kind === "souvenirs") return String(row.note || "");
  return "Support relié à la signature.";
}

export function Hub() {
  const { memory, vault } = useWedding();
  const [kind, setKind] = useState<InstrumentCode>("jour-j");
  const [record, setRecord] = useState("ceremonie");
  const item = instrumentBy(kind)!;
  const rows = rowsOf(memory, kind);
  const current = rows.find((r) => r.id === record) || rows[0];
  const stats = (instrumentStats(memory)[kind] || []).slice(0, 3);
  const contextual =
    kind === "documents" ? { href: "/studio", label: "Composer au studio" }
    : kind === "souvenirs" ? { href: "/transmettre", label: "Accès et mémoire" }
    : kind === "jour-j" ? { href: "/site", label: "Voir le site" }
    : null;
  function choose(code: InstrumentCode) {
    setKind(code);
    setRecord(code === "jour-j" ? "ceremonie" : "");
  }
  return (
    <div className="aw-page aw-radial-page" data-instrument={kind}>
      <header className="aw-pagehead aw-radial-head">
        <p className="aw-kicker">Mon mariage</p>
        <h1>{vault === "locked" ? "Coffre verrouillé" : couple(memory)}</h1>
        <p className="aw-radial-meta">{vault === "locked" ? "La démonstration occupe l’écran. Votre mémoire reste chiffrée sur cet appareil." : `${dateFr(memory.profile.date)} · ${memory.profile.place}`}</p>
      </header>
      <div className="aw-hub">
        <div className="aw-orbit" role="group" aria-label="Douze instruments">
          <svg className="aw-orbit-rings" viewBox="0 0 100 100" aria-hidden="true">
            <defs>
              <linearGradient id="orbit-nacre" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#61e9c8" />
                <stop offset=".28" stopColor="#50bfff" />
                <stop offset=".52" stopColor="#8b72ff" />
                <stop offset=".76" stopColor="#f16cb9" />
                <stop offset="1" stopColor="#ffbf57" />
              </linearGradient>
            </defs>
            <circle cx="50" cy="50" r="46.5" />
            <circle cx="50" cy="50" r="36" />
            <circle cx="50" cy="50" r="20" />
          </svg>
          {instruments.map((r, i) => {
            const a = (i / instruments.length) * Math.PI * 2;
            const on = kind === r.code;
            return (
              <button
                key={r.code}
                type="button"
                className={on ? "is-on" : ""}
                style={{ left: `${50 + 42 * Math.sin(a)}%`, top: `${50 - 42 * Math.cos(a)}%` }}
                aria-pressed={on}
                onClick={() => choose(r.code)}
              >
                <span className="aw-orbit-glyph" aria-hidden="true">
                  {on ? <OrbitMark name={r.icon} /> : <Icon name={r.icon} size={28} />}
                </span>
                <span className="aw-orbit-label">{r.title}</span>
              </button>
            );
          })}
          <div className="aw-wheel-core" key={kind}>
            <Reading memory={memory} kind={kind} selected={current?.id || ""} onSelect={setRecord} compact />
          </div>
        </div>
        <div className="aw-focus" key={"focus-" + kind}>
          <Reading memory={memory} kind={kind} selected={current?.id || ""} onSelect={setRecord} />
        </div>
        <ul className="aw-gallery" aria-label="Vue d’ensemble des instruments">
          {instruments.map((r) => (
            <li key={r.code}>
              <button type="button" aria-pressed={kind === r.code} onClick={() => choose(r.code)}>
                <Icon name={r.icon} size={28} />
                <b>{r.title}</b>
              </button>
            </li>
          ))}
        </ul>
        <article className="aw-reading" aria-live="polite">
          <p className="aw-kicker">{item.title}</p>
          <h2>{item.heading}</h2>
          <dl className="aw-metrics">{stats.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <p className="aw-reading-copy">{item.description}</p>
          <h3>{current?.title || "Une première fiche"}</h3>
          <p>{summary(memory, kind, current)}</p>
          <div className="aw-reading-actions">
            <Go href={"/instrument/" + kind + (current ? "/" + encodeURIComponent(String(current.id)) : "")} className="aw-textlink">Ouvrir l’instrument</Go>
            {contextual && <Go href={contextual.href} className="aw-textlink">{contextual.label}</Go>}
            {vault === "locked" && <Go href="/transmettre#memoire" className="aw-textlink">Déverrouiller</Go>}
          </div>
        </article>
      </div>
    </div>
  );
}

function OrbitMark({ name }: { name: string }) {
  const id = "orbit-" + name;
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="24" y2="24">
          <stop offset="0" stopColor="#61e9c8" />
          <stop offset=".28" stopColor="#50bfff" />
          <stop offset=".52" stopColor="#8b72ff" />
          <stop offset=".76" stopColor="#f16cb9" />
          <stop offset="1" stopColor="#ffbf57" />
        </linearGradient>
        <mask id={id + "-m"}>
          <rect width="24" height="24" fill="black" />
          <g color="#fff"><use href={`/sprite.svg#${name}`} /></g>
        </mask>
      </defs>
      <rect width="24" height="24" fill={`url(#${id})`} mask={`url(#${id}-m)`} />
    </svg>
  );
}

export function InstrumentView({ kind, focus }: { kind: string; focus?: string }) {
  const item = instrumentBy(kind);
  const { memory, save } = useWedding();
  const [selected, setSelected] = useState(focus || "");
  const [editing, setEditing] = useState<Row | null | undefined>(undefined);
  const [profile, setProfile] = useState(false);
  const [q, setQ] = useState("");
  const [err, setErr] = useState("");
  useEffect(() => { setSelected(focus || (kind === "jour-j" ? "ceremonie" : "")); setQ(""); setErr(""); }, [kind, focus]);
  if (!item) return <div className="aw-page"><h1>Instrument introuvable</h1><Go href="/mariage">Retour</Go></div>;
  const rows = rowsOf(memory, kind);
  const active = rows.find((r) => r.id === selected) || rows[0];
  const filtered = rows.filter((r) => (r.title + " " + String(r.category || "")).toLowerCase().includes(q.toLowerCase()));
  const stats = instrumentStats(memory)[kind] || [];
  const col = collectionOf[kind];

  async function toggle(task: Row) {
    setErr("");
    const next = structuredClone(memory);
    next.tasks = next.tasks.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t));
    try { await save(next, task.done ? "Action à reprendre" : "Action terminée : " + task.title); }
    catch (e) { setErr((e as Error).message); }
  }

  return (
    <div className="aw-page">
      <header className="aw-pagehead">
        <p className="aw-kicker">{item.title}</p>
        <h1>{item.heading}</h1>
        <p>{item.description}</p>
      </header>
      <div className="aw-spread">
        <div className="aw-stage">
          <Reading memory={memory} kind={kind} selected={kind === "placement" ? selected : active?.id || ""} onSelect={setSelected} />
          <small>{couple(memory)} · {memory.profile.place}</small>
        </div>
        <div>
          <h2>{active?.title || (kind === "compte-a-rebours" ? dateFr(memory.profile.date) : "Votre première fiche")}</h2>
          {kind === "jour-j" && active ? <MomentMeta memory={memory} event={active} /> : <p>{summary(memory, kind, active)}</p>}
          <dl className="aw-metrics">{stats.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <div className="aw-actions">
            {kind === "budget" || kind === "compte-a-rebours" ? <button type="button" className="aw-solid" onClick={() => setProfile(true)}>{kind === "budget" ? "Ajuster l’enveloppe" : "Modifier la date"}</button> : null}
            {kind === "placement" || kind === "cagnotte" ? <button type="button" className="aw-solid" onClick={() => setProfile(true)}>{kind === "placement" ? "Capacité des tables" : "Objectif"}</button> : null}
            {active && col !== "placement" && kind !== "documents" && <button type="button" className="aw-ghost" onClick={() => setEditing(active)}>Modifier</button>}
            {kind === "documents" && active && <Go href={"/studio/" + String(active.kind)} className="aw-textlink">Ouvrir le support</Go>}
          </div>
          {kind === "cagnotte" && <p className="aw-note">Registre des promesses. Aucun paiement connecté.</p>}
          {kind === "musique" && <p className="aw-note">Feuille de conduite, sans diffusion audio.</p>}
          {kind === "budget" && <p className="aw-note">Montants déclaratifs. Aucune réservation, aucun virement.</p>}
        </div>
      </div>
      <div className="aw-toolbar">
        <h2>{item.list}</h2>
        {kind !== "placement" && kind !== "documents" && kind !== "compte-a-rebours" && (
          <button type="button" className="aw-solid" onClick={() => setEditing(null)}>＋ {item.add}</button>
        )}
        {kind === "documents" && <Go href="/studio" className="aw-textlink">Studio</Go>}
      </div>
      <label className="aw-search"><Icon name="search" /><input aria-label="Rechercher dans les fiches" placeholder="Rechercher" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      {err && <p className="aw-error" role="alert">{err}</p>}
      <ul className="aw-records">
        {filtered.map((row) => (
          <li key={row.id} className={active?.id === row.id ? "is-on" : ""}>
            {col === "tasks" && <input type="checkbox" aria-label={"Terminer " + row.title} checked={!!row.done} onChange={() => void toggle(row)} />}
            <button type="button" onClick={() => setSelected(String(row.id))}><strong>{row.title}</strong><small>{summary(memory, kind, row)}</small></button>
          </li>
        ))}
        {filtered.length === 0 && <li className="aw-empty">Aucune fiche. {q ? "Essayez un autre mot." : "Ajoutez la première."}</li>}
      </ul>
      <p><Go href="/mariage" className="aw-textlink">Retour au pupitre</Go></p>
      {editing !== undefined && col && col !== "placement" && (
        <RecordEditor collection={col} entry={editing} onClose={() => setEditing(undefined)} />
      )}
      {profile && <ProfileBit kind={kind} onClose={() => setProfile(false)} />}
    </div>
  );
}

function Reading({ memory, kind, selected, onSelect, compact }: { memory: Memory; kind: string; selected: string; onSelect: (id: string) => void; compact?: boolean }) {
  const reactId = kind + (compact ? "-c" : "");
  const svg = useMemo(
    () => (kind === "jour-j" ? "" : instrumentDrawing(kind, memory as never, counts(memory), tables(memory), selected, reactId, euro)),
    [kind, memory, selected, reactId],
  );
  if (kind === "jour-j") return <Dial memory={memory} selected={selected} onSelect={onSelect} readOnly={compact} />;
  return (
    <div
      className={"aw-dial" + (compact ? " is-compact" : "")}
      onClick={(e) => {
        const key = (e.target as Element).closest("[data-record]")?.getAttribute("data-record");
        if (key) onSelect(key);
      }}
      onKeyDown={(e) => {
        const key = (e.target as Element).closest("[data-record]")?.getAttribute("data-record");
        if (key && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onSelect(key); }
      }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

function MomentMeta({ memory, event }: { memory: Memory; event: Row }) {
  const t = minute(String(event.time));
  const concurrent = memory.moments.filter((o) => o.id !== event.id && minute(String(o.time)) < t + Number(event.duration) && minute(String(o.time)) + Number(o.duration) > t);
  const vendor = memory.vendors.find((v) => v.id === event.vendor_id);
  return (
    <ul className="aw-meta">
      <li>{event.place} · {memory.profile.place}</li>
      <li>{event.time} — {hour(t + Number(event.duration))} · {event.lane}</li>
      {vendor && <li>Responsable : {vendor.title}</li>}
      {concurrent.length > 0 && <li>En parallèle : {concurrent.map((q) => q.title).join(", ")}</li>}
    </ul>
  );
}

function ProfileBit({ kind, onClose }: { kind: string; onClose: () => void }) {
  const { memory, save } = useWedding();
  const key = kind === "budget" ? "budget" : kind === "placement" ? "table_size" : kind === "cagnotte" ? "fund_goal" : "date";
  const [value, setValue] = useState(String(memory.profile[key as "budget"]));
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Modal title="Réglage partagé" kicker={kind} onClose={onClose}>
      <form className="aw-form" onSubmit={(e) => {
        e.preventDefault();
        setBusy(true);
        const profile = { ...memory.profile, [key]: key === "date" ? value : Number(value) };
        void save({ ...memory, profile }, "Réglage de " + key).then(onClose).catch((er: Error) => setErr(er.message)).finally(() => setBusy(false));
      }}>
        <label>{key === "date" ? "Date" : key === "table_size" ? "Places par table" : key === "fund_goal" ? "Objectif (€)" : "Enveloppe (€)"}
          <input required type={key === "date" ? "date" : "number"} min={key === "table_size" ? 2 : 1} value={value} onChange={(e) => setValue(e.target.value)} />
        </label>
        {err && <p className="aw-error" role="alert">{err}</p>}
        <button className="aw-solid" disabled={busy}>{busy ? "Enregistrement…" : "Appliquer"}</button>
      </form>
    </Modal>
  );
}

function RecordEditor({ collection, entry, onClose }: { collection: Collection; entry: Row | null; onClose: () => void }) {
  const { memory, save } = useWedding();
  const blank: Row = { id: uid(), title: "" };
  const [row, setRow] = useState<Row>(entry ? structuredClone(entry) : blank);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: unknown) => setRow({ ...row, [k]: v });

  function validate() {
    if (!row.title.trim()) return "Un titre est nécessaire.";
    if (collection === "guests") {
      const count = Number(row.count), confirmed = Number(row.confirmed) || 0, declined = Number(row.declined) || 0;
      if (count < 1) return "Indiquez au moins une place.";
      if (confirmed + declined > count) return "Les réponses ne peuvent pas dépasser les places invitées.";
    }
    if (collection === "moments" && !/^\d{2}:\d{2}$/.test(String(row.time))) return "Heure au format HH:MM.";
    return "";
  }

  async function commit(remove = false) {
    const problem = remove ? "" : validate();
    if (problem) { setErr(problem); return; }
    setBusy(true);
    const next = structuredClone(memory);
    const list = next[collection];
    if (remove) next[collection] = list.filter((r) => r.id !== row.id);
    else if (list.some((r) => r.id === row.id)) next[collection] = list.map((r) => (r.id === row.id ? { ...row, title: row.title.trim() } : r));
    else next[collection] = [...list, { ...row, title: row.title.trim() }];
    try { await save(next, remove ? "Retrait : " + row.title : (entry ? "Fiche mise à jour : " : "Ajout : ") + row.title); onClose(); }
    catch (e) { setErr((e as Error).message); }
    finally { setBusy(false); }
  }

  return (
    <Modal title={entry ? "Modifier la fiche" : "Nouvelle fiche"} kicker={collection} onClose={onClose} wide>
      <form className="aw-form" onSubmit={(e) => { e.preventDefault(); void commit(); }}>
        <label>Titre<input required value={row.title} onChange={(e) => set("title", e.target.value)} /></label>
        {collection === "moments" && <>
          <label>Heure<input required pattern="\d{2}:\d{2}" value={String(row.time || "12:00")} onChange={(e) => set("time", e.target.value)} /></label>
          <label>Durée (min)<input type="number" min={10} step={10} value={Number(row.duration || 30)} onChange={(e) => set("duration", Number(e.target.value))} /></label>
          <label>Lieu<input value={String(row.place || "")} onChange={(e) => set("place", e.target.value)} /></label>
          <label>Voie<input value={String(row.lane || "Réception")} onChange={(e) => set("lane", e.target.value)} /></label>
          <label>Prestataire<select value={String(row.vendor_id || "")} onChange={(e) => set("vendor_id", e.target.value)}><option value="">Aucun</option>{memory.vendors.map((v) => <option key={v.id} value={v.id}>{v.title}</option>)}</select></label>
        </>}
        {collection === "guests" && <>
          <label>Places<input type="number" min={1} value={Number(row.count || 1)} onChange={(e) => set("count", Number(e.target.value))} /></label>
          <label>Présents<input type="number" min={0} value={Number(row.confirmed || 0)} onChange={(e) => set("confirmed", Number(e.target.value))} /></label>
          <label>Absents<input type="number" min={0} value={Number(row.declined || 0)} onChange={(e) => set("declined", Number(e.target.value))} /></label>
          <label>Table souhaitée<input type="number" min={1} value={Number(row.table || 1)} onChange={(e) => set("table", Number(e.target.value))} /></label>
        </>}
        {collection === "vendors" && <>
          <label>Métier<input value={String(row.category || "")} onChange={(e) => set("category", e.target.value)} /></label>
          <label>Montant prévu (€)<input type="number" min={0} value={Number(row.amount || 0)} onChange={(e) => set("amount", Number(e.target.value))} /></label>
          <label>État<select value={String(row.status || "En discussion")} onChange={(e) => set("status", e.target.value)}><option>En discussion</option><option>Confirmé</option><option>À rencontrer</option></select></label>
        </>}
        {collection === "tasks" && <>
          <label>Échéance<input type="date" required value={String(row.due || memory.profile.date)} onChange={(e) => set("due", e.target.value)} /></label>
          <label>Responsable<select value={String(row.role || "Mariés")} onChange={(e) => set("role", e.target.value)}><option>Mariés</option><option>Témoin</option><option>Organisateur</option><option>Prestataire</option></select></label>
        </>}
        {collection === "tracks" && <>
          <label>Artiste<input value={String(row.artist || "")} onChange={(e) => set("artist", e.target.value)} /></label>
          <label>Moment<select value={String(row.moment_id || "")} onChange={(e) => set("moment_id", e.target.value)}><option value="">À programmer</option>{memory.moments.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}</select></label>
        </>}
        {collection === "pledges" && <label>Montant déclaré (€)<input type="number" min={1} value={Number(row.amount || 0)} onChange={(e) => set("amount", Number(e.target.value))} /></label>}
        {collection === "souvenirs" && <label>Récit<textarea value={String(row.note || "")} onChange={(e) => set("note", e.target.value)} rows={4} /></label>}
        {err && <p className="aw-error" role="alert">{err}</p>}
        <div className="aw-actions">
          {entry && collection !== "documents" && <button type="button" className="aw-ghost" onClick={() => void commit(true)}>Retirer</button>}
          <button className="aw-solid" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer"}</button>
        </div>
      </form>
    </Modal>
  );
}

export function Inspiration() {
  const scenes = [
    ["Le jardin", "Une cérémonie dehors, sans décor superflu. Le cadran du Jour J commence ici.", "/instrument/jour-j"],
    ["La table", "Les présences confirmées deviennent des places. Rien n’est inventé.", "/instrument/placement"],
    ["Le papier", "La même phrase, neuf formats. Le studio ne recopie pas à la main.", "/studio"],
  ];
  return (
    <div className="aw-page">
      <p className="aw-kicker">Imaginer</p>
      <h1>Trois regards, une histoire.</h1>
      <p className="aw-lead">Pas de photographies de personnes : les archives n’en contenaient pas dont les droits voyagent avec le code. L’atmosphère se lit dans les mots et la composition.</p>
      <ol className="aw-scenes">
        {scenes.map(([t, d, href], i) => (
          <li key={t}><span>0{i + 1}</span><h2>{t}</h2><p>{d}</p><Go href={href!} className="aw-textlink">Composer</Go></li>
        ))}
      </ol>
    </div>
  );
}
