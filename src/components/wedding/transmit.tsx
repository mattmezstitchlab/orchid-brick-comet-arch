import { useState } from "react";
import { download, couple, importCheck, type Memory } from "@/lib/wedding/model";
import { applyReply, applyTask, projectView, type Role } from "@/lib/wedding/project";
import { openFile, sealFile } from "@/lib/wedding/privacy";
import { useWedding } from "@/lib/wedding/store";
import { buildComposition } from "@/lib/wedding/composition";
import { Go } from "./ui";

export function Transmit() {
  const { memory, personal, journal, links, createLink, revokeLink, save, resetDemo, importMemory, ready, vault, protectVault, unlockVault, lockVault } = useWedding();
  const [role, setRole] = useState<Exclude<Role, "maries">>("invite");
  const [subject, setSubject] = useState("martin");
  const [label, setLabel] = useState("Famille Martin");
  const [made, setMade] = useState("");
  const [err, setErr] = useState("");
  const [phrase, setPhrase] = useState("");
  const [profile, setProfile] = useState(memory.profile);
  const subjects = role === "invite" ? memory.guests : role === "prestataire" ? memory.vendors : [];

  return (
    <div className="aw-page">
      <p className="aw-kicker">Transmettre</p>
      <h1>Ce que vous ouvrez, et à qui.</h1>
      <p className="aw-lead">Les accès de cette édition vivent sur cet appareil. Ce n’est pas encore un contrôle serveur : un lien ne doit montrer que la projection de son rôle, jamais le budget ni les promesses.</p>

      <section id="acces">
        <h2>Préparer un accès</h2>
        <form className="aw-form" onSubmit={(e) => {
          e.preventDefault();
          const link = createLink({ role, subjectId: role === "temoin" || role === "organisateur" ? "" : subject, label, days: 30 });
          setMade(location.origin + "/acces/" + link.token);
        }}>
          <label>Rôle
            <select value={role} onChange={(e) => { const r = e.target.value as typeof role; setRole(r); const list = r === "invite" ? memory.guests : memory.vendors; setSubject(String(list[0]?.id || "")); setLabel(list[0]?.title || r); }}>
              <option value="invite">Invité</option>
              <option value="temoin">Témoin</option>
              <option value="prestataire">Prestataire</option>
              <option value="organisateur">Organisateur</option>
            </select>
          </label>
          {subjects.length > 0 && (
            <label>Fiche
              <select value={subject} onChange={(e) => { setSubject(e.target.value); setLabel(subjects.find((s) => s.id === e.target.value)?.title || label); }}>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
              </select>
            </label>
          )}
          <label>Libellé<input value={label} onChange={(e) => setLabel(e.target.value)} /></label>
          <button className="aw-solid">Créer un lien de 30 jours</button>
        </form>
        {made && <p className="aw-note">Lien local : <a href={made}>{made}</a></p>}
        <ul className="aw-records">
          {links.map((l) => (
            <li key={l.token}>
              <span><strong>{l.label}</strong><small>{l.role}{l.revoked ? " · révoqué" : ""} · jusqu’au {new Date(l.expires).toLocaleDateString("fr-FR")}</small></span>
              {!l.revoked && <Go href={"/acces/" + l.token} className="aw-textlink">Ouvrir</Go>}
              {!l.revoked && <button type="button" className="aw-ghost" onClick={() => revokeLink(l.token)}>Révoquer</button>}
            </li>
          ))}
          {links.length === 0 && <li className="aw-empty">Aucun accès préparé.</li>}
        </ul>
      </section>

      <section id="me">
        <h2>ME · identité</h2>
        <p className="aw-note">{ready ? (vault === "locked" ? "Coffre verrouillé. L’écran montre la démonstration, pas votre mémoire." : personal ? "Mémoire personnelle sur cet appareil." : "Vous lisez encore la démonstration Camille & Gabriel. La première écriture la rend personnelle.") : "Ouverture…"} {vault === "locked" ? "" : couple(memory)}</p>
        <form className="aw-form" onSubmit={(e) => {
          e.preventDefault();
          setErr("");
          void save({ ...memory, profile }, "Repères du mariage").catch((er: Error) => setErr(er.message));
        }}>
          <label>Premier prénom<input value={profile.first} onChange={(e) => setProfile({ ...profile, first: e.target.value })} required /></label>
          <label>Second prénom<input value={profile.second} onChange={(e) => setProfile({ ...profile, second: e.target.value })} required /></label>
          <label>Date<input type="date" value={profile.date} onChange={(e) => setProfile({ ...profile, date: e.target.value })} required /></label>
          <label>Lieu<input value={profile.place} onChange={(e) => setProfile({ ...profile, place: e.target.value })} required /></label>
          <label>Enveloppe (€)<input type="number" min={1} value={profile.budget} onChange={(e) => setProfile({ ...profile, budget: Number(e.target.value) })} /></label>
          <label>Menu<textarea rows={4} value={profile.menu} onChange={(e) => setProfile({ ...profile, menu: e.target.value })} /></label>
          {err && <p className="aw-error" role="alert">{err}</p>}
          <button className="aw-solid">Enregistrer les repères</button>
        </form>
      </section>

      <section id="memoire">
        <h2>Coffre local</h2>
        <p>La mémoire de cet appareil peut rester chiffrée dans le navigateur. La phrase ne quitte pas votre tête : elle n’est pas enregistrée. Verrouiller efface la copie lisible de l’écran. Ce n’est pas un fichier à emporter.</p>
        <p className="aw-note">{vault === "open" ? "Coffre ouvert. Les prochaines écritures restent chiffrées ici." : vault === "locked" ? "Coffre présent, fermé." : "Aucun coffre. La mémoire personnelle, s’il y en a une, est encore en clair sur cet appareil."}</p>
        <form className="aw-form" onSubmit={async (e) => {
          e.preventDefault();
          setErr("");
          try {
            if (vault === "locked") await unlockVault(phrase);
            else await protectVault(phrase);
            setPhrase("");
          } catch (er) { setErr((er as Error).message); }
        }}>
          <label>{vault === "locked" ? "Phrase pour ouvrir" : "Phrase pour protéger cet appareil"}
            <input type="password" autoComplete={vault === "locked" ? "current-password" : "new-password"} minLength={14} value={phrase} onChange={(e) => setPhrase(e.target.value)} required />
          </label>
          <div className="aw-actions">
            <button className="aw-solid">{vault === "locked" ? "Déverrouiller" : vault === "open" ? "Changer la phrase du coffre" : "Activer le coffre"}</button>
            {vault === "open" && <button type="button" className="aw-ghost" onClick={lockVault}>Verrouiller</button>}
          </div>
        </form>

        <h2>Copie à emporter</h2>
        <p className="aw-note">Distinct du coffre. Le JSON en clair contient les montants et les noms. Le fichier .aime.json est un export chiffré : il ne déverrouille pas le stockage de cet appareil, et le coffre ne remplace pas ce fichier.</p>
        <div className="aw-actions">
          <button type="button" className="aw-solid" onClick={() => download(JSON.stringify(memory, null, 2), "aime-mariage.json")}>Télécharger le JSON</button>
          <label className="aw-ghost">Importer<input type="file" accept="application/json" hidden onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try { importMemory(JSON.parse(await file.text())); } catch (er) { setErr((er as Error).message); }
          }} /></label>
        </div>
        <form className="aw-form" onSubmit={async (e) => {
          e.preventDefault();
          setErr("");
          try {
            const sealed = await sealFile(memory, phrase);
            download(JSON.stringify(sealed), "aime-mariage.aime.json");
          } catch (er) { setErr((er as Error).message); }
        }}>
          <label>Phrase de la copie<input type="password" autoComplete="new-password" minLength={14} value={phrase} onChange={(e) => setPhrase(e.target.value)} /></label>
          <button className="aw-solid">Chiffrer une copie</button>
        </form>
        <label className="aw-ghost">Ouvrir une copie chiffrée<input type="file" accept="application/json" hidden onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const pass = prompt("Phrase secrète de la copie");
          if (!pass) return;
          try {
            const value = await openFile(JSON.parse(await file.text()), pass);
            if (!importCheck(value)) throw Error("Contenu inattendu.");
            importMemory(value as Memory);
          } catch (er) { setErr((er as Error).message); }
        }} /></label>
        <h3>Journal</h3>
        <ul className="aw-journal">{journal.map((j) => <li key={j.at}><time dateTime={j.at}>{new Date(j.at).toLocaleString("fr-FR")}</time> {j.action}</li>)}{journal.length === 0 && <li>Aucune écriture personnelle.</li>}</ul>
        <button type="button" className="aw-ghost" onClick={resetDemo}>Revenir à la démonstration</button>
      </section>
    </div>
  );
}

