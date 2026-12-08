'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { BOARD, BOARD_H, BOARD_W, HEX_W, center, distance, hexKey, hexPoints, type Hex } from '@/engine/board';
import { availableAbilities, canUse, cooldownLeft, coverWards, moveOptions, passiveAbilities, targetsFor } from '@/engine/engine';
import { ABILITIES, CLASSES, DIFFICULTY, GRUDGE_MAX, STAT_LABEL, blocksOf, className, everyText, hitsOf, notesOf, type Ability, type AbilityId } from '@/engine/rules';
import type { Character, CombatDef, CombatState, GameEvent } from '@/engine/types';
import type { MediaMap } from '@/lib/media-types';
import { CombatTutorial } from './CombatTutorial';
import { CombatIntro } from './fx/CombatIntro';
import { FxEngine } from './fx/fx-engine';
import { BIG_FX, celebrate, playAbility, playFoeAttack, playFoeSpell, playPoison, playEcho, playRally, playRiposte } from './fx/fx-library';
import { DiceTray, DieFaces, diceMs, type TrayRow } from './DiceTray';
import { GlassPanel } from './GlassPanel';
import { HeroPortrait } from './HeroPortrait';
import { STUN_ICON, STUN_LABEL, TokenStatus } from './TokenStatus';
import { MediaView } from './MediaView';

type Ev<K extends GameEvent['kind']> = Extract<GameEvent, { kind: K }>;

interface Props {
	def: CombatDef;
	combat: CombatState;
	party: Character[];
	actor: Character;
	media: MediaMap;
	/** Événements de la dernière étape, et un compteur qui change à chaque étape. */
	events: GameEvent[];
	seq: number;
	/** Récit des derniers coups. */
	log: string[];
	onSfx: (id: string) => void;
	/** URL de l'enregistrement d'une phrase du conteur (l'attaque des monstres), s'il existe. */
	voiceFor: (text: string) => string | undefined;
	voiceVolume: number;
	/** `at` : la case visée (Intervention). */
	onAbility: (id: AbilityId, targets?: string[], at?: Hex) => void;
	onMove: (to: Hex) => void;
	onWait: () => void;
	/** Le tutoriel du premier combat est à faire (sur le compte) ; il est fini ou passé. */
	tutorial?: boolean;
	onTutorialDone?: () => void;
	onResolve: () => void;
	onTalk: () => void;
	onFlee: () => void;
	/** Héros dont la carte est ouverte (clic sur son jeton ou dans le groupe) ; par défaut, celui qui joue. */
	viewId?: string | null;
	onView: (id: string | null) => void;
	onSheet: (id: string) => void;
	/** Effets de combat : complets (fondu, effets animés) ou simples (seulement les jetons qui réagissent). */
	fx: 'full' | 'simple';
	/** Images du fondu d'entrée en combat : la scène, puis le combat (URL). */
	introFrom?: string;
	introTo?: string;
	/** Appelé quand la mise en scène de l'étape est finie (fin de combat : on passe alors à la suite). */
	onSequenceEnd?: () => void;
}

/** Une étape de la mise en scène : bandeau plein écran, ou phrase d'action sur le plateau. */
type Beat =
	| { kind: 'wait'; ms: number }
	/** Le fondu d'entrée en combat. */
	| { kind: 'intro'; ms: number }
	/**
	 * Les dés, au milieu de l'écran : on les lance (`roll` : nos dés d'attaque, ou de défense), on lit le résultat,
	 * puis la piste se ferme (toute seule, ou avec ✕) et le coup part. `waiting` : ils attendent qu'on les lance.
	 */
	| { kind: 'dice'; ms: number; rows: TrayRow[]; roll?: 'attack' | 'defense'; text: string; tone: 'foe' | 'hero'; foeId?: string; heroId?: string; waiting?: boolean }
	/** Une compétence part : effet animé, puis impact. */
	| { kind: 'act'; ms: number; ev: Ev<'ability'> }
	| { kind: 'banner'; title: string; subtitle?: string; lines?: string[]; tone: 'start' | 'hero' | 'foe' | 'win'; ms: number; voice?: string }
	| {
			kind: 'say';
			text: string;
			tone: 'foe' | 'hero';
			ms: number;
			/** Créature qui agit (mise en avant), et qui se déplace à ce moment-là. */
			foeId?: string;
			move?: boolean;
			/** Héros touché : ses PV baissent à ce moment-là. */
			heroId?: string;
			/** Le poison la ronge : ses PV baissent à ce moment-là. */
			poison?: boolean;
			/** Alerte façon BD : les créatures en veulent à ce héros. */
			alert?: string;
			/** Un tir en plus : la créature reçoit ces PV, à ce moment-là, d'une flèche (riposte du rôdeur) ou d'une rune qui rebondit (écho du mage) partie de `boltFrom`. */
			bolt?: number;
			boltFrom?: string;
			boltKind?: 'arrow' | 'echo';
			/** Soins de groupe : ces héros reprennent leurs PV à ce moment-là. */
			healed?: string[];
			/** 🎵 Chant de garde : ce compagnon reprend des PV quand le coup tombe. */
			songTarget?: string;
			songHeal?: number;
			/** Le coup est un sort de la créature (effet magique, pas de griffes). */
			spell?: boolean;
			/** Une créature lance son sort (pour un sort sans cible : le cri de ralliement). */
			cast?: string;
			amount?: number;
			voice?: string;
	  };

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** « 1 parade », « 3 parades ». */
const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;

/** Ce que le héros doit faire au dé (un 6 réussit toujours). */
function need(stat: number, target: number) {
	const min = target - stat;
	if (min <= 1) return 'réussite assurée';
	if (min >= 6) return 'il faut un 6';
	return `il faut ${min} ou plus`;
}

const STUN_TEXT = { assomme: 'est encore sonnée', piege: 'est prise dans la glace', folie: 'tourne en rond, complètement folle' } as const;

/**
 * Barre de vie façon jeu de tactique : un cadre noir gradué, une jauge pleine (verte pour les héros,
 * rouge pour les créatures) et, derrière, une traînée blanche qui montre la vie perdue puis fond.
 * Un bouclier s'ajoute en argent au bout de la jauge.
 */
function HealthBar({ id, memo, value, max, tone, shield = 0 }: { id: string; memo: Record<string, number>; value: number; max: number; tone: 'hero' | 'foe'; shield?: number }) {
	// Le jeton est recréé à chaque coup (pour relancer ses animations) : la dernière valeur est gardée
	// par le plateau (`memo`), pour que la jauge parte de là et que la traînée montre ce qui vient d'être perdu.
	const before = memo[id] ?? value;
	const [fill, setFill] = useState(before);
	const [trail, setTrail] = useState(Math.max(before, value));
	useEffect(() => {
		memo[id] = value;
		const r = requestAnimationFrame(() => setFill(value));
		const t = window.setTimeout(() => setTrail(value), 450);
		return () => {
			cancelAnimationFrame(r);
			window.clearTimeout(t);
		};
	}, [id, memo, value]);
	// Le bouclier s'ajoute aux PV : la barre s'allonge pour le montrer, même quand les PV sont pleins.
	const total = Math.max(max, fill + shield);
	const pct = (n: number) => `${Math.max(0, Math.min(1, n / total)) * 100}%`;
	// Une graduation tous les 2 points (un cœur), toutes les 4 si la barre est très longue.
	const step = max > 24 ? 4 : 2;
	const ticks = Math.max(0, Math.ceil(max / step) - 1);
	return (
		<span className={`hp-bar hp-bar--${tone}${value / max <= 0.3 ? ' is-low' : ''}`} aria-hidden="true">
			<span className="hp-bar__trail" style={{ width: pct(Math.max(trail, fill)) }} />
			<span className="hp-bar__fill" style={{ width: pct(fill) }} />
			{shield > 0 ? <span className="hp-bar__shield" style={{ left: pct(fill), width: pct(shield) }} /> : null}
			{ticks ? <span className="hp-bar__ticks" style={{ '--ticks': Math.ceil(total / step) } as React.CSSProperties} /> : null}
		</span>
	);
}

/**
 * Les chiffres de combat, façon jeu de cartes : gros, épais, cernés de noir ; ils surgissent en grossissant,
 * rebondissent puis montent en s'effaçant. Rouge pour les dégâts (plus gros et penché sur un critique),
 * vert pour un soin, avec de petites croix qui s'envolent.
 */
/**
 * La jauge de Revanche de la guerrière : un 💢 par ⭐ parée. Les 3 premiers (ce que dépense la Revanche) sont marqués ;
 * en grand (au-dessus des boutons), elle dit si la Revanche est prête.
 */
