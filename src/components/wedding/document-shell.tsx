import type { ReactNode } from "react";

export function DocumentShell({
  kicker,
  title,
  version,
  date,
  children,
}: {
  kicker: string;
  title: string;
  version: string;
  date: string;
  children: ReactNode;
}) {
  return (
    <article className="aw-docshell">
      <header>
        <p>{kicker}</p>
        <h1>{title}</h1>
        <p>Version {version} · {date}</p>
      </header>
      <div>{children}</div>
      <footer>
        <span>AIME® · La vie. Ensemble.</span>
        <span>{version}</span>
      </footer>
    </article>
  );
}
