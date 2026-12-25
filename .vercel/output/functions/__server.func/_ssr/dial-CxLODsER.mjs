import { r as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, qt as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { C as hour, E as ordered, T as minute, g as impactOf, l as Modal, p as useWedding } from "./router-BPNBSnp-.mjs";
// node_modules/.nitro/vite/services/ssr/assets/dial-CxLODsER.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Radial Design System V3. Units on a 200 × 200 face. */
var radialTokens = {
	ring: 15,
	secondary: 8,
	link: 3,
	tick: 1.4,
	tickMajor: 2,
	marker: 8,
	value: 34,
	caption: 10,
	moment: 8,
	momentOn: 14
};
/**
* Audited, local extract of the public AIME Wedding radial.mjs, 2026-12-24.
* Source: https://aime-wedding-preview.omnibar.workers.dev/aime/wedding/js/lib/radial.mjs
* The original 320-unit drawing, 144 ticks, 24 labels, mark radii, orbit spacing
* and gradient are preserved. The adapter adds descriptive labels and React events.
*/
var polar = (r, a) => [100 + r * Math.sin(a), 100 - r * Math.cos(a)];
var safe = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
})[c]);
function officialDay(m, selected, uid) {
	const grad = "aime-radial-" + uid.replace(/[^a-zA-Z0-9_-]/g, "");
	const events = ordered(m), active = events.find((e) => e.id === selected) || events[0];
	const ends = [], lanes = Object.create(null);
	for (const e of events) {
		const start = minute(e.time);
		let lane = ends.findIndex((end) => end <= start);
		if (lane < 0) lane = ends.length;
		ends[lane] = start + e.duration;
		lanes[e.id] = lane;
	}
	const count = Math.max(1, ends.length), gap = Math.min(10, 40 / Math.max(1, count - 1));
	let body = "";
	for (let i = 0; i < 144; i++) {
		const a = i * 2 * Math.PI / 144, major = i % 6 === 0;
		const [x, y] = polar(major ? 78 : 84, a), [u, v] = polar(92, a);
		body += `<path data-graduation="${i}" d="M${x} ${y}L${u} ${v}" stroke="currentColor" stroke-linecap="round" stroke-width="${major ? radialTokens.tickMajor : radialTokens.tick}" opacity="${major ? .9 : .42}"/>`;
	}
	for (let i = 0; i < 24; i++) {
		const [x, y] = polar(70, i * Math.PI / 12);
		body += `<text x="${x}" y="${y + 2.4}" text-anchor="middle" font-size="6.5" fill="currentColor" opacity=".9">${String(i).padStart(2, "0")}</text>`;
	}
	for (let i = 0; i < count; i++) body += `<circle cx="100" cy="100" r="${64 - i * gap}" fill="none" stroke="currentColor" stroke-width="2" opacity=".24"/>`;
	for (const e of events) {
		const radius = 64 - lanes[e.id] * gap;
		const [x, y] = polar(radius, minute(e.time) / 720 * Math.PI), duration = Math.min(24, Number(e.duration) / 60), chosen = e.id === active?.id;
		body += `<g data-radial-item="${safe(e.id)}" class="dial-node" role="button" tabindex="0" aria-label="${safe(e.time + " · " + e.title + " · " + e.lane)}" aria-pressed="${chosen}"><title>${safe(e.time + " · " + e.title)}</title><circle cx="100" cy="100" r="${radius}" pathLength="24" fill="none" stroke="url(#${grad})" stroke-width="${chosen ? radialTokens.momentOn : radialTokens.moment}" stroke-linecap="round" stroke-dasharray="${duration} ${24 - duration}" stroke-dashoffset="${-minute(e.time) / 60}" transform="rotate(-90 100 100)"/><circle cx="${x}" cy="${y}" r="${chosen ? 7 : 5.5}" fill="url(#${grad})"/><circle cx="${x}" cy="${y}" r="12" fill="transparent"/></g>`;
	}
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="group" aria-label="Cadran Jour J officiel : 24 heures, 144 graduations. Entrée sélectionne un moment ; les flèches proposent un déplacement de dix minutes."><defs><linearGradient id="${grad}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#61e9c8"/><stop offset=".28" stop-color="#50bfff"/><stop offset=".52" stop-color="#8b72ff"/><stop offset=".76" stop-color="#f16cb9"/><stop offset="1" stop-color="#ffbf57"/></linearGradient></defs>${body}<text x="100" y="86" class="radial-label" text-anchor="middle">JOUR J</text><text x="100" y="108" class="dial-time" text-anchor="middle">${safe(active?.time || "—")}</text><text x="100" y="122" class="dial-caption" text-anchor="middle">${safe(active?.title.slice(0, 22) || "À composer")}</text></svg>`;
}
function Dial({ memory, selected, onSelect, readOnly = false }) {
	const id = (0, import_react.useId)();
	const { save } = useWedding();
	const [move, setMove] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const drag = (0, import_react.useRef)(null);
	const svg = (0, import_react.useMemo)(() => officialDay(memory, selected, id), [
		memory,
		selected,
		id
	]);
	const moment = move ? memory.moments.find((x) => x.id === move.id) : null;
	const proposed = move && moment ? {
		...memory,
		moments: memory.moments.map((e) => e.id === move.id ? {
			...e,
			time: move.time
		} : e)
	} : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "aw-dial",
		onPointerDown: (e) => {
			const key = e.target.closest("[data-radial-item]")?.getAttribute("data-radial-item");
			if (!key || e.button !== 0 || readOnly) return;
			drag.current = {
				id: key,
				x: e.clientX,
				y: e.clientY
			};
			e.currentTarget.setPointerCapture(e.pointerId);
		},
		onPointerUp: (e) => {
			const start = drag.current;
			drag.current = null;
			if (!start) return;
			onSelect(start.id);
			if (readOnly || Math.hypot(e.clientX - start.x, e.clientY - start.y) < 8) return;
			const rect = e.currentTarget.getBoundingClientRect();
			const angle = (Math.atan2(e.clientX - rect.left - rect.width / 2, -(e.clientY - rect.top - rect.height / 2)) + Math.PI * 2) % (Math.PI * 2);
			setError("");
			setMove({
				id: start.id,
				time: hour(Math.round(angle / (Math.PI * 2) * 144) * 10)
			});
		},
		onClick: (e) => {
			const key = e.target.closest("[data-radial-item]")?.getAttribute("data-radial-item");
			if (key) onSelect(key);
		},
		onKeyDown: (e) => {
			const key = e.target.closest("[data-radial-item]")?.getAttribute("data-radial-item");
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
					if (i >= 0) onSelect(String(events[(i + (e.key === "ArrowRight" ? 1 : -1) + events.length) % events.length].id));
					return;
				}
				const event = memory.moments.find((x) => x.id === key);
				if (!event) return;
				onSelect(key);
				setMove({
					id: key,
					time: hour(minute(String(event.time)) + (e.key === "ArrowLeft" ? -10 : 10))
				});
			}
		},
		dangerouslySetInnerHTML: { __html: svg }
	}), moment && move && proposed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
		title: "Déplacer ce moment ?",
		kicker: "JOUR J · DIX MINUTES",
		onClose: () => setMove(null),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"« ",
				moment.title,
				" » passera de ",
				String(moment.time),
				" à ",
				move.time,
				". Le programme et les parcours suivent cet horaire. Rien n’est envoyé à l’extérieur."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "aw-effects",
				children: impactOf(memory, proposed).effects.slice(0, 6).map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: e.label }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: e.before }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: "→" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: e.after })
				] }, e.label))
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "aw-error",
				role: "alert",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "aw-actions",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "aw-ghost",
					onClick: () => setMove(null),
					children: "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "aw-solid",
					disabled: busy,
					onClick: () => {
						setBusy(true);
						save(proposed, "Horaire actualisé : " + moment.title, { reviewed: true }).then(() => setMove(null)).catch((err) => setError(err.message)).finally(() => setBusy(false));
					},
					children: busy ? "Enregistrement…" : "Confirmer l’horaire"
				})]
			})
		]
	})] });
}
export { radialTokens as n, Dial as t };
