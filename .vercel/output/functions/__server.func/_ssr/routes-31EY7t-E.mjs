import { r as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, qt as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { S as euro, b as dateFr, c as Icon, f as instruments, o as CTA, p as useWedding, s as Go, u as Rosette, v as counts, y as couple } from "./router-BPNBSnp-.mjs";
import { t as Dial } from "./dial-CxLODsER.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-31EY7t-E.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var steps = [
	[
		"01",
		"L’intention",
		"Deux prénoms, une date, un lieu, une phrase. Le reste s’y rattache.",
		"/mariage"
	],
	[
		"02",
		"La composition",
		"La même signature alimente le faire-part, le site, le menu, le plan.",
		"/studio"
	],
	[
		"03",
		"Douze instruments",
		"Jour J, invités, budget, musique, placement : une seule mémoire.",
		"/mariage"
	],
	[
		"04",
		"Le papier",
		"Neuf formats réellement composés, pas neuf images figées.",
		"/studio/invitation"
	],
	[
		"05",
		"Le site",
		"Le programme public, sans les coulisses ni les montants.",
		"/site"
	],
	[
		"06",
		"Les invités",
		"Une réponse explicite change les places, pas le silence.",
		"/instrument/confirmations"
	],
	[
		"07",
		"Le Jour J",
		"Vingt-quatre heures, les chevauchements, les responsables.",
		"/instrument/jour-j"
	],
	[
		"08",
		"La mémoire",
		"Ce que vous choisissez de garder, et à qui vous l’ouvrez.",
		"/transmettre"
	]
];
function Home() {
	const { memory, ready, personal } = useWedding();
	const [sel, setSel] = (0, import_react.useState)("ceremonie");
	const c = counts(memory);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "aw-hero",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rosette, {
					id: "hero-rosette",
					className: "is-hero"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "aw-hero-copy",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "aw-kicker",
							children: "AIME® Wedding — The Universal Wedding Experience"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Imaginez votre mariage." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "aw-hero-sub",
							children: "AIME compose le reste."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "aw-lead on-ink",
							children: "De la première intention au dernier souvenir, une mémoire unique relie le papier, le jour et les personnes."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "aw-hero-actions",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CTA, {
								href: "/mariage",
								children: "Explorer mon mariage"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
								href: "/manifeste",
								className: "aw-textlink on-ink",
								children: "Lire le manifeste"
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "aw-hero-foot",
					children: "Tout commence par un lien."
				})
			]
		}),
		ready && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "aw-strip",
			"aria-label": "Repères du mariage",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "aw-kicker",
					children: personal ? "Votre mémoire" : "Mémoire de démonstration"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: couple(memory) })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "calendar" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["La date", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: dateFr(memory.profile.date) })] })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "pin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Le lieu", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: memory.profile.place })] })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "invites" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Les invités", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [c.guests, " places"] })] })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "budget" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["L’enveloppe", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: euro(memory.profile.budget) })] })] })
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
					href: "/mariage",
					className: "aw-textlink",
					children: "Ouvrir le pupitre"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "aw-section",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "aw-section-head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "aw-kicker",
					children: "Le fil"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Une information, saisie une fois." })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "aw-index",
				children: steps.map(([n, t, d, href]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: n }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: t }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: d })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
						href,
						className: "aw-textlink",
						children: "Voir"
					})
				] }, n))
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "aw-section aw-inkband",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "aw-split",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "aw-kicker",
						children: "Le Jour J"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Le cadran n’est pas un décor." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Vingt-quatre heures, cent quarante-quatre graduations de dix minutes. Les moments simultanés prennent une orbite. Ici, la lecture est ouverte ; l’écriture se fait dans l’instrument." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CTA, {
						href: "/instrument/jour-j",
						children: "Manipuler le cadran"
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "aw-stage",
					children: ready && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dial, {
						memory,
						selected: sel,
						onSelect: setSel,
						readOnly: true
					})
				})]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "aw-section",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "aw-section-head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "aw-kicker",
					children: "Douze instruments"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Chaque lecture, la même mémoire." })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "aw-instruments",
				children: instruments.map((i, n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Go, {
					href: "/instrument/" + i.code,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: String(n + 1).padStart(2, "0") }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: i.icon }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: i.title }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: i.description })
					]
				}) }, i.code))
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "aw-close",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "aw-kicker",
					children: "La suite"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Tout commence par un lien." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "La technologie doit rendre du temps, pas en demander davantage. Les paiements, les réservations et les envois ne partent pas d’ici." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CTA, {
					href: "/manifeste",
					children: "Lire la philosophie"
				})
			]
		})
	] });
}
var SplitComponent = Home;
export { SplitComponent as component };
