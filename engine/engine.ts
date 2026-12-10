import { BOARD, approach, distance, hexKey, neighbors, reachable, sameHex, startPositions, type Hex } from './board';
import { ABILITIES, CLASSES, ENEMY_INITIATIVE, GRUDGE_MAX, STAT_LABEL, TALENTS, blocksOf, countFace, evaluateRoll, hitsOf, initiativeOf, levelFromXp, notesOf, rollD6, rollDice, type Ability, type AbilityId, type RollResult } from './rules';
import { voiceHash } from './voices';
import { scoreFigure, scoreRoute, type Pt, type Stroke } from '../lib/trace';
import type {
	Act,
	Affliction,
	Campaign,
	Character,
	CheckDef,
	Choice,
	CombatDef,
	CombatState,
	FoeDef,
	FoeState,
	Intent,
	Cond,
	Effect,
	Game,
	GameEvent,
	GameState,
	Line,
	MapPin,
	OrderPuzzle,
	Outcome,
	PuzzleDef,
	PuzzleKind,
	Quest,
	QuestStep,
	Scene,
	StatKey,
	StepResult,
	StunKind,
	ZoneMap,
} from './types';

/* ------------------------------------------------------------------ */
/* Outils                                                              */
/* ------------------------------------------------------------------ */

const clone = <T>(v: T): T => structuredClone(v);

const LOG_MAX = 300;
/** Au-delà de ce nombre de scènes loin du pivot (toutes zones confondues), un rappel se déclenche. */
const MAX_EXCURSION = 9;

function log(state: GameState, kind: GameState['log'][number]['kind'], text: string) {
	state.log.push({ turn: state.turn, kind, text });
	if (state.log.length > LOG_MAX) state.log.splice(0, state.log.length - LOG_MAX);
}

function addFlag(state: GameState, flag: string) {
	if (!state.flags.includes(flag)) state.flags.push(flag);
}

export function hasFlag(state: GameState, flag: string) {
	return state.flags.includes(flag);
}

export function getScene(campaign: Campaign, id: string): Scene {
	const scene = campaign.scenes[id];
	if (!scene) throw new Error(`Scène introuvable : ${id}`);
	return scene;
}

export function activeHeroes(party: Character[]) {
	return party.filter((c) => c.pv > 0);
}

/* ------------------------------------------------------------------ */
/* État initial                                                        */
/* ------------------------------------------------------------------ */

export function createInitialState(campaign: Campaign): GameState {
	return {
		version: 1,
		campaignId: campaign.id,
		sceneId: campaign.startScene,
		turn: 0,
		flags: [],
		visited: [],
		quests: {},
		bag: { ...campaign.startItems },
		gold: campaign.startGold,
		excursion: { total: 0, zone: '', steps: 0 },
		spokes: 0,
		combat: null,
		firstVisit: true,
		log: [],
		ended: false,
	};
}

/** Démarre la partie : entre dans la première scène. */
export function startGame(campaign: Campaign, party: Character[]): StepResult {
	const state = createInitialState(campaign);
	return enterScene(campaign, { state, party: clone(party) }, campaign.startScene, []);
}

/* ------------------------------------------------------------------ */
/* Conditions                                                          */
/* ------------------------------------------------------------------ */

export function evalCond(game: Game, cond: Cond): boolean {
	const { state, party } = game;
	if ('flag' in cond) return hasFlag(state, cond.flag);
	if ('notFlag' in cond) return !hasFlag(state, cond.notFlag);
	if ('item' in cond) return (state.bag[cond.item] ?? 0) > 0;
	if ('notItem' in cond) return !((state.bag[cond.notItem] ?? 0) > 0);
	if ('quest' in cond) return (state.quests[cond.quest] ?? 'none') === cond.status;
	if ('visited' in cond) return state.visited.includes(cond.visited);
	if ('notVisited' in cond) return !state.visited.includes(cond.notVisited);
	if ('min' in cond) return cond.of.filter((f) => hasFlag(state, f)).length >= cond.min;
	if ('gold' in cond) return state.gold >= cond.gold;
	if ('hasClass' in cond) return party.some((c) => c.classId === cond.hasClass);
	if ('notClass' in cond) return !party.some((c) => c.classId === cond.notClass);
	if ('firstVisit' in cond) return Boolean(state.firstVisit) === cond.firstVisit;
	if ('met' in cond) return (state.met ?? []).includes(cond.met);
	if ('notMet' in cond) return !(state.met ?? []).includes(cond.notMet);
	if ('clue' in cond) return (state.clues ?? []).includes(cond.clue);
	if ('notClue' in cond) return !(state.clues ?? []).includes(cond.notClue);
	if ('tries' in cond) return (state.tries?.[state.sceneId] ?? 0) >= cond.tries;
	if ('cluesAmong' in cond) {
		const n = cond.cluesAmong.filter((c) => (state.clues ?? []).includes(c)).length;
		return n >= (cond.atLeast ?? 0) && (cond.under === undefined || n < cond.under);
	}
	if ('any' in cond) return cond.any.some((c) => evalCond(game, c));
	return true;
}

export function evalAll(game: Game, conds?: Cond[]) {
	return !conds || conds.every((c) => evalCond(game, c));
}

export function visibleLines(game: Game, scene: Scene): Line[] {
	return scene.lines.filter((l) => evalAll(game, l.if));
}

function onceKey(sceneId: string, index: number) {
	return `choix:${sceneId}#${index}`;
}

export interface VisibleChoice {
	index: number;
	choice: Choice;
	/** Choix emprunté au lieu « autour » (scene.next) : affiché dans un second groupe. */
	around: boolean;
}

/**
 * Tous les choix d'une scène : les siens, puis ceux du lieu autour (scene.next), sans ceux
 * qui ramènent ici ou qui doublonnent une destination déjà proposée. Liste fixe (indépendante
 * de l'état) : l'index d'un choix est donc stable d'un tour à l'autre.
 */
export function sceneChoices(campaign: Campaign, scene: Scene): { choice: Choice; around: boolean; key: string }[] {
	const own = (scene.choices ?? []).map((choice, i) => ({ choice, around: false, key: onceKey(scene.id, i) }));
	if (!scene.next) return own;
	const hub = campaign.scenes[scene.next];
	if (!hub) return own;
	const taken = new Set(own.map(({ choice }) => choice.to).filter(Boolean));
	// Un choix « une seule fois » emprunté garde la clé du lieu d'origine : pris ici ou là-bas, il disparaît partout.
	const around = (hub.choices ?? [])
		.map((choice, i) => ({ choice, around: true, key: onceKey(hub.id, i) }))
		.filter(({ choice: c }) => c.to !== scene.id && !(c.to && taken.has(c.to)));
	return [...own, ...around];
}

export function visibleChoices(campaign: Campaign, game: Game, scene: Scene): VisibleChoice[] {
	return sceneChoices(campaign, scene)
		.map(({ choice, around, key }, index) => ({ choice, index, around, key }))
		.filter(({ choice, key }) => {
			if (choice.once && hasFlag(game.state, key)) return false;
			return evalAll(game, choice.if);
		})
		.map(({ choice, index, around }) => ({ choice, index, around }));
}

/**
 * Ce qu'un choix va donner, pour l'annoncer sur son bouton (calculé à blanc, rien n'est enregistré) :
 * - `new` : un lieu jamais visité ;
 * - `news` : un lieu déjà vu, mais il s'y dit quelque chose de nouveau, ou il reste un chemin jamais pris ;
 * - `seen` : rien de neuf là-bas ;
 * - `null` : on ne peut pas savoir (un dé, un combat, un mini-jeu) ou on reste sur place.
 * Les phrases de retour (`firstVisit: false`) ne comptent pas comme du neuf.
 */
export type ChoiceHint = 'new' | 'news' | 'seen' | null;
export function choiceHint(campaign: Campaign, game: Game, ref: ChoiceRef): ChoiceHint {
	const scene = getScene(campaign, game.state.sceneId);
	const choice = choiceAt(campaign, scene, ref)?.choice;
	// Revenir au lieu « autour » (scene.next) : ses chemins sont déjà proposés ici, pas d'étiquette.
	if (!choice || choice.check || !choice.to || choice.to === scene.id || choice.to === scene.next) return null;
	let result: StepResult;
	try {
		result = takeChoice(campaign, game, ref);
	} catch {
		return null;
	}
	const dest = getScene(campaign, result.state.sceneId);
	if (dest.id === scene.id || dest.combat || dest.puzzle || dest.ending) return null;
	if (!game.state.visited.includes(dest.id)) return 'new';
	const heard = new Set(game.state.heard ?? []);
	const fresh = visibleLines(result, dest).some((l) => !l.if?.some((c) => 'firstVisit' in c && c.firstVisit === false) && !heard.has(voiceHash(l.who, l.text)));
	if (fresh) return 'news';
	const unexplored = visibleChoices(campaign, result, dest).some(
		({ choice: c, around }) => !around && !c.check && c.to && c.to !== scene.id && !result.state.visited.includes(c.to),
	);
	return unexplored ? 'news' : 'seen';
}

/** Un choix de la scène (son index) ou une pastille de la carte de la zone (son identifiant). */
export type ChoiceRef = number | string;

/** La carte de la zone où se trouve la scène (plusieurs zones voisines peuvent la partager). */
export function zoneMapOf(campaign: Campaign, scene: Scene): { id: string; map: ZoneMap } | undefined {
	const id = campaign.zones[scene.zone]?.map;
	const map = id ? campaign.zoneMaps?.[id] : undefined;
	return id && map ? { id, map } : undefined;
}

/** La carte est-elle proposée ici ? Jamais en plein combat, à la fin, devant un mini-jeu ou un choix imposé. */
export function mapAvailable(campaign: Campaign, scene: Scene) {
	const found = zoneMapOf(campaign, scene);
	if (!found || scene.map === false || scene.combat || scene.ending || scene.puzzle) return false;
	return !found.map.openAt || found.map.openAt.includes(scene.id);
}

const pinKey = (mapId: string, pinId: string) => `pastille:${mapId}:${pinId}`;

/** Les pastilles visibles maintenant (conditions remplies, « une seule fois » pas encore prises), repères compris. */
export function visiblePins(campaign: Campaign, game: Game, scene: Scene): MapPin[] {
	const found = zoneMapOf(campaign, scene);
	if (!found || !mapAvailable(campaign, scene)) return [];
	return found.map.pins.filter((p) => !(p.once && hasFlag(game.state, pinKey(found.id, p.id))) && evalAll(game, p.if));
}

function choiceAt(campaign: Campaign, scene: Scene, ref: ChoiceRef) {
	if (typeof ref === 'number') return sceneChoices(campaign, scene)[ref];
	const found = zoneMapOf(campaign, scene);
	const pin = found?.map.pins.find((p) => p.id === ref);
	return found && pin && !pin.marker ? { choice: pin as Choice, around: false, key: pinKey(found.id, pin.id) } : undefined;
}

/* ------------------------------------------------------------------ */
/* Effets                                                              */
/* ------------------------------------------------------------------ */

function applyXp(c: Character, amount: number, events: GameEvent[]) {
	const before = levelFromXp(c.xp);
	c.xp += amount;
	const after = levelFromXp(c.xp);
	if (after > before) {
		events.push({ kind: 'toast', text: `${c.name} passe niveau ${after} !`, tone: 'good' });
	}
}