export function AccessView({ token }: { token: string }) {
  const { memory, links, save, ready } = useWedding();
  const [err, setErr] = useState("");
  const [confirmed, setConfirmed] = useState<number | null>(null);
  const [declined, setDeclined] = useState<number | null>(null);
  if (!ready) return <p className="aw-page">Ouverture de l’accès…</p>;
  const link = links.find((l) => l.token === token);
  if (!link || link.revoked || Date.parse(link.expires) < Date.now()) {
    return <div className="aw-page"><h1>Cet accès n’est plus ouvert.</h1><p>Il a été révoqué, il a expiré, ou il n’existe pas sur cet appareil.</p></div>;
  }
  const view = projectView(memory, link.role, link.subjectId);
  const guest = "guest" in view ? view.guest : null;
  const moments = "moments" in view ? view.moments ?? [] : [];
  const seating = "seating" in view ? view.seating ?? [] : [];
  const tasks = "tasks" in view ? view.tasks ?? [] : [];
  const vendor = "vendor" in view ? view.vendor : undefined;
  const vendors = "vendors" in view ? view.vendors ?? [] : [];
  const c = confirmed ?? (guest?.confirmed ?? 0);
  const d = declined ?? (guest?.declined ?? 0);
  return (
    <div className="aw-page aw-access">
      <p className="aw-kicker">Accès {link.role} · {link.label}</p>
      <h1>{view.names.couple}</h1>
      <p>{new Date(view.names.date + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })} · {view.names.place}</p>
      <p>{view.names.dedication}</p>
      {moments.length > 0 && (
        <section>
          <h2>La journée</h2>
          <ol className="aw-day">{moments.map((m) => <li key={m.id}><time>{m.time}</time><span>{m.title}<small>{m.place} · {m.lane}</small></span></li>)}</ol>
        </section>
      )}
      {guest && (
        <form className="aw-form" onSubmit={(e) => {
          e.preventDefault();
          setErr("");
          if (c + d > guest.count) { setErr("Les réponses dépassent les places."); return; }
          void save(applyReply(memory, guest.id, c, d), "Réponse de " + guest.title).catch((er: Error) => setErr(er.message));
        }}>
          <h2>{guest.title}</h2>
          <p>{guest.count} places. Les montants du mariage ne sont pas dans cet accès.</p>
          {seating.length > 0 && <p>Tables : {seating.map((t) => "Table " + t.number + " · " + t.places).join(", ")}</p>}
          <label>Présents<input type="number" min={0} max={guest.count} value={c} onChange={(e) => setConfirmed(Number(e.target.value))} /></label>
          <label>Absents<input type="number" min={0} max={guest.count} value={d} onChange={(e) => setDeclined(Number(e.target.value))} /></label>
          {err && <p className="aw-error" role="alert">{err}</p>}
          <button className="aw-solid">Enregistrer la réponse</button>
        </form>
      )}
      {tasks.length > 0 && (
        <ul className="aw-records">
          {tasks.map((t) => (
            <li key={t.id}>
              {link.role === "temoin" || link.role === "organisateur" ? (
                <label><input type="checkbox" checked={t.done} onChange={() => void save(applyTask(memory, t.id, !t.done, link.role === "temoin" ? "Témoin" : undefined), "Tâche " + t.title)} />{t.title}<small>{t.due} · {t.role}</small></label>
              ) : <span>{t.title}</span>}
            </li>
          ))}
        </ul>
      )}
      {vendor !== undefined && <p>{vendor ? `${vendor.title} · ${vendor.category} · ${vendor.status}` : "Aucune fiche associée."} Les montants ne sont pas affichés.</p>}
      {vendors.length > 0 && <p className="aw-note">Vue organisateur : maisons et présences, sans enveloppe ni promesses.</p>}
      {vendors.length > 0 && <ul className="aw-records">{vendors.map((v) => <li key={v.id}><strong>{v.title}</strong><small>{v.category} · {v.status}</small></li>)}</ul>}
    </div>
  );
}

export function CoupleSite() {
  const { memory, ready } = useWedding();
  if (!ready) return <p className="aw-page">Composition du site…</p>;
  const built = buildComposition(memory, "site");
  return (
    <div className="aw-site">
      <p className="aw-site-banner"><span className="aw-kicker">Site des mariés</span> Composition générée. Les coulisses et les montants n’y figurent pas. Ce n’est pas une adresse publique.</p>
      <h1 className="aw-sr">{couple(memory)}</h1>
      <div className="aime-edition" dangerouslySetInnerHTML={{ __html: built.pages[0] || "" }} />
      <p className="aw-page"><Go href="/studio/site" className="aw-textlink">Revenir au studio</Go></p>
    </div>
  );
}