/** Ce que coûte la Revanche : à partir de là, le Coup de bouclier est porté par elle. */
const GRUDGE_READY = ABILITIES.revanche.revenge ?? 3;

function GrudgeGauge({ value, big = false }: { value: number; big?: boolean }) {
	const ready = value >= GRUDGE_READY;
	const full = value >= GRUDGE_MAX;
	return (
		<span className={`grudge-gauge${big ? ' grudge-gauge--big' : ''}${ready ? ' is-ready' : ''}${full ? ' is-full' : ''}`} role="img" aria-label={`Jauge de Revanche : ${value} 💢 sur ${GRUDGE_MAX}${full ? ', pleine' : ready ? ', Revanche prête' : ''}`}>
			{big ? <span className="grudge-gauge__label">💢 {full ? 'Jauge pleine : Revanche !' : ready ? 'Revanche prête !' : `Revanche : encore ${GRUDGE_READY - value} ⭐`}</span> : '💢'}
			<span className="grudge-gauge__pips">
				{Array.from({ length: GRUDGE_MAX }, (_, i) => (
					<span key={i} className={`grudge-gauge__pip${i < value ? ' is-full' : ''}${ready && i < GRUDGE_READY ? ' is-next' : ''}${i === GRUDGE_READY - 1 ? ' is-mark' : ''}`} />
				))}
			</span>
		</span>
	);
}

function CombatNumber({ value }: { value: number }) {
	const heal = value > 0;
	return (
		<span className={`combat-num combat-num--${heal ? 'heal' : 'dmg'}`} aria-hidden="true">
			<span className="combat-num__value">
				{heal ? '+' : '−'}
				{Math.abs(value)}
			</span>
			{heal
				? [0, 1, 2, 3].map((i) => (
						<span key={i} className="combat-num__cross" style={{ '--i': i } as React.CSSProperties}>
							+
						</span>
					))
				: null}
		</span>
	);
}

/** Pourcentages pour poser un jeton au centre d'une case. */
function place(h: Hex) {
	const { x, y } = center(h);
	return { left: `${(x / BOARD_W) * 100}%`, top: `${(y / BOARD_H) * 100}%`, width: `${((HEX_W * 0.86) / BOARD_W) * 100}%` };
}

/**
 * L'écran de combat, façon plateau : les créatures en haut, les aventuriers en bas, sur des hexagones.
 * Le héros dont c'est le tour voit sa carte (dans la colonne du groupe, ou sous le plateau) : il se déplace (cases lumineuses), puis choisit une action
 * et touche sa cible sur le plateau. Les dés roulent au milieu du plateau, puis le coup part. Au tour des monstres, chacun lance ses dés 💀
 * contre les dés de défense du héros visé. Tout va vite : un clic sur le plateau accélère encore.
 */
/** Durée de l'élan avant un coup (ms) : le jeton grossit, puis le coup part. */
const WINDUP = 160;
/** Les dés restent à l'écran jusqu'au « OK » (ou ✕) du joueur ; puis la piste s'efface en DICE_FADE et le coup part. */
const DICE_FADE = 180;
/** Les textes restent plus longtemps à l'écran que leur durée de base (le roulement des dés, lui, ne change pas). */
const PACE = 1.5;
/** La défense part toute seule si personne ne lance les dés (ms). */
const DEFEND_AUTO = 4500;

/** La durée d'une étape à l'écran : les déplacements à leur rythme, le reste laisse le temps de lire. */
function beatLength(b: Beat): number {
	if (b.kind === 'say' && b.move) return b.ms;
	return b.ms * PACE;
}

