import { r as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, _ as createFileRoute, b as useRouter, d as HeadContent, f as useRouterState, g as lazyRouteComponent, h as Outlet, m as createRouter, qt as require_react, u as Scripts, v as createRootRoute, y as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as TriangleAlert } from "../_libs/lucide-react.mjs";
import { a as union, i as string, n as number, r as object, t as literal } from "../_libs/zod.mjs";
// node_modules/.nitro/vite/services/ssr/assets/router-BPNBSnp-.js
var import_jsx_runtime = require_jsx_runtime();
var import_react = /* @__PURE__ */ __toESM(require_react());
var __defProp = Object.defineProperty;
var __exportAll = (all, flags) => {
	let target = Object.setPrototypeOf({}, null);
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!(flags & 1)) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return flags & 2 ? target : Object.preventExtensions(target);
};
var FALLBACK_MESSAGE = "An unexpected error occurred. Try reloading the page.";
function errorMessage(error) {
	if (error instanceof Error && error.message) return error.message;
	if (typeof error === "string" && error) return error;
	return FALLBACK_MESSAGE;
}
function AppErrorComponent({ error }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-red-500",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
					className: "size-10",
					strokeWidth: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-lg font-semibold",
				children: "Something went wrong"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-md text-sm break-words text-zinc-500 dark:text-zinc-400",
				children: errorMessage(error)
			})
		]
	});
}
/**
* Path-based preview hosts serve the dev server under `/{port_id}/` and strip
* that prefix before forwarding, so SSR sees `/` while the browser URL keeps the
* prefix. TanStack Start resets `basepath` on hydration, so a `rewrite` keeps
* client routing and generated links aligned with the public URL.
*/
var PATH_BASED_PREVIEW_HOSTS = /* @__PURE__ */ new Set([
	"preview.grok.genai.mil",
	"preview.grok.mil",
	"preview.grokgsac.com"
]);
var PORT_ID_PREFIX = /^\/hds-[a-z0-9]+-\d+-[a-z0-9]+(?=\/|$)/i;
function previewPathPrefix(hostname, pathname) {
	if (!PATH_BASED_PREVIEW_HOSTS.has(hostname.toLowerCase())) return void 0;
	return PORT_ID_PREFIX.exec(pathname)?.[0];
}
function prefixRewrite(prefix) {
	return {
		input: ({ url }) => {
			if (url.pathname === prefix) url.pathname = "/";
			else if (url.pathname.startsWith(`${prefix}/`)) url.pathname = url.pathname.slice(prefix.length);
			return url;
		},
		output: ({ url }) => {
			url.pathname = `${prefix}${url.pathname}`;
			return url;
		}
	};
}
function previewPathRewrite() {
	if (typeof window === "undefined") return void 0;
	const prefix = previewPathPrefix(window.location.hostname, window.location.pathname);
	return prefix ? prefixRewrite(prefix) : void 0;
}
/**
* App-wide client provider mounted once near the root (in `src/routes/__root.tsx`):
*
*   <AuthProvider><Outlet /></AuthProvider>
*
* Better Auth's React client (`@/lib/auth/client`) needs NO context provider —
* its `useSession()` works standalone — so this is a passthrough today. It's
* kept as the single, stable mount point for any future client-side providers
* (e.g. a toast or theme provider) without churning the root shell.
*/
function AuthProvider({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
var CONNECTOR_TOKEN_READY_EVENT = "grok:connector-token-ready";
function isGrokEmbedderOrigin(origin) {
	try {
		const url = new URL(origin);
		if (url.protocol !== "https:" && url.protocol !== "http:") return false;
		const host = url.hostname.toLowerCase();
		if (host === "grok.com" || host.endsWith(".grok.com")) return true;
		if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return true;
		return false;
	} catch {
		return false;
	}
}
function isSandboxPreviewGuestHost(hostname) {
	const host = hostname.toLowerCase();
	return host === "grok-sandbox.com" || host.endsWith(".grok-sandbox.com");
}
function isRemintPreviewPair(guestHost, parentHost) {
	const guest = guestHost.toLowerCase();
	const parent = parentHost.toLowerCase();
	const i = guest.indexOf(".preview.");
	if (i <= 0) return false;
	const label = guest.slice(0, i);
	const rest = guest.slice(i + 9);
	if (label.includes(".") || !rest.includes(".")) return false;
	return parent === rest || parent === `grok.${rest}`;
}
function resolveParentEmbedderOrigin(parentIsSelf, referrer, ancestorOrigin, guestHostname = "") {
	if (parentIsSelf) return null;
	for (const candidate of [referrer, ancestorOrigin ?? ""].filter(Boolean)) try {
		const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
		if (url.protocol !== "https:" && url.protocol !== "http:") continue;
		if (isGrokEmbedderOrigin(url.origin)) return url.origin;
		if (isSandboxPreviewGuestHost(guestHostname) || isRemintPreviewPair(guestHostname, url.hostname)) return url.origin;
	} catch {}
	return null;
}
/**
* Guest side of the grok-web ↔ sandbox preview postMessage bridge.
*
* Activates only when this page is framed by an allowlisted Grok embedder.
* Top-level runs (download/export, local `npm run dev`, deployed sites) noop.
*/
var PREVIEW_BRIDGE_CHANNEL = "grok-preview-bridge";
var EnvelopeSchema = object({
	channel: literal(PREVIEW_BRIDGE_CHANNEL),
	version: number().int().positive(),
	type: string().min(1)
});
var HelloSchema = EnvelopeSchema.extend({ type: literal("hello") });
var NavigateSchema = EnvelopeSchema.extend({
	type: literal("navigate"),
	path: string().min(1)
});
var HistorySchema = EnvelopeSchema.extend({
	type: literal("history"),
	delta: union([literal(-1), literal(1)])
});
var ConnectorTokenReadySchema = EnvelopeSchema.extend({ type: literal("connector-token-ready") });
function isSafeBridgePath(path) {
	if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return false;
	try {
		return new URL(path, "https://preview.invalid").origin === "https://preview.invalid";
	} catch {
		return false;
	}
}
/**
* Origin of the Grok embedder framing this page, or null when the page runs
* top-level (download/export, local `npm run dev`, deployed sites) or under a
* non-Grok parent. Client-only; null during SSR.
*/
function resolveCurrentEmbedderOrigin() {
	if (typeof window === "undefined") return null;
	const ancestorOrigin = typeof location.ancestorOrigins !== "undefined" && location.ancestorOrigins.length > 0 ? location.ancestorOrigins[0] : null;
	return resolveParentEmbedderOrigin(window.parent === window, document.referrer, ancestorOrigin, window.location.hostname);
}
/**
* Install host↔guest messaging. Returns a dispose function.
* Noops (returns a no-op dispose) when not embedded under a Grok parent.
*/
function installPreviewHostBridge(options = {}) {
	const parentOrigin = resolveCurrentEmbedderOrigin();
	if (parentOrigin === null) return () => {};
	const ROOT_STATE_KEY = "__grokPreviewBridgeRoot";
	const originalPushState = window.history.pushState.bind(window.history);
	const originalReplaceState = window.history.replaceState.bind(window.history);
	const isAtHistoryRoot = () => {
		const state = window.history.state;
		return Boolean(state && typeof state === "object" && state[ROOT_STATE_KEY] === true);
	};
	try {
		const current = window.history.state;
		if (!(current !== null && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, ROOT_STATE_KEY))) {
			const isRoot = window.history.length <= 1;
			originalReplaceState(current && typeof current === "object" ? {
				...current,
				[ROOT_STATE_KEY]: isRoot
			} : { [ROOT_STATE_KEY]: isRoot }, "", window.location.href);
		}
	} catch {}
	const post = (message) => {
		window.parent.postMessage(message, parentOrigin);
	};
	const reportLocation = () => {
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "location",
			path: window.location.pathname || "/",
			search: window.location.search,
			hash: window.location.hash
		});
	};
	const reportRoutes = () => {
		const paths = options.getRoutePaths?.() ?? [];
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "routes",
			paths
		});
	};
	const defaultNavigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		try {
			const url = new URL(path, window.location.origin);
			if (url.origin !== window.location.origin) return;
			const next = `${url.pathname}${url.search}${url.hash}`;
			window.history.pushState(window.history.state, "", next);
			window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
		} catch {}
	};
	const navigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		if (options.navigate) {
			options.navigate(path);
			return;
		}
		defaultNavigate(path);
	};
	const announce = () => {
		reportLocation();
		reportRoutes();
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "ready"
		});
	};
	const onHello = (data) => {
		if (!HelloSchema.safeParse(data).success) return;
		announce();
	};
	const onNavigate = (data) => {
		const parsed = NavigateSchema.safeParse(data);
		if (!parsed.success) return;
		navigate(parsed.data.path);
		queueMicrotask(reportLocation);
	};
	const onHistory = (data) => {
		const parsed = HistorySchema.safeParse(data);
		if (!parsed.success) return;
		if (parsed.data.delta === -1 && isAtHistoryRoot()) return;
		window.history.go(parsed.data.delta);
	};
	const onConnectorTokenReady = (data) => {
		if (!ConnectorTokenReadySchema.safeParse(data).success) return;
		window.dispatchEvent(new Event(CONNECTOR_TOKEN_READY_EVENT));
	};
	const hostMessageHandlers = /* @__PURE__ */ new Map([
		["hello", onHello],
		["navigate", onNavigate],
		["history", onHistory],
		["connector-token-ready", onConnectorTokenReady]
	]);
	const onMessage = (event) => {
		if (event.source !== window.parent) return;
		if (event.origin !== parentOrigin) return;
		const envelope = EnvelopeSchema.safeParse(event.data);
		if (!envelope.success || envelope.data.version !== 1) return;
		hostMessageHandlers.get(envelope.data.type)?.(event.data);
	};
	const onPopState = () => {
		reportLocation();
	};
	const onHashChange = () => {
		reportLocation();
	};
	window.history.pushState = (data, unused, url) => {
		const next = data && typeof data === "object" ? {
			...data,
			[ROOT_STATE_KEY]: false
		} : data;
		originalPushState(next, unused, url);
		reportLocation();
	};
	window.history.replaceState = (data, unused, url) => {
		const next = isAtHistoryRoot() ? {
			...data && typeof data === "object" ? data : {},
			[ROOT_STATE_KEY]: true
		} : data;
		originalReplaceState(next, unused, url);
		reportLocation();
	};
	window.addEventListener("message", onMessage);
	window.addEventListener("popstate", onPopState);
	window.addEventListener("hashchange", onHashChange);
	announce();
	return () => {
		window.removeEventListener("message", onMessage);
		window.removeEventListener("popstate", onPopState);
		window.removeEventListener("hashchange", onHashChange);
		window.history.pushState = originalPushState;
		window.history.replaceState = originalReplaceState;
	};
}
/** Collect static path patterns from a TanStack route tree (best-effort). */
function collectRoutePathsFromTree(routeTree) {
	const paths = /* @__PURE__ */ new Set();
	const walk = (node) => {
		if (!node || typeof node !== "object") return;
		const record = node;
		const full = typeof record.fullPath === "string" ? record.fullPath : typeof record.path === "string" ? record.path : null;
		if (full !== null && full !== "") paths.add(full.startsWith("/") ? full : `/${full}`);
		else if (full === "") paths.add("/");
		const children = record.children;
		if (Array.isArray(children)) for (const child of children) walk(child);
		else if (children && typeof children === "object") for (const child of Object.values(children)) walk(child);
	};
	walk(routeTree);
	return [...paths];
}
/**
* Mount once in `__root.tsx` so the Grok preview chrome can drive navigation
* (and later receive registered routes). Noops when the app is not embedded.
*/
function PreviewHostBridge() {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		return installPreviewHostBridge({
			navigate: (path) => {
				router.history.push(path);
			},
			getRoutePaths: () => collectRoutePathsFromTree(router.routeTree)
		});
	}, [router]);
	return null;
}
function seatMap(guests, size) {
	const confirmed = guests.reduce((s, g) => s + g.confirmed, 0);
	const list = Array.from({ length: Math.max(1, Math.ceil(confirmed / size)) }, (_, i) => ({
		number: i + 1,
		seats: [],
		guestIds: []
	}));
	for (const g of guests) for (let i = 0; i < g.confirmed; i++) {
		const preferred = list[(Math.max(1, g.table) - 1) % list.length];
		const t = preferred.seats.length < size ? preferred : list.find((row) => row.seats.length < size);
		if (t) {
			t.seats.push(g.title + (g.confirmed > 1 ? " · " + (i + 1) : ""));
			t.guestIds.push(g.id);
		}
	}
	return list;
}
var guestPlacement = (tables, id) => tables.map((t) => ({
	number: t.number,
	places: t.guestIds.filter((g) => g === id).length
})).filter((t) => t.places > 0);
var euro = (n) => new Intl.NumberFormat("fr-FR", {
	style: "currency",
	currency: "EUR",
	minimumFractionDigits: 0,
	maximumFractionDigits: 2
}).format(n);
var dateFr = (s, short = false) => new Intl.DateTimeFormat("fr-FR", {
	day: "numeric",
	month: short ? "short" : "long",
	year: "numeric"
}).format(/* @__PURE__ */ new Date(s + "T12:00:00"));
var couple = (m) => m.profile.first + " & " + m.profile.second;
var sum = (r, k) => r.reduce((s, x) => s + (Number(x[k]) || 0), 0);
var calendarDays = (target, now = /* @__PURE__ */ new Date()) => Math.round((Date.parse(target + "T00:00:00Z") - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
var counts = (m) => ({
	guests: sum(m.guests, "count"),
	confirmed: sum(m.guests, "confirmed"),
	declined: sum(m.guests, "declined"),
	pending: sum(m.guests, "count") - sum(m.guests, "confirmed") - sum(m.guests, "declined"),
	cost: sum(m.vendors, "amount"),
	pledged: sum(m.pledges, "amount"),
	done: m.tasks.filter((x) => x.done).length,
	days: calendarDays(m.profile.date)
});
var minute = (time) => {
	const [a, b] = time.split(":").map(Number);
	return (a || 0) * 60 + (b || 0);
};
var hour = (n) => String(Math.floor((n + 1440) % 1440 / 60)).padStart(2, "0") + ":" + String((n + 1440) % 60).padStart(2, "0");
var ordered = (m) => [...m.moments].sort((a, b) => String(a.time).localeCompare(String(b.time)));
function tables(m) {
	return seatMap(m.guests.map((g) => ({
		id: g.id,
		title: g.title,
		confirmed: Number(g.confirmed) || 0,
		table: Number(g.table) || 1
	})), m.profile.table_size);
}
var uid = () => crypto.randomUUID();
var themeColors = {
	olive: {
		ink: "#434b39",
		paper: "#f7f5e9",
		accent: "#8a9474",
		label: "Olivier"
	},
	rose: {
		ink: "#704b51",
		paper: "#fcf3ee",
		accent: "#c69d9b",
		label: "Rose poudrée"
	},
	ink: {
		ink: "#292f37",
		paper: "#f4f3ef",
		accent: "#9e9caa",
		label: "Encre"
	}
};
var categories = [
	"moments",
	"guests",
	"vendors",
	"tasks",
	"tracks",
	"pledges",
	"documents",
	"souvenirs"
];
function importCheck(v) {
	if (!v || typeof v !== "object") return false;
	const m = v;
	return !!m.profile && typeof m.profile.first === "string" && typeof m.profile.second === "string" && /^\d{4}-\d{2}-\d{2}$/.test(m.profile.date) && Number.isFinite(Date.parse(m.profile.date)) && Number.isFinite(m.profile.budget) && m.profile.budget > 0 && !!themeColors[m.identity?.palette] && categories.every((k) => Array.isArray(m[k]) && m[k].length <= 500 && m[k].every((r) => typeof r?.id === "string" && typeof r?.title === "string"));
}
function download(data, name, type = "application/json") {
	const url = URL.createObjectURL(new Blob([data], { type }));
	const a = document.createElement("a");
	a.href = url;
	a.download = name;
	a.click();
	setTimeout(() => URL.revokeObjectURL(url), 1e3);
}
var graph = {
	names: [
		"Mon mariage",
		"Les neuf supports",
		"AIME Lien"
	],
	date: [
		"Compte à rebours",
		"Jour J",
		"Les neuf supports",
		"AIME Lien"
	],
	place: [
		"Jour J",
		"Les neuf supports",
		"AIME Lien"
	],
	budget: ["Budget", "Mon mariage"],
	table_size: [
		"Placement",
		"Plan de table",
		"Marque-place"
	],
	fund_goal: ["Cagnotte"],
	menu: ["Menu"],
	identity: ["Les neuf supports", "Documents"],
	guests: [
		"Invités",
		"Confirmations",
		"Placement",
		"Budget par invité",
		"Quantités du studio",
		"Plan de table",
		"Marque-place",
		"AIME Lien"
	],
	moments: [
		"Jour J",
		"Programme",
		"Site de mariage",
		"Musique",
		"Coordination prestataire",
		"AIME Lien"
	],
	vendors: [
		"Prestataires",
		"Budget",
		"Coordination Jour J",
		"AIME Lien"
	],
	tasks: [
		"Organisation",
		"Compte à rebours",
		"Parcours témoin et organisateur"
	],
	tracks: ["Musique", "Coordination Jour J"],
	pledges: ["Cagnotte"],
	documents: ["Documents", "Studio"],
	souvenirs: ["Souvenirs", "Album"]
};
var labels = {
	guests: "Invitations",
	moments: "Moments",
	vendors: "Prestataires",
	tasks: "Actions",
	tracks: "Morceaux",
	pledges: "Promesses",
	documents: "Documents",
	souvenirs: "Souvenirs"
};
var same = (a, b) => {
	if (a === b) return true;
	if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b)) return false;
	const ka = Object.keys(a).filter((k) => a[k] !== void 0), kb = Object.keys(b).filter((k) => b[k] !== void 0);
	return ka.length === kb.length && ka.every((k) => kb.includes(k) && same(a[k], b[k]));
};
var maxLanes = (m) => Math.max(0, ...m.moments.map((e) => m.moments.filter((o) => minute(o.time) <= minute(e.time) && minute(o.time) + o.duration > minute(e.time)).length));
function impactOf(old, next) {
	const targets = /* @__PURE__ */ new Set(), effects = [], records = [], notes = [];
	let changed = false, important = false;
	const mark = (key, review = false) => {
		changed = true;
		important ||= review;
		for (const t of graph[key] || []) targets.add(t);
	};
	const delta = (label, a, b, fmt = String) => {
		if (!same(a, b)) effects.push({
			label,
			before: fmt(a),
			after: fmt(b)
		});
	};
	const A = counts(old), B = counts(next), p = old.profile, q = next.profile;
	if (couple(old) !== couple(next)) {
		mark("names", true);
		delta("Signature du mariage", couple(old), couple(next));
	}
	for (const [field, label, fmt] of [
		[
			"date",
			"Date du mariage",
			dateFr
		],
		[
			"place",
			"Lieu du mariage",
			String
		],
		[
			"budget",
			"Enveloppe prévisionnelle",
			euro
		],
		[
			"table_size",
			"Places par table",
			String
		],
		[
			"fund_goal",
			"Objectif de la cagnotte",
			euro
		],
		[
			"menu",
			"Composition du menu",
			(x) => x || "Aucun met"
		]
	]) if (p[field] !== q[field]) {
		mark(field, true);
		delta(label, p[field], q[field], fmt);
	}
	if (p.date !== q.date) {
		delta("Jours avant le mariage", A.days, B.days);
		notes.push("Les échéances des tâches et les horaires saisis ne sont pas déplacés automatiquement.");
	}
	if (!same(old.identity, next.identity)) {
		const a = old.identity, b = next.identity;
		if (a.palette !== b.palette || a.swatch !== b.swatch || a.swatch_id !== b.swatch_id || !same(a.editorial, b.editorial)) mark("identity", true);
		else {
			changed = true;
			important = true;
			targets.add("Faire-part");
			targets.add("Site de mariage");
		}
		delta("Collection", a.palette, b.palette, (v) => ({
			olive: "Olivier",
			rose: "Rose poudrée",
			ink: "Encre"
		})[v] || String(v));
		delta("Accent", a.swatch_id || a.swatch || "Palette du mariage", b.swatch_id || b.swatch || "Palette du mariage");
		delta("Message partagé", a.dedication, b.dedication);
		if (!same(a.editorial, b.editorial)) {
			const show = (x) => x ? `${x.kind} · ${x.columns} colonnes · ${x.gap} px · ${x.scale} %` : "Composition de la collection";
			delta("Grammaire éditoriale", a.editorial, b.editorial, show);
		}
		notes.push("Les neuf compositions utilisent la même signature. Les fichiers déjà téléchargés restent inchangés.");
	}
	for (const k of categories) {
		const a = new Map(old[k].map((r) => [r.id, r])), b = new Map(next[k].map((r) => [r.id, r]));
		for (const id of /* @__PURE__ */ new Set([...a.keys(), ...b.keys()])) {
			const x = a.get(id), y = b.get(id);
			if (same(x, y)) continue;
			const removed = !!x && !y, entry = y || x;
			mark(k, removed || [
				"guests",
				"vendors",
				"moments",
				"pledges"
			].includes(k) || k === "tasks" && (x?.due !== y?.due || x?.role !== y?.role) || k === "tracks" && x?.moment_id !== y?.moment_id);
			records.push(`${labels[k]} · ${!x ? "ajout de " : removed ? "retrait de " : ""}${entry.title}`);
			if (x?.title !== y?.title) delta(labels[k], x?.title || "Aucune fiche", y?.title || "Fiche retirée");
			const fields = {
				vendors: [["amount", "Montant prévu"], ["status", "État déclaré"]],
				guests: [
					["count", "Places invitées"],
					["confirmed", "Présences déclarées"],
					["declined", "Absences déclarées"],
					["table", "Table souhaitée"]
				],
				moments: [
					["time", "Heure"],
					["duration", "Durée (min)"],
					["place", "Espace"],
					["lane", "Voie"],
					["vendor_id", "Prestataire associé"]
				],
				tasks: [
					["due", "Échéance"],
					["role", "Responsable"],
					["done", "Progression"]
				],
				tracks: [["moment_id", "Moment associé"]],
				pledges: [["amount", "Promesse déclarée"]]
			};
			if (x && y) for (const [key, label] of fields[k] || []) {
				const value = (r, m) => key === "vendor_id" ? m.vendors.find((v) => v.id === r[key])?.title || "Aucun" : key === "moment_id" ? m.moments.find((v) => v.id === r[key])?.title || "À programmer" : key === "amount" ? euro(r[key] || 0) : key === "done" ? r[key] ? "Terminée" : "À faire" : key === "due" ? dateFr(r[key]) : String(r[key] ?? (key === "declined" ? "0" : "—"));
				delta(label + " · " + entry.title, value(x, old), value(y, next));
			}
			if (removed && (k === "guests" || k === "vendors")) notes.push("Les accès personnels associés à cette fiche ne pourront plus l’ouvrir.");
		}
	}
	delta("Total des invitations", A.guests, B.guests);
	delta("Couverts et places confirmés", A.confirmed, B.confirmed);
	delta("Réponses en attente", A.pending, B.pending);
	delta("Dépenses prévues", A.cost, B.cost, euro);
	delta("Reste sur l’enveloppe", p.budget - A.cost, q.budget - B.cost, euro);
	delta("Budget par invité", A.guests ? euro(p.budget / A.guests) : "Non calculable", B.guests ? euro(q.budget / B.guests) : "Non calculable");
	delta("Total des promesses", A.pledged, B.pledged, euro);
	delta("Actions restantes", old.tasks.length - A.done, next.tasks.length - B.done);
	if (targets.has("Placement")) {
		const before = tables(old), after = tables(next);
		const distribution = (ts) => {
			const d = /* @__PURE__ */ new Map();
			for (const t of ts) for (const id of t.guestIds) {
				const k = id + ":" + t.number;
				d.set(k, (d.get(k) || 0) + 1);
			}
			return d;
		};
		const was = distribution(before), now = distribution(after);
		let retained = 0;
		for (const [k, n] of was) retained += Math.min(n, now.get(k) || 0);
		const continuing = old.guests.reduce((n, g) => n + Math.min(g.confirmed, next.guests.find((x) => x.id === g.id)?.confirmed || 0), 0);
		if (continuing > retained) notes.push(continuing - retained + " place(s) déjà confirmée(s) changeront de table.");
		delta("Tables avec des places attribuées", tables(old).filter((t) => t.seats.length).length, tables(next).filter((t) => t.seats.length).length);
		if (A.confirmed !== B.confirmed) notes.push("Le plan de table, les marque-places, les menus et les programmes sont recalculés à partir des présences déclarées.");
	}
	if (targets.has("Jour J")) delta("Voies simultanées nécessaires", maxLanes(old), maxLanes(next));
	if (B.cost > q.budget && (A.cost !== B.cost || p.budget !== q.budget)) notes.push("Le prévisionnel dépasse l’enveloppe de " + euro(B.cost - q.budget) + ".");
	if (targets.has("Prestataires") || targets.has("Cagnotte") || targets.has("Budget")) notes.push("Ce sont des montants déclaratifs : aucun paiement, engagement externe ou réservation.");
	return {
		changed,
		important,
		targets: [...targets],
		effects,
		records,
		notes: [...new Set(notes)]
	};
}
function instrumentStats(v) {
	const c = counts(v);
	return {
		"jour-j": [
			["Moments", String(v.moments.length)],
			["Voies simultanées", String(maxLanes(v))],
			["Graduations", "144"]
		],
		"compte-a-rebours": [
			["Jour J", dateFr(v.profile.date, true)],
			[c.days < 0 ? "Jours écoulés" : "Jours restants", String(Math.abs(c.days))],
			["À préparer", String(v.tasks.length - c.done)]
		],
		budget: [
			["Enveloppe", euro(v.profile.budget)],
			["Prévu", euro(c.cost)],
			["Reste prévisionnel", euro(v.profile.budget - c.cost)],
			["Par invité", c.guests ? euro(v.profile.budget / c.guests) : "—"]
		],
		invites: [
			["Invités", String(c.guests)],
			["Confirmés", String(c.confirmed)],
			["À attribuer", String(v.guests.find((g) => g.id === "reserve")?.count || 0)]
		],
		confirmations: [
			["Présents", String(c.confirmed)],
			["En attente", String(c.pending)],
			["Absents", String(c.declined)]
		],
		cagnotte: [["Promesses", euro(c.pledged)], ["Objectif", euro(v.profile.fund_goal)]],
		organisation: [["Terminées", String(c.done)], ["À réaliser", String(v.tasks.length - c.done)]],
		prestataires: [
			["Maisons", String(v.vendors.length)],
			["Confirmées", String(v.vendors.filter((x) => x.status === "Confirmé").length)],
			["Prévu", euro(c.cost)]
		],
		musique: [["Morceaux", String(v.tracks.length)], ["Programmés", String(v.tracks.filter((t) => v.moments.some((e) => e.id === t.moment_id)).length)]],
		placement: [
			["Tables", String(tables(v).filter((t) => t.seats.length).length)],
			["Capacité", String(v.profile.table_size)],
			["Places attribuées", String(c.confirmed)]
		],
		documents: [["En mémoire", String(v.documents.length)], ["Expressions", "9"]],
		souvenirs: [["Fragments", String(v.souvenirs.length)], ["Photos", String(v.souvenirs.filter((s) => s.image).length)]]
	};
}
/** Démonstration nommée. Aucune personne réelle. Remplacée dès la première écriture personnelle. */
var demonstration = {
	profile: {
		first: "Camille",
		second: "Gabriel",
		date: "2027-06-26",
		place: "Le jardin de Mont Noir",
		budget: 28e3,
		table_size: 8,
		fund_goal: 4e3,
		menu: "Tomates anciennes et huile d’olive\nVolaille rôtie, légumes du jardin\nFromages affinés\nFruits rouges"
	},
	identity: {
		palette: "olive",
		dedication: "Nous vous invitons à partager une journée lente, dehors, avec les personnes qui comptent.",
		editorial: {
			kind: "composition",
			columns: 12,
			gap: 8,
			scale: 100
		}
	},
	moments: [
		{
			id: "preparatifs",
			title: "Préparatifs",
			time: "10:00",
			duration: 90,
			place: "Maison",
			lane: "Coulisses",
			vendor_id: "fleuriste"
		},
		{
			id: "accueil",
			title: "Accueil des proches",
			time: "14:30",
			duration: 40,
			place: "Allée",
			lane: "Accueil",
			vendor_id: ""
		},
		{
			id: "ceremonie",
			title: "Cérémonie",
			time: "15:30",
			duration: 45,
			place: "Jardin",
			lane: "Célébration",
			vendor_id: "officiant"
		},
		{
			id: "photos",
			title: "Photographies",
			time: "15:40",
			duration: 50,
			place: "Verger",
			lane: "Coulisses",
			vendor_id: "photo"
		},
		{
			id: "vin",
			title: "Vin d’honneur",
			time: "16:30",
			duration: 90,
			place: "Terrasse",
			lane: "Réception",
			vendor_id: "traiteur"
		},
		{
			id: "diner",
			title: "Dîner",
			time: "19:30",
			duration: 120,
			place: "Orangerie",
			lane: "Réception",
			vendor_id: "traiteur"
		},
		{
			id: "bal",
			title: "Ouverture du bal",
			time: "22:00",
			duration: 150,
			place: "Orangerie",
			lane: "Fête",
			vendor_id: "musique"
		},
		{
			id: "fin",
			title: "Dernière danse",
			time: "00:30",
			duration: 30,
			place: "Orangerie",
			lane: "Fête",
			vendor_id: "musique"
		}
	],
	guests: [
		{
			id: "martin",
			title: "Famille Martin",
			count: 8,
			confirmed: 6,
			declined: 1,
			table: 1
		},
		{
			id: "camille",
			title: "Amis de Camille",
			count: 6,
			confirmed: 4,
			declined: 0,
			table: 2
		},
		{
			id: "gabriel",
			title: "Amis de Gabriel",
			count: 5,
			confirmed: 5,
			declined: 0,
			table: 2
		},
		{
			id: "temoins",
			title: "Les témoins",
			count: 4,
			confirmed: 4,
			declined: 0,
			table: 1
		},
		{
			id: "reserve",
			title: "Invitations à attribuer",
			count: 6,
			confirmed: 0,
			declined: 0,
			table: 3
		}
	],
	vendors: [
		{
			id: "traiteur",
			title: "Table du jardin",
			category: "Traiteur",
			amount: 9800,
			status: "Confirmé"
		},
		{
			id: "photo",
			title: "Atelier Lumière",
			category: "Photographie",
			amount: 2400,
			status: "Confirmé"
		},
		{
			id: "fleuriste",
			title: "Branche vive",
			category: "Fleurs",
			amount: 1600,
			status: "En discussion"
		},
		{
			id: "musique",
			title: "Quartet Nord",
			category: "Musique",
			amount: 1800,
			status: "Confirmé"
		},
		{
			id: "officiant",
			title: "Officiant",
			category: "Cérémonie",
			amount: 450,
			status: "Confirmé"
		},
		{
			id: "lieu",
			title: "Mont Noir",
			category: "Lieu",
			amount: 6200,
			status: "Confirmé"
		}
	],
	tasks: [
		{
			id: "menu",
			title: "Arrêter le menu",
			due: "2027-03-12",
			role: "Mariés",
			done: true
		},
		{
			id: "programme",
			title: "Relire le programme",
			due: "2027-05-20",
			role: "Témoin",
			done: false
		},
		{
			id: "plan",
			title: "Valider le plan de table",
			due: "2027-06-10",
			role: "Mariés",
			done: false
		},
		{
			id: "signal",
			title: "Poser la signalétique",
			due: "2027-06-26",
			role: "Organisateur",
			done: false
		},
		{
			id: "playlist",
			title: "Confirmer les morceaux",
			due: "2027-06-01",
			role: "Témoin",
			done: false
		}
	],
	tracks: [
		{
			id: "clair",
			title: "Clair de lune",
			artist: "Claude Debussy",
			moment_id: "ceremonie"
		},
		{
			id: "entree",
			title: "La mer",
			artist: "Charles Trenet",
			moment_id: "vin"
		},
		{
			id: "bal",
			title: "Le premier pas",
			artist: "Quartet Nord",
			moment_id: "bal"
		}
	],
	pledges: [{
		id: "p1",
		title: "Les témoins",
		amount: 400
	}, {
		id: "p2",
		title: "Famille Martin",
		amount: 800
	}],
	documents: [
		{
			id: "d-invitation",
			title: "Faire-part",
			kind: "invitation"
		},
		{
			id: "d-site",
			title: "Site de mariage",
			kind: "site"
		},
		{
			id: "d-menu",
			title: "Menu",
			kind: "menu"
		},
		{
			id: "d-place",
			title: "Marque-places",
			kind: "place"
		},
		{
			id: "d-signal",
			title: "Signalétique",
			kind: "signaletique"
		},
		{
			id: "d-programme",
			title: "Programme",
			kind: "programme"
		},
		{
			id: "d-tables",
			title: "Plan de table",
			kind: "tables"
		},
		{
			id: "d-merci",
			title: "Remerciements",
			kind: "merci"
		},
		{
			id: "d-album",
			title: "Livre de mariage",
			kind: "album"
		}
	],
	souvenirs: [{
		id: "s1",
		title: "Le premier dimanche",
		note: "Un déjeuner trop long, et la certitude que l’on resterait."
	}, {
		id: "s2",
		title: "Mont Noir, l’hiver",
		note: "Le lieu choisi sans liste, parce que le silence nous allait."
	}]
};
var enc = new TextEncoder();
var dec = new TextDecoder("utf-8", { fatal: true });
var signature = "AIME-ENCRYPTED";
var version = 1;
var iterations = 6e5;
var maxBytes = 22e6;
var bytes = (n) => crypto.getRandomValues(new Uint8Array(n));
var b64 = (a) => {
	let s = "";
	for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192));
	return btoa(s);
};
var unb64 = (s) => {
	if (typeof s !== "string" || s.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(s)) throw Error("Format chiffré invalide.");
	return Uint8Array.from(atob(s), (x) => x.charCodeAt(0));
};
var isEncrypted = (x) => x?.signature === signature;
var aad = (kind) => enc.encode("AIME|1|" + kind + "|PBKDF2-SHA256|600000|AES-256-GCM");
function validatePass(pass) {
	if (typeof pass !== "string" || pass.length < 14 || pass.length > 1024) throw Error("Choisissez une phrase secrète de 14 caractères minimum (plusieurs mots aléatoires sont préférables).");
}
var validKind = (k) => k === "vault" || k === "file";
async function derive(pass, salt) {
	validatePass(pass);
	if (!crypto?.subtle) throw Error("Le chiffrement nécessite un navigateur récent en HTTPS.");
	const base = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveKey"]);
	return crypto.subtle.deriveKey({
		name: "PBKDF2",
		salt,
		iterations,
		hash: "SHA-256"
	}, base, {
		name: "AES-GCM",
		length: 256
	}, false, ["encrypt", "decrypt"]);
}
async function create(pass, kind) {
	if (!validKind(kind)) throw Error("Type invalide.");
	const salt = bytes(16);
	return {
		key: await derive(pass, salt),
		salt: b64(salt),
		kind
	};
}
function validate(e, kind) {
	if (!isEncrypted(e) || e.version !== version || e.kind !== kind || !validKind(kind) || e.iterations !== iterations || e.kdf !== "PBKDF2-SHA256" || e.cipher !== "AES-256-GCM" || typeof e.ciphertext !== "string" || e.ciphertext.length > 4 * Math.ceil(22000016 / 3)) throw Error("Format chiffré non pris en charge.");
	const salt = unb64(e.salt), iv = unb64(e.iv);
	if (salt.length !== 16 || iv.length !== 12) throw Error("Format chiffré invalide.");
	return {
		salt,
		iv
	};
}
async function encrypt(value, ctx) {
	const raw = enc.encode(JSON.stringify(value));
	if (raw.length > maxBytes) throw Error("Ce registre est trop volumineux pour ce format.");
	const iv = bytes(12);
	const result = await crypto.subtle.encrypt({
		name: "AES-GCM",
		iv,
		additionalData: aad(ctx.kind),
		tagLength: 128
	}, ctx.key, raw);
	return {
		signature,
		version,
		kind: ctx.kind,
		kdf: "PBKDF2-SHA256",
		iterations,
		cipher: "AES-256-GCM",
		salt: ctx.salt,
		iv: b64(iv),
		ciphertext: b64(new Uint8Array(result))
	};
}
async function decrypt(e, pass, kind) {
	const { salt, iv } = validate(e, kind);
	if (typeof pass !== "string" || pass.length < 14 || pass.length > 1024) throw Error("Phrase secrète incorrecte ou contenu altéré. Réessayez.");
	const key = await derive(pass, salt);
	let raw;
	try {
		raw = await crypto.subtle.decrypt({
			name: "AES-GCM",
			iv,
			additionalData: aad(kind),
			tagLength: 128
		}, key, unb64(e.ciphertext));
	} catch {
		throw Error("Phrase secrète incorrecte ou contenu altéré. Réessayez.");
	}
	return {
		value: JSON.parse(dec.decode(raw)),
		ctx: {
			key,
			salt: e.salt,
			kind
		}
	};
}
async function sealFile(value, pass) {
	return encrypt(value, await create(pass, "file"));
}
async function openFile(e, pass) {
	return (await decrypt(e, pass, "file")).value;
}
/** Local vault. Distinct from a portable encrypted file (`sealFile`). */
async function sealVault(value, pass) {
	return encrypt(value, await create(pass, "vault"));
}
async function openVault(e, pass) {
	return decrypt(e, pass, "vault");
}
async function reseal(value, ctx) {
	return encrypt(value, ctx);
}
var Ctx = (0, import_react.createContext)(null);
var MEMORY = "aime-wedding-memory-v1";
var LINKS = "aime-wedding-links-v1";
var META = "aime-wedding-meta-v1";
var VAULT = "aime-wedding-vault-v1";
function readMeta() {
	try {
		const raw = JSON.parse(localStorage.getItem(META) || "");
		if (raw && typeof raw.revision === "number" && Array.isArray(raw.journal)) return raw;
	} catch {}
	return {
		personal: false,
		revision: 1,
		journal: []
	};
}
function useWedding() {
	const v = (0, import_react.useContext)(Ctx);
	if (!v) throw Error("Mémoire indisponible.");
	return v;
}
function WeddingProvider({ children }) {
	const [ready, setReady] = (0, import_react.useState)(false);
	const [memory, setMemory] = (0, import_react.useState)(demonstration);
	const [meta, setMeta] = (0, import_react.useState)({
		personal: false,
		revision: 1,
		journal: []
	});
	const [links, setLinks] = (0, import_react.useState)([]);
	const [vault, setVault] = (0, import_react.useState)("absent");
	const [notice, notify] = (0, import_react.useState)("");
	const [review, setReview] = (0, import_react.useState)(null);
	const resolver = (0, import_react.useRef)(null);
	const active = (0, import_react.useRef)(false);
	const memoryRef = (0, import_react.useRef)(memory);
	const metaRef = (0, import_react.useRef)(meta);
	const vaultRef = (0, import_react.useRef)("absent");
	const keyRef = (0, import_react.useRef)(null);
	memoryRef.current = memory;
	metaRef.current = meta;
	vaultRef.current = vault;
	const decide = (0, import_react.useCallback)((v) => {
		const resolve = resolver.current;
		resolver.current = null;
		setReview(null);
		resolve?.(v);
	}, []);
	(0, import_react.useEffect)(() => {
		try {
			const sealed = JSON.parse(localStorage.getItem(VAULT) || "null");
			if (sealed?.signature === "AIME-ENCRYPTED" && sealed.kind === "vault") setVault("locked");
			else {
				const stored = JSON.parse(localStorage.getItem(MEMORY) || "null");
				if (importCheck(stored)) setMemory(stored);
				setVault("absent");
			}
			const rawLinks = JSON.parse(localStorage.getItem(LINKS) || "[]");
			if (Array.isArray(rawLinks)) setLinks(rawLinks);
			setMeta(readMeta());
		} catch {}
		setReady(true);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!notice) return;
		const t = setTimeout(() => notify(""), 4200);
		return () => clearTimeout(t);
	}, [notice]);
	const persist = (0, import_react.useCallback)(async (next, action) => {
		if (vaultRef.current === "locked") throw Error("Le coffre est verrouillé. Déverrouillez-le avant d’écrire.");
		const journal = [{
			at: (/* @__PURE__ */ new Date()).toISOString(),
			action
		}, ...metaRef.current.journal].slice(0, 60);
		const nextMeta = {
			personal: true,
			revision: metaRef.current.revision + 1,
			journal
		};
		if (keyRef.current) {
			const sealed = await reseal(next, keyRef.current);
			localStorage.setItem(VAULT, JSON.stringify(sealed));
			localStorage.removeItem(MEMORY);
		} else localStorage.setItem(MEMORY, JSON.stringify(next));
		localStorage.setItem(META, JSON.stringify(nextMeta));
		setMemory(next);
		setMeta(nextMeta);
	}, []);
	const save = (0, import_react.useCallback)(async (next, action, options = {}) => {
		if (active.current) throw Error("Une modification attend déjà votre validation.");
		const plan = impactOf(memoryRef.current, next);
		if (!plan.changed) {
			notify("La mémoire est déjà à jour.");
			return;
		}
		active.current = true;
		try {
			if (plan.important && !options.reviewed) {
				if (!await new Promise((resolve) => {
					resolver.current = resolve;
					setReview({
						plan,
						action
					});
				})) throw Error("Brouillon conservé. Aucun changement enregistré.");
			}
			await persist(next, action);
			notify(keyRef.current ? "Coffre actualisé · " + (plan.targets.slice(0, 3).join(" · ") || action) : "Mémoire actualisée · " + (plan.targets.slice(0, 3).join(" · ") || action));
		} finally {
			active.current = false;
		}
	}, [persist]);
	const resetDemo = (0, import_react.useCallback)(() => {
		localStorage.removeItem(MEMORY);
		localStorage.removeItem(VAULT);
		localStorage.removeItem(LINKS);
		localStorage.setItem(META, JSON.stringify({
			personal: false,
			revision: 1,
			journal: []
		}));
		keyRef.current = null;
		setVault("absent");
		setMemory(demonstration);
		setLinks([]);
		setMeta({
			personal: false,
			revision: 1,
			journal: []
		});
		notify("Démonstration restaurée. Le coffre et les écritures de cet appareil ont été effacés.");
	}, []);
	const importMemory = (0, import_react.useCallback)((value) => {
		if (vaultRef.current === "locked") throw Error("Déverrouillez le coffre avant d’importer.");
		if (!importCheck(value)) throw Error("Ce fichier ne correspond pas à une mémoire AIME Wedding.");
		persist(value, "Import d’une mémoire").then(() => notify("Mémoire importée sur cet appareil.")).catch((e) => notify(e.message));
	}, [persist]);
	const protectVault = (0, import_react.useCallback)(async (pass) => {
		if (vaultRef.current === "locked") throw Error("Déverrouillez le coffre actuel avant d’en changer la phrase.");
		const sealed = await sealVault(memoryRef.current, pass);
		const opened = await openVault(sealed, pass);
		keyRef.current = opened.ctx;
		localStorage.setItem(VAULT, JSON.stringify(sealed));
		localStorage.removeItem(MEMORY);
		setVault("open");
		notify("Coffre local activé. La mémoire en clair a été retirée de cet appareil.");
	}, []);
	const unlockVault = (0, import_react.useCallback)(async (pass) => {
		const opened = await openVault(JSON.parse(localStorage.getItem(VAULT) || "null"), pass);
		if (!importCheck(opened.value)) throw Error("Le coffre ne contient pas une mémoire AIME Wedding.");
		keyRef.current = opened.ctx;
		setMemory(opened.value);
		setVault("open");
		notify("Coffre ouvert sur cet appareil. La phrase n’est pas mémorisée.");
	}, []);
	const lockVault = (0, import_react.useCallback)(() => {
		if (vaultRef.current !== "open") return;
		keyRef.current = null;
		setMemory(demonstration);
		setVault("locked");
		notify("Coffre verrouillé. L’écran revient à la démonstration, sans votre mémoire.");
	}, []);
	const createLink = (0, import_react.useCallback)((draft) => {
		const link = {
			token: crypto.randomUUID().replace(/-/g, ""),
			role: draft.role,
			subjectId: draft.subjectId,
			label: draft.label,
			expires: new Date(Date.now() + draft.days * 864e5).toISOString()
		};
		const next = [link, ...links];
		localStorage.setItem(LINKS, JSON.stringify(next));
		setLinks(next);
		return link;
	}, [links]);
	const revokeLink = (0, import_react.useCallback)((token) => {
		const next = links.map((l) => l.token === token ? {
			...l,
			revoked: true
		} : l);
		localStorage.setItem(LINKS, JSON.stringify(next));
		setLinks(next);
		notify("Accès révoqué sur cet appareil.");
	}, [links]);
	const value = (0, import_react.useMemo)(() => ({
		ready,
		memory,
		personal: meta.personal,
		revision: meta.revision,
		journal: meta.journal,
		notice,
		review,
		links,
		vault,
		save,
		decide,
		resetDemo,
		importMemory,
		createLink,
		revokeLink,
		notify,
		protectVault,
		unlockVault,
		lockVault
	}), [
		ready,
		memory,
		meta,
		notice,
		review,
		links,
		vault,
		save,
		decide,
		resetDemo,
		importMemory,
		createLink,
		revokeLink,
		protectVault,
		unlockVault,
		lockVault
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ctx.Provider, {
		value,
		children
	});
}
var instruments = [
	{
		code: "jour-j",
		title: "Jour J",
		icon: "i-clock",
		heading: "Vingt-quatre heures, cent quarante-quatre pas.",
		description: "Le cadran lit les moments, leurs durées, leurs chevauchements et leurs responsables. Un pas fait dix minutes.",
		list: "Les moments",
		add: "Ajouter un moment",
		journey: "vivre"
	},
	{
		code: "compte-a-rebours",
		title: "Compte à rebours",
		icon: "i-calendar",
		heading: "Le temps qui reste, sans le déplacer.",
		description: "Les jours avant le mariage et les actions encore ouvertes. Changer la date ne décale pas les échéances.",
		list: "Les échéances",
		add: "Ajouter une action",
		journey: "vivre"
	},
	{
		code: "budget",
		title: "Budget",
		icon: "u-budget",
		heading: "Une enveloppe, des montants déclarés.",
		description: "Somme des prestataires, reste prévisionnel, coût par invité. Aucun paiement n’est exécuté.",
		list: "Les postes",
		add: "Ajouter un prestataire",
		journey: "organiser"
	},
	{
		code: "invites",
		title: "Invités",
		icon: "u-association",
		heading: "Chaque foyer, une seule fois.",
		description: "Les places invitées nourrissent les confirmations, le placement, les quantités et les accès.",
		list: "Les foyers",
		add: "Ajouter un foyer",
		journey: "organiser"
	},
	{
		code: "confirmations",
		title: "Confirmations",
		icon: "i-mail",
		heading: "Présents, absents, en attente.",
		description: "Une réponse n’est jamais déduite du silence. Elle met à jour les places et le papier.",
		list: "Les réponses",
		add: "Ajouter un foyer",
		journey: "organiser"
	},
	{
		code: "cagnotte",
		title: "Cagnotte",
		icon: "u-aides",
		heading: "Des promesses, pas des encaissements.",
		description: "Le registre additionne les promesses déclarées et les compare à l’objectif. Aucun paiement.",
		list: "Les promesses",
		add: "Ajouter une promesse",
		journey: "vivre"
	},
	{
		code: "organisation",
		title: "Organisation",
		icon: "i-list",
		heading: "Qui fait quoi, avant quel jour.",
		description: "Les actions portent une échéance et un responsable. Le témoin ne voit que les siennes.",
		list: "Les actions",
		add: "Ajouter une action",
		journey: "organiser"
	},
	{
		code: "prestataires",
		title: "Prestataires",
		icon: "u-activite-pro",
		heading: "Les maisons, et les moments qu’elles tiennent.",
		description: "Un prestataire relié à un moment apparaît sur le Jour J. Le montant reste invisible hors des mariés.",
		list: "Les maisons",
		add: "Ajouter une maison",
		journey: "organiser"
	},
	{
		code: "musique",
		title: "Musique",
		icon: "i-music",
		heading: "Les morceaux, attachés à un moment.",
		description: "Une feuille de conduite. Pas de lecteur, pas de playlist distante.",
		list: "Les morceaux",
		add: "Ajouter un morceau",
		journey: "vivre"
	},
	{
		code: "placement",
		title: "Placement",
		icon: "i-grid",
		heading: "Une place confirmée, une seule table.",
		description: "La répartition suit la capacité et la table souhaitée. Elle ne devine pas les affinités.",
		list: "Les tablées",
		add: "Régler la capacité",
		journey: "vivre"
	},
	{
		code: "documents",
		title: "Documents",
		icon: "i-folder",
		heading: "Neuf expressions, une signature.",
		description: "Chaque support est composé depuis la mémoire. Le fichier téléchargé est un instantané.",
		list: "Les supports",
		add: "Ouvrir le studio",
		journey: "organiser"
	},
	{
		code: "souvenirs",
		title: "Souvenirs",
		icon: "i-image",
		heading: "Ce que vous choisissez de garder.",
		description: "Des fragments de texte, repris dans le livre. Aucun envoi automatique.",
		list: "Les fragments",
		add: "Ajouter un fragment",
		journey: "transmettre"
	}
];
var instrumentBy = (code) => instruments.find((i) => i.code === code);
/** Règles locales. Ce n’est pas un modèle distant. */
function interpret(raw) {
	const q = raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
	if (q.trim().length < 2) return [];
	const found = [
		{
			href: "/instrument/jour-j",
			title: "Ouvrir le Jour J",
			note: "Les moments et le cadran.",
			keys: [
				"jour",
				"heure",
				"ceremonie",
				"planning",
				"deroule"
			]
		},
		{
			href: "/instrument/invites",
			title: "Les invités",
			note: "Ajouter un foyer met à jour les places.",
			keys: [
				"invite",
				"famille",
				"guest",
				"personne"
			]
		},
		{
			href: "/instrument/budget",
			title: "Le budget",
			note: "Montants déclaratifs, aucun paiement.",
			keys: [
				"budget",
				"euro",
				"cout",
				"enveloppe"
			]
		},
		{
			href: "/instrument/musique",
			title: "La musique",
			note: "Associer un morceau à un moment.",
			keys: [
				"musique",
				"chanson",
				"morceau",
				"bal"
			]
		},
		{
			href: "/instrument/placement",
			title: "Le placement",
			note: "Les présences confirmées remplissent les tables.",
			keys: [
				"table",
				"placement",
				"plan"
			]
		},
		{
			href: "/studio",
			title: "Le studio",
			note: "Faire-part, menu, site, à partir de la même signature.",
			keys: [
				"faire-part",
				"fairepart",
				"invitation",
				"menu",
				"couleur",
				"studio",
				"papeterie"
			]
		},
		{
			href: "/manifeste",
			title: "Le manifeste",
			note: "La philosophie, avant les outils.",
			keys: [
				"manifeste",
				"pourquoi",
				"philosophie"
			]
		},
		{
			href: "/transmettre",
			title: "Transmettre",
			note: "Préparer un accès, sans exposer le budget.",
			keys: [
				"lien",
				"acces",
				"temoin",
				"souvenir"
			]
		}
	].filter((h) => h.keys.some((k) => q.includes(k)));
	return (found.length ? found : [{
		href: "/mariage",
		title: "Le pupitre",
		note: "Aucune règle précise. Le pupitre réunit les douze instruments.",
		keys: []
	}]).map(({ href, title, note }) => ({
		href,
		title,
		note
	}));
}
var alias = {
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
	sun: "i-sun"
};
function Icon({ name, size = 18 }) {
	const id = /^(?:i-|u-)/.test(name) ? name : alias[name];
	if (!id) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		className: name === "prev" ? "aw-flip" : void 0,
		width: size,
		height: size,
		viewBox: "0 0 24 24",
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("use", { href: `/sprite.svg#${id}` })
	});
}
function Go({ href, className, children, current }) {
	const nav = useNavigate();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
		href,
		className,
		"aria-current": current ? "page" : void 0,
		onClick: (e) => {
			if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
			e.preventDefault();
			nav({ to: href });
		},
		children
	});
}
function CTA({ href, children, onClick, compact }) {
	const className = "aw-cta" + (compact ? " is-compact" : "");
	const inner = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "aw-pearl",
		"aria-hidden": "true",
		children: "↗"
	})] });
	if (href) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
		href,
		className,
		children: inner
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className,
		onClick,
		children: inner
	});
}
function Modal({ title, kicker, children, onClose, wide }) {
	const ref = (0, import_react.useRef)(null);
	const close = (0, import_react.useRef)(onClose);
	close.current = onClose;
	(0, import_react.useEffect)(() => {
		const d = ref.current;
		const prev = document.activeElement;
		d?.showModal();
		const overflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			d?.close();
			document.body.style.overflow = overflow;
			prev?.focus();
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dialog", {
		ref,
		className: "aw-modal" + (wide ? " is-wide" : ""),
		"aria-label": title,
		onCancel: (e) => {
			e.preventDefault();
			close.current();
		},
		onClick: (e) => {
			if (e.target !== ref.current || !ref.current) return;
			const r = ref.current.getBoundingClientRect();
			if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close.current();
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "aw-modal-head",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [kicker && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "aw-kicker",
				children: kicker
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: title })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "aw-iconbtn",
				"aria-label": "Fermer",
				onClick: onClose,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "close" })
			})]
		}), children]
	});
}
function Rosette({ id = "hero-rosette", className = "" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		className: "aw-rosette " + className,
		viewBox: "0 0 200 200",
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("use", { href: `/sprite.svg#${id}` })
	});
}
function readPrefs() {
	try {
		const v = JSON.parse(localStorage.getItem("aime-reading") || "{}");
		return {
			motion: !!v.motion,
			text: !!v.text,
			links: !!v.links,
			contrast: !!v.contrast
		};
	} catch {
		return {
			motion: false,
			text: false,
			links: false,
			contrast: false
		};
	}
}
function applyPrefs(p) {
	const root = document.documentElement;
	root.dataset.prefMotion = p.motion ? "reduce" : "ok";
	root.dataset.prefText = p.text ? "large" : "base";
	root.dataset.prefLinks = p.links ? "on" : "off";
	root.dataset.prefContrast = p.contrast ? "more" : "base";
}
function Frame({ children }) {
	const path = useRouterState({ select: (s) => s.location.pathname });
	const { notice, review, decide, memory, ready, personal, vault } = useWedding();
	const [sheet, setSheet] = (0, import_react.useState)(false);
	const [dark, setDark] = (0, import_react.useState)(false);
	const [access, setAccess] = (0, import_react.useState)(false);
	const [prefs, setPrefs] = (0, import_react.useState)({
		motion: false,
		text: false,
		links: false,
		contrast: false
	});
	const [capsule, setCapsule] = (0, import_react.useState)(null);
	const [query, setQuery] = (0, import_react.useState)("");
	const header = (0, import_react.useRef)(null);
	const dock = (0, import_react.useRef)(null);
	const titleId = (0, import_react.useId)();
	(0, import_react.useEffect)(() => {
		if (!("serviceWorker" in navigator)) return;
		navigator.serviceWorker.register("/sw.js").catch(() => void 0);
	}, []);
	(0, import_react.useEffect)(() => {
		const theme = localStorage.getItem("aime-engine-theme") === "dark";
		setDark(theme);
		document.documentElement.dataset.aimeTheme = theme ? "dark" : "light";
		document.documentElement.classList.toggle("dark", theme);
		const p = readPrefs();
		setPrefs(p);
		applyPrefs(p);
	}, []);
	(0, import_react.useEffect)(() => {
		setSheet(false);
		setCapsule(null);
	}, [path]);
	(0, import_react.useEffect)(() => {
		const el = header.current;
		if (!el) return;
		const set = () => document.documentElement.style.setProperty("--aw-header", el.offsetHeight + "px");
		set();
		const ro = new ResizeObserver(set);
		ro.observe(el);
		return () => ro.disconnect();
	}, []);
	(0, import_react.useEffect)(() => {
		if (!capsule) return;
		const esc = (e) => {
			if (e.key !== "Escape") return;
			setCapsule(null);
		};
		const out = (e) => {
			const t = e.target;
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
	function setPref(key) {
		const next = {
			...prefs,
			[key]: !prefs[key]
		};
		setPrefs(next);
		applyPrefs(next);
		localStorage.setItem("aime-reading", JSON.stringify(next));
	}
	const os = path === "/mariage" || path.startsWith("/mariage/");
	const ideas = interpret(query);
	const here = (href) => path === href || href !== "/" && path.startsWith(href);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "aw-app" + (os ? " is-os" : ""),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: "aw-skip",
				href: "#contenu",
				children: "Aller au contenu"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "aw-header",
				ref: header,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Go, {
						href: "/",
						className: "aw-brand",
						current: path === "/",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rosette, {
							id: "hero-rosette",
							className: "is-brand"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["AIME", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("sup", { children: "®" })] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
						className: "aw-nav",
						"aria-label": "Découvrir",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
							href: "/manifeste",
							className: "aw-navbtn" + (here("/manifeste") ? " is-on" : ""),
							current: here("/manifeste"),
							children: "Le manifeste"
						}), os && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
							href: "/mariage",
							className: "aw-navbtn is-on",
							current: true,
							children: "Mon mariage"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "aw-tools",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "aw-iconbtn",
								"aria-label": dark ? "Activer le thème clair" : "Activer le thème sombre",
								onClick: theme,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: dark ? "sun" : "moon" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "aw-iconbtn",
								"aria-label": "Accessibilité",
								"aria-haspopup": "dialog",
								onClick: () => setAccess(true),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "access" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "aw-menu",
								"aria-expanded": sheet,
								"aria-controls": "aw-sheet",
								onClick: () => setSheet(true),
								children: "Menu"
							}),
							!os && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CTA, {
								href: "/mariage",
								compact: true,
								children: "Mon mariage"
							})
						]
					})
				]
			}),
			sheet && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "aw-sheet",
				id: "aw-sheet",
				role: "dialog",
				"aria-modal": "true",
				"aria-label": "Parcours",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "aw-modal-head",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Le mariage" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "aw-iconbtn",
							"aria-label": "Fermer le menu",
							onClick: () => setSheet(false),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "close" })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "aw-actions",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "aw-ghost",
							onClick: theme,
							children: dark ? "Thème clair" : "Thème sombre"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "aw-ghost",
							onClick: () => {
								setSheet(false);
								setAccess(true);
							},
							children: "Accessibilité"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Deux expériences" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Go, {
							href: "/manifeste",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Le manifeste" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Découvrir AIME." })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Go, {
							href: "/mariage",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Mon mariage" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Les douze agents, une mémoire." })]
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Actions" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Go, {
							href: "/studio",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Studio" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Neuf supports, même signature." })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Go, {
							href: "/site",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Le site" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "La journée, sans les coulisses." })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Go, {
							href: "/transmettre",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Accès et mémoire" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Rôles simulés, coffre local." })]
						})
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				id: "contenu",
				tabIndex: -1,
				children
			}),
			!os && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
				className: "aw-footer",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rosette, {
						id: "rosette",
						className: "is-foot"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Concevoir une fois.",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: "Composer à l’infini." })
					] })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "L’expérience" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
							href: "/mariage",
							children: "Mon mariage"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
							href: "/studio",
							children: "Studio"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
							href: "/instrument/jour-j",
							children: "Le Jour J"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
							href: "/manifeste",
							children: "Manifeste"
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Votre espace" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
							href: "/transmettre",
							children: "Accès et mémoire"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
							href: "/site",
							children: "Site des mariés"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setAccess(true),
							children: "Accessibilité"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
							href: "/referentiel",
							children: "Référentiel technique"
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "aw-legal",
						children: "AIME® Wedding — The Universal Wedding Experience. Démonstration locale, sans paiement ni réservation."
					})
				]
			}),
			!os && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "aw-dock",
				ref: dock,
				role: "group",
				"aria-label": "Capsule AI, AIME et ME",
				children: [
					capsule === "plus" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "aw-pop",
						"aria-label": "Composer",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "aw-kicker",
								children: "AIME® · COMPOSITION"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: titleId,
								children: "Composer une intention."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
								href: "/mariage",
								children: "Ouvrir l’application"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
								href: "/studio",
								children: "Studio de composition"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
								href: "/instrument/jour-j",
								children: "Lire le Jour J"
							})
						]
					}),
					capsule === "ai" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "aw-pop",
						"aria-label": "Recherche locale",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "aw-kicker",
								children: "AI · RÈGLES LOCALES"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Orienter, sans décider." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "aw-field",
								children: ["Intention", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: query,
									onChange: (e) => setQuery(e.target.value),
									placeholder: "Invités, budget, musique…"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "aw-ideas",
								children: ideas.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Go, {
									href: i.href,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: i.title }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: i.note })]
								}) }, i.href))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "aw-note",
								children: "Aucun modèle distant. Les suggestions suivent des mots-clés de cet appareil."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "aw-docklabel",
						"aria-expanded": capsule === "ai",
						onClick: () => setCapsule(capsule === "ai" ? null : "ai"),
						children: "AI"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "aw-orb",
						"aria-expanded": capsule === "plus",
						"aria-label": "Ouvrir la composition",
						onClick: () => setCapsule(capsule === "plus" ? null : "plus"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rosette, {
							id: "ai-rosette",
							className: "is-orb"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "plus" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
						href: "/transmettre#me",
						className: "aw-docklabel",
						children: "ME"
					})
				]
			}),
			notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "aw-toast",
				role: "status",
				children: notice
			}),
			access && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
				title: "Lecture",
				kicker: "ACCESSIBILITÉ",
				onClose: () => setAccess(false),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "aw-checks",
					children: [
						["motion", "Réduire les animations"],
						["text", "Agrandir le texte"],
						["links", "Souligner les liens"],
						["contrast", "Renforcer les contrastes"]
					].map(([key, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: prefs[key],
						onChange: () => setPref(key)
					}), label] }, key))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "aw-note",
					children: "Ces réglages restent sur cet appareil. Le thème jour/nuit est dans l’en-tête."
				})]
			}),
			review && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
				title: "Conséquences",
				kicker: review.action,
				onClose: () => decide(false),
				wide: true,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Cette écriture met à jour ",
						review.plan.targets.join(", ") || "la mémoire",
						"."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "aw-effects",
						children: review.plan.effects.slice(0, 8).map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: e.label }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: e.before }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: "→" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: e.after })
						] }, e.label))
					}),
					review.plan.notes.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "aw-note",
						children: n
					}, n)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "aw-actions",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "aw-ghost",
							onClick: () => decide(false),
							children: "Annuler"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "aw-solid",
							onClick: () => decide(true),
							children: "Enregistrer"
						})]
					})
				]
			}),
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "aw-sr",
				children: [
					vault === "locked" ? "Coffre verrouillé" : personal ? "Mémoire personnelle" : "Mémoire de démonstration",
					" · ",
					couple(memory)
				]
			})
		]
	});
}
var styles_default = "/assets/styles-C5EGKwFC.css";
var Route$12 = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1, viewport-fit=cover"
			},
			{ title: "AIME® Wedding — The Universal Wedding Experience" },
			{
				name: "description",
				content: "Imaginez votre mariage. AIME compose le reste."
			},
			{
				name: "theme-color",
				content: "#141318"
			},
			{
				name: "apple-mobile-web-app-capable",
				content: "yes"
			},
			{
				name: "mobile-web-app-capable",
				content: "yes"
			}
		],
		links: [
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg"
			},
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Outfit:wght@360;460;520;600;700&display=swap"
			},
			{
				rel: "manifest",
				href: "/manifest.webmanifest"
			},
			{
				rel: "apple-touch-icon",
				href: "/favicon.svg"
			}
		]
	}),
	component: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "fr",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", { dangerouslySetInnerHTML: { __html: `try{var t=localStorage.getItem("aime-engine-theme");if(t==="dark")document.documentElement.dataset.aimeTheme="dark";var p=JSON.parse(localStorage.getItem("aime-reading")||"{}");if(p.motion)document.documentElement.dataset.prefMotion="reduce";if(p.text)document.documentElement.dataset.prefText="large";if(p.links)document.documentElement.dataset.prefLinks="on";if(p.contrast)document.documentElement.dataset.prefContrast="more";}catch(e){}` } }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewHostBridge, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WeddingProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Frame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) }) }) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
		] })]
	})
});
var $$splitComponentImporter$11 = () => import("./routes-31EY7t-E.mjs");
var Route$11 = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter$11, "component") });
var $$splitComponentImporter$10 = () => import("./imaginer-DbOMfAvT.mjs");
var Route$10 = createFileRoute("/imaginer")({ component: lazyRouteComponent($$splitComponentImporter$10, "component") });
var $$splitComponentImporter$9 = () => import("./manifeste-IdLN6AdZ.mjs");
var Route$9 = createFileRoute("/manifeste")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
var $$splitComponentImporter$8 = () => import("./mariage-CJodriBx.mjs");
var Route$8 = createFileRoute("/mariage")({ component: lazyRouteComponent($$splitComponentImporter$8, "component") });
var $$splitComponentImporter$7 = () => import("./referentiel-D0XPgC5J.mjs");
var Route$7 = createFileRoute("/referentiel")({ component: lazyRouteComponent($$splitComponentImporter$7, "component") });
var $$splitComponentImporter$6 = () => import("./site-B45JzLK5.mjs");
var Route$6 = createFileRoute("/site")({ component: lazyRouteComponent($$splitComponentImporter$6, "component") });
var $$splitComponentImporter$5 = () => import("./transmettre-BkFL1F54.mjs");
var Route$5 = createFileRoute("/transmettre")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
var $$splitComponentImporter$4 = () => import("../_token-DbJC51_4.mjs");
var Route$4 = createFileRoute("/acces/$token")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("./studio-Cppn5gEE.mjs");
var Route$3 = createFileRoute("/studio/")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("../_support-C4CDPtm0.mjs");
var Route$2 = createFileRoute("/studio/$support")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("../_kind-Cem5H6mm.mjs");
var Route$1 = createFileRoute("/instrument/$kind/")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("../_id-ZsuNyegn.mjs");
var Route = createFileRoute("/instrument/$kind/$id")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var IndexRoute = Route$11.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$12
});
var ImaginerRoute = Route$10.update({
	id: "/imaginer",
	path: "/imaginer",
	getParentRoute: () => Route$12
});
var ManifesteRoute = Route$9.update({
	id: "/manifeste",
	path: "/manifeste",
	getParentRoute: () => Route$12
});
var MariageRoute = Route$8.update({
	id: "/mariage",
	path: "/mariage",
	getParentRoute: () => Route$12
});
var ReferentielRoute = Route$7.update({
	id: "/referentiel",
	path: "/referentiel",
	getParentRoute: () => Route$12
});
var SiteRoute = Route$6.update({
	id: "/site",
	path: "/site",
	getParentRoute: () => Route$12
});
var TransmettreRoute = Route$5.update({
	id: "/transmettre",
	path: "/transmettre",
	getParentRoute: () => Route$12
});
var AccesTokenRoute = Route$4.update({
	id: "/acces/$token",
	path: "/acces/$token",
	getParentRoute: () => Route$12
});
var StudioIndexRoute = Route$3.update({
	id: "/studio/",
	path: "/studio/",
	getParentRoute: () => Route$12
});
var StudioSupportRoute = Route$2.update({
	id: "/studio/$support",
	path: "/studio/$support",
	getParentRoute: () => Route$12
});
var InstrumentKindIndexRoute = Route$1.update({
	id: "/instrument/$kind/",
	path: "/instrument/$kind/",
	getParentRoute: () => Route$12
});
var rootRouteChildren = {
	IndexRoute,
	ImaginerRoute,
	ManifesteRoute,
	MariageRoute,
	ReferentielRoute,
	SiteRoute,
	TransmettreRoute,
	AccesTokenRoute,
	StudioSupportRoute,
	StudioIndexRoute,
	InstrumentKindIdRoute: Route.update({
		id: "/instrument/$kind/$id",
		path: "/instrument/$kind/$id",
		getParentRoute: () => Route$12
	}),
	InstrumentKindIndexRoute
};
var routeTree = Route$12._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function getRouter() {
	return createRouter({
		routeTree,
		rewrite: previewPathRewrite(),
		defaultErrorComponent: AppErrorComponent,
		scrollRestoration: true
	});
}
export { guestPlacement as A, hour as C, tables as D, ordered as E, themeColors as O, euro as S, minute as T, instrumentStats as _, Route$4 as a, dateFr as b, Icon as c, instrumentBy as d, instruments as f, impactOf as g, sealFile as h, Route$2 as i, uid as k, Modal as l, openFile as m, Route as n, CTA as o, useWedding as p, Route$1 as r, Go as s, router_exports as t, Rosette as u, counts as v, importCheck as w, download as x, couple as y };