export function applyEffects(campaign: Campaign, game: Game, effects: Effect[] | undefined, events: GameEvent[]) {
	if (!effects) return;
	const { state, party } = game;
	for (const e of effects) {
		if (!evalAll(game, e.if)) continue;

		if ('setFlag' in e) addFlag(state, e.setFlag);
		else if ('clearFlag' in e) state.flags = state.flags.filter((f) => f !== e.clearFlag);
		else if ('addItem' in e) {
			const qty = e.qty ?? 1;
			state.bag[e.addItem] = (state.bag[e.addItem] ?? 0) + qty;
			const name = campaign.items[e.addItem]?.name ?? e.addItem;
			// Tout objet trouvé surgit au milieu de l'écran, puis file en orbe jusqu'au sac (en plus grand, avec sa
			// description, s'il compte vraiment : `trophy`).
			events.push({ kind: 'item-found', itemId: e.addItem, qty });
			events.push({ kind: 'sfx', id: 'sfx-objet' });
			log(state, 'effect', `Objet obtenu : ${name}`);
		} else if ('removeItem' in e) {
			const left = (state.bag[e.removeItem] ?? 0) - 1;
			if (left > 0) state.bag[e.removeItem] = left;
			else delete state.bag[e.removeItem];
		} else if ('gold' in e) {
			state.gold = Math.max(0, state.gold + e.gold);
			events.push({
				kind: 'toast',
				text: `${e.gold >= 0 ? `+${e.gold}` : `−${-e.gold}`} pièces d’argent · bourse du groupe : ${state.gold} 🪙`,
				tone: e.gold >= 0 ? 'good' : 'info',
			});
		} else if ('heal' in e) {
			for (const c of party) c.pv = e.heal === 'full' ? c.pvMax : Math.min(c.pvMax, c.pv + e.heal);
			events.push({ kind: 'sfx', id: 'sfx-soin' });
			events.push({
				kind: 'toast',
				text: e.heal === 'full' ? 'Le groupe est en pleine forme.' : `Le groupe récupère ${e.heal} PV.`,
				tone: 'good',
			});
		} else if ('damage' in e) {
			const targets = e.target === 'random' ? pickRandom(activeHeroes(party)) : activeHeroes(party);
			for (const c of targets) {
				c.pv = Math.max(0, c.pv - e.damage);
				events.push({ kind: 'toast', text: `${c.name} perd ${e.damage} PV.`, tone: 'bad' });
				log(state, 'effect', `${c.name} perd ${e.damage} PV`);
			}
			if (targets.length) events.push({ kind: 'sfx', id: 'sfx-blessure' });
		} else if ('xp' in e) {
			for (const c of party) applyXp(c, e.xp, events);
			events.push({ kind: 'toast', text: `+${e.xp} points d’expérience pour chacun`, tone: 'good' });
		} else if ('quest' in e) {
			const quest = campaign.quests[e.quest];
			const current = state.quests[e.quest];
			if (current === e.status) continue;
			// Une mission refaisable se reprend une fois finie ; les autres ne se rouvrent jamais.
			if (e.status === 'active' && current && !(quest?.repeatable && current === 'done')) continue;
			state.quests[e.quest] = e.status;
			if (!quest) continue;
			const label = quest.reward
				? e.status === 'active' ? 'Mission acceptée' : e.status === 'done' ? 'Mission accomplie' : 'Mission ratée'
				: e.status === 'active' ? 'Nouvelle quête débloquée' : e.status === 'done' ? 'Quête accomplie' : 'Quête échouée';
			events.push({ kind: 'toast', text: `${label} : ${quest.title}`, tone: e.status === 'failed' ? 'bad' : 'good', quest: e.quest });
			events.push({ kind: 'sfx', id: 'sfx-quete' });
			log(state, 'quest', `${label} : ${quest.title}`);
			if (e.status === 'done' && quest.xp) {
				for (const c of party) applyXp(c, quest.xp, events);
				events.push({ kind: 'toast', text: `+${quest.xp} points d’expérience pour chacun`, tone: 'good' });
			}
		} else if ('rest' in e) {
			for (const c of party) {
				c.pv = c.pvMax;
				c.powerReady = true;
			}
			events.push({ kind: 'toast', text: 'Repos : PV et pouvoirs rechargés.', tone: 'good' });
		} else if ('message' in e) {
			events.push({ kind: 'toast', text: e.message, tone: 'info' });
		} else if ('rune' in e) {
			events.push({ kind: 'rune', rune: e.rune, ok: e.ok, sigil: e.sigil });
		} else if ('clue' in e) {
			if ((state.clues ?? []).includes(e.clue)) continue;
			state.clues = [...(state.clues ?? []), e.clue];
			const clue = campaign.clues?.[e.clue];
			events.push({ kind: 'toast', text: `🔎 Indice noté dans le journal : ${clue?.title ?? e.clue}`, tone: 'good' });
			events.push({ kind: 'sfx', id: 'sfx-quete' });
			log(state, 'effect', `Indice : ${clue?.title ?? e.clue}`);
		}
	}
}

function pickRandom<T>(list: T[]): T[] {
	if (!list.length) return [];
	return [list[Math.floor(Math.random() * list.length)]];
}

/* ------------------------------------------------------------------ */
/* Déplacements : entrée en scène, laisse et rappels                   */
/* ------------------------------------------------------------------ */

/**
 * Choisit la scène réellement jouée : si le groupe s'est trop éloigné du pivot
 * dans une zone « en laisse », on bascule sur un événement de rappel.
 */
function resolveDestination(campaign: Campaign, state: GameState, targetId: string): string {
	const target = getScene(campaign, targetId);
	// Rester dans le même lieu (une question à un PNJ, une conversation…) ne compte pas comme un pas,
	// et ne déclenche jamais de rappel : on ne coupe pas la parole à quelqu'un.
	const current = campaign.scenes[state.sceneId];
	if (targetId === state.sceneId || (current && placeOf(current) === placeOf(target))) return targetId;
	if (target.hub) {
		state.excursion = { total: 0, zone: target.zone, steps: 0 };
		return targetId;
	}
	const zone = campaign.zones[target.zone];
	const leashed = zone?.leash && !(zone.leashUntil && hasFlag(state, zone.leashUntil));
	// Revenir dans un lieu sûr (l'auberge…) remet l'excursion à zéro, même sans passer par le pivot.
	if (!leashed || !zone) {
		state.excursion = { total: 0, zone: target.zone, steps: 0 };
		return targetId;
	}

	const ex = state.excursion;
	ex.total += 1;
	ex.steps = ex.zone === zone.id ? ex.steps + 1 : 1;
	ex.zone = zone.id;
	const tooFar = ex.steps > (zone.leash ?? Infinity) || ex.total > MAX_EXCURSION;
	if (target.noRecall || !tooFar) return targetId;

	const recalls = zone.recalls ?? [];
	if (!recalls.length) return targetId;
	// Priorité aux rappels jamais vus ; sinon au hasard parmi tous.
	const fresh = recalls.filter((r) => !state.visited.includes(r));
	const pool = fresh.length ? fresh : recalls;
	state.excursion = { total: 0, zone: '', steps: 0 };
	return pool[Math.floor(Math.random() * pool.length)];
}

export function enterScene(campaign: Campaign, game: Game, targetId: string, events: GameEvent[]): StepResult {
	const next: Game = { state: clone(game.state), party: clone(game.party) };
	const { state } = next;
	const from = campaign.scenes[state.sceneId];
	rememberMet(campaign, game, next.state, from);
	let sceneId = resolveDestination(campaign, state, targetId);
	const interrupted = sceneId !== targetId; // un rappel coupe le trajet : pas de phrase de trajet
	let scene = getScene(campaign, sceneId);
	// Aiguillages en chaîne (3 sauts maximum pour éviter les boucles).
	for (let hop = 0; hop < 3; hop += 1) {
		const redirect = scene.redirects?.find((r) => evalAll(next, r.if));
		if (!redirect) break;
		sceneId = redirect.to;
		scene = getScene(campaign, sceneId);
	}

	// Se situer dans l'espace (docs/conventions.md) : quand on change de lieu, on raconte la sortie,
	// le trajet d'une zone à l'autre, puis l'arrivée. Si le choix raconte déjà le trajet, il remplace sortie et trajet.
	if (from && !interrupted && scene.transition !== false) {
		for (const text of moveNarration(campaign, from, scene, events.some((e) => e.kind === 'narration')))
			events.push({ kind: 'narration', text });
	}

	// Revenir dans une scène sans l'avoir résolue compte comme un essai : l'indice de secours finit par venir.
	if (from && from.id !== sceneId && state.visited.includes(sceneId)) bumpTries(state, sceneId);
	state.sceneId = sceneId;
	state.turn += 1;
	state.firstVisit = !state.visited.includes(sceneId);
	if (state.firstVisit) state.visited.push(sceneId);
	log(state, 'scene', scene.title);

	for (const id of scene.media?.sfx ?? []) events.push({ kind: 'sfx', id });
	applyEffects(campaign, next, scene.onEnter, events);

	state.combat = null;
	if (scene.combat) {
		startCombat(next, scene.combat, events);
		// Le monstre peut avoir l'initiative : il agit avant le premier héros.
		advanceCombat(next, scene.combat, events);
	}

	if (scene.ending) state.ended = true;

	// Ce qui va être entendu : phrases de résultat, lignes de la scène, texte de fin.
	const said: [string, string][] = [
		...events.filter((e): e is Extract<GameEvent, { kind: 'narration' }> => e.kind === 'narration').map((e): [string, string] => [e.who ?? 'narrateur', e.text]),
		...visibleLines(next, scene).map((l): [string, string] => [l.who, l.text]),
		...(scene.ending ? [['narrateur', scene.ending.text] as [string, string]] : []),
	];
	const heard = new Set(state.heard ?? []);
	const fresh: string[] = [];
	for (const [who, text] of said) {
		const h = voiceHash(who, text);
		if (!heard.has(h)) fresh.push(h);
		heard.add(h);
	}
	state.heard = [...heard];

	return { ...next, events, fresh };
}

/**
 * Les personnages rencontrés : en quittant une scène, ceux qui y ont parlé au groupe sont retenus.
 * La scène en cours n'en fait pas partie : « déjà rencontré » veut dire « avant d'arriver ici ».
 * Une vieille sauvegarde (sans la liste) la reconstruit d'après les scènes visitées.
 */
function rememberMet(campaign: Campaign, game: Game, state: GameState, from: Scene | undefined) {
	const met = new Set(state.met ?? []);
	if (!state.met)
		for (const id of state.visited) for (const l of campaign.scenes[id]?.lines ?? []) if (l.who !== 'narrateur' && id !== state.sceneId) met.add(l.who);
	if (from) for (const l of visibleLines(game, from)) if (l.who !== 'narrateur') met.add(l.who);
	state.met = [...met];
}

export function placeOf(scene: Scene) {
	return scene.place ?? scene.zone;
}

/** Phrases qui accompagnent un déplacement d'une scène à une autre (sortie, trajet, arrivée). */
export function moveNarration(campaign: Campaign, from: Scene, to: Scene, narrated: boolean): string[] {
	const a = placeOf(from);
	const b = placeOf(to);
	if (a === b) return [];
	const out: string[] = [];
	if (!narrated) {
		const leave = campaign.places?.[a]?.leave;
		const otherZone = from.zone !== to.zone;
		const leaveText = leave?.[b] ?? (otherZone ? leave?.['>'] : undefined) ?? leave?.['*'];
		if (leaveText) out.push(leaveText);
		const transition = from.zone !== to.zone ? campaign.transitions?.[`${from.zone}>${to.zone}`] : undefined;
		if (transition) out.push(transition);
	}
	const arrive = campaign.places?.[b]?.arrive;
	const arriveText = arrive?.[a] ?? (from.zone !== to.zone ? arrive?.['>'] : undefined) ?? arrive?.['*'];
	if (arriveText) out.push(arriveText);
	return out;
}

/** Prochain porte-parole : on fait tourner la parole autour de la table. */
function nextSpokes(game: Game) {
	if (game.party.length) game.state.spokes = (game.state.spokes + 1) % game.party.length;
}

/** Choix simple (sans dé). */
export function takeChoice(campaign: Campaign, game: Game, ref: ChoiceRef): StepResult {
	const scene = getScene(campaign, game.state.sceneId);
	const entry = choiceAt(campaign, scene, ref);
	if (!entry) throw new Error('Choix invalide');
	const { choice } = entry;
	const events: GameEvent[] = [];
	const work: Game = { state: clone(game.state), party: clone(game.party) };
	if (choice.once) addFlag(work.state, entry.key);
	if (choice.text) events.push({ kind: 'narration', text: choice.text, who: choice.who });
	applyEffects(campaign, work, choice.effects, events);
	nextSpokes(work);
	return enterScene(campaign, work, choice.to ?? scene.id, events);
}

/* ------------------------------------------------------------------ */
/* Actions libres : objets du sac, talents, fouille, échoppe           */
/* ------------------------------------------------------------------ */

function bumpTries(state: GameState, sceneId: string) {
	state.tries = { ...state.tries, [sceneId]: (state.tries?.[sceneId] ?? 0) + 1 };
}

/** Une action libre réussie : on la raconte, on applique ses effets, puis on change de scène ou on relit celle-ci. */
function performAct(campaign: Campaign, work: Game, scene: Scene, act: Act, doneKey: string, events: GameEvent[]): StepResult {
	if (!act.again) addFlag(work.state, doneKey);
	if (act.text) {
		events.push({ kind: 'narration', text: act.text, who: act.who });
		// Dans la chronique aussi : on doit pouvoir retrouver ce que le geste a donné.
		log(work.state, 'effect', act.text);
	}
	applyEffects(campaign, work, act.effects, events);
	nextSpokes(work);
	return enterScene(campaign, work, act.to ?? scene.id, events);
}

/** Cette action libre marche-t-elle ici, maintenant ? */
function actReady(game: Game, act: Act | undefined, doneKey: string): act is Act {
	return Boolean(act) && evalAll(game, act!.if) && (Boolean(act!.again) || !hasFlag(game.state, doneKey));
}

/** Rien ne se passe : une petite phrase (en bulle, pas lue), et un essai de plus pour l'indice de secours. */
function fumble(work: Game, text: string): StepResult {
	bumpTries(work.state, work.state.sceneId);
	return { ...work, events: [{ kind: 'sfx', id: 'sfx-echec' }, { kind: 'toast', text, tone: 'info' }] };
}

