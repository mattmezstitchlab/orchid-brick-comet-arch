import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { impactOf, type Impact } from "./convergence.ts";
import { importCheck, type Memory } from "./model.ts";
import { demonstration } from "./seed.ts";
import { openVault, reseal, sealVault } from "./privacy.ts";
import type { AccessLink } from "./project.ts";

type Meta = { personal: boolean; revision: number; journal: { at: string; action: string }[] };
type Review = { plan: Impact; action: string };

type Vault = "absent" | "locked" | "open";

type Store = {
  ready: boolean;
  memory: Memory;
  personal: boolean;
  revision: number;
  journal: Meta["journal"];
  notice: string;
  review: Review | null;
  links: AccessLink[];
  vault: Vault;
  save: (next: Memory, action: string, options?: { reviewed?: boolean }) => Promise<void>;
  decide: (accept: boolean) => void;
  resetDemo: () => void;
  importMemory: (value: unknown) => void;
  createLink: (link: Omit<AccessLink, "token" | "expires"> & { days: number }) => AccessLink;
  revokeLink: (token: string) => void;
  notify: (s: string) => void;
  protectVault: (pass: string) => Promise<void>;
  unlockVault: (pass: string) => Promise<void>;
  lockVault: () => void;
};

const Ctx = createContext<Store | null>(null);
const MEMORY = "aime-wedding-memory-v1";
const LINKS = "aime-wedding-links-v1";
const META = "aime-wedding-meta-v1";
const VAULT = "aime-wedding-vault-v1";

function readMeta(): Meta {
  try {
    const raw = JSON.parse(localStorage.getItem(META) || "");
    if (raw && typeof raw.revision === "number" && Array.isArray(raw.journal)) return raw;
  } catch { /* demonstration */ }
  return { personal: false, revision: 1, journal: [] };
}

export function useWedding() {
  const v = useContext(Ctx);
  if (!v) throw Error("Mémoire indisponible.");
  return v;
}

