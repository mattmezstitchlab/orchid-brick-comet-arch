import { r as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, qt as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { A as guestPlacement, D as tables, E as ordered, h as sealFile, m as openFile, p as useWedding, s as Go, w as importCheck, x as download, y as couple } from "./router-BPNBSnp-.mjs";
import { t as buildComposition } from "./composition-4vcg7c5J.mjs";
// node_modules/.nitro/vite/services/ssr/assets/transmit-BHFDHN1z.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var pub = (e) => ({
	id: e.id,
	title: e.title,
	time: String(e.time),
	place: String(e.place),
	duration: Number(e.duration) || 0,
	lane: String(e.lane)
});
/** Projection explicite. Ce n’est pas un contrôle serveur : l’interface ne doit rendre que ceci. */
function projectView(m, role, subjectId = "") {
	const publicMoments = ordered(m).filter((e) => e.lane !== "Coulisses").map(pub);
	const names = {
		couple: couple(m),
		date: m.profile.date,
		place: m.profile.place,
		dedication: m.identity.dedication
	};
	if (role === "maries") return {
		role,
		restricted: false,
		names,
		memory: m
	};
	if (role === "invite") {
		const guest = m.guests.find((g) => g.id === subjectId) ?? null;
		return {
			role,
			restricted: true,
			names,
			moments: publicMoments,
			guest: guest ? {
				id: guest.id,
				title: guest.title,
				count: Number(guest.count) || 0,
				confirmed: Number(guest.confirmed) || 0,
				declined: Number(guest.declined) || 0
			} : null,
			seating: guest ? guestPlacement(tables(m), guest.id) : []
		};
	}
	if (role === "temoin") return {
		role,
		restricted: true,
		names,
		moments: publicMoments,
		tasks: m.tasks.filter((t) => t.role === "Témoin").map((t) => ({
			id: t.id,
			title: t.title,
			due: String(t.due),
			done: !!t.done,
			role: "Témoin"
		}))
	};
	if (role === "prestataire") {
		const vendor = m.vendors.find((v) => v.id === subjectId) ?? null;
		return {
			role,
			restricted: true,
			names,
			vendor: vendor ? {
				id: vendor.id,
				title: vendor.title,
				category: String(vendor.category || ""),
				status: String(vendor.status || "")
			} : null,
			moments: ordered(m).filter((e) => e.vendor_id === subjectId).map(pub)
		};
	}
	return {
		role: "organisateur",
		restricted: true,
		names,
		moments: ordered(m).map(pub),
		tasks: m.tasks.map((t) => ({
			id: t.id,
			title: t.title,
			due: String(t.due),
			done: !!t.done,
			role: String(t.role)
		})),
		vendors: m.vendors.map((v) => ({
			id: v.id,
			title: v.title,
			category: String(v.category || ""),
			status: String(v.status || "")
		})),
		guests: m.guests.map((g) => ({
			id: g.id,
			title: g.title,
			count: Number(g.count) || 0,
			confirmed: Number(g.confirmed) || 0,
			declined: Number(g.declined) || 0
		}))
	};
}
function applyReply(m, guestId, confirmed, declined) {
	return {
		...m,
		guests: m.guests.map((g) => g.id === guestId ? {
			...g,
			confirmed,
			declined
		} : g)
	};
}
function applyTask(m, taskId, done, onlyRole) {
	return {
		...m,
		tasks: m.tasks.map((t) => t.id === taskId && (!onlyRole || t.role === onlyRole) ? {
			...t,
			done
		} : t)
	};
}
function Transmit() {
	const { memory, personal, journal, links, createLink, revokeLink, save, resetDemo, importMemory, ready, vault, protectVault, unlockVault, lockVault } = useWedding();
	const [role, setRole] = (0, import_react.useState)("invite");
	const [subject, setSubject] = (0, import_react.useState)("martin");
	const [label, setLabel] = (0, import_react.useState)("Famille Martin");
	const [made, setMade] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [phrase, setPhrase] = (0, import_react.useState)("");
	const [profile, setProfile] = (0, import_react.useState)(memory.profile);
	const subjects = role === "invite" ? memory.guests : role === "prestataire" ? memory.vendors : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "aw-page",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "aw-kicker",
				children: "Transmettre"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Ce que vous ouvrez, et à qui." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "aw-lead",
				children: "Les accès de cette édition vivent sur cet appareil. Ce n’est pas encore un contrôle serveur : un lien ne doit montrer que la projection de son rôle, jamais le budget ni les promesses."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "acces",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Préparer un accès" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "aw-form",
						onSubmit: (e) => {
							e.preventDefault();
							const link = createLink({
								role,
								subjectId: role === "temoin" || role === "organisateur" ? "" : subject,
								label,
								days: 30
							});
							setMade(location.origin + "/acces/" + link.token);
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Rôle", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: role,
								onChange: (e) => {
									const r = e.target.value;
									setRole(r);
									const list = r === "invite" ? memory.guests : memory.vendors;
									setSubject(String(list[0]?.id || ""));
									setLabel(list[0]?.title || r);
								},
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "invite",
										children: "Invité"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "temoin",
										children: "Témoin"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "prestataire",
										children: "Prestataire"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "organisateur",
										children: "Organisateur"
									})
								]
							})] }),
							subjects.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Fiche", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: subject,
								onChange: (e) => {
									setSubject(e.target.value);
									setLabel(subjects.find((s) => s.id === e.target.value)?.title || label);
								},
								children: subjects.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: s.id,
									children: s.title
								}, s.id))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Libellé", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: label,
								onChange: (e) => setLabel(e.target.value)
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "aw-solid",
								children: "Créer un lien de 30 jours"
							})
						]
					}),
					made && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "aw-note",
						children: ["Lien local : ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: made,
							children: made
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "aw-records",
						children: [links.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: l.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
								l.role,
								l.revoked ? " · révoqué" : "",
								" · jusqu’au ",
								new Date(l.expires).toLocaleDateString("fr-FR")
							] })] }),
							!l.revoked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
								href: "/acces/" + l.token,
								className: "aw-textlink",
								children: "Ouvrir"
							}),
							!l.revoked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "aw-ghost",
								onClick: () => revokeLink(l.token),
								children: "Révoquer"
							})
						] }, l.token)), links.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "aw-empty",
							children: "Aucun accès préparé."
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "me",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "ME · identité" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "aw-note",
						children: [
							ready ? vault === "locked" ? "Coffre verrouillé. L’écran montre la démonstration, pas votre mémoire." : personal ? "Mémoire personnelle sur cet appareil." : "Vous lisez encore la démonstration Camille & Gabriel. La première écriture la rend personnelle." : "Ouverture…",
							" ",
							vault === "locked" ? "" : couple(memory)
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "aw-form",
						onSubmit: (e) => {
							e.preventDefault();
							setErr("");
							save({
								...memory,
								profile
							}, "Repères du mariage").catch((er) => setErr(er.message));
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Premier prénom", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: profile.first,
								onChange: (e) => setProfile({
									...profile,
									first: e.target.value
								}),
								required: true
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Second prénom", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: profile.second,
								onChange: (e) => setProfile({
									...profile,
									second: e.target.value
								}),
								required: true
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Date", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "date",
								value: profile.date,
								onChange: (e) => setProfile({
									...profile,
									date: e.target.value
								}),
								required: true
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Lieu", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: profile.place,
								onChange: (e) => setProfile({
									...profile,
									place: e.target.value
								}),
								required: true
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Enveloppe (€)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 1,
								value: profile.budget,
								onChange: (e) => setProfile({
									...profile,
									budget: Number(e.target.value)
								})
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Menu", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								rows: 4,
								value: profile.menu,
								onChange: (e) => setProfile({
									...profile,
									menu: e.target.value
								})
							})] }),
							err && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "aw-error",
								role: "alert",
								children: err
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "aw-solid",
								children: "Enregistrer les repères"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "memoire",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Coffre local" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "La mémoire de cet appareil peut rester chiffrée dans le navigateur. La phrase ne quitte pas votre tête : elle n’est pas enregistrée. Verrouiller efface la copie lisible de l’écran. Ce n’est pas un fichier à emporter." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "aw-note",
						children: vault === "open" ? "Coffre ouvert. Les prochaines écritures restent chiffrées ici." : vault === "locked" ? "Coffre présent, fermé." : "Aucun coffre. La mémoire personnelle, s’il y en a une, est encore en clair sur cet appareil."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "aw-form",
						onSubmit: async (e) => {
							e.preventDefault();
							setErr("");
							try {
								if (vault === "locked") await unlockVault(phrase);
								else await protectVault(phrase);
								setPhrase("");
							} catch (er) {
								setErr(er.message);
							}
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [vault === "locked" ? "Phrase pour ouvrir" : "Phrase pour protéger cet appareil", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "password",
							autoComplete: vault === "locked" ? "current-password" : "new-password",
							minLength: 14,
							value: phrase,
							onChange: (e) => setPhrase(e.target.value),
							required: true
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "aw-actions",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "aw-solid",
								children: vault === "locked" ? "Déverrouiller" : vault === "open" ? "Changer la phrase du coffre" : "Activer le coffre"
							}), vault === "open" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "aw-ghost",
								onClick: lockVault,
								children: "Verrouiller"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Copie à emporter" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "aw-note",
						children: "Distinct du coffre. Le JSON en clair contient les montants et les noms. Le fichier .aime.json est un export chiffré : il ne déverrouille pas le stockage de cet appareil, et le coffre ne remplace pas ce fichier."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "aw-actions",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "aw-solid",
							onClick: () => download(JSON.stringify(memory, null, 2), "aime-mariage.json"),
							children: "Télécharger le JSON"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "aw-ghost",
							children: ["Importer", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "file",
								accept: "application/json",
								hidden: true,
								onChange: async (e) => {
									const file = e.target.files?.[0];
									if (!file) return;
									try {
										importMemory(JSON.parse(await file.text()));
									} catch (er) {
										setErr(er.message);
									}
								}
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "aw-form",
						onSubmit: async (e) => {
							e.preventDefault();
							setErr("");
							try {
								const sealed = await sealFile(memory, phrase);
								download(JSON.stringify(sealed), "aime-mariage.aime.json");
							} catch (er) {
								setErr(er.message);
							}
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Phrase de la copie", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "password",
							autoComplete: "new-password",
							minLength: 14,
							value: phrase,
							onChange: (e) => setPhrase(e.target.value)
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "aw-solid",
							children: "Chiffrer une copie"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "aw-ghost",
						children: ["Ouvrir une copie chiffrée", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "file",
							accept: "application/json",
							hidden: true,
							onChange: async (e) => {
								const file = e.target.files?.[0];
								if (!file) return;
								const pass = prompt("Phrase secrète de la copie");
								if (!pass) return;
								try {
									const value = await openFile(JSON.parse(await file.text()), pass);
									if (!importCheck(value)) throw Error("Contenu inattendu.");
									importMemory(value);
								} catch (er) {
									setErr(er.message);
								}
							}
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Journal" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "aw-journal",
						children: [journal.map((j) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("time", {
								dateTime: j.at,
								children: new Date(j.at).toLocaleString("fr-FR")
							}),
							" ",
							j.action
						] }, j.at)), journal.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Aucune écriture personnelle." })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "aw-ghost",
						onClick: resetDemo,
						children: "Revenir à la démonstration"
					})
				]
			})
		]
	});
}
function AccessView({ token }) {
	const { memory, links, save, ready } = useWedding();
	const [err, setErr] = (0, import_react.useState)("");
	const [confirmed, setConfirmed] = (0, import_react.useState)(null);
	const [declined, setDeclined] = (0, import_react.useState)(null);
	if (!ready) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "aw-page",
		children: "Ouverture de l’accès…"
	});
	const link = links.find((l) => l.token === token);
	if (!link || link.revoked || Date.parse(link.expires) < Date.now()) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "aw-page",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Cet accès n’est plus ouvert." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Il a été révoqué, il a expiré, ou il n’existe pas sur cet appareil." })]
	});
	const view = projectView(memory, link.role, link.subjectId);
	const guest = "guest" in view ? view.guest : null;
	const moments = "moments" in view ? view.moments ?? [] : [];
	const seating = "seating" in view ? view.seating ?? [] : [];
	const tasks = "tasks" in view ? view.tasks ?? [] : [];
	const vendor = "vendor" in view ? view.vendor : void 0;
	const vendors = "vendors" in view ? view.vendors ?? [] : [];
	const c = confirmed ?? guest?.confirmed ?? 0;
	const d = declined ?? guest?.declined ?? 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "aw-page aw-access",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "aw-kicker",
				children: [
					"Accès ",
					link.role,
					" · ",
					link.label
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: view.names.couple }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				(/* @__PURE__ */ new Date(view.names.date + "T12:00:00")).toLocaleDateString("fr-FR", {
					day: "numeric",
					month: "long",
					year: "numeric"
				}),
				" · ",
				view.names.place
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: view.names.dedication }),
			moments.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "La journée" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "aw-day",
				children: moments.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("time", { children: m.time }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [m.title, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
					m.place,
					" · ",
					m.lane
				] })] })] }, m.id))
			})] }),
			guest && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "aw-form",
				onSubmit: (e) => {
					e.preventDefault();
					setErr("");
					if (c + d > guest.count) {
						setErr("Les réponses dépassent les places.");
						return;
					}
					save(applyReply(memory, guest.id, c, d), "Réponse de " + guest.title).catch((er) => setErr(er.message));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: guest.title }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [guest.count, " places. Les montants du mariage ne sont pas dans cet accès."] }),
					seating.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Tables : ", seating.map((t) => "Table " + t.number + " · " + t.places).join(", ")] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Présents", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "number",
						min: 0,
						max: guest.count,
						value: c,
						onChange: (e) => setConfirmed(Number(e.target.value))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Absents", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "number",
						min: 0,
						max: guest.count,
						value: d,
						onChange: (e) => setDeclined(Number(e.target.value))
					})] }),
					err && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "aw-error",
						role: "alert",
						children: err
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "aw-solid",
						children: "Enregistrer la réponse"
					})
				]
			}),
			tasks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "aw-records",
				children: tasks.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: link.role === "temoin" || link.role === "organisateur" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: t.done,
						onChange: () => void save(applyTask(memory, t.id, !t.done, link.role === "temoin" ? "Témoin" : void 0), "Tâche " + t.title)
					}),
					t.title,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
						t.due,
						" · ",
						t.role
					] })
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.title }) }, t.id))
			}),
			vendor !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [vendor ? `${vendor.title} · ${vendor.category} · ${vendor.status}` : "Aucune fiche associée.", " Les montants ne sont pas affichés."] }),
			vendors.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "aw-note",
				children: "Vue organisateur : maisons et présences, sans enveloppe ni promesses."
			}),
			vendors.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "aw-records",
				children: vendors.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: v.title }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
					v.category,
					" · ",
					v.status
				] })] }, v.id))
			})
		]
	});
}
function CoupleSite() {
	const { memory, ready } = useWedding();
	if (!ready) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "aw-page",
		children: "Composition du site…"
	});
	const built = buildComposition(memory, "site");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "aw-site",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "aw-site-banner",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "aw-kicker",
					children: "Site des mariés"
				}), " Composition générée. Les coulisses et les montants n’y figurent pas. Ce n’est pas une adresse publique."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "aw-sr",
				children: couple(memory)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "aime-edition",
				dangerouslySetInnerHTML: { __html: built.pages[0] || "" }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "aw-page",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Go, {
					href: "/studio/site",
					className: "aw-textlink",
					children: "Revenir au studio"
				})
			})
		]
	});
}
export { CoupleSite as n, Transmit as r, AccessView as t };