const NOTHING_ITEM = [
	(n: string) => `Vous agitez ${n} dans tous les sens… il ne se passe rien.`,
	(n: string) => `${n} ? Bonne idée, mais pas ici.`,
	(n: string) => `Rien ne se passe. ${n} retourne au fond du sac.`,
];

/** Utiliser un objet du sac dans la scène (la corde devant le puits…). */
export function tryItem(campaign: Campaign, game: Game, itemId: string): StepResult {
	const scene = getScene(campaign, game.state.sceneId);
	const work: Game = { state: clone(game.state), party: clone(game.party) };
	if (!(work.state.bag[itemId] > 0)) throw new Error('Cet objet n’est pas dans le sac');
	const act = scene.uses?.[itemId];
	const key = `fait:${scene.id}:objet:${itemId}`;
	const name = campaign.items[itemId]?.name ?? itemId;
	if (!actReady(work, act, key)) return fumble(work, `🎒 ${NOTHING_ITEM[Math.floor(Math.random() * NOTHING_ITEM.length)](name)}`);
	if (act.roll) throw new Error('Ce geste se tente aux dés (actRoll)');
	log(work.state, 'effect', `On utilise : ${name}`);
	if (act.consume) applyEffects(campaign, work, [{ removeItem: itemId }], []);
	return performAct(campaign, work, scene, act, key, []);
}

/** Un héros utilise le talent de sa classe dans la scène (l'oreille du barde, la magie du mage…). */
export function tryTalent(campaign: Campaign, game: Game, heroId: string): StepResult {
	const scene = getScene(campaign, game.state.sceneId);
	const work: Game = { state: clone(game.state), party: clone(game.party) };
	const hero = work.party.find((c) => c.id === heroId);
	if (!hero) throw new Error('Héros inconnu');
	const act = scene.talents?.[hero.classId];
	const key = `fait:${scene.id}:talent:${hero.classId}`;
	const talent = TALENTS[hero.classId];
	if (!actReady(work, act, key)) return fumble(work, `${talent.icon} ${hero.name} ${talent.nothing}`);
	if (act.roll) throw new Error('Ce geste se tente aux dés (actRoll)');
	log(work.state, 'effect', `${hero.name} : ${talent.name}`);
	return performAct(campaign, work, scene, act, key, []);
}

/** D'où vient un geste : un objet du sac, ou le talent d'un héros. */
export type ActSource = { item: string } | { talent: string };

function actOf(campaign: Campaign, game: Game, src: ActSource) {
	const scene = getScene(campaign, game.state.sceneId);
	if ('item' in src) return { scene, act: scene.uses?.[src.item], key: `fait:${scene.id}:objet:${src.item}` };
	const hero = game.party.find((c) => c.id === src.talent);
	return { scene, hero, act: hero ? scene.talents?.[hero.classId] : undefined, key: `fait:${scene.id}:talent:${hero?.classId}` };
}

/** Ce geste se tente aux dés, ici et maintenant ? Alors : la caractéristique, la difficulté, et qui lance (un talent : son héros). */
export function actRoll(campaign: Campaign, game: Game, src: ActSource) {
	const { act, key } = actOf(campaign, game, src);
	if (!act?.roll || !actReady(game, act, key)) return null;
	const easy = act.roll.easy && evalAll(game, act.roll.easy.if);
	return { stat: act.roll.stat, difficulty: easy ? act.roll.easy!.difficulty : act.roll.difficulty, heroId: 'talent' in src ? src.talent : undefined };
}

/** Le dé d'un geste est lancé : réussi, le geste se joue ; raté, son `failure` (on peut retenter). */
export function resolveActRoll(campaign: Campaign, game: Game, src: ActSource, heroId: string, roll: RollResult, usedRerollBy?: string): StepResult {
	const work: Game = { state: clone(game.state), party: clone(game.party) };
	const { scene, act, key } = actOf(campaign, work, src);
	if (!act?.roll) throw new Error('Ce geste ne se tente pas aux dés');
	if (usedRerollBy) spendPower(work, usedRerollBy);
	const hero = work.party.find((c) => c.id === heroId);
	const what = 'item' in src ? (campaign.items[src.item]?.name ?? src.item) : TALENTS[hero?.classId ?? 'barde'].name;
	log(work.state, 'roll', `${hero?.name ?? '?'} tente (${what}) : ${roll.die} + ${roll.stat} = ${roll.total} → ${roll.success ? 'réussite' : 'échec'}`);
	const events: GameEvent[] = [{ kind: 'sfx', id: roll.success ? 'sfx-succes' : 'sfx-echec' }];
	if ('item' in src && act.consume && roll.success) applyEffects(campaign, work, [{ removeItem: src.item }], events);
	if (roll.success) return withEvents(performAct(campaign, work, scene, act, key, []), events);
	bumpTries(work.state, scene.id);
	return withEvents(performAct(campaign, work, scene, { ...act.roll.failure, again: true }, `${key}:rate`, []), events);
}

function withEvents(r: StepResult, before: GameEvent[]): StepResult {
	return { ...r, events: [...before, ...r.events] };
}

/** Échoppe : ce qui est à vendre maintenant (certains objets n'apparaissent qu'après un indice). */
export function shopItems(game: Game, scene: Scene) {
	return (scene.shop?.items ?? []).filter((o) => evalAll(game, o.if));
}

/** Fouille : les endroits qu'on peut cliquer maintenant (la pièce éclairée, et leurs conditions remplies). */
export function searchSpots(game: Game, scene: Scene) {
	const s = scene.search;
	if (!s || !evalAll(game, s.lit)) return [];
	return s.spots.filter((p) => evalAll(game, p.if)).map((p) => ({ spot: p, found: hasFlag(game.state, `fouille:${scene.id}:${p.id}`) }));
}

/** Fouille : on clique un endroit de l'illustration. */
export function searchSpot(campaign: Campaign, game: Game, spotId: string): StepResult {
	const scene = getScene(campaign, game.state.sceneId);
	const work: Game = { state: clone(game.state), party: clone(game.party) };
	const entry = searchSpots(work, scene).find((e) => e.spot.id === spotId);
	if (!entry || entry.found) throw new Error('Rien à fouiller ici');
	log(work.state, 'effect', `Fouille : ${entry.spot.label}`);
	return performAct(campaign, work, scene, { ...entry.spot, again: false }, `fouille:${scene.id}:${spotId}`, []);
}

/** Échoppe : acheter un objet (s'il reste assez d'argent dans la bourse du groupe). */
export function buyItem(campaign: Campaign, game: Game, itemId: string): StepResult {
	const scene = getScene(campaign, game.state.sceneId);
	const work: Game = { state: clone(game.state), party: clone(game.party) };
	const offer = shopItems(work, scene).find((o) => o.id === itemId);
	if (!offer) throw new Error('Rien de tel à vendre ici');
	const name = campaign.items[itemId]?.name ?? itemId;
	const events: GameEvent[] = [];
	if (work.state.gold < offer.price) {
		events.push({ kind: 'sfx', id: 'sfx-echec' });
		events.push({ kind: 'toast', text: `🪙 Pas assez d’argent pour ${name} : il manque ${offer.price - work.state.gold} pièce${offer.price - work.state.gold > 1 ? 's' : ''}. Le tableau des missions de l’auberge paie bien…`, tone: 'bad' });
		return { ...work, events };
	}
	log(work.state, 'effect', `Achat : ${name} (${offer.price} pièces)`);
	applyEffects(campaign, work, [{ gold: -offer.price }, { addItem: itemId }, ...(offer.effects ?? [])], events);
	return { ...work, events };
}

/* ------------------------------------------------------------------ */
/* Journal : étapes des quêtes, objectif du moment                     */
/* ------------------------------------------------------------------ */

export interface StepView {
	step: QuestStep;
	done: boolean;
	/** Avec un compteur : combien sont trouvés. */
	have?: number;
}

/** Les étapes visibles d'une quête, cochées ou non. Une quête finie a toutes ses étapes cochées. */
export function questSteps(game: Game, quest: Quest): StepView[] {
	const finished = game.state.quests[quest.id] === 'done';
	return (quest.steps ?? [])
		.filter((step) => evalAll(game, step.if))
		.map((step) => {
			const have = step.count ? step.count.clues.filter((c) => (game.state.clues ?? []).includes(c)).length : undefined;
			const counted = step.count ? (have ?? 0) >= step.count.need : true;
			const met = step.done ? evalAll(game, step.done) : !step.count ? false : true;
			return { step, done: finished || (counted && met), have };
		});
}

/**
 * L'objectif du moment, pour le bandeau 🎯 : la première étape à faire de la quête principale en cours
 * (sinon d'une quête secondaire). Rien quand tout est fini.
 */
export function currentGoal(campaign: Campaign, game: Game): { quest: Quest; step?: StepView } | null {
	const active = Object.entries(game.state.quests)
		.filter(([, status]) => status === 'active')
		.map(([id]) => campaign.quests[id])
		.filter(Boolean);
	active.sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'principale' ? -1 : 1));
	for (const quest of active) {
		const step = questSteps(game, quest).find((s) => !s.done);
		if (step || !quest.steps?.length) return { quest, step };
	}
	return null;
}

/* ------------------------------------------------------------------ */
/* Tests de caractéristique                                            */
/* ------------------------------------------------------------------ */

export function rollFor(character: Character, stat: StatKey, difficulty: CheckDef['difficulty'], die: number) {
	return evaluateRoll(die, character.stats[stat], difficulty);
}

/** Applique l'issue d'un test une fois le dé définitivement lancé. */
export function resolveCheck(
	campaign: Campaign,
	game: Game,
	ref: ChoiceRef,
	characterId: string,
	roll: RollResult,
	usedRerollBy?: string,
): StepResult {
	const scene = getScene(campaign, game.state.sceneId);
	const entry = choiceAt(campaign, scene, ref);
	const choice = entry?.choice;
	if (!entry || !choice?.check) throw new Error('Ce choix ne demande pas de test');
	const events: GameEvent[] = [];
	const work: Game = { state: clone(game.state), party: clone(game.party) };
	if (choice.once) addFlag(work.state, entry.key);
	if (usedRerollBy) spendPower(work, usedRerollBy);

	const hero = work.party.find((c) => c.id === characterId);
	const outcome: Outcome = roll.success ? choice.check.success : choice.check.failure;
	log(
		work.state,
		'roll',
		`${hero?.name ?? '?'} tente ${STAT_LABEL[choice.check.stat]} : ${roll.die} + ${roll.stat} = ${roll.total} → ${roll.success ? 'réussite' : 'échec'}`,
	);
	events.push({ kind: 'sfx', id: roll.success ? 'sfx-succes' : 'sfx-echec' });
	if (outcome.text) events.push({ kind: 'narration', text: outcome.text });
	applyEffects(campaign, work, choice.effects, events);
	applyEffects(campaign, work, outcome.effects, events);
	nextSpokes(work);
	return enterScene(campaign, work, outcome.to, events);
}

/** Le module d'un mini-jeu (les anciens mini-jeux, sans `kind`, sont des « ordre »). */
export function puzzleKind(pz: PuzzleDef): PuzzleKind {
	return pz.kind ?? 'ordre';
}

/** L'aide du mini-jeu est là (objet utilisé, talent, ou pour les sons le drapeau `slowIf`). */
export function puzzleHelped(game: Game, pz: PuzzleDef) {
	if (pz.help && evalAll(game, pz.help.if)) return true;
	return puzzleKind(pz) === 'ordre' && Boolean((pz as OrderPuzzle).slowIf && hasFlag(game.state, (pz as OrderPuzzle).slowIf!));
}

/** Une réponse : case → pièce (ordre), cases dans l'ordre (taquin, chemin), traits (points), texte (lecture). */
/** Ce qu'on propose : des pièces placées, un ordre de cases, un mot, ou des traits à main levée (chemin, points). */
export type PuzzleAnswer = Record<string, string> | number[] | string[] | string | Stroke[];

/** Sans majuscules, accents, espaces ni ponctuation : « Albe ! » = « albe ». */
export function plainWord(text: string) {
	return text
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]/g, '');
}

/** Les traits à main levée d'une réponse (rien si ce n'en est pas). */
function strokesOf(answer: PuzzleAnswer): Stroke[] {
	return Array.isArray(answer) ? (answer as unknown[]).filter((s): s is Stroke => Array.isArray(s)) : [];
}

