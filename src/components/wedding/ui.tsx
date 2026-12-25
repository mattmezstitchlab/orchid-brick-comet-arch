import { useEffect, useRef, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";

const alias: Record<string, string> = {
  "jour-j": "i-clock",
  "compte-a-rebours": "i-calendar",
  invites: "u-association",
  confirmations: "i-mail",
  organisation: "i-list",
  prestataires: "u-activite-pro",
  musique: "i-music",
  documents: "i-folder",
  souvenirs: "i-image",
  budget: "u-budget",
  cagnotte: "u-aides",
  placement: "i-grid",
  edit: "i-pencil",
  calendar: "i-calendar",
  pin: "i-pin",
  search: "i-search",
  close: "i-close",
  check: "i-check",
  plus: "i-plus",
  prev: "i-arrow",
  next: "i-arrow",
  access: "i-access",
  link: "i-link",
  lock: "i-lock",
  moon: "i-moon",
  sun: "i-sun",
};

export function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const id = /^(?:i-|u-)/.test(name) ? name : alias[name];
  if (!id) return null;
  const flip = name === "prev" ? "aw-flip" : undefined;
  return (
    <svg className={flip} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <use href={`/sprite.svg#${id}`} />
    </svg>
  );
}

export function Go({
  href,
  className,
  children,
  current,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  current?: boolean;
}) {
  const nav = useNavigate();
  return (
    <a
      href={href}
      className={className}
      aria-current={current ? "page" : undefined}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        void nav({ to: href as never });
      }}
    >
      {children}
    </a>
  );
}

export function CTA({
  href,
  children,
  onClick,
  compact,
}: {
  href?: string;
  children: ReactNode;
  onClick?: () => void;
  compact?: boolean;
}) {
  const className = "aw-cta" + (compact ? " is-compact" : "");
  const inner = (
    <>
      <span>{children}</span>
      <span className="aw-pearl" aria-hidden="true">↗</span>
    </>
  );
  if (href) return <Go href={href} className={className}>{inner}</Go>;
  return (
    <button type="button" className={className} onClick={onClick}>
      {inner}
    </button>
  );
}

export function Modal({
  title,
  kicker,
  children,
  onClose,
  wide,
}: {
  title: string;
  kicker?: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const d = ref.current;
    const prev = document.activeElement as HTMLElement | null;
    d?.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      d?.close();
      document.body.style.overflow = overflow;
      prev?.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={"aw-modal" + (wide ? " is-wide" : "")}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close.current();
      }}
      onClick={(e) => {
        if (e.target !== ref.current || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close.current();
      }}
    >
      <div className="aw-modal-head">
        <div>
          {kicker && <p className="aw-kicker">{kicker}</p>}
          <h2>{title}</h2>
        </div>
        <button type="button" className="aw-iconbtn" aria-label="Fermer" onClick={onClose}>
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  );
}

export function Rosette({ id = "hero-rosette", className = "" }: { id?: string; className?: string }) {
  return (
    <svg className={"aw-rosette " + className} viewBox="0 0 200 200" aria-hidden="true">
      <use href={`/sprite.svg#${id}`} />
    </svg>
  );
}