export function WeddingProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [memory, setMemory] = useState<Memory>(demonstration);
  const [meta, setMeta] = useState<Meta>({ personal: false, revision: 1, journal: [] });
  const [links, setLinks] = useState<AccessLink[]>([]);
  const [vault, setVault] = useState<Vault>("absent");
  const [notice, notify] = useState("");
  const [review, setReview] = useState<Review | null>(null);
  const resolver = useRef<((v: boolean) => void) | null>(null);
  const active = useRef(false);
  const memoryRef = useRef(memory);
  const metaRef = useRef(meta);
  const vaultRef = useRef<Vault>("absent");
  const keyRef = useRef<{ key: CryptoKey; salt: string; kind: string } | null>(null);
  memoryRef.current = memory;
  metaRef.current = meta;
  vaultRef.current = vault;

  const decide = useCallback((v: boolean) => {
    const resolve = resolver.current;
    resolver.current = null;
    setReview(null);
    resolve?.(v);
  }, []);

  useEffect(() => {
    try {
      const sealed = JSON.parse(localStorage.getItem(VAULT) || "null");
      if (sealed?.signature === "AIME-ENCRYPTED" && sealed.kind === "vault") {
        setVault("locked");
      } else {
        const stored = JSON.parse(localStorage.getItem(MEMORY) || "null");
        if (importCheck(stored)) setMemory(stored);
        setVault("absent");
      }
      const rawLinks = JSON.parse(localStorage.getItem(LINKS) || "[]");
      if (Array.isArray(rawLinks)) setLinks(rawLinks);
      setMeta(readMeta());
    } catch { /* keep demonstration */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => notify(""), 4200);
    return () => clearTimeout(t);
  }, [notice]);

  const persist = useCallback(async (next: Memory, action: string) => {
    if (vaultRef.current === "locked") throw Error("Le coffre est verrouillé. Déverrouillez-le avant d’écrire.");
    const journal = [{ at: new Date().toISOString(), action }, ...metaRef.current.journal].slice(0, 60);
    const nextMeta = { personal: true, revision: metaRef.current.revision + 1, journal };
    if (keyRef.current) {
      const sealed = await reseal(next, keyRef.current);
      localStorage.setItem(VAULT, JSON.stringify(sealed));
      localStorage.removeItem(MEMORY);
    } else {
      localStorage.setItem(MEMORY, JSON.stringify(next));
    }
    localStorage.setItem(META, JSON.stringify(nextMeta));
    setMemory(next);
    setMeta(nextMeta);
  }, []);

  const save: Store["save"] = useCallback(async (next, action, options = {}) => {
    if (active.current) throw Error("Une modification attend déjà votre validation.");
    const plan = impactOf(memoryRef.current, next);
    if (!plan.changed) {
      notify("La mémoire est déjà à jour.");
      return;
    }
    active.current = true;
    try {
      if (plan.important && !options.reviewed) {
        const yes = await new Promise<boolean>((resolve) => {
          resolver.current = resolve;
          setReview({ plan, action });
        });
        if (!yes) throw Error("Brouillon conservé. Aucun changement enregistré.");
      }
      await persist(next, action);
      notify(keyRef.current ? "Coffre actualisé · " + (plan.targets.slice(0, 3).join(" · ") || action) : "Mémoire actualisée · " + (plan.targets.slice(0, 3).join(" · ") || action));
    } finally {
      active.current = false;
    }
  }, [persist]);

  const resetDemo = useCallback(() => {
    localStorage.removeItem(MEMORY);
    localStorage.removeItem(VAULT);
    localStorage.removeItem(LINKS);
    localStorage.setItem(META, JSON.stringify({ personal: false, revision: 1, journal: [] }));
    keyRef.current = null;
    setVault("absent");
    setMemory(demonstration);
    setLinks([]);
    setMeta({ personal: false, revision: 1, journal: [] });
    notify("Démonstration restaurée. Le coffre et les écritures de cet appareil ont été effacés.");
  }, []);

  const importMemory = useCallback((value: unknown) => {
    if (vaultRef.current === "locked") throw Error("Déverrouillez le coffre avant d’importer.");
    if (!importCheck(value)) throw Error("Ce fichier ne correspond pas à une mémoire AIME Wedding.");
    void persist(value, "Import d’une mémoire").then(() => notify("Mémoire importée sur cet appareil.")).catch((e: Error) => notify(e.message));
  }, [persist]);

  const protectVault = useCallback(async (pass: string) => {
    if (vaultRef.current === "locked") throw Error("Déverrouillez le coffre actuel avant d’en changer la phrase.");
    const sealed = await sealVault(memoryRef.current, pass);
    const opened = await openVault(sealed, pass);
    keyRef.current = opened.ctx;
    localStorage.setItem(VAULT, JSON.stringify(sealed));
    localStorage.removeItem(MEMORY);
    setVault("open");
    notify("Coffre local activé. La mémoire en clair a été retirée de cet appareil.");
  }, []);

  const unlockVault = useCallback(async (pass: string) => {
    const sealed = JSON.parse(localStorage.getItem(VAULT) || "null");
    const opened = await openVault(sealed, pass);
    if (!importCheck(opened.value)) throw Error("Le coffre ne contient pas une mémoire AIME Wedding.");
    keyRef.current = opened.ctx;
    setMemory(opened.value);
    setVault("open");
    notify("Coffre ouvert sur cet appareil. La phrase n’est pas mémorisée.");
  }, []);

  const lockVault = useCallback(() => {
    if (vaultRef.current !== "open") return;
    keyRef.current = null;
    setMemory(demonstration);
    setVault("locked");
    notify("Coffre verrouillé. L’écran revient à la démonstration, sans votre mémoire.");
  }, []);

  const createLink: Store["createLink"] = useCallback((draft) => {
    const link: AccessLink = {
      token: crypto.randomUUID().replace(/-/g, ""),
      role: draft.role,
      subjectId: draft.subjectId,
      label: draft.label,
      expires: new Date(Date.now() + draft.days * 86400000).toISOString(),
    };
    const next = [link, ...links];
    localStorage.setItem(LINKS, JSON.stringify(next));
    setLinks(next);
    return link;
  }, [links]);

  const revokeLink = useCallback((token: string) => {
    const next = links.map((l) => (l.token === token ? { ...l, revoked: true } : l));
    localStorage.setItem(LINKS, JSON.stringify(next));
    setLinks(next);
    notify("Accès révoqué sur cet appareil.");
  }, [links]);

  const value = useMemo<Store>(() => ({
    ready, memory, personal: meta.personal, revision: meta.revision, journal: meta.journal, notice, review, links, vault,
    save, decide, resetDemo, importMemory, createLink, revokeLink, notify, protectVault, unlockVault, lockVault,
  }), [ready, memory, meta, notice, review, links, vault, save, decide, resetDemo, importMemory, createLink, revokeLink, protectVault, unlockVault, lockVault]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