/** Combien de réponses justes, sur combien (et, pour les points, combien de traits en trop). */
export function scorePuzzle(pz: PuzzleDef, answer: PuzzleAnswer): { right: number; total: number; extra?: number } {
	switch (pz.kind) {
		case 'taquin': {
			const order = Array.isArray(answer) ? (answer as number[]) : [];
			return { right: order.filter((tile, at) => tile === at).length, total: pz.tiles };
		}
		case 'decode': {
			const word = typeof answer === 'string' ? plainWord(answer) : '';
			return { right: pz.answers.some((a) => plainWord(a) === word) ? 1 : 0, total: 1 };
		}
		case 'chemin': {
			const strokes = strokesOf(answer);
			return scoreRoute(pz.route, strokes[strokes.length - 1] ?? [], pz.ratio ?? 16 / 9, pz.tolerance ?? 6);
		}
		case 'regard': {
			const picks = Array.isArray(answer) ? (answer as unknown[]) : [];
			return { right: pz.questions.filter((q, i) => picks[i] === q.answer).length, total: pz.questions.length };
		}
		case 'points': {
			const at = new Map(pz.dots.map((d) => [d.id, [d.x, d.y] as Pt]));
			const segments = pz.solution.map((e) => e.split('-').map((id) => at.get(id)!) as [Pt, Pt]);
			return scoreFigure(segments, strokesOf(answer), 1, pz.tolerance ?? 11);
		}
		default: {
			const placed = answer && typeof answer === 'object' && !Array.isArray(answer) ? (answer as Record<string, string>) : {};
			const slots = Object.keys(pz.solution);
			return { right: slots.filter((k) => placed[k] === pz.solution[k]).length, total: slots.length };
		}
	}
}

/** Mini-jeu : le groupe propose une solution. Juste : la suite ; sinon, on sait ce qui est juste, et un indice arrive. */
export function solvePuzzle(campaign: Campaign, game: Game, answer: PuzzleAnswer): StepResult {
	const scene = getScene(campaign, game.state.sceneId);
	const pz = scene.puzzle;
	if (!pz) throw new Error('Pas de mini-jeu ici');
	const events: GameEvent[] = [];
	const work: Game = { state: clone(game.state), party: clone(game.party) };
	const { right, total, extra } = scorePuzzle(pz, answer);
	if (right === total && !extra) {
		events.push({ kind: 'sfx', id: 'sfx-succes' });
		log(work.state, 'effect', `${pz.title} : résolu !`);
		if (pz.success.text) events.push({ kind: 'narration', text: pz.success.text });
		applyEffects(campaign, work, pz.success.effects, events);
		nextSpokes(work);
		return enterScene(campaign, work, pz.success.to, events);
	}
	work.state.puzzleTries = { ...work.state.puzzleTries, [scene.id]: (work.state.puzzleTries?.[scene.id] ?? 0) + 1 };
	events.push({ kind: 'sfx', id: 'sfx-echec' });
	events.push({ kind: 'puzzle-wrong', right, total, extra });
	log(work.state, 'effect', `${pz.title} : pas encore (${right} sur ${total}).`);
	return { ...work, events };
}

/** Mini-jeu : on laisse tomber (jamais bloquant). */
/**
 * Le « ? » d'un jeu sans son aide : le conteur dit son intrigue, comme une réplique (puis « Que faites-vous ? »),
 * et la quête qu'elle ouvre (une seule fois).
 */
export function askMystery(campaign: Campaign, game: Game): StepResult {
	const scene = getScene(campaign, game.state.sceneId);
	const pz = scene.puzzle;
	const work: Game = { state: clone(game.state), party: clone(game.party) };
	const events: GameEvent[] = [];
	if (pz?.mystery) {
		events.push({ kind: 'narration', text: pz.mystery });
		log(work.state, 'effect', pz.mystery);
	}
	if (pz?.mysteryQuest) applyEffects(campaign, work, [{ quest: pz.mysteryQuest, status: 'active' }], events);
	nextSpokes(work);
	return enterScene(campaign, work, scene.id, events);
}

/**
 * Le sac a-t-il un objet qui aide le jeu de cette scène ? (un objet de `scene.uses` qui pose le drapeau de son aide)
 * Sert à montrer « Regarder dans l'inventaire » plutôt que le « ? » du mystère.
 */
export function puzzleAidInBag(game: Game, scene: Scene): boolean {
	const need = (scene.puzzle?.help?.if ?? []).flatMap((c) => ('flag' in c ? [c.flag] : []));
	return Object.entries(scene.uses ?? {}).some(
		([id, act]) => (game.state.bag[id] ?? 0) > 0 && (act.effects ?? []).some((e) => 'setFlag' in e && need.includes(e.setFlag)),
	);
}

export function giveUpPuzzle(campaign: Campaign, game: Game): StepResult {
	const scene = getScene(campaign, game.state.sceneId);
	const pz = scene.puzzle;
	if (!pz) throw new Error('Pas de mini-jeu ici');
	const events: GameEvent[] = [];
	const work: Game = { state: clone(game.state), party: clone(game.party) };
	log(work.state, 'effect', `${pz.title} : abandonné.`);
	if (pz.giveUp.outcome.text) events.push({ kind: 'narration', text: pz.giveUp.outcome.text });
	applyEffects(campaign, work, pz.giveUp.outcome.effects, events);
	nextSpokes(work);
	return enterScene(campaign, work, pz.giveUp.outcome.to, events);
}

function spendPower(game: Game, characterId: string) {
	const c = game.party.find((h) => h.id === characterId);
	if (c) c.powerReady = false;
}

/* ------------------------------------------------------------------ */
/* Pouvoirs hors combat                                                */
/* ------------------------------------------------------------------ */

/** Chant de courage du barde : +2 PV à tout le groupe (y compris les épuisés). */
export function bardSong(game: Game, bardId: string): StepResult {
	const work: Game = { state: clone(game.state), party: clone(game.party) };
	const bard = work.party.find((c) => c.id === bardId);
	const events: GameEvent[] = [];
	if (!bard || bard.classId !== 'barde' || !bard.powerReady) return { ...work, events };
	bard.powerReady = false;
	for (const c of work.party) c.pv = Math.min(c.pvMax, c.pv + 2);
	events.push({ kind: 'sfx', id: 'sfx-pouvoir' });
	events.push({ kind: 'toast', text: `${bard.name} entonne le Chant de courage : +2 PV pour tous.`, tone: 'good' });
	log(work.state, 'effect', `${bard.name} chante : +2 PV pour tous`);
	return { ...work, events };
}

/** Utiliser un objet du sac (potion…). */
export function consumeItem(campaign: Campaign, game: Game, itemId: string, targetId?: string): StepResult {
	const work: Game = { state: clone(game.state), party: clone(game.party) };
	const events: GameEvent[] = [];
	const item = campaign.items[itemId];
	if (!item?.use || !(work.state.bag[itemId] > 0)) return { ...work, events };
	const targets = item.use.target === 'all' ? work.party : work.party.filter((c) => c.id === targetId);
	for (const c of targets) c.pv = Math.min(c.pvMax, c.pv + item.use.heal);
	work.state.bag[itemId] -= 1;
	if (work.state.bag[itemId] <= 0) delete work.state.bag[itemId];
	events.push({ kind: 'sfx', id: 'sfx-soin' });
	events.push({
		kind: 'toast',
		text: `${item.name} : ${targets.map((t) => t.name).join(', ')} récupère ${item.use.heal} PV.`,
		tone: 'good',
	});
	return { ...work, events };
}

/* ------------------------------------------------------------------ */
/* Combat                                                              */
/* ------------------------------------------------------------------ */

function firstActor(party: Character[], from: number): number {
	for (let i = 0; i < party.length; i += 1) {
		const idx = (from + i) % party.length;
		if (party[idx].pv > 0) return idx;
	}
	return 0;
}

const livingFoes = (combat: CombatState) => combat.foes.filter((f) => f.hp > 0);
const heroState = (combat: CombatState, id: string) => (combat.heroes[id] ??= {});
const epuise = (c: Character) => (c.gender === 'm' ? 'épuisé' : c.gender === 'f' ? 'épuisée' : 'épuisé·e');
const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;

/**
 * Les créatures du combat, adaptées à la taille du groupe (valeurs écrites pour 4 héros).
 * - Une créature seule (`enemy`) : plus de héros, c'est plus de coups à encaisser par tour
 *   et plus de cibles à abattre ; ses PV et ses dés montent.
 * - Une bande (`foes`, écrite pour une table de 6) : plus de héros, plus de créatures.
 *   On garde les premières de la liste ; leurs PV sont ajustés pour que le total suive la même règle.
 */
export function foeScale(partySize: number) {
	// Au-delà de 4 héros, les coups grossissent à peine : c'est le nombre de créatures et leurs PV qui suivent.
	const damage = partySize <= 4 ? 0.1 + partySize * 0.225 : 1 + (partySize - 4) * 0.15;
	const extra = partySize > 4 ? 1 + (partySize - 4) * 0.1 : 1;
	return { hp: ((partySize * partySize + 4 * partySize) / 32) * extra, damage };
}

/** Nombre de créatures d'une bande écrite pour 6 héros, pour un groupe de `partySize`. */
const bandSize = (listed: number, partySize: number) => Math.min(listed, Math.max(2, Math.round((listed * partySize) / 6)));

/** PV d'une créature par cœur écrit (seule, ou dans une bande). Réglés au simulateur : personne ne l'abat d'un seul coup. */
const HP_SOLO = 1.3;
const HP_BAND = 2.2;
/** Dés 💀 d'une créature : sa force × DICE_PER + 1. */
const DICE_PER = 2.7;

/** Dés 🌑 de défense d'une créature : 1, 2 si difficile ; +1 pour un gros monstre seul. */
const defenseOf = (def: CombatDef, band: boolean) => (def.enemy.difficulty === 'difficile' ? 2 : 1) + (band ? 0 : 1);

function foesOf(def: CombatDef, party: Character[]): FoeState[] {
	const partySize = party.length;
	const { hp: scale, damage: hit } = foeScale(partySize);
	// Un coup ne met jamais KO d'un seul coup un héros en pleine forme : au plus la moitié des PV d'un héros moyen du groupe.
	const maxHit = Math.max(2, Math.round((0.5 * party.reduce((a, c) => a + c.pvMax, 0)) / Math.max(1, partySize)));
	const band = Boolean(def.foes && def.foes.length > 1);
	const all: FoeDef[] = def.foes?.length ? def.foes : [{ name: def.enemy.name, hearts: def.enemy.hearts }];
	const list = band ? all.slice(0, bandSize(all.length, partySize)) : all;
	// Bande : PV totaux = ceux de la bande à 4 héros × la règle de taille ; ses dés ne grossissent pas (le nombre suffit).
	const hearts = (n: number) => all.slice(0, n).reduce((a, f) => a + f.hearts, 0);
	const hpMul = band ? (scale * hearts(bandSize(all.length, 4))) / hearts(list.length) : scale;
	const diceMul = band ? 1 : hit;
	const dice = (force: number) => Math.max(2, Math.round((force * DICE_PER + 1) * diceMul));
	return list.map((f, i) => {
		const afflict = f.afflict ?? def.enemy.afflict;
		const spell = f.spell ?? (!band ? def.enemy.spell : undefined);
		const hp = Math.max(4, Math.round(f.hearts * hpMul * (band ? HP_BAND : HP_SOLO)));
		const resist = f.resist ?? def.enemy.resist ?? (def.enemy.difficulty === 'difficile' ? 1 : 0);
		return {
			id: `f${i + 1}`,
			name: f.name,
			hp,
			maxHp: hp,
			image: f.image ?? def.enemy.image,
			dice: f.dice ?? (!band ? def.enemy.dice : undefined) ?? dice(f.damage ?? def.enemy.damage),
			defense: f.defense ?? (!band ? def.enemy.defense : undefined) ?? defenseOf(def, band),
			move: f.move ?? def.enemy.move ?? 2,
			maxHit,
			range: f.range ?? def.enemy.range ?? 1,
			...(f.cleave || (!band && def.enemy.cleave) ? { cleave: true } : {}),
			// Un monstre seul face à 5 héros ou plus : une attaque de plus par tour (pas des coups plus gros).
			...(!band && (def.enemy.attacks || partySize >= 5) ? { attacks: (def.enemy.attacks ?? 1) + (partySize >= 5 ? 1 : 0) } : {}),
			...((f.stun ?? (!band ? def.enemy.stun : undefined)) ? { stun: f.stun ?? def.enemy.stun } : {}),
			...(spell ? { spell, ...(spell.kind === 'bolt' || spell.kind === 'blast' ? { spellDice: dice(spell.damage ?? 1) } : {}) } : {}),
			...(afflict ? { afflict } : {}),
			...(resist ? { resist } : {}),
		};
	});
}

/** Cases occupées (les créatures vaincues libèrent la leur ; les héros épuisés restent couchés là). */
function occupied(combat: CombatState, except?: string): Set<string> {
	const set = new Set<string>();
	for (const [id, h] of Object.entries(combat.pos)) {
		if (id === except) continue;
		const foe = combat.foes.find((f) => f.id === id);
		if (foe && foe.hp <= 0) continue;
		set.add(hexKey(h));
	}
	return set;
}

