#!/usr/bin/env node
/**
 * Prepare ./dist for Cloudflare Workers static assets + SPA fallback.
 * Source: the client files emitted by `vite build` (.vercel/output/static).
 * No API key, no remote service.
 */
import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const source = join(root, ".vercel/output/static");
const dist = join(root, "dist");

await mkdir(dist, { recursive: true });
await cp(source, dist, { recursive: true });

const assets = await readdir(join(dist, "assets"));
const js = assets.find((f) => f.startsWith("index-") && f.endsWith(".js"));
const css = assets.find((f) => f.startsWith("styles-") && f.endsWith(".css"));
if (!js) throw new Error("Client entry index-*.js introuvable dans dist/assets.");

const html = `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>AIME® Wedding — The Universal Wedding Experience</title>
    <meta name="description" content="Imaginez votre mariage. AIME compose le reste." />
    <meta name="theme-color" content="#141318" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@360;460;520;600;700&display=swap" />
    ${css ? `<link rel="stylesheet" href="/assets/${css}" />` : ""}
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/assets/${js}"></script>
  </body>
</html>
`;
await writeFile(join(dist, "index.html"), html);
console.log(`[cf-dist] dist prêt · entrée /assets/${js}`);
