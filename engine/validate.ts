import { mapAvailable, moveNarration, placeOf, plainWord, puzzleKind, sceneChoices } from './engine';
import { CAST_RUNES, RUNES, SIGILS } from '../lib/runes';
import { CLASSES } from './rules';
import type { Act, Campaign, Choice, Cond, Effect, MediaAsset, OrderPuzzle, PuzzleDef, Scene } from './types';

/**
 * Vérifie la cohérence d'une campagne : scènes cibles, PNJ, objets, quêtes, médias.
 * Affiché dans l'Atelier pour repérer une faute de frappe dans le scénario.
 */
export function validateCampaign(campaign: Campaign, common: MediaAsset[]): string[] {
	const errors: string[] = [];
	const media = new Set([...campaign.media, ...common].map((m) => m.id));
	const sceneIds = new Set(Object.keys(campaign.scenes));
	const need = (cond: boolean, msg: string) => !cond && errors.push(msg);

	const checkConds = (where: string, conds?: Cond[]) => {
		for (const c of conds ?? []) {
			if ('item' in c) need(Boolean(campaign.items[c.item]), `${where} : objet inconnu « ${c.item} »`);
			if ('notItem' in c) need(Boolean(campaign.items[c.notItem]), `${where} : objet inconnu « ${c.notItem} »`);
			if ('quest' in c) need(Boolean(campaign.quests[c.quest]), `${where} : quête inconnue « ${c.quest} »`);
			if ('visited' in c) need(sceneIds.has(c.visited), `${where} : scène inconnue « ${c.visited} »`);
			if ('notVisited' in c) need(sceneIds.has(c.notVisited), `${where} : scène inconnue « ${c.notVisited} »`);
			if ('met' in c) need(Boolean(campaign.npcs[c.met]), `${where} : personnage inconnu « ${c.met} »`);
			if ('notMet' in c) need(Boolean(campaign.npcs[c.notMet]), `${where} : personnage inconnu « ${c.notMet} »`);
			if ('clue' in c) need(Boolean(campaign.clues?.[c.clue]), `${where} : indice inconnu « ${c.clue} »`);
			if ('notClue' in c) need(Boolean(campaign.clues?.[c.notClue]), `${where} : indice inconnu « ${c.notClue} »`);
			if ('cluesAmong' in c) for (const id of c.cluesAmong) need(Boolean(campaign.clues?.[id]), `${where} : indice inconnu « ${id} »`);
			if ('any' in c) checkConds(where, c.any);
		}
	};
	const checkEffects = (where: string, effects?: Effect[]) => {
		for (const e of effects ?? []) {
			checkConds(where, e.if);
			if ('addItem' in e) need(Boolean(campaign.items[e.addItem]), `${where} : objet inconnu « ${e.addItem} »`);
			if ('removeItem' in e) need(Boolean(campaign.items[e.removeItem]), `${where} : objet inconnu « ${e.removeItem} »`);
			if ('quest' in e) need(Boolean(campaign.quests[e.quest]), `${where} : quête inconnue « ${e.quest} »`);
			if ('clue' in e) need(Boolean(campaign.clues?.[e.clue]), `${where} : indice inconnu « ${e.clue} »`);
			if ('rune' in e) {
				need(e.rune in CAST_RUNES, `${where} : rune inconnue « ${e.rune} »`);
				if (e.sigil) need(SIGILS.some((s) => s.id === e.sigil), `${where} : rune des veilleurs inconnue « ${e.sigil} »`);
			}
		}
	};
	const checkTo = (where: string, to?: string) => to && need(sceneIds.has(to), `${where} : mène à une scène inconnue « ${to} »`);
	const reached = new Set<string>([campaign.startScene]);
	/** Un choix de scène ou une pastille de carte (`stay` : sans destination, on reste sur place). */
	const checkChoice = (cw: string, c: Choice, stay = false) => {
		if (c.rune) need(SIGILS.some((s) => s.id === c.rune), `${cw} : rune des veilleurs inconnue « ${c.rune} »`);
		checkConds(cw, c.if);
		checkEffects(cw, c.effects);
		checkTo(cw, c.to);
		if (c.to) reached.add(c.to);
		if (c.check) {
			for (const o of [c.check.success, c.check.failure]) {
				checkTo(cw, o.to);
				checkEffects(cw, o.effects);
				reached.add(o.to);
			}
		}
		if (!c.to && !c.check && !stay) errors.push(`${cw} : ni destination, ni test`);
		if (c.who) need(Boolean(campaign.npcs[c.who]), `${cw} : personnage inconnu « ${c.who} »`);
		if (c.effects?.some((e) => 'message' in e))
			errors.push(`${cw} : le résultat d’un choix se raconte (text, lu à voix haute), pas dans une bulle (message)`);
		if (c.check && c.text) errors.push(`${cw} : un choix à dé raconte son résultat dans success/failure, pas dans text`);
	};

	need(sceneIds.has(campaign.startScene), `Scène de départ inconnue « ${campaign.startScene} »`);
	for (const id of Object.keys(campaign.startItems ?? {})) need(Boolean(campaign.items[id]), `Sac de départ : objet inconnu « ${id} »`);
	for (const q of Object.values(campaign.quests)) {
		if (q.giver) need(Boolean(campaign.npcs[q.giver]), `Quête « ${q.id} » : personnage inconnu « ${q.giver} »`);
		for (const st of q.steps ?? []) {
			checkConds(`Quête « ${q.id} », étape « ${st.text} »`, st.done);
			checkConds(`Quête « ${q.id} », étape « ${st.text} »`, st.if);
			for (const id of st.count?.clues ?? []) need(Boolean(campaign.clues?.[id]), `Quête « ${q.id} » : indice inconnu « ${id} »`);
			need(Boolean(st.done || st.count), `Quête « ${q.id} », étape « ${st.text} » : rien ne dit quand elle est faite (done ou count)`);
		}
	}
	for (const [id, c] of Object.entries(campaign.clues ?? {})) checkConds(`Indice « ${id} »`, c.then?.done);
	for (const zone of Object.values(campaign.zones))
		for (const r of zone.recalls ?? []) need(sceneIds.has(r), `Zone ${zone.id} : rappel inconnu « ${r} »`);

	for (const zone of Object.values(campaign.zones)) for (const r of zone.recalls ?? []) reached.add(r);
	for (const zone of Object.values(campaign.zones))
		if (zone.map) need(Boolean(campaign.zoneMaps?.[zone.map]), `Zone ${zone.id} : carte inconnue « ${zone.map} »`);
	for (const [id, m] of Object.entries(campaign.zoneMaps ?? {})) {
		const mw = `Carte « ${id} »`;
		need(media.has(m.image), `${mw} : image inconnue « ${m.image} »`);
		for (const id of m.openAt ?? []) need(sceneIds.has(id), `${mw} : scène inconnue « ${id} » (openAt)`);
		need(new Set(m.pins.map((p) => p.id)).size === m.pins.length, `${mw} : deux pastilles ont le même identifiant`);
		for (const p of m.pins) {
			const pw = `${mw}, pastille « ${p.id} »`;
			need(p.x >= 0 && p.x <= 100 && p.y >= 0 && p.y <= 100, `${pw} : hors de l’image`);
			if (p.kind === 'perso') need(Boolean(p.npc && campaign.npcs[p.npc]), `${pw} : personnage inconnu « ${p.npc ?? ''} »`);
			if (p.marker) checkTo(pw, p.to);
			else checkChoice(pw, p, true);
		}
	}

	for (const s of Object.values(campaign.scenes)) {
		const w = `Scène « ${s.id} »`;
		need(Boolean(campaign.zones[s.zone]), `${w} : zone inconnue « ${s.zone} »`);
		for (const [k, v] of Object.entries(s.media ?? {})) {
			if (typeof v === 'boolean') continue; // réglage (musicNow), pas un fichier
			const ids = Array.isArray(v) ? v : [v];
			for (const id of ids) need(media.has(id), `${w} : média ${k} inconnu « ${id} »`);
		}
		for (const l of s.lines) {
			need(l.who === 'narrateur' || Boolean(campaign.npcs[l.who]), `${w} : PNJ inconnu « ${l.who} »`);
			checkConds(w, l.if);
		}
		checkEffects(w, s.onEnter);
		for (const r of s.redirects ?? []) {
			checkConds(w, r.if);
			checkTo(w, r.to);
			reached.add(r.to);
		}
		// Les actions libres (objets, talents, fouille) : comme un choix, sans libellé.
		for (const [where, act] of sceneActs(s)) {
			const aw = `${w}, ${where}`;
			checkConds(aw, act.if);
			checkEffects(aw, act.effects);
			checkTo(aw, act.to);
			if (act.to) reached.add(act.to);
			const there = act.to ? campaign.scenes[act.to] : undefined;
			if (there && !act.travel && placeOf(there) !== placeOf(s))
				errors.push(`${aw} : un objet ou un talent ne déplace pas le groupe (il montre son effet sur place) ; si le geste est un trajet, ajouter travel: true`);
			if (act.who) need(Boolean(campaign.npcs[act.who]), `${aw} : personnage inconnu « ${act.who} »`);
			if (act.effects?.some((e) => 'message' in e)) errors.push(`${aw} : le résultat se raconte (text, lu à voix haute), pas dans une bulle (message)`);
			if (act.roll) checkConds(aw, act.roll.easy?.if);
		}
		for (const id of Object.keys(s.uses ?? {})) need(Boolean(campaign.items[id]), `${w} : objet utilisable inconnu « ${id} »`);
		for (const id of Object.keys(s.talents ?? {})) need(id in CLASSES, `${w} : talent d’une classe inconnue « ${id} »`);
		for (const o of s.shop?.items ?? []) {
			need(Boolean(campaign.items[o.id]), `${w} : échoppe, objet inconnu « ${o.id} »`);
			need(o.price > 0, `${w} : échoppe, prix à zéro pour « ${o.id} »`);
			checkConds(`${w}, échoppe`, o.if);
			checkEffects(`${w}, échoppe`, o.effects);
		}
		if (s.search) {
			need(media.has(s.search.image), `${w} : image de fouille inconnue « ${s.search.image} »`);
			checkConds(`${w}, fouille`, s.search.lit);
			const ids = s.search.spots.map((p) => p.id);
			need(new Set(ids).size === ids.length, `${w} : fouille, deux endroits ont le même identifiant`);
			for (const p of s.search.spots) need(p.x >= 0 && p.x <= 100 && p.y >= 0 && p.y <= 100 && p.r > 0, `${w} : fouille, « ${p.id} » hors de l’image`);
		}
		const choices = s.choices ?? [];
		if (s.next) need(sceneIds.has(s.next), `${w} : lieu « autour » inconnu « ${s.next} »`);
		if (s.puzzle) {
			const pz = s.puzzle;
			checkPuzzle(w, pz, need, media);
			if (pz.kind === 'regard' && pz.asker) need(Boolean(campaign.npcs[pz.asker]), `${w} : mini-jeu (regard), personnage inconnu « ${pz.asker} »`);
			if (pz.help) checkConds(w, pz.help.if);
			for (const o of [pz.success, pz.giveUp.outcome]) {
				checkTo(w, o.to);
				checkEffects(w, o.effects);
				reached.add(o.to);
			}
		}
		// La carte compte comme une sortie : une scène de zone cartographiée peut n'avoir aucun choix, ou un seul.
		if (!s.combat && !s.ending && !s.puzzle && !s.search && !mapAvailable(campaign, s)) {
			const total = sceneChoices(campaign, s).length;
			need(total > 0, `${w} : aucune sortie (ni choix, ni carte, ni combat, ni fin)`);
			need(total === 0 || total >= 2, `${w} : un seul choix possible (il en faut toujours au moins deux)`);
		}
		if (s.map === false) need(Boolean(campaign.zones[s.zone]?.map), `${w} : map: false dans une zone qui n’a pas de carte`);
		choices.forEach((c, i) => checkChoice(`${w}, choix ${i + 1}`, c));
		if (s.combat) {
			need(!s.combat.enemy.image || media.has(s.combat.enemy.image), `${w} : image d’ennemi inconnue`);
			for (const f of s.combat.foes ?? []) need(!f.image || media.has(f.image), `${w} : image inconnue pour ${f.name}`);
			// Une bande est écrite pour une table de 6 ; les créatures partent des deux rangées du haut (14 cases).
			need(!s.combat.foes || s.combat.foes.length <= 12, `${w} : 12 créatures au plus dans une bande`);
			for (const o of [s.combat.victory, s.combat.defeat, s.combat.talk?.outcome, s.combat.flee?.outcome]) {
				if (!o) continue;
				checkTo(w, o.to);
				checkEffects(w, o.effects);
				reached.add(o.to);
			}
		}
	}
	for (const npc of Object.values(campaign.npcs))
		if (npc.portrait) need(media.has(npc.portrait), `PNJ ${npc.id} : portrait inconnu « ${npc.portrait} »`);
	need(media.has(campaign.cover), `Couverture inconnue « ${campaign.cover} »`);
	for (const s of Object.values(campaign.scenes))
		if (s.place) need(Boolean(campaign.places?.[s.place]), `Scène « ${s.id} » : lieu inconnu « ${s.place} »`);
	for (const id of Object.keys(campaign.lights ?? {})) need(media.has(id), `Lumières posées sur une image inconnue « ${id} »`);

	for (const id of sceneIds) if (!reached.has(id)) errors.push(`Scène « ${id} » : jamais atteinte`);
	for (const m of untoldMoves(campaign)) errors.push(m);
	for (const f of deadFlags(campaign)) errors.push(`Fil abandonné : le drapeau « ${f} » est posé mais ne change jamais rien (une réplique, un choix…)`);
	// Piège : un drapeau posé à l'arrivée (onEnter, sans condition) est déjà là quand les répliques s'affichent.
	// Une réplique « si pas encore X » dans la même scène ne serait donc jamais lue.
	for (const s of Object.values(campaign.scenes)) {
		const set = new Set((s.onEnter ?? []).flatMap((e) => ('setFlag' in e && !('if' in e && e.if?.length) ? [e.setFlag] : [])));
		s.lines.forEach((l, i) => {
			for (const c of l.if ?? []) if ('notFlag' in c && set.has(c.notFlag)) errors.push(`${s.id} : la réplique ${i + 1} ne sera jamais lue (« ${c.notFlag} » est posé à l'arrivée dans la scène)`);
		});
	}
	// Les sons des mini-jeux doivent exister dans lib/puzzle-sounds.ts.
	const SOUNDS = new Set(['cloche-petite', 'cloche-moyenne', 'cloche-grave', 'cloche-grande', 'clochette', 'goutte', 'grondement', 'sifflement']);
	for (const s of Object.values(campaign.scenes)) {
		const order = s.puzzle && puzzleKind(s.puzzle) === 'ordre' ? (s.puzzle as OrderPuzzle) : undefined;
		for (const p of order?.pieces ?? []) if (p.sound) need(SOUNDS.has(p.sound), `${s.id} : son de mini-jeu inconnu « ${p.sound} »`);
		for (const id of order?.listen?.sequence ?? []) need(SOUNDS.has(id), `${s.id} : son à écouter inconnu « ${id} »`);
	}
	return errors;
}