function nearestHero(heroes: Character[], combat: CombatState, from: Hex): Character | undefined {
	let best: Character | undefined;
	let bestD = Infinity;
	for (const c of heroes) {
		const d = distance(from, combat.pos[c.id]) + Math.random() * 0.5;
		if (d < bestD) {
			bestD = d;
			best = c;
		}
	}
	return best;
}

/**
 * Début du combat : placement sur le plateau (créatures en haut, aventuriers en bas, ceux du contact devant),
 * puis initiative : dé + vivacité de la classe ; les créatures : dé + bonus de difficulté.
 */
function startCombat(game: Game, def: CombatDef, events: GameEvent[]) {
	const foes = foesOf(def, game.party);
	const rolls = [
		...game.party.map((c) => ({ id: c.id, name: c.name, bonus: initiativeOf(c) })),
		{ id: 'enemy', name: def.enemy.name, bonus: ENEMY_INITIATIVE[def.enemy.difficulty] },
	].map((r) => {
		const die = rollD6();
		return { ...r, die, total: die + r.bonus };
	});
	// À égalité, les héros passent avant les monstres.
	rolls.sort((a, b) => b.total - a.total || (a.id === 'enemy' ? 1 : b.id === 'enemy' ? -1 : 0));

	const pos: Record<string, Hex> = {};
	const front = game.party.filter((c) => c.classId === 'guerrier' || c.classId === 'danseur');
	const back = game.party.filter((c) => !front.includes(c));
	startPositions(front.length, [BOARD.rows - 2]).forEach((h, i) => (pos[front[i].id] = h));
	startPositions(back.length, [BOARD.rows - 1]).forEach((h, i) => (pos[back[i].id] = h));
	startPositions(foes.length, [1, 0]).forEach((h, i) => (pos[foes[i].id] = h));

	game.state.combat = {
		foes,
		actor: firstActor(game.party, 0),
		round: 1,
		order: rolls.map((r) => r.id),
		turn: -1,
		initiative: Object.fromEntries(rolls.map((r) => [r.id, { die: r.die, bonus: r.bonus, total: r.total }])),
		ready: {},
		heroes: Object.fromEntries(game.party.map((c) => [c.id, {}])),
		pos,
		moved: false,
		phase: 'hero',
		intents: [],
	};
	// Le guerrier attire les regards dès le début.
	for (const c of game.party.filter((h) => h.classId === 'guerrier')) for (const f of foes) addThreat(f, c, 2);
	events.push({ kind: 'initiative', order: rolls });
	log(game.state, 'combat', `Initiative : ${rolls.map((r) => `${r.name} ${r.total}`).join(', ')}.`);
}

/** Menace : ce qu'un héros fait énerve les créatures (le guerrier et le Cœur-sauvage, davantage). */
function addThreat(foe: FoeState, hero: Character, amount: number) {
	if (amount <= 0) return;
	const k = CLASSES[hero.classId].threat ?? 1;
	foe.threat = { ...foe.threat, [hero.id]: (foe.threat?.[hero.id] ?? 0) + amount * k };
}

/** Menace d'un héros sur une créature. */
export const threatOf = (foe: FoeState, heroId: string) => foe.threat?.[heroId] ?? 0;

/** Le héros qui énerve le plus cette créature (parmi ceux debout). */
function angriestAt(foe: FoeState, party: Character[]): string | undefined {
	return activeHeroes(party)
		.filter((c) => threatOf(foe, c.id) > 0)
		.sort((a, b) => threatOf(foe, b.id) - threatOf(foe, a.id))[0]?.id;
}

/** Le sort de la créature est-il prêt ? */
const spellReady = (combat: CombatState, foe: FoeState) => Boolean(foe.spell) && (foe.spellReady ?? 0) <= combat.round;

/**
 * Chaque créature choisit ce qu'elle fait :
 * - elle lance le sort qu'elle préparait (à la place de son attaque) ;
 * - sinon elle attaque celui qui l'énerve le plus (la menace) parmi ceux qu'elle peut atteindre ce tour-ci, sinon le plus proche.
 */
function computeIntents(game: Game, combat: CombatState): Intent[] {
	const active = activeHeroes(game.party);
	const out: Intent[] = [];
	for (const foe of livingFoes(combat)) {
		if (foe.stunned) continue;
		const at = combat.pos[foe.id];
		if (foe.charging) {
			out.push({ foeId: foe.id, heroId: foe.charging.heroId ?? '', why: 'spell' });
			continue;
		}
		// Provocation : elle n'a d'yeux que pour lui.
		const taunter = foe.taunt ? active.find((c) => c.id === foe.taunt) : undefined;
		if (taunter) {
			out.push({ foeId: foe.id, heroId: taunter.id, why: 'threat' });
			continue;
		}
		const reach = active.filter((c) => distance(at, combat.pos[c.id]) <= foe.move + foe.range);
		const angry = (list: Character[]) => list.filter((c) => threatOf(foe, c.id) > 0).sort((a, b) => threatOf(foe, b.id) - threatOf(foe, a.id) || distance(at, combat.pos[a.id]) - distance(at, combat.pos[b.id]))[0];
		const top = angry(reach) ?? angry(active);
		if (top) out.push({ foeId: foe.id, heroId: top.id, why: 'threat' });
		else {
			const near = nearestHero(active, combat, at);
			if (near) out.push({ foeId: foe.id, heroId: near.id, why: 'near' });
		}
	}
	return out;
}

/** La jauge de Revanche du guerrier (💢) : elle garde jusqu'à ce nombre de points. */

/** Le tour des monstres : le poison les ronge, puis chacune agit. */
function enemyTurn(game: Game, def: CombatDef, events: GameEvent[]): 'done' | 'victory' {
	const combat = game.state.combat!;
	events.push({ kind: 'enemy-turn', name: def.enemy.name, attack: def.enemy.attack ?? `${capitalize(def.enemy.name)} attaque !` });
	for (const foe of livingFoes(combat)) {
		if (!foe.poison) continue;
		const amount = Math.min(1, foe.hp);
		foe.hp -= amount;
		foe.poison -= 1;
		if (!foe.poison) delete foe.poison;
		events.push({ kind: 'foe-poison', foeId: foe.id, name: foe.name, amount, dead: foe.hp <= 0 });
		log(game.state, 'combat', `Le poison ronge ${foe.name} : −1 PV${foe.hp <= 0 ? ', elle s’effondre !' : '.'}`);
	}
	if (!livingFoes(combat).length) return 'victory';
	resolveEnemies(game, events);
	// Une flèche (🏹) a pu abattre la dernière.
	return livingFoes(combat).length ? 'done' : 'victory';
}

/** Après son attaque : si son sort est prêt et qu'elle a quelqu'un à portée, elle le prépare (il partira au tour suivant). */
function maybePrepare(game: Game, foe: FoeState, events: GameEvent[]) {
	const combat = game.state.combat!;
	if (!spellReady(combat, foe) || foe.stunned) return;
	const sp = foe.spell!;
	const at = combat.pos[foe.id];
	const aim = activeHeroes(game.party)
		.filter((c) => distance(at, combat.pos[c.id]) <= sp.range)
		.sort((a, b) => threatOf(foe, b.id) - threatOf(foe, a.id))[0];
	if (sp.kind === 'rally' ? livingFoes(combat).length > 1 : aim) prepareSpell(game, foe, sp.kind === 'rally' ? '' : aim!.id, events);
}

/** La créature prépare son sort : on le voit venir, il partira à son prochain tour. */
function prepareSpell(game: Game, foe: FoeState, heroId: string, events: GameEvent[]) {
	const combat = game.state.combat!;
	const sp = foe.spell!;
	const at = heroId ? combat.pos[heroId] : undefined;
	const zone = sp.kind === 'blast' && at ? [at, ...neighbors(at)] : undefined;
	foe.charging = { ...(heroId ? { heroId } : {}), ...(zone ? { zone } : {}) };
	foe.spellReady = combat.round + sp.every;
	events.push({ kind: 'foe-charge', foeId: foe.id, name: foe.name, spell: sp.name, icon: sp.icon, text: sp.prepare, ...(zone ? { zone } : {}) });
	log(game.state, 'combat', `${capitalize(foe.name)} ${sp.prepare}`);
}

/** Le sort part. */
function castSpell(game: Game, foe: FoeState, events: GameEvent[]) {
	const combat = game.state.combat!;
	const sp = foe.spell!;
	const ch = foe.charging!;
	delete foe.charging;
	events.push({ kind: 'foe-cast', foeId: foe.id, name: foe.name, spell: sp.name, icon: sp.icon, spellKind: sp.kind });
	const active = activeHeroes(game.party);
	const target = active.find((c) => c.id === ch.heroId);
	const inReach = (c: Character) => distance(combat.pos[foe.id], combat.pos[c.id]) <= sp.range + 1;
	if (sp.kind === 'rally') {
		for (const f of livingFoes(combat)) if (f.id !== foe.id) f.rallied = (f.rallied ?? 0) + (sp.damage ?? 1);
		log(game.state, 'combat', `${capitalize(foe.name)} lance ${sp.name} : les autres lanceront plus de dés !`);
	} else if (sp.kind === 'blast') {
		const zone = new Set((ch.zone ?? []).map(hexKey));
		const hit = active.filter((c) => zone.has(hexKey(combat.pos[c.id])));
		log(game.state, 'combat', `${capitalize(foe.name)} lance ${sp.name}${hit.length ? '' : ' : tout le monde s’est écarté à temps !'}`);
		for (const c of hit) foeAttack(game, foe, c, events, { dice: foe.spellDice, spell: sp.name, afflict: sp.afflict });
	} else if (!target || !inReach(target)) {
		log(game.state, 'combat', `${capitalize(foe.name)} lance ${sp.name}… mais sa cible est hors de portée !`);
	} else if (sp.kind === 'sleep') {
		heroState(combat, target.id).stunned = true;
		events.push({ kind: 'foe-attack', foeId: foe.id, name: foe.name, heroId: target.id, amount: 0, shielded: 0, stunned: true, spell: sp.name });
		log(game.state, 'combat', `${capitalize(foe.name)} lance ${sp.name} : ${target.name} s’endort et passera son tour.`);
	} else foeAttack(game, foe, target, events, { dice: foe.spellDice, spell: sp.name, afflict: sp.afflict });
}

/** Les créatures agissent : sort, ou elle avance vers sa cible et frappe si elle l'atteint. */
function resolveEnemies(game: Game, events: GameEvent[]) {
	const combat = game.state.combat!;
	combat.intents = computeIntents(game, combat);
	for (const foe of livingFoes(combat)) {
		// La provocation ne dure qu'un tour (son intention est déjà choisie).
		delete foe.taunt;
		if (foe.stunned) {
			const reason = foe.stunKind ?? 'assomme';
			foe.stunned -= 1;
			if (!foe.stunned) {
				delete foe.stunned;
				delete foe.stunKind;
			}
			events.push({ kind: 'foe-skip', foeId: foe.id, name: foe.name, reason });
			// Le boss se reprend : on ne peut plus l'immobiliser avant d'avoir joué un tour.
			if (combat.foes.length === 1) foe.steady = combat.round + 1;
			const what = { piege: 'est coincée dans le piège', folie: 'tourne en rond, complètement folle', assomme: 'est encore sonnée' }[reason];
			log(game.state, 'combat', `${capitalize(foe.name)} ${what} et passe son tour.`);
			// Immobilisée : le sort qu'elle préparait s'éteint.
			if (foe.charging && foe.spell) {
				delete foe.charging;
				events.push({ kind: 'foe-fizzle', foeId: foe.id, name: foe.name, spell: foe.spell.name });
			}
			continue;
		}
		const active = activeHeroes(game.party);
		if (!active.length) break;
		if (foe.charging && foe.spell) {
			castSpell(game, foe, events);
			continue;
		}
		const intent = combat.intents.find((i) => i.foeId === foe.id);
		const target = active.find((c) => c.id === intent?.heroId) ?? nearestHero(active, combat, combat.pos[foe.id]);
		if (!target) break;
		const from = combat.pos[foe.id];
		const to = approach(from, combat.pos[target.id], foe.range, foe.move, occupied(combat, foe.id));
		if (!sameHex(from, to)) {
			combat.pos[foe.id] = to;
			events.push({ kind: 'foe-move', foeId: foe.id, from, to });
		}
		if (distance(to, combat.pos[target.id]) > foe.range) {
			log(game.state, 'combat', `${capitalize(foe.name)} s’approche de ${target.name}.`);
			maybePrepare(game, foe, events);
			continue;
		}
		const near = (h: Character) => h.pv > 0 && distance(combat.pos[foe.id], combat.pos[h.id]) <= 1;
		// Plusieurs attaques (le Loup) : la même cible, ou s'il est tombé, le héros le plus proche à sa portée.
		let aim: Character | undefined = target;
		for (let n = 0; n < (foe.attacks ?? 1) && aim && foe.hp > 0; n += 1) {
			// Coup balayé (la première attaque) : ceux qui sont collés à elle, à côté de sa cible (regardés avant le coup).
			const swept = foe.cleave && n === 0 ? activeHeroes(game.party).filter((h) => h.id !== aim!.id && near(h)) : [];
			foeAttack(game, foe, aim, events);
			for (const h of swept) if (foe.hp > 0 && h.pv > 0) foeAttack(game, foe, h, events, { cleave: true });
			if (aim.pv <= 0) aim = activeHeroes(game.party).filter((h) => distance(combat.pos[foe.id], combat.pos[h.id]) <= foe.range).sort((a, b) => distance(combat.pos[foe.id], combat.pos[a.id]) - distance(combat.pos[foe.id], combat.pos[b.id]))[0];
		}
		delete foe.rallied;
		if (foe.hp > 0) maybePrepare(game, foe, events);
	}
	combat.phase = 'hero';
	combat.intents = [];
}

