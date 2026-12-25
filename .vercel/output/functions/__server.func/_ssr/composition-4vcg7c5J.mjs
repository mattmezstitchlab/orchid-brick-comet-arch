import { D as tables, E as ordered, O as themeColors, b as dateFr, v as counts, y as couple } from "./router-BPNBSnp-.mjs";
// node_modules/.nitro/vite/services/ssr/assets/composition-4vcg7c5J.js
/** Sixteen official families. Names from Universal src/lib/grid-system.ts. Geometry from Wedding design-system.mjs. */
var gridFamilies = [
	[
		"orthogonal",
		"Orthogonale",
		"Plans et alignements architecturaux"
	],
	[
		"dots",
		"Points",
		"Ancrages typographiques et dessin"
	],
	[
		"magnetic",
		"Magnétique",
		"Accrochage logiciel de repères"
	],
	[
		"radial",
		"Radiale",
		"Répartition angulaire et cadrans"
	],
	[
		"concentric",
		"Concentrique",
		"Orbites, distances et niveaux"
	],
	[
		"polar",
		"Polaire",
		"Coordonnées rayon et angle"
	],
	[
		"isometric",
		"Isométrique",
		"Volumes et schémas techniques"
	],
	[
		"proportional",
		"Proportionnelle",
		"Découpage selon un rapport choisi"
	],
	[
		"modular",
		"Modulaire",
		"Assemblage de composants"
	],
	[
		"editorial",
		"Éditoriale",
		"Colonnes, publication et mise en page"
	],
	[
		"textile",
		"Textile",
		"Trame et chaîne, étude de motif"
	],
	[
		"embroidery",
		"Broderie",
		"Points comptés et chemin de fil"
	],
	[
		"data",
		"Données",
		"Cellules et repères de tableau"
	],
	[
		"composition",
		"Composition",
		"Alignement d’éléments hétérogènes"
	],
	[
		"spiral",
		"Spirale",
		"Parcours croissant, non métrique"
	],
	[
		"time",
		"Temporelle",
		"Séquence et rythme"
	]
];
var rotate = (x, y, degrees) => {
	const a = degrees * Math.PI / 180;
	return {
		x: x * Math.cos(a) - y * Math.sin(a),
		y: x * Math.sin(a) + y * Math.cos(a)
	};
};
function snapPoint(x, y, s) {
	const p = rotate(x - 300, y - 160, -s.angle), step = s.step / s.subdivision;
	if (s.snap) {
		if ([
			"radial",
			"polar",
			"concentric"
		].includes(s.kind)) {
			const r = Math.round(Math.hypot(p.x, p.y) / step) * step;
			let a = Math.atan2(p.y, p.x);
			if (s.kind !== "concentric") a = Math.round(a / (2 * Math.PI / s.columns)) * 2 * Math.PI / s.columns;
			p.x = r * Math.cos(a);
			p.y = r * Math.sin(a);
		} else if (s.kind === "isometric") {
			const v = Math.round(p.y / (step * Math.sqrt(3) / 2));
			p.x = (Math.round(p.x / step - v / 2) + v / 2) * step;
			p.y = v * step * Math.sqrt(3) / 2;
		} else {
			p.x = Math.round(p.x / step) * step;
			p.y = Math.round(p.y / step) * step;
		}
	}
	const q = rotate(p.x, p.y, s.angle);
	return {
		x: Math.max(12, Math.min(588, q.x + 300)),
		y: Math.max(12, Math.min(308, q.y + 160))
	};
}
function gridMarkup(s) {
	const step = s.step / s.subdivision;
	let out = "";
	const line = (x, y, X, Y) => `<path d="M${x} ${y}L${X} ${Y}"/>`;
	if ([
		"radial",
		"concentric",
		"polar"
	].includes(s.kind)) {
		for (let r = step; r <= 300; r += step) out += `<circle cx="300" cy="160" r="${r}"/>`;
		if (s.kind !== "concentric") for (let i = 0; i < s.columns; i++) {
			const a = i * 2 * Math.PI / s.columns;
			out += line(300, 160, 300 + 400 * Math.cos(a), 160 + 400 * Math.sin(a));
		}
	} else if (s.kind === "spiral") {
		const p = Array.from({ length: 200 }, (_, i) => {
			const a = i * .12, r = i * .72;
			return `${300 + r * Math.cos(a)},${160 + r * Math.sin(a)}`;
		});
		out += `<polyline points="${p.join(" ")}"/>`;
	} else if (s.kind === "isometric") {
		for (let x = -600; x <= 900; x += step) out += line(x, 0, x + 320 / Math.sqrt(3), 320) + line(x, 0, x - 320 / Math.sqrt(3), 320);
		for (let y = 0; y <= 320; y += step * Math.sqrt(3) / 2) out += line(0, y, 600, y);
	} else if ([
		"editorial",
		"composition",
		"modular",
		"proportional",
		"data"
	].includes(s.kind)) {
		const w = 600 / s.columns;
		for (let i = 0; i <= s.columns; i++) out += line(i * w, 0, i * w, 320);
		const row = s.kind === "proportional" ? 600 / s.columns : step * 2;
		for (let y = 0; y <= 320; y += row) out += line(0, y, 600, y);
	} else {
		const startX = 300 - Math.ceil(300 / step) * step, startY = 160 - Math.ceil(160 / step) * step;
		if (["dots", "magnetic"].includes(s.kind)) for (let x = startX; x <= 600; x += step) for (let y = startY; y <= 320; y += step) out += `<circle cx="${x}" cy="${y}" r="1.5" fill="currentColor" stroke="none"/>`;
		else {
			for (let x = startX; x <= 600; x += step) out += line(x, 0, x, 320);
			for (let y = startY; y <= 320; y += step) out += line(0, y, 600, y);
		}
	}
	return `<g transform="rotate(${s.angle} 300 160)" fill="none" stroke="currentColor" stroke-width="1" opacity=".5">${out}</g>`;
}
var couleurs_1024_default = {
	version: "0.1",
	space: "sRGB",
	colors: [
		{
			"id": "AIME-0001",
			"name": "Architecture",
			"family": "Identité",
			"hex": "#61E9C8",
			"coords": null
		},
		{
			"id": "AIME-0002",
			"name": "Intelligente",
			"family": "Identité",
			"hex": "#50BFFF",
			"coords": null
		},
		{
			"id": "AIME-0003",
			"name": "Mémoire",
			"family": "Identité",
			"hex": "#B5A2FF",
			"coords": null
		},
		{
			"id": "AIME-0004",
			"name": "Ensemble",
			"family": "Identité",
			"hex": "#F68BC9",
			"coords": null
		},
		{
			"id": "AIME-0005",
			"name": "Rouge 1",
			"family": "Rouge",
			"hex": "#322221",
			"coords": [
				.27,
				.025,
				22
			]
		},
		{
			"id": "AIME-0006",
			"name": "Rouge 2",
			"family": "Rouge",
			"hex": "#371F1D",
			"coords": [
				.27,
				.037000000000000005,
				25
			]
		},
		{
			"id": "AIME-0007",
			"name": "Rouge 3",
			"family": "Rouge",
			"hex": "#3B1C19",
			"coords": [
				.27,
				.049,
				28
			]
		},
		{
			"id": "AIME-0008",
			"name": "Rouge 4",
			"family": "Rouge",
			"hex": "#3F1919",
			"coords": [
				.27,
				.061000000000000006,
				22
			]
		},
		{
			"id": "AIME-0009",
			"name": "Rouge 5",
			"family": "Rouge",
			"hex": "#441513",
			"coords": [
				.27,
				.07300000000000001,
				25
			]
		},
		{
			"id": "AIME-0010",
			"name": "Rouge 6",
			"family": "Rouge",
			"hex": "#47100C",
			"coords": [
				.27,
				.08499999999999999,
				28
			]
		},
		{
			"id": "AIME-0011",
			"name": "Rouge 7",
			"family": "Rouge",
			"hex": "#4B080F",
			"coords": [
				.27,
				.097,
				22
			]
		},
		{
			"id": "AIME-0012",
			"name": "Rouge 8",
			"family": "Rouge",
			"hex": "#4F0007",
			"coords": [
				.27,
				.10900000000000001,
				25
			]
		},
		{
			"id": "AIME-0013",
			"name": "Rouge 9",
			"family": "Rouge",
			"hex": "#500002",
			"coords": [
				.27,
				.121,
				28
			]
		},
		{
			"id": "AIME-0014",
			"name": "Rouge 10",
			"family": "Rouge",
			"hex": "#4F000B",
			"coords": [
				.27,
				.133,
				22
			]
		},
		{
			"id": "AIME-0015",
			"name": "Rouge 11",
			"family": "Rouge",
			"hex": "#4F0006",
			"coords": [
				.27,
				.145,
				25
			]
		},
		{
			"id": "AIME-0016",
			"name": "Rouge 12",
			"family": "Rouge",
			"hex": "#500001",
			"coords": [
				.27030000000000004,
				.157,
				28.71
			]
		},
		{
			"id": "AIME-0017",
			"name": "Rouge 13",
			"family": "Rouge",
			"hex": "#4B3938",
			"coords": [
				.365,
				.025,
				22
			]
		},
		{
			"id": "AIME-0018",
			"name": "Rouge 14",
			"family": "Rouge",
			"hex": "#503735",
			"coords": [
				.365,
				.037000000000000005,
				25
			]
		},
		{
			"id": "AIME-0019",
			"name": "Rouge 15",
			"family": "Rouge",
			"hex": "#553430",
			"coords": [
				.365,
				.049,
				28
			]
		},
		{
			"id": "AIME-0020",
			"name": "Rouge 16",
			"family": "Rouge",
			"hex": "#5A3130",
			"coords": [
				.365,
				.061000000000000006,
				22
			]
		},
		{
			"id": "AIME-0021",
			"name": "Rouge 17",
			"family": "Rouge",
			"hex": "#5F2E2A",
			"coords": [
				.365,
				.07300000000000001,
				25
			]
		},
		{
			"id": "AIME-0022",
			"name": "Rouge 18",
			"family": "Rouge",
			"hex": "#642A24",
			"coords": [
				.365,
				.08499999999999999,
				28
			]
		},
		{
			"id": "AIME-0023",
			"name": "Rouge 19",
			"family": "Rouge",
			"hex": "#682526",
			"coords": [
				.365,
				.097,
				22
			]
		},
		{
			"id": "AIME-0024",
			"name": "Rouge 20",
			"family": "Rouge",
			"hex": "#6D201F",
			"coords": [
				.365,
				.10900000000000001,
				25
			]
		},
		{
			"id": "AIME-0025",
			"name": "Rouge 21",
			"family": "Rouge",
			"hex": "#711A16",
			"coords": [
				.365,
				.121,
				28
			]
		},
		{
			"id": "AIME-0026",
			"name": "Rouge 22",
			"family": "Rouge",
			"hex": "#75101C",
			"coords": [
				.365,
				.133,
				22
			]
		},
		{
			"id": "AIME-0027",
			"name": "Rouge 23",
			"family": "Rouge",
			"hex": "#790410",
			"coords": [
				.365,
				.145,
				25
			]
		},
		{
			"id": "AIME-0028",
			"name": "Rouge 24",
			"family": "Rouge",
			"hex": "#7A0004",
			"coords": [
				.365,
				.157,
				28
			]
		},
		{
			"id": "AIME-0029",
			"name": "Rouge 25",
			"family": "Rouge",
			"hex": "#655352",
			"coords": [
				.46,
				.025,
				22
			]
		},
		{
			"id": "AIME-0030",
			"name": "Rouge 26",
			"family": "Rouge",
			"hex": "#6B504E",
			"coords": [
				.46,
				.037000000000000005,
				25
			]
		},
		{
			"id": "AIME-0031",
			"name": "Rouge 27",
			"family": "Rouge",
			"hex": "#714E49",
			"coords": [
				.46,
				.049,
				28
			]
		},
		{
			"id": "AIME-0032",
			"name": "Rouge 28",
			"family": "Rouge",
			"hex": "#774A49",
			"coords": [
				.46,
				.061000000000000006,
				22
			]
		},
		{
			"id": "AIME-0033",
			"name": "Rouge 29",
			"family": "Rouge",
			"hex": "#7C4743",
			"coords": [
				.46,
				.07300000000000001,
				25
			]
		},
		{
			"id": "AIME-0034",
			"name": "Rouge 30",
			"family": "Rouge",
			"hex": "#81443D",
			"coords": [
				.46,
				.08499999999999999,
				28
			]
		},
		{
			"id": "AIME-0035",
			"name": "Rouge 31",
			"family": "Rouge",
			"hex": "#863F3F",
			"coords": [
				.46,
				.097,
				22
			]
		},
		{
			"id": "AIME-0036",
			"name": "Rouge 32",
			"family": "Rouge",
			"hex": "#8B3C38",
			"coords": [
				.46,
				.10900000000000001,
				25
			]
		},
		{
			"id": "AIME-0037",
			"name": "Rouge 33",
			"family": "Rouge",
			"hex": "#8F382F",
			"coords": [
				.46,
				.121,
				28
			]
		},
		{
			"id": "AIME-0038",
			"name": "Rouge 34",
			"family": "Rouge",
			"hex": "#943135",
			"coords": [
				.46,
				.133,
				22
			]
		},
		{
			"id": "AIME-0039",
			"name": "Rouge 35",
			"family": "Rouge",
			"hex": "#992B2B",
			"coords": [
				.46,
				.145,
				25
			]
		},
		{
			"id": "AIME-0040",
			"name": "Rouge 36",
			"family": "Rouge",
			"hex": "#9D251F",
			"coords": [
				.46,
				.157,
				28
			]
		},
		{
			"id": "AIME-0041",
			"name": "Rouge 37",
			"family": "Rouge",
			"hex": "#816E6C",
			"coords": [
				.555,
				.025,
				22
			]
		},
		{
			"id": "AIME-0042",
			"name": "Rouge 38",
			"family": "Rouge",
			"hex": "#886B68",
			"coords": [
				.555,
				.037000000000000005,
				25
			]
		},
		{
			"id": "AIME-0043",
			"name": "Rouge 39",
			"family": "Rouge",
			"hex": "#8E6863",
			"coords": [
				.555,
				.049,
				28
			]
		},
		{
			"id": "AIME-0044",
			"name": "Rouge 40",
			"family": "Rouge",
			"hex": "#946563",
			"coords": [
				.555,
				.061000000000000006,
				22
			]
		},
		{
			"id": "AIME-0045",
			"name": "Rouge 41",
			"family": "Rouge",
			"hex": "#99625D",
			"coords": [
				.555,
				.07300000000000001,
				25
			]
		},
		{
			"id": "AIME-0046",
			"name": "Rouge 42",
			"family": "Rouge",
			"hex": "#9F5F57",
			"coords": [
				.555,
				.08499999999999999,
				28
			]
		},
		{
			"id": "AIME-0047",
			"name": "Rouge 43",
			"family": "Rouge",
			"hex": "#A45B59",
			"coords": [
				.555,
				.097,
				22
			]
		},
		{
			"id": "AIME-0048",
			"name": "Rouge 44",
			"family": "Rouge",
			"hex": "#AA5752",
			"coords": [
				.555,
				.10900000000000001,
				25
			]
		},
		{
			"id": "AIME-0049",
			"name": "Rouge 45",
			"family": "Rouge",
			"hex": "#AF544A",
			"coords": [
				.555,
				.121,
				28
			]
		},
		{
			"id": "AIME-0050",
			"name": "Rouge 46",
			"family": "Rouge",
			"hex": "#B44E4F",
			"coords": [
				.555,
				.133,
				22
			]
		},
		{
			"id": "AIME-0051",
			"name": "Rouge 47",
			"family": "Rouge",
			"hex": "#B94A46",
			"coords": [
				.555,
				.145,
				25
			]
		},
		{
			"id": "AIME-0052",
			"name": "Rouge 48",
			"family": "Rouge",
			"hex": "#BD453B",
			"coords": [
				.555,
				.157,
				28
			]
		},
		{
			"id": "AIME-0053",
			"name": "Rouge 49",
			"family": "Rouge",
			"hex": "#9E8A88",
			"coords": [
				.65,
				.025,
				22
			]
		},
		{
			"id": "AIME-0054",
			"name": "Rouge 50",
			"family": "Rouge",
			"hex": "#A58784",
			"coords": [
				.65,
				.037000000000000005,
				25
			]
		},
		{
			"id": "AIME-0055",
			"name": "Rouge 51",
			"family": "Rouge",
			"hex": "#AB847F",
			"coords": [
				.65,
				.049,
				28
			]
		},
		{
			"id": "AIME-0056",
			"name": "Rouge 52",
			"family": "Rouge",
			"hex": "#B2817E",
			"coords": [
				.65,
				.061000000000000006,
				22
			]
		},
		{
			"id": "AIME-0057",
			"name": "Rouge 53",
			"family": "Rouge",
			"hex": "#B87E79",
			"coords": [
				.65,
				.07300000000000001,
				25
			]
		},
		{
			"id": "AIME-0058",
			"name": "Rouge 54",
			"family": "Rouge",
			"hex": "#BE7B72",
			"coords": [
				.65,
				.08499999999999999,
				28
			]
		},
		{
			"id": "AIME-0059",
			"name": "Rouge 55",
			"family": "Rouge",
			"hex": "#C37774",
			"coords": [
				.65,
				.097,
				22
			]
		},
		{
			"id": "AIME-0060",
			"name": "Rouge 56",
			"family": "Rouge",
			"hex": "#C9736D",
			"coords": [
				.65,
				.10900000000000001,
				25
			]
		},
		{
			"id": "AIME-0061",
			"name": "Rouge 57",
			"family": "Rouge",
			"hex": "#CF7065",
			"coords": [
				.65,
				.121,
				28
			]
		},
		{
			"id": "AIME-0062",
			"name": "Rouge 58",
			"family": "Rouge",
			"hex": "#D46B6A",
			"coords": [
				.65,
				.133,
				22
			]
		},
		{
			"id": "AIME-0063",
			"name": "Rouge 59",
			"family": "Rouge",
			"hex": "#D96761",
			"coords": [
				.65,
				.145,
				25
			]
		},
		{
			"id": "AIME-0064",
			"name": "Rouge 60",
			"family": "Rouge",
			"hex": "#DF6357",
			"coords": [
				.65,
				.157,
				28
			]
		},
		{
			"id": "AIME-0065",
			"name": "Rouge 61",
			"family": "Rouge",
			"hex": "#BCA7A5",
			"coords": [
				.745,
				.025,
				22
			]
		},
		{
			"id": "AIME-0066",
			"name": "Rouge 62",
			"family": "Rouge",
			"hex": "#C3A4A1",
			"coords": [
				.745,
				.037000000000000005,
				25
			]
		},
		{
			"id": "AIME-0067",
			"name": "Rouge 63",
			"family": "Rouge",
			"hex": "#CAA19B",
			"coords": [
				.745,
				.049,
				28
			]
		},
		{
			"id": "AIME-0068",
			"name": "Rouge 64",
			"family": "Rouge",
			"hex": "#D09E9B",
			"coords": [
				.745,
				.061000000000000006,
				22
			]
		},
		{
			"id": "AIME-0069",
			"name": "Rouge 65",
			"family": "Rouge",
			"hex": "#D79B95",
			"coords": [
				.745,
				.07300000000000001,
				25
			]
		},
		{
			"id": "AIME-0070",
			"name": "Rouge 66",
			"family": "Rouge",
			"hex": "#DD988E",
			"coords": [
				.745,
				.08499999999999999,
				28
			]
		},
		{
			"id": "AIME-0071",
			"name": "Rouge 67",
			"family": "Rouge",
			"hex": "#E39491",
			"coords": [
				.745,
				.097,
				22
			]
		},
		{
			"id": "AIME-0072",
			"name": "Rouge 68",
			"family": "Rouge",
			"hex": "#E99189",
			"coords": [
				.745,
				.10900000000000001,
				25
			]
		},
		{
			"id": "AIME-0073",
			"name": "Rouge 69",
			"family": "Rouge",
			"hex": "#EF8D81",
			"coords": [
				.745,
				.121,
				28
			]
		},
		{
			"id": "AIME-0074",
			"name": "Rouge 70",
			"family": "Rouge",
			"hex": "#F58886",
			"coords": [
				.745,
				.133,
				22
			]
		},
		{
			"id": "AIME-0075",
			"name": "Rouge 71",
			"family": "Rouge",
			"hex": "#FB857D",
			"coords": [
				.745,
				.145,
				25
			]
		},
		{
			"id": "AIME-0076",
			"name": "Rouge 72",
			"family": "Rouge",
			"hex": "#FF8274",
			"coords": [
				.745,
				.157,
				28
			]
		},
		{
			"id": "AIME-0077",
			"name": "Rouge 73",
			"family": "Rouge",
			"hex": "#DBC5C3",
			"coords": [
				.8400000000000001,
				.025,
				22
			]
		},
		{
			"id": "AIME-0078",
			"name": "Rouge 74",
			"family": "Rouge",
			"hex": "#E2C2BE",
			"coords": [
				.8400000000000001,
				.037000000000000005,
				25
			]
		},
		{
			"id": "AIME-0079",
			"name": "Rouge 75",
			"family": "Rouge",
			"hex": "#E9BFB9",
			"coords": [
				.8400000000000001,
				.049,
				28
			]
		},
		{
			"id": "AIME-0080",
			"name": "Rouge 76",
			"family": "Rouge",
			"hex": "#F0BCB9",
			"coords": [
				.8400000000000001,
				.061000000000000006,
				22
			]
		},
		{
			"id": "AIME-0081",
			"name": "Rouge 77",
			"family": "Rouge",
			"hex": "#F7B9B3",
			"coords": [
				.8400000000000001,
				.07300000000000001,
				25
			]
		},
		{
			"id": "AIME-0082",
			"name": "Rouge 78",
			"family": "Rouge",
			"hex": "#FDB6AC",
			"coords": [
				.8400000000000001,
				.08499999999999999,
				28
			]
		},
		{
			"id": "AIME-0083",
			"name": "Rouge 79",
			"family": "Rouge",
			"hex": "#FFB4B1",
			"coords": [
				.8400000000000001,
				.097,
				22
			]
		},
		{
			"id": "AIME-0084",
			"name": "Rouge 80",
			"family": "Rouge",
			"hex": "#FFB5AE",
			"coords": [
				.8400000000000001,
				.10900000000000001,
				25
			]
		},
		{
			"id": "AIME-0085",
			"name": "Rouge 81",
			"family": "Rouge",
			"hex": "#FFB5AB",
			"coords": [
				.8400000000000001,
				.121,
				28
			]
		},
		{
			"id": "AIME-0086",
			"name": "Rouge 82",
			"family": "Rouge",
			"hex": "#FFB4B0",
			"coords": [
				.8403,
				.133,
				22.71
			]
		},
		{
			"id": "AIME-0087",
			"name": "Rouge 83",
			"family": "Rouge",
			"hex": "#FFB5AD",
			"coords": [
				.8403,
				.145,
				25.71
			]
		},
		{
			"id": "AIME-0088",
			"name": "Rouge 84",
			"family": "Rouge",
			"hex": "#FFB5AA",
			"coords": [
				.8403,
				.157,
				28.71
			]
		},
		{
			"id": "AIME-0089",
			"name": "Orange 1",
			"family": "Orange",
			"hex": "#30231B",
			"coords": [
				.27,
				.025,
				52
			]
		},
		{
			"id": "AIME-0090",
			"name": "Orange 2",
			"family": "Orange",
			"hex": "#342114",
			"coords": [
				.27,
				.037000000000000005,
				55
			]
		},
		{
			"id": "AIME-0091",
			"name": "Orange 3",
			"family": "Orange",
			"hex": "#38200C",
			"coords": [
				.27,
				.049,
				58
			]
		},
		{
			"id": "AIME-0092",
			"name": "Orange 4",
			"family": "Orange",
			"hex": "#3D1C06",
			"coords": [
				.27,
				.061000000000000006,
				52
			]
		},
		{
			"id": "AIME-0093",
			"name": "Orange 5",
			"family": "Orange",
			"hex": "#3E1C00",
			"coords": [
				.27,
				.07300000000000001,
				55
			]
		},
		{
			"id": "AIME-0094",
			"name": "Orange 6",
			"family": "Orange",
			"hex": "#3D1D00",
			"coords": [
				.27,
				.08499999999999999,
				58
			]
		},
		{
			"id": "AIME-0095",
			"name": "Orange 7",
			"family": "Orange",
			"hex": "#401A00",
			"coords": [
				.27,
				.097,
				52
			]
		},
		{
			"id": "AIME-0096",
			"name": "Orange 8",
			"family": "Orange",
			"hex": "#3E1D00",
			"coords": [
				.2709000000000001,
				.10900000000000001,
				57.13
			]
		},
		{
			"id": "AIME-0097",
			"name": "Orange 9",
			"family": "Orange",
			"hex": "#3C1E00",
			"coords": [
				.2709000000000001,
				.121,
				60.13
			]
		},
		{
			"id": "AIME-0098",
			"name": "Orange 10",
			"family": "Orange",
			"hex": "#401B00",
			"coords": [
				.27030000000000004,
				.133,
				52.71
			]
		},
		{
			"id": "AIME-0099",
			"name": "Orange 11",
			"family": "Orange",
			"hex": "#3D1E00",
			"coords": [
				.27180000000000015,
				.145,
				59.260000000000005
			]
		},
		{
			"id": "AIME-0100",
			"name": "Orange 12",
			"family": "Orange",
			"hex": "#3C1F00",
			"coords": [
				.27180000000000015,
				.157,
				62.260000000000005
			]
		},
		{
			"id": "AIME-0101",
			"name": "Orange 13",
			"family": "Orange",
			"hex": "#493B32",
			"coords": [
				.365,
				.025,
				52
			]
		},
		{
			"id": "AIME-0102",
			"name": "Orange 14",
			"family": "Orange",
			"hex": "#4E392C",
			"coords": [
				.365,
				.037000000000000005,
				55
			]
		},
		{
			"id": "AIME-0103",
			"name": "Orange 15",
			"family": "Orange",
			"hex": "#523824",
			"coords": [
				.365,
				.049,
				58
			]
		},
		{
			"id": "AIME-0104",
			"name": "Orange 16",
			"family": "Orange",
			"hex": "#58351F",
			"coords": [
				.365,
				.061000000000000006,
				52
			]
		},
		{
			"id": "AIME-0105",
			"name": "Orange 17",
			"family": "Orange",
			"hex": "#5B3314",
			"coords": [
				.365,
				.07300000000000001,
				55
			]
		},
		{
			"id": "AIME-0106",
			"name": "Orange 18",
			"family": "Orange",
			"hex": "#5F3103",
			"coords": [
				.365,
				.08499999999999999,
				58
			]
		},
		{
			"id": "AIME-0107",
			"name": "Orange 19",
			"family": "Orange",
			"hex": "#632D00",
			"coords": [
				.365,
				.097,
				52
			]
		},
		{
			"id": "AIME-0108",
			"name": "Orange 20",
			"family": "Orange",
			"hex": "#612F00",
			"coords": [
				.365,
				.10900000000000001,
				55
			]
		},
		{
			"id": "AIME-0109",
			"name": "Orange 21",
			"family": "Orange",
			"hex": "#5F3000",
			"coords": [
				.365,
				.121,
				58
			]
		},
		{
			"id": "AIME-0110",
			"name": "Orange 22",
			"family": "Orange",
			"hex": "#632E00",
			"coords": [
				.36560000000000004,
				.133,
				53.42
			]
		},
		{
			"id": "AIME-0111",
			"name": "Orange 23",
			"family": "Orange",
			"hex": "#613000",
			"coords": [
				.36560000000000004,
				.145,
				56.42
			]
		},
		{
			"id": "AIME-0112",
			"name": "Orange 24",
			"family": "Orange",
			"hex": "#5F3100",
			"coords": [
				.3653,
				.157,
				58.71
			]
		},
		{
			"id": "AIME-0113",
			"name": "Orange 25",
			"family": "Orange",
			"hex": "#64544B",
			"coords": [
				.46,
				.025,
				52
			]
		},
		{
			"id": "AIME-0114",
			"name": "Orange 26",
			"family": "Orange",
			"hex": "#695344",
			"coords": [
				.46,
				.037000000000000005,
				55
			]
		},
		{
			"id": "AIME-0115",
			"name": "Orange 27",
			"family": "Orange",
			"hex": "#6D513D",
			"coords": [
				.46,
				.049,
				58
			]
		},
		{
			"id": "AIME-0116",
			"name": "Orange 28",
			"family": "Orange",
			"hex": "#734E38",
			"coords": [
				.46,
				.061000000000000006,
				52
			]
		},
		{
			"id": "AIME-0117",
			"name": "Orange 29",
			"family": "Orange",
			"hex": "#774D2E",
			"coords": [
				.46,
				.07300000000000001,
				55
			]
		},
		{
			"id": "AIME-0118",
			"name": "Orange 30",
			"family": "Orange",
			"hex": "#7B4B23",
			"coords": [
				.46,
				.08499999999999999,
				58
			]
		},
		{
			"id": "AIME-0119",
			"name": "Orange 31",
			"family": "Orange",
			"hex": "#82461E",
			"coords": [
				.46,
				.097,
				52
			]
		},
		{
			"id": "AIME-0120",
			"name": "Orange 32",
			"family": "Orange",
			"hex": "#85440A",
			"coords": [
				.46,
				.10900000000000001,
				55
			]
		},
		{
			"id": "AIME-0121",
			"name": "Orange 33",
			"family": "Orange",
			"hex": "#844500",
			"coords": [
				.46,
				.121,
				58
			]
		},
		{
			"id": "AIME-0122",
			"name": "Orange 34",
			"family": "Orange",
			"hex": "#894100",
			"coords": [
				.46,
				.133,
				52
			]
		},
		{
			"id": "AIME-0123",
			"name": "Orange 35",
			"family": "Orange",
			"hex": "#874300",
			"coords": [
				.46,
				.145,
				55
			]
		},
		{
			"id": "AIME-0124",
			"name": "Orange 36",
			"family": "Orange",
			"hex": "#844600",
			"coords": [
				.46030000000000004,
				.157,
				58.71
			]
		},
		{
			"id": "AIME-0125",
			"name": "Orange 37",
			"family": "Orange",
			"hex": "#7F6F66",
			"coords": [
				.555,
				.025,
				52
			]
		},
		{
			"id": "AIME-0126",
			"name": "Orange 38",
			"family": "Orange",
			"hex": "#856E5F",
			"coords": [
				.555,
				.037000000000000005,
				55
			]
		},
		{
			"id": "AIME-0127",
			"name": "Orange 39",
			"family": "Orange",
			"hex": "#896C57",
			"coords": [
				.555,
				.049,
				58
			]
		},
		{
			"id": "AIME-0128",
			"name": "Orange 40",
			"family": "Orange",
			"hex": "#906952",
			"coords": [
				.555,
				.061000000000000006,
				52
			]
		},
		{
			"id": "AIME-0129",
			"name": "Orange 41",
			"family": "Orange",
			"hex": "#946749",
			"coords": [
				.555,
				.07300000000000001,
				55
			]
		},
		{
			"id": "AIME-0130",
			"name": "Orange 42",
			"family": "Orange",
			"hex": "#98663E",
			"coords": [
				.555,
				.08499999999999999,
				58
			]
		},
		{
			"id": "AIME-0131",
			"name": "Orange 43",
			"family": "Orange",
			"hex": "#9F623A",
			"coords": [
				.555,
				.097,
				52
			]
		},
		{
			"id": "AIME-0132",
			"name": "Orange 44",
			"family": "Orange",
			"hex": "#A3602D",
			"coords": [
				.555,
				.10900000000000001,
				55
			]
		},
		{
			"id": "AIME-0133",
			"name": "Orange 45",
			"family": "Orange",
			"hex": "#A65E1B",
			"coords": [
				.555,
				.121,
				58
			]
		},
		{
			"id": "AIME-0134",
			"name": "Orange 46",
			"family": "Orange",
			"hex": "#AE5816",
			"coords": [
				.555,
				.133,
				52
			]
		},
		{
			"id": "AIME-0135",
			"name": "Orange 47",
			"family": "Orange",
			"hex": "#AE5900",
			"coords": [
				.555,
				.145,
				55
			]
		},
		{
			"id": "AIME-0136",
			"name": "Orange 48",
			"family": "Orange",
			"hex": "#AB5B00",
			"coords": [
				.555,
				.157,
				58
			]
		},
		{
			"id": "AIME-0137",
			"name": "Orange 49",
			"family": "Orange",
			"hex": "#9C8B82",
			"coords": [
				.65,
				.025,
				52
			]
		},
		{
			"id": "AIME-0138",
			"name": "Orange 50",
			"family": "Orange",
			"hex": "#A28A7A",
			"coords": [
				.65,
				.037000000000000005,
				55
			]
		},
		{
			"id": "AIME-0139",
			"name": "Orange 51",
			"family": "Orange",
			"hex": "#A78872",
			"coords": [
				.65,
				.049,
				58
			]
		},
		{
			"id": "AIME-0140",
			"name": "Orange 52",
			"family": "Orange",
			"hex": "#AE856D",
			"coords": [
				.65,
				.061000000000000006,
				52
			]
		},
		{
			"id": "AIME-0141",
			"name": "Orange 53",
			"family": "Orange",
			"hex": "#B28464",
			"coords": [
				.65,
				.07300000000000001,
				55
			]
		},
		{
			"id": "AIME-0142",
			"name": "Orange 54",
			"family": "Orange",
			"hex": "#B6825A",
			"coords": [
				.65,
				.08499999999999999,
				58
			]
		},
		{
			"id": "AIME-0143",
			"name": "Orange 55",
			"family": "Orange",
			"hex": "#BE7E56",
			"coords": [
				.65,
				.097,
				52
			]
		},
		{
			"id": "AIME-0144",
			"name": "Orange 56",
			"family": "Orange",
			"hex": "#C27C4A",
			"coords": [
				.65,
				.10900000000000001,
				55
			]
		},
		{
			"id": "AIME-0145",
			"name": "Orange 57",
			"family": "Orange",
			"hex": "#C57B3C",
			"coords": [
				.65,
				.121,
				58
			]
		},
		{
			"id": "AIME-0146",
			"name": "Orange 58",
			"family": "Orange",
			"hex": "#CD753A",
			"coords": [
				.65,
				.133,
				52
			]
		},
		{
			"id": "AIME-0147",
			"name": "Orange 59",
			"family": "Orange",
			"hex": "#D17326",
			"coords": [
				.65,
				.145,
				55
			]
		},
		{
			"id": "AIME-0148",
			"name": "Orange 60",
			"family": "Orange",
			"hex": "#D37200",
			"coords": [
				.65,
				.157,
				58
			]
		},
		{
			"id": "AIME-0149",
			"name": "Orange 61",
			"family": "Orange",
			"hex": "#BAA89E",
			"coords": [
				.745,
				.025,
				52
			]
		},
		{
			"id": "AIME-0150",
			"name": "Orange 62",
			"family": "Orange",
			"hex": "#C0A797",
			"coords": [
				.745,
				.037000000000000005,
				55
			]
		},
		{
			"id": "AIME-0151",
			"name": "Orange 63",
			"family": "Orange",
			"hex": "#C5A58E",
			"coords": [
				.745,
				.049,
				58
			]
		},
		{
			"id": "AIME-0152",
			"name": "Orange 64",
			"family": "Orange",
			"hex": "#CCA289",
			"coords": [
				.745,
				.061000000000000006,
				52
			]
		},
		{
			"id": "AIME-0153",
			"name": "Orange 65",
			"family": "Orange",
			"hex": "#D1A180",
			"coords": [
				.745,
				.07300000000000001,
				55
			]
		},
		{
			"id": "AIME-0154",
			"name": "Orange 66",
			"family": "Orange",
			"hex": "#D59F76",
			"coords": [
				.745,
				.08499999999999999,
				58
			]
		},
		{
			"id": "AIME-0155",
			"name": "Orange 67",
			"family": "Orange",
			"hex": "#DE9B72",
			"coords": [
				.745,
				.097,
				52
			]
		},
		{
			"id": "AIME-0156",
			"name": "Orange 68",
			"family": "Orange",
			"hex": "#E29967",
			"coords": [
				.745,
				.10900000000000001,
				55
			]
		},
		{
			"id": "AIME-0157",
			"name": "Orange 69",
			"family": "Orange",
			"hex": "#E5985B",
			"coords": [
				.745,
				.121,
				58
			]
		},
		{
			"id": "AIME-0158",
			"name": "Orange 70",
			"family": "Orange",
			"hex": "#EE9358",
			"coords": [
				.745,
				.133,
				52
			]
		},
		{
			"id": "AIME-0159",
			"name": "Orange 71",
			"family": "Orange",
			"hex": "#F19149",
			"coords": [
				.745,
				.145,
				55
			]
		},
		{
			"id": "AIME-0160",
			"name": "Orange 72",
			"family": "Orange",
			"hex": "#F49035",
			"coords": [
				.745,
				.157,
				58
			]
		},
		{
			"id": "AIME-0161",
			"name": "Orange 73",
			"family": "Orange",
			"hex": "#D9C6BC",
			"coords": [
				.8400000000000001,
				.025,
				52
			]
		},
		{
			"id": "AIME-0162",
			"name": "Orange 74",
			"family": "Orange",
			"hex": "#DEC5B4",
			"coords": [
				.8400000000000001,
				.037000000000000005,
				55
			]
		},
		{
			"id": "AIME-0163",
			"name": "Orange 75",
			"family": "Orange",
			"hex": "#E4C3AC",
			"coords": [
				.8400000000000001,
				.049,
				58
			]
		},
		{
			"id": "AIME-0164",
			"name": "Orange 76",
			"family": "Orange",
			"hex": "#ECC0A7",
			"coords": [
				.8400000000000001,
				.061000000000000006,
				52
			]
		},
		{
			"id": "AIME-0165",
			"name": "Orange 77",
			"family": "Orange",
			"hex": "#F1BF9D",
			"coords": [
				.8400000000000001,
				.07300000000000001,
				55
			]
		},
		{
			"id": "AIME-0166",
			"name": "Orange 78",
			"family": "Orange",
			"hex": "#F5BD94",
			"coords": [
				.8400000000000001,
				.08499999999999999,
				58
			]
		},
		{
			"id": "AIME-0167",
			"name": "Orange 79",
			"family": "Orange",
			"hex": "#FEB990",
			"coords": [
				.8400000000000001,
				.097,
				52
			]
		},
		{
			"id": "AIME-0168",
			"name": "Orange 80",
			"family": "Orange",
			"hex": "#FFB989",
			"coords": [
				.8400000000000001,
				.10900000000000001,
				55
			]
		},
		{
			"id": "AIME-0169",
			"name": "Orange 81",
			"family": "Orange",
			"hex": "#FFB984",
			"coords": [
				.8400000000000001,
				.121,
				58
			]
		},
		{
			"id": "AIME-0170",
			"name": "Orange 82",
			"family": "Orange",
			"hex": "#FFB88E",
			"coords": [
				.8400000000000001,
				.133,
				52
			]
		},
		{
			"id": "AIME-0171",
			"name": "Orange 83",
			"family": "Orange",
			"hex": "#FFB988",
			"coords": [
				.8403,
				.145,
				55.71
			]
		},
		{
			"id": "AIME-0172",
			"name": "Orange 84",
			"family": "Orange",
			"hex": "#FFBA83",
			"coords": [
				.8403,
				.157,
				58.71
			]
		},
		{
			"id": "AIME-0173",
			"name": "Jaune 1",
			"family": "Jaune",
			"hex": "#2C2618",
			"coords": [
				.27,
				.025,
				87
			]
		},
		{
			"id": "AIME-0174",
			"name": "Jaune 2",
			"family": "Jaune",
			"hex": "#2D2610",
			"coords": [
				.27,
				.037000000000000005,
				90
			]
		},
		{
			"id": "AIME-0175",
			"name": "Jaune 3",
			"family": "Jaune",
			"hex": "#2F2605",
			"coords": [
				.27,
				.049,
				93
			]
		},
		{
			"id": "AIME-0176",
			"name": "Jaune 4",
			"family": "Jaune",
			"hex": "#322400",
			"coords": [
				.27,
				.061000000000000006,
				87
			]
		},
		{
			"id": "AIME-0177",
			"name": "Jaune 5",
			"family": "Jaune",
			"hex": "#312500",
			"coords": [
				.27,
				.07300000000000001,
				90
			]
		},
		{
			"id": "AIME-0178",
			"name": "Jaune 6",
			"family": "Jaune",
			"hex": "#302500",
			"coords": [
				.27,
				.08499999999999999,
				93
			]
		},
		{
			"id": "AIME-0179",
			"name": "Jaune 7",
			"family": "Jaune",
			"hex": "#322500",
			"coords": [
				.27060000000000006,
				.097,
				88.41999999999999
			]
		},
		{
			"id": "AIME-0180",
			"name": "Jaune 8",
			"family": "Jaune",
			"hex": "#302600",
			"coords": [
				.2712000000000001,
				.10900000000000001,
				92.83999999999997
			]
		},
		{
			"id": "AIME-0181",
			"name": "Jaune 9",
			"family": "Jaune",
			"hex": "#2F2600",
			"coords": [
				.27060000000000006,
				.121,
				94.41999999999999
			]
		},
		{
			"id": "AIME-0182",
			"name": "Jaune 10",
			"family": "Jaune",
			"hex": "#312600",
			"coords": [
				.2721000000000002,
				.133,
				91.96999999999996
			]
		},
		{
			"id": "AIME-0183",
			"name": "Jaune 11",
			"family": "Jaune",
			"hex": "#2F2700",
			"coords": [
				.2727000000000002,
				.145,
				96.38999999999994
			]
		},
		{
			"id": "AIME-0184",
			"name": "Jaune 12",
			"family": "Jaune",
			"hex": "#2E2700",
			"coords": [
				.2721000000000002,
				.157,
				97.96999999999996
			]
		},
		{
			"id": "AIME-0185",
			"name": "Jaune 13",
			"family": "Jaune",
			"hex": "#443E2F",
			"coords": [
				.365,
				.025,
				87
			]
		},
		{
			"id": "AIME-0186",
			"name": "Jaune 14",
			"family": "Jaune",
			"hex": "#463E27",
			"coords": [
				.365,
				.037000000000000005,
				90
			]
		},
		{
			"id": "AIME-0187",
			"name": "Jaune 15",
			"family": "Jaune",
			"hex": "#473E1F",
			"coords": [
				.365,
				.049,
				93
			]
		},
		{
			"id": "AIME-0188",
			"name": "Jaune 16",
			"family": "Jaune",
			"hex": "#4C3C13",
			"coords": [
				.365,
				.061000000000000006,
				87
			]
		},
		{
			"id": "AIME-0189",
			"name": "Jaune 17",
			"family": "Jaune",
			"hex": "#4D3C02",
			"coords": [
				.365,
				.07300000000000001,
				90
			]
		},
		{
			"id": "AIME-0190",
			"name": "Jaune 18",
			"family": "Jaune",
			"hex": "#4C3D00",
			"coords": [
				.365,
				.08499999999999999,
				93
			]
		},
		{
			"id": "AIME-0191",
			"name": "Jaune 19",
			"family": "Jaune",
			"hex": "#4F3B00",
			"coords": [
				.365,
				.097,
				87
			]
		},
		{
			"id": "AIME-0192",
			"name": "Jaune 20",
			"family": "Jaune",
			"hex": "#4E3C00",
			"coords": [
				.365,
				.10900000000000001,
				90
			]
		},
		{
			"id": "AIME-0193",
			"name": "Jaune 21",
			"family": "Jaune",
			"hex": "#4B3D00",
			"coords": [
				.36560000000000004,
				.121,
				94.41999999999999
			]
		},
		{
			"id": "AIME-0194",
			"name": "Jaune 22",
			"family": "Jaune",
			"hex": "#4F3C00",
			"coords": [
				.36560000000000004,
				.133,
				88.41999999999999
			]
		},
		{
			"id": "AIME-0195",
			"name": "Jaune 23",
			"family": "Jaune",
			"hex": "#4D3C00",
			"coords": [
				.3653,
				.145,
				90.71
			]
		},
		{
			"id": "AIME-0196",
			"name": "Jaune 24",
			"family": "Jaune",
			"hex": "#4B3E00",
			"coords": [
				.36590000000000006,
				.157,
				95.12999999999998
			]
		},
		{
			"id": "AIME-0197",
			"name": "Jaune 25",
			"family": "Jaune",
			"hex": "#5E5748",
			"coords": [
				.46,
				.025,
				87
			]
		},
		{
			"id": "AIME-0198",
			"name": "Jaune 26",
			"family": "Jaune",
			"hex": "#605740",
			"coords": [
				.46,
				.037000000000000005,
				90
			]
		},
		{
			"id": "AIME-0199",
			"name": "Jaune 27",
			"family": "Jaune",
			"hex": "#615838",
			"coords": [
				.46,
				.049,
				93
			]
		},
		{
			"id": "AIME-0200",
			"name": "Jaune 28",
			"family": "Jaune",
			"hex": "#67562E",
			"coords": [
				.46,
				.061000000000000006,
				87
			]
		},
		{
			"id": "AIME-0201",
			"name": "Jaune 29",
			"family": "Jaune",
			"hex": "#685623",
			"coords": [
				.46,
				.07300000000000001,
				90
			]
		},
		{
			"id": "AIME-0202",
			"name": "Jaune 30",
			"family": "Jaune",
			"hex": "#685614",
			"coords": [
				.46,
				.08499999999999999,
				93
			]
		},
		{
			"id": "AIME-0203",
			"name": "Jaune 31",
			"family": "Jaune",
			"hex": "#6F5400",
			"coords": [
				.46,
				.097,
				87
			]
		},
		{
			"id": "AIME-0204",
			"name": "Jaune 32",
			"family": "Jaune",
			"hex": "#6C5500",
			"coords": [
				.46,
				.10900000000000001,
				90
			]
		},
		{
			"id": "AIME-0205",
			"name": "Jaune 33",
			"family": "Jaune",
			"hex": "#6A5600",
			"coords": [
				.46,
				.121,
				93
			]
		},
		{
			"id": "AIME-0206",
			"name": "Jaune 34",
			"family": "Jaune",
			"hex": "#6E5400",
			"coords": [
				.46030000000000004,
				.133,
				87.71
			]
		},
		{
			"id": "AIME-0207",
			"name": "Jaune 35",
			"family": "Jaune",
			"hex": "#6C5600",
			"coords": [
				.46060000000000006,
				.145,
				91.41999999999999
			]
		},
		{
			"id": "AIME-0208",
			"name": "Jaune 36",
			"family": "Jaune",
			"hex": "#695700",
			"coords": [
				.46060000000000006,
				.157,
				94.41999999999999
			]
		},
		{
			"id": "AIME-0209",
			"name": "Jaune 37",
			"family": "Jaune",
			"hex": "#797263",
			"coords": [
				.555,
				.025,
				87
			]
		},
		{
			"id": "AIME-0210",
			"name": "Jaune 38",
			"family": "Jaune",
			"hex": "#7B725A",
			"coords": [
				.555,
				.037000000000000005,
				90
			]
		},
		{
			"id": "AIME-0211",
			"name": "Jaune 39",
			"family": "Jaune",
			"hex": "#7D7352",
			"coords": [
				.555,
				.049,
				93
			]
		},
		{
			"id": "AIME-0212",
			"name": "Jaune 40",
			"family": "Jaune",
			"hex": "#827149",
			"coords": [
				.555,
				.061000000000000006,
				87
			]
		},
		{
			"id": "AIME-0213",
			"name": "Jaune 41",
			"family": "Jaune",
			"hex": "#84713F",
			"coords": [
				.555,
				.07300000000000001,
				90
			]
		},
		{
			"id": "AIME-0214",
			"name": "Jaune 42",
			"family": "Jaune",
			"hex": "#847233",
			"coords": [
				.555,
				.08499999999999999,
				93
			]
		},
		{
			"id": "AIME-0215",
			"name": "Jaune 43",
			"family": "Jaune",
			"hex": "#8B6F25",
			"coords": [
				.555,
				.097,
				87
			]
		},
		{
			"id": "AIME-0216",
			"name": "Jaune 44",
			"family": "Jaune",
			"hex": "#8C6F0F",
			"coords": [
				.555,
				.10900000000000001,
				90
			]
		},
		{
			"id": "AIME-0217",
			"name": "Jaune 45",
			"family": "Jaune",
			"hex": "#8A7000",
			"coords": [
				.555,
				.121,
				93
			]
		},
		{
			"id": "AIME-0218",
			"name": "Jaune 46",
			"family": "Jaune",
			"hex": "#906E00",
			"coords": [
				.555,
				.133,
				87
			]
		},
		{
			"id": "AIME-0219",
			"name": "Jaune 47",
			"family": "Jaune",
			"hex": "#8D6F00",
			"coords": [
				.555,
				.145,
				90
			]
		},
		{
			"id": "AIME-0220",
			"name": "Jaune 48",
			"family": "Jaune",
			"hex": "#897100",
			"coords": [
				.5553,
				.157,
				93.71
			]
		},
		{
			"id": "AIME-0221",
			"name": "Jaune 49",
			"family": "Jaune",
			"hex": "#968F7E",
			"coords": [
				.65,
				.025,
				87
			]
		},
		{
			"id": "AIME-0222",
			"name": "Jaune 50",
			"family": "Jaune",
			"hex": "#988F76",
			"coords": [
				.65,
				.037000000000000005,
				90
			]
		},
		{
			"id": "AIME-0223",
			"name": "Jaune 51",
			"family": "Jaune",
			"hex": "#998F6D",
			"coords": [
				.65,
				.049,
				93
			]
		},
		{
			"id": "AIME-0224",
			"name": "Jaune 52",
			"family": "Jaune",
			"hex": "#9F8D64",
			"coords": [
				.65,
				.061000000000000006,
				87
			]
		},
		{
			"id": "AIME-0225",
			"name": "Jaune 53",
			"family": "Jaune",
			"hex": "#A08E5A",
			"coords": [
				.65,
				.07300000000000001,
				90
			]
		},
		{
			"id": "AIME-0226",
			"name": "Jaune 54",
			"family": "Jaune",
			"hex": "#A18E50",
			"coords": [
				.65,
				.08499999999999999,
				93
			]
		},
		{
			"id": "AIME-0227",
			"name": "Jaune 55",
			"family": "Jaune",
			"hex": "#A98B44",
			"coords": [
				.65,
				.097,
				87
			]
		},
		{
			"id": "AIME-0228",
			"name": "Jaune 56",
			"family": "Jaune",
			"hex": "#A98C36",
			"coords": [
				.65,
				.10900000000000001,
				90
			]
		},
		{
			"id": "AIME-0229",
			"name": "Jaune 57",
			"family": "Jaune",
			"hex": "#A98D25",
			"coords": [
				.65,
				.121,
				93
			]
		},
		{
			"id": "AIME-0230",
			"name": "Jaune 58",
			"family": "Jaune",
			"hex": "#B28800",
			"coords": [
				.65,
				.133,
				87
			]
		},
		{
			"id": "AIME-0231",
			"name": "Jaune 59",
			"family": "Jaune",
			"hex": "#AF8A00",
			"coords": [
				.65,
				.145,
				90
			]
		},
		{
			"id": "AIME-0232",
			"name": "Jaune 60",
			"family": "Jaune",
			"hex": "#AB8C00",
			"coords": [
				.65,
				.157,
				93
			]
		},
		{
			"id": "AIME-0233",
			"name": "Jaune 61",
			"family": "Jaune",
			"hex": "#B3AC9B",
			"coords": [
				.745,
				.025,
				87
			]
		},
		{
			"id": "AIME-0234",
			"name": "Jaune 62",
			"family": "Jaune",
			"hex": "#B5AC92",
			"coords": [
				.745,
				.037000000000000005,
				90
			]
		},
		{
			"id": "AIME-0235",
			"name": "Jaune 63",
			"family": "Jaune",
			"hex": "#B7AC8A",
			"coords": [
				.745,
				.049,
				93
			]
		},
		{
			"id": "AIME-0236",
			"name": "Jaune 64",
			"family": "Jaune",
			"hex": "#BDAA80",
			"coords": [
				.745,
				.061000000000000006,
				87
			]
		},
		{
			"id": "AIME-0237",
			"name": "Jaune 65",
			"family": "Jaune",
			"hex": "#BEAB77",
			"coords": [
				.745,
				.07300000000000001,
				90
			]
		},
		{
			"id": "AIME-0238",
			"name": "Jaune 66",
			"family": "Jaune",
			"hex": "#BFAB6D",
			"coords": [
				.745,
				.08499999999999999,
				93
			]
		},
		{
			"id": "AIME-0239",
			"name": "Jaune 67",
			"family": "Jaune",
			"hex": "#C7A962",
			"coords": [
				.745,
				.097,
				87
			]
		},
		{
			"id": "AIME-0240",
			"name": "Jaune 68",
			"family": "Jaune",
			"hex": "#C7A956",
			"coords": [
				.745,
				.10900000000000001,
				90
			]
		},
		{
			"id": "AIME-0241",
			"name": "Jaune 69",
			"family": "Jaune",
			"hex": "#C7AA48",
			"coords": [
				.745,
				.121,
				93
			]
		},
		{
			"id": "AIME-0242",
			"name": "Jaune 70",
			"family": "Jaune",
			"hex": "#D0A637",
			"coords": [
				.745,
				.133,
				87
			]
		},
		{
			"id": "AIME-0243",
			"name": "Jaune 71",
			"family": "Jaune",
			"hex": "#D0A720",
			"coords": [
				.745,
				.145,
				90
			]
		},
		{
			"id": "AIME-0244",
			"name": "Jaune 72",
			"family": "Jaune",
			"hex": "#CEA900",
			"coords": [
				.745,
				.157,
				93
			]
		},
		{
			"id": "AIME-0245",
			"name": "Jaune 73",
			"family": "Jaune",
			"hex": "#D1CAB9",
			"coords": [
				.8400000000000001,
				.025,
				87
			]
		},
		{
			"id": "AIME-0246",
			"name": "Jaune 74",
			"family": "Jaune",
			"hex": "#D4CAB0",
			"coords": [
				.8400000000000001,
				.037000000000000005,
				90
			]
		},
		{
			"id": "AIME-0247",
			"name": "Jaune 75",
			"family": "Jaune",
			"hex": "#D5CAA7",
			"coords": [
				.8400000000000001,
				.049,
				93
			]
		},
		{
			"id": "AIME-0248",
			"name": "Jaune 76",
			"family": "Jaune",
			"hex": "#DCC99D",
			"coords": [
				.8400000000000001,
				.061000000000000006,
				87
			]
		},
		{
			"id": "AIME-0249",
			"name": "Jaune 77",
			"family": "Jaune",
			"hex": "#DDC994",
			"coords": [
				.8400000000000001,
				.07300000000000001,
				90
			]
		},
		{
			"id": "AIME-0250",
			"name": "Jaune 78",
			"family": "Jaune",
			"hex": "#DDCA8A",
			"coords": [
				.8400000000000001,
				.08499999999999999,
				93
			]
		},
		{
			"id": "AIME-0251",
			"name": "Jaune 79",
			"family": "Jaune",
			"hex": "#E6C77F",
			"coords": [
				.8400000000000001,
				.097,
				87
			]
		},
		{
			"id": "AIME-0252",
			"name": "Jaune 80",
			"family": "Jaune",
			"hex": "#E6C874",
			"coords": [
				.8400000000000001,
				.10900000000000001,
				90
			]
		},
		{
			"id": "AIME-0253",
			"name": "Jaune 81",
			"family": "Jaune",
			"hex": "#E6C968",
			"coords": [
				.8400000000000001,
				.121,
				93
			]
		},
		{
			"id": "AIME-0254",
			"name": "Jaune 82",
			"family": "Jaune",
			"hex": "#F0C55A",
			"coords": [
				.8400000000000001,
				.133,
				87
			]
		},
		{
			"id": "AIME-0255",
			"name": "Jaune 83",
			"family": "Jaune",
			"hex": "#EFC64A",
			"coords": [
				.8400000000000001,
				.145,
				90
			]
		},
		{
			"id": "AIME-0256",
			"name": "Jaune 84",
			"family": "Jaune",
			"hex": "#EEC737",
			"coords": [
				.8400000000000001,
				.157,
				93
			]
		},
		{
			"id": "AIME-0257",
			"name": "Citron 1",
			"family": "Citron",
			"hex": "#272819",
			"coords": [
				.27,
				.025,
				112
			]
		},
		{
			"id": "AIME-0258",
			"name": "Citron 2",
			"family": "Citron",
			"hex": "#262913",
			"coords": [
				.27,
				.037000000000000005,
				115
			]
		},
		{
			"id": "AIME-0259",
			"name": "Citron 3",
			"family": "Citron",
			"hex": "#242A0B",
			"coords": [
				.27,
				.049,
				118
			]
		},
		{
			"id": "AIME-0260",
			"name": "Citron 4",
			"family": "Citron",
			"hex": "#272900",
			"coords": [
				.27,
				.061000000000000006,
				112
			]
		},
		{
			"id": "AIME-0261",
			"name": "Citron 5",
			"family": "Citron",
			"hex": "#262A00",
			"coords": [
				.27,
				.07300000000000001,
				115
			]
		},
		{
			"id": "AIME-0262",
			"name": "Citron 6",
			"family": "Citron",
			"hex": "#242A00",
			"coords": [
				.27,
				.08499999999999999,
				118
			]
		},
		{
			"id": "AIME-0263",
			"name": "Citron 7",
			"family": "Citron",
			"hex": "#252A00",
			"coords": [
				.27180000000000015,
				.097,
				116.25999999999996
			]
		},
		{
			"id": "AIME-0264",
			"name": "Citron 8",
			"family": "Citron",
			"hex": "#242B00",
			"coords": [
				.27150000000000013,
				.10900000000000001,
				118.54999999999997
			]
		},
		{
			"id": "AIME-0265",
			"name": "Citron 9",
			"family": "Citron",
			"hex": "#232B00",
			"coords": [
				.27060000000000006,
				.121,
				119.41999999999999
			]
		},
		{
			"id": "AIME-0266",
			"name": "Citron 10",
			"family": "Citron",
			"hex": "#252B00",
			"coords": [
				.2724000000000002,
				.133,
				117.67999999999995
			]
		},
		{
			"id": "AIME-0267",
			"name": "Citron 11",
			"family": "Citron",
			"hex": "#222C00",
			"coords": [
				.2727000000000002,
				.145,
				121.38999999999994
			]
		},
		{
			"id": "AIME-0268",
			"name": "Citron 12",
			"family": "Citron",
			"hex": "#222B00",
			"coords": [
				.2712000000000001,
				.157,
				120.83999999999997
			]
		},
		{
			"id": "AIME-0269",
			"name": "Citron 13",
			"family": "Citron",
			"hex": "#3E4031",
			"coords": [
				.365,
				.025,
				112
			]
		},
		{
			"id": "AIME-0270",
			"name": "Citron 14",
			"family": "Citron",
			"hex": "#3E412A",
			"coords": [
				.365,
				.037000000000000005,
				115
			]
		},
		{
			"id": "AIME-0271",
			"name": "Citron 15",
			"family": "Citron",
			"hex": "#3C4223",
			"coords": [
				.365,
				.049,
				118
			]
		},
		{
			"id": "AIME-0272",
			"name": "Citron 16",
			"family": "Citron",
			"hex": "#3F4218",
			"coords": [
				.365,
				.061000000000000006,
				112
			]
		},
		{
			"id": "AIME-0273",
			"name": "Citron 17",
			"family": "Citron",
			"hex": "#3D430E",
			"coords": [
				.365,
				.07300000000000001,
				115
			]
		},
		{
			"id": "AIME-0274",
			"name": "Citron 18",
			"family": "Citron",
			"hex": "#3B4400",
			"coords": [
				.365,
				.08499999999999999,
				118
			]
		},
		{
			"id": "AIME-0275",
			"name": "Citron 19",
			"family": "Citron",
			"hex": "#404200",
			"coords": [
				.365,
				.097,
				112
			]
		},
		{
			"id": "AIME-0276",
			"name": "Citron 20",
			"family": "Citron",
			"hex": "#3D4300",
			"coords": [
				.365,
				.10900000000000001,
				115
			]
		},
		{
			"id": "AIME-0277",
			"name": "Citron 21",
			"family": "Citron",
			"hex": "#3A4400",
			"coords": [
				.3653,
				.121,
				118.71
			]
		},
		{
			"id": "AIME-0278",
			"name": "Citron 22",
			"family": "Citron",
			"hex": "#3F4200",
			"coords": [
				.3653,
				.133,
				112.71
			]
		},
		{
			"id": "AIME-0279",
			"name": "Citron 23",
			"family": "Citron",
			"hex": "#3C4400",
			"coords": [
				.36560000000000004,
				.145,
				116.41999999999999
			]
		},
		{
			"id": "AIME-0280",
			"name": "Citron 24",
			"family": "Citron",
			"hex": "#394500",
			"coords": [
				.36590000000000006,
				.157,
				120.12999999999998
			]
		},
		{
			"id": "AIME-0281",
			"name": "Citron 25",
			"family": "Citron",
			"hex": "#585A4A",
			"coords": [
				.46,
				.025,
				112
			]
		},
		{
			"id": "AIME-0282",
			"name": "Citron 26",
			"family": "Citron",
			"hex": "#575B43",
			"coords": [
				.46,
				.037000000000000005,
				115
			]
		},
		{
			"id": "AIME-0283",
			"name": "Citron 27",
			"family": "Citron",
			"hex": "#555C3C",
			"coords": [
				.46,
				.049,
				118
			]
		},
		{
			"id": "AIME-0284",
			"name": "Citron 28",
			"family": "Citron",
			"hex": "#595C32",
			"coords": [
				.46,
				.061000000000000006,
				112
			]
		},
		{
			"id": "AIME-0285",
			"name": "Citron 29",
			"family": "Citron",
			"hex": "#575D2A",
			"coords": [
				.46,
				.07300000000000001,
				115
			]
		},
		{
			"id": "AIME-0286",
			"name": "Citron 30",
			"family": "Citron",
			"hex": "#545E21",
			"coords": [
				.46,
				.08499999999999999,
				118
			]
		},
		{
			"id": "AIME-0287",
			"name": "Citron 31",
			"family": "Citron",
			"hex": "#5A5D0B",
			"coords": [
				.46,
				.097,
				112
			]
		},
		{
			"id": "AIME-0288",
			"name": "Citron 32",
			"family": "Citron",
			"hex": "#575E00",
			"coords": [
				.46,
				.10900000000000001,
				115
			]
		},
		{
			"id": "AIME-0289",
			"name": "Citron 33",
			"family": "Citron",
			"hex": "#535F00",
			"coords": [
				.46,
				.121,
				118
			]
		},
		{
			"id": "AIME-0290",
			"name": "Citron 34",
			"family": "Citron",
			"hex": "#5A5D00",
			"coords": [
				.46,
				.133,
				112
			]
		},
		{
			"id": "AIME-0291",
			"name": "Citron 35",
			"family": "Citron",
			"hex": "#565E00",
			"coords": [
				.46030000000000004,
				.145,
				115.71
			]
		},
		{
			"id": "AIME-0292",
			"name": "Citron 36",
			"family": "Citron",
			"hex": "#526000",
			"coords": [
				.46030000000000004,
				.157,
				118.71
			]
		},
		{
			"id": "AIME-0293",
			"name": "Citron 37",
			"family": "Citron",
			"hex": "#737564",
			"coords": [
				.555,
				.025,
				112
			]
		},
		{
			"id": "AIME-0294",
			"name": "Citron 38",
			"family": "Citron",
			"hex": "#72765D",
			"coords": [
				.555,
				.037000000000000005,
				115
			]
		},
		{
			"id": "AIME-0295",
			"name": "Citron 39",
			"family": "Citron",
			"hex": "#707757",
			"coords": [
				.555,
				.049,
				118
			]
		},
		{
			"id": "AIME-0296",
			"name": "Citron 40",
			"family": "Citron",
			"hex": "#74774D",
			"coords": [
				.555,
				.061000000000000006,
				112
			]
		},
		{
			"id": "AIME-0297",
			"name": "Citron 41",
			"family": "Citron",
			"hex": "#717845",
			"coords": [
				.555,
				.07300000000000001,
				115
			]
		},
		{
			"id": "AIME-0298",
			"name": "Citron 42",
			"family": "Citron",
			"hex": "#6E7A3D",
			"coords": [
				.555,
				.08499999999999999,
				118
			]
		},
		{
			"id": "AIME-0299",
			"name": "Citron 43",
			"family": "Citron",
			"hex": "#75782E",
			"coords": [
				.555,
				.097,
				112
			]
		},
		{
			"id": "AIME-0300",
			"name": "Citron 44",
			"family": "Citron",
			"hex": "#717A23",
			"coords": [
				.555,
				.10900000000000001,
				115
			]
		},
		{
			"id": "AIME-0301",
			"name": "Citron 45",
			"family": "Citron",
			"hex": "#6D7C16",
			"coords": [
				.555,
				.121,
				118
			]
		},
		{
			"id": "AIME-0302",
			"name": "Citron 46",
			"family": "Citron",
			"hex": "#757900",
			"coords": [
				.555,
				.133,
				112
			]
		},
		{
			"id": "AIME-0303",
			"name": "Citron 47",
			"family": "Citron",
			"hex": "#717B00",
			"coords": [
				.555,
				.145,
				115
			]
		},
		{
			"id": "AIME-0304",
			"name": "Citron 48",
			"family": "Citron",
			"hex": "#6D7C00",
			"coords": [
				.555,
				.157,
				118
			]
		},
		{
			"id": "AIME-0305",
			"name": "Citron 49",
			"family": "Citron",
			"hex": "#8F9180",
			"coords": [
				.65,
				.025,
				112
			]
		},
		{
			"id": "AIME-0306",
			"name": "Citron 50",
			"family": "Citron",
			"hex": "#8E9279",
			"coords": [
				.65,
				.037000000000000005,
				115
			]
		},
		{
			"id": "AIME-0307",
			"name": "Citron 51",
			"family": "Citron",
			"hex": "#8C9472",
			"coords": [
				.65,
				.049,
				118
			]
		},
		{
			"id": "AIME-0308",
			"name": "Citron 52",
			"family": "Citron",
			"hex": "#909368",
			"coords": [
				.65,
				.061000000000000006,
				112
			]
		},
		{
			"id": "AIME-0309",
			"name": "Citron 53",
			"family": "Citron",
			"hex": "#8D9561",
			"coords": [
				.65,
				.07300000000000001,
				115
			]
		},
		{
			"id": "AIME-0310",
			"name": "Citron 54",
			"family": "Citron",
			"hex": "#8A9659",
			"coords": [
				.65,
				.08499999999999999,
				118
			]
		},
		{
			"id": "AIME-0311",
			"name": "Citron 55",
			"family": "Citron",
			"hex": "#91954C",
			"coords": [
				.65,
				.097,
				112
			]
		},
		{
			"id": "AIME-0312",
			"name": "Citron 56",
			"family": "Citron",
			"hex": "#8D9743",
			"coords": [
				.65,
				.10900000000000001,
				115
			]
		},
		{
			"id": "AIME-0313",
			"name": "Citron 57",
			"family": "Citron",
			"hex": "#89993A",
			"coords": [
				.65,
				.121,
				118
			]
		},
		{
			"id": "AIME-0314",
			"name": "Citron 58",
			"family": "Citron",
			"hex": "#929621",
			"coords": [
				.65,
				.133,
				112
			]
		},
		{
			"id": "AIME-0315",
			"name": "Citron 59",
			"family": "Citron",
			"hex": "#8D990A",
			"coords": [
				.65,
				.145,
				115
			]
		},
		{
			"id": "AIME-0316",
			"name": "Citron 60",
			"family": "Citron",
			"hex": "#889A00",
			"coords": [
				.65,
				.157,
				118
			]
		},
		{
			"id": "AIME-0317",
			"name": "Citron 61",
			"family": "Citron",
			"hex": "#ACAE9C",
			"coords": [
				.745,
				.025,
				112
			]
		},
		{
			"id": "AIME-0318",
			"name": "Citron 62",
			"family": "Citron",
			"hex": "#ABB095",
			"coords": [
				.745,
				.037000000000000005,
				115
			]
		},
		{
			"id": "AIME-0319",
			"name": "Citron 63",
			"family": "Citron",
			"hex": "#A9B18E",
			"coords": [
				.745,
				.049,
				118
			]
		},
		{
			"id": "AIME-0320",
			"name": "Citron 64",
			"family": "Citron",
			"hex": "#ADB184",
			"coords": [
				.745,
				.061000000000000006,
				112
			]
		},
		{
			"id": "AIME-0321",
			"name": "Citron 65",
			"family": "Citron",
			"hex": "#AAB27D",
			"coords": [
				.745,
				.07300000000000001,
				115
			]
		},
		{
			"id": "AIME-0322",
			"name": "Citron 66",
			"family": "Citron",
			"hex": "#A7B476",
			"coords": [
				.745,
				.08499999999999999,
				118
			]
		},
		{
			"id": "AIME-0323",
			"name": "Citron 67",
			"family": "Citron",
			"hex": "#AEB369",
			"coords": [
				.745,
				.097,
				112
			]
		},
		{
			"id": "AIME-0324",
			"name": "Citron 68",
			"family": "Citron",
			"hex": "#AAB561",
			"coords": [
				.745,
				.10900000000000001,
				115
			]
		},
		{
			"id": "AIME-0325",
			"name": "Citron 69",
			"family": "Citron",
			"hex": "#A6B759",
			"coords": [
				.745,
				.121,
				118
			]
		},
		{
			"id": "AIME-0326",
			"name": "Citron 70",
			"family": "Citron",
			"hex": "#AFB446",
			"coords": [
				.745,
				.133,
				112
			]
		},
		{
			"id": "AIME-0327",
			"name": "Citron 71",
			"family": "Citron",
			"hex": "#AAB73B",
			"coords": [
				.745,
				.145,
				115
			]
		},
		{
			"id": "AIME-0328",
			"name": "Citron 72",
			"family": "Citron",
			"hex": "#A4B930",
			"coords": [
				.745,
				.157,
				118
			]
		},
		{
			"id": "AIME-0329",
			"name": "Citron 73",
			"family": "Citron",
			"hex": "#CACCBA",
			"coords": [
				.8400000000000001,
				.025,
				112
			]
		},
		{
			"id": "AIME-0330",
			"name": "Citron 74",
			"family": "Citron",
			"hex": "#C9CEB3",
			"coords": [
				.8400000000000001,
				.037000000000000005,
				115
			]
		},
		{
			"id": "AIME-0331",
			"name": "Citron 75",
			"family": "Citron",
			"hex": "#C7CFAC",
			"coords": [
				.8400000000000001,
				.049,
				118
			]
		},
		{
			"id": "AIME-0332",
			"name": "Citron 76",
			"family": "Citron",
			"hex": "#CBCFA2",
			"coords": [
				.8400000000000001,
				.061000000000000006,
				112
			]
		},
		{
			"id": "AIME-0333",
			"name": "Citron 77",
			"family": "Citron",
			"hex": "#C8D19A",
			"coords": [
				.8400000000000001,
				.07300000000000001,
				115
			]
		},
		{
			"id": "AIME-0334",
			"name": "Citron 78",
			"family": "Citron",
			"hex": "#C5D393",
			"coords": [
				.8400000000000001,
				.08499999999999999,
				118
			]
		},
		{
			"id": "AIME-0335",
			"name": "Citron 79",
			"family": "Citron",
			"hex": "#CCD186",
			"coords": [
				.8400000000000001,
				.097,
				112
			]
		},
		{
			"id": "AIME-0336",
			"name": "Citron 80",
			"family": "Citron",
			"hex": "#C8D37F",
			"coords": [
				.8400000000000001,
				.10900000000000001,
				115
			]
		},
		{
			"id": "AIME-0337",
			"name": "Citron 81",
			"family": "Citron",
			"hex": "#C3D577",
			"coords": [
				.8400000000000001,
				.121,
				118
			]
		},
		{
			"id": "AIME-0338",
			"name": "Citron 82",
			"family": "Citron",
			"hex": "#CDD366",
			"coords": [
				.8400000000000001,
				.133,
				112
			]
		},
		{
			"id": "AIME-0339",
			"name": "Citron 83",
			"family": "Citron",
			"hex": "#C8D55D",
			"coords": [
				.8400000000000001,
				.145,
				115
			]
		},
		{
			"id": "AIME-0340",
			"name": "Citron 84",
			"family": "Citron",
			"hex": "#C2D855",
			"coords": [
				.8400000000000001,
				.157,
				118
			]
		},
		{
			"id": "AIME-0341",
			"name": "Vert 1",
			"family": "Vert",
			"hex": "#202A1E",
			"coords": [
				.27,
				.025,
				142
			]
		},
		{
			"id": "AIME-0342",
			"name": "Vert 2",
			"family": "Vert",
			"hex": "#1B2B1B",
			"coords": [
				.27,
				.037000000000000005,
				145
			]
		},
		{
			"id": "AIME-0343",
			"name": "Vert 3",
			"family": "Vert",
			"hex": "#142D18",
			"coords": [
				.27,
				.049,
				148
			]
		},
		{
			"id": "AIME-0344",
			"name": "Vert 4",
			"family": "Vert",
			"hex": "#132E10",
			"coords": [
				.27,
				.061000000000000006,
				142
			]
		},
		{
			"id": "AIME-0345",
			"name": "Vert 5",
			"family": "Vert",
			"hex": "#092F0D",
			"coords": [
				.27,
				.07300000000000001,
				145
			]
		},
		{
			"id": "AIME-0346",
			"name": "Vert 6",
			"family": "Vert",
			"hex": "#00300D",
			"coords": [
				.27,
				.08499999999999999,
				148
			]
		},
		{
			"id": "AIME-0347",
			"name": "Vert 7",
			"family": "Vert",
			"hex": "#023000",
			"coords": [
				.27,
				.097,
				142
			]
		},
		{
			"id": "AIME-0348",
			"name": "Vert 8",
			"family": "Vert",
			"hex": "#003007",
			"coords": [
				.27,
				.10900000000000001,
				145
			]
		},
		{
			"id": "AIME-0349",
			"name": "Vert 9",
			"family": "Vert",
			"hex": "#00300F",
			"coords": [
				.27030000000000004,
				.121,
				148.71
			]
		},
		{
			"id": "AIME-0350",
			"name": "Vert 10",
			"family": "Vert",
			"hex": "#003101",
			"coords": [
				.27030000000000004,
				.133,
				142.71
			]
		},
		{
			"id": "AIME-0351",
			"name": "Vert 11",
			"family": "Vert",
			"hex": "#003008",
			"coords": [
				.27030000000000004,
				.145,
				145.71
			]
		},
		{
			"id": "AIME-0352",
			"name": "Vert 12",
			"family": "Vert",
			"hex": "#003010",
			"coords": [
				.27060000000000006,
				.157,
				149.42000000000002
			]
		},
		{
			"id": "AIME-0353",
			"name": "Vert 13",
			"family": "Vert",
			"hex": "#374236",
			"coords": [
				.365,
				.025,
				142
			]
		},
		{
			"id": "AIME-0354",
			"name": "Vert 14",
			"family": "Vert",
			"hex": "#324432",
			"coords": [
				.365,
				.037000000000000005,
				145
			]
		},
		{
			"id": "AIME-0355",
			"name": "Vert 15",
			"family": "Vert",
			"hex": "#2C4630",
			"coords": [
				.365,
				.049,
				148
			]
		},
		{
			"id": "AIME-0356",
			"name": "Vert 16",
			"family": "Vert",
			"hex": "#2B4728",
			"coords": [
				.365,
				.061000000000000006,
				142
			]
		},
		{
			"id": "AIME-0357",
			"name": "Vert 17",
			"family": "Vert",
			"hex": "#234825",
			"coords": [
				.365,
				.07300000000000001,
				145
			]
		},
		{
			"id": "AIME-0358",
			"name": "Vert 18",
			"family": "Vert",
			"hex": "#184A23",
			"coords": [
				.365,
				.08499999999999999,
				148
			]
		},
		{
			"id": "AIME-0359",
			"name": "Vert 19",
			"family": "Vert",
			"hex": "#1A4A16",
			"coords": [
				.365,
				.097,
				142
			]
		},
		{
			"id": "AIME-0360",
			"name": "Vert 20",
			"family": "Vert",
			"hex": "#084C13",
			"coords": [
				.365,
				.10900000000000001,
				145
			]
		},
		{
			"id": "AIME-0361",
			"name": "Vert 21",
			"family": "Vert",
			"hex": "#004D1A",
			"coords": [
				.365,
				.121,
				148
			]
		},
		{
			"id": "AIME-0362",
			"name": "Vert 22",
			"family": "Vert",
			"hex": "#044D00",
			"coords": [
				.365,
				.133,
				142
			]
		},
		{
			"id": "AIME-0363",
			"name": "Vert 23",
			"family": "Vert",
			"hex": "#004D0F",
			"coords": [
				.365,
				.145,
				145
			]
		},
		{
			"id": "AIME-0364",
			"name": "Vert 24",
			"family": "Vert",
			"hex": "#004D1C",
			"coords": [
				.3653,
				.157,
				148.71
			]
		},
		{
			"id": "AIME-0365",
			"name": "Vert 25",
			"family": "Vert",
			"hex": "#505C4F",
			"coords": [
				.46,
				.025,
				142
			]
		},
		{
			"id": "AIME-0366",
			"name": "Vert 26",
			"family": "Vert",
			"hex": "#4B5E4B",
			"coords": [
				.46,
				.037000000000000005,
				145
			]
		},
		{
			"id": "AIME-0367",
			"name": "Vert 27",
			"family": "Vert",
			"hex": "#456049",
			"coords": [
				.46,
				.049,
				148
			]
		},
		{
			"id": "AIME-0368",
			"name": "Vert 28",
			"family": "Vert",
			"hex": "#446141",
			"coords": [
				.46,
				.061000000000000006,
				142
			]
		},
		{
			"id": "AIME-0369",
			"name": "Vert 29",
			"family": "Vert",
			"hex": "#3D633E",
			"coords": [
				.46,
				.07300000000000001,
				145
			]
		},
		{
			"id": "AIME-0370",
			"name": "Vert 30",
			"family": "Vert",
			"hex": "#34653C",
			"coords": [
				.46,
				.08499999999999999,
				148
			]
		},
		{
			"id": "AIME-0371",
			"name": "Vert 31",
			"family": "Vert",
			"hex": "#356531",
			"coords": [
				.46,
				.097,
				142
			]
		},
		{
			"id": "AIME-0372",
			"name": "Vert 32",
			"family": "Vert",
			"hex": "#2A672F",
			"coords": [
				.46,
				.10900000000000001,
				145
			]
		},
		{
			"id": "AIME-0373",
			"name": "Vert 33",
			"family": "Vert",
			"hex": "#17692D",
			"coords": [
				.46,
				.121,
				148
			]
		},
		{
			"id": "AIME-0374",
			"name": "Vert 34",
			"family": "Vert",
			"hex": "#21691B",
			"coords": [
				.46,
				.133,
				142
			]
		},
		{
			"id": "AIME-0375",
			"name": "Vert 35",
			"family": "Vert",
			"hex": "#006B19",
			"coords": [
				.46,
				.145,
				145
			]
		},
		{
			"id": "AIME-0376",
			"name": "Vert 36",
			"family": "Vert",
			"hex": "#006B28",
			"coords": [
				.46,
				.157,
				148
			]
		},
		{
			"id": "AIME-0377",
			"name": "Vert 37",
			"family": "Vert",
			"hex": "#6B7769",
			"coords": [
				.555,
				.025,
				142
			]
		},
		{
			"id": "AIME-0378",
			"name": "Vert 38",
			"family": "Vert",
			"hex": "#667966",
			"coords": [
				.555,
				.037000000000000005,
				145
			]
		},
		{
			"id": "AIME-0379",
			"name": "Vert 39",
			"family": "Vert",
			"hex": "#607B63",
			"coords": [
				.555,
				.049,
				148
			]
		},
		{
			"id": "AIME-0380",
			"name": "Vert 40",
			"family": "Vert",
			"hex": "#5F7C5B",
			"coords": [
				.555,
				.061000000000000006,
				142
			]
		},
		{
			"id": "AIME-0381",
			"name": "Vert 41",
			"family": "Vert",
			"hex": "#587F58",
			"coords": [
				.555,
				.07300000000000001,
				145
			]
		},
		{
			"id": "AIME-0382",
			"name": "Vert 42",
			"family": "Vert",
			"hex": "#4F8156",
			"coords": [
				.555,
				.08499999999999999,
				148
			]
		},
		{
			"id": "AIME-0383",
			"name": "Vert 43",
			"family": "Vert",
			"hex": "#50814B",
			"coords": [
				.555,
				.097,
				142
			]
		},
		{
			"id": "AIME-0384",
			"name": "Vert 44",
			"family": "Vert",
			"hex": "#468449",
			"coords": [
				.555,
				.10900000000000001,
				145
			]
		},
		{
			"id": "AIME-0385",
			"name": "Vert 45",
			"family": "Vert",
			"hex": "#388648",
			"coords": [
				.555,
				.121,
				148
			]
		},
		{
			"id": "AIME-0386",
			"name": "Vert 46",
			"family": "Vert",
			"hex": "#3F8638",
			"coords": [
				.555,
				.133,
				142
			]
		},
		{
			"id": "AIME-0387",
			"name": "Vert 47",
			"family": "Vert",
			"hex": "#2E8837",
			"coords": [
				.555,
				.145,
				145
			]
		},
		{
			"id": "AIME-0388",
			"name": "Vert 48",
			"family": "Vert",
			"hex": "#0C8A38",
			"coords": [
				.555,
				.157,
				148
			]
		},
		{
			"id": "AIME-0389",
			"name": "Vert 49",
			"family": "Vert",
			"hex": "#879385",
			"coords": [
				.65,
				.025,
				142
			]
		},
		{
			"id": "AIME-0390",
			"name": "Vert 50",
			"family": "Vert",
			"hex": "#829682",
			"coords": [
				.65,
				.037000000000000005,
				145
			]
		},
		{
			"id": "AIME-0391",
			"name": "Vert 51",
			"family": "Vert",
			"hex": "#7B987F",
			"coords": [
				.65,
				.049,
				148
			]
		},
		{
			"id": "AIME-0392",
			"name": "Vert 52",
			"family": "Vert",
			"hex": "#7A9977",
			"coords": [
				.65,
				.061000000000000006,
				142
			]
		},
		{
			"id": "AIME-0393",
			"name": "Vert 53",
			"family": "Vert",
			"hex": "#739B74",
			"coords": [
				.65,
				.07300000000000001,
				145
			]
		},
		{
			"id": "AIME-0394",
			"name": "Vert 54",
			"family": "Vert",
			"hex": "#6B9E72",
			"coords": [
				.65,
				.08499999999999999,
				148
			]
		},
		{
			"id": "AIME-0395",
			"name": "Vert 55",
			"family": "Vert",
			"hex": "#6C9E67",
			"coords": [
				.65,
				.097,
				142
			]
		},
		{
			"id": "AIME-0396",
			"name": "Vert 56",
			"family": "Vert",
			"hex": "#62A165",
			"coords": [
				.65,
				.10900000000000001,
				145
			]
		},
		{
			"id": "AIME-0397",
			"name": "Vert 57",
			"family": "Vert",
			"hex": "#56A364",
			"coords": [
				.65,
				.121,
				148
			]
		},
		{
			"id": "AIME-0398",
			"name": "Vert 58",
			"family": "Vert",
			"hex": "#5CA355",
			"coords": [
				.65,
				.133,
				142
			]
		},
		{
			"id": "AIME-0399",
			"name": "Vert 59",
			"family": "Vert",
			"hex": "#4EA654",
			"coords": [
				.65,
				.145,
				145
			]
		},
		{
			"id": "AIME-0400",
			"name": "Vert 60",
			"family": "Vert",
			"hex": "#3AA854",
			"coords": [
				.65,
				.157,
				148
			]
		},
		{
			"id": "AIME-0401",
			"name": "Vert 61",
			"family": "Vert",
			"hex": "#A4B1A2",
			"coords": [
				.745,
				.025,
				142
			]
		},
		{
			"id": "AIME-0402",
			"name": "Vert 62",
			"family": "Vert",
			"hex": "#9EB39E",
			"coords": [
				.745,
				.037000000000000005,
				145
			]
		},
		{
			"id": "AIME-0403",
			"name": "Vert 63",
			"family": "Vert",
			"hex": "#98B59B",
			"coords": [
				.745,
				.049,
				148
			]
		},
		{
			"id": "AIME-0404",
			"name": "Vert 64",
			"family": "Vert",
			"hex": "#97B793",
			"coords": [
				.745,
				.061000000000000006,
				142
			]
		},
		{
			"id": "AIME-0405",
			"name": "Vert 65",
			"family": "Vert",
			"hex": "#90B990",
			"coords": [
				.745,
				.07300000000000001,
				145
			]
		},
		{
			"id": "AIME-0406",
			"name": "Vert 66",
			"family": "Vert",
			"hex": "#87BC8E",
			"coords": [
				.745,
				.08499999999999999,
				148
			]
		},
		{
			"id": "AIME-0407",
			"name": "Vert 67",
			"family": "Vert",
			"hex": "#89BC83",
			"coords": [
				.745,
				.097,
				142
			]
		},
		{
			"id": "AIME-0408",
			"name": "Vert 68",
			"family": "Vert",
			"hex": "#7FBF81",
			"coords": [
				.745,
				.10900000000000001,
				145
			]
		},
		{
			"id": "AIME-0409",
			"name": "Vert 69",
			"family": "Vert",
			"hex": "#74C180",
			"coords": [
				.745,
				.121,
				148
			]
		},
		{
			"id": "AIME-0410",
			"name": "Vert 70",
			"family": "Vert",
			"hex": "#79C171",
			"coords": [
				.745,
				.133,
				142
			]
		},
		{
			"id": "AIME-0411",
			"name": "Vert 71",
			"family": "Vert",
			"hex": "#6CC471",
			"coords": [
				.745,
				.145,
				145
			]
		},
		{
			"id": "AIME-0412",
			"name": "Vert 72",
			"family": "Vert",
			"hex": "#5CC771",
			"coords": [
				.745,
				.157,
				148
			]
		},
		{
			"id": "AIME-0413",
			"name": "Vert 73",
			"family": "Vert",
			"hex": "#C2CFC0",
			"coords": [
				.8400000000000001,
				.025,
				142
			]
		},
		{
			"id": "AIME-0414",
			"name": "Vert 74",
			"family": "Vert",
			"hex": "#BCD1BC",
			"coords": [
				.8400000000000001,
				.037000000000000005,
				145
			]
		},
		{
			"id": "AIME-0415",
			"name": "Vert 75",
			"family": "Vert",
			"hex": "#B6D4B9",
			"coords": [
				.8400000000000001,
				.049,
				148
			]
		},
		{
			"id": "AIME-0416",
			"name": "Vert 76",
			"family": "Vert",
			"hex": "#B5D5B1",
			"coords": [
				.8400000000000001,
				.061000000000000006,
				142
			]
		},
		{
			"id": "AIME-0417",
			"name": "Vert 77",
			"family": "Vert",
			"hex": "#ADD8AE",
			"coords": [
				.8400000000000001,
				.07300000000000001,
				145
			]
		},
		{
			"id": "AIME-0418",
			"name": "Vert 78",
			"family": "Vert",
			"hex": "#A5DAAC",
			"coords": [
				.8400000000000001,
				.08499999999999999,
				148
			]
		},
		{
			"id": "AIME-0419",
			"name": "Vert 79",
			"family": "Vert",
			"hex": "#A7DBA0",
			"coords": [
				.8400000000000001,
				.097,
				142
			]
		},
		{
			"id": "AIME-0420",
			"name": "Vert 80",
			"family": "Vert",
			"hex": "#9DDE9E",
			"coords": [
				.8400000000000001,
				.10900000000000001,
				145
			]
		},
		{
			"id": "AIME-0421",
			"name": "Vert 81",
			"family": "Vert",
			"hex": "#92E09D",
			"coords": [
				.8400000000000001,
				.121,
				148
			]
		},
		{
			"id": "AIME-0422",
			"name": "Vert 82",
			"family": "Vert",
			"hex": "#97E18F",
			"coords": [
				.8400000000000001,
				.133,
				142
			]
		},
		{
			"id": "AIME-0423",
			"name": "Vert 83",
			"family": "Vert",
			"hex": "#8BE38E",
			"coords": [
				.8400000000000001,
				.145,
				145
			]
		},
		{
			"id": "AIME-0424",
			"name": "Vert 84",
			"family": "Vert",
			"hex": "#7CE68E",
			"coords": [
				.8400000000000001,
				.157,
				148
			]
		},
		{
			"id": "AIME-0425",
			"name": "Émeraude 1",
			"family": "Émeraude",
			"hex": "#1B2A23",
			"coords": [
				.27,
				.025,
				162
			]
		},
		{
			"id": "AIME-0426",
			"name": "Émeraude 2",
			"family": "Émeraude",
			"hex": "#132C22",
			"coords": [
				.27,
				.037000000000000005,
				165
			]
		},
		{
			"id": "AIME-0427",
			"name": "Émeraude 3",
			"family": "Émeraude",
			"hex": "#062E22",
			"coords": [
				.27,
				.049,
				168
			]
		},
		{
			"id": "AIME-0428",
			"name": "Émeraude 4",
			"family": "Émeraude",
			"hex": "#002F1D",
			"coords": [
				.27,
				.061000000000000006,
				162
			]
		},
		{
			"id": "AIME-0429",
			"name": "Émeraude 5",
			"family": "Émeraude",
			"hex": "#002F1F",
			"coords": [
				.27,
				.07300000000000001,
				165
			]
		},
		{
			"id": "AIME-0430",
			"name": "Émeraude 6",
			"family": "Émeraude",
			"hex": "#002F21",
			"coords": [
				.27,
				.08499999999999999,
				168
			]
		},
		{
			"id": "AIME-0431",
			"name": "Émeraude 7",
			"family": "Émeraude",
			"hex": "#002F1E",
			"coords": [
				.27030000000000004,
				.097,
				162.71
			]
		},
		{
			"id": "AIME-0432",
			"name": "Émeraude 8",
			"family": "Émeraude",
			"hex": "#002F20",
			"coords": [
				.27030000000000004,
				.10900000000000001,
				165.71
			]
		},
		{
			"id": "AIME-0433",
			"name": "Émeraude 9",
			"family": "Émeraude",
			"hex": "#002F22",
			"coords": [
				.27030000000000004,
				.121,
				168.71
			]
		},
		{
			"id": "AIME-0434",
			"name": "Émeraude 10",
			"family": "Émeraude",
			"hex": "#002F23",
			"coords": [
				.27300000000000024,
				.133,
				169.10000000000008
			]
		},
		{
			"id": "AIME-0435",
			"name": "Émeraude 11",
			"family": "Émeraude",
			"hex": "#002F24",
			"coords": [
				.2727000000000002,
				.145,
				171.39000000000007
			]
		},
		{
			"id": "AIME-0436",
			"name": "Émeraude 12",
			"family": "Émeraude",
			"hex": "#002F25",
			"coords": [
				.2724000000000002,
				.157,
				173.68000000000006
			]
		},
		{
			"id": "AIME-0437",
			"name": "Émeraude 13",
			"family": "Émeraude",
			"hex": "#33433A",
			"coords": [
				.365,
				.025,
				162
			]
		},
		{
			"id": "AIME-0438",
			"name": "Émeraude 14",
			"family": "Émeraude",
			"hex": "#2B453A",
			"coords": [
				.365,
				.037000000000000005,
				165
			]
		},
		{
			"id": "AIME-0439",
			"name": "Émeraude 15",
			"family": "Émeraude",
			"hex": "#224739",
			"coords": [
				.365,
				.049,
				168
			]
		},
		{
			"id": "AIME-0440",
			"name": "Émeraude 16",
			"family": "Émeraude",
			"hex": "#1B4834",
			"coords": [
				.365,
				.061000000000000006,
				162
			]
		},
		{
			"id": "AIME-0441",
			"name": "Émeraude 17",
			"family": "Émeraude",
			"hex": "#074A35",
			"coords": [
				.365,
				.07300000000000001,
				165
			]
		},
		{
			"id": "AIME-0442",
			"name": "Émeraude 18",
			"family": "Émeraude",
			"hex": "#004B37",
			"coords": [
				.365,
				.08499999999999999,
				168
			]
		},
		{
			"id": "AIME-0443",
			"name": "Émeraude 19",
			"family": "Émeraude",
			"hex": "#004B31",
			"coords": [
				.365,
				.097,
				162
			]
		},
		{
			"id": "AIME-0444",
			"name": "Émeraude 20",
			"family": "Émeraude",
			"hex": "#004B34",
			"coords": [
				.365,
				.10900000000000001,
				165
			]
		},
		{
			"id": "AIME-0445",
			"name": "Émeraude 21",
			"family": "Émeraude",
			"hex": "#004B38",
			"coords": [
				.36560000000000004,
				.121,
				169.42000000000002
			]
		},
		{
			"id": "AIME-0446",
			"name": "Émeraude 22",
			"family": "Émeraude",
			"hex": "#004B32",
			"coords": [
				.3653,
				.133,
				162.71
			]
		},
		{
			"id": "AIME-0447",
			"name": "Émeraude 23",
			"family": "Émeraude",
			"hex": "#004B35",
			"coords": [
				.3653,
				.145,
				165.71
			]
		},
		{
			"id": "AIME-0448",
			"name": "Émeraude 24",
			"family": "Émeraude",
			"hex": "#004B39",
			"coords": [
				.36590000000000006,
				.157,
				170.13000000000002
			]
		},
		{
			"id": "AIME-0449",
			"name": "Émeraude 25",
			"family": "Émeraude",
			"hex": "#4C5D54",
			"coords": [
				.46,
				.025,
				162
			]
		},
		{
			"id": "AIME-0450",
			"name": "Émeraude 26",
			"family": "Émeraude",
			"hex": "#455F53",
			"coords": [
				.46,
				.037000000000000005,
				165
			]
		},
		{
			"id": "AIME-0451",
			"name": "Émeraude 27",
			"family": "Émeraude",
			"hex": "#3C6153",
			"coords": [
				.46,
				.049,
				168
			]
		},
		{
			"id": "AIME-0452",
			"name": "Émeraude 28",
			"family": "Émeraude",
			"hex": "#36634E",
			"coords": [
				.46,
				.061000000000000006,
				162
			]
		},
		{
			"id": "AIME-0453",
			"name": "Émeraude 29",
			"family": "Émeraude",
			"hex": "#2A654E",
			"coords": [
				.46,
				.07300000000000001,
				165
			]
		},
		{
			"id": "AIME-0454",
			"name": "Émeraude 30",
			"family": "Émeraude",
			"hex": "#16674F",
			"coords": [
				.46,
				.08499999999999999,
				168
			]
		},
		{
			"id": "AIME-0455",
			"name": "Émeraude 31",
			"family": "Émeraude",
			"hex": "#0C6847",
			"coords": [
				.46,
				.097,
				162
			]
		},
		{
			"id": "AIME-0456",
			"name": "Émeraude 32",
			"family": "Émeraude",
			"hex": "#00694A",
			"coords": [
				.46,
				.10900000000000001,
				165
			]
		},
		{
			"id": "AIME-0457",
			"name": "Émeraude 33",
			"family": "Émeraude",
			"hex": "#00684E",
			"coords": [
				.46,
				.121,
				168
			]
		},
		{
			"id": "AIME-0458",
			"name": "Émeraude 34",
			"family": "Émeraude",
			"hex": "#006946",
			"coords": [
				.46,
				.133,
				162
			]
		},
		{
			"id": "AIME-0459",
			"name": "Émeraude 35",
			"family": "Émeraude",
			"hex": "#00694B",
			"coords": [
				.46030000000000004,
				.145,
				165.71
			]
		},
		{
			"id": "AIME-0460",
			"name": "Émeraude 36",
			"family": "Émeraude",
			"hex": "#00684F",
			"coords": [
				.46030000000000004,
				.157,
				168.71
			]
		},
		{
			"id": "AIME-0461",
			"name": "Émeraude 37",
			"family": "Émeraude",
			"hex": "#67786F",
			"coords": [
				.555,
				.025,
				162
			]
		},
		{
			"id": "AIME-0462",
			"name": "Émeraude 38",
			"family": "Émeraude",
			"hex": "#5F7A6E",
			"coords": [
				.555,
				.037000000000000005,
				165
			]
		},
		{
			"id": "AIME-0463",
			"name": "Émeraude 39",
			"family": "Émeraude",
			"hex": "#567D6D",
			"coords": [
				.555,
				.049,
				168
			]
		},
		{
			"id": "AIME-0464",
			"name": "Émeraude 40",
			"family": "Émeraude",
			"hex": "#517E68",
			"coords": [
				.555,
				.061000000000000006,
				162
			]
		},
		{
			"id": "AIME-0465",
			"name": "Émeraude 41",
			"family": "Émeraude",
			"hex": "#468168",
			"coords": [
				.555,
				.07300000000000001,
				165
			]
		},
		{
			"id": "AIME-0466",
			"name": "Émeraude 42",
			"family": "Émeraude",
			"hex": "#388369",
			"coords": [
				.555,
				.08499999999999999,
				168
			]
		},
		{
			"id": "AIME-0467",
			"name": "Émeraude 43",
			"family": "Émeraude",
			"hex": "#338461",
			"coords": [
				.555,
				.097,
				162
			]
		},
		{
			"id": "AIME-0468",
			"name": "Émeraude 44",
			"family": "Émeraude",
			"hex": "#1B8763",
			"coords": [
				.555,
				.10900000000000001,
				165
			]
		},
		{
			"id": "AIME-0469",
			"name": "Émeraude 45",
			"family": "Émeraude",
			"hex": "#008766",
			"coords": [
				.555,
				.121,
				168
			]
		},
		{
			"id": "AIME-0470",
			"name": "Émeraude 46",
			"family": "Émeraude",
			"hex": "#00885D",
			"coords": [
				.555,
				.133,
				162
			]
		},
		{
			"id": "AIME-0471",
			"name": "Émeraude 47",
			"family": "Émeraude",
			"hex": "#008862",
			"coords": [
				.555,
				.145,
				165
			]
		},
		{
			"id": "AIME-0472",
			"name": "Émeraude 48",
			"family": "Émeraude",
			"hex": "#008767",
			"coords": [
				.5553,
				.157,
				168.71
			]
		},
		{
			"id": "AIME-0473",
			"name": "Émeraude 49",
			"family": "Émeraude",
			"hex": "#82948A",
			"coords": [
				.65,
				.025,
				162
			]
		},
		{
			"id": "AIME-0474",
			"name": "Émeraude 50",
			"family": "Émeraude",
			"hex": "#7B978A",
			"coords": [
				.65,
				.037000000000000005,
				165
			]
		},
		{
			"id": "AIME-0475",
			"name": "Émeraude 51",
			"family": "Émeraude",
			"hex": "#729989",
			"coords": [
				.65,
				.049,
				168
			]
		},
		{
			"id": "AIME-0476",
			"name": "Émeraude 52",
			"family": "Émeraude",
			"hex": "#6D9B84",
			"coords": [
				.65,
				.061000000000000006,
				162
			]
		},
		{
			"id": "AIME-0477",
			"name": "Émeraude 53",
			"family": "Émeraude",
			"hex": "#639E84",
			"coords": [
				.65,
				.07300000000000001,
				165
			]
		},
		{
			"id": "AIME-0478",
			"name": "Émeraude 54",
			"family": "Émeraude",
			"hex": "#56A085",
			"coords": [
				.65,
				.08499999999999999,
				168
			]
		},
		{
			"id": "AIME-0479",
			"name": "Émeraude 55",
			"family": "Émeraude",
			"hex": "#52A27D",
			"coords": [
				.65,
				.097,
				162
			]
		},
		{
			"id": "AIME-0480",
			"name": "Émeraude 56",
			"family": "Émeraude",
			"hex": "#41A47E",
			"coords": [
				.65,
				.10900000000000001,
				165
			]
		},
		{
			"id": "AIME-0481",
			"name": "Émeraude 57",
			"family": "Émeraude",
			"hex": "#28A681",
			"coords": [
				.65,
				.121,
				168
			]
		},
		{
			"id": "AIME-0482",
			"name": "Émeraude 58",
			"family": "Émeraude",
			"hex": "#24A876",
			"coords": [
				.65,
				.133,
				162
			]
		},
		{
			"id": "AIME-0483",
			"name": "Émeraude 59",
			"family": "Émeraude",
			"hex": "#00A97A",
			"coords": [
				.65,
				.145,
				165
			]
		},
		{
			"id": "AIME-0484",
			"name": "Émeraude 60",
			"family": "Émeraude",
			"hex": "#00A880",
			"coords": [
				.65,
				.157,
				168
			]
		},
		{
			"id": "AIME-0485",
			"name": "Émeraude 61",
			"family": "Émeraude",
			"hex": "#9FB2A8",
			"coords": [
				.745,
				.025,
				162
			]
		},
		{
			"id": "AIME-0486",
			"name": "Émeraude 62",
			"family": "Émeraude",
			"hex": "#98B4A7",
			"coords": [
				.745,
				.037000000000000005,
				165
			]
		},
		{
			"id": "AIME-0487",
			"name": "Émeraude 63",
			"family": "Émeraude",
			"hex": "#8FB7A6",
			"coords": [
				.745,
				.049,
				168
			]
		},
		{
			"id": "AIME-0488",
			"name": "Émeraude 64",
			"family": "Émeraude",
			"hex": "#8AB9A1",
			"coords": [
				.745,
				.061000000000000006,
				162
			]
		},
		{
			"id": "AIME-0489",
			"name": "Émeraude 65",
			"family": "Émeraude",
			"hex": "#80BBA1",
			"coords": [
				.745,
				.07300000000000001,
				165
			]
		},
		{
			"id": "AIME-0490",
			"name": "Émeraude 66",
			"family": "Émeraude",
			"hex": "#74BEA2",
			"coords": [
				.745,
				.08499999999999999,
				168
			]
		},
		{
			"id": "AIME-0491",
			"name": "Émeraude 67",
			"family": "Émeraude",
			"hex": "#70C09A",
			"coords": [
				.745,
				.097,
				162
			]
		},
		{
			"id": "AIME-0492",
			"name": "Émeraude 68",
			"family": "Émeraude",
			"hex": "#62C29B",
			"coords": [
				.745,
				.10900000000000001,
				165
			]
		},
		{
			"id": "AIME-0493",
			"name": "Émeraude 69",
			"family": "Émeraude",
			"hex": "#4FC59E",
			"coords": [
				.745,
				.121,
				168
			]
		},
		{
			"id": "AIME-0494",
			"name": "Émeraude 70",
			"family": "Émeraude",
			"hex": "#4DC692",
			"coords": [
				.745,
				.133,
				162
			]
		},
		{
			"id": "AIME-0495",
			"name": "Émeraude 71",
			"family": "Émeraude",
			"hex": "#30C995",
			"coords": [
				.745,
				.145,
				165
			]
		},
		{
			"id": "AIME-0496",
			"name": "Émeraude 72",
			"family": "Émeraude",
			"hex": "#00CA9A",
			"coords": [
				.745,
				.157,
				168
			]
		},
		{
			"id": "AIME-0497",
			"name": "Émeraude 73",
			"family": "Émeraude",
			"hex": "#BDD0C6",
			"coords": [
				.8400000000000001,
				.025,
				162
			]
		},
		{
			"id": "AIME-0498",
			"name": "Émeraude 74",
			"family": "Émeraude",
			"hex": "#B5D3C5",
			"coords": [
				.8400000000000001,
				.037000000000000005,
				165
			]
		},
		{
			"id": "AIME-0499",
			"name": "Émeraude 75",
			"family": "Émeraude",
			"hex": "#ADD5C4",
			"coords": [
				.8400000000000001,
				.049,
				168
			]
		},
		{
			"id": "AIME-0500",
			"name": "Émeraude 76",
			"family": "Émeraude",
			"hex": "#A8D8BE",
			"coords": [
				.8400000000000001,
				.061000000000000006,
				162
			]
		},
		{
			"id": "AIME-0501",
			"name": "Émeraude 77",
			"family": "Émeraude",
			"hex": "#9EDABF",
			"coords": [
				.8400000000000001,
				.07300000000000001,
				165
			]
		},
		{
			"id": "AIME-0502",
			"name": "Émeraude 78",
			"family": "Émeraude",
			"hex": "#92DDC0",
			"coords": [
				.8400000000000001,
				.08499999999999999,
				168
			]
		},
		{
			"id": "AIME-0503",
			"name": "Émeraude 79",
			"family": "Émeraude",
			"hex": "#8EDFB7",
			"coords": [
				.8400000000000001,
				.097,
				162
			]
		},
		{
			"id": "AIME-0504",
			"name": "Émeraude 80",
			"family": "Émeraude",
			"hex": "#81E1B9",
			"coords": [
				.8400000000000001,
				.10900000000000001,
				165
			]
		},
		{
			"id": "AIME-0505",
			"name": "Émeraude 81",
			"family": "Émeraude",
			"hex": "#71E4BB",
			"coords": [
				.8400000000000001,
				.121,
				168
			]
		},
		{
			"id": "AIME-0506",
			"name": "Émeraude 82",
			"family": "Émeraude",
			"hex": "#6FE5B0",
			"coords": [
				.8400000000000001,
				.133,
				162
			]
		},
		{
			"id": "AIME-0507",
			"name": "Émeraude 83",
			"family": "Émeraude",
			"hex": "#5AE8B3",
			"coords": [
				.8400000000000001,
				.145,
				165
			]
		},
		{
			"id": "AIME-0508",
			"name": "Émeraude 84",
			"family": "Émeraude",
			"hex": "#3BEBB7",
			"coords": [
				.8400000000000001,
				.157,
				168
			]
		},
		{
			"id": "AIME-0509",
			"name": "Turquoise 1",
			"family": "Turquoise",
			"hex": "#182A28",
			"coords": [
				.27,
				.025,
				187
			]
		},
		{
			"id": "AIME-0510",
			"name": "Turquoise 2",
			"family": "Turquoise",
			"hex": "#0D2C2A",
			"coords": [
				.27,
				.037000000000000005,
				190
			]
		},
		{
			"id": "AIME-0511",
			"name": "Turquoise 3",
			"family": "Turquoise",
			"hex": "#002D2D",
			"coords": [
				.27,
				.049,
				193
			]
		},
		{
			"id": "AIME-0512",
			"name": "Turquoise 4",
			"family": "Turquoise",
			"hex": "#002E2A",
			"coords": [
				.27,
				.061000000000000006,
				187
			]
		},
		{
			"id": "AIME-0513",
			"name": "Turquoise 5",
			"family": "Turquoise",
			"hex": "#002E2B",
			"coords": [
				.27,
				.07300000000000001,
				190
			]
		},
		{
			"id": "AIME-0514",
			"name": "Turquoise 6",
			"family": "Turquoise",
			"hex": "#002D2E",
			"coords": [
				.2709000000000001,
				.08499999999999999,
				195.13000000000002
			]
		},
		{
			"id": "AIME-0515",
			"name": "Turquoise 7",
			"family": "Turquoise",
			"hex": "#002E2C",
			"coords": [
				.2712000000000001,
				.097,
				189.84000000000003
			]
		},
		{
			"id": "AIME-0516",
			"name": "Turquoise 8",
			"family": "Turquoise",
			"hex": "#002E2D",
			"coords": [
				.2712000000000001,
				.10900000000000001,
				192.84000000000003
			]
		},
		{
			"id": "AIME-0517",
			"name": "Turquoise 9",
			"family": "Turquoise",
			"hex": "#002E2E",
			"coords": [
				.2712000000000001,
				.121,
				195.84000000000003
			]
		},
		{
			"id": "AIME-0518",
			"name": "Turquoise 10",
			"family": "Turquoise",
			"hex": "#002E2F",
			"coords": [
				.2736000000000003,
				.133,
				195.5200000000001
			]
		},
		{
			"id": "AIME-0519",
			"name": "Turquoise 11",
			"family": "Turquoise",
			"hex": "#002E30",
			"coords": [
				.2736000000000003,
				.145,
				198.5200000000001
			]
		},
		{
			"id": "AIME-0520",
			"name": "Turquoise 12",
			"family": "Turquoise",
			"hex": "#002E31",
			"coords": [
				.2736000000000003,
				.157,
				201.5200000000001
			]
		},
		{
			"id": "AIME-0521",
			"name": "Turquoise 13",
			"family": "Turquoise",
			"hex": "#2F4341",
			"coords": [
				.365,
				.025,
				187
			]
		},
		{
			"id": "AIME-0522",
			"name": "Turquoise 14",
			"family": "Turquoise",
			"hex": "#264543",
			"coords": [
				.365,
				.037000000000000005,
				190
			]
		},
		{
			"id": "AIME-0523",
			"name": "Turquoise 15",
			"family": "Turquoise",
			"hex": "#194745",
			"coords": [
				.365,
				.049,
				193
			]
		},
		{
			"id": "AIME-0524",
			"name": "Turquoise 16",
			"family": "Turquoise",
			"hex": "#064944",
			"coords": [
				.365,
				.061000000000000006,
				187
			]
		},
		{
			"id": "AIME-0525",
			"name": "Turquoise 17",
			"family": "Turquoise",
			"hex": "#004946",
			"coords": [
				.365,
				.07300000000000001,
				190
			]
		},
		{
			"id": "AIME-0526",
			"name": "Turquoise 18",
			"family": "Turquoise",
			"hex": "#004947",
			"coords": [
				.365,
				.08499999999999999,
				193
			]
		},
		{
			"id": "AIME-0527",
			"name": "Turquoise 19",
			"family": "Turquoise",
			"hex": "#004944",
			"coords": [
				.365,
				.097,
				187
			]
		},
		{
			"id": "AIME-0528",
			"name": "Turquoise 20",
			"family": "Turquoise",
			"hex": "#004948",
			"coords": [
				.3662000000000001,
				.10900000000000001,
				192.84000000000003
			]
		},
		{
			"id": "AIME-0529",
			"name": "Turquoise 21",
			"family": "Turquoise",
			"hex": "#004949",
			"coords": [
				.36590000000000006,
				.121,
				195.13000000000002
			]
		},
		{
			"id": "AIME-0530",
			"name": "Turquoise 22",
			"family": "Turquoise",
			"hex": "#004945",
			"coords": [
				.36560000000000004,
				.133,
				188.42000000000002
			]
		},
		{
			"id": "AIME-0531",
			"name": "Turquoise 23",
			"family": "Turquoise",
			"hex": "#00494A",
			"coords": [
				.36740000000000017,
				.145,
				195.68000000000006
			]
		},
		{
			"id": "AIME-0532",
			"name": "Turquoise 24",
			"family": "Turquoise",
			"hex": "#00494B",
			"coords": [
				.36710000000000015,
				.157,
				197.97000000000006
			]
		},
		{
			"id": "AIME-0533",
			"name": "Turquoise 25",
			"family": "Turquoise",
			"hex": "#495D5A",
			"coords": [
				.46,
				.025,
				187
			]
		},
		{
			"id": "AIME-0534",
			"name": "Turquoise 26",
			"family": "Turquoise",
			"hex": "#3F5F5D",
			"coords": [
				.46,
				.037000000000000005,
				190
			]
		},
		{
			"id": "AIME-0535",
			"name": "Turquoise 27",
			"family": "Turquoise",
			"hex": "#35615F",
			"coords": [
				.46,
				.049,
				193
			]
		},
		{
			"id": "AIME-0536",
			"name": "Turquoise 28",
			"family": "Turquoise",
			"hex": "#29635E",
			"coords": [
				.46,
				.061000000000000006,
				187
			]
		},
		{
			"id": "AIME-0537",
			"name": "Turquoise 29",
			"family": "Turquoise",
			"hex": "#156561",
			"coords": [
				.46,
				.07300000000000001,
				190
			]
		},
		{
			"id": "AIME-0538",
			"name": "Turquoise 30",
			"family": "Turquoise",
			"hex": "#006664",
			"coords": [
				.46,
				.08499999999999999,
				193
			]
		},
		{
			"id": "AIME-0539",
			"name": "Turquoise 31",
			"family": "Turquoise",
			"hex": "#00665F",
			"coords": [
				.46,
				.097,
				187
			]
		},
		{
			"id": "AIME-0540",
			"name": "Turquoise 32",
			"family": "Turquoise",
			"hex": "#006662",
			"coords": [
				.46,
				.10900000000000001,
				190
			]
		},
		{
			"id": "AIME-0541",
			"name": "Turquoise 33",
			"family": "Turquoise",
			"hex": "#006665",
			"coords": [
				.46030000000000004,
				.121,
				193.71
			]
		},
		{
			"id": "AIME-0542",
			"name": "Turquoise 34",
			"family": "Turquoise",
			"hex": "#006660",
			"coords": [
				.46030000000000004,
				.133,
				187.71
			]
		},
		{
			"id": "AIME-0543",
			"name": "Turquoise 35",
			"family": "Turquoise",
			"hex": "#006663",
			"coords": [
				.46060000000000006,
				.145,
				191.42000000000002
			]
		},
		{
			"id": "AIME-0544",
			"name": "Turquoise 36",
			"family": "Turquoise",
			"hex": "#006666",
			"coords": [
				.4609000000000001,
				.157,
				195.13000000000002
			]
		},
		{
			"id": "AIME-0545",
			"name": "Turquoise 37",
			"family": "Turquoise",
			"hex": "#637875",
			"coords": [
				.555,
				.025,
				187
			]
		},
		{
			"id": "AIME-0546",
			"name": "Turquoise 38",
			"family": "Turquoise",
			"hex": "#5A7A78",
			"coords": [
				.555,
				.037000000000000005,
				190
			]
		},
		{
			"id": "AIME-0547",
			"name": "Turquoise 39",
			"family": "Turquoise",
			"hex": "#507C7B",
			"coords": [
				.555,
				.049,
				193
			]
		},
		{
			"id": "AIME-0548",
			"name": "Turquoise 40",
			"family": "Turquoise",
			"hex": "#467F79",
			"coords": [
				.555,
				.061000000000000006,
				187
			]
		},
		{
			"id": "AIME-0549",
			"name": "Turquoise 41",
			"family": "Turquoise",
			"hex": "#37817C",
			"coords": [
				.555,
				.07300000000000001,
				190
			]
		},
		{
			"id": "AIME-0550",
			"name": "Turquoise 42",
			"family": "Turquoise",
			"hex": "#238381",
			"coords": [
				.555,
				.08499999999999999,
				193
			]
		},
		{
			"id": "AIME-0551",
			"name": "Turquoise 43",
			"family": "Turquoise",
			"hex": "#00857C",
			"coords": [
				.555,
				.097,
				187
			]
		},
		{
			"id": "AIME-0552",
			"name": "Turquoise 44",
			"family": "Turquoise",
			"hex": "#00857F",
			"coords": [
				.555,
				.10900000000000001,
				190
			]
		},
		{
			"id": "AIME-0553",
			"name": "Turquoise 45",
			"family": "Turquoise",
			"hex": "#008482",
			"coords": [
				.555,
				.121,
				193
			]
		},
		{
			"id": "AIME-0554",
			"name": "Turquoise 46",
			"family": "Turquoise",
			"hex": "#00857D",
			"coords": [
				.5553,
				.133,
				187.71
			]
		},
		{
			"id": "AIME-0555",
			"name": "Turquoise 47",
			"family": "Turquoise",
			"hex": "#008580",
			"coords": [
				.5553,
				.145,
				190.71
			]
		},
		{
			"id": "AIME-0556",
			"name": "Turquoise 48",
			"family": "Turquoise",
			"hex": "#008483",
			"coords": [
				.5553,
				.157,
				193.71
			]
		},
		{
			"id": "AIME-0557",
			"name": "Turquoise 49",
			"family": "Turquoise",
			"hex": "#7F9492",
			"coords": [
				.65,
				.025,
				187
			]
		},
		{
			"id": "AIME-0558",
			"name": "Turquoise 50",
			"family": "Turquoise",
			"hex": "#769794",
			"coords": [
				.65,
				.037000000000000005,
				190
			]
		},
		{
			"id": "AIME-0559",
			"name": "Turquoise 51",
			"family": "Turquoise",
			"hex": "#6C9997",
			"coords": [
				.65,
				.049,
				193
			]
		},
		{
			"id": "AIME-0560",
			"name": "Turquoise 52",
			"family": "Turquoise",
			"hex": "#629C95",
			"coords": [
				.65,
				.061000000000000006,
				187
			]
		},
		{
			"id": "AIME-0561",
			"name": "Turquoise 53",
			"family": "Turquoise",
			"hex": "#569E99",
			"coords": [
				.65,
				.07300000000000001,
				190
			]
		},
		{
			"id": "AIME-0562",
			"name": "Turquoise 54",
			"family": "Turquoise",
			"hex": "#46A09D",
			"coords": [
				.65,
				.08499999999999999,
				193
			]
		},
		{
			"id": "AIME-0563",
			"name": "Turquoise 55",
			"family": "Turquoise",
			"hex": "#37A299",
			"coords": [
				.65,
				.097,
				187
			]
		},
		{
			"id": "AIME-0564",
			"name": "Turquoise 56",
			"family": "Turquoise",
			"hex": "#15A49E",
			"coords": [
				.65,
				.10900000000000001,
				190
			]
		},
		{
			"id": "AIME-0565",
			"name": "Turquoise 57",
			"family": "Turquoise",
			"hex": "#00A4A2",
			"coords": [
				.65,
				.121,
				193
			]
		},
		{
			"id": "AIME-0566",
			"name": "Turquoise 58",
			"family": "Turquoise",
			"hex": "#00A59B",
			"coords": [
				.65,
				.133,
				187
			]
		},
		{
			"id": "AIME-0567",
			"name": "Turquoise 59",
			"family": "Turquoise",
			"hex": "#00A59E",
			"coords": [
				.65,
				.145,
				190
			]
		},
		{
			"id": "AIME-0568",
			"name": "Turquoise 60",
			"family": "Turquoise",
			"hex": "#00A4A3",
			"coords": [
				.6503,
				.157,
				193.71
			]
		},
		{
			"id": "AIME-0569",
			"name": "Turquoise 61",
			"family": "Turquoise",
			"hex": "#9BB2AF",
			"coords": [
				.745,
				.025,
				187
			]
		},
		{
			"id": "AIME-0570",
			"name": "Turquoise 62",
			"family": "Turquoise",
			"hex": "#92B4B1",
			"coords": [
				.745,
				.037000000000000005,
				190
			]
		},
		{
			"id": "AIME-0571",
			"name": "Turquoise 63",
			"family": "Turquoise",
			"hex": "#89B7B5",
			"coords": [
				.745,
				.049,
				193
			]
		},
		{
			"id": "AIME-0572",
			"name": "Turquoise 64",
			"family": "Turquoise",
			"hex": "#7FB9B3",
			"coords": [
				.745,
				.061000000000000006,
				187
			]
		},
		{
			"id": "AIME-0573",
			"name": "Turquoise 65",
			"family": "Turquoise",
			"hex": "#73BCB6",
			"coords": [
				.745,
				.07300000000000001,
				190
			]
		},
		{
			"id": "AIME-0574",
			"name": "Turquoise 66",
			"family": "Turquoise",
			"hex": "#66BEBB",
			"coords": [
				.745,
				.08499999999999999,
				193
			]
		},
		{
			"id": "AIME-0575",
			"name": "Turquoise 67",
			"family": "Turquoise",
			"hex": "#59C0B7",
			"coords": [
				.745,
				.097,
				187
			]
		},
		{
			"id": "AIME-0576",
			"name": "Turquoise 68",
			"family": "Turquoise",
			"hex": "#45C2BC",
			"coords": [
				.745,
				.10900000000000001,
				190
			]
		},
		{
			"id": "AIME-0577",
			"name": "Turquoise 69",
			"family": "Turquoise",
			"hex": "#27C4C1",
			"coords": [
				.745,
				.121,
				193
			]
		},
		{
			"id": "AIME-0578",
			"name": "Turquoise 70",
			"family": "Turquoise",
			"hex": "#00C6BA",
			"coords": [
				.745,
				.133,
				187
			]
		},
		{
			"id": "AIME-0579",
			"name": "Turquoise 71",
			"family": "Turquoise",
			"hex": "#00C6BE",
			"coords": [
				.745,
				.145,
				190
			]
		},
		{
			"id": "AIME-0580",
			"name": "Turquoise 72",
			"family": "Turquoise",
			"hex": "#00C5C2",
			"coords": [
				.745,
				.157,
				193
			]
		},
		{
			"id": "AIME-0581",
			"name": "Turquoise 73",
			"family": "Turquoise",
			"hex": "#B9D0CD",
			"coords": [
				.8400000000000001,
				.025,
				187
			]
		},
		{
			"id": "AIME-0582",
			"name": "Turquoise 74",
			"family": "Turquoise",
			"hex": "#B0D3D0",
			"coords": [
				.8400000000000001,
				.037000000000000005,
				190
			]
		},
		{
			"id": "AIME-0583",
			"name": "Turquoise 75",
			"family": "Turquoise",
			"hex": "#A6D5D3",
			"coords": [
				.8400000000000001,
				.049,
				193
			]
		},
		{
			"id": "AIME-0584",
			"name": "Turquoise 76",
			"family": "Turquoise",
			"hex": "#9DD8D1",
			"coords": [
				.8400000000000001,
				.061000000000000006,
				187
			]
		},
		{
			"id": "AIME-0585",
			"name": "Turquoise 77",
			"family": "Turquoise",
			"hex": "#91DAD5",
			"coords": [
				.8400000000000001,
				.07300000000000001,
				190
			]
		},
		{
			"id": "AIME-0586",
			"name": "Turquoise 78",
			"family": "Turquoise",
			"hex": "#85DCDA",
			"coords": [
				.8400000000000001,
				.08499999999999999,
				193
			]
		},
		{
			"id": "AIME-0587",
			"name": "Turquoise 79",
			"family": "Turquoise",
			"hex": "#79DFD5",
			"coords": [
				.8400000000000001,
				.097,
				187
			]
		},
		{
			"id": "AIME-0588",
			"name": "Turquoise 80",
			"family": "Turquoise",
			"hex": "#69E1DA",
			"coords": [
				.8400000000000001,
				.10900000000000001,
				190
			]
		},
		{
			"id": "AIME-0589",
			"name": "Turquoise 81",
			"family": "Turquoise",
			"hex": "#54E3E0",
			"coords": [
				.8400000000000001,
				.121,
				193
			]
		},
		{
			"id": "AIME-0590",
			"name": "Turquoise 82",
			"family": "Turquoise",
			"hex": "#41E6D9",
			"coords": [
				.8400000000000001,
				.133,
				187
			]
		},
		{
			"id": "AIME-0591",
			"name": "Turquoise 83",
			"family": "Turquoise",
			"hex": "#01E8DF",
			"coords": [
				.8400000000000001,
				.145,
				190
			]
		},
		{
			"id": "AIME-0592",
			"name": "Turquoise 84",
			"family": "Turquoise",
			"hex": "#00E7E4",
			"coords": [
				.8400000000000001,
				.157,
				193
			]
		},
		{
			"id": "AIME-0593",
			"name": "Cyan 1",
			"family": "Cyan",
			"hex": "#182A2E",
			"coords": [
				.27,
				.025,
				217
			]
		},
		{
			"id": "AIME-0594",
			"name": "Cyan 2",
			"family": "Cyan",
			"hex": "#0E2B33",
			"coords": [
				.27,
				.037000000000000005,
				220
			]
		},
		{
			"id": "AIME-0595",
			"name": "Cyan 3",
			"family": "Cyan",
			"hex": "#022B38",
			"coords": [
				.27,
				.049,
				223
			]
		},
		{
			"id": "AIME-0596",
			"name": "Cyan 4",
			"family": "Cyan",
			"hex": "#002C36",
			"coords": [
				.27,
				.061000000000000006,
				217
			]
		},
		{
			"id": "AIME-0597",
			"name": "Cyan 5",
			"family": "Cyan",
			"hex": "#002C37",
			"coords": [
				.27,
				.07300000000000001,
				220
			]
		},
		{
			"id": "AIME-0598",
			"name": "Cyan 6",
			"family": "Cyan",
			"hex": "#002B38",
			"coords": [
				.27,
				.08499999999999999,
				223
			]
		},
		{
			"id": "AIME-0599",
			"name": "Cyan 7",
			"family": "Cyan",
			"hex": "#002C38",
			"coords": [
				.27150000000000013,
				.097,
				220.55000000000004
			]
		},
		{
			"id": "AIME-0600",
			"name": "Cyan 8",
			"family": "Cyan",
			"hex": "#002C39",
			"coords": [
				.2712000000000001,
				.10900000000000001,
				222.84000000000003
			]
		},
		{
			"id": "AIME-0601",
			"name": "Cyan 9",
			"family": "Cyan",
			"hex": "#002B39",
			"coords": [
				.27030000000000004,
				.121,
				223.71
			]
		},
		{
			"id": "AIME-0602",
			"name": "Cyan 10",
			"family": "Cyan",
			"hex": "#002C3A",
			"coords": [
				.27300000000000024,
				.133,
				224.10000000000008
			]
		},
		{
			"id": "AIME-0603",
			"name": "Cyan 11",
			"family": "Cyan",
			"hex": "#002C3B",
			"coords": [
				.2727000000000002,
				.145,
				226.39000000000007
			]
		},
		{
			"id": "AIME-0604",
			"name": "Cyan 12",
			"family": "Cyan",
			"hex": "#002C3C",
			"coords": [
				.2724000000000002,
				.157,
				228.68000000000006
			]
		},
		{
			"id": "AIME-0605",
			"name": "Cyan 13",
			"family": "Cyan",
			"hex": "#2F4247",
			"coords": [
				.365,
				.025,
				217
			]
		},
		{
			"id": "AIME-0606",
			"name": "Cyan 14",
			"family": "Cyan",
			"hex": "#27434C",
			"coords": [
				.365,
				.037000000000000005,
				220
			]
		},
		{
			"id": "AIME-0607",
			"name": "Cyan 15",
			"family": "Cyan",
			"hex": "#1E4451",
			"coords": [
				.365,
				.049,
				223
			]
		},
		{
			"id": "AIME-0608",
			"name": "Cyan 16",
			"family": "Cyan",
			"hex": "#094653",
			"coords": [
				.365,
				.061000000000000006,
				217
			]
		},
		{
			"id": "AIME-0609",
			"name": "Cyan 17",
			"family": "Cyan",
			"hex": "#004656",
			"coords": [
				.365,
				.07300000000000001,
				220
			]
		},
		{
			"id": "AIME-0610",
			"name": "Cyan 18",
			"family": "Cyan",
			"hex": "#004658",
			"coords": [
				.365,
				.08499999999999999,
				223
			]
		},
		{
			"id": "AIME-0611",
			"name": "Cyan 19",
			"family": "Cyan",
			"hex": "#004655",
			"coords": [
				.365,
				.097,
				217
			]
		},
		{
			"id": "AIME-0612",
			"name": "Cyan 20",
			"family": "Cyan",
			"hex": "#004657",
			"coords": [
				.3653,
				.10900000000000001,
				220.71
			]
		},
		{
			"id": "AIME-0613",
			"name": "Cyan 21",
			"family": "Cyan",
			"hex": "#004659",
			"coords": [
				.3653,
				.121,
				223.71
			]
		},
		{
			"id": "AIME-0614",
			"name": "Cyan 22",
			"family": "Cyan",
			"hex": "#00465A",
			"coords": [
				.3677000000000002,
				.133,
				223.39000000000007
			]
		},
		{
			"id": "AIME-0615",
			"name": "Cyan 23",
			"family": "Cyan",
			"hex": "#00465B",
			"coords": [
				.36740000000000017,
				.145,
				225.68000000000006
			]
		},
		{
			"id": "AIME-0616",
			"name": "Cyan 24",
			"family": "Cyan",
			"hex": "#00465C",
			"coords": [
				.3668000000000001,
				.157,
				227.26000000000005
			]
		},
		{
			"id": "AIME-0617",
			"name": "Cyan 25",
			"family": "Cyan",
			"hex": "#495C61",
			"coords": [
				.46,
				.025,
				217
			]
		},
		{
			"id": "AIME-0618",
			"name": "Cyan 26",
			"family": "Cyan",
			"hex": "#415D66",
			"coords": [
				.46,
				.037000000000000005,
				220
			]
		},
		{
			"id": "AIME-0619",
			"name": "Cyan 27",
			"family": "Cyan",
			"hex": "#385E6C",
			"coords": [
				.46,
				.049,
				223
			]
		},
		{
			"id": "AIME-0620",
			"name": "Cyan 28",
			"family": "Cyan",
			"hex": "#2A606E",
			"coords": [
				.46,
				.061000000000000006,
				217
			]
		},
		{
			"id": "AIME-0621",
			"name": "Cyan 29",
			"family": "Cyan",
			"hex": "#1C6174",
			"coords": [
				.46,
				.07300000000000001,
				220
			]
		},
		{
			"id": "AIME-0622",
			"name": "Cyan 30",
			"family": "Cyan",
			"hex": "#02627A",
			"coords": [
				.46,
				.08499999999999999,
				223
			]
		},
		{
			"id": "AIME-0623",
			"name": "Cyan 31",
			"family": "Cyan",
			"hex": "#006376",
			"coords": [
				.46,
				.097,
				217
			]
		},
		{
			"id": "AIME-0624",
			"name": "Cyan 32",
			"family": "Cyan",
			"hex": "#006278",
			"coords": [
				.46,
				.10900000000000001,
				220
			]
		},
		{
			"id": "AIME-0625",
			"name": "Cyan 33",
			"family": "Cyan",
			"hex": "#00627B",
			"coords": [
				.46,
				.121,
				223
			]
		},
		{
			"id": "AIME-0626",
			"name": "Cyan 34",
			"family": "Cyan",
			"hex": "#006377",
			"coords": [
				.46060000000000006,
				.133,
				218.42000000000002
			]
		},
		{
			"id": "AIME-0627",
			"name": "Cyan 35",
			"family": "Cyan",
			"hex": "#006279",
			"coords": [
				.46030000000000004,
				.145,
				220.71
			]
		},
		{
			"id": "AIME-0628",
			"name": "Cyan 36",
			"family": "Cyan",
			"hex": "#00627C",
			"coords": [
				.46060000000000006,
				.157,
				224.42000000000002
			]
		},
		{
			"id": "AIME-0629",
			"name": "Cyan 37",
			"family": "Cyan",
			"hex": "#63777D",
			"coords": [
				.555,
				.025,
				217
			]
		},
		{
			"id": "AIME-0630",
			"name": "Cyan 38",
			"family": "Cyan",
			"hex": "#5B7882",
			"coords": [
				.555,
				.037000000000000005,
				220
			]
		},
		{
			"id": "AIME-0631",
			"name": "Cyan 39",
			"family": "Cyan",
			"hex": "#537A88",
			"coords": [
				.555,
				.049,
				223
			]
		},
		{
			"id": "AIME-0632",
			"name": "Cyan 40",
			"family": "Cyan",
			"hex": "#477C8A",
			"coords": [
				.555,
				.061000000000000006,
				217
			]
		},
		{
			"id": "AIME-0633",
			"name": "Cyan 41",
			"family": "Cyan",
			"hex": "#3B7D91",
			"coords": [
				.555,
				.07300000000000001,
				220
			]
		},
		{
			"id": "AIME-0634",
			"name": "Cyan 42",
			"family": "Cyan",
			"hex": "#2F7E97",
			"coords": [
				.555,
				.08499999999999999,
				223
			]
		},
		{
			"id": "AIME-0635",
			"name": "Cyan 43",
			"family": "Cyan",
			"hex": "#0B8098",
			"coords": [
				.555,
				.097,
				217
			]
		},
		{
			"id": "AIME-0636",
			"name": "Cyan 44",
			"family": "Cyan",
			"hex": "#00809C",
			"coords": [
				.555,
				.10900000000000001,
				220
			]
		},
		{
			"id": "AIME-0637",
			"name": "Cyan 45",
			"family": "Cyan",
			"hex": "#007F9F",
			"coords": [
				.555,
				.121,
				223
			]
		},
		{
			"id": "AIME-0638",
			"name": "Cyan 46",
			"family": "Cyan",
			"hex": "#008199",
			"coords": [
				.555,
				.133,
				217
			]
		},
		{
			"id": "AIME-0639",
			"name": "Cyan 47",
			"family": "Cyan",
			"hex": "#00809D",
			"coords": [
				.5553,
				.145,
				220.71
			]
		},
		{
			"id": "AIME-0640",
			"name": "Cyan 48",
			"family": "Cyan",
			"hex": "#007FA0",
			"coords": [
				.5553,
				.157,
				223.71
			]
		},
		{
			"id": "AIME-0641",
			"name": "Cyan 49",
			"family": "Cyan",
			"hex": "#7F9399",
			"coords": [
				.65,
				.025,
				217
			]
		},
		{
			"id": "AIME-0642",
			"name": "Cyan 50",
			"family": "Cyan",
			"hex": "#77959F",
			"coords": [
				.65,
				.037000000000000005,
				220
			]
		},
		{
			"id": "AIME-0643",
			"name": "Cyan 51",
			"family": "Cyan",
			"hex": "#6E96A5",
			"coords": [
				.65,
				.049,
				223
			]
		},
		{
			"id": "AIME-0644",
			"name": "Cyan 52",
			"family": "Cyan",
			"hex": "#6399A8",
			"coords": [
				.65,
				.061000000000000006,
				217
			]
		},
		{
			"id": "AIME-0645",
			"name": "Cyan 53",
			"family": "Cyan",
			"hex": "#599AAE",
			"coords": [
				.65,
				.07300000000000001,
				220
			]
		},
		{
			"id": "AIME-0646",
			"name": "Cyan 54",
			"family": "Cyan",
			"hex": "#4E9BB5",
			"coords": [
				.65,
				.08499999999999999,
				223
			]
		},
		{
			"id": "AIME-0647",
			"name": "Cyan 55",
			"family": "Cyan",
			"hex": "#3A9DB6",
			"coords": [
				.65,
				.097,
				217
			]
		},
		{
			"id": "AIME-0648",
			"name": "Cyan 56",
			"family": "Cyan",
			"hex": "#279EBD",
			"coords": [
				.65,
				.10900000000000001,
				220
			]
		},
		{
			"id": "AIME-0649",
			"name": "Cyan 57",
			"family": "Cyan",
			"hex": "#009EC5",
			"coords": [
				.65,
				.121,
				223
			]
		},
		{
			"id": "AIME-0650",
			"name": "Cyan 58",
			"family": "Cyan",
			"hex": "#00A0BD",
			"coords": [
				.65,
				.133,
				217
			]
		},
		{
			"id": "AIME-0651",
			"name": "Cyan 59",
			"family": "Cyan",
			"hex": "#009FC1",
			"coords": [
				.65,
				.145,
				220
			]
		},
		{
			"id": "AIME-0652",
			"name": "Cyan 60",
			"family": "Cyan",
			"hex": "#009EC6",
			"coords": [
				.6503,
				.157,
				223.71
			]
		},
		{
			"id": "AIME-0653",
			"name": "Cyan 61",
			"family": "Cyan",
			"hex": "#9CB1B7",
			"coords": [
				.745,
				.025,
				217
			]
		},
		{
			"id": "AIME-0654",
			"name": "Cyan 62",
			"family": "Cyan",
			"hex": "#93B2BD",
			"coords": [
				.745,
				.037000000000000005,
				220
			]
		},
		{
			"id": "AIME-0655",
			"name": "Cyan 63",
			"family": "Cyan",
			"hex": "#8BB4C3",
			"coords": [
				.745,
				.049,
				223
			]
		},
		{
			"id": "AIME-0656",
			"name": "Cyan 64",
			"family": "Cyan",
			"hex": "#80B6C6",
			"coords": [
				.745,
				.061000000000000006,
				217
			]
		},
		{
			"id": "AIME-0657",
			"name": "Cyan 65",
			"family": "Cyan",
			"hex": "#76B8CC",
			"coords": [
				.745,
				.07300000000000001,
				220
			]
		},
		{
			"id": "AIME-0658",
			"name": "Cyan 66",
			"family": "Cyan",
			"hex": "#6CB9D4",
			"coords": [
				.745,
				.08499999999999999,
				223
			]
		},
		{
			"id": "AIME-0659",
			"name": "Cyan 67",
			"family": "Cyan",
			"hex": "#5BBCD4",
			"coords": [
				.745,
				.097,
				217
			]
		},
		{
			"id": "AIME-0660",
			"name": "Cyan 68",
			"family": "Cyan",
			"hex": "#4EBCDC",
			"coords": [
				.745,
				.10900000000000001,
				220
			]
		},
		{
			"id": "AIME-0661",
			"name": "Cyan 69",
			"family": "Cyan",
			"hex": "#3EBDE4",
			"coords": [
				.745,
				.121,
				223
			]
		},
		{
			"id": "AIME-0662",
			"name": "Cyan 70",
			"family": "Cyan",
			"hex": "#01C0E3",
			"coords": [
				.745,
				.133,
				217
			]
		},
		{
			"id": "AIME-0663",
			"name": "Cyan 71",
			"family": "Cyan",
			"hex": "#00BFE7",
			"coords": [
				.745,
				.145,
				220
			]
		},
		{
			"id": "AIME-0664",
			"name": "Cyan 72",
			"family": "Cyan",
			"hex": "#00BEEC",
			"coords": [
				.745,
				.157,
				223
			]
		},
		{
			"id": "AIME-0665",
			"name": "Cyan 73",
			"family": "Cyan",
			"hex": "#B9CFD5",
			"coords": [
				.8400000000000001,
				.025,
				217
			]
		},
		{
			"id": "AIME-0666",
			"name": "Cyan 74",
			"family": "Cyan",
			"hex": "#B1D1DB",
			"coords": [
				.8400000000000001,
				.037000000000000005,
				220
			]
		},
		{
			"id": "AIME-0667",
			"name": "Cyan 75",
			"family": "Cyan",
			"hex": "#A9D2E2",
			"coords": [
				.8400000000000001,
				.049,
				223
			]
		},
		{
			"id": "AIME-0668",
			"name": "Cyan 76",
			"family": "Cyan",
			"hex": "#9DD5E5",
			"coords": [
				.8400000000000001,
				.061000000000000006,
				217
			]
		},
		{
			"id": "AIME-0669",
			"name": "Cyan 77",
			"family": "Cyan",
			"hex": "#94D6EC",
			"coords": [
				.8400000000000001,
				.07300000000000001,
				220
			]
		},
		{
			"id": "AIME-0670",
			"name": "Cyan 78",
			"family": "Cyan",
			"hex": "#8BD7F3",
			"coords": [
				.8400000000000001,
				.08499999999999999,
				223
			]
		},
		{
			"id": "AIME-0671",
			"name": "Cyan 79",
			"family": "Cyan",
			"hex": "#7BDAF4",
			"coords": [
				.8400000000000001,
				.097,
				217
			]
		},
		{
			"id": "AIME-0672",
			"name": "Cyan 80",
			"family": "Cyan",
			"hex": "#6FDBFC",
			"coords": [
				.8400000000000001,
				.10900000000000001,
				220
			]
		},
		{
			"id": "AIME-0673",
			"name": "Cyan 81",
			"family": "Cyan",
			"hex": "#70DAFF",
			"coords": [
				.8400000000000001,
				.121,
				223
			]
		},
		{
			"id": "AIME-0674",
			"name": "Cyan 82",
			"family": "Cyan",
			"hex": "#57DEFF",
			"coords": [
				.8400000000000001,
				.133,
				217
			]
		},
		{
			"id": "AIME-0675",
			"name": "Cyan 83",
			"family": "Cyan",
			"hex": "#65DCFF",
			"coords": [
				.8400000000000001,
				.145,
				220
			]
		},
		{
			"id": "AIME-0676",
			"name": "Cyan 84",
			"family": "Cyan",
			"hex": "#73DAFF",
			"coords": [
				.8403,
				.157,
				223.71
			]
		},
		{
			"id": "AIME-0677",
			"name": "Bleu 1",
			"family": "Bleu",
			"hex": "#1E2732",
			"coords": [
				.27,
				.025,
				252
			]
		},
		{
			"id": "AIME-0678",
			"name": "Bleu 2",
			"family": "Bleu",
			"hex": "#1A2738",
			"coords": [
				.27,
				.037000000000000005,
				255
			]
		},
		{
			"id": "AIME-0679",
			"name": "Bleu 3",
			"family": "Bleu",
			"hex": "#17273E",
			"coords": [
				.27,
				.049,
				258
			]
		},
		{
			"id": "AIME-0680",
			"name": "Bleu 4",
			"family": "Bleu",
			"hex": "#0D2743",
			"coords": [
				.27,
				.061000000000000006,
				252
			]
		},
		{
			"id": "AIME-0681",
			"name": "Bleu 5",
			"family": "Bleu",
			"hex": "#092649",
			"coords": [
				.27,
				.07300000000000001,
				255
			]
		},
		{
			"id": "AIME-0682",
			"name": "Bleu 6",
			"family": "Bleu",
			"hex": "#07254F",
			"coords": [
				.27,
				.08499999999999999,
				258
			]
		},
		{
			"id": "AIME-0683",
			"name": "Bleu 7",
			"family": "Bleu",
			"hex": "#00274C",
			"coords": [
				.27,
				.097,
				252
			]
		},
		{
			"id": "AIME-0684",
			"name": "Bleu 8",
			"family": "Bleu",
			"hex": "#002550",
			"coords": [
				.27,
				.10900000000000001,
				255
			]
		},
		{
			"id": "AIME-0685",
			"name": "Bleu 9",
			"family": "Bleu",
			"hex": "#002356",
			"coords": [
				.27,
				.121,
				258
			]
		},
		{
			"id": "AIME-0686",
			"name": "Bleu 10",
			"family": "Bleu",
			"hex": "#00264D",
			"coords": [
				.27030000000000004,
				.133,
				252.71
			]
		},
		{
			"id": "AIME-0687",
			"name": "Bleu 11",
			"family": "Bleu",
			"hex": "#002552",
			"coords": [
				.27030000000000004,
				.145,
				255.71
			]
		},
		{
			"id": "AIME-0688",
			"name": "Bleu 12",
			"family": "Bleu",
			"hex": "#002357",
			"coords": [
				.27030000000000004,
				.157,
				258.71
			]
		},
		{
			"id": "AIME-0689",
			"name": "Bleu 13",
			"family": "Bleu",
			"hex": "#353F4B",
			"coords": [
				.365,
				.025,
				252
			]
		},
		{
			"id": "AIME-0690",
			"name": "Bleu 14",
			"family": "Bleu",
			"hex": "#313F52",
			"coords": [
				.365,
				.037000000000000005,
				255
			]
		},
		{
			"id": "AIME-0691",
			"name": "Bleu 15",
			"family": "Bleu",
			"hex": "#2E3F58",
			"coords": [
				.365,
				.049,
				258
			]
		},
		{
			"id": "AIME-0692",
			"name": "Bleu 16",
			"family": "Bleu",
			"hex": "#25405E",
			"coords": [
				.365,
				.061000000000000006,
				252
			]
		},
		{
			"id": "AIME-0693",
			"name": "Bleu 17",
			"family": "Bleu",
			"hex": "#223F64",
			"coords": [
				.365,
				.07300000000000001,
				255
			]
		},
		{
			"id": "AIME-0694",
			"name": "Bleu 18",
			"family": "Bleu",
			"hex": "#203E6A",
			"coords": [
				.365,
				.08499999999999999,
				258
			]
		},
		{
			"id": "AIME-0695",
			"name": "Bleu 19",
			"family": "Bleu",
			"hex": "#0E3F6F",
			"coords": [
				.365,
				.097,
				252
			]
		},
		{
			"id": "AIME-0696",
			"name": "Bleu 20",
			"family": "Bleu",
			"hex": "#0B3E76",
			"coords": [
				.365,
				.10900000000000001,
				255
			]
		},
		{
			"id": "AIME-0697",
			"name": "Bleu 21",
			"family": "Bleu",
			"hex": "#0C3C7C",
			"coords": [
				.365,
				.121,
				258
			]
		},
		{
			"id": "AIME-0698",
			"name": "Bleu 22",
			"family": "Bleu",
			"hex": "#003F75",
			"coords": [
				.365,
				.133,
				252
			]
		},
		{
			"id": "AIME-0699",
			"name": "Bleu 23",
			"family": "Bleu",
			"hex": "#003D7B",
			"coords": [
				.365,
				.145,
				255
			]
		},
		{
			"id": "AIME-0700",
			"name": "Bleu 24",
			"family": "Bleu",
			"hex": "#003A83",
			"coords": [
				.365,
				.157,
				258
			]
		},
		{
			"id": "AIME-0701",
			"name": "Bleu 25",
			"family": "Bleu",
			"hex": "#4E5966",
			"coords": [
				.46,
				.025,
				252
			]
		},
		{
			"id": "AIME-0702",
			"name": "Bleu 26",
			"family": "Bleu",
			"hex": "#4A596D",
			"coords": [
				.46,
				.037000000000000005,
				255
			]
		},
		{
			"id": "AIME-0703",
			"name": "Bleu 27",
			"family": "Bleu",
			"hex": "#475974",
			"coords": [
				.46,
				.049,
				258
			]
		},
		{
			"id": "AIME-0704",
			"name": "Bleu 28",
			"family": "Bleu",
			"hex": "#3E5A79",
			"coords": [
				.46,
				.061000000000000006,
				252
			]
		},
		{
			"id": "AIME-0705",
			"name": "Bleu 29",
			"family": "Bleu",
			"hex": "#3B5A80",
			"coords": [
				.46,
				.07300000000000001,
				255
			]
		},
		{
			"id": "AIME-0706",
			"name": "Bleu 30",
			"family": "Bleu",
			"hex": "#395987",
			"coords": [
				.46,
				.08499999999999999,
				258
			]
		},
		{
			"id": "AIME-0707",
			"name": "Bleu 31",
			"family": "Bleu",
			"hex": "#2B5A8C",
			"coords": [
				.46,
				.097,
				252
			]
		},
		{
			"id": "AIME-0708",
			"name": "Bleu 32",
			"family": "Bleu",
			"hex": "#295993",
			"coords": [
				.46,
				.10900000000000001,
				255
			]
		},
		{
			"id": "AIME-0709",
			"name": "Bleu 33",
			"family": "Bleu",
			"hex": "#28579A",
			"coords": [
				.46,
				.121,
				258
			]
		},
		{
			"id": "AIME-0710",
			"name": "Bleu 34",
			"family": "Bleu",
			"hex": "#08599F",
			"coords": [
				.46,
				.133,
				252
			]
		},
		{
			"id": "AIME-0711",
			"name": "Bleu 35",
			"family": "Bleu",
			"hex": "#0A56A6",
			"coords": [
				.46,
				.145,
				255
			]
		},
		{
			"id": "AIME-0712",
			"name": "Bleu 36",
			"family": "Bleu",
			"hex": "#1054AD",
			"coords": [
				.46,
				.157,
				258
			]
		},
		{
			"id": "AIME-0713",
			"name": "Bleu 37",
			"family": "Bleu",
			"hex": "#697482",
			"coords": [
				.555,
				.025,
				252
			]
		},
		{
			"id": "AIME-0714",
			"name": "Bleu 38",
			"family": "Bleu",
			"hex": "#657489",
			"coords": [
				.555,
				.037000000000000005,
				255
			]
		},
		{
			"id": "AIME-0715",
			"name": "Bleu 39",
			"family": "Bleu",
			"hex": "#617490",
			"coords": [
				.555,
				.049,
				258
			]
		},
		{
			"id": "AIME-0716",
			"name": "Bleu 40",
			"family": "Bleu",
			"hex": "#597696",
			"coords": [
				.555,
				.061000000000000006,
				252
			]
		},
		{
			"id": "AIME-0717",
			"name": "Bleu 41",
			"family": "Bleu",
			"hex": "#56759D",
			"coords": [
				.555,
				.07300000000000001,
				255
			]
		},
		{
			"id": "AIME-0718",
			"name": "Bleu 42",
			"family": "Bleu",
			"hex": "#5374A5",
			"coords": [
				.555,
				.08499999999999999,
				258
			]
		},
		{
			"id": "AIME-0719",
			"name": "Bleu 43",
			"family": "Bleu",
			"hex": "#4676AA",
			"coords": [
				.555,
				.097,
				252
			]
		},
		{
			"id": "AIME-0720",
			"name": "Bleu 44",
			"family": "Bleu",
			"hex": "#4475B1",
			"coords": [
				.555,
				.10900000000000001,
				255
			]
		},
		{
			"id": "AIME-0721",
			"name": "Bleu 45",
			"family": "Bleu",
			"hex": "#4473B9",
			"coords": [
				.555,
				.121,
				258
			]
		},
		{
			"id": "AIME-0722",
			"name": "Bleu 46",
			"family": "Bleu",
			"hex": "#2F75BE",
			"coords": [
				.555,
				.133,
				252
			]
		},
		{
			"id": "AIME-0723",
			"name": "Bleu 47",
			"family": "Bleu",
			"hex": "#2F73C5",
			"coords": [
				.555,
				.145,
				255
			]
		},
		{
			"id": "AIME-0724",
			"name": "Bleu 48",
			"family": "Bleu",
			"hex": "#3171CD",
			"coords": [
				.555,
				.157,
				258
			]
		},
		{
			"id": "AIME-0725",
			"name": "Bleu 49",
			"family": "Bleu",
			"hex": "#85919E",
			"coords": [
				.65,
				.025,
				252
			]
		},
		{
			"id": "AIME-0726",
			"name": "Bleu 50",
			"family": "Bleu",
			"hex": "#8091A6",
			"coords": [
				.65,
				.037000000000000005,
				255
			]
		},
		{
			"id": "AIME-0727",
			"name": "Bleu 51",
			"family": "Bleu",
			"hex": "#7D91AD",
			"coords": [
				.65,
				.049,
				258
			]
		},
		{
			"id": "AIME-0728",
			"name": "Bleu 52",
			"family": "Bleu",
			"hex": "#7492B4",
			"coords": [
				.65,
				.061000000000000006,
				252
			]
		},
		{
			"id": "AIME-0729",
			"name": "Bleu 53",
			"family": "Bleu",
			"hex": "#7192BB",
			"coords": [
				.65,
				.07300000000000001,
				255
			]
		},
		{
			"id": "AIME-0730",
			"name": "Bleu 54",
			"family": "Bleu",
			"hex": "#6F91C3",
			"coords": [
				.65,
				.08499999999999999,
				258
			]
		},
		{
			"id": "AIME-0731",
			"name": "Bleu 55",
			"family": "Bleu",
			"hex": "#6293C9",
			"coords": [
				.65,
				.097,
				252
			]
		},
		{
			"id": "AIME-0732",
			"name": "Bleu 56",
			"family": "Bleu",
			"hex": "#6092D1",
			"coords": [
				.65,
				.10900000000000001,
				255
			]
		},
		{
			"id": "AIME-0733",
			"name": "Bleu 57",
			"family": "Bleu",
			"hex": "#5F90D8",
			"coords": [
				.65,
				.121,
				258
			]
		},
		{
			"id": "AIME-0734",
			"name": "Bleu 58",
			"family": "Bleu",
			"hex": "#4D92DD",
			"coords": [
				.65,
				.133,
				252
			]
		},
		{
			"id": "AIME-0735",
			"name": "Bleu 59",
			"family": "Bleu",
			"hex": "#4C91E5",
			"coords": [
				.65,
				.145,
				255
			]
		},
		{
			"id": "AIME-0736",
			"name": "Bleu 60",
			"family": "Bleu",
			"hex": "#4E8EED",
			"coords": [
				.65,
				.157,
				258
			]
		},
		{
			"id": "AIME-0737",
			"name": "Bleu 61",
			"family": "Bleu",
			"hex": "#A1AEBC",
			"coords": [
				.745,
				.025,
				252
			]
		},
		{
			"id": "AIME-0738",
			"name": "Bleu 62",
			"family": "Bleu",
			"hex": "#9DAEC4",
			"coords": [
				.745,
				.037000000000000005,
				255
			]
		},
		{
			"id": "AIME-0739",
			"name": "Bleu 63",
			"family": "Bleu",
			"hex": "#9AAECC",
			"coords": [
				.745,
				.049,
				258
			]
		},
		{
			"id": "AIME-0740",
			"name": "Bleu 64",
			"family": "Bleu",
			"hex": "#91AFD2",
			"coords": [
				.745,
				.061000000000000006,
				252
			]
		},
		{
			"id": "AIME-0741",
			"name": "Bleu 65",
			"family": "Bleu",
			"hex": "#8DAFDA",
			"coords": [
				.745,
				.07300000000000001,
				255
			]
		},
		{
			"id": "AIME-0742",
			"name": "Bleu 66",
			"family": "Bleu",
			"hex": "#8BAEE2",
			"coords": [
				.745,
				.08499999999999999,
				258
			]
		},
		{
			"id": "AIME-0743",
			"name": "Bleu 67",
			"family": "Bleu",
			"hex": "#7FB0E8",
			"coords": [
				.745,
				.097,
				252
			]
		},
		{
			"id": "AIME-0744",
			"name": "Bleu 68",
			"family": "Bleu",
			"hex": "#7DAFF0",
			"coords": [
				.745,
				.10900000000000001,
				255
			]
		},
		{
			"id": "AIME-0745",
			"name": "Bleu 69",
			"family": "Bleu",
			"hex": "#7BAEF8",
			"coords": [
				.745,
				.121,
				258
			]
		},
		{
			"id": "AIME-0746",
			"name": "Bleu 70",
			"family": "Bleu",
			"hex": "#6AB1FE",
			"coords": [
				.745,
				.133,
				252
			]
		},
		{
			"id": "AIME-0747",
			"name": "Bleu 71",
			"family": "Bleu",
			"hex": "#70AFFF",
			"coords": [
				.745,
				.145,
				255
			]
		},
		{
			"id": "AIME-0748",
			"name": "Bleu 72",
			"family": "Bleu",
			"hex": "#76AEFF",
			"coords": [
				.745,
				.157,
				258
			]
		},
		{
			"id": "AIME-0749",
			"name": "Bleu 73",
			"family": "Bleu",
			"hex": "#BFCCDB",
			"coords": [
				.8400000000000001,
				.025,
				252
			]
		},
		{
			"id": "AIME-0750",
			"name": "Bleu 74",
			"family": "Bleu",
			"hex": "#BBCCE3",
			"coords": [
				.8400000000000001,
				.037000000000000005,
				255
			]
		},
		{
			"id": "AIME-0751",
			"name": "Bleu 75",
			"family": "Bleu",
			"hex": "#B7CCEB",
			"coords": [
				.8400000000000001,
				.049,
				258
			]
		},
		{
			"id": "AIME-0752",
			"name": "Bleu 76",
			"family": "Bleu",
			"hex": "#AECEF2",
			"coords": [
				.8400000000000001,
				.061000000000000006,
				252
			]
		},
		{
			"id": "AIME-0753",
			"name": "Bleu 77",
			"family": "Bleu",
			"hex": "#ABCDFA",
			"coords": [
				.8400000000000001,
				.07300000000000001,
				255
			]
		},
		{
			"id": "AIME-0754",
			"name": "Bleu 78",
			"family": "Bleu",
			"hex": "#ABCDFF",
			"coords": [
				.8400000000000001,
				.08499999999999999,
				258
			]
		},
		{
			"id": "AIME-0755",
			"name": "Bleu 79",
			"family": "Bleu",
			"hex": "#A4CFFF",
			"coords": [
				.8400000000000001,
				.097,
				252
			]
		},
		{
			"id": "AIME-0756",
			"name": "Bleu 80",
			"family": "Bleu",
			"hex": "#A7CEFF",
			"coords": [
				.8400000000000001,
				.10900000000000001,
				255
			]
		},
		{
			"id": "AIME-0757",
			"name": "Bleu 81",
			"family": "Bleu",
			"hex": "#ACCCFF",
			"coords": [
				.8406,
				.121,
				259.41999999999996
			]
		},
		{
			"id": "AIME-0758",
			"name": "Bleu 82",
			"family": "Bleu",
			"hex": "#A5CEFF",
			"coords": [
				.8403,
				.133,
				252.71
			]
		},
		{
			"id": "AIME-0759",
			"name": "Bleu 83",
			"family": "Bleu",
			"hex": "#A8CDFF",
			"coords": [
				.8403,
				.145,
				255.71
			]
		},
		{
			"id": "AIME-0760",
			"name": "Bleu 84",
			"family": "Bleu",
			"hex": "#ADCCFF",
			"coords": [
				.8409,
				.157,
				260.12999999999994
			]
		},
		{
			"id": "AIME-0761",
			"name": "Indigo 1",
			"family": "Indigo",
			"hex": "#232533",
			"coords": [
				.27,
				.025,
				277
			]
		},
		{
			"id": "AIME-0762",
			"name": "Indigo 2",
			"family": "Indigo",
			"hex": "#232438",
			"coords": [
				.27,
				.037000000000000005,
				280
			]
		},
		{
			"id": "AIME-0763",
			"name": "Indigo 3",
			"family": "Indigo",
			"hex": "#23233E",
			"coords": [
				.27,
				.049,
				283
			]
		},
		{
			"id": "AIME-0764",
			"name": "Indigo 4",
			"family": "Indigo",
			"hex": "#1F2344",
			"coords": [
				.27,
				.061000000000000006,
				277
			]
		},
		{
			"id": "AIME-0765",
			"name": "Indigo 5",
			"family": "Indigo",
			"hex": "#202149",
			"coords": [
				.27,
				.07300000000000001,
				280
			]
		},
		{
			"id": "AIME-0766",
			"name": "Indigo 6",
			"family": "Indigo",
			"hex": "#221E4E",
			"coords": [
				.27,
				.08499999999999999,
				283
			]
		},
		{
			"id": "AIME-0767",
			"name": "Indigo 7",
			"family": "Indigo",
			"hex": "#1D1E54",
			"coords": [
				.27,
				.097,
				277
			]
		},
		{
			"id": "AIME-0768",
			"name": "Indigo 8",
			"family": "Indigo",
			"hex": "#1F1A59",
			"coords": [
				.27,
				.10900000000000001,
				280
			]
		},
		{
			"id": "AIME-0769",
			"name": "Indigo 9",
			"family": "Indigo",
			"hex": "#23155E",
			"coords": [
				.27,
				.121,
				283
			]
		},
		{
			"id": "AIME-0770",
			"name": "Indigo 10",
			"family": "Indigo",
			"hex": "#1C1465",
			"coords": [
				.27,
				.133,
				277
			]
		},
		{
			"id": "AIME-0771",
			"name": "Indigo 11",
			"family": "Indigo",
			"hex": "#200D6A",
			"coords": [
				.27,
				.145,
				280
			]
		},
		{
			"id": "AIME-0772",
			"name": "Indigo 12",
			"family": "Indigo",
			"hex": "#24026E",
			"coords": [
				.27,
				.157,
				283
			]
		},
		{
			"id": "AIME-0773",
			"name": "Indigo 13",
			"family": "Indigo",
			"hex": "#3B3D4C",
			"coords": [
				.365,
				.025,
				277
			]
		},
		{
			"id": "AIME-0774",
			"name": "Indigo 14",
			"family": "Indigo",
			"hex": "#3A3C52",
			"coords": [
				.365,
				.037000000000000005,
				280
			]
		},
		{
			"id": "AIME-0775",
			"name": "Indigo 15",
			"family": "Indigo",
			"hex": "#3B3B58",
			"coords": [
				.365,
				.049,
				283
			]
		},
		{
			"id": "AIME-0776",
			"name": "Indigo 16",
			"family": "Indigo",
			"hex": "#363B5E",
			"coords": [
				.365,
				.061000000000000006,
				277
			]
		},
		{
			"id": "AIME-0777",
			"name": "Indigo 17",
			"family": "Indigo",
			"hex": "#373964",
			"coords": [
				.365,
				.07300000000000001,
				280
			]
		},
		{
			"id": "AIME-0778",
			"name": "Indigo 18",
			"family": "Indigo",
			"hex": "#393769",
			"coords": [
				.365,
				.08499999999999999,
				283
			]
		},
		{
			"id": "AIME-0779",
			"name": "Indigo 19",
			"family": "Indigo",
			"hex": "#333770",
			"coords": [
				.365,
				.097,
				277
			]
		},
		{
			"id": "AIME-0780",
			"name": "Indigo 20",
			"family": "Indigo",
			"hex": "#353476",
			"coords": [
				.365,
				.10900000000000001,
				280
			]
		},
		{
			"id": "AIME-0781",
			"name": "Indigo 21",
			"family": "Indigo",
			"hex": "#38317B",
			"coords": [
				.365,
				.121,
				283
			]
		},
		{
			"id": "AIME-0782",
			"name": "Indigo 22",
			"family": "Indigo",
			"hex": "#303182",
			"coords": [
				.365,
				.133,
				277
			]
		},
		{
			"id": "AIME-0783",
			"name": "Indigo 23",
			"family": "Indigo",
			"hex": "#342D87",
			"coords": [
				.365,
				.145,
				280
			]
		},
		{
			"id": "AIME-0784",
			"name": "Indigo 24",
			"family": "Indigo",
			"hex": "#39288C",
			"coords": [
				.365,
				.157,
				283
			]
		},
		{
			"id": "AIME-0785",
			"name": "Indigo 25",
			"family": "Indigo",
			"hex": "#545766",
			"coords": [
				.46,
				.025,
				277
			]
		},
		{
			"id": "AIME-0786",
			"name": "Indigo 26",
			"family": "Indigo",
			"hex": "#54566D",
			"coords": [
				.46,
				.037000000000000005,
				280
			]
		},
		{
			"id": "AIME-0787",
			"name": "Indigo 27",
			"family": "Indigo",
			"hex": "#545573",
			"coords": [
				.46,
				.049,
				283
			]
		},
		{
			"id": "AIME-0788",
			"name": "Indigo 28",
			"family": "Indigo",
			"hex": "#4F557A",
			"coords": [
				.46,
				.061000000000000006,
				277
			]
		},
		{
			"id": "AIME-0789",
			"name": "Indigo 29",
			"family": "Indigo",
			"hex": "#505380",
			"coords": [
				.46,
				.07300000000000001,
				280
			]
		},
		{
			"id": "AIME-0790",
			"name": "Indigo 30",
			"family": "Indigo",
			"hex": "#525186",
			"coords": [
				.46,
				.08499999999999999,
				283
			]
		},
		{
			"id": "AIME-0791",
			"name": "Indigo 31",
			"family": "Indigo",
			"hex": "#4B528D",
			"coords": [
				.46,
				.097,
				277
			]
		},
		{
			"id": "AIME-0792",
			"name": "Indigo 32",
			"family": "Indigo",
			"hex": "#4D4F93",
			"coords": [
				.46,
				.10900000000000001,
				280
			]
		},
		{
			"id": "AIME-0793",
			"name": "Indigo 33",
			"family": "Indigo",
			"hex": "#504C99",
			"coords": [
				.46,
				.121,
				283
			]
		},
		{
			"id": "AIME-0794",
			"name": "Indigo 34",
			"family": "Indigo",
			"hex": "#474DA0",
			"coords": [
				.46,
				.133,
				277
			]
		},
		{
			"id": "AIME-0795",
			"name": "Indigo 35",
			"family": "Indigo",
			"hex": "#4B49A6",
			"coords": [
				.46,
				.145,
				280
			]
		},
		{
			"id": "AIME-0796",
			"name": "Indigo 36",
			"family": "Indigo",
			"hex": "#5045AB",
			"coords": [
				.46,
				.157,
				283
			]
		},
		{
			"id": "AIME-0797",
			"name": "Indigo 37",
			"family": "Indigo",
			"hex": "#6F7282",
			"coords": [
				.555,
				.025,
				277
			]
		},
		{
			"id": "AIME-0798",
			"name": "Indigo 38",
			"family": "Indigo",
			"hex": "#6E7189",
			"coords": [
				.555,
				.037000000000000005,
				280
			]
		},
		{
			"id": "AIME-0799",
			"name": "Indigo 39",
			"family": "Indigo",
			"hex": "#6F708F",
			"coords": [
				.555,
				.049,
				283
			]
		},
		{
			"id": "AIME-0800",
			"name": "Indigo 40",
			"family": "Indigo",
			"hex": "#6A7097",
			"coords": [
				.555,
				.061000000000000006,
				277
			]
		},
		{
			"id": "AIME-0801",
			"name": "Indigo 41",
			"family": "Indigo",
			"hex": "#6A6E9D",
			"coords": [
				.555,
				.07300000000000001,
				280
			]
		},
		{
			"id": "AIME-0802",
			"name": "Indigo 42",
			"family": "Indigo",
			"hex": "#6C6CA3",
			"coords": [
				.555,
				.08499999999999999,
				283
			]
		},
		{
			"id": "AIME-0803",
			"name": "Indigo 43",
			"family": "Indigo",
			"hex": "#656DAB",
			"coords": [
				.555,
				.097,
				277
			]
		},
		{
			"id": "AIME-0804",
			"name": "Indigo 44",
			"family": "Indigo",
			"hex": "#676BB1",
			"coords": [
				.555,
				.10900000000000001,
				280
			]
		},
		{
			"id": "AIME-0805",
			"name": "Indigo 45",
			"family": "Indigo",
			"hex": "#6A68B7",
			"coords": [
				.555,
				.121,
				283
			]
		},
		{
			"id": "AIME-0806",
			"name": "Indigo 46",
			"family": "Indigo",
			"hex": "#6169BF",
			"coords": [
				.555,
				.133,
				277
			]
		},
		{
			"id": "AIME-0807",
			"name": "Indigo 47",
			"family": "Indigo",
			"hex": "#6466C5",
			"coords": [
				.555,
				.145,
				280
			]
		},
		{
			"id": "AIME-0808",
			"name": "Indigo 48",
			"family": "Indigo",
			"hex": "#6962CA",
			"coords": [
				.555,
				.157,
				283
			]
		},
		{
			"id": "AIME-0809",
			"name": "Indigo 49",
			"family": "Indigo",
			"hex": "#8B8E9F",
			"coords": [
				.65,
				.025,
				277
			]
		},
		{
			"id": "AIME-0810",
			"name": "Indigo 50",
			"family": "Indigo",
			"hex": "#8A8DA6",
			"coords": [
				.65,
				.037000000000000005,
				280
			]
		},
		{
			"id": "AIME-0811",
			"name": "Indigo 51",
			"family": "Indigo",
			"hex": "#8A8CAD",
			"coords": [
				.65,
				.049,
				283
			]
		},
		{
			"id": "AIME-0812",
			"name": "Indigo 52",
			"family": "Indigo",
			"hex": "#858CB5",
			"coords": [
				.65,
				.061000000000000006,
				277
			]
		},
		{
			"id": "AIME-0813",
			"name": "Indigo 53",
			"family": "Indigo",
			"hex": "#868BBB",
			"coords": [
				.65,
				.07300000000000001,
				280
			]
		},
		{
			"id": "AIME-0814",
			"name": "Indigo 54",
			"family": "Indigo",
			"hex": "#8889C2",
			"coords": [
				.65,
				.08499999999999999,
				283
			]
		},
		{
			"id": "AIME-0815",
			"name": "Indigo 55",
			"family": "Indigo",
			"hex": "#8089CA",
			"coords": [
				.65,
				.097,
				277
			]
		},
		{
			"id": "AIME-0816",
			"name": "Indigo 56",
			"family": "Indigo",
			"hex": "#8287D0",
			"coords": [
				.65,
				.10900000000000001,
				280
			]
		},
		{
			"id": "AIME-0817",
			"name": "Indigo 57",
			"family": "Indigo",
			"hex": "#8584D6",
			"coords": [
				.65,
				.121,
				283
			]
		},
		{
			"id": "AIME-0818",
			"name": "Indigo 58",
			"family": "Indigo",
			"hex": "#7B86DF",
			"coords": [
				.65,
				.133,
				277
			]
		},
		{
			"id": "AIME-0819",
			"name": "Indigo 59",
			"family": "Indigo",
			"hex": "#7F83E5",
			"coords": [
				.65,
				.145,
				280
			]
		},
		{
			"id": "AIME-0820",
			"name": "Indigo 60",
			"family": "Indigo",
			"hex": "#847FEB",
			"coords": [
				.65,
				.157,
				283
			]
		},
		{
			"id": "AIME-0821",
			"name": "Indigo 61",
			"family": "Indigo",
			"hex": "#A8ABBD",
			"coords": [
				.745,
				.025,
				277
			]
		},
		{
			"id": "AIME-0822",
			"name": "Indigo 62",
			"family": "Indigo",
			"hex": "#A7AAC4",
			"coords": [
				.745,
				.037000000000000005,
				280
			]
		},
		{
			"id": "AIME-0823",
			"name": "Indigo 63",
			"family": "Indigo",
			"hex": "#A7A9CB",
			"coords": [
				.745,
				.049,
				283
			]
		},
		{
			"id": "AIME-0824",
			"name": "Indigo 64",
			"family": "Indigo",
			"hex": "#A2A9D3",
			"coords": [
				.745,
				.061000000000000006,
				277
			]
		},
		{
			"id": "AIME-0825",
			"name": "Indigo 65",
			"family": "Indigo",
			"hex": "#A3A8DA",
			"coords": [
				.745,
				.07300000000000001,
				280
			]
		},
		{
			"id": "AIME-0826",
			"name": "Indigo 66",
			"family": "Indigo",
			"hex": "#A4A6E1",
			"coords": [
				.745,
				.08499999999999999,
				283
			]
		},
		{
			"id": "AIME-0827",
			"name": "Indigo 67",
			"family": "Indigo",
			"hex": "#9DA7EA",
			"coords": [
				.745,
				.097,
				277
			]
		},
		{
			"id": "AIME-0828",
			"name": "Indigo 68",
			"family": "Indigo",
			"hex": "#9FA5F0",
			"coords": [
				.745,
				.10900000000000001,
				280
			]
		},
		{
			"id": "AIME-0829",
			"name": "Indigo 69",
			"family": "Indigo",
			"hex": "#A2A2F6",
			"coords": [
				.745,
				.121,
				283
			]
		},
		{
			"id": "AIME-0830",
			"name": "Indigo 70",
			"family": "Indigo",
			"hex": "#98A4FF",
			"coords": [
				.745,
				.133,
				277
			]
		},
		{
			"id": "AIME-0831",
			"name": "Indigo 71",
			"family": "Indigo",
			"hex": "#9CA2FF",
			"coords": [
				.745,
				.145,
				280
			]
		},
		{
			"id": "AIME-0832",
			"name": "Indigo 72",
			"family": "Indigo",
			"hex": "#A1A0FF",
			"coords": [
				.745,
				.157,
				283
			]
		},
		{
			"id": "AIME-0833",
			"name": "Indigo 73",
			"family": "Indigo",
			"hex": "#C6C9DB",
			"coords": [
				.8400000000000001,
				.025,
				277
			]
		},
		{
			"id": "AIME-0834",
			"name": "Indigo 74",
			"family": "Indigo",
			"hex": "#C5C8E3",
			"coords": [
				.8400000000000001,
				.037000000000000005,
				280
			]
		},
		{
			"id": "AIME-0835",
			"name": "Indigo 75",
			"family": "Indigo",
			"hex": "#C5C7EA",
			"coords": [
				.8400000000000001,
				.049,
				283
			]
		},
		{
			"id": "AIME-0836",
			"name": "Indigo 76",
			"family": "Indigo",
			"hex": "#C0C8F3",
			"coords": [
				.8400000000000001,
				.061000000000000006,
				277
			]
		},
		{
			"id": "AIME-0837",
			"name": "Indigo 77",
			"family": "Indigo",
			"hex": "#C1C6FA",
			"coords": [
				.8400000000000001,
				.07300000000000001,
				280
			]
		},
		{
			"id": "AIME-0838",
			"name": "Indigo 78",
			"family": "Indigo",
			"hex": "#C2C4FF",
			"coords": [
				.8400000000000001,
				.08499999999999999,
				283
			]
		},
		{
			"id": "AIME-0839",
			"name": "Indigo 79",
			"family": "Indigo",
			"hex": "#BDC6FF",
			"coords": [
				.8400000000000001,
				.097,
				277
			]
		},
		{
			"id": "AIME-0840",
			"name": "Indigo 80",
			"family": "Indigo",
			"hex": "#C0C5FF",
			"coords": [
				.8400000000000001,
				.10900000000000001,
				280
			]
		},
		{
			"id": "AIME-0841",
			"name": "Indigo 81",
			"family": "Indigo",
			"hex": "#C3C4FF",
			"coords": [
				.8403,
				.121,
				283.71
			]
		},
		{
			"id": "AIME-0842",
			"name": "Indigo 82",
			"family": "Indigo",
			"hex": "#BEC6FF",
			"coords": [
				.8403,
				.133,
				277.71
			]
		},
		{
			"id": "AIME-0843",
			"name": "Indigo 83",
			"family": "Indigo",
			"hex": "#C1C5FF",
			"coords": [
				.8406,
				.145,
				281.41999999999996
			]
		},
		{
			"id": "AIME-0844",
			"name": "Indigo 84",
			"family": "Indigo",
			"hex": "#C4C4FF",
			"coords": [
				.8406,
				.157,
				284.41999999999996
			]
		},
		{
			"id": "AIME-0845",
			"name": "Violet 1",
			"family": "Violet",
			"hex": "#292431",
			"coords": [
				.27,
				.025,
				302
			]
		},
		{
			"id": "AIME-0846",
			"name": "Violet 2",
			"family": "Violet",
			"hex": "#2B2235",
			"coords": [
				.27,
				.037000000000000005,
				305
			]
		},
		{
			"id": "AIME-0847",
			"name": "Violet 3",
			"family": "Violet",
			"hex": "#2D2039",
			"coords": [
				.27,
				.049,
				308
			]
		},
		{
			"id": "AIME-0848",
			"name": "Violet 4",
			"family": "Violet",
			"hex": "#2C1E3F",
			"coords": [
				.27,
				.061000000000000006,
				302
			]
		},
		{
			"id": "AIME-0849",
			"name": "Violet 5",
			"family": "Violet",
			"hex": "#2F1B43",
			"coords": [
				.27,
				.07300000000000001,
				305
			]
		},
		{
			"id": "AIME-0850",
			"name": "Violet 6",
			"family": "Violet",
			"hex": "#321846",
			"coords": [
				.27,
				.08499999999999999,
				308
			]
		},
		{
			"id": "AIME-0851",
			"name": "Violet 7",
			"family": "Violet",
			"hex": "#30164D",
			"coords": [
				.27,
				.097,
				302
			]
		},
		{
			"id": "AIME-0852",
			"name": "Violet 8",
			"family": "Violet",
			"hex": "#331150",
			"coords": [
				.27,
				.10900000000000001,
				305
			]
		},
		{
			"id": "AIME-0853",
			"name": "Violet 9",
			"family": "Violet",
			"hex": "#370A52",
			"coords": [
				.27,
				.121,
				308
			]
		},
		{
			"id": "AIME-0854",
			"name": "Violet 10",
			"family": "Violet",
			"hex": "#34065A",
			"coords": [
				.27,
				.133,
				302
			]
		},
		{
			"id": "AIME-0855",
			"name": "Violet 11",
			"family": "Violet",
			"hex": "#37005B",
			"coords": [
				.27,
				.145,
				305
			]
		},
		{
			"id": "AIME-0856",
			"name": "Violet 12",
			"family": "Violet",
			"hex": "#390058",
			"coords": [
				.27,
				.157,
				308
			]
		},
		{
			"id": "AIME-0857",
			"name": "Violet 13",
			"family": "Violet",
			"hex": "#413B4A",
			"coords": [
				.365,
				.025,
				302
			]
		},
		{
			"id": "AIME-0858",
			"name": "Violet 14",
			"family": "Violet",
			"hex": "#433A4E",
			"coords": [
				.365,
				.037000000000000005,
				305
			]
		},
		{
			"id": "AIME-0859",
			"name": "Violet 15",
			"family": "Violet",
			"hex": "#463752",
			"coords": [
				.365,
				.049,
				308
			]
		},
		{
			"id": "AIME-0860",
			"name": "Violet 16",
			"family": "Violet",
			"hex": "#443659",
			"coords": [
				.365,
				.061000000000000006,
				302
			]
		},
		{
			"id": "AIME-0861",
			"name": "Violet 17",
			"family": "Violet",
			"hex": "#47345D",
			"coords": [
				.365,
				.07300000000000001,
				305
			]
		},
		{
			"id": "AIME-0862",
			"name": "Violet 18",
			"family": "Violet",
			"hex": "#4B3161",
			"coords": [
				.365,
				.08499999999999999,
				308
			]
		},
		{
			"id": "AIME-0863",
			"name": "Violet 19",
			"family": "Violet",
			"hex": "#483068",
			"coords": [
				.365,
				.097,
				302
			]
		},
		{
			"id": "AIME-0864",
			"name": "Violet 20",
			"family": "Violet",
			"hex": "#4C2C6C",
			"coords": [
				.365,
				.10900000000000001,
				305
			]
		},
		{
			"id": "AIME-0865",
			"name": "Violet 21",
			"family": "Violet",
			"hex": "#50276E",
			"coords": [
				.365,
				.121,
				308
			]
		},
		{
			"id": "AIME-0866",
			"name": "Violet 22",
			"family": "Violet",
			"hex": "#4D2677",
			"coords": [
				.365,
				.133,
				302
			]
		},
		{
			"id": "AIME-0867",
			"name": "Violet 23",
			"family": "Violet",
			"hex": "#51207A",
			"coords": [
				.365,
				.145,
				305
			]
		},
		{
			"id": "AIME-0868",
			"name": "Violet 24",
			"family": "Violet",
			"hex": "#55197C",
			"coords": [
				.365,
				.157,
				308
			]
		},
		{
			"id": "AIME-0869",
			"name": "Violet 25",
			"family": "Violet",
			"hex": "#5A5564",
			"coords": [
				.46,
				.025,
				302
			]
		},
		{
			"id": "AIME-0870",
			"name": "Violet 26",
			"family": "Violet",
			"hex": "#5D5369",
			"coords": [
				.46,
				.037000000000000005,
				305
			]
		},
		{
			"id": "AIME-0871",
			"name": "Violet 27",
			"family": "Violet",
			"hex": "#60516D",
			"coords": [
				.46,
				.049,
				308
			]
		},
		{
			"id": "AIME-0872",
			"name": "Violet 28",
			"family": "Violet",
			"hex": "#5E5075",
			"coords": [
				.46,
				.061000000000000006,
				302
			]
		},
		{
			"id": "AIME-0873",
			"name": "Violet 29",
			"family": "Violet",
			"hex": "#614D79",
			"coords": [
				.46,
				.07300000000000001,
				305
			]
		},
		{
			"id": "AIME-0874",
			"name": "Violet 30",
			"family": "Violet",
			"hex": "#654A7C",
			"coords": [
				.46,
				.08499999999999999,
				308
			]
		},
		{
			"id": "AIME-0875",
			"name": "Violet 31",
			"family": "Violet",
			"hex": "#624A85",
			"coords": [
				.46,
				.097,
				302
			]
		},
		{
			"id": "AIME-0876",
			"name": "Violet 32",
			"family": "Violet",
			"hex": "#664688",
			"coords": [
				.46,
				.10900000000000001,
				305
			]
		},
		{
			"id": "AIME-0877",
			"name": "Violet 33",
			"family": "Violet",
			"hex": "#6B428B",
			"coords": [
				.46,
				.121,
				308
			]
		},
		{
			"id": "AIME-0878",
			"name": "Violet 34",
			"family": "Violet",
			"hex": "#674295",
			"coords": [
				.46,
				.133,
				302
			]
		},
		{
			"id": "AIME-0879",
			"name": "Violet 35",
			"family": "Violet",
			"hex": "#6B3D97",
			"coords": [
				.46,
				.145,
				305
			]
		},
		{
			"id": "AIME-0880",
			"name": "Violet 36",
			"family": "Violet",
			"hex": "#70389A",
			"coords": [
				.46,
				.157,
				308
			]
		},
		{
			"id": "AIME-0881",
			"name": "Violet 37",
			"family": "Violet",
			"hex": "#757080",
			"coords": [
				.555,
				.025,
				302
			]
		},
		{
			"id": "AIME-0882",
			"name": "Violet 38",
			"family": "Violet",
			"hex": "#786E85",
			"coords": [
				.555,
				.037000000000000005,
				305
			]
		},
		{
			"id": "AIME-0883",
			"name": "Violet 39",
			"family": "Violet",
			"hex": "#7B6C8A",
			"coords": [
				.555,
				.049,
				308
			]
		},
		{
			"id": "AIME-0884",
			"name": "Violet 40",
			"family": "Violet",
			"hex": "#796B91",
			"coords": [
				.555,
				.061000000000000006,
				302
			]
		},
		{
			"id": "AIME-0885",
			"name": "Violet 41",
			"family": "Violet",
			"hex": "#7D6896",
			"coords": [
				.555,
				.07300000000000001,
				305
			]
		},
		{
			"id": "AIME-0886",
			"name": "Violet 42",
			"family": "Violet",
			"hex": "#816599",
			"coords": [
				.555,
				.08499999999999999,
				308
			]
		},
		{
			"id": "AIME-0887",
			"name": "Violet 43",
			"family": "Violet",
			"hex": "#7E65A2",
			"coords": [
				.555,
				.097,
				302
			]
		},
		{
			"id": "AIME-0888",
			"name": "Violet 44",
			"family": "Violet",
			"hex": "#8261A6",
			"coords": [
				.555,
				.10900000000000001,
				305
			]
		},
		{
			"id": "AIME-0889",
			"name": "Violet 45",
			"family": "Violet",
			"hex": "#875EA9",
			"coords": [
				.555,
				.121,
				308
			]
		},
		{
			"id": "AIME-0890",
			"name": "Violet 46",
			"family": "Violet",
			"hex": "#825DB3",
			"coords": [
				.555,
				.133,
				302
			]
		},
		{
			"id": "AIME-0891",
			"name": "Violet 47",
			"family": "Violet",
			"hex": "#8759B6",
			"coords": [
				.555,
				.145,
				305
			]
		},
		{
			"id": "AIME-0892",
			"name": "Violet 48",
			"family": "Violet",
			"hex": "#8D54B8",
			"coords": [
				.555,
				.157,
				308
			]
		},
		{
			"id": "AIME-0893",
			"name": "Violet 49",
			"family": "Violet",
			"hex": "#928C9C",
			"coords": [
				.65,
				.025,
				302
			]
		},
		{
			"id": "AIME-0894",
			"name": "Violet 50",
			"family": "Violet",
			"hex": "#948AA2",
			"coords": [
				.65,
				.037000000000000005,
				305
			]
		},
		{
			"id": "AIME-0895",
			"name": "Violet 51",
			"family": "Violet",
			"hex": "#9788A7",
			"coords": [
				.65,
				.049,
				308
			]
		},
		{
			"id": "AIME-0896",
			"name": "Violet 52",
			"family": "Violet",
			"hex": "#9687AF",
			"coords": [
				.65,
				.061000000000000006,
				302
			]
		},
		{
			"id": "AIME-0897",
			"name": "Violet 53",
			"family": "Violet",
			"hex": "#9984B3",
			"coords": [
				.65,
				.07300000000000001,
				305
			]
		},
		{
			"id": "AIME-0898",
			"name": "Violet 54",
			"family": "Violet",
			"hex": "#9E81B7",
			"coords": [
				.65,
				.08499999999999999,
				308
			]
		},
		{
			"id": "AIME-0899",
			"name": "Violet 55",
			"family": "Violet",
			"hex": "#9A81C1",
			"coords": [
				.65,
				.097,
				302
			]
		},
		{
			"id": "AIME-0900",
			"name": "Violet 56",
			"family": "Violet",
			"hex": "#9F7DC5",
			"coords": [
				.65,
				.10900000000000001,
				305
			]
		},
		{
			"id": "AIME-0901",
			"name": "Violet 57",
			"family": "Violet",
			"hex": "#A47AC8",
			"coords": [
				.65,
				.121,
				308
			]
		},
		{
			"id": "AIME-0902",
			"name": "Violet 58",
			"family": "Violet",
			"hex": "#9F7AD2",
			"coords": [
				.65,
				.133,
				302
			]
		},
		{
			"id": "AIME-0903",
			"name": "Violet 59",
			"family": "Violet",
			"hex": "#A476D5",
			"coords": [
				.65,
				.145,
				305
			]
		},
		{
			"id": "AIME-0904",
			"name": "Violet 60",
			"family": "Violet",
			"hex": "#AA71D8",
			"coords": [
				.65,
				.157,
				308
			]
		},
		{
			"id": "AIME-0905",
			"name": "Violet 61",
			"family": "Violet",
			"hex": "#AFA9BA",
			"coords": [
				.745,
				.025,
				302
			]
		},
		{
			"id": "AIME-0906",
			"name": "Violet 62",
			"family": "Violet",
			"hex": "#B2A7C0",
			"coords": [
				.745,
				.037000000000000005,
				305
			]
		},
		{
			"id": "AIME-0907",
			"name": "Violet 63",
			"family": "Violet",
			"hex": "#B5A5C5",
			"coords": [
				.745,
				.049,
				308
			]
		},
		{
			"id": "AIME-0908",
			"name": "Violet 64",
			"family": "Violet",
			"hex": "#B3A4CD",
			"coords": [
				.745,
				.061000000000000006,
				302
			]
		},
		{
			"id": "AIME-0909",
			"name": "Violet 65",
			"family": "Violet",
			"hex": "#B7A1D2",
			"coords": [
				.745,
				.07300000000000001,
				305
			]
		},
		{
			"id": "AIME-0910",
			"name": "Violet 66",
			"family": "Violet",
			"hex": "#BB9ED6",
			"coords": [
				.745,
				.08499999999999999,
				308
			]
		},
		{
			"id": "AIME-0911",
			"name": "Violet 67",
			"family": "Violet",
			"hex": "#B89EE0",
			"coords": [
				.745,
				.097,
				302
			]
		},
		{
			"id": "AIME-0912",
			"name": "Violet 68",
			"family": "Violet",
			"hex": "#BC9BE4",
			"coords": [
				.745,
				.10900000000000001,
				305
			]
		},
		{
			"id": "AIME-0913",
			"name": "Violet 69",
			"family": "Violet",
			"hex": "#C297E7",
			"coords": [
				.745,
				.121,
				308
			]
		},
		{
			"id": "AIME-0914",
			"name": "Violet 70",
			"family": "Violet",
			"hex": "#BC97F2",
			"coords": [
				.745,
				.133,
				302
			]
		},
		{
			"id": "AIME-0915",
			"name": "Violet 71",
			"family": "Violet",
			"hex": "#C293F5",
			"coords": [
				.745,
				.145,
				305
			]
		},
		{
			"id": "AIME-0916",
			"name": "Violet 72",
			"family": "Violet",
			"hex": "#C88FF8",
			"coords": [
				.745,
				.157,
				308
			]
		},
		{
			"id": "AIME-0917",
			"name": "Violet 73",
			"family": "Violet",
			"hex": "#CDC7D9",
			"coords": [
				.8400000000000001,
				.025,
				302
			]
		},
		{
			"id": "AIME-0918",
			"name": "Violet 74",
			"family": "Violet",
			"hex": "#D0C5DE",
			"coords": [
				.8400000000000001,
				.037000000000000005,
				305
			]
		},
		{
			"id": "AIME-0919",
			"name": "Violet 75",
			"family": "Violet",
			"hex": "#D3C3E4",
			"coords": [
				.8400000000000001,
				.049,
				308
			]
		},
		{
			"id": "AIME-0920",
			"name": "Violet 76",
			"family": "Violet",
			"hex": "#D2C2EC",
			"coords": [
				.8400000000000001,
				.061000000000000006,
				302
			]
		},
		{
			"id": "AIME-0921",
			"name": "Violet 77",
			"family": "Violet",
			"hex": "#D5BFF1",
			"coords": [
				.8400000000000001,
				.07300000000000001,
				305
			]
		},
		{
			"id": "AIME-0922",
			"name": "Violet 78",
			"family": "Violet",
			"hex": "#DABCF6",
			"coords": [
				.8400000000000001,
				.08499999999999999,
				308
			]
		},
		{
			"id": "AIME-0923",
			"name": "Violet 79",
			"family": "Violet",
			"hex": "#D6BCFF",
			"coords": [
				.8400000000000001,
				.097,
				302
			]
		},
		{
			"id": "AIME-0924",
			"name": "Violet 80",
			"family": "Violet",
			"hex": "#D9BAFF",
			"coords": [
				.8400000000000001,
				.10900000000000001,
				305
			]
		},
		{
			"id": "AIME-0925",
			"name": "Violet 81",
			"family": "Violet",
			"hex": "#DDB9FF",
			"coords": [
				.8400000000000001,
				.121,
				308
			]
		},
		{
			"id": "AIME-0926",
			"name": "Violet 82",
			"family": "Violet",
			"hex": "#D7BCFF",
			"coords": [
				.8403,
				.133,
				302.71
			]
		},
		{
			"id": "AIME-0927",
			"name": "Violet 83",
			"family": "Violet",
			"hex": "#DABAFF",
			"coords": [
				.8403,
				.145,
				305.71
			]
		},
		{
			"id": "AIME-0928",
			"name": "Violet 84",
			"family": "Violet",
			"hex": "#DEB8FF",
			"coords": [
				.8403,
				.157,
				308.71
			]
		},
		{
			"id": "AIME-0929",
			"name": "Rose 1",
			"family": "Rose",
			"hex": "#2F222A",
			"coords": [
				.27,
				.025,
				342
			]
		},
		{
			"id": "AIME-0930",
			"name": "Rose 2",
			"family": "Rose",
			"hex": "#331F2B",
			"coords": [
				.27,
				.037000000000000005,
				345
			]
		},
		{
			"id": "AIME-0931",
			"name": "Rose 3",
			"family": "Rose",
			"hex": "#381C2B",
			"coords": [
				.27,
				.049,
				348
			]
		},
		{
			"id": "AIME-0932",
			"name": "Rose 4",
			"family": "Rose",
			"hex": "#3A192F",
			"coords": [
				.27,
				.061000000000000006,
				342
			]
		},
		{
			"id": "AIME-0933",
			"name": "Rose 5",
			"family": "Rose",
			"hex": "#3E152E",
			"coords": [
				.27,
				.07300000000000001,
				345
			]
		},
		{
			"id": "AIME-0934",
			"name": "Rose 6",
			"family": "Rose",
			"hex": "#42102E",
			"coords": [
				.27,
				.08499999999999999,
				348
			]
		},
		{
			"id": "AIME-0935",
			"name": "Rose 7",
			"family": "Rose",
			"hex": "#430B33",
			"coords": [
				.27,
				.097,
				342
			]
		},
		{
			"id": "AIME-0936",
			"name": "Rose 8",
			"family": "Rose",
			"hex": "#470432",
			"coords": [
				.27,
				.10900000000000001,
				345
			]
		},
		{
			"id": "AIME-0937",
			"name": "Rose 9",
			"family": "Rose",
			"hex": "#4A0030",
			"coords": [
				.27,
				.121,
				348
			]
		},
		{
			"id": "AIME-0938",
			"name": "Rose 10",
			"family": "Rose",
			"hex": "#480036",
			"coords": [
				.27,
				.133,
				342
			]
		},
		{
			"id": "AIME-0939",
			"name": "Rose 11",
			"family": "Rose",
			"hex": "#490033",
			"coords": [
				.27,
				.145,
				345
			]
		},
		{
			"id": "AIME-0940",
			"name": "Rose 12",
			"family": "Rose",
			"hex": "#4A002F",
			"coords": [
				.27030000000000004,
				.157,
				348.71
			]
		},
		{
			"id": "AIME-0941",
			"name": "Rose 13",
			"family": "Rose",
			"hex": "#483942",
			"coords": [
				.365,
				.025,
				342
			]
		},
		{
			"id": "AIME-0942",
			"name": "Rose 14",
			"family": "Rose",
			"hex": "#4D3743",
			"coords": [
				.365,
				.037000000000000005,
				345
			]
		},
		{
			"id": "AIME-0943",
			"name": "Rose 15",
			"family": "Rose",
			"hex": "#523443",
			"coords": [
				.365,
				.049,
				348
			]
		},
		{
			"id": "AIME-0944",
			"name": "Rose 16",
			"family": "Rose",
			"hex": "#543147",
			"coords": [
				.365,
				.061000000000000006,
				342
			]
		},
		{
			"id": "AIME-0945",
			"name": "Rose 17",
			"family": "Rose",
			"hex": "#592D47",
			"coords": [
				.365,
				.07300000000000001,
				345
			]
		},
		{
			"id": "AIME-0946",
			"name": "Rose 18",
			"family": "Rose",
			"hex": "#5E2946",
			"coords": [
				.365,
				.08499999999999999,
				348
			]
		},
		{
			"id": "AIME-0947",
			"name": "Rose 19",
			"family": "Rose",
			"hex": "#5F264D",
			"coords": [
				.365,
				.097,
				342
			]
		},
		{
			"id": "AIME-0948",
			"name": "Rose 20",
			"family": "Rose",
			"hex": "#64214B",
			"coords": [
				.365,
				.10900000000000001,
				345
			]
		},
		{
			"id": "AIME-0949",
			"name": "Rose 21",
			"family": "Rose",
			"hex": "#691B49",
			"coords": [
				.365,
				.121,
				348
			]
		},
		{
			"id": "AIME-0950",
			"name": "Rose 22",
			"family": "Rose",
			"hex": "#691652",
			"coords": [
				.365,
				.133,
				342
			]
		},
		{
			"id": "AIME-0951",
			"name": "Rose 23",
			"family": "Rose",
			"hex": "#6E0B4F",
			"coords": [
				.365,
				.145,
				345
			]
		},
		{
			"id": "AIME-0952",
			"name": "Rose 24",
			"family": "Rose",
			"hex": "#72004C",
			"coords": [
				.365,
				.157,
				348
			]
		},
		{
			"id": "AIME-0953",
			"name": "Rose 25",
			"family": "Rose",
			"hex": "#62535C",
			"coords": [
				.46,
				.025,
				342
			]
		},
		{
			"id": "AIME-0954",
			"name": "Rose 26",
			"family": "Rose",
			"hex": "#68505D",
			"coords": [
				.46,
				.037000000000000005,
				345
			]
		},
		{
			"id": "AIME-0955",
			"name": "Rose 27",
			"family": "Rose",
			"hex": "#6D4D5D",
			"coords": [
				.46,
				.049,
				348
			]
		},
		{
			"id": "AIME-0956",
			"name": "Rose 28",
			"family": "Rose",
			"hex": "#704A62",
			"coords": [
				.46,
				.061000000000000006,
				342
			]
		},
		{
			"id": "AIME-0957",
			"name": "Rose 29",
			"family": "Rose",
			"hex": "#754761",
			"coords": [
				.46,
				.07300000000000001,
				345
			]
		},
		{
			"id": "AIME-0958",
			"name": "Rose 30",
			"family": "Rose",
			"hex": "#7A4360",
			"coords": [
				.46,
				.08499999999999999,
				348
			]
		},
		{
			"id": "AIME-0959",
			"name": "Rose 31",
			"family": "Rose",
			"hex": "#7C4067",
			"coords": [
				.46,
				.097,
				342
			]
		},
		{
			"id": "AIME-0960",
			"name": "Rose 32",
			"family": "Rose",
			"hex": "#813C66",
			"coords": [
				.46,
				.10900000000000001,
				345
			]
		},
		{
			"id": "AIME-0961",
			"name": "Rose 33",
			"family": "Rose",
			"hex": "#873764",
			"coords": [
				.46,
				.121,
				348
			]
		},
		{
			"id": "AIME-0962",
			"name": "Rose 34",
			"family": "Rose",
			"hex": "#87346C",
			"coords": [
				.46,
				.133,
				342
			]
		},
		{
			"id": "AIME-0963",
			"name": "Rose 35",
			"family": "Rose",
			"hex": "#8C2D6A",
			"coords": [
				.46,
				.145,
				345
			]
		},
		{
			"id": "AIME-0964",
			"name": "Rose 36",
			"family": "Rose",
			"hex": "#922667",
			"coords": [
				.46,
				.157,
				348
			]
		},
		{
			"id": "AIME-0965",
			"name": "Rose 37",
			"family": "Rose",
			"hex": "#7E6D77",
			"coords": [
				.555,
				.025,
				342
			]
		},
		{
			"id": "AIME-0966",
			"name": "Rose 38",
			"family": "Rose",
			"hex": "#846B78",
			"coords": [
				.555,
				.037000000000000005,
				345
			]
		},
		{
			"id": "AIME-0967",
			"name": "Rose 39",
			"family": "Rose",
			"hex": "#896878",
			"coords": [
				.555,
				.049,
				348
			]
		},
		{
			"id": "AIME-0968",
			"name": "Rose 40",
			"family": "Rose",
			"hex": "#8C657D",
			"coords": [
				.555,
				.061000000000000006,
				342
			]
		},
		{
			"id": "AIME-0969",
			"name": "Rose 41",
			"family": "Rose",
			"hex": "#92627D",
			"coords": [
				.555,
				.07300000000000001,
				345
			]
		},
		{
			"id": "AIME-0970",
			"name": "Rose 42",
			"family": "Rose",
			"hex": "#985E7C",
			"coords": [
				.555,
				.08499999999999999,
				348
			]
		},
		{
			"id": "AIME-0971",
			"name": "Rose 43",
			"family": "Rose",
			"hex": "#9A5B83",
			"coords": [
				.555,
				.097,
				342
			]
		},
		{
			"id": "AIME-0972",
			"name": "Rose 44",
			"family": "Rose",
			"hex": "#9F5782",
			"coords": [
				.555,
				.10900000000000001,
				345
			]
		},
		{
			"id": "AIME-0973",
			"name": "Rose 45",
			"family": "Rose",
			"hex": "#A5537F",
			"coords": [
				.555,
				.121,
				348
			]
		},
		{
			"id": "AIME-0974",
			"name": "Rose 46",
			"family": "Rose",
			"hex": "#A65089",
			"coords": [
				.555,
				.133,
				342
			]
		},
		{
			"id": "AIME-0975",
			"name": "Rose 47",
			"family": "Rose",
			"hex": "#AC4A86",
			"coords": [
				.555,
				.145,
				345
			]
		},
		{
			"id": "AIME-0976",
			"name": "Rose 48",
			"family": "Rose",
			"hex": "#B24583",
			"coords": [
				.555,
				.157,
				348
			]
		},
		{
			"id": "AIME-0977",
			"name": "Rose 49",
			"family": "Rose",
			"hex": "#9B8993",
			"coords": [
				.65,
				.025,
				342
			]
		},
		{
			"id": "AIME-0978",
			"name": "Rose 50",
			"family": "Rose",
			"hex": "#A18794",
			"coords": [
				.65,
				.037000000000000005,
				345
			]
		},
		{
			"id": "AIME-0979",
			"name": "Rose 51",
			"family": "Rose",
			"hex": "#A78394",
			"coords": [
				.65,
				.049,
				348
			]
		},
		{
			"id": "AIME-0980",
			"name": "Rose 52",
			"family": "Rose",
			"hex": "#AA819A",
			"coords": [
				.65,
				.061000000000000006,
				342
			]
		},
		{
			"id": "AIME-0981",
			"name": "Rose 53",
			"family": "Rose",
			"hex": "#B07D99",
			"coords": [
				.65,
				.07300000000000001,
				345
			]
		},
		{
			"id": "AIME-0982",
			"name": "Rose 54",
			"family": "Rose",
			"hex": "#B67A98",
			"coords": [
				.65,
				.08499999999999999,
				348
			]
		},
		{
			"id": "AIME-0983",
			"name": "Rose 55",
			"family": "Rose",
			"hex": "#B877A0",
			"coords": [
				.65,
				.097,
				342
			]
		},
		{
			"id": "AIME-0984",
			"name": "Rose 56",
			"family": "Rose",
			"hex": "#BE739E",
			"coords": [
				.65,
				.10900000000000001,
				345
			]
		},
		{
			"id": "AIME-0985",
			"name": "Rose 57",
			"family": "Rose",
			"hex": "#C46F9C",
			"coords": [
				.65,
				.121,
				348
			]
		},
		{
			"id": "AIME-0986",
			"name": "Rose 58",
			"family": "Rose",
			"hex": "#C56CA6",
			"coords": [
				.65,
				.133,
				342
			]
		},
		{
			"id": "AIME-0987",
			"name": "Rose 59",
			"family": "Rose",
			"hex": "#CB67A3",
			"coords": [
				.65,
				.145,
				345
			]
		},
		{
			"id": "AIME-0988",
			"name": "Rose 60",
			"family": "Rose",
			"hex": "#D262A0",
			"coords": [
				.65,
				.157,
				348
			]
		},
		{
			"id": "AIME-0989",
			"name": "Rose 61",
			"family": "Rose",
			"hex": "#B8A6B1",
			"coords": [
				.745,
				.025,
				342
			]
		},
		{
			"id": "AIME-0990",
			"name": "Rose 62",
			"family": "Rose",
			"hex": "#BEA3B2",
			"coords": [
				.745,
				.037000000000000005,
				345
			]
		},
		{
			"id": "AIME-0991",
			"name": "Rose 63",
			"family": "Rose",
			"hex": "#C5A0B2",
			"coords": [
				.745,
				.049,
				348
			]
		},
		{
			"id": "AIME-0992",
			"name": "Rose 64",
			"family": "Rose",
			"hex": "#C89EB7",
			"coords": [
				.745,
				.061000000000000006,
				342
			]
		},
		{
			"id": "AIME-0993",
			"name": "Rose 65",
			"family": "Rose",
			"hex": "#CF9AB7",
			"coords": [
				.745,
				.07300000000000001,
				345
			]
		},
		{
			"id": "AIME-0994",
			"name": "Rose 66",
			"family": "Rose",
			"hex": "#D597B6",
			"coords": [
				.745,
				.08499999999999999,
				348
			]
		},
		{
			"id": "AIME-0995",
			"name": "Rose 67",
			"family": "Rose",
			"hex": "#D794BE",
			"coords": [
				.745,
				.097,
				342
			]
		},
		{
			"id": "AIME-0996",
			"name": "Rose 68",
			"family": "Rose",
			"hex": "#DE90BC",
			"coords": [
				.745,
				.10900000000000001,
				345
			]
		},
		{
			"id": "AIME-0997",
			"name": "Rose 69",
			"family": "Rose",
			"hex": "#E48CBA",
			"coords": [
				.745,
				.121,
				348
			]
		},
		{
			"id": "AIME-0998",
			"name": "Rose 70",
			"family": "Rose",
			"hex": "#E589C4",
			"coords": [
				.745,
				.133,
				342
			]
		},
		{
			"id": "AIME-0999",
			"name": "Rose 71",
			"family": "Rose",
			"hex": "#EC84C1",
			"coords": [
				.745,
				.145,
				345
			]
		},
		{
			"id": "AIME-1000",
			"name": "Rose 72",
			"family": "Rose",
			"hex": "#F380BE",
			"coords": [
				.745,
				.157,
				348
			]
		},
		{
			"id": "AIME-1001",
			"name": "Rose 73",
			"family": "Rose",
			"hex": "#D7C4CF",
			"coords": [
				.8400000000000001,
				.025,
				342
			]
		},
		{
			"id": "AIME-1002",
			"name": "Rose 74",
			"family": "Rose",
			"hex": "#DDC1D0",
			"coords": [
				.8400000000000001,
				.037000000000000005,
				345
			]
		},
		{
			"id": "AIME-1003",
			"name": "Rose 75",
			"family": "Rose",
			"hex": "#E4BED0",
			"coords": [
				.8400000000000001,
				.049,
				348
			]
		},
		{
			"id": "AIME-1004",
			"name": "Rose 76",
			"family": "Rose",
			"hex": "#E8BBD6",
			"coords": [
				.8400000000000001,
				.061000000000000006,
				342
			]
		},
		{
			"id": "AIME-1005",
			"name": "Rose 77",
			"family": "Rose",
			"hex": "#EEB8D5",
			"coords": [
				.8400000000000001,
				.07300000000000001,
				345
			]
		},
		{
			"id": "AIME-1006",
			"name": "Rose 78",
			"family": "Rose",
			"hex": "#F5B4D4",
			"coords": [
				.8400000000000001,
				.08499999999999999,
				348
			]
		},
		{
			"id": "AIME-1007",
			"name": "Rose 79",
			"family": "Rose",
			"hex": "#F7B2DC",
			"coords": [
				.8400000000000001,
				.097,
				342
			]
		},
		{
			"id": "AIME-1008",
			"name": "Rose 80",
			"family": "Rose",
			"hex": "#FEAEDB",
			"coords": [
				.8400000000000001,
				.10900000000000001,
				345
			]
		},
		{
			"id": "AIME-1009",
			"name": "Rose 81",
			"family": "Rose",
			"hex": "#FFAED7",
			"coords": [
				.8400000000000001,
				.121,
				348
			]
		},
		{
			"id": "AIME-1010",
			"name": "Rose 82",
			"family": "Rose",
			"hex": "#FFACE0",
			"coords": [
				.8400000000000001,
				.133,
				342
			]
		},
		{
			"id": "AIME-1011",
			"name": "Rose 83",
			"family": "Rose",
			"hex": "#FFADDB",
			"coords": [
				.8400000000000001,
				.145,
				345
			]
		},
		{
			"id": "AIME-1012",
			"name": "Rose 84",
			"family": "Rose",
			"hex": "#FFAED6",
			"coords": [
				.8403,
				.157,
				348.71
			]
		},
		{
			"id": "AIME-1013",
			"name": "Neutre 1",
			"family": "Neutres",
			"hex": "#000000",
			"coords": null
		},
		{
			"id": "AIME-1014",
			"name": "Neutre 2",
			"family": "Neutres",
			"hex": "#171717",
			"coords": null
		},
		{
			"id": "AIME-1015",
			"name": "Neutre 3",
			"family": "Neutres",
			"hex": "#2E2E2E",
			"coords": null
		},
		{
			"id": "AIME-1016",
			"name": "Neutre 4",
			"family": "Neutres",
			"hex": "#464646",
			"coords": null
		},
		{
			"id": "AIME-1017",
			"name": "Neutre 5",
			"family": "Neutres",
			"hex": "#5D5D5D",
			"coords": null
		},
		{
			"id": "AIME-1018",
			"name": "Neutre 6",
			"family": "Neutres",
			"hex": "#747474",
			"coords": null
		},
		{
			"id": "AIME-1019",
			"name": "Neutre 7",
			"family": "Neutres",
			"hex": "#8B8B8B",
			"coords": null
		},
		{
			"id": "AIME-1020",
			"name": "Neutre 8",
			"family": "Neutres",
			"hex": "#A2A2A2",
			"coords": null
		},
		{
			"id": "AIME-1021",
			"name": "Neutre 9",
			"family": "Neutres",
			"hex": "#B9B9B9",
			"coords": null
		},
		{
			"id": "AIME-1022",
			"name": "Neutre 10",
			"family": "Neutres",
			"hex": "#D1D1D1",
			"coords": null
		},
		{
			"id": "AIME-1023",
			"name": "Neutre 11",
			"family": "Neutres",
			"hex": "#E8E8E8",
			"coords": null
		},
		{
			"id": "AIME-1024",
			"name": "Neutre 12",
			"family": "Neutres",
			"hex": "#FFFFFF",
			"coords": null
		}
	]
};
/** Published colour rules from Wedding js/lib/design-system.mjs, plus the V10 OKLCH reducer and the frozen 1,024 registry. */
function channel(v) {
	const s = v / 255;
	return s <= .03928 ? s / 12.92 : Math.pow((s + .055) / 1.055, 2.4);
}
function luminance(hex) {
	const [r, g, b] = [
		1,
		3,
		5
	].map((i) => parseInt(hex.slice(i, i + 2), 16));
	return .2126 * channel(r) + .7152 * channel(g) + .0722 * channel(b);
}
function contrast(a, b) {
	const l = luminance(a), m = luminance(b);
	return Math.round((Math.max(l, m) + .05) / (Math.min(l, m) + .05) * 100) / 100;
}
var bestText = (hex) => contrast(hex, "#ffffff") >= contrast(hex, "#111016") ? "#ffffff" : "#111016";
var colorRegistry = couleurs_1024_default.colors;
[...new Set(colorRegistry.map((c) => c.family))];
var fold = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
/** Search the frozen registry. Does not invent colours. */
function searchColors(raw, limit = 8) {
	const q = fold(raw.trim());
	if (q.length < 2) return [];
	return colorRegistry.filter((c) => fold(`${c.name} ${c.family} ${c.id} ${c.hex}`).includes(q)).slice(0, limit);
}
/** Official 24 radial instruments. Geometry copied from AIME Universal lib/official-radial.js. Specimens are not wedding data. */
var seq = 0;
var polar = (r, a) => [160 + r * Math.sin(a), 160 - r * Math.cos(a)];
function svg(body) {
	let id = "aime-radial-gradient-" + ++seq;
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320" role="img" aria-label="Illustration radiale AIME" style="color:inherit"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#61e9c8"/><stop offset=".28" stop-color="#50bfff"/><stop offset=".52" stop-color="#8b72ff"/><stop offset=".76" stop-color="#f16cb9"/><stop offset="1" stop-color="#ffbf57"/></linearGradient></defs>${body.replaceAll("@G", `url(#${id})`).replace(/stroke="currentColor" stroke="([^"]+)"/g, "stroke=\"$1\"")}</svg>`;
}
var circle = (r, extra = "") => `<circle cx="160" cy="160" r="${r}" fill="none" stroke="currentColor" ${extra}/>`;
var dot = (r, a, fill = "currentColor", size = 5) => {
	let [x, y] = polar(r, a);
	return `<circle cx="${x}" cy="${y}" r="${size}" fill="${fill}"/>`;
};
var txt = (s, y = 168, size = 32) => `<text x="160" y="${y}" text-anchor="middle" fill="currentColor" font-size="${size}" font-weight="600">${s}</text>`;
function clock(c = {}) {
	let { ticks = 144, orbits = 3, hour = 15.5, duration = 2.5, labels = true, center = "" } = c;
	let b = "";
	for (let i = 0; i < ticks; i++) {
		let a = i * 2 * Math.PI / ticks, major = i % Math.max(1, ticks / 24) === 0;
		let [x, y] = polar(major ? 127 : 136, a), [u, v] = polar(148, a);
		b += `<path d="M${x} ${y}L${u} ${v}" stroke="currentColor" stroke-linecap="round" stroke-width="${major ? 2 : 1.2}" opacity="${major ? .75 : .35}"/>`;
	}
	if (labels) for (let i = 0; i < 24; i++) {
		let [x, y] = polar(117, i * Math.PI / 12);
		b += `<text x="${x}" y="${y + 3}" text-anchor="middle" font-size="9" fill="currentColor" opacity=".7">${String(i).padStart(2, "0")}</text>`;
	}
	for (let i = 0; i < orbits; i++) b += circle(104 - i * 15, "stroke-width=\"3\" opacity=\".22\"");
	b += `<circle cx="160" cy="160" r="104" pathLength="24" fill="none" stroke="@G" stroke-width="12" stroke-linecap="round" stroke-dasharray="${duration} ${24 - duration}" transform="rotate(${hour * 15 - 90} 160 160)"/>`;
	for (let h of c.events || []) b += dot(104, h * Math.PI / 12);
	b += dot(104, hour * Math.PI / 12, "@G", 11);
	let m = Math.round(hour * 60) % 1440;
	return svg(b + txt(center || `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`) + txt("AIME · RADIAL", 190, 10));
}
function arc(r, start, len, color = "@G", w = 16, total = 100) {
	return `<circle cx="160" cy="160" r="${r}" pathLength="${total}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${len} ${total - len}" stroke-dashoffset="${-start}" transform="rotate(-90 160 160)"/>`;
}
function label(r, a, t) {
	let [x, y] = polar(r, a);
	return `<text x="${x}" y="${y + 4}" font-size="11" fill="currentColor" text-anchor="middle">${t}</text>`;
}
function ring(r, n, labels = []) {
	let b = circle(r, "stroke-width=\"4\" opacity=\".28\"");
	for (let j = 0; j < n; j++) {
		let a = j * 2 * Math.PI / n, [x, y] = polar(r + 6, a), [u, v] = polar(r + 16, a);
		b += `<path d="M${x} ${y}L${u} ${v}" stroke="currentColor" stroke-linecap="round" stroke-width="2" opacity=".5"/>`;
		if (labels[j]) b += label(r - 14, a, labels[j]);
	}
	return b;
}
function node(r, a, size = 10, selected = false) {
	let [x, y] = polar(r, a);
	return `<circle cx="${x}" cy="${y}" r="${size}" fill="${selected ? "@G" : "currentColor"}" fill-opacity="${selected ? 1 : .72}" stroke="${selected ? "@G" : "currentColor"}" stroke-width="2"/>`;
}
function concept(i) {
	let b = "", colors = [
		"#80c5df",
		"#8b7cf6",
		"#e2a2ca",
		"#a0a0a8"
	];
	if (i === 0 || i === 1 || i === 6) return clock({
		ticks: 144,
		orbits: i === 6 ? 3 : 1,
		hour: i === 0 ? 9 : i === 1 ? 10 : 18,
		duration: i === 6 ? 3 : 1,
		labels: true,
		center: i === 0 ? "09:00" : i === 1 ? "10:00" : "18:00"
	});
	if ([
		2,
		3,
		4,
		5,
		21,
		23
	].includes(i)) {
		b = ring(118, {
			2: 7,
			3: 31,
			4: 12,
			5: 48,
			21: 12,
			23: 24
		}[i], i === 2 ? [
			"L",
			"M",
			"M",
			"J",
			"V",
			"S",
			"D"
		] : i === 4 ? [
			"J",
			"F",
			"M",
			"A",
			"M",
			"J",
			"J",
			"A",
			"S",
			"O",
			"N",
			"D"
		] : []);
		if (i === 5) b += node(118, Math.PI / 2, 7, true) + txt("128", 164, 48) + txt("BPM", 188, 13);
		else if (i === 23) b += arc(96, 10, 20) + arc(96, 48, 30) + txt("LIBRE", 165, 24);
		else if (i === 21) b += arc(94, 0, 85, "@G", 3) + [
			0,
			3,
			6,
			9
		].map((j) => node(94, j * Math.PI / 6, 7, true)).join("") + txt("↻", 176, 52);
		else b += arc(93, 0, i === 2 ? 42 : 25, "@G", 6) + txt(i === 2 ? "7 jours" : i === 3 ? "JUIN" : "2027", 168, 32);
		return svg(b);
	}
	if ([
		7,
		8,
		9,
		22
	].includes(i)) {
		b = circle(108, "stroke-width=\"18\" opacity=\".09\"");
		if (i === 7) {
			let vals = [
				32,
				29,
				17,
				14
			], off = 0;
			vals.forEach((v, j) => {
				b += arc(108, off, v, colors[j], 18);
				off += v + 2;
			});
			b += txt("25 000 €", 168, 30);
		} else if (i === 22) b += arc(108, 0, 72, "#80c5df", 12) + arc(85, 0, 56, "#e2a2ca", 12) + txt("16 pts", 168, 32);
		else b += arc(108, 0, i === 8 ? 64 : 72, "@G", 18) + txt(i === 8 ? "64%" : "72%", 168, 48) + txt(i === 8 ? "COLLECTÉ" : "ACCOMPLI", 193, 11);
		return svg(b);
	}
	if (i === 20) {
		let pts = [];
		for (let j = 0; j < 240; j++) {
			let t = j / 239 * 4 * Math.PI, r = 2.5 * Math.exp(.30635 * t);
			pts.push(`${j ? "L" : "M"}${160 + r * Math.cos(t)} ${160 + r * Math.sin(t)}`);
		}
		return svg(`<path d="${pts.join(" ")}" stroke="@G" stroke-width="7" stroke-linecap="round" fill="none"/>` + dot(0, 0, "@G", 8));
	}
	if (i === 15) {
		for (let r of [
			30,
			55,
			80,
			105,
			130
		]) b += circle(r, "stroke-width=\"5\" opacity=\".28\"");
		for (let j = 0; j < 18; j++) b += dot(35 + j * 5, j * 1.9, "@G", 6);
		return svg(b + dot(0, 0, "@G", 16));
	}
	if (i === 14) {
		let n = 6;
		for (let r of [
			35,
			65,
			95,
			125
		]) {
			let pts = Array.from({ length: n }, (_, j) => polar(r, j * Math.PI / 3).join(",")).join(" ");
			b += `<polygon points="${pts}" fill="none" stroke="currentColor" stroke-width="2.5" opacity=".28"/>`;
		}
		let pts = [
			90,
			70,
			115,
			55,
			100,
			80
		].map((r, j) => polar(r, j * Math.PI / 3).join(",")).join(" ");
		return svg(b + `<polygon points="${pts}" fill="@G" fill-opacity=".35" stroke="@G" stroke-width="4"/>`);
	}
	let n = i === 18 ? 12 : i === 19 ? 5 : 8;
	b = circle(115, "stroke-width=\"3\" opacity=\".28\"");
	if (i === 10 || i === 13 || i === 17) b += circle(77, "stroke-width=\"3\" opacity=\".22\"");
	for (let j = 0; j < n; j++) {
		let a = j * 2 * Math.PI / n, [x, y] = polar(115, a);
		if (i === 13) {
			b += node(115, a, 18, j === 2);
			for (let k = 0; k < 6; k++) b += `<circle cx="${x + 24 * Math.cos(k * Math.PI / 3)}" cy="${y + 24 * Math.sin(k * Math.PI / 3)}" r="5" fill="currentColor" opacity=".7"/>`;
		} else {
			let r = i === 10 && j % 2 ? 77 : 115;
			[x, y] = polar(r, a);
			b += `<path d="M160 160L${x} ${y}" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".32"/>` + node(r, a, i === 18 ? 9 : 12, j === 2);
			if (i === 17 && j > 0) {
				let [u, v] = polar(115, (j - 1) * 2 * Math.PI / n);
				b += `<path d="M${u} ${v}L${x} ${y}" stroke="@G" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
			}
			if (i === 12) b += node(77, a, 6, j % 3 === 0);
		}
	}
	b += circle(42, "stroke=\"@G\" stroke-width=\"3\"") + `<circle cx="160" cy="160" r="42" fill="@G" opacity=".12"/>` + txt(i === 19 ? "=" : i === 16 ? "↓" : "+", 172, 36);
	return svg(b).replace(/stroke="currentColor" stroke="url\([^)]*\)"/g, (m) => m.replace("stroke=\"currentColor\" ", ""));
}
var specs = {
	invitation: {
		title: "Faire-part",
		w: 148,
		h: 210,
		unit: "mm",
		short: "A5 · Portrait"
	},
	site: {
		title: "Site de mariage",
		w: 1280,
		h: 800,
		unit: "px",
		short: "Web · Adaptatif"
	},
	menu: {
		title: "Menu",
		w: 99,
		h: 210,
		unit: "mm",
		short: "Menu long · Portrait"
	},
	place: {
		title: "Marque-place",
		w: 90,
		h: 50,
		unit: "mm",
		short: "Carte de table"
	},
	signaletique: {
		title: "Signalétique",
		w: 420,
		h: 594,
		unit: "mm",
		short: "A2 · Affiche"
	},
	programme: {
		title: "Programme",
		w: 105,
		h: 210,
		unit: "mm",
		short: "Programme · Portrait"
	},
	tables: {
		title: "Plan de table",
		w: 297,
		h: 210,
		unit: "mm",
		short: "A4 · Paysage"
	},
	merci: {
		title: "Remerciements",
		w: 148,
		h: 105,
		unit: "mm",
		short: "A6 · Paysage"
	},
	album: {
		title: "Album",
		w: 210,
		h: 210,
		unit: "mm",
		short: "Album · Carré"
	}
};
Object.fromEntries(Object.entries(specs).map(([k, v]) => [k, v.title]));
var editorialDefault = (palette) => ({
	kind: palette === "ink" ? "editorial" : palette === "rose" ? "concentric" : "composition",
	columns: palette === "ink" ? 8 : 12,
	gap: 8,
	scale: 100
});
var escapeText = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
})[c]);
var chunk = (a, n) => Array.from({ length: Math.max(1, Math.ceil(a.length / n)) }, (_, i) => a.slice(i * n, (i + 1) * n));
function copies(m, kind) {
	const c = counts(m);
	return [
		"site",
		"album",
		"signaletique",
		"tables"
	].includes(kind) ? 1 : [
		"place",
		"menu",
		"programme",
		"merci"
	].includes(kind) ? c.confirmed : c.guests;
}
function inkFor(m) {
	const t = themeColors[m.identity.palette] || themeColors.olive, accent = /^#[0-9a-f]{6}$/i.test(m.identity.swatch || "") ? m.identity.swatch : t.accent;
	return {
		paper: t.paper,
		ink: contrast(t.ink, t.paper) >= 4.5 ? t.ink : bestText(t.paper),
		accent,
		accentInk: bestText(accent)
	};
}
function buildComposition(m, kind, person = "", assets = {}) {
	const spec = specs[kind] || specs.invitation, from = m.identity.editorial || editorialDefault(m.identity.palette), ed = {
		kind: from.kind,
		columns: [
			4,
			6,
			8,
			12,
			16
		].includes(from.columns) ? from.columns : 12,
		gap: Math.max(4, Math.min(32, Number(from.gap) || 8)),
		scale: Math.max(75, Math.min(125, Number(from.scale) || 100))
	};
	const colors = inkFor(m), e = escapeText, grid = {
		kind: ed.kind,
		columns: ed.columns,
		step: 24,
		subdivision: 3,
		angle: 0,
		snap: true
	};
	const pin = snapPoint(m.identity.palette === "ink" ? 42 : m.identity.palette === "rose" ? 72 : 56, 46, grid), left = Math.max(5, Math.min(13, pin.x / 6));
	const name = e(couple(m)), where = e(m.profile.place), when = e(dateFr(m.profile.date)), message = e(m.identity.dedication), initials = e(m.profile.first[0] + " & " + m.profile.second[0]);
	const mark = `<svg class="ed-mark" viewBox="0 0 200 200" aria-hidden="true"><use href="${assets["@sprite"] === "inline" ? "" : "/favicon.svg"}#rosette"/></svg>`;
	const geometry = `<div class="ed-grid-signature" aria-hidden="true"><svg viewBox="0 0 600 320" preserveAspectRatio="xMidYMid slice">${gridMarkup(grid)}</svg></div>`;
	const img = (p, alt, cls = "") => {
		const src = assets[p] || (/^\/images\/[a-z-]+\.(?:jpg|webp)$/.test(p) ? p : "");
		return src ? `<img class="${cls}" src="${e(src)}" alt="${e(alt)}"/>` : `<span class="ed-image-state">${p.startsWith("storage:") ? "Photographie privée · lecture en cours ou indisponible" : "Aucune photographie jointe"}</span>`;
	};
	const kicker = (s) => `<div class="ed-kicker">${e(s)}</div>`, title = (s) => `<h2 class="ed-display">${s}</h2>`, meta = `<div class="ed-venue"><b>${when}</b><span>${where}</span></div>`, line = "<div class=\"ed-rule\"></div>", sig = `<div class="ed-signature">${initials}</div>`;
	const events = ordered(m).filter((r) => r.lane !== "Coulisses"), schedule = (rs) => rs.map((r) => `<div class="ed-event"><time>${e(r.time)}</time><div><b>${e(r.title)}</b><small>${e(r.place)}</small></div></div>`).join("");
	const pages = [];
	const radial = `<div class="ed-radial" aria-hidden="true">${concept({
		invitation: 19,
		site: 6,
		menu: 3,
		place: 13,
		signaletique: 0,
		programme: 6,
		tables: 13,
		merci: 15,
		album: 15
	}[kind] ?? 19)}</div>`;
	if (kind === "invitation") pages.push(`${kicker("Nous nous marions")}${mark}${title(name)}${line}<p class="ed-message">${message}</p>${meta}${sig}`);
	if (kind === "menu") {
		const dishes = m.profile.menu.split("\n").map((x) => x.trim()).filter(Boolean);
		const blocks = [];
		let page = [], length = 0;
		for (const dish of dishes) {
			const parts = dish.match(/.{1,155}(?:\s|$)|.{1,155}/gu) || [dish];
			for (const part of parts) {
				if (page.length >= 5 || length + part.length > 360) {
					blocks.push(page);
					page = [];
					length = 0;
				}
				page.push(part.trim());
				length += part.length;
			}
		}
		if (page.length || !blocks.length) blocks.push(page);
		for (const a of blocks) pages.push(`${kicker(couple(m))}${mark}${title("À notre table")}${line}<div class="ed-dishes">${a.length ? a.map((s, i) => `<p>${e(s)}</p>${i < a.length - 1 ? "<i>·</i>" : ""}`).join("") : "<p>Le menu reste à composer.</p>"}</div>${meta}`);
	}
	if (kind === "place") {
		const guest = m.guests.find((g) => g.id === person) || m.guests.find((g) => g.title === person), seats = tables(m).flatMap((t) => t.guestIds.map((id, i) => ({
			id,
			title: t.seats[i],
			table: t.number
		}))).filter((s) => s.id === guest?.id);
		for (const s of seats.length ? seats : [{
			title: guest?.title || "Place à attribuer",
			table: 0
		}]) pages.push(`${kicker("À la table de " + couple(m))}${title(e(s.title))}${line}<p class="ed-card-meta">${s.table ? "Table " + s.table : "Placement non confirmé"}</p><small class="ed-card-date">${when} · ${where}</small>${sig}`);
	}
	if (kind === "signaletique") pages.push(`${mark}${kicker("Bienvenue au mariage de")}${title(name)}${line}${meta}${sig}`);
	if (kind === "programme") for (const a of chunk(events, 5)) pages.push(`${kicker(couple(m))}${title("Le programme")}${meta}${line}<div class="ed-schedule">${a.length ? schedule(a) : "<p>Aucun moment public programmé.</p>"}</div>${sig}`);
	if (kind === "tables") {
		const pieces = tables(m).filter((t) => t.seats.length).flatMap((t) => chunk(t.seats, 8).map((ss, i) => ({
			table: t.number,
			seats: ss,
			part: i
		})));
		for (const a of chunk(pieces, 4)) pages.push(`${kicker(couple(m))}${title("À votre place")}${line}<div class="ed-seating">${a.length ? a.map((t) => `<section><h3>Table ${t.table}${t.part ? " · suite" : ""}</h3><ul>${t.seats.map((s) => `<li>${e(s)}</li>`).join("")}</ul></section>`).join("") : "<p>Les places seront composées à partir des présences confirmées.</p>"}</div>${meta}`);
	}
	if (kind === "merci") pages.push(`${kicker(couple(m))}${title("Merci, du fond du cœur.")}${line}<p class="ed-message">Merci d’avoir partagé ce jour avec nous.</p>${meta}${sig}`);
	if (kind === "album") {
		pages.push(`${kicker("Le livre des souvenirs")}${img(m.souvenirs.find((s) => s.image)?.image || "", "Couverture de l’album", "ed-photo")}${title(name)}${meta}`);
		for (const r of m.souvenirs) (String(r.note || "").match(/.{1,340}(?:\s|$)|.{1,340}/gs) || [""]).forEach((s, i) => pages.push(`${kicker("Souvenir · " + couple(m))}${!i && r.image ? img(r.image, r.title, "ed-photo") : ""}${title(e(r.title))}<p class="ed-message">${e(s)}</p>${sig}`));
	}
	if (kind === "site") pages.push(`<header class="ed-web-head"><span>${initials}</span><a href="#ed-day">Notre journée</a><a href="#ed-place">Le lieu</a></header><div class="ed-web-cover">${geometry}<div class="ed-web-field" role="img" aria-label="Couverture composée, sans photographie de lieu">${mark}</div><div>${kicker("Nous nous marions")}${title(name)}${meta}</div></div><div class="ed-web-body"><p class="ed-message">${message}</p><section id="ed-day">${kicker("Les moments à partager")}<h3>Notre journée.</h3>${schedule(events) || "<p>Programme à venir.</p>"}</section><section id="ed-place">${kicker("Le rendez-vous")}<h3>${where}</h3><p>${when}</p></section>${sig}</div>`);
	const style = `--ed-ratio:${spec.w}/${spec.h};--ed-paper:${colors.paper};--ed-ink:${colors.ink};--ed-accent:${colors.accent};--ed-on-accent:${colors.accentInk};--ed-columns:${ed.columns};--ed-gap:${ed.gap / 8}cqw;--ed-scale:${ed.scale / 100};--ed-margin:${left}cqw;--ed-span:${Math.min(ed.columns, 8)};--ed-start:${Math.floor((ed.columns - Math.min(ed.columns, 8)) / 2) + 1}`;
	return {
		spec,
		ed,
		colors,
		style,
		pages: pages.map((s, i) => `<article class="edition-sheet ed-${kind} ed-${m.identity.palette}" style="${style}" aria-label="${e(spec.title)} · page ${i + 1}">${kind === "site" ? "" : geometry}${radial}<div class="ed-layout">${s}</div>${kind !== "site" && pages.length > 1 ? `<small class="ed-folio">${String(i + 1).padStart(2, "0")} / ${String(pages.length).padStart(2, "0")}</small>` : ""}</article>`)
	};
}
export { editorialDefault as a, specs as c, copies as i, colorRegistry as n, gridFamilies as o, contrast as r, searchColors as s, buildComposition as t };