/**
 * Un fil narratif ne doit jamais tomber à plat : tout drapeau posé (indice, rencontre, vision…)
 * doit être relu quelque part, par une condition de réplique, de choix, d'effet ou d'aiguillage.
 */
export function deadFlags(campaign: Campaign): string[] {
	const set = new Set<string>();
	const used = new Set<string>();
	const conds = (cs?: Cond[]) => {
		for (const c of cs ?? []) {
			if ('flag' in c) used.add(c.flag);
			if ('notFlag' in c) used.add(c.notFlag);
			if ('of' in c) c.of.forEach((f) => used.add(f));
			if ('any' in c) conds(c.any);
		}
	};
	const effects = (es?: Effect[]) => {
		for (const e of es ?? []) {
			conds(e.if);
			if ('setFlag' in e) set.add(e.setFlag);
		}
	};
	const choice = (c: Choice) => {
		conds(c.if);
		effects(c.effects);
		effects(c.check?.success.effects);
		effects(c.check?.failure.effects);
	};
	for (const m of Object.values(campaign.zoneMaps ?? {})) m.pins.filter((p) => !p.marker).forEach(choice);
	for (const z of Object.values(campaign.zones)) if (z.leashUntil) used.add(z.leashUntil);
	// Le journal relit aussi des drapeaux (étapes des quêtes, pistes des indices), et l'échoppe en pose.
	for (const q of Object.values(campaign.quests)) q.steps?.forEach((st) => (conds(st.done), conds(st.if)));
	for (const c of Object.values(campaign.clues ?? {})) conds(c.then?.done);
	for (const s of Object.values(campaign.scenes)) {
		s.lines.forEach((l) => conds(l.if));
		effects(s.onEnter);
		s.redirects?.forEach((r) => conds(r.if));
		s.shop?.items.forEach((o) => (conds(o.if), effects(o.effects)));
		for (const c of s.choices ?? []) choice(c);
		effects(s.puzzle?.success.effects);
		effects(s.puzzle?.giveUp.outcome.effects);
		const slowIf = s.puzzle && puzzleKind(s.puzzle) === 'ordre' ? (s.puzzle as OrderPuzzle).slowIf : undefined;
		if (slowIf) used.add(slowIf);
		conds(s.puzzle?.help?.if);
		conds(s.search?.lit);
		for (const [, act] of sceneActs(s)) {
			conds(act.if);
			effects(act.effects);
		}
		if (s.combat) for (const o of [s.combat.victory, s.combat.defeat, s.combat.talk?.outcome, s.combat.flee?.outcome]) effects(o?.effects);
	}
	return [...set].filter((f) => !used.has(f)).sort();
}