interface Blow {
	cleave?: boolean;
	/** Un sort : ses dés, son nom, son mal. */
	dice?: number;
	spell?: string;
	afflict?: Affliction;
}

/**
 * Une créature frappe (ou son sort touche) : elle lance ses dés 💀, le héros lance ses dés de défense.
 * Chaque 🛡️ (ou face spéciale de défense, sauf 🔥) pare un 💀 ; ce qui passe, le bouclier l'encaisse d'abord, puis les PV.
 * Puis les faces spéciales du héros : ⭐ nourrit la Revanche du guerrier (💢), 🏹 renvoie une flèche (même de loin),
 * 🔥 donne au Cœur-sauvage des dés qui soignent à sa prochaine attaque, 🎵 soigne le compagnon le plus blessé.
 */
function foeAttack(game: Game, foe: FoeState, target: Character, events: GameEvent[], o: Blow = {}) {
	const combat = game.state.combat!;
	// Intervention : le guerrier collé à sa cible (et debout) prend le coup à sa place.
	const guardian = game.party.find((c) => c.pv > 0 && combat.heroes[c.id]?.covering === target.id && !combat.heroes[c.id]?.stunned && distance(combat.pos[c.id], combat.pos[target.id]) <= 1);
	const victim = guardian ?? target;
	const cls = CLASSES[victim.classId];
	const hs = heroState(combat, victim.id);
	const attack = rollDice('monstre-att', o.dice ?? foe.dice + (foe.rallied ?? 0));
	const defense = rollDice(cls.defenseDie, cls.defense + (hs.guard ?? 0));
	// Plafonné : personne n'est mis KO d'un seul coup.
	let blow = Math.min(foe.maxHit ?? Infinity, Math.max(0, hitsOf(attack) - blocksOf(defense)));
	const shielded = Math.min(hs.shield ?? 0, blow);
	blow -= shielded;
	if (hs.shield) {
		hs.shield -= shielded;
		if (!hs.shield) delete hs.shield;
	}
	const amount = Math.min(blow, victim.pv);
	victim.pv -= amount;
	// Gros coup : s'il porte, le héros peut être assommé.
	const stunned = !o.spell && amount > 0 && victim.pv > 0 && Boolean(foe.stun) && Math.random() < foe.stun!;
	if (stunned) hs.stunned = true;
	const mal = o.afflict ?? (o.spell ? undefined : foe.afflict);
	let afflict: string | undefined;
	if (amount > 0 && victim.pv > 0 && mal && Math.random() < (mal.chance ?? 1)) {
		hs.afflict = { ...mal };
		afflict = mal.name;
	}
	// 💢 Rancune : chaque ⭐ de sa défense met un point dans la jauge du guerrier (elle garde tout, jusqu'à GRUDGE_MAX).
	const stars = countFace(defense, 'star');
	if (stars && cls.abilities.some((id) => ABILITIES[id].revenge)) hs.grudge = Math.min(GRUDGE_MAX, (hs.grudge ?? 0) + stars);
	// 🔥 Rage de vivre : chaque flamme pare, et change une face 💥 en ❤️ à sa prochaine attaque.
	const flames = countFace(defense, 'rage');
	if (flames) hs.rage = Math.min(3, (hs.rage ?? 0) + flames);
	// 🎵 Chant de garde : le compagnon le plus blessé reprend des PV.
	const notes = countFace(defense, 'note');
	const wounded = notes
		? activeHeroes(game.party)
				.filter((c) => c.pv < c.pvMax)
				.sort((a, b) => a.pv / a.pvMax - b.pv / b.pvMax)[0]
		: undefined;
	const songHeal = wounded ? Math.min(notes, wounded.pvMax - wounded.pv) : 0;
	if (wounded) wounded.pv += songHeal;
	events.push({
		kind: 'foe-attack',
		foeId: foe.id,
		name: foe.name,
		heroId: victim.id,
		amount,
		shielded,
		attack,
		defense,
		...(afflict ? { afflict } : {}),
		...(o.cleave ? { cleave: true } : {}),
		...(guardian ? { coverFor: target.id } : {}),
		...(stunned ? { stunned } : {}),
		...(o.spell ? { spell: o.spell } : {}),
		...(flames ? { rage: hs.rage } : {}),
		...(wounded && songHeal ? { songTarget: wounded.id, songHeal } : {}),
	});
	const skulls = hitsOf(attack);
	const parts = [
		`${plural(skulls, 'coup')}, ${plural(blocksOf(defense), 'parade')}.`,
		shielded ? `Le bouclier encaisse ${shielded}.` : '',
		amount ? `${victim.name} perd ${amount} PV.` : !shielded ? `${victim.name} ne perd rien.` : '',
		afflict ? `${victim.name} souffre de ${afflict}.` : '',
		stunned ? `${victim.name} est assommé·e et passera son tour.` : '',
		flames ? `${victim.name} enrage : ${hs.rage} face${hs.rage! > 1 ? 's' : ''} 💥 deviendront ❤️ à sa prochaine attaque.` : '',
		wounded && songHeal ? `Chant de garde : ${wounded.name} +${songHeal} PV.` : '',
	].filter(Boolean);
	const verb = o.spell ? `touche avec ${o.spell}` : o.cleave ? 'balaie aussi' : 'frappe';
	log(game.state, 'combat', `${capitalize(foe.name)} ${verb} ${victim.name} : ${parts.join(' ')}`);
	if (victim.pv === 0) log(game.state, 'combat', `${victim.name} tombe, ${epuise(victim)} !`);
	// Riposte à l'arc : une flèche par 🏹, même de loin (pas contre un sort).
	const arrows = countFace(defense, 'arrow');
	if (!arrows || o.spell || foe.hp <= 0) return;
	const hurt = Math.min(arrows, foe.hp);
	foe.hp -= hurt;
	addThreat(foe, victim, hurt);
	events.push({ kind: 'riposte', heroId: victim.id, foeId: foe.id, name: foe.name, amount: hurt, dead: foe.hp <= 0 });
	log(game.state, 'combat', `${victim.name} décoche ${hurt > 1 ? `${hurt} flèches` : 'une flèche'}, ${foe.name} −${hurt} PV${foe.hp <= 0 ? ' (vaincue !)' : '.'}`);
}

/** Passe au suivant dans l'ordre de jeu ; les monstres agissent à leur place dans la file. */
function advanceCombat(game: Game, def: CombatDef, events: GameEvent[]): 'hero' | 'defeat' | 'victory' {
	const combat = game.state.combat!;
	const order = combat.order;
	for (let step = 0; step < order.length * 3; step += 1) {
		const turn = (combat.turn + 1) % order.length;
		if (turn === 0 && combat.turn >= 0) {
			combat.round += 1;
			// La colère retombe un peu à chaque tour : l'aggro bouge.
			for (const f of combat.foes) if (f.threat) for (const k of Object.keys(f.threat)) f.threat[k] *= 0.75;
		}
		combat.turn = turn;
		const id = order[turn];
		if (id === 'enemy') {
			if (enemyTurn(game, def, events) === 'victory') return 'victory';
			if (!activeHeroes(game.party).length) return 'defeat';
			continue;
		}
		const idx = game.party.findIndex((c) => c.id === id);
		const hero = game.party[idx];
		if (!hero || hero.pv <= 0) continue;
		const hs = combat.heroes[id];
		// Sa garde (Provocation, Intervention) tombe quand son tour revient.
		if (hs?.guard) delete hs.guard;
		if (hs?.covering) delete hs.covering;
		if (hs?.stunned) {
			delete hs.stunned;
			events.push({ kind: 'hero-skip', heroId: id });
			log(game.state, 'combat', `${hero.name}, encore sonné·e, passe son tour.`);
			continue;
		}
		// Début de son tour : son mal le ronge (le bouclier l'absorbe aussi).
		if (hs?.afflict) {
			const shielded = Math.min(hs.shield ?? 0, hs.afflict.damage);
			if (hs.shield) {
				hs.shield -= shielded;
				if (!hs.shield) delete hs.shield;
			}
			const amount = Math.min(hs.afflict.damage - shielded, hero.pv);
			hero.pv -= amount;
			events.push({ kind: 'affliction', heroId: id, name: hs.afflict.name, amount, ...(shielded ? { shielded } : {}) });
			log(game.state, 'combat', `${capitalize(hs.afflict.name)} : ${shielded ? `le bouclier en encaisse ${shielded}, ` : ''}${hero.name} perd ${amount} PV.`);
			hs.afflict.turns -= 1;
			if (hs.afflict.turns <= 0) delete hs.afflict;
			if (hero.pv === 0) {
				log(game.state, 'combat', `${hero.name} tombe, ${epuise(hero)} !`);
				if (!activeHeroes(game.party).length) return 'defeat';
				continue;
			}
		}
		combat.actor = idx;
		combat.moved = false;
		events.push({ kind: 'turn', heroId: id });
		return 'hero';
	}
	return activeHeroes(game.party).length ? 'hero' : 'defeat';
}

export type CombatAction =
	| { kind: 'move'; to: Hex }
	| { kind: 'ability'; ability: AbilityId; targets?: string[]; at?: Hex }
	| { kind: 'wait' }
	| { kind: 'resolve' }
	| { kind: 'talk'; roll: RollResult; rerollBy?: string }
	| { kind: 'flee'; roll: RollResult; rerollBy?: string };

/** La jauge 💢 a de quoi payer cette compétence. */
const affords = (combat: CombatState | undefined, hero: Character, ab: Ability) => (combat?.heroes[hero.id]?.grudge ?? 0) >= (ab.revenge ?? 0);

/**
 * Actions d'un héros en combat (les faces spéciales de ses dés ne sont pas des boutons).
 * En combat, une compétence qui en remplace une autre (la Revanche, jauge prête) prend sa place ; sinon elle n'apparaît pas.
 */
export function availableAbilities(hero: Character, combat?: CombatState): Ability[] {
	const all = CLASSES[hero.classId].abilities.map((id) => ABILITIES[id]).filter((a) => !a.passive);
	return all.flatMap((a) => {
		if (a.replaces) return [];
		const swap = all.find((b) => b.replaces === a.id);
		return [swap && affords(combat, hero, swap) ? swap : a];
	});
}

/** Tours à attendre avant de pouvoir relancer une compétence (0 : prête). */
export function cooldownLeft(combat: CombatState, hero: Character, ab: Ability): number {
	const at = combat.ready?.[hero.id]?.[ab.id];
	return at ? Math.max(0, at - combat.round) : 0;
}

/** Les faces spéciales de ses dés, affichées comme des passifs. */
export function passiveAbilities(hero: Character): Ability[] {
	return CLASSES[hero.classId].abilities.map((id) => ABILITIES[id]).filter((a) => a.passive);
}

/** Ce qu'une action peut viser depuis la case du héros (créatures et compagnons à portée). */
export function targetsFor(combat: CombatState, party: Character[], hero: Character, ab: Ability): { foes: FoeState[]; allies: Character[]; cells: Hex[] } {
	const here = combat.pos[hero.id];
	const range = ab.range ?? Infinity;
	const foes = ['foe', 'foes', 'all'].includes(ab.target) ? livingFoes(combat).filter((f) => distance(here, combat.pos[f.id]) <= range) : [];
	const allies = ab.target === 'ally' ? (ab.revive ? party : activeHeroes(party)).filter((c) => (c.id === hero.id ? Boolean(ab.self) : distance(here, combat.pos[c.id]) <= range)) : [];
	return { foes: foes.sort((a, b) => distance(here, combat.pos[a.id]) - distance(here, combat.pos[b.id])), allies, cells: ab.target === 'cell' ? coverCells(combat, party, hero, range) : [] };
}

