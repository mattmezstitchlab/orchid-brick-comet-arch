import { r as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, qt as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { C as hour, D as tables, E as ordered, S as euro, T as minute, _ as instrumentStats, b as dateFr, c as Icon, d as instrumentBy, k as uid, l as Modal, p as useWedding, s as Go, v as counts, y as couple } from "./router-BPNBSnp-.mjs";
import { n as radialTokens, t as Dial } from "./dial-CxLODsER.mjs";
// node_modules/.nitro/vite/services/ssr/assets/atelier-ihYV-jtt.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var polar = (r, a) => [100 + r * Math.sin(a), 100 - r * Math.cos(a)];
var track = (r, w = radialTokens.ring, opacity = .16) => `<circle cx="100" cy="100" r="${r}" fill="none" stroke="currentColor" stroke-width="${w}" opacity="${opacity}"/>`;
var face = (r = 34) => `<circle cx="100" cy="100" r="${r}" fill="currentColor" opacity=".06"/>`;
var text = (s, y = 106, size = radialTokens.value) => `<text x="100" y="${y}" text-anchor="middle" fill="currentColor" font-size="${size}" font-weight="600">${s}</text>`;
var arc = (r, start, len, color = "@G", w = radialTokens.ring, total = 100) => `<circle cx="100" cy="100" r="${r}" pathLength="${total}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${len} ${total - len}" stroke-dashoffset="${-start}" transform="rotate(-90 100 100)"/>`;
var solid = (r, a, fill, size) => {
	const [x, y] = polar(r, a);
	return `<circle cx="${x}" cy="${y}" r="${size}" fill="${fill}"/>`;
};
var esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => c === "&" ? "&amp;" : c === "<" ? "<" : c === ">" ? ">" : c === String.fromCharCode(34) ? "&quot;" : "&#39;");
var item = (row, shape, selected = "") => `<g data-record="${esc(row.id)}" role="button" tabindex="0" aria-label="${esc(row.title)}" aria-pressed="${row.id === selected}"><title>${esc(row.title)}</title>${shape}</g>`;
var colors = [
	"#61E9C8",
	"#50BFFF",
	"#B5A2FF",
	"#F68BC9",
	"#8b72ff",
	"#ffbf57",
	"#e2a2ca"
];
function ticks(r, n, inner = 5, w = radialTokens.tick) {
	let b = "";
	for (let j = 0; j < n; j++) {
		const a = j * 2 * Math.PI / n;
		const [x, y] = polar(r, a);
		const [u, v] = polar(r + inner, a);
		b += `<path d="M${x} ${y}L${u} ${v}" stroke="currentColor" stroke-linecap="round" stroke-width="${j % 6 === 0 ? radialTokens.tickMajor : w}" opacity="${j % 6 === 0 ? .85 : .45}"/>`;
	}
	return b;
}
function instrumentDrawing(kind, m, c, tables, selected, id, euro) {
	let b = "";
	let name = "";
	const n = Math.max;
	if (kind === "compte-a-rebours") {
		name = c.days > 0 ? "J − " + c.days : c.days < 0 ? "J + " + Math.abs(c.days) : "Jour J";
		b = ticks(86, 36, 7, radialTokens.tick) + track(72, radialTokens.ring, .18) + arc(72, 0, Math.min(100, 100 / (Math.abs(c.days) + 1)), "@G", radialTokens.ring) + face() + text(esc(name), 108, name.length > 7 ? 26 : 36) + text(c.days >= 0 ? "JOUR J" : "PASSÉ", 124, 9);
	}
	if (kind === "budget") {
		name = euro(c.cost);
		b = track(68, radialTokens.ring, .16);
		let offset = 0;
		m.vendors.forEach((s, i) => {
			const part = c.cost > 0 ? Math.max(0, Number(s.amount) / c.cost * 100) : 0;
			if (part > .2) b += item(s, arc(68, offset, part, colors[i % colors.length], radialTokens.ring), selected);
			offset += part;
		});
		b += face() + text(esc(name), 108, name.length > 10 ? 22 : 30);
	}
	if (kind === "cagnotte" || kind === "organisation") {
		const task = kind === "organisation";
		const total = task ? m.tasks.length : m.profile.fund_goal;
		const done = task ? c.done : c.pledged;
		const ratio = total > 0 ? Math.min(1, done / total) : 0;
		name = task ? c.done + "/" + m.tasks.length : euro(c.pledged);
		b = track(68, radialTokens.ring, .16) + (ratio > 0 ? arc(68, 0, ratio * 100, "@G", radialTokens.ring) : "") + face() + text(esc(name), 106, 28) + text(task ? "ACCOMPLI" : "PROMESSES", 122, 9);
		const rows = task ? m.tasks : m.pledges;
		rows.forEach((r, i) => {
			b += item(r, arc(68, i / rows.length * 100, 100 / rows.length, "transparent", radialTokens.ring + 6), selected);
		});
	}
	if (kind === "invites") {
		name = String(c.guests);
		const rows = m.guests.slice(0, 13);
		b = face(36);
		rows.forEach((r, i) => {
			const a = i * 2 * Math.PI / n(1, rows.length);
			const [x, y] = polar(70, a);
			const size = Math.min(9, 5 + Math.log2(n(1, r.count || 1)));
			b += `<path d="M100 100L${x} ${y}" stroke="currentColor" stroke-width="${radialTokens.link}" stroke-linecap="round" opacity=".28"/>`;
			b += item(r, solid(70, a, r.id === selected ? "@G" : "currentColor", size) + `<circle cx="${x}" cy="${y}" r="${size + 3}" fill="transparent"/>`, selected);
		});
		b += `<circle cx="100" cy="100" r="28" fill="@G" opacity=".16"/><circle cx="100" cy="100" r="28" fill="none" stroke="@G" stroke-width="3"/>` + text(name, 108, name.length > 4 ? 22 : 34);
	}
	if (kind === "confirmations") {
		name = c.confirmed + "/" + c.guests;
		b = track(70, radialTokens.secondary, .2);
		let offset = 0;
		for (const [count, color] of [
			[c.confirmed, colors[0]],
			[c.pending, colors[2]],
			[c.declined, colors[3]]
		]) {
			const part = count / n(1, c.guests) * 100;
			if (part > 0) b += arc(70, offset, part, color, radialTokens.secondary);
			offset += part;
		}
		let i = 0;
		for (const row of m.guests) {
			for (let j = 0; j < row.count && i < 24; j++, i++) {
				const a = i * 2 * Math.PI / n(1, Math.min(c.guests, 24));
				const yes = j < row.confirmed;
				b += item(row, solid(52, a, yes ? "@G" : "currentColor", yes ? 5.5 : 3.5), selected);
			}
			if (i >= 24) break;
		}
		b += face() + text(name, 106, name.length > 7 ? 22 : 30) + text("RÉPONSES", 122, 9);
	}
	if (kind === "prestataires") {
		name = String(m.vendors.length);
		b = face(32);
		m.vendors.slice(0, 10).forEach((r, i) => {
			const linked = m.moments.some((e) => e.vendor_id === r.id);
			const [x, y] = polar(68, i * 2 * Math.PI / n(1, m.vendors.length));
			const size = linked ? 9 : 7;
			b += `<path d="M100 100L${x} ${y}" stroke="currentColor" stroke-width="${radialTokens.link}" stroke-linecap="round" opacity=".4"/>`;
			b += item(r, `<circle cx="${x}" cy="${y}" r="${size}" fill="${linked || r.id === selected ? "@G" : "currentColor"}"/><circle cx="${x}" cy="${y}" r="${size + 4}" fill="transparent"/>`, selected);
		});
		b += `<circle cx="100" cy="100" r="26" fill="@G" opacity=".18"/><circle cx="100" cy="100" r="26" fill="none" stroke="@G" stroke-width="3"/>` + text(name, 108, 32);
	}
	if (kind === "musique") {
		name = String(m.tracks.length);
		b = ticks(86, 48, 6, radialTokens.tick) + track(62, radialTokens.secondary, .22);
		m.tracks.slice(0, 12).forEach((r, i) => {
			const a = i * 2 * Math.PI / n(1, Math.min(m.tracks.length, 12));
			b += item(r, solid(62, a, r.id === selected ? "@G" : "currentColor", 6.5), selected);
		});
		b += face() + text(name, 108, 34) + text("MUSIQUE", 124, 9);
	}
	if (kind === "placement") {
		name = c.confirmed + "/" + c.guests;
		b = face(30);
		tables.forEach((t, i) => {
			const [x, y] = polar(66, i * 2 * Math.PI / n(1, tables.length));
			const id = String(t.number);
			const fill = Math.min(1, t.seats.length / n(1, m.profile.table_size));
			b += item({
				id,
				title: "Table " + id
			}, `<circle cx="${x}" cy="${y}" r="15" fill="@G" opacity="${.12 + fill * .55}"/><circle cx="${x}" cy="${y}" r="15" fill="none" stroke="@G" stroke-width="${id === selected ? 7 : 5}" stroke-linecap="round"/><text x="${x}" y="${y + 4}" text-anchor="middle" fill="currentColor" font-size="11" font-weight="600">${i + 1}</text>`, selected);
		});
		b += text(name, 106, 26) + text("PLACÉS", 122, 9);
	}
	if (kind === "documents") {
		name = String(m.documents.length);
		b = face(30);
		m.documents.slice(0, 10).forEach((r, i) => {
			const [x, y] = polar(62, -Math.PI / 2 + (i - 4) * .16);
			b += item(r, `<rect x="${x - 9}" y="${y - 14}" width="18" height="28" rx="3" fill="@G" opacity=".28" stroke="currentColor" stroke-width="2.5" transform="rotate(${(i - 4) * 8} ${x} ${y})"/>`, selected);
		});
		b += `<circle cx="100" cy="100" r="26" fill="@G" opacity=".16"/>` + text(name, 108, 32);
	}
	if (kind === "souvenirs") {
		name = String(m.souvenirs.length);
		for (const [r, w] of [
			[24, 6],
			[40, 7],
			[56, 8],
			[72, 8],
			[88, 6]
		]) b += track(r, w, .28);
		m.souvenirs.slice(0, 40).forEach((r, i) => {
			const a = i * 2 * Math.PI / n(1, Math.min(m.souvenirs.length, 40));
			b += item(r, solid(24 + i % 5 * 16, a, "@G", 4.2), selected);
		});
		b += `<circle cx="100" cy="100" r="10" fill="@G"/>` + text(name, 108, 30) + text("MÉMOIRE", 124, 9);
	}
	const gid = "aime-radial-" + String(id).replace(/[^a-zA-Z0-9_-]/g, "");
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="group" aria-label="${esc(kind)} · ${esc(name)}" style="color:inherit"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#61e9c8"/><stop offset=".28" stop-color="#50bfff"/><stop offset=".52" stop-color="#8b72ff"/><stop offset=".76" stop-color="#f16cb9"/><stop offset="1" stop-color="#ffbf57"/></linearGradient></defs>${b.replaceAll("@G", `url(#${gid})`).replace(/stroke="currentColor" stroke="([^"]+)"/g, "stroke=\"$1\"")}</svg>`;
}
var collectionOf = {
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
	placement: "placement"
};
function rowsOf(m, kind) {
	if (kind === "placement") return tables(m).filter((t) => t.seats.length).map((t) => ({
		id: String(t.number),
		title: "Table " + t.number,
		seats: t.seats.join(" · ")
	}));
	if (kind === "jour-j") return ordered(m);
	const col = collectionOf[kind];
	const list = m[col] || [];
	if (col === "tasks") return [...list].sort((a, b) => String(a.due).localeCompare(String(b.due)));
	return list;
}
function summary(m, kind, row) {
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
function InstrumentView({ kind, focus }) {
	const item = instrumentBy(kind);
	const { memory, save } = useWedding();
	const [selected, setSelected] = (0, import_react.useState)(focus || "");
	const [editing, setEditing] = (0, import_react.useState)(void 0);
	const [profile, setProfile] = (0, import_react.useState)(false);
	const [q, setQ] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		setSelected(focus || (kind === "jour-j" ? "ceremonie" : ""));
		setQ("");
		setErr("");
	}, [kind, focus]);
	if (!item) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "aw-page",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Instrument introuvable" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
			href: "/mariage",
			children: "Retour"
		})]
	});
	const rows = rowsOf(memory, kind);
	const active = rows.find((r) => r.id === selected) || rows[0];
	const filtered = rows.filter((r) => (r.title + " " + String(r.category || "")).toLowerCase().includes(q.toLowerCase()));
	const stats = instrumentStats(memory)[kind] || [];
	const col = collectionOf[kind];
	async function toggle(task) {
		setErr("");
		const next = structuredClone(memory);
		next.tasks = next.tasks.map((t) => t.id === task.id ? {
			...t,
			done: !t.done
		} : t);
		try {
			await save(next, task.done ? "Action à reprendre" : "Action terminée : " + task.title);
		} catch (e) {
			setErr(e.message);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "aw-page",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "aw-pagehead",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "aw-kicker",
						children: item.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: item.heading }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: item.description })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "aw-spread",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "aw-stage",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reading, {
						memory,
						kind,
						selected: kind === "placement" ? selected : active?.id || "",
						onSelect: setSelected
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
						couple(memory),
						" · ",
						memory.profile.place
					] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: active?.title || (kind === "compte-a-rebours" ? dateFr(memory.profile.date) : "Votre première fiche") }),
					kind === "jour-j" && active ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MomentMeta, {
						memory,
						event: active
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: summary(memory, kind, active) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
						className: "aw-metrics",
						children: stats.map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: k }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: v })] }, k))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "aw-actions",
						children: [
							kind === "budget" || kind === "compte-a-rebours" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "aw-solid",
								onClick: () => setProfile(true),
								children: kind === "budget" ? "Ajuster l’enveloppe" : "Modifier la date"
							}) : null,
							kind === "placement" || kind === "cagnotte" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "aw-solid",
								onClick: () => setProfile(true),
								children: kind === "placement" ? "Capacité des tables" : "Objectif"
							}) : null,
							active && col !== "placement" && kind !== "documents" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "aw-ghost",
								onClick: () => setEditing(active),
								children: "Modifier"
							}),
							kind === "documents" && active && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
								href: "/studio/" + String(active.kind),
								className: "aw-textlink",
								children: "Ouvrir le support"
							})
						]
					}),
					kind === "cagnotte" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "aw-note",
						children: "Registre des promesses. Aucun paiement connecté."
					}),
					kind === "musique" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "aw-note",
						children: "Feuille de conduite, sans diffusion audio."
					}),
					kind === "budget" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "aw-note",
						children: "Montants déclaratifs. Aucune réservation, aucun virement."
					})
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "aw-toolbar",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: item.list }),
					kind !== "placement" && kind !== "documents" && kind !== "compte-a-rebours" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "aw-solid",
						onClick: () => setEditing(null),
						children: ["＋ ", item.add]
					}),
					kind === "documents" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
						href: "/studio",
						className: "aw-textlink",
						children: "Studio"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "aw-search",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "search" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					"aria-label": "Rechercher dans les fiches",
					placeholder: "Rechercher",
					value: q,
					onChange: (e) => setQ(e.target.value)
				})]
			}),
			err && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "aw-error",
				role: "alert",
				children: err
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "aw-records",
				children: [filtered.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: active?.id === row.id ? "is-on" : "",
					children: [col === "tasks" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						"aria-label": "Terminer " + row.title,
						checked: !!row.done,
						onChange: () => void toggle(row)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setSelected(String(row.id)),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: row.title }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: summary(memory, kind, row) })]
					})]
				}, row.id)), filtered.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "aw-empty",
					children: ["Aucune fiche. ", q ? "Essayez un autre mot." : "Ajoutez la première."]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
				href: "/mariage",
				className: "aw-textlink",
				children: "Retour au pupitre"
			}) }),
			editing !== void 0 && col && col !== "placement" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecordEditor, {
				collection: col,
				entry: editing,
				onClose: () => setEditing(void 0)
			}),
			profile && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileBit, {
				kind,
				onClose: () => setProfile(false)
			})
		]
	});
}
function Reading({ memory, kind, selected, onSelect, compact }) {
	const reactId = kind + (compact ? "-c" : "");
	const svg = (0, import_react.useMemo)(() => kind === "jour-j" ? "" : instrumentDrawing(kind, memory, counts(memory), tables(memory), selected, reactId, euro), [
		kind,
		memory,
		selected,
		reactId
	]);
	if (kind === "jour-j") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dial, {
		memory,
		selected,
		onSelect,
		readOnly: compact
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "aw-dial" + (compact ? " is-compact" : ""),
		onClick: (e) => {
			const key = e.target.closest("[data-record]")?.getAttribute("data-record");
			if (key) onSelect(key);
		},
		onKeyDown: (e) => {
			const key = e.target.closest("[data-record]")?.getAttribute("data-record");
			if (key && (e.key === "Enter" || e.key === " ")) {
				e.preventDefault();
				onSelect(key);
			}
		},
		dangerouslySetInnerHTML: { __html: svg }
	});
}
function MomentMeta({ memory, event }) {
	const t = minute(String(event.time));
	const concurrent = memory.moments.filter((o) => o.id !== event.id && minute(String(o.time)) < t + Number(event.duration) && minute(String(o.time)) + Number(o.duration) > t);
	const vendor = memory.vendors.find((v) => v.id === event.vendor_id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
		className: "aw-meta",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				event.place,
				" · ",
				memory.profile.place
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				event.time,
				" — ",
				hour(t + Number(event.duration)),
				" · ",
				event.lane
			] }),
			vendor && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Responsable : ", vendor.title] }),
			concurrent.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["En parallèle : ", concurrent.map((q) => q.title).join(", ")] })
		]
	});
}
function ProfileBit({ kind, onClose }) {
	const { memory, save } = useWedding();
	const key = kind === "budget" ? "budget" : kind === "placement" ? "table_size" : kind === "cagnotte" ? "fund_goal" : "date";
	const [value, setValue] = (0, import_react.useState)(String(memory.profile[key]));
	const [err, setErr] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
		title: "Réglage partagé",
		kicker: kind,
		onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "aw-form",
			onSubmit: (e) => {
				e.preventDefault();
				setBusy(true);
				const profile = {
					...memory.profile,
					[key]: key === "date" ? value : Number(value)
				};
				save({
					...memory,
					profile
				}, "Réglage de " + key).then(onClose).catch((er) => setErr(er.message)).finally(() => setBusy(false));
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [key === "date" ? "Date" : key === "table_size" ? "Places par table" : key === "fund_goal" ? "Objectif (€)" : "Enveloppe (€)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					required: true,
					type: key === "date" ? "date" : "number",
					min: key === "table_size" ? 2 : 1,
					value,
					onChange: (e) => setValue(e.target.value)
				})] }),
				err && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "aw-error",
					role: "alert",
					children: err
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "aw-solid",
					disabled: busy,
					children: busy ? "Enregistrement…" : "Appliquer"
				})
			]
		})
	});
}
function RecordEditor({ collection, entry, onClose }) {
	const { memory, save } = useWedding();
	const blank = {
		id: uid(),
		title: ""
	};
	const [row, setRow] = (0, import_react.useState)(entry ? structuredClone(entry) : blank);
	const [err, setErr] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const set = (k, v) => setRow({
		...row,
		[k]: v
	});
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
		if (problem) {
			setErr(problem);
			return;
		}
		setBusy(true);
		const next = structuredClone(memory);
		const list = next[collection];
		if (remove) next[collection] = list.filter((r) => r.id !== row.id);
		else if (list.some((r) => r.id === row.id)) next[collection] = list.map((r) => r.id === row.id ? {
			...row,
			title: row.title.trim()
		} : r);
		else next[collection] = [...list, {
			...row,
			title: row.title.trim()
		}];
		try {
			await save(next, remove ? "Retrait : " + row.title : (entry ? "Fiche mise à jour : " : "Ajout : ") + row.title);
			onClose();
		} catch (e) {
			setErr(e.message);
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
		title: entry ? "Modifier la fiche" : "Nouvelle fiche",
		kicker: collection,
		onClose,
		wide: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "aw-form",
			onSubmit: (e) => {
				e.preventDefault();
				commit();
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Titre", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					required: true,
					value: row.title,
					onChange: (e) => set("title", e.target.value)
				})] }),
				collection === "moments" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Heure", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						required: true,
						pattern: "\\d{2}:\\d{2}",
						value: String(row.time || "12:00"),
						onChange: (e) => set("time", e.target.value)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Durée (min)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "number",
						min: 10,
						step: 10,
						value: Number(row.duration || 30),
						onChange: (e) => set("duration", Number(e.target.value))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Lieu", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: String(row.place || ""),
						onChange: (e) => set("place", e.target.value)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Voie", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: String(row.lane || "Réception"),
						onChange: (e) => set("lane", e.target.value)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Prestataire", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: String(row.vendor_id || ""),
						onChange: (e) => set("vendor_id", e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Aucun"
						}), memory.vendors.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: v.id,
							children: v.title
						}, v.id))]
					})] })
				] }),
				collection === "guests" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Places", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "number",
						min: 1,
						value: Number(row.count || 1),
						onChange: (e) => set("count", Number(e.target.value))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Présents", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "number",
						min: 0,
						value: Number(row.confirmed || 0),
						onChange: (e) => set("confirmed", Number(e.target.value))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Absents", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "number",
						min: 0,
						value: Number(row.declined || 0),
						onChange: (e) => set("declined", Number(e.target.value))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Table souhaitée", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "number",
						min: 1,
						value: Number(row.table || 1),
						onChange: (e) => set("table", Number(e.target.value))
					})] })
				] }),
				collection === "vendors" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Métier", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: String(row.category || ""),
						onChange: (e) => set("category", e.target.value)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Montant prévu (€)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "number",
						min: 0,
						value: Number(row.amount || 0),
						onChange: (e) => set("amount", Number(e.target.value))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["État", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: String(row.status || "En discussion"),
						onChange: (e) => set("status", e.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "En discussion" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Confirmé" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "À rencontrer" })
						]
					})] })
				] }),
				collection === "tasks" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Échéance", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "date",
					required: true,
					value: String(row.due || memory.profile.date),
					onChange: (e) => set("due", e.target.value)
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Responsable", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: String(row.role || "Mariés"),
					onChange: (e) => set("role", e.target.value),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Mariés" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Témoin" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Organisateur" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Prestataire" })
					]
				})] })] }),
				collection === "tracks" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Artiste", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: String(row.artist || ""),
					onChange: (e) => set("artist", e.target.value)
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Moment", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: String(row.moment_id || ""),
					onChange: (e) => set("moment_id", e.target.value),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "",
						children: "À programmer"
					}), memory.moments.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: m.id,
						children: m.title
					}, m.id))]
				})] })] }),
				collection === "pledges" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Montant déclaré (€)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "number",
					min: 1,
					value: Number(row.amount || 0),
					onChange: (e) => set("amount", Number(e.target.value))
				})] }),
				collection === "souvenirs" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Récit", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: String(row.note || ""),
					onChange: (e) => set("note", e.target.value),
					rows: 4
				})] }),
				err && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "aw-error",
					role: "alert",
					children: err
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "aw-actions",
					children: [entry && collection !== "documents" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "aw-ghost",
						onClick: () => void commit(true),
						children: "Retirer"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "aw-solid",
						disabled: busy,
						children: busy ? "Enregistrement…" : "Enregistrer"
					})]
				})
			]
		})
	});
}
function Inspiration() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "aw-page",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "aw-kicker",
				children: "Imaginer"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Trois regards, une histoire." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "aw-lead",
				children: "Pas de photographies de personnes : les archives n’en contenaient pas dont les droits voyagent avec le code. L’atmosphère se lit dans les mots et la composition."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "aw-scenes",
				children: [
					[
						"Le jardin",
						"Une cérémonie dehors, sans décor superflu. Le cadran du Jour J commence ici.",
						"/instrument/jour-j"
					],
					[
						"La table",
						"Les présences confirmées deviennent des places. Rien n’est inventé.",
						"/instrument/placement"
					],
					[
						"Le papier",
						"La même phrase, neuf formats. Le studio ne recopie pas à la main.",
						"/studio"
					]
				].map(([t, d, href], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["0", i + 1] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: t }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: d }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
						href,
						className: "aw-textlink",
						children: "Composer"
					})
				] }, t))
			})
		]
	});
}
export { InstrumentView as n, Inspiration as t };