/**
 * On ne change jamais de lieu sans le raconter : chaque déplacement d'une zone à une autre doit avoir
 * soit une phrase de transition (campaign.transitions), soit un texte dans le choix ou l'issue du dé,
 * soit une scène d'arrivée qui raconte elle-même le trajet (transition: false).
 */
export function untoldMoves(campaign: Campaign): string[] {
	const out = new Set<string>();
	const check = (from: string, to: string, told: boolean) => {
		const a = campaign.scenes[from];
		const b = campaign.scenes[to];
		if (!a || !b || told || b.transition === false || placeOf(a) === placeOf(b)) return;
		if (!moveNarration(campaign, a, b, false).length)
			out.add(`Changement de lieu non raconté : de « ${placeOf(a)} » à « ${placeOf(b)} » (${from} → ${to}) : ajouter une sortie, un trajet, une arrivée ou un texte au choix`);
	};
	for (const s of Object.values(campaign.scenes)) {
		for (const { choice: c } of sceneChoices(campaign, s)) {
			if (c.check) {
				check(s.id, c.check.success.to, Boolean(c.check.success.text));
				check(s.id, c.check.failure.to, Boolean(c.check.failure.text));
			} else check(s.id, c.to ?? s.id, Boolean(c.text));
		}
		if (s.combat)
			for (const o of [s.combat.victory, s.combat.defeat, s.combat.talk?.outcome, s.combat.flee?.outcome])
				if (o) check(s.id, o.to, Boolean(o.text));
		for (const [, act] of sceneActs(s)) if (act.to) check(s.id, act.to, Boolean(act.text));
	}
	// Les pastilles d'une carte : depuis chaque lieu de la carte (une fois par lieu de départ).
	const fromPlace = new Map<string, string>();
	for (const s of Object.values(campaign.scenes)) if (mapAvailable(campaign, s) && !fromPlace.has(placeOf(s))) fromPlace.set(placeOf(s), s.id);
	for (const from of fromPlace.values()) {
		const map = campaign.zoneMaps?.[campaign.zones[campaign.scenes[from].zone]?.map ?? ''];
		for (const p of map?.pins ?? []) {
			if (p.marker) continue;
			if (p.check) {
				check(from, p.check.success.to, Boolean(p.check.success.text));
				check(from, p.check.failure.to, Boolean(p.check.failure.text));
			} else if (p.to) check(from, p.to, Boolean(p.text));
		}
	}
	return [...out];
}