export function CombatPanel(props: Props) {
	const { def, combat, party, actor, media, events, seq, log, onSfx, voiceFor, voiceVolume } = props;
	const [beat, setBeat] = useState<Beat | null>(null);
	/** Nos dés attendent qu'on les lance : ceux d'une attaque, ou ceux de la défense. */
	const [rolling, setRolling] = useState<false | 'attack' | 'defense'>(false);
	/** La piste de dés s'efface (`leaving`), puis disparaît (`gone`) : c'est là que l'animation du coup commence. */
	const [diceOut, setDiceOut] = useState<'leaving' | null>(null);
	/** Les dés sont posés : le bouton « OK » apparaît. */
	const [diceReady, setDiceReady] = useState(false);
	/** Numéro du moment joué dans la séquence (les dés se relancent à chaque nouveau moment, pas quand on les lance). */
	const [beatNo, setBeatNo] = useState(0);
	const [selected, setSelected] = useState<AbilityId | null>(null);
	/** Compétence passive dont on lit l'explication (clic sur son badge). */
	const [passiveId, setPassiveId] = useState<AbilityId | null>(null);
	/** Pendant la mise en scène : PV pas encore perdus, et cases d'où partent les créatures. */
	const [dmgLeft, setDmgLeft] = useState<Record<string, number>>({});
	const [posFrom, setPosFrom] = useState<Record<string, Hex>>({});
	const [hurtId, setHurtId] = useState<string | null>(null);
	/** Le héros qui prend son élan (il grossit avant de frapper, façon jeu de tactique). */
	const [castId, setCastId] = useState<string | null>(null);
	/** Glisser-déposer du héros qui joue : décalage depuis sa case, et case survolée. */
	const [drag, setDrag] = useState<{ dx: number; dy: number; over: string | null } | null>(null);
	const dragStart = useRef<{ x: number; y: number; moved: boolean } | null>(null);
	/** Le jeton qui vient d'être posé (il rebondit). */
	const [landId, setLandId] = useState<string | null>(null);
	/** Dernière valeur de chaque barre de vie (voir HealthBar). */
	const hpMemo = useRef<Record<string, number>>({});
	/** Ferme la piste de dés (✕) : le coup part tout de suite. */
	const closeDice = useRef<(() => void) | null>(null);
	/** Termine la mise en scène en cours (bouton « Accélérer », clic sur le plateau). */
	const finish = useRef<(() => void) | null>(null);
	/** L'action du héros a touché (les bulles de dégâts et les cœurs qui tombent n'apparaissent qu'à l'impact). */
	const [landed, setLanded] = useState(false);
	/**
	 * L'état du combat avant l'étape qui se joue : tant que le coup n'est pas parti, les jetons montrent celui-là
	 * (pas de bouclier, de glace, de jauge… gagnés avant même d'avoir lancé les dés).
	 */
	const before = useRef(combat);
	const look = landed ? combat : before.current;
	const [shake, setShake] = useState(false);
	/** Le jet automatique, affiché au-dessus du héros qui agit. */
	const timers = useRef<number[]>([]);
	const fxCanvas = useRef<HTMLCanvasElement>(null);
	const fxEngine = useRef<FxEngine | null>(null);

	// La couche d'effets, seulement en effets complets ; elle suit la taille du plateau.
	useEffect(() => {
		const canvas = fxCanvas.current;
		if (props.fx !== 'full' || !canvas) return;
		let eng: FxEngine;
		try {
			eng = new FxEngine(canvas, BOARD_W, BOARD_H);
		} catch {
			return;
		}
		fxEngine.current = eng;
		const ro = new ResizeObserver(() => eng.resize());
		ro.observe(canvas);
		return () => {
			ro.disconnect();
			eng.destroy();
			fxEngine.current = null;
		};
	}, [props.fx]);

	const foeById = (id: string) => combat.foes.find((f) => f.id === id);
	const heroById = (id: string) => party.find((c) => c.id === id);
	const nameOf = (id: string) => (id === 'enemy' ? def.enemy.name : heroById(id)?.name ?? foeById(id)?.name ?? '');
	const hits = new Map(events.filter((e): e is Ev<'hit'> => e.kind === 'hit').map((e) => [e.foeId, e]));
	const missedBy = events.find((e): e is Ev<'miss'> => e.kind === 'miss')?.heroId;
	const statuses = events.filter((e): e is Ev<'foe-status'> => e.kind === 'foe-status');
	// Le soin ou le bouclier de l'action jouée (ce qui touche plusieurs héros a sa propre phrase).
	const support = events.find((e): e is Ev<'support'> => e.kind === 'support' && !e.targetIds);
	/** Les créatures qui en veulent à ce héros (alerte façon BD), pendant qu'elle s'affiche. */
	const [alertId, setAlertId] = useState<string | null>(null);

	/** Les dés d'une action de héros, une ligne par cible, avec ce qui en sort. */
	const trayOf = (e: Ev<'ability'>): TrayRow[] =>
		(e.rolls ?? []).map((r) => {
			const foe = r.targetId ? foeById(r.targetId) : undefined;
			const sup = r.targetId && !foe ? events.find((x): x is Ev<'support'> => x.kind === 'support' && x.targetId === r.targetId) : undefined;
			const hit = foe ? hits.get(foe.id) : undefined;
			const result = foe
				? hit
					? `−${hit.amount}`
					: 'Paré !'
				: sup
					? sup.what === 'shield'
						? `🌕 ${sup.amount ?? 0}`
						: `+${sup.amount ?? 0} PV`
					: '';
			// Soin ou bouclier : le socle garanti s'affiche avant les dés (« 💚 2 + »).
			const base = sup ? ABILITIES[e.ability as AbilityId]?.base : undefined;
			const baseIcon = sup?.what === 'shield' ? '🌕' : '💚';
			// Les sorts du mage : 1 dégât à coup sûr, avant les dés.
			const spellBase = foe ? ABILITIES[e.ability as AbilityId]?.base : undefined;
			const bonus = base ? { base, baseIcon } : spellBase ? { base: spellBase, baseIcon: '💥' } : {};
			// La face réussie prend le dessin de la compétence : on voit ce qu'on a lancé.
			const ab = ABILITIES[e.ability as AbilityId];
			const mark = ab ? (ab.face ?? ab.icon) : undefined;
			const look = mark;
			// Le calcul en clair : ce qui réussit, moins ce qui est paré (ou résisté).
			const got = sup ? notesOf(r.attack) : hitsOf(r.attack);
			const parts = [`${got} ${sup ? (sup.what === 'shield' ? '🌕' : '🎵') : got > 1 ? 'touchent' : 'touche'}`];
			if (r.defense) parts.push(plural(blocksOf(r.defense), 'parade'));
			else if (foe?.resist) parts.push(`🔮 ${foe.resist}`);
			const sum = (bonus.base ? `${bonus.base} sûr${bonus.base > 1 ? 's' : ''} + ` : '') + parts.join(' − ');
			return { attack: r.attack, defense: r.defense, who: nameOf(e.heroId), vs: r.targetId ? nameOf(r.targetId) : undefined, result, sum, good: Boolean(hit || sup), ...bonus, ...(look ? { look } : {}) };
		});

	// À chaque étape : on compose la séquence (ouverture, action du héros, tour des monstres, tour suivant) et on la joue.
	useEffect(() => {
		timers.current.forEach(clearTimeout);
		timers.current = [];
		setSelected(null);
		setLanded(false);
		setShake(false);
		setRolling(false);
		const beats: Beat[] = [];
		const pending: Record<string, number> = {};
		const from: Record<string, Hex> = {};
		let acted = false;
		for (const e of events) {
			if (e.kind === 'initiative') {
				if (props.fx === 'full') beats.push({ kind: 'intro', ms: 1700 });
				beats.push({ kind: 'banner', title: 'Combat !', subtitle: def.enemy.name, tone: 'start', ms: 1300 });
				beats.push({
					kind: 'banner',
					title: 'Initiative',
					subtitle: 'Chacun lance un dé : le Cœur-sauvage et le rôdeur, plus vifs, ajoutent 2. Le plus rapide commence.',
					lines: e.order.map((o, i) => `${i + 1}. ${o.name} : ${o.die}${o.bonus ? ` + ${o.bonus} = ${o.total}` : ''}`),
					tone: 'start',
					ms: 2600,
				});
			} else if (e.kind === 'ability') {
				// D'abord les dés (on les lance, on lit), puis le coup part.
				const rows = trayOf(e);
				const ab = ABILITIES[e.ability as AbilityId];
				if (rows.length) beats.push({ kind: 'dice', rows, roll: 'attack', tone: 'hero', heroId: e.heroId, ms: diceMs(rows), text: `${ab?.icon ?? '🎲'} ${nameOf(e.heroId)} : ${ab?.name ?? ''}` });
				beats.push({ kind: 'act', ev: e, ms: 950 });
				acted = true;
			} else if (e.kind === 'hit' || e.kind === 'miss' || (e.kind === 'support' && !e.targetIds) || e.kind === 'foe-status') {
				if (e.kind === 'hit') pending[e.foeId] = (pending[e.foeId] ?? 0) + e.amount;
				// Un soin : les PV ne remontent qu'une fois le coup parti (pas pendant les dés).
				if (e.kind === 'support' && e.what === 'heal' && e.targetId) pending[e.targetId] = (pending[e.targetId] ?? 0) - (e.amount ?? 0);
				if (!acted) beats.push({ kind: 'wait', ms: 500 });
				acted = true;
			} else if (e.kind === 'foe-charge') {
				beats.push({ kind: 'say', tone: 'foe', foeId: e.foeId, ms: 1700, text: `${e.icon} ${cap(e.name)} ${e.text}` });
			} else if (e.kind === 'foe-cast') {
				beats.push({ kind: 'say', tone: 'foe', foeId: e.foeId, cast: e.spellKind, ms: 900, text: `${e.icon} ${cap(e.name)} lance ${e.spell} !` });
			} else if (e.kind === 'foe-fizzle') {
				beats.push({ kind: 'say', tone: 'hero', foeId: e.foeId, ms: 1000, text: `💫 ${cap(e.name)} est immobilisée : ${e.spell} s’éteint !` });
			} else if (e.kind === 'enemy-turn') {
				// Pas de bandeau qui bloque : l'attaque racontée (et lue par le Conteur) pendant que ça bouge.
				beats.push({ kind: 'say', tone: 'foe', ms: 1100, text: e.attack, voice: e.attack });
			} else if (e.kind === 'foe-poison') {
				pending[e.foeId] = (pending[e.foeId] ?? 0) + e.amount;
				beats.push({ kind: 'say', tone: 'hero', foeId: e.foeId, poison: true, ms: 800, text: `🧪 Le poison ronge ${e.name} : −1 PV${e.dead ? ', elle s’effondre !' : '.'}` });
			} else if (e.kind === 'foe-skip') {
				beats.push({ kind: 'say', tone: 'hero', foeId: e.foeId, ms: 900, text: `${STUN_ICON[e.reason]} ${cap(e.name)} ${STUN_TEXT[e.reason]} et passe son tour.` });
			} else if (e.kind === 'foe-move') {
				from[e.foeId] ??= e.from;
				beats.push({ kind: 'say', tone: 'foe', foeId: e.foeId, move: true, ms: 380, text: '' });
			} else if (e.kind === 'foe-attack') {
				pending[e.heroId] = (pending[e.heroId] ?? 0) + e.amount;
				if (e.songTarget && e.songHeal) pending[e.songTarget] = (pending[e.songTarget] ?? 0) - e.songHeal;
				const victim = nameOf(e.heroId);
				const rows: TrayRow[] = e.attack
					? [{ attack: e.attack, defense: e.defense, who: cap(e.name), vs: victim, sum: [plural(hitsOf(e.attack), 'coup'), ...(e.defense ? [plural(blocksOf(e.defense), 'parade')] : []), ...(e.shielded ? [`🌕 ${e.shielded}`] : [])].join(' − '), result: e.amount ? `−${e.amount} PV` : e.shielded ? `🌕 ${e.shielded}` : 'Paré !', good: !e.amount, ...(e.shielded ? { shielded: e.shielded } : {}) }]
					: [];
				const stun = e.stunned ? (e.spell ? ` 💤 ${victim} s’endort !` : ` 💫 ${victim} est assommé·e !`) : '';
				const rage = e.rage ? ` 🔥 ${victim} enrage : ${e.rage} face${e.rage > 1 ? 's' : ''} 💥 → ❤️ à sa prochaine attaque !` : '';
				const song = e.songTarget && e.songHeal ? ` 🎵 ${nameOf(e.songTarget)} +${e.songHeal} PV !` : '';
				const cover = e.coverFor ? `🦸 ${victim} s’interpose devant ${nameOf(e.coverFor)} ! ` : '';
				const text = `${cover}${e.spell ? `${cap(e.spell)} touche ${victim} !` : `${cap(e.name)} ${e.cleave ? 'balaie aussi' : 'frappe'} ${victim} !`}${e.afflict ? ` 🔥 ${cap(e.afflict)} !` : ''}${stun}${rage}${song}`;
				if (rows.length) beats.push({ kind: 'dice', rows, roll: e.defense?.faces.length ? 'defense' : undefined, tone: 'foe', foeId: e.foeId, heroId: e.heroId, ms: diceMs(rows), text: e.spell ? `${cap(e.spell)} vise ${victim} !` : `${cap(e.name)} attaque ${victim} !` });
				beats.push({ kind: 'say', tone: 'foe', foeId: e.foeId, heroId: e.heroId, amount: e.amount, spell: Boolean(e.spell), ms: 750 + (rage || song ? 500 : 0), text, ...(e.songTarget && e.songHeal ? { songTarget: e.songTarget, songHeal: e.songHeal } : {}) });
			} else if (e.kind === 'riposte') {
				pending[e.foeId] = (pending[e.foeId] ?? 0) + e.amount;
				const text = `🏹 ${nameOf(e.heroId)} décoche ${e.amount > 1 ? `${e.amount} flèches` : 'une flèche'} ! ${cap(e.name)} −${e.amount}${e.dead ? ', elle s’effondre !' : ''}`;
				beats.push({ kind: 'say', tone: 'hero', foeId: e.foeId, bolt: e.amount, boltFrom: e.heroId, boltKind: 'arrow', ms: 900, text });
			} else if (e.kind === 'echo') {
				pending[e.foeId] = (pending[e.foeId] ?? 0) + e.amount;
				const text = `✨ Écho ! La rune rebondit sur ${e.name}${e.amount ? ` : −${e.amount}${e.dead ? ', elle s’effondre !' : ''}` : ', qui résiste.'}`;
				beats.push({ kind: 'say', tone: 'hero', foeId: e.foeId, bolt: e.amount, boltFrom: e.fromId, boltKind: 'echo', ms: 900, text });
			} else if (e.kind === 'hero-skip') {
				beats.push({ kind: 'say', tone: 'foe', ms: 900, text: `💫 ${nameOf(e.heroId)}, encore sonné·e, passe son tour.` });
			} else if (e.kind === 'affliction') {
				pending[e.heroId] = (pending[e.heroId] ?? 0) + e.amount;
				beats.push({ kind: 'say', tone: 'foe', heroId: e.heroId, amount: e.amount, ms: 1000, text: `🔥 ${cap(e.name)} : ${e.shielded ? `le bouclier en encaisse ${e.shielded}, ` : ''}${nameOf(e.heroId)} perd ${e.amount} PV.` });
			} else if (e.kind === 'wake') {
				beats.push({ kind: 'say', tone: 'hero', ms: 1000, text: `💤 ${nameOf(e.heroId)}, qui était KO, se relève avec 1 PV.` });
			} else if (e.kind === 'support' && e.targetIds) {
				const who = e.targetIds.length > 2 ? 'tout le groupe' : e.targetIds.map(nameOf).join(', ');
				if (e.what === 'heal') for (const id of e.targetIds) pending[id] = (pending[id] ?? 0) - (e.amount ?? 1);
				const what = e.what === 'purge' ? (e.targetIds.length > 1 ? 'sont libérés de leurs maux' : 'est libéré·e de ses maux') : e.what === 'guard' ? `lance ${e.amount ?? 1} dé de défense de plus jusqu’à son prochain tour` : e.what === 'shield' ? `reçoit un bouclier de ${e.amount ?? 1}` : `+${e.amount ?? 1} PV`;
				beats.push({ kind: 'say', tone: 'hero', ms: 900, ...(e.what === 'heal' ? { healed: e.targetIds } : {}), text: e.targetIds.length ? `${e.label ?? '✨'} : ${who} ${what}.` : `${e.label ?? '✨'} : personne n’avait de mal à chasser.` });
			} else if (e.kind === 'proc') {
				beats.push({ kind: 'say', tone: 'hero', foeId: e.foeId, ms: 800, text: `${e.icon} ${e.name.toUpperCase()} !` });
			} else if (e.kind === 'aggro') {
				const names = e.foeIds.map(nameOf);
				const who = names.length > 1 ? `${names.length} créatures` : cap(names[0] ?? '');
				beats.push({ kind: 'say', tone: 'foe', alert: e.heroId, ms: 1300, text: `😡 GRRR ! ${who} ${names.length > 1 ? 't’en veulent' : 't’en veut'}, ${nameOf(e.heroId)} !` });
			} else if (e.kind === 'combat-end') {
				const end = {
					victory: { title: 'Victoire !', subtitle: `${cap(e.name)} ${/^les\s/i.test(e.name) ? 'sont vaincus' : 'est vaincu'} !`, tone: 'win' as const },
					defeat: { title: 'Le groupe est épuisé…', subtitle: 'Mais l’aventure n’est pas finie.', tone: 'foe' as const },
					peace: { title: 'La paix est faite', subtitle: 'Le combat s’arrête là.', tone: 'win' as const },
					escape: { title: 'Fuite réussie !', subtitle: 'Le groupe s’échappe.', tone: 'hero' as const },
				}[e.result];
				beats.push({ kind: 'banner', ...end, ms: 2000 });
			} else if (e.kind === 'turn') {
				const hero = heroById(e.heroId);
				if (hero) beats.push({ kind: 'banner', title: `Au tour de ${hero.name} !`, subtitle: `${hero.player ? `${hero.player} joue · ` : ''}${className(hero)}`, tone: 'hero', ms: 1000 });
			}
		}
		setDmgLeft(pending);
		setPosFrom(from);

		const done = () => {
			timers.current.forEach(clearTimeout);
			timers.current = [];
			finish.current = null;
			setRolling(false);
			setBeat(null);
			setHurtId(null);
			setCastId(null);
			setAlertId(null);
			setDmgLeft({});
			setPosFrom({});
			setLanded(true);
			before.current = combat;
			props.onSequenceEnd?.();
		};
		const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
		const play = (b: Beat, i: number) => {
			setBeat(b.kind === 'wait' ? null : b);
			setBeatNo(i);
			setDiceOut(null);
			setDiceReady(false);
			// Les dés : on lit, puis la piste s'efface (✕ la ferme plus tôt) et l'étape suivante (le coup) commence.
			if (b.kind === 'dice') {
				// Le bouton « OK » n'arrive qu'une fois les dés posés.
				later(b.ms, () => setDiceReady(true));
				closeDice.current = () => {
					closeDice.current = null;
					timers.current.forEach(clearTimeout);
					timers.current = [];
					setDiceOut('leaving');
					later(DICE_FADE, () => run(i + 1));
				};
				finish.current = closeDice.current;
				return;
			}
			closeDice.current = null;
			if (b.kind === 'banner' && b.tone === 'win' && fxEngine.current) {
				const eng = fxEngine.current;
				for (const c of party) if (c.pv > 0) celebrate(eng, center(combat.pos[c.id]));
			}
			if (b.kind === 'act') {
				const ev = b.ev;
				const at = (id: string) => center(combat.pos[id]);
				const allies = ev.allyId ? [at(ev.allyId)] : ev.foeIds.length ? [] : party.filter((c) => c.pv > 0).map((c) => at(c.id));
				const land = () => {
					setLanded(true);
					if (ev.success && BIG_FX.has(ev.ability)) setShake(true);
					setDmgLeft((d) => {
						const next = { ...d };
						for (const id of ev.foeIds) delete next[id];
						if (ev.allyId) delete next[ev.allyId];
						return next;
					});
				};
				// L'élan (le jeton grossit), et le coup part.
				setCastId(ev.heroId);
				later(WINDUP, () => {
					const eng = fxEngine.current;
					const hitAt = eng ? playAbility(eng, ev.ability, { from: at(ev.heroId), foes: ev.foeIds.map(at), allies, success: ev.success, crit: false }) : 250;
					later(hitAt, land);
				});
				return;
			}
			setCastId(null);
			const voice = 'voice' in b ? b.voice : undefined;
			if (voice) {
				const url = voiceFor(voice);
				if (url) {
					const a = new Audio(url);
					a.volume = voiceVolume;
					void a.play().catch(() => {});
				}
			}
			if (b.kind !== 'say') return;
			if (b.healed) {
				const ids = b.healed;
				setDmgLeft((d) => {
					const next = { ...d };
					for (const id of ids) delete next[id];
					return next;
				});
			}
			if (b.alert) {
				const id = b.alert;
				setAlertId(id);
				onSfx('sfx-griffe');
			}
			if (b.poison && b.foeId) {
				const id = b.foeId;
				const hurtAt = fxEngine.current ? playPoison(fxEngine.current, center(combat.pos[id])) : 250;
				later(hurtAt, () => setDmgLeft((d) => ({ ...d, [id]: Math.max(0, (d[id] ?? 0) - 1) })));
			}
			if (b.cast === 'rally' && b.foeId && fxEngine.current) playRally(fxEngine.current, center(combat.pos[b.foeId]));
			if (b.boltFrom && b.foeId) {
				const id = b.foeId;
				const amount = b.bolt ?? 0;
				const from = center(combat.pos[b.boltFrom]);
				const eng = fxEngine.current;
				const hurtAt = eng ? (b.boltKind === 'echo' ? playEcho : playRiposte)(eng, from, center(combat.pos[id])) : 250;
				later(hurtAt, () => setDmgLeft((d) => ({ ...d, [id]: Math.max(0, (d[id] ?? 0) - amount) })));
			}
			if (b.move && b.foeId) {
				const id = b.foeId;
				setPosFrom((p) => {
					const next = { ...p };
					delete next[id];
					return next;
				});
			}
			if (b.heroId) {
				const id = b.heroId;
				const amount = b.amount ?? 0;
				const foe = b.foeId ? foeById(b.foeId) : undefined;
				// Les PV baissent au moment où le coup tombe (après les dés).
				const song = b.songTarget && b.songHeal ? { id: b.songTarget, gain: b.songHeal } : null;
				const hurt = () => {
					setDmgLeft((d) => ({ ...d, [id]: Math.max(0, (d[id] ?? 0) - amount), ...(song ? { [song.id]: (d[song.id] ?? 0) + song.gain + (song.id === id ? -amount : 0) } : {}) }));
					setHurtId(id);
					if (amount > 0) onSfx('sfx-blessure');
				};
				if (foe) onSfx('sfx-griffe');
				const eng = fxEngine.current;
				if (foe && eng) {
					const from = center(combat.pos[foe.id]);
					const to = center(combat.pos[id]);
					later(b.spell ? playFoeSpell(eng, foe.name, from, to, amount > 0) : playFoeAttack(eng, foe.name, from, to, amount > 0), hurt);
				} else later(200, hurt);
			}
		};
		// Les dés, c'est nous qui les lançons : nos attaques, et notre défense quand une créature nous frappe.
		// La séquence s'arrête sur eux et attend le clic (la défense part toute seule au bout de quelques secondes).
		const rolled = new Set<number>();
		const gated = (b: Beat) => b.kind === 'dice' && Boolean(b.roll);
		const gateAfter = (start: number) => beats.findIndex((b, i) => i >= start && gated(b) && !rolled.has(i));
		const wait = (i: number) => {
			timers.current.forEach(clearTimeout);
			timers.current = [];
			const b = beats[i];
			if (b.kind !== 'dice' || !b.roll) return;
			setBeat({ ...b, waiting: true, ...(b.roll === 'defense' ? { text: `🛡️ ${nameOf(b.heroId ?? '')}, défends-toi !` } : {}) });
			setBeatNo(i);
			setDiceOut(null);
			setRolling(b.roll);
			const go = () => {
				rolled.add(i);
				setRolling(false);
				run(i);
			};
			finish.current = go;
			if (b.roll === 'defense') later(DEFEND_AUTO, go);
		};
		const run = (start: number) => {
			const gate = gateAfter(start);
			let t = 0;
			for (let i = start; i < beats.length; i += 1) {
				if (i === gate) {
					later(t, () => wait(i));
					// « Accélérer » saute jusqu'aux dés à lancer, pas plus loin.
					finish.current = () => wait(i);
					return;
				}
				const b = beats[i];
				later(t, () => play(b, i));
				// Après les dés, on attend le « OK » du joueur (✕ ou OK) : la suite part de là.
				if (b.kind === 'dice') {
					finish.current = () => {
						timers.current.forEach(clearTimeout);
						timers.current = [];
						play(b, i);
					};
					return;
				}
				t += beatLength(b);
			}
			later(t, done);
			finish.current = done;
		};
		run(0);
		return () => timers.current.forEach(clearTimeout);
		// On rejoue la séquence à chaque nouvelle étape seulement.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [seq]);

	const busy = beat !== null;
	/** Exécution : il a achevé sa cible, il peut se replacer et relancer sa Double attaque. */
	const frenzy = combat.frenzy?.heroId === actor.id && combat.phase === 'hero' ? combat.frenzy : null;
	const phase = combat.phase;
	// Une vieille partie arrêtée pendant le tour des monstres : on les laisse frapper.
	useEffect(() => {
		if (phase === 'intent' && !busy) props.onResolve();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [phase, busy]);
	const say = beat?.kind === 'say' ? beat : null;
	const dice = beat?.kind === 'dice' ? beat : null;
	/** La phrase en haut du plateau : celle de l'étape, ou ce que les dés décident. */
	const caption = say ?? dice;
	const ability = selected ? availableAbilities(actor, combat).find((a) => a.id === selected) : undefined;
	const targets = ability ? targetsFor(combat, party, actor, ability) : { foes: [], allies: [], cells: [] };
	/** Intervention : les cases où bondir. */
	const coverSet = new Set(targets.cells.map(hexKey));
	/** Intervention, en deux temps : la case choisie (pour cette compétence), puis le compagnon à défendre, collé à elle. */
	const [cover, setCover] = useState<{ ab: AbilityId; at: Hex } | null>(null);
	const coverAt = ability && cover?.ab === ability.id ? cover.at : null;
	const wards = coverAt ? coverWards(combat, party, actor, coverAt) : [];
	/** Salve : on choisit jusqu'à `maxTargets` créatures, puis on tire. */
	const multi = ability?.target === 'foes';
	const [picks, setPicks] = useState<string[]>([]);
	const maxPicks = Math.min(ability?.maxTargets ?? 3, targets.foes.length);
	const togglePick = (id: string) => {
		if (!ability) return;
		const next = picks.includes(id) ? picks.filter((x) => x !== id) : [...picks, id];
		if (next.length >= maxPicks) return fire(ability, next);
		setPicks(next);
	};
	const moves = useMemo(() => (busy || selected || phase !== 'hero' ? [] : moveOptions(combat, actor)), [busy, selected, phase, combat, actor]);
	const moveSet = new Set(moves.map(hexKey));
	/** Aller sur une case : le jeton s'y pose en rebondissant. */
	const moveTo = (h: Hex) => {
		setLandId(actor.id);
		// Pas dans `timers` : le déplacement relance la séquence, qui vide cette liste.
		window.setTimeout(() => setLandId(null), 650);
		props.onMove(h);
	};
	/** La case de déplacement sous le pointeur, s'il y en a une. */
	const hexUnder = (x: number, y: number) => {
		const el = document.elementsFromPoint(x, y).find((n) => n instanceof SVGElement && n.dataset.hex && n.classList.contains('is-move'));
		return el instanceof SVGElement ? (el.dataset.hex ?? null) : null;
	};
	const canDrag = moves.length > 0 && !ability;
	const dragHandlers = {
		onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
			if (!canDrag || e.button !== 0) return;
			dragStart.current = { x: e.clientX, y: e.clientY, moved: false };
			e.currentTarget.setPointerCapture(e.pointerId);
		},
		onPointerMove: (e: React.PointerEvent<HTMLButtonElement>) => {
			const st = dragStart.current;
			if (!st) return;
			const dx = e.clientX - st.x;
			const dy = e.clientY - st.y;
			if (!st.moved && Math.hypot(dx, dy) < 6) return;
			st.moved = true;
			setDrag({ dx, dy, over: hexUnder(e.clientX, e.clientY) });
		},
		onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
			const st = dragStart.current;
			dragStart.current = null;
			if (!st?.moved) return;
			const key = hexUnder(e.clientX, e.clientY);
			const to = key ? moves.find((h) => hexKey(h) === key) : undefined;
			setDrag(null);
			if (to) moveTo(to);
		},
		onPointerCancel: () => {
			dragStart.current = null;
			setDrag(null);
		},
		// Le portrait est une image : sans ça, le navigateur lance son propre glisser d'image, qui annule le nôtre.
		onDragStart: (e: React.DragEvent<HTMLButtonElement>) => e.preventDefault(),
	};
	const posOf = (id: string) => posFrom[id] ?? combat.pos[id];

	const fire = (ab: Ability, ids?: string[], at?: Hex) => {
		setSelected(null);
		setPicks([]);
		setCover(null);
		props.onAbility(ab.id, ids, at);
	};
	const pickAbility = (ab: Ability) => {
		// Une compétence qui vise attend toujours qu'on touche le jeton visé, même s'il n'y en a qu'un :
		// on choisit qui on frappe (ou qui on aide), rien ne part tout seul. Salve : plusieurs cibles au choix.
		setPicks([]);
		setCover(null);
		if (ab.target === 'foe' || ab.target === 'ally' || ab.target === 'foes' || ab.target === 'cell') setSelected(selected === ab.id ? null : ab.id);
		else fire(ab);
	};

	const order = combat.order;
	/** Héros dont la carte est ouverte (en bas de la liste) : celui qu'on regarde, sinon celui qui joue. */
	const shown = (props.viewId && heroById(props.viewId)) || actor;
	const myTurn = phase === 'hero' && !busy;
	const abilities = availableAbilities(actor, combat);
	const passives = passiveAbilities(shown);
	const passive = passives.find((a) => a.id === passiveId);
	const hs = look.heroes[shown.id];
	const cls = CLASSES[shown.classId];
	/** La compétence dont on lit la bulle : survolée, sinon celle qu'on vise. */
	const [hoverId, setHoverId] = useState<AbilityId | null>(null);
	const info = abilities.find((a) => a.id === (hoverId ?? selected));
	/** Les cases où va tomber un sort de zone préparé (on peut encore s'en écarter). */
	const danger = new Set(combat.foes.filter((f) => f.hp > 0 && f.charging?.zone).flatMap((f) => f.charging!.zone!.map(hexKey)));

	const hint = busy
		? null
		: phase !== 'hero'
			? 'Les monstres jouent…'
			: ability
				? ability.target === 'cell'
					? coverAt
						? `${ability.icon} ${ability.name} : touche le compagnon à protéger (ou une autre case).`
						: `${ability.icon} ${ability.name} : touche la case où bondir, à côté d’un compagnon.`
					: ability.target === 'ally'
					? `${ability.icon} ${ability.name} : touche le compagnon à aider (il brille).`
					: ability.target === 'foes'
						? `${ability.icon} ${ability.name} : touche jusqu’à ${maxPicks} créature${maxPicks > 1 ? 's' : ''} (${picks.length}/${maxPicks}).`
						: `${ability.icon} ${ability.name} : touche la créature à viser (elle brille).`
				: frenzy
					? `💀 Exécution ! ${actor.name} peut se replacer, puis frapper encore une créature collée à lui.`
					: !combat.moved && moves.length
						? `À ${actor.name} de jouer : touche une case lumineuse pour te déplacer, ou choisis une action à droite.`
						: `À ${actor.name} de jouer : choisis une action à droite.`;

	/** Les actions en arc de cercle (façon jeu mobile) : la première, grosse, dans le coin ; les autres autour. */
	const arc = (i: number, n: number, r: number) => {
		const a = ((180 + (90 * (i + 0.5)) / n) * Math.PI) / 180;
		return { '--x': `${Math.cos(a) * r}px`, '--y': `${Math.sin(a) * r}px` } as React.CSSProperties;
	};
	const [main, ...others] = abilities;
	const extras = [
		...(def.talk ? [{ id: 'talk', icon: '💬', name: def.talk.label, chip: `🎲 ${STAT_LABEL[def.talk.stat]} ${actor.stats[def.talk.stat]} · ${need(actor.stats[def.talk.stat], DIFFICULTY[def.talk.difficulty].target)}`, on: props.onTalk }] : []),
		...(def.flee ? [{ id: 'flee', icon: '🏃', name: def.flee.label, chip: `🎲 ${STAT_LABEL[def.flee.stat]} ${actor.stats[def.flee.stat]} · ${need(actor.stats[def.flee.stat], DIFFICULTY[def.flee.difficulty].target)}`, on: props.onFlee }] : []),
		{ id: 'wait', icon: frenzy ? '✋' : '⏳', name: frenzy ? 'Arrêter là' : 'Finir mon tour', chip: 'Sans rien faire de plus', on: props.onWait },
	];
	const [extraInfo, setExtraInfo] = useState<string | null>(null);
	const extra = extras.find((x) => x.id === extraInfo);
	const skillButton = (a: Ability, cls: string, style?: React.CSSProperties) => {
		const ok = myTurn && canUse(combat, party, actor, a);
		const wait = cooldownLeft(combat, actor, a);
		// Une compétence qui en améliore une autre (la Revanche) garde le bouton de celle-ci, avec son badge en plus (💢).
		const shown = a.replaces ? ABILITIES[a.replaces] : a;
		return (
			<button
				key={a.id}
				type="button"
				className={`hud-skill ${cls}${selected === a.id ? ' is-selected' : ''}${!ok ? ' is-blocked' : ''}${a.target === 'ally' || a.target === 'party' ? ' hud-skill--support' : ''}${a.replaces ? ' is-boosted' : ''}`}
				style={style}
				disabled={!ok}
				onClick={() => pickAbility(a)}
				onPointerEnter={() => setHoverId(a.id)}
				onPointerLeave={() => setHoverId(null)}
				onFocus={() => setHoverId(a.id)}
				onBlur={() => setHoverId(null)}
				aria-label={`${a.name}${wait ? ` (encore ${wait} tour${wait > 1 ? 's' : ''})` : ''} : ${a.text}`}
				aria-pressed={selected === a.id}
			>
				<span className="hud-skill__icon" aria-hidden="true">
					{shown.icon}
				</span>
				{a.replaces ? (
					<span className="hud-skill__boost" aria-hidden="true">
						{a.icon}
					</span>
				) : null}
				{wait ? (
					<span className="hud-skill__wait" aria-hidden="true">
						{wait}
					</span>
				) : null}
				<span className="hud-skill__name" aria-hidden="true">
					{shown === a ? a.name : `${shown.name} + ${a.name}`}
				</span>
			</button>
		);
	};

	return (
		<section className={`fight fight--hud${(say?.tone === 'foe' && say.heroId) || shake ? ' is-shaking' : ''}`} aria-labelledby="fight-title" aria-busy={busy}>
			<h2 id="fight-title" className="visually-hidden">
				Combat contre {def.enemy.name}
			</h2>

			<ol className="fight__order" aria-label="Ordre de jeu (initiative)" data-tuto="ordre">
				{order.map((id, i) => {
					const down = id !== 'enemy' && (heroById(id)?.pv ?? 0) === 0;
					return (
						<li
							key={id}
							className={`order-chip${id === 'enemy' ? ' order-chip--foe' : ''}${i === combat.turn && !busy ? ' is-current' : ''}${down ? ' is-out' : ''}`}
							aria-current={i === combat.turn ? 'step' : undefined}
						>
							<span className="order-chip__name">{nameOf(id)}</span>
							<span className="order-chip__score">{combat.initiative[id]?.total ?? ''}</span>
						</li>
					);
				})}
			</ol>

			{/* ---------- Le plateau, plein écran ; un clic pendant la mise en scène l'accélère ---------- */}
			<div className="board-wrap" onClickCapture={(e) => {
				if (!busy || !finish.current) return;
				e.stopPropagation();
				finish.current();
			}}>
				<div data-tuto="plateau" className={`board${ability ? ' is-aiming' : ''}${props.tutorial ? ' is-tuto' : ''}`} style={{ aspectRatio: `${BOARD_W} / ${BOARD_H}` }}>
					{/* La table, légèrement penchée (les jetons restent debout) ; les effets animés sont posés dessus. */}
					<div className="board__table">
						<svg className="board__grid" viewBox={`0 0 ${BOARD_W} ${BOARD_H}`} aria-hidden={moves.length ? undefined : true}>
							{Array.from({ length: BOARD.rows }, (_, r) =>
								Array.from({ length: BOARD.cols }, (_, c) => {
									const h = { c, r };
									const k = hexKey(h);
									const canMove = moveSet.has(k);
									const aim = coverSet.has(k);
									const zone = r <= 1 ? ' is-foe-zone' : r >= BOARD.rows - 2 ? ' is-hero-zone' : '';
									return (
										<polygon
											key={k}
											points={hexPoints(h)}
											className={`hex${zone}${canMove ? ' is-move' : ''}${aim ? ' is-move is-cover' : ''}${coverAt && hexKey(coverAt) === k ? ' is-chosen' : ''}${drag?.over === k ? ' is-drop' : ''}${danger.has(k) ? ' is-danger' : ''}`}
											data-hex={k}
											onClick={canMove ? () => moveTo(h) : aim && ability ? () => setCover({ ab: ability.id, at: h }) : undefined}
											onKeyDown={canMove ? (e) => (e.key === 'Enter' || e.key === ' ') && moveTo(h) : aim && ability ? (e) => (e.key === 'Enter' || e.key === ' ') && setCover({ ab: ability.id, at: h }) : undefined}
											tabIndex={canMove || aim ? 0 : undefined}
											role={canMove || aim ? 'button' : undefined}
											aria-pressed={aim ? Boolean(coverAt && hexKey(coverAt) === k) : undefined}
											aria-label={canMove ? `Aller sur cette case (${distance(combat.pos[actor.id], h)} case${distance(combat.pos[actor.id], h) > 1 ? 's' : ''})` : aim ? 'Bondir sur cette case' : undefined}
										/>
									);
								}),
							)}
						</svg>

						{combat.foes.map((f) => {
							const hit = landed ? hits.get(f.id) : undefined;
							const status = landed ? statuses.find((s) => s.foeId === f.id) : undefined;
							const targetable = targets.foes.some((t) => t.id === f.id);
							const picked = picks.includes(f.id);
							const acting = caption?.foeId === f.id;
							const hp = f.hp + (dmgLeft[f.id] ?? 0);
							// Ses états (glace, poison…) : ceux d'avant le coup, tant qu'il n'est pas parti.
							const fs = look.foes.find((x) => x.id === f.id) ?? f;
							return (
								<button
									key={`${f.id}-${hit ? seq : 0}`}
									type="button"
									className={`token token--foe${hp <= 0 ? ' is-down' : ''}${hit ? ' is-hit' : ''}${hit?.spell ? ' is-spell' : ''}${acting ? ' is-acting' : ''}${targetable ? ' is-target' : ''}${picked ? ' is-picked' : ''}`}
									style={place(posOf(f.id))}
									disabled={!targetable}
									aria-pressed={multi ? picked : undefined}
									onClick={() => (!ability ? undefined : multi ? togglePick(f.id) : fire(ability, [f.id]))}
									aria-label={`${f.name} : ${Math.max(0, hp)} PV sur ${f.maxHp}${f.stunned && f.stunKind ? `, ${STUN_LABEL[f.stunKind]} (${f.stunned} tour${f.stunned > 1 ? 's' : ''})` : ''}${f.poison ? ', empoisonnée' : ''}${f.resist ? `, résiste aux sorts (${f.resist})` : ''}${f.taunt ? ', provoquée' : ''}${f.charging && f.spell ? ` — prépare ${f.spell.name}` : ''}${targetable ? ' — viser' : ''}`}
									title={`${f.name} : ${f.dice} dés 💀, ${f.defense} dé${f.defense > 1 ? 's' : ''} 🌑`}
								>
									<MediaView className="token__img" media={media} image={f.image} alt="" placeholder={f.name.replace(/^(le|la|les|l’)\s*/i, '')} />
									{/* Pris au piège, sonné, fou, empoisonné : ça reste dessiné sur le jeton, avec les tours restants. */}
									<TokenStatus stun={hp > 0 && fs.stunned ? fs.stunKind : undefined} turns={fs.stunned} poison={hp > 0 ? fs.poison : 0} resist={hp > 0 ? fs.resist : 0} taunt={hp > 0 && Boolean(fs.taunt)} />
									<span className="token__icons" aria-hidden="true">
										{f.charging && f.spell ? f.spell.icon : ''}
									</span>
									<HealthBar id={f.id} memo={hpMemo.current} value={hp} max={f.maxHp} tone="foe" />
									<span className="token__name">{f.name.replace(/^(le|la|les)\s/i, '')}</span>
									{hit ? (
										<CombatNumber value={-hit.amount} />
									) : status?.failed ? (
										<span className="token__burst token__burst--miss" aria-hidden="true">
											Résiste !
										</span>
									) : status ? (
										<span className="token__burst token__burst--status" aria-hidden="true">
											{status.what === 'empoisonne' ? '🧪' : status.what === 'provoque' ? '📣' : STUN_ICON[status.what]}
										</span>
									) : null}
								</button>
							);
						})}

						{party.map((c) => {
							const st = look.heroes[c.id];
							const pv = c.pv + (dmgLeft[c.id] ?? 0);
							const chex = hexKey(combat.pos[c.id]);
							const ward = wards.some((w) => w.id === c.id);
							const targetable = ward || targets.allies.some((a) => a.id === c.id);
							const isTurn = c.id === actor.id && myTurn;
							return (
								<button
									key={`${c.id}-${landed && ((support?.what === 'heal' && !support.targetId) || support?.targetId === c.id || missedBy === c.id) ? seq : 0}`}
									type="button"
									className={`token token--hero${isTurn ? ' is-turn' : ''}${!ability && shown.id === c.id && shown.id !== actor.id ? ' is-viewed' : ''}${hurtId === c.id ? ' is-hurt' : ''}${castId === c.id ? ' is-casting' : ''}${c.id === actor.id && canDrag ? ' is-draggable' : ''}${c.id === actor.id && drag ? ' is-dragging' : ''}${landId === c.id ? ' is-landing' : ''}${pv <= 0 ? ' is-out' : ''}${targetable ? ' is-target' : ''}${alertId === c.id ? ' is-alert' : ''}`}
									style={
										c.id === actor.id && drag
											? ({ ...place(combat.pos[c.id]), '--dx': `${drag.dx}px`, '--dy': `${drag.dy}px` } as React.CSSProperties)
											: place(combat.pos[c.id])
									}
									{...(c.id === actor.id ? dragHandlers : {})}
									data-hex={chex}
									data-tuto={c.id === actor.id ? 'actif' : undefined}
									disabled={ability ? !targetable : false}
									aria-pressed={!ability ? shown.id === c.id : undefined}
									onClick={() => (ability ? fire(ability, [c.id], ward && coverAt ? coverAt : undefined) : props.onView(c.id === actor.id ? null : c.id))}
									aria-label={`${c.name}, ${className(c)} : ${pv} PV sur ${c.pvMax}${targetable ? ' — choisir' : ' — voir sa fiche'}`}
									title={`${c.name} (${className(c)})`}
								>
									{/* Un bouclier (de lune, ou le trop-plein du Cœur-sauvage) : une bulle argentée qui miroite. */}
									{st?.shield ? <span className="token__aura token__aura--moon" aria-hidden="true" /> : null}
									<HeroPortrait className="token__img" character={c} media={media} />
									<TokenStatus stun={st?.stunned && pv > 0 ? 'assomme' : undefined} />
									<span className="token__icons" aria-hidden="true">
										{st?.shield ? '🌕' : ''}
										{st?.rage ? '🔥'.repeat(st.rage) : ''}
										{st?.inspired ? '🎶' : ''}
										{st?.guard ? '📣' : ''}
										{st?.grudge ? `💢${st.grudge}` : ''}
										{st?.afflict ? '🤒' : ''}
									</span>
									<HealthBar id={c.id} memo={hpMemo.current} value={pv} max={c.pvMax} tone="hero" shield={st?.shield ?? 0} />
									<span className="token__name">{c.name}</span>
									{alertId === c.id ? (
										<span className="token__alert" aria-hidden="true">
											GRRR !
										</span>
									) : hurtId === c.id && say?.amount ? (
										<CombatNumber value={-say.amount} />
									) : !landed ? null : missedBy === c.id ? (
										<span className="token__burst token__burst--miss" aria-hidden="true">
											Paré !
										</span>
									) : support?.what === 'heal' && (!support.targetId || support.targetId === c.id) ? (
										<CombatNumber value={support.amount ?? 0} />
									) : support?.targetId === c.id ? (
										<span className="token__burst token__burst--heal" aria-hidden="true">
											{support.what === 'inspire' ? '🎶' : '🌕'}
										</span>
									) : null}
								</button>
							);
						})}

						{props.fx === 'full' ? <canvas ref={fxCanvas} className="board__fx" aria-hidden="true" /> : null}
					</div>
				</div>

				{/* La phrase d'action, en haut du plateau (hors de la table penchée). */}
				{caption?.text ? (
					<div className="board__center">
						<p className={`board__say board__say--${caption.tone}${say?.alert ? ' board__say--alert' : ''}`} role="status" aria-live="assertive">
							{caption.text}
						</p>
					</div>
				) : null}
				{busy && !rolling && finish.current ? (
					<button type="button" className="hud-skip" onClick={() => finish.current?.()}>
						⏩ Accélérer
					</button>
				) : null}
			</div>

			{/* ---------- La piste de lancer, en bas au centre, hors du plateau ---------- */}
			{dice ? (
				<GlassPanel className={`dice-zone${rolling ? ' is-rolling' : ''}${diceOut === 'leaving' ? ' is-leaving' : ''}`} onClose={rolling ? undefined : () => closeDice.current?.()} closeLabel="Fermer les dés">
					<DiceTray key={`${seq}-${beatNo}`} rows={dice.rows} waiting={rolling} />
					{rolling ? (
						<button type="button" className={`roll-button${rolling === 'defense' ? ' roll-button--defense' : ''}`} autoFocus onClick={() => finish.current?.()}>
							{rolling === 'defense' ? '🛡️ Se défendre !' : '🎲 Lancer les dés !'}
						</button>
					) : diceReady ? (
						<button type="button" className="roll-button roll-button--ok" autoFocus onClick={() => closeDice.current?.()}>
							OK !
						</button>
					) : null}
				</GlassPanel>
			) : null}

			{log.length ? (
				<ol className="fight__log" aria-label="Les derniers coups">
					{log.map((line, i) => (
						<li key={i} className={i === log.length - 1 ? 'is-last' : ''}>
							{line}
						</li>
					))}
				</ol>
			) : null}

			{/* ---------- À gauche : le groupe ; le héros ouvert est en bas, avec sa fiche ---------- */}
			<aside className="hud-party" aria-label="Le groupe" data-tuto="fiche">
				<ul className="hud-party__list">
					{party
						.filter((c) => c.id !== shown.id)
						.map((c) => {
							const pv = c.pv + (dmgLeft[c.id] ?? 0);
							return (
								<li key={c.id}>
									<button
										type="button"
										className={`hud-hero${c.id === actor.id && phase === 'hero' ? ' is-turn' : ''}${pv <= 0 ? ' is-out' : ''}`}
										onClick={() => props.onView(c.id === actor.id ? null : c.id)}
										aria-label={`${c.name}, ${className(c)} : ${Math.max(0, pv)} PV sur ${c.pvMax} — ouvrir sa fiche`}
									>
										<HeroPortrait className="hud-hero__portrait" character={c} media={media} />
										<span className="hud-hero__name">{c.name}</span>
										<span className="hud-hero__bar" aria-hidden="true">
											<span style={{ width: `${Math.max(0, Math.min(1, pv / c.pvMax)) * 100}%` }} />
										</span>
										<span className="hud-hero__class">{className(c)}</span>
									</button>
								</li>
							);
						})}
				</ul>
				<section className={`hud-card${shown.id === actor.id && phase === 'hero' ? ' is-turn' : ''}`} aria-labelledby="hud-card-title">
					<HeroPortrait className="hud-card__portrait" character={shown} media={media} />
					<div className="hud-card__head">
						<h3 id="hud-card-title" className="hud-card__name">
							{shown.name}
						</h3>
						<p className="hud-card__class">
							{className(shown)}
							{shown.player ? ` · ${shown.player}` : ''}
						</p>
						<p className="hud-card__pv">
							❤️ {Math.max(0, shown.pv + (dmgLeft[shown.id] ?? 0))}/{shown.pvMax} PV
							{hs?.shield ? ` · 🌕 bouclier ${hs.shield}` : ''}
						</p>
					</div>
					<div className="hud-card__dice">
						<p>
							<span>{shown.classId === 'barde' ? 'Chant' : 'Attaque'}</span>
							<DieFaces die={cls.attackDie} label={`Dé ${shown.classId === 'barde' ? 'de chant' : 'd’attaque'}`} />
						</p>
						<p>
							<span>Défense ×{cls.defense + (hs?.guard ?? 0)}</span>
							<DieFaces die={cls.defenseDie} label={`Dé de défense, ${cls.defense} dé${cls.defense > 1 ? 's' : ''}`} />
						</p>
					</div>
					{hs?.stunned || hs?.afflict || hs?.rage || hs?.inspired || hs?.guard || hs?.grudge ? (
						<p className="hud-card__states">
							{hs.stunned ? <span className="is-bad">💫 assommé·e : passe son prochain tour</span> : null}
							{hs.afflict ? <span className="is-bad">🤒 {hs.afflict.name}</span> : null}
							{hs.rage ? <span>🔥 Rage de vivre : {hs.rage} face{hs.rage > 1 ? 's' : ''} 💥 → ❤️ à la prochaine attaque</span> : null}
							{hs.inspired ? <span>🎶 Chanson de bravoure : +{hs.inspired} dés à la prochaine attaque</span> : null}
							{hs.guard ? <span>📣 Provocation : +{hs.guard} dé de défense</span> : null}
							{hs.grudge ? <GrudgeGauge value={hs.grudge} /> : null}
						</p>
					) : null}
					{passives.length ? (
						<div className="hud-card__passives">
							{passives.map((a) => (
								<button
									key={a.id}
									type="button"
									className={`badge hero-card__passive${passive?.id === a.id ? ' is-open' : ''}`}
									aria-expanded={passive?.id === a.id}
									aria-controls="hud-card-passive"
									onClick={() => setPassiveId(passive?.id === a.id ? null : a.id)}
								>
									{a.icon} {a.name} <span aria-hidden="true">{passive?.id === a.id ? '▴' : 'ⓘ'}</span>
								</button>
							))}
						</div>
					) : null}
					{passive ? (
						<p id="hud-card-passive" className="hud-card__passive-text">
							{passive.text}
						</p>
					) : null}
					<div className="hud-card__tools">
						<button type="button" className="btn btn--small btn--ghost" onClick={() => props.onSheet(shown.id)}>
							📜 Fiche
						</button>
						{shown.id !== actor.id ? (
							<button type="button" className="btn btn--small" onClick={() => props.onView(null)}>
								← {actor.name}
							</button>
						) : null}
					</div>
				</section>
			</aside>

			{hint ? (
				<p className="hud-hint" role="status">
					{hint}
					{ability ? (
						<button
							type="button"
							className="hud-hint__cancel"
							onClick={() => {
								setSelected(null);
								setPicks([]);
							}}
						>
							✕ Annuler
						</button>
					) : null}
					{multi && picks.length && ability ? (
						<button type="button" className="hud-hint__cancel" onClick={() => fire(ability, picks)}>
							🎯 Tirer
						</button>
					) : null}
				</p>
			) : null}

			{/* ---------- À droite : les actions en arc de cercle ---------- */}
			<div className={`hud-skills${myTurn ? '' : ' is-waiting'}`} data-tuto="actions" role="group" aria-label={`Les actions de ${actor.name}`}>
				{/* Qui joue, au-dessus de ses boutons (et la jauge de Revanche de la guerrière). */}
				<div className="hud-skills__who">
					<div className="hud-turn">
						<HeroPortrait className="hud-turn__portrait" character={actor} media={media} />
						<span className="hud-turn__text">
							<span className="hud-turn__label">{phase === 'hero' ? 'À toi de jouer' : 'Prochain tour'}</span>
							<strong className="hud-turn__name">{actor.name}</strong>
							<span className="hud-turn__class">
								{actor.player ? `${actor.player} · ` : ''}
								{className(actor)}
							</span>
						</span>
					</div>
					{CLASSES[actor.classId].abilities.some((id) => ABILITIES[id].revenge) ? <GrudgeGauge value={look.heroes[actor.id]?.grudge ?? 0} big /> : null}
				</div>
				{info || extra ? (
					<div className="hud-skills__info">
						{info ? (
							<>
								<strong>
									{info.icon} {info.name}
								</strong>
								<span>{info.text}</span>
								<span className="hud-skills__chips">
									{info.range ? <span>↔ {info.range === 1 ? 'au contact' : `${info.range} cases`}</span> : null}
									{info.every ? <span>⟳ {everyText(info)}</span> : <span>à volonté</span>}
								</span>
							</>
						) : extra ? (
							<>
								<strong>
									{extra.icon} {extra.name}
								</strong>
								<span>{extra.chip}</span>
							</>
						) : null}
					</div>
				) : null}
				{main ? skillButton(main, 'hud-skill--main') : null}
				{others.map((a, i) => skillButton(a, 'hud-skill--arc', arc(i, others.length, 150)))}
				{extras.map((x, i) => (
					<button
						key={x.id}
						type="button"
						className="hud-skill hud-skill--small"
						style={arc(i, Math.max(3, extras.length), 248)}
						disabled={!myTurn}
						onClick={x.on}
						onPointerEnter={() => setExtraInfo(x.id)}
						onPointerLeave={() => setExtraInfo(null)}
						onFocus={() => setExtraInfo(x.id)}
						onBlur={() => setExtraInfo(null)}
						aria-label={`${x.name} (${x.chip})`}
					>
						<span className="hud-skill__icon" aria-hidden="true">
							{x.icon}
						</span>
					</button>
				))}
			</div>

			{props.tutorial && props.onTutorialDone ? (
				<CombatTutorial
					busy={busy}
					phase={phase}
					actorName={actor.name}
					moved={combat.moved}
					canMove={moves.length > 0}
					aiming={Boolean(ability)}
					seq={seq}
					acted={events.some((e) => e.kind === 'ability')}
					spellComing={combat.foes.some((f) => f.hp > 0 && f.charging)}
					onDone={props.onTutorialDone}
				/>
			) : null}

			{beat?.kind === 'intro' ? <CombatIntro from={props.introFrom} to={props.introTo ?? props.introFrom} ms={beat.ms} /> : null}

			{beat?.kind === 'banner' ? (
				<div
					key={`${seq}-${beat.title}`}
					className={`fight-banner fight-banner--${beat.tone}`}
					style={{ '--beat': `${beat.ms}ms` } as React.CSSProperties}
					role="status"
					aria-live="assertive"
				>
					<div className="fight-banner__card">
						<p className="fight-banner__title">{beat.title}</p>
						{beat.subtitle ? <p className="fight-banner__sub">{beat.subtitle}</p> : null}
						{beat.lines ? (
							<ol className="fight-banner__lines">
								{beat.lines.map((l) => (
									<li key={l}>{l}</li>
								))}
							</ol>
						) : null}
					</div>
				</div>
			) : null}
		</section>
	);
}