/** Intervention : les cases libres, à portée, collées à un compagnon debout. */
function coverCells(combat: CombatState, party: Character[], hero: Character, range: number): Hex[] {
	const taken = occupied(combat, hero.id);
	const friends = activeHeroes(party).filter((c) => c.id !== hero.id);
	const cells: Hex[] = [];
	for (let r = 0; r < BOARD.rows; r += 1)
		for (let c = 0; c < BOARD.cols; c += 1) {
			const h = { c, r };
			if (taken.has(hexKey(h)) || distance(combat.pos[hero.id], h) > range) continue;
			if (friends.some((f) => distance(combat.pos[f.id], h) <= 1)) cells.push(h);
		}
	return cells;
}

/** Intervention : les compagnons qu'il peut défendre depuis cette case (ceux qui y sont collés). */
export function coverWards(combat: CombatState, party: Character[], hero: Character, at: Hex): Character[] {
	return activeHeroes(party).filter((c) => c.id !== hero.id && distance(combat.pos[c.id], at) <= 1);
}

/** Une action peut-elle être lancée maintenant (quelqu'un à portée) ? */
export function canUse(combat: CombatState, party: Character[], hero: Character, ab: Ability): boolean {
	// Exécution : seule la Double attaque peut repartir.
	if (combat.frenzy?.heroId === hero.id) return ab.id === combat.frenzy.ability && targetsFor(combat, party, hero, ab).foes.length > 0;
	if (cooldownLeft(combat, hero, ab)) return false;
	// La Revanche ne se montre que jauge prête (3 💢), à la place du Coup de bouclier.
	if (!availableAbilities(hero, combat).includes(ab) || !affords(combat, hero, ab)) return false;
	if (ab.target === 'party' || ab.target === 'none') return true;
	const t = targetsFor(combat, party, hero, ab);
	return ab.target === 'ally' ? t.allies.length > 0 : ab.target === 'cell' ? t.cells.length > 0 : t.foes.length > 0;
}

/** Cases où le héros peut aller ce tour-ci. */
export function moveOptions(combat: CombatState, hero: Character): Hex[] {
	if (combat.phase !== 'hero' || combat.moved) return [];
	return reachable(combat.pos[hero.id], CLASSES[hero.classId].move, occupied(combat, hero.id));
}

/** Les anciennes parties (combat d'avant le plateau, ou d'avant les dés) : on relance proprement le combat en cours. */
export function repairGame(campaign: Campaign, game: Game): Game {
	const combat = game.state.combat as CombatState | null;
	if (!combat || (Array.isArray(combat.foes) && combat.pos && combat.foes.every((f) => typeof f.dice === 'number'))) return game;
	const scene = getScene(campaign, game.state.sceneId);
	if (!scene.combat) return { ...game, state: { ...game.state, combat: null } };
	const work: Game = { state: clone(game.state), party: clone(game.party) };
	startCombat(work, scene.combat, []);
	advanceCombat(work, scene.combat, []);
	return work;
}

/**
 * Immobilise une créature. Un monstre seul (le boss) n'est jamais immobilisé plus d'un tour,
 * et il se reprend : après un tour passé, il joue forcément le suivant. Renvoie false s'il résiste.
 */
function stunFoe(combat: CombatState, foe: FoeState, kind: StunKind, turns: number): boolean {
	const boss = combat.foes.length === 1;
	if (boss && (foe.steady ?? 0) >= combat.round) return false;
	foe.stunned = Math.max(foe.stunned ?? 0, boss ? 1 : turns);
	foe.stunKind = kind;
	return true;
}

/** Une compétence : on vise, on lance les dés, et on compte. */
function resolveAbility(work: Game, hero: Character, ab: Ability, action: Extract<CombatAction, { kind: 'ability' }>, events: GameEvent[]) {
	const combat = work.state.combat!;
	const cls = CLASSES[hero.classId];
	const inRange = targetsFor(combat, work.party, hero, ab);
	let foes: FoeState[] = [];
	if (ab.target === 'foe') {
		const f = inRange.foes.find((x) => x.id === action.targets?.[0]) ?? (inRange.foes.length === 1 ? inRange.foes[0] : undefined);
		if (!f) throw new Error('Cible hors de portée');
		foes = [f];
		if (ab.area) foes.push(...livingFoes(combat).filter((o) => o.id !== f.id && distance(combat.pos[o.id], combat.pos[f.id]) <= 1));
	} else if (ab.target === 'foes') {
		const chosen = inRange.foes.filter((f) => action.targets?.includes(f.id));
		foes = (chosen.length ? chosen : inRange.foes).slice(0, ab.maxTargets ?? 3);
	} else if (ab.target === 'all') foes = inRange.foes;
	if (['foe', 'foes', 'all'].includes(ab.target) && !foes.length) throw new Error('Personne à portée');
	const ally = ab.target === 'ally' ? inRange.allies.find((c) => c.id === action.targets?.[0]) : undefined;
	// Intervention : la case choisie, puis le compagnon (collé à cette case) qu'il vient y défendre.
	const cell = ab.target === 'cell' ? inRange.cells.find((h) => action.at && sameHex(h, action.at)) : undefined;
	const ward = cell ? coverWards(combat, work.party, hero, cell).find((c) => c.id === action.targets?.[0]) : undefined;
	if (ab.target === 'cell' && !ward) throw new Error('Case ou compagnon hors de portée');
	if (ab.target === 'ally' && !ally) throw new Error('Compagnon hors de portée');

	if (cooldownLeft(combat, hero, ab)) throw new Error('Compétence pas encore prête');
	if (ab.every) {
		combat.ready = { ...combat.ready, [hero.id]: { ...combat.ready?.[hero.id], [ab.id]: combat.round + ab.every } };
		events.push({ kind: 'sfx', id: 'sfx-pouvoir' });
	}
	if (ab.spell) events.push({ kind: 'sfx', id: 'sfx-sort' });
	const after: GameEvent[] = [];
	const rolls: NonNullable<Extract<GameEvent, { kind: 'ability' }>['rolls']> = [];
	let success = false;

	/* ---- Une attaque : ses dés contre la défense de chaque créature ---- */
	if (ab.dice && foes.length) {
		let hearts = 0;
		const lines: string[] = [];
		// Chanson de bravoure : des dés en plus, sur chaque cible de cette attaque.
		const mine = heroState(combat, hero.id);
		// Revanche : elle dépense ses 💢 (le reste de la jauge attend la suivante).
		const grudge = ab.revenge ? Math.min(ab.revenge, mine.grudge ?? 0) : 0;
		const boost = mine.inspired ?? 0;
		if (grudge) mine.grudge! -= grudge;
		if (mine.grudge === 0) delete mine.grudge;
		// Rage de vivre (🔥) : pas de dé en plus, mais chaque 🔥 change une de ses 3 faces 💥 en ❤️ pour cette attaque.
		const thirst = mine.rage ?? 0;
		delete mine.rage;
		delete mine.inspired;
		if (ab.replaces && grudge) events.push({ kind: 'proc', heroId: hero.id, name: 'Revanche', icon: '💢', foeId: foes[0].id });
		// Balayage (Revanche) : le coup emporte aussi les créatures collées au héros, avec moins de dés.
		const here = combat.pos[hero.id];
		const swept = new Set(
			ab.sweep
				? livingFoes(combat)
						.filter((f) => !foes.includes(f) && distance(here, combat.pos[f.id]) <= 1)
						.sort((a, b) => a.hp - b.hp)
						.slice(0, ab.sweep.targets)
				: [],
		);
		foes = [...foes, ...swept];
		for (const foe of foes) {
			// Une créature immobilisée (sonnée, gelée, folle) : la Flèche du rôdeur la crible. Tous ses dés doublent,
			// ceux de la Chanson du barde compris, et tout touche (elle ne pare rien).
			const sure = ab.id === 'tir' && foe.stunned !== undefined;
			const n = swept.has(foe) ? ab.sweep!.dice : ((ab.dice ?? 0) + boost) * (sure ? 2 : 1);
			const attack = rollDice(cls.attackDie, n, sure);
			if (thirst) attack.faces = attack.faces.map((f) => (f === 'hit' && Math.random() < thirst / 3 ? 'heart' : f));
			// Un sort passe à travers les parades, mais la créature y résiste (🔮).
			const defense = sure || ab.spell ? undefined : rollDice('monstre-def', foe.defense);
			rolls.push({ targetId: foe.id, attack, ...(defense ? { defense } : {}) });
			const stopped = defense ? blocksOf(defense) : ab.spell ? (foe.resist ?? 0) : 0;
			const amount = Math.min(foe.hp, Math.max(0, (ab.base ?? 0) + hitsOf(attack) - stopped));
			hearts += countFace(attack, 'heart');
			foe.hp -= amount;
			// Menace : les dégâts énervent (un coup paré aussi, un peu).
			addThreat(foe, hero, (amount + 0.5) * (ab.threatMul ?? 1));
			if (amount) {
				success = true;
				after.push({ kind: 'hit', heroId: hero.id, foeId: foe.id, amount, spell: ab.spell });
			}
			lines.push(`${foe.name} ${amount ? `−${amount} PV${foe.hp <= 0 ? ' (vaincue !)' : ''}` : 'pare tout'}`);
			// ✨ Écho : la rune rebondit sur la créature collée à la cible la plus mal en point (1 dégât par ✨, moins sa résistance).
			const sparks = ab.echo ? countFace(attack, 'magic') : 0;
			const next = sparks
				? livingFoes(combat)
						.filter((f) => f.id !== foe.id && !foes.includes(f) && distance(combat.pos[foe.id], combat.pos[f.id]) <= 1)
						.sort((a, b) => a.hp - b.hp)[0]
				: undefined;
			if (next) {
				const echo = Math.min(next.hp, Math.max(0, sparks - (next.resist ?? 0)));
				next.hp -= echo;
				addThreat(next, hero, echo + 0.5);
				success ||= echo > 0;
				after.push({ kind: 'echo', heroId: hero.id, fromId: foe.id, foeId: next.id, name: next.name, amount: echo, dead: next.hp <= 0 });
				lines.push(`écho sur ${next.name} −${echo} PV`);
			}
			if (foe.hp <= 0) continue;
			// ⭐ Coup assommant (dé d'attaque du guerrier) : si le coup porte, la créature passe son prochain tour.
			if (amount && countFace(attack, 'star') && !foe.stunned) {
				const held = stunFoe(combat, foe, 'assomme', 1);
				addThreat(foe, hero, 2);
				after.push({ kind: 'foe-status', foeId: foe.id, heroId: hero.id, what: 'assomme', ...(held ? {} : { failed: true }) });
			}
			// 🧪 Pointes empoisonnées : 1 PV à chacun de ses 2 prochains tours.
			if (countFace(attack, 'venom')) {
				foe.poison = Math.max(foe.poison ?? 0, 2);
				after.push({ kind: 'foe-status', foeId: foe.id, heroId: hero.id, what: 'empoisonne' });
			}
			if (ab.stun && (!ab.stun.needHit || amount)) {
				const held = stunFoe(combat, foe, ab.stun.kind, ab.stun.turns);
				addThreat(foe, hero, 2);
				success ||= held;
				after.push({ kind: 'foe-status', foeId: foe.id, heroId: hero.id, what: ab.stun.kind, ...(held ? {} : { failed: true }) });
			}
		}
		after.push({ kind: 'sfx', id: success ? (ab.spell ? 'sfx-coeur-brise' : 'sfx-coup') : 'sfx-rate' });
		log(work.state, 'combat', `${hero.name} : ${ab.name}. ${lines.join(' · ')}.`);
		// Cœur battant : chaque ❤️ rend 1 PV ; au-delà du max, un bouclier (3 au plus).
		if (hearts) {
			const hs = heroState(combat, hero.id);
			const gain = Math.min(hearts, hero.pvMax - hero.pv);
			hero.pv += gain;
			const extra = hearts - gain;
			const shield = extra ? Math.max(hs.shield ?? 0, Math.min(3, (hs.shield ?? 0) + extra)) - (hs.shield ?? 0) : 0;
			if (shield) hs.shield = (hs.shield ?? 0) + shield;
			after.push({ kind: 'support', heroId: hero.id, what: gain ? 'heal' : 'shield', targetIds: [hero.id], amount: gain || shield, label: '❤️ Cœur battant' });
			log(work.state, 'combat', `Cœur battant : ${hero.name}${gain ? ` +${gain} PV` : ''}${shield ? `${gain ? ',' : ''} bouclier +${shield}` : ''}.`);
		}
	} else if (ab.stun && foes.length) {
		/* ---- Un contrôle, sans dé : ça marche à tous les coups (Piège, Rune de folie) ---- */
		const [foe] = foes;
		const held = stunFoe(combat, foe, ab.stun.kind, ab.stun.turns);
		addThreat(foe, hero, 2);
		success = held;
		after.push({ kind: 'foe-status', foeId: foe.id, heroId: hero.id, what: ab.stun.kind, ...(held ? {} : { failed: true }) });
		const what = ab.stun.kind === 'piege' ? 'prend au piège' : 'rend folle';
		log(work.state, 'combat', held ? `${hero.name} ${what} ${foe.name} !` : `${capitalize(foe.name)} se reprend : impossible de l’immobiliser deux tours de suite !`);
	}

	/* ---- Provocation : les créatures proches n'ont plus d'yeux que pour lui ---- */
	if (ab.taunt) {
		const here = combat.pos[hero.id];
		const near = livingFoes(combat).filter((f) => distance(here, combat.pos[f.id]) <= ab.taunt!);
		for (const f of near) {
			f.taunt = hero.id;
			addThreat(f, hero, 3);
			after.push({ kind: 'foe-status', foeId: f.id, heroId: hero.id, what: 'provoque' });
		}
		foes = near;
		heroState(combat, hero.id).guard = 1;
		success = true;
		after.push({ kind: 'sfx', id: 'sfx-pouvoir' });
		after.push({ kind: 'support', heroId: hero.id, what: 'guard', targetIds: [hero.id], amount: 1, label: '📣 Provocation' });
		log(work.state, 'combat', `${hero.name} provoque ${near.length ? near.map((f) => f.name).join(', ') : 'le vide'} : +1 dé de défense jusqu’à son prochain tour.`);
	}

	/* ---- Le barde : ses dés de chant donnent des PV, ou un bouclier ---- */
	if (ally && ab.dice) {
		const roll = rollDice(cls.attackDie, ab.dice);
		rolls.push({ targetId: ally.id, attack: roll });
		// Le socle garanti, puis +1 par 🎵 ou ✨ (dés bonus compris).
		const amount = Math.max(1, (ab.base ?? 0) + notesOf(roll));
		success = true;
		if (ab.heal) {
			const gain = Math.min(amount, ally.pvMax - ally.pv);
			const revived = ally.pv <= 0 && gain > 0;
			ally.pv += gain;
			if (revived) log(work.state, 'combat', `${ally.name} se relève !`);
			after.push({ kind: 'sfx', id: 'sfx-soin' });
			after.push({ kind: 'support', heroId: hero.id, what: 'heal', targetId: ally.id, amount: gain });
			log(work.state, 'combat', `${hero.name} joue l’${ab.name} : ${ally.id === hero.id ? 'soi-même' : ally.name} +${gain} PV.`);
			for (const f of livingFoes(combat)) addThreat(f, hero, gain / 2);
		}
		if (ab.shield) {
			const hs = heroState(combat, ally.id);
			hs.shield = (hs.shield ?? 0) + amount;
			after.push({ kind: 'support', heroId: hero.id, what: 'shield', targetId: ally.id, amount });
			log(work.state, 'combat', `${hero.name} entoure ${ally.id === hero.id ? 'son propre corps' : ally.name} d’un bouclier de lune (${amount}).`);
			for (const f of livingFoes(combat)) addThreat(f, hero, amount / 2);
		}
	}
	/* ---- Intervention : il bondit à côté du compagnon, le couvre d'un bouclier et prendra ses coups ---- */
	if (cell && ward) {
		combat.pos[hero.id] = cell;
		heroState(combat, hero.id).covering = ward.id;
		const ws = heroState(combat, ward.id);
		const amount = ab.base ?? 0;
		ws.shield = (ws.shield ?? 0) + amount;
		success = true;
		for (const f of livingFoes(combat)) addThreat(f, hero, 1);
		after.push({ kind: 'support', heroId: hero.id, what: 'shield', targetId: ward.id, amount });
		log(work.state, 'combat', `${hero.name} bondit au secours de ${ward.name} : bouclier de ${amount}, et c’est ${hero.name} qui prendra ses coups.`);
	}
	/* ---- Chant de pureté : les maux s'envolent, les endormis se réveillent ---- */
	if (ab.purge) {
		const here = combat.pos[hero.id];
		const near = activeHeroes(work.party).filter((c) => distance(here, combat.pos[c.id]) <= ab.purge!);
		const freed = near.filter((c) => combat.heroes[c.id]?.afflict || combat.heroes[c.id]?.stunned);
		for (const c of freed) {
			delete combat.heroes[c.id].afflict;
			delete combat.heroes[c.id].stunned;
		}
		success = true;
		after.push({ kind: 'sfx', id: 'sfx-soin' });
		after.push({ kind: 'support', heroId: hero.id, what: 'purge', targetIds: freed.map((c) => c.id), label: '🕊️ Chant de pureté' });
		log(work.state, 'combat', freed.length ? `${hero.name} chante le Chant de pureté : ${freed.map((c) => c.name).join(', ')} ${freed.length > 1 ? 'sont libérés' : 'est libéré·e'} de leurs maux.` : `${hero.name} chante le Chant de pureté : personne n’avait de mal à chasser.`);
	}

	/* ---- Chanson de bravoure : des dés en plus à la prochaine attaque du compagnon ---- */
	if (ally && ab.inspire) {
		const hs = heroState(combat, ally.id);
		hs.inspired = Math.max(hs.inspired ?? 0, ab.inspire);
		success = true;
		after.push({ kind: 'sfx', id: 'sfx-soin' });
		after.push({ kind: 'support', heroId: hero.id, what: 'inspire', targetId: ally.id, amount: ab.inspire });
		log(work.state, 'combat', `${hero.name} chante la ${ab.name} pour ${ally.name} : +${ab.inspire} dés à sa prochaine attaque.`);
	}

	events.push({ kind: 'ability', heroId: hero.id, ability: ab.id, foeIds: foes.map((f) => f.id), ...(ally || ward ? { allyId: (ally ?? ward)!.id } : {}), success, ...(rolls.length ? { rolls } : {}) });
	if (!success) events.push({ kind: 'miss', heroId: hero.id });
	events.push(...after);
}

