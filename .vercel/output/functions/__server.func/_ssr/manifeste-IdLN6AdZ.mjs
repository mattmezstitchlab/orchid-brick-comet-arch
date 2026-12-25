import { o as CTA, u as Rosette } from "./router-BPNBSnp-.mjs";
import { S as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/manifeste-IdLN6AdZ.js
var import_jsx_runtime = require_jsx_runtime();
var chapters = [
	{
		id: "lien",
		kicker: "01 — La rencontre",
		title: "Avant le « oui ». Il y a vous.",
		body: ["Une histoire commence rarement par un grand événement. Elle commence par un lien.", "Le mariage ne crée pas cette histoire. Il lui donne un moment pour se dire, une forme pour se partager, une mémoire pour continuer."]
	},
	{
		id: "chemin",
		kicker: "02 — L’histoire commune",
		title: "Tout ce qui vous a conduits l’un vers l’autre.",
		body: ["Voyages et dimanches ordinaires. Désaccords et gestes qui rassurent. Un mariage n’est pas une page blanche : c’est la rencontre de deux mémoires.", "Préparer ce jour, c’est choisir ce que vous voulez en transmettre."]
	},
	{
		id: "formule",
		kicker: "03 — L’intelligence, à votre service",
		title: "Imaginez votre mariage. AIME compose le reste.",
		body: ["Vous apportez les envies et les choix. AIME relie les informations et révèle leurs correspondances.", "AI + ME : l’intelligence avec vous, jamais à votre place. Comprendre, proposer, assister. Créer seulement ce que vous validez. Conserver votre identité et vos réglages."]
	},
	{
		id: "composer",
		kicker: "04 — Composer",
		title: "Un mariage. Votre manière d’aimer.",
		body: ["Il n’existe pas de bonne formule avant la vôtre. Le lieu, les invités, les couleurs et les moments composent une atmosphère, sans modèle imposé.", "Une intention devient un programme, une invitation, une organisation. Concevoir une fois. Composer à l’infini."]
	},
	{
		id: "temps",
		kicker: "05 — Le temps",
		title: "Le temps gagné doit redevenir du temps vécu.",
		body: ["Retrouver un horaire, reporter un montant, vérifier quelle version du programme est la bonne : les préparatifs ne devraient pas vous éloigner de la raison pour laquelle vous les avez commencés.", "Un moment renseigné une fois se retrouve dans le programme, le cadran et les quantités. Nous ne promettons pas un nombre d’heures. Nous défendons une direction : vous rendre de l’attention."]
	},
	{
		id: "conviction",
		kicker: "06 — La conviction",
		title: "Votre amour n’a pas à entrer dans un modèle.",
		body: ["Cérémonie intime ou grande célébration. Familles proches ou recomposées. Langues et générations différentes. Chacun doit pouvoir trouver sa place.", "L’harmonie n’efface pas les singularités. La technologie sert le lien, elle n’en est pas la condition."]
	},
	{
		id: "proches",
		kicker: "07 — Les proches",
		title: "À deux. Et tous ceux qui comptent.",
		body: ["Participer ne se résume pas à une contribution. C’est un mot, une chanson, une présence.", "L’organisation rend ces liens plus simples sans exposer ce qui doit rester privé. Chacun choisit ce qu’il partage, avec qui, et à quel moment."]
	},
	{
		id: "marque",
		kicker: "08 — L’identité",
		title: "Un langage commun. Votre empreinte, toujours.",
		body: ["Architecture Intelligente de la Mémoire Ensemble. La rosace raconte des liens qui se croisent sans perdre leur singularité.", "L’identité AIME reste un fil discret. Vos mots et votre rythme restent au premier plan."]
	},
	{
		id: "valeur",
		kicker: "09 — Ce qui compte",
		title: "Tout prévoir. Sans oublier de vivre.",
		body: ["Il y a le budget que l’on prépare. Et tout ce qui n’a pas de prix.", "AIME rend les choix lisibles : prévu, renseigné, encore à décider. Une estimation n’est ni une promesse ni un paiement. Prévoir les détails pour pouvoir, le moment venu, les laisser derrière soi."]
	},
	{
		id: "editorial",
		kicker: "10 — La forme",
		title: "Vos mots. Une histoire à partager.",
		body: ["Un faire-part, un site, un menu ou un programme racontent la même histoire sans être identiques.", "Créer ne devrait pas demander de tout recommencer. Les fichiers destinés à l’impression restent à relire avant fabrication."]
	},
	{
		id: "sens",
		kicker: "11 — Le jour J",
		title: "Les instants passent. Le lien reste.",
		body: ["Architecture : un programme clair. Intelligence : des vues qui se répondent. Mémoire : ce que l’on choisit de garder. Ensemble : la technique en retrait, la présence au centre."]
	},
	{
		id: "suite",
		kicker: "12 — La suite",
		title: "Après le dernier pas de danse.",
		body: ["Un mariage dure une journée. Ce qu’il relie peut traverser les années.", "AIME Wedding porte cette philosophie : simplifier les préparatifs, libérer de la présence, préserver une mémoire choisie."]
	}
];
function Manifesto() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "aw-manifesto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "aw-hero is-short",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rosette, {
						id: "hero-rosette",
						className: "is-hero"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "aw-kicker",
						children: "Le manifeste"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Tout commence par un lien." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "aw-lead on-ink",
						children: "Une philosophie du mariage, où la technologie rend du temps pour vivre l’événement — au lieu de le remplacer."
					})
				]
			}),
			chapters.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: c.id,
				className: i % 2 ? "aw-section is-alt" : "aw-section",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "aw-kicker",
						children: c.kicker
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: c.title }),
					c.body.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: p }, p))
				]
			}, c.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "aw-close",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "aw-formula",
						"aria-label": "AI plus ME égale AIME",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "AI" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "+" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "ME" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "=" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "AIME" })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Matthieu Lecointre",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Fondateur et concepteur de AIME®" })
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CTA, {
						href: "/mariage",
						children: "Entrer dans le mariage"
					})
				]
			})
		]
	});
}
var SplitComponent = Manifesto;
export { SplitComponent as component };