/** Les actions libres d'une scène (objets, talents, endroits à fouiller), avec où elles sont. */
export function sceneActs(s: Scene): [string, Act][] {
	return [
		...Object.entries(s.uses ?? {}).map(([id, a]): [string, Act] => [`objet « ${id} »`, a]),
		...Object.entries(s.talents ?? {}).map(([id, a]): [string, Act] => [`talent « ${id} »`, a!]),
		...(s.search?.spots ?? []).map((p): [string, Act] => [`fouille « ${p.id} »`, p]),
	].flatMap(([w, a]): [string, Act][] => (a.roll ? [[w, a], [`${w} (dé raté)`, a.roll.failure]] : [[w, a]]));
}

/** Un mini-jeu se tient : sa solution existe sur son plateau. */
function checkPuzzle(w: string, pz: PuzzleDef, need: (ok: boolean, msg: string) => void, media: Set<string>) {
	const m = `${w} : mini-jeu (${puzzleKind(pz)})`;
	switch (pz.kind) {
		case 'taquin':
			need(media.has(pz.image), `${m}, image inconnue « ${pz.image} »`);
			need([4, 8, 16, 32].includes(pz.tiles), `${m}, 4, 8, 16 ou 32 cases`);
			return;
		case 'decode':
			need(pz.answers.length > 0 && pz.answers.every((a) => plainWord(a).length > 0), `${m}, il faut au moins une réponse`);
			if (pz.mode === 'runes') need([...pz.text].every((c) => c === ' ' || RUNES[c.toLowerCase()]), `${m}, lettres sans rune (seulement a-z et espaces)`);
			return;
		case 'chemin': {
			const inside = ([x, y]: [number, number]) => x >= 0 && x <= 100 && y >= 0 && y <= 100;
			need(pz.route.length >= 2, `${m}, la route a besoin d'au moins un départ et une arrivée`);
			need(pz.route.every(inside), `${m}, un point de la route sort du cadre`);
			for (const k of pz.marks) need(inside([k.x, k.y]), `${m}, repère « ${k.label} » hors du cadre`);
			if (pz.image) need(media.has(pz.image), `${m}, image inconnue « ${pz.image} »`);
			return;
		}
		case 'regard':
			need(pz.images.length > 0, `${m}, il faut au moins une image`);
			for (const img of pz.images) need(media.has(img), `${m}, image inconnue « ${img} »`);
			need(pz.questions.length > 0, `${m}, il faut au moins une question`);
			for (const q of pz.questions) need(q.options.length >= 2 && q.answer >= 0 && q.answer < q.options.length, `${m}, la question « ${q.text} » n'a pas de bonne réponse parmi ses choix`);
			return;
		case 'points': {
			const ids = new Set(pz.dots.map((d) => d.id));
			need(ids.size === pz.dots.length, `${m}, deux points ont le même identifiant`);
			for (const d of pz.dots) {
				need(!d.id.includes('-'), `${m}, un identifiant de point ne contient pas de tiret (« ${d.id} »)`);
				need(d.x >= 0 && d.x <= 100 && d.y >= 0 && d.y <= 100, `${m}, point « ${d.id} » hors du cadre`);
			}
			for (const e of pz.solution) {
				const [a, b, extra] = e.split('-');
				need(ids.has(a) && ids.has(b) && a !== b && extra === undefined, `${m}, trait inconnu « ${e} »`);
			}
			return;
		}
		default: {
			const pieces = new Set(pz.pieces.map((p) => p.id));
			const slots = new Set(pz.slots.map((p) => p.id));
			for (const [slot, piece] of Object.entries(pz.solution)) {
				need(slots.has(slot), `${m}, case inconnue « ${slot} »`);
				need(pieces.has(piece), `${m}, pièce inconnue « ${piece} »`);
			}
			need(Object.keys(pz.solution).length === slots.size, `${m}, chaque case doit avoir sa pièce`);
		}
	}
}