/** Une étape de combat : déplacement, action… puis la suite de la file. */
export function combatTurn(campaign: Campaign, game: Game, action: CombatAction): StepResult {
	const scene = getScene(campaign, game.state.sceneId);
	const def = scene.combat;
	if (!def || !game.state.combat) throw new Error('Pas de combat en cours');

	const events: GameEvent[] = [];
	const work: Game = { state: clone(game.state), party: clone(game.party) };
	const combat = work.state.combat!;
	const hero = work.party[combat.actor];
	if ('rerollBy' in action && action.rerollBy) spendPower(work, action.rerollBy);
	const rollText = (r: RollResult) => `${r.die} + ${r.stat} = ${r.total}`;

	/** Le combat se termine : on garde une photo du plateau pour en jouer la fin à l'écran. */
	const ended = (result: 'victory' | 'defeat' | 'peace' | 'escape') => {
		events.push({ kind: 'combat-end', result, name: def.enemy.name, combat: clone(work.state.combat!) });
		// Personne ne meurt à Valombre : les héros KO se relèvent, sonnés, avec 1 PV.
		for (const c of work.party.filter((h) => h.pv <= 0)) {
			c.pv = 1;
			events.push({ kind: 'wake', heroId: c.id });
			log(work.state, 'combat', `${c.name}, qui était KO, se relève avec 1 PV.`);
		}
	};
	const finish = (result: 'hero' | 'defeat' | 'victory'): StepResult => {
		if (result === 'victory' || result === 'defeat') ended(result);
		if (result === 'victory') {
			log(work.state, 'combat', `Victoire contre ${def.enemy.name}`);
			if (def.victory.text) events.push({ kind: 'narration', text: def.victory.text });
			applyEffects(campaign, work, def.victory.effects, events);
			nextSpokes(work);
			return enterScene(campaign, work, def.victory.to, events);
		}
		if (result === 'defeat') {
			log(work.state, 'combat', `Le groupe est épuisé…`);
			if (def.defeat.text) events.push({ kind: 'narration', text: def.defeat.text });
			applyEffects(campaign, work, def.defeat.effects, events);
			return enterScene(campaign, work, def.defeat.to, events);
		}
		return { ...work, events };
	};
	const afterHero = () => (livingFoes(combat).length ? finish(advanceCombat(work, def, events)) : finish('victory'));

	/* ---- Une vieille partie arrêtée pendant le tour des monstres : ils frappent ---- */
	if (combat.phase === 'intent') {
		resolveEnemies(work, events);
		if (!livingFoes(combat).length) return finish('victory');
		if (!activeHeroes(work.party).length) return finish('defeat');
		return finish(advanceCombat(work, def, events));
	}

	/* ---- Tour d'un héros ---- */
	if (action.kind === 'move') {
		if (!moveOptions(combat, hero).some((h) => sameHex(h, action.to))) throw new Error('Case inaccessible');
		const from = combat.pos[hero.id];
		combat.pos[hero.id] = action.to;
		combat.moved = true;
		events.push({ kind: 'hero-move', heroId: hero.id, from, to: action.to });
		return { ...work, events };
	}
	if (action.kind === 'wait') {
		if (combat.frenzy) {
			delete combat.frenzy;
			log(work.state, 'combat', `${hero.name} reprend son souffle.`);
		} else log(work.state, 'combat', `${hero.name} attend son heure.`);
		return afterHero();
	}
	if (action.kind === 'talk' && def.talk) {
		log(work.state, 'combat', `${hero.name} tente de parlementer (${rollText(action.roll)}) : ${action.roll.success ? 'ça marche !' : 'raté…'}`);
		if (action.roll.success) {
			events.push({ kind: 'sfx', id: 'sfx-succes' });
			ended('peace');
			if (def.talk.outcome.text) events.push({ kind: 'narration', text: def.talk.outcome.text });
			applyEffects(campaign, work, def.talk.outcome.effects, events);
			nextSpokes(work);
			return enterScene(campaign, work, def.talk.outcome.to, events);
		}
		events.push({ kind: 'sfx', id: 'sfx-echec' });
		events.push({ kind: 'miss', heroId: hero.id });
		return afterHero();
	}
	if (action.kind === 'flee' && def.flee) {
		log(work.state, 'combat', `${hero.name} tente de fuir (${rollText(action.roll)}) : ${action.roll.success ? 'ça marche !' : 'raté…'}`);
		if (action.roll.success) {
			ended('escape');
			if (def.flee.outcome.text) events.push({ kind: 'narration', text: def.flee.outcome.text });
			applyEffects(campaign, work, def.flee.outcome.effects, events);
			nextSpokes(work);
			return enterScene(campaign, work, def.flee.outcome.to, events);
		}
		events.push({ kind: 'sfx', id: 'sfx-echec' });
		events.push({ kind: 'miss', heroId: hero.id });
		return afterHero();
	}
	if (action.kind === 'ability') {
		const ab = ABILITIES[action.ability];
		if (!ab || !availableAbilities(hero, combat).some((a) => a.id === ab.id)) throw new Error('Action impossible');
		const frenzy = combat.frenzy?.heroId === hero.id ? combat.frenzy : undefined;
		if (frenzy && frenzy.ability !== ab.id) throw new Error('Seule la Double attaque peut repartir');
		const before = livingFoes(combat).length;
		// Qui en voulait à qui, avant le coup : pour l'alerte « Les loups t'en veulent ! ».
		const angry = new Map(livingFoes(combat).map((f) => [f.id, angriestAt(f, work.party)]));
		resolveAbility(work, hero, ab, action, events);
		delete combat.frenzy;
		// Il vient de prendre la menace (le guerrier, lui, la cherche) : bulle d'alerte.
		if (hero.classId !== 'guerrier') {
			const now = livingFoes(combat).filter((f) => angry.get(f.id) !== hero.id && angriestAt(f, work.party) === hero.id);
			if (now.length) {
				events.push({ kind: 'aggro', heroId: hero.id, foeIds: now.map((f) => f.id) });
				log(work.state, 'combat', `⚠️ ${now.length > 1 ? `${now.length} créatures en veulent` : `${capitalize(now[0].name)} en veut`} à ${hero.name} !`);
			}
		}
		if (!livingFoes(combat).length) return afterHero();
		// Exécution : elle a achevé sa cible, le héros peut se replacer et frapper encore (son tour continue).
		const left = frenzy ? frenzy.left : (ab.chainOnKill ?? 0);
		if (ab.chainOnKill && left > 0 && livingFoes(combat).length < before && hero.pv > 0) {
			combat.frenzy = { heroId: hero.id, ability: ab.id, left: left - 1 };
			combat.moved = false;
			events.push({ kind: 'proc', heroId: hero.id, name: 'Exécution', icon: '💀' });
			log(work.state, 'combat', `Exécution ! ${hero.name} achève sa cible : il peut se replacer et frapper encore.`);
			return { ...work, events };
		}
		return afterHero();
	}
	throw new Error('Action inconnue');
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function classPowerLabel(c: Character) {
	return CLASSES[c.classId].power.name;
}
