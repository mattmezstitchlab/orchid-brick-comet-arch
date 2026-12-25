import { useId, useMemo, useRef, useState } from "react";
import { officialDay } from "@/lib/wedding/dial";
import { impactOf } from "@/lib/wedding/convergence";
import { hour, minute, type Memory } from "@/lib/wedding/model";
import { useWedding } from "@/lib/wedding/store";
import { Modal } from "./ui";

export function Dial({
  memory,
  selected,
  onSelect,
  readOnly = false,
}: {
  memory: Memory;
  selected: string;
  onSelect: (id: string) => void;
  readOnly?: boolean;
}) {
  const id = useId();
  const { save } = useWedding();
  const [move, setMove] = useState<{ id: string; time: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const drag = useRef<{ id: string; x: number; y: number } | null>(null);
  const svg = useMemo(() => officialDay(memory, selected, id), [memory, selected, id]);
  const moment = move ? memory.moments.find((x) => x.id === move.id) : null;
  const proposed = move && moment ? { ...memory, moments: memory.moments.map((e) => (e.id === move.id ? { ...e, time: move.time } : e)) } : null;

  return (
    <>
      <div
        className="aw-dial"
        onPointerDown={(e) => {
          const key = (e.target as Element).closest("[data-radial-item]")?.getAttribute("data-radial-item");
          if (!key || e.button !== 0 || readOnly) return;
          drag.current = { id: key, x: e.clientX, y: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerUp={(e) => {
          const start = drag.current;
          drag.current = null;
          if (!start) return;
          onSelect(start.id);
          if (readOnly || Math.hypot(e.clientX - start.x, e.clientY - start.y) < 8) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const angle = (Math.atan2(e.clientX - rect.left - rect.width / 2, -(e.clientY - rect.top - rect.height / 2)) + Math.PI * 2) % (Math.PI * 2);
          setError("");
          setMove({ id: start.id, time: hour(Math.round((angle / (Math.PI * 2)) * 144) * 10) });
        }}
        onClick={(e) => {
          const key = (e.target as Element).closest("[data-radial-item]")?.getAttribute("data-radial-item");
          if (key) onSelect(key);
        }}
        onKeyDown={(e) => {
          const key = (e.target as Element).closest("[data-radial-item]")?.getAttribute("data-radial-item");
          if (!key) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect(key);
          }
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            const events = [...memory.moments].sort((a, b) => String(a.time).localeCompare(String(b.time)));
            if (readOnly) {
              const i = events.findIndex((x) => x.id === key);
              if (i >= 0) onSelect(String(events[(i + (e.key === "ArrowRight" ? 1 : -1) + events.length) % events.length]!.id));
              return;
            }
            const event = memory.moments.find((x) => x.id === key);
            if (!event) return;
            onSelect(key);
            setMove({ id: key, time: hour(minute(String(event.time)) + (e.key === "ArrowLeft" ? -10 : 10)) });
          }
        }}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      {moment && move && proposed && (
        <Modal title="Déplacer ce moment ?" kicker="JOUR J · DIX MINUTES" onClose={() => setMove(null)}>
          <p>« {moment.title} » passera de {String(moment.time)} à {move.time}. Le programme et les parcours suivent cet horaire. Rien n’est envoyé à l’extérieur.</p>
          <ul className="aw-effects">
            {impactOf(memory, proposed).effects.slice(0, 6).map((e) => (
              <li key={e.label}><span>{e.label}</span><b>{e.before}</b><em>→</em><b>{e.after}</b></li>
            ))}
          </ul>
          {error && <p className="aw-error" role="alert">{error}</p>}
          <div className="aw-actions">
            <button type="button" className="aw-ghost" onClick={() => setMove(null)}>Annuler</button>
            <button
              type="button"
              className="aw-solid"
              disabled={busy}
              onClick={() => {
                setBusy(true);
                void save(proposed, "Horaire actualisé : " + moment.title, { reviewed: true })
                  .then(() => setMove(null))
                  .catch((err: Error) => setError(err.message))
                  .finally(() => setBusy(false));
              }}
            >
              {busy ? "Enregistrement…" : "Confirmer l’horaire"}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
