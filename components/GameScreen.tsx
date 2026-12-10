'use client';

import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { saveGameAction, saveNotesAction, setTutorialDoneAction } from '@/app/actions/game';
import {
	combatTurn,
	currentGoal,
	getScene,
	placeOf,
	choiceHint,
	resolveCheck,
	resolveActRoll,
	actRoll,
	type ActSource,
	takeChoice,
	bardSong,
	buyItem,
	consumeItem,
	giveUpPuzzle,
	sceneChoices,
	searchSpot,
	searchSpots,
	shopItems,
	puzzleHelped,
	solvePuzzle,
	askMystery,
	puzzleAidInBag,
	tryItem,
	tryTalent,
	visibleChoices,
	visibleLines,
	mapAvailable,
	visiblePins,
	zoneMapOf,
	type ChoiceRef,
	type PuzzleAnswer,
} from '@/engine/engine';
import { DIFFICULTY, STAT_LABEL, TALENTS, evaluateRoll, rollD6, type AbilityId, type RollResult } from '@/engine/rules';
import type { Hex } from '@/engine/board';
import type { Campaign, Character, CombatDef, CombatState, Game, GameEvent, MapPin, StepResult } from '@/engine/types';
import { AudioDirector } from '@/lib/audio';
import { mediaVariants, type MediaMap } from '@/lib/media-types';
import { DEFAULT_PREFS, fxLevel, loadPrefs, savePrefs, type Prefs } from '@/lib/prefs';
import { VoicePlayer, speechSupported, type PlayerState, type VoiceItem } from '@/lib/voice';
import { voiceHash, voiceIndex, voiceKey } from '@/engine/voices';
import { BagDrawer, type TryResult } from './puzzles/BagDrawer';
import { lightBurst } from './fx/burst';
import { RuneCast } from './RuneCast';
import { Sigil } from './puzzles/Sigil';
import { ActionDock, SearchView, ShopView, TalentPopin, TryActions } from './AdventureTools';
import { ScreenFx } from './fx/fairy';
import { CharacterSheet } from './CharacterSheet';
import { Drawer, SettingsContent } from './Drawers';
import { JournalPopin } from './Journal';
import { SoundMenu } from './SoundMenu';
import { GameIcon } from './GameIcon';
import { STORY_START_EVENT } from './SiteMusic';
import { CombatPanel } from './CombatPanel';
import { AuraLayer } from './AuraLayer';
import { LightLayer } from './LightLayer';
import { DiveTransition } from './fx/DiveTransition';
import { MediaView } from './MediaView';
import { PartyPanel } from './PartyPanel';
import { MapView, MiniMap } from './ZoneMapView';
import { Popin } from './Popin';
import { castSpell } from './fx/magic';
import { zoomGeometry } from './puzzles/focus';
import { PuzzleView } from './puzzles/PuzzleView';
import { ItemFound } from './ItemFound';
import { RollDialog, type RollRequest } from './RollDialog';

interface Props {
	adventureId: string;
	adventureName: string;
	campaign: Campaign;
	initial: Game;
	media: MediaMap;
	/** Répliques enregistrées : id de réplique → URL du fichier. */
	voices: MediaMap;
	/** Mode test (atelier) : rien n'est sauvegardé. */
	sandbox?: boolean;
	/** Le tutoriel du premier combat est encore à faire (retenu sur le compte). */
	tutorial?: boolean;
}

interface Toast {
	id: number;
	text: string;
	tone: 'good' | 'bad' | 'info';
	/** Une quête annoncée en grand sous le titre (« Voir le journal » l'ouvre sur elle). */
	quest?: string;
}

type PendingRoll =
	| { kind: 'check'; ref: ChoiceRef; request: RollRequest }
	/** Un talent ou un objet qui se tente aux dés (Act.roll). */
	| { kind: 'act'; src: ActSource; request: RollRequest }
	| { kind: 'talk'; request: RollRequest }
	| { kind: 'flee'; request: RollRequest };

/** Le volet ouvert : journal, sac, réglages, ou la fiche d'un héros. */
/** « sac » / « talents » : pour agir dans la scène (sous les choix) ; « -voir » : juste regarder (en haut à gauche). */
type Panel = null | 'journal' | 'sac' | 'sac-voir' | 'talents' | 'talents-voir' | 'reglages' | { sheet: string };


let toastSeq = 0;
type StoryLine = { who: string; text: string };
/** Respiration entre l'arrivée dans une scène et la première réplique. */
const SETTLE_MS = 1200;
/** Une réplique sans voix reste à l'écran le temps de la lire (vite) avant la suivante. */
const READ_MIN_MS = 500;
/** La carte plein écran : son fondu de sortie. */
/** Le temps que le récit et les héros mettent à quitter l'écran quand la carte s'ouvre. */
const MAP_AWAY_MS = 550;
const MAP_FADE_MS = 450;
const READ_CHAR_MS = 25;
const READ_MAX_MS = 3000;
/** Temps de lecture d'une réplique sans enregistrement (pour la dévoiler à son tour). */
/** Ce qu'un choix déjà ouvert donnera encore (un choix jamais pris n'a pas d'étiquette : c'est le cas normal). */
const HINT_LABEL = { news: '💬 Du neuf', seen: '✓ Déjà vu' } as const;
const readMs = (text: string) => Math.max(2200, text.length * 55);
const NO_LIGHTS: never[] = [];

export function GameScreen({ adventureId, adventureName, campaign, initial, media, voices, sandbox = false, tutorial: tutorialTodo = false }: Props) {
	const [game, setGame] = useState<Game>(initial);
	/**
	 * Phrases de résultat. `before` : le trajet, avant la scène où l'on arrive. `after` : ce qu'on fait sur place
	 * (un talent, un objet, un jet de dé), ajouté à la suite à chaque geste, comme un fil qu'on continue.
	 */
	/** `bare` : on n'affiche que ces répliques-là, sans redire celles de la scène (l'intrigue du « ? »). */
	const [narration, setNarration] = useState<{ before: StoryLine[]; after: StoryLine[]; bare?: boolean }>({ before: [], after: [] });
	const [toasts, setToasts] = useState<Toast[]>([]);
	// Les quêtes qui commencent ou finissent : annoncées une à une, sous le titre, puis elles s'effacent.
	const [questPops, setQuestPops] = useState<Toast[]>([]);
	/** Les objets-trophées gagnés, affichés en grand l'un après l'autre. */
	/** Les objets trouvés, un à la fois : ils surgissent puis filent en orbe jusqu'au sac. */
	const [trophies, setTrophies] = useState<{ id: string; qty: number; n: number }[]>([]);
	/** La rune que trace le mage (effet `rune`), bonne ou ratée. */
	/*
	 * La rune que trace le mage (effet `rune`), bonne ou ratée, sur le décor de la scène où il l'a tracée : elle y
	 * reste tant qu'on ne quitte pas la scène. `drawing` : pendant le tracé (la quête attend qu'il soit fini).
	 */
	const [runeCast, setRuneCast] = useState<{ rune: string; ok: boolean; sigil?: string; n: number; scene: string; drawing: boolean } | null>(null);
	const foundSeq = useRef(0);
	const bagBtn = useRef<HTMLButtonElement>(null);
	const [pending, setPending] = useState<PendingRoll | null>(null);
	const [panel, setPanel] = useState<Panel>(null);
	/** Le tutoriel du combat est encore à faire : il se lance au prochain combat. */
	const [tutorial, setTutorial] = useState(tutorialTodo);
	const [started, setStarted] = useState(false);
	/** « Commencer l'aventure » : on plonge dans l'image de la scène (shader), puis l'histoire démarre. */
	const [diving, setDiving] = useState(false);
	const [speaking, setSpeaking] = useState<number | null>(null);
	/**
	 * Jonctions entre scènes : les répliques nouvelles apparaissent une à une, au rythme du conteur ; ce qu'on a déjà lu s'affiche tout de suite.
	 * `revealed` = nombre de répliques lues par le conteur. Les choix apparaissent quand il a fini (ou qu'on passe),
	 * tout de suite s'il n'y a rien de nouveau à dire : on ne fait jamais attendre pour ce qu'on a déjà lu.
	 */
	const [revealed, setRevealed] = useState(Number.MAX_SAFE_INTEGER);
	/** Temps de respiration après l'arrivée dans une scène, avant que le conteur ne commence. */
	const [settling, setSettling] = useState(false);
	/** « Que faites-vous ? » replié (pour profiter de l'image et du récit) ; rouvert à chaque nouvelle étape. */
	const [folded, setFolded] = useState(false);
	useEffect(() => setFolded(false), [game.state.turn]);
	/** La carte de la zone a pris la place du récit (on y choisit où aller et à qui parler). */
	const [mapOpen, setMapOpen] = useState(false);
	/*
	 * La carte en plein écran : elle arrive en fondu, comme une nouvelle scène, et repart en fondu (on la ferme, ou
	 * l'on choisit un lieu : la scène suivante apparaît ensuite).
	 */
	const [mapLeaving, setMapLeaving] = useState(false);
	// La petite carte (mesurée à l'ouverture) : la grande en part en grandissant, et s'y réduit quand on la ferme.
	const miniRef = useRef<HTMLSpanElement>(null);
	const [mapFrom, setMapFrom] = useState<DOMRect>();
	const [mapShrink, setMapShrink] = useState<DOMRect>();
	/*
	 * Avant que la carte s'ouvre, l'interface s'en va : le récit, les choix et « Accueil » descendent hors de l'écran
	 * en s'effaçant, les héros sortent par la gauche (le journal reste). Puis la carte grandit, comme avant.
	 */
	const [uiAway, setUiAway] = useState(false);
	const miniRect = () => {
		const r = miniRef.current?.getBoundingClientRect();
		return r?.width ? r : undefined;
	};
	const showMap = () => {
		setMapFrom(miniRect());
		setMapShrink(undefined);
		setMapOpen(true);
	};
	const closeMap = () => {
		const to = miniRect();
		if (to) setMapShrink(to);
		else leaveMap();
	};
	const mapShrunk = () => {
		setMapShrink(undefined);
		setMapOpen(false);
	};
	const leaveMap = (then?: () => void) => {
		if (mapLeaving) return;
		setMapLeaving(true);
		window.setTimeout(() => {
			setMapLeaving(false);
			setMapOpen(false);
			then?.();
		}, MAP_FADE_MS);
	};
	const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
	/** Niveau d'effets de combat, calculé après le montage (il dépend de l'appareil). */
	const [fx, setFx] = useState<'full' | 'simple'>('full');
	// Les effets lumineux hors combat (l'orbe de fée), seulement en effets complets.
	const screenFx = useRef<ScreenFx | null>(null);
	useEffect(() => {
		if (fx !== 'full') return;
		const s = new ScreenFx();
		screenFx.current = s;
		return () => {
			s.destroy();
			screenFx.current = null;
		};
	}, [fx]);
	const journalBtn = useRef<HTMLButtonElement>(null);
	/** L'orbe d'une quête vole vers le journal : le bouton ne bat qu'une fois qu'elle s'y est posée. */
	const [fairyFlying, setFairyFlying] = useState(false);
	useEffect(() => setFx(fxLevel(prefs)), [prefs]);
	/** Événements de la dernière étape, pour mettre en scène le combat (coups, tour du monstre, tour suivant). */
	const [step, setStep] = useState<{ events: GameEvent[]; seq: number }>({ events: [], seq: 0 });
	const [save, setSave] = useState<'idle' | 'saving' | 'saved' | 'error' | 'stale'>('idle');
	/** Héros dont on regarde les compétences en combat (null : celui qui joue). On revient à lui à chaque étape. */
	const [viewId, setViewId] = useState<string | null>(null);
	/**
	 * Fin de combat : la partie est déjà sauvegardée, mais on garde le plateau à l'écran le temps de jouer
	 * le dernier coup et le bandeau « Victoire ! », puis on passe à la suite.
	 */
	const [finale, setFinale] = useState<{ result: StepResult; combat: CombatState; def: CombatDef; actor: Character } | null>(null);
	useEffect(() => setViewId(null), [step.seq]);
	const [playerState, setPlayerState] = useState<PlayerState>('idle');
	/** Répliques jamais entendues dans la scène actuelle ('all' : on vient d'ouvrir la partie, tout est lu). */
	const [fresh, setFresh] = useState<Set<string> | 'all'>('all');
	const audio = useRef<AudioDirector | null>(null);
	const player = useRef<VoicePlayer | null>(null);
	const voiceIds = useMemo(() => voiceIndex(campaign), [campaign]);
	const mainRef = useRef<HTMLElement>(null);

	const { state, party } = game;
	const scene = getScene(campaign, state.sceneId);
	const chapter = campaign.chapters.find((c) => c.n === scene.chapter);
	const combatDef = scene.combat;
	const combat = state.combat;
	const actor = combat ? party[combat.actor] : undefined;

	const lines = useMemo(() => {
		const result = (list: StoryLine[]) => list.map((n) => ({ ...n, result: true }));
		// Seules ces répliques, présentées comme celles de la scène (même boîte, même style).
		if (narration.bare) return [...narration.before, ...narration.after].map((l) => ({ ...l, result: false }));
		// Chaque étape est un écran neuf : les répliques de la scène déjà entendues ne reviennent pas (en revenant dans
		// un lieu, ou après une action sur place) ; seules restent les nouvelles, et ce que l'action vient de produire.
		const own = visibleLines(game, scene).filter((l) => fresh === 'all' || fresh.has(voiceHash(l.who, l.text)));
		return [...result(narration.before), ...own.map((l) => ({ ...l, result: false })), ...result(narration.after)];
	}, [narration, game, scene, fresh]);
	/**
	 * Un choix déjà ouvert annonce ce qu'il donnera encore (💬 du neuf, ✓ déjà vu) ; ceux qui ne mènent à rien de neuf
	 * passent en bas de leur groupe. La liste triée sert aussi aux touches 1, 2, 3…
	 */
	const hints = useMemo(
		() => new Map(visibleChoices(campaign, game, scene).map((c) => [c.index, choiceHint(campaign, game, c.index)])),
		[campaign, game, scene],
	);
	const seenLast = (list: ReturnType<typeof visibleChoices>) =>
		[...list].sort((a, b) => Number(hints.get(a.index) === 'seen') - Number(hints.get(b.index) === 'seen'));
	const visible = visibleChoices(campaign, game, scene);
	const ownChoices = seenLast(visible.filter((c) => !c.around));
	const aroundChoices = seenLast(visible.filter((c) => c.around));
	const choices = [...ownChoices, ...aroundChoices];

	/** Ce que le lecteur va dire : les lignes affichées, puis le texte de fin s'il y en a un. */
	const voiceItems = useMemo<VoiceItem[]>(() => {
		const item = (who: string, text: string): VoiceItem => {
			const id = voiceIds.get(voiceKey(who, text));
			return { text, npc: campaign.npcs[who] ?? campaign.npcs.narrateur, url: id ? voices[id] : undefined };
		};
		const list = lines.map((l) => item(l.who, l.text));
		if (scene.ending) list.push(item('narrateur', scene.ending.text));
		return list;
	}, [lines, scene.ending, voiceIds, voices, campaign.npcs]);
	const voiceHashes = useMemo(
		() => [...lines.map((l) => voiceHash(l.who, l.text)), ...(scene.ending ? [voiceHash('narrateur', scene.ending.text)] : [])],
		[lines, scene.ending],
	);
	const isFresh = (i: number) => fresh === 'all' || fresh.has(voiceHashes[i]);

	const renderLine = (l: (typeof lines)[number], i: number) => {
		const npc = campaign.npcs[l.who];
		const isNarr = l.who === 'narrateur';
		return (
			<div
				key={`${scene.id}-${i}`}
				className={['story__line', isNarr ? 'story__line--narr' : 'story__line--npc', l.result ? 'story__line--result' : '', speaking === i ? 'is-speaking' : '', isFresh(i) ? '' : 'is-heard']
					.filter(Boolean)
					.join(' ')}
				style={npc && !isNarr ? ({ '--npc': npc.color } as React.CSSProperties) : undefined}
			>
				{/* La place du visage est toujours réservée ; tant que le portrait n'est pas dessiné, son initiale. */}
				{!isNarr && npc ? (
					npc.portrait && media[npc.portrait] ? (
						<MediaView className="story__portrait" media={media} image={npc.portrait} alt="" />
					) : (
						<span className="story__portrait story__portrait--initial" aria-hidden="true">
							{npc.name.replace(/^(le |la |l’|l')/i, '').charAt(0).toUpperCase()}
						</span>
					)
				) : null}
				<div className="story__body">
					{!isNarr && npc ? <span className="story__who">{npc.name}</span> : null}
					<p className="story__text">{l.text}</p>
				</div>
				{voiceItems[i]?.url || (prefs.voice.browserFallback && speechSupported()) ? (
					<button
						type="button"
						className="story__replay"
						onClick={() => speakScene(i)}
						title="Relire à partir d’ici"
						aria-label={`Relire à partir de la réplique ${i + 1}`}
					>
						<GameIcon name="play" />
					</button>
				) : null}
			</div>
		);
	};

	/* ---------------- Préférences & audio ---------------- */
	useEffect(() => {
		setPrefs(loadPrefs());
		audio.current = new AudioDirector();
		player.current = new VoicePlayer({
			onLine: (i) => {
				setSpeaking(i);
				if (i !== null) setRevealed((r) => Math.max(r, i + 1));
			},
			onState: (s) => {
				setPlayerState(s);
			},
		});
		return () => {
			audio.current?.stop();
			player.current?.stop();
		};
	}, []);

	useEffect(() => {
		audio.current?.configure(prefs.audio);
	}, [prefs.audio]);

	useEffect(() => {
		player.current?.configure(prefs.voice);
	}, [prefs.voice]);

	const updatePrefs = (p: Prefs) => {
		setPrefs(p);
		savePrefs(p);
	};

	const playSfx = useCallback((id: string) => audio.current?.sfx(media[id] ?? null), [media]);

	/* ---------------- Lecture de la scène ---------------- */
	const speakScene = useCallback(
		(from = 0, only?: Set<number>) => {
			player.current?.configure(prefs.voice);
			player.current?.play(voiceItems, from, only);
		},
		[voiceItems, prefs.voice],
	);
	/** Relire : le récit repart de zéro, les répliques reviennent une à une avec la voix. */
	const replayScene = () => {
		player.current?.stop();
		setRevealed(0);
		// Le temps que l'écran se vide : sans ça, le conteur « au repos » dévoilerait tout d'un coup.
		setSettling(true);
		window.setTimeout(() => {
			setSettling(false);
			speakScene();
		}, 400);
	};
	const canSpeak = voiceItems.some(
		(v) => (v.npc.id === 'narrateur' ? prefs.voice.narrator : prefs.voice.npc) && (v.url || (prefs.voice.browserFallback && speechSupported())),
	);

	useEffect(() => {
		if (!started) return;
		// Musique : un épisode sans musique (ou dont le morceau n'existe pas encore) la fait s'éteindre en fondu.
		// Ambiance : toujours présente ; si le fichier manque, on garde celle qui tourne.
		const ambience = mediaVariants(media, scene.media?.ambience);
		audio.current?.scene(
			mediaVariants(media, scene.media?.music),
			ambience.length || !scene.media?.ambience ? ambience : null,
			// Moments forts : la musique démarre tout de suite.
			Boolean(scene.combat || scene.ending || scene.media?.musicNow),
		);
		// Lecture automatique des seules répliques nouvelles : ce qui a déjà été entendu reste affiché,
		// et le bouton « Relire » permet de le réécouter.
		const news = new Set(voiceItems.map((_, i) => i).filter(isFresh));
		// Ce qui a déjà été entendu en tête de scène s'affiche tout de suite ; le reste se dévoilera.
		let firstNew = 0;
		while (firstNew < lines.length && !isFresh(firstNew)) firstNew += 1;
		setRevealed(firstNew);
		mainRef.current?.focus();
		if (!news.size) {
			// Rien de neuf à lire : tout s'affiche, les choix arrivent.
			setSettling(false);
			return;
		}
		// Un temps de respiration : l'image et l'ambiance s'installent avant la première phrase.
		setSettling(true);
		const t = window.setTimeout(() => {
			setSettling(false);
			speakScene(0, fresh === 'all' ? undefined : news);
		}, SETTLE_MS);
		return () => {
			window.clearTimeout(t);
			setSettling(false);
		};
		// On relit uniquement quand on change de scène (ou qu'on y revient).
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [started, state.turn]);

	// Le conteur se tait (fini, ou pas de voix pour la suite) : les répliques restantes arrivent une à une,
	// au rythme d'une lecture rapide, puis les choix.
	useEffect(() => {
		if (!started || settling || playerState !== 'idle' || revealed >= lines.length) return;
		const before = revealed > 0 ? lines[revealed - 1].text.length : 0;
		const t = window.setTimeout(() => setRevealed((r) => r + 1), revealed > 0 ? Math.min(READ_MAX_MS, READ_MIN_MS + before * READ_CHAR_MS) : 0);
		return () => window.clearTimeout(t);
	}, [started, settling, playerState, revealed, lines]);
	// Tout est dit quand la dernière réplique est affichée ET que le conteur l'a finie (sinon les choix arriveraient
	// dès sa première syllabe) ; seul le texte de fin s'affiche pendant qu'on le lit.
	const allRevealed = revealed >= lines.length && (playerState === 'idle' || (speaking ?? -1) >= lines.length);
	/** Le mini-jeu de cette scène est ouvert : il ne se referme plus quand un objet ou un talent relance le récit. */
	const [puzzleUp, setPuzzleUp] = useState<string>();
	useEffect(() => {
		if (scene.puzzle && !scene.puzzle.secret && allRevealed) setPuzzleUp(scene.id);
	}, [scene.puzzle, scene.id, allRevealed]);

	// Le récit défile au-dessus des choix : on suit la réplique lue (ou la dernière arrivée) ; les anciennes remontent et s'effacent.
	const storyRef = useRef<HTMLElement>(null);
	const toolsRef = useRef<HTMLDivElement>(null);
	/*
	 * Quand « Que faites-vous ? » arrive, le récit quitte le milieu de l'écran pour lui faire place : il y glisse
	 * depuis sa place d'avant au lieu d'y sauter (on retient où il était pendant la conversation).
	 */
	const talkTops = useRef<number[]>();
	useLayoutEffect(() => {
		const els = [storyRef.current, toolsRef.current];
		const tops = els.map((el) => el?.getBoundingClientRect().top ?? NaN);
		if (!allRevealed) {
			talkTops.current = tops;
			return;
		}
		const before = talkTops.current;
		talkTops.current = undefined;
		if (!before || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		els.forEach((el, i) => {
			const dy = before[i] - tops[i];
			if (el && Math.abs(dy) > 2) el.animate([{ translate: `0 ${dy}px` }, { translate: '0 0' }], { duration: 550, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' });
		});
	}, [allRevealed, mapOpen, scene.id]);
	/** Le haut du récit ne s'efface que quand des répliques sont passées au-dessus (sinon la première arriverait déjà pâle). */
	const [storyFade, setStoryFade] = useState(false);
	const barRef = useRef<HTMLElement>(null);
	useEffect(() => {
		const box = storyRef.current;
		if (!box) return;
		const items = box.querySelectorAll<HTMLElement>('.story__line');
		const target = speaking !== null ? items[speaking] : undefined;
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (target) target.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
		else box.scrollTo({ top: box.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
	}, [speaking, revealed, lines.length]);
	// La hauteur de la barre du haut (elle passe sur deux lignes sur un écran étroit) : les colonnes prennent le reste.
	useEffect(() => {
		const bar = barRef.current;
		if (!bar) return;
		const ro = new ResizeObserver(() => document.documentElement.style.setProperty('--game-bar', `${bar.offsetHeight}px`));
		ro.observe(bar);
		return () => ro.disconnect();
	}, []);
	const fighting = Boolean(allRevealed && !scene.ending && combat && combatDef && actor);

	/* ---------------- La carte de la zone ---------------- */
	const zmap = zoneMapOf(campaign, scene)?.map;
	const canMap = Boolean(zmap) && !combat && mapAvailable(campaign, scene);
	const pins = useMemo(() => (canMap ? visiblePins(campaign, game, scene) : []), [canMap, campaign, game, scene]);
	const pinHints = useMemo(() => new Map(pins.map((p) => [p.id, choiceHint(campaign, game, p.id)])), [pins, campaign, game]);
	/** Le lieu où se trouve le groupe, sur la carte. */
	const here = useMemo(() => {
		const at = (p: MapPin) => Boolean(p.to && campaign.scenes[p.to] && placeOf(campaign.scenes[p.to]) === placeOf(scene));
		// Un lieu d'abord (la grande salle) ; sinon le personnage qui l'incarne (Tilo, à l'écurie).
		return zmap?.pins.find((p) => p.kind === 'lieu' && at(p)) ?? zmap?.pins.find(at);
	}, [zmap, campaign, scene]);
	// La carte ne s'ouvre jamais d'elle-même : à chaque nouvelle étape, elle est fermée (on l'ouvre par la petite carte).
	const awayTimer = useRef(0);
	useEffect(() => {
		window.clearTimeout(awayTimer.current);
		setUiAway(false);
		setMapLeaving(false);
		setMapShrink(undefined);
		setMapOpen(false);
	}, [state.turn]);
	useEffect(() => () => window.clearTimeout(awayTimer.current), []);
	/** Ouvrir la carte : le récit s'arrête, l'interface quitte l'écran, puis la carte grandit à sa place. */
	const openMap = () => {
		if (uiAway || mapOpen) return;
		showAll();
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return showMap();
		setUiAway(true);
		awayTimer.current = window.setTimeout(() => {
			setUiAway(false);
			showMap();
		}, MAP_AWAY_MS);
	};
	const showAll = () => {
		player.current?.stop();
		setSettling(false);
		setRevealed(Number.MAX_SAFE_INTEGER);
	};

	/* ---------------- Application d'une étape ---------------- */
	const pushToasts = (events: GameEvent[], sceneId: string) => {
		const fresh: Toast[] = [];
		const quests: Toast[] = [];
		for (const e of events)
			if (e.kind === 'toast') (e.quest ? quests : fresh).push({ id: ++toastSeq, text: e.text, tone: e.tone, quest: e.quest });
		if (quests.length) setQuestPops((q) => [...q, ...quests]);
		const won = events.flatMap((e) => (e.kind === 'item-found' ? [{ id: e.itemId, qty: e.qty, n: ++foundSeq.current }] : []));
		if (won.length) setTrophies((t) => [...t, ...won]);
		const rune = events.find((e): e is Extract<GameEvent, { kind: 'rune' }> => e.kind === 'rune');
		if (rune) setRuneCast({ rune: rune.rune, ok: rune.ok, sigil: rune.sigil, n: ++foundSeq.current, scene: sceneId, drawing: true });
		if (!fresh.length) return;
		setToasts((t) => [...t, ...fresh].slice(-5));
		for (const t of fresh) window.setTimeout(() => setToasts((all) => all.filter((x) => x.id !== t.id)), Math.max(6000, readMs(t.text) + 2000));
	};

	const apply = (result: StepResult, opts: { bare?: boolean } = {}) => {
		const end = result.events.find((e): e is Extract<GameEvent, { kind: 'combat-end' }> => e.kind === 'combat-end');
		if (end && combatDef && actor) {
			player.current?.stop();
			setFinale({ result, combat: end.combat, def: combatDef, actor });
			setStep((st) => ({ events: result.events, seq: st.seq + 1 }));
			for (const e of result.events) if (e.kind === 'sfx') playSfx(e.id);
			persist(result);
			return;
		}
		show(result, opts);
		for (const e of result.events) if (e.kind === 'sfx') playSfx(e.id);
		persist(result);
	};

	/** La fin du combat est jouée : on affiche la suite (nouvelle scène, récit, messages). */
	const endFinale = () => {
		if (!finale) return;
		setFinale(null);
		show(finale.result);
	};

	const show = (result: StepResult, opts: { bare?: boolean } = {}) => {
		player.current?.stop();
		const changedScene = result.state.turn !== game.state.turn;
		setGame({ state: result.state, party: result.party });
		if (changedScene) {
			// Les répliques de la nouvelle scène arrivent une à une (avec la voix) : rien ne s'affiche avant.
			setRevealed(0);
			// Dès maintenant (pas à l'effet suivant) : sinon, le conteur encore « au repos » ferait tout dévoiler d'un coup.
			setSettling(true);
			const said = result.events.flatMap((e) => (e.kind === 'narration' ? [{ who: e.who ?? 'narrateur', text: e.text }] : []));
			// Seul ce que l'étape vient de dire : l'échange précédent ne s'accumule pas sous le nouveau.
			setNarration(opts.bare ? { before: said, after: [], bare: true } : result.state.sceneId === game.state.sceneId ? { before: [], after: said } : { before: said, after: [] });
			setFresh(new Set(result.fresh ?? []));
		}
		pushToasts(result.events, result.state.sceneId);
		setStep((st) => ({ events: result.events, seq: st.seq + 1 }));
	};

	const persist = (result: StepResult) => {
		if (sandbox) return;
		setSave('saving');
		saveGameAction(adventureId, result.state, result.party)
			.then((r) => setSave(r.ok ? 'saved' : 'stale' in r && r.stale ? 'stale' : 'error'))
			.catch(() => setSave('error'));
	};

	/* ---------------- Choix ---------------- */
	/** Un choix de la scène (son index) ou une pastille de la carte (son identifiant). */
	const choose = (ref: ChoiceRef) => {
		const choice = typeof ref === 'number' ? sceneChoices(campaign, scene)[ref]?.choice : pins.find((p) => p.id === ref);
		if (!choice) return;
		if (choice.check) {
			setPending({
				kind: 'check',
				ref,
				request: { title: choice.label, stat: choice.check.stat, difficulty: choice.check.difficulty, cancellable: true },
			});
			return;
		}
		apply(takeChoice(campaign, game, ref));
	};

	const onResolve = (heroId: string, roll: RollResult, rerollBy?: string) => {
		const p = pending;
		setPending(null);
		if (p) resolveWith(p, heroId, roll, rerollBy);
	};

	/**
	 * Un jet de combat : il se lance tout seul (le résultat s'affiche sur le plateau). La fenêtre du dé ne sert
	 * qu'avec de vrais dés (on saisit le résultat). Hors combat, on garde toujours le dé à l'écran.
	 */
	const askRoll = (p: PendingRoll) => {
		const hero = party.find((c) => c.id === p.request.heroId);
		if (p.kind === 'check' || prefs.realDice || !hero) {
			setPending(p);
			return;
		}
		resolveWith(p, hero.id, evaluateRoll(rollD6(), hero.stats[p.request.stat], p.request.difficulty, p.request.harder ?? 0));
	};

	/** Un geste qui se tente aux dés : le volet se ferme et le dé s'affiche (un talent : c'est son héros qui lance). */
	const tryRolled = (src: ActSource) => {
		const r = actRoll(campaign, game, src);
		if (!r) return false;
		const hero = r.heroId ? party.find((c) => c.id === r.heroId) : undefined;
		const title = 'item' in src ? (campaign.items[src.item]?.name ?? src.item) : `${hero?.name ?? ''} : ${hero ? TALENTS[hero.classId].name : ''}`;
		closePanel();
		setPending({ kind: 'act', src, request: { title, stat: r.stat, difficulty: r.difficulty, heroId: r.heroId, cancellable: true } });
		return true;
	};

	const resolveWith = (p: PendingRoll, heroId: string, roll: RollResult, rerollBy?: string) => {
		if (p.kind === 'check') apply(resolveCheck(campaign, game, p.ref, heroId, roll, rerollBy));
		else if (p.kind === 'act') apply(resolveActRoll(campaign, game, p.src, heroId, roll, rerollBy));
		else if (p.kind === 'talk') apply(combatTurn(campaign, game, { kind: 'talk', roll, rerollBy }));
		else if (p.kind === 'flee') apply(combatTurn(campaign, game, { kind: 'flee', roll, rerollBy }));
	};

	/* ---------------- Combat ---------------- */
	/** Une action de combat, sa cible déjà choisie sur le plateau : les dés roulent dans le moteur, l'écran les montre. */
	const useAbility = (id: AbilityId, targets?: string[], at?: Hex) => {
		if (!actor || !combatDef) return;
		apply(combatTurn(campaign, game, { kind: 'ability', ability: id, targets, at }));
	};



	/* ---------------- Raccourcis clavier (1 à 9) ---------------- */
	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if (!started || pending || panel) return;
			const t = e.target;
			if (t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement) return;
			// Espace : pause / reprise de la lecture (sauf sur un bouton, où Espace sert à cliquer).
			if (e.key === ' ' && !(t instanceof HTMLButtonElement || t instanceof HTMLAnchorElement)) {
				if (playerState === 'idle') return;
				e.preventDefault();
				player.current?.toggle();
				return;
			}
			// Carte ouverte : les choix de la scène sont cachés derrière, les touches ne les déclenchent pas.
			if (combat || !allRevealed || mapOpen) return;
			const n = Number(e.key);
			if (n >= 1 && n <= choices.length) choose(choices[n - 1].index);
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});

	const sheetHero = panel && typeof panel === 'object' ? party.find((c) => c.id === panel.sheet) : undefined;
	// À qui l'on parle : son gros plan, s'il est déjà généré (sinon l'image large de la scène).
	const closeup = scene.media?.closeup && media[scene.media.closeup] ? scene.media.closeup : undefined;
	const stageImage = combat && combatDef?.enemy.image ? combatDef.enemy.image : (closeup ?? scene.media?.image);
	// L'écran de chargement : la carte du monde, et la position du groupe dessus (sa zone).
	const mapUrl = campaign.map ? media[campaign.map.image] : undefined;
	const mapAt = campaign.map?.zones[scene.zone ?? ''];
	const mapFocus: [number, number] = mapAt ? [mapAt[0] / 100, mapAt[1] / 100] : [0.5, 0.5];

	/** Du nouveau dans le journal (quête, étape, indice) depuis la dernière fois qu'on l'a ouvert : un point doré sur le bouton. */
	const journalNews = JSON.stringify([state.quests, state.clues, currentGoal(campaign, game)?.step?.step.text]);
	const [journalSeen, setJournalSeen] = useState(journalNews);
	const journalFresh = journalNews !== journalSeen;
	// Une quête pas encore lue : le bouton Journal l'appelle (il bat et luit) tant qu'on ne l'a pas ouvert dessus.
	const [questsRead, setQuestsRead] = useState(() => Object.keys(state.quests));
	const unreadQuests = Object.keys(state.quests).filter((id) => !questsRead.includes(id));
	const closePanel = useCallback(() => setPanel(null), []);
	/** La quête sur laquelle ouvrir le journal (depuis son annonce) ; sinon, celle de l'objectif du moment. */
	const [journalFocus, setJournalFocus] = useState<string>();
	const openJournal = (quest = unreadQuests.at(-1)) => {
		playSfx('sfx-page');
		setJournalSeen(journalNews);
		setQuestsRead(Object.keys(state.quests));
		setJournalFocus(quest);
		setPanel('journal');
	};
	// Une quête s'annonce une fois le récit fini (la quête de Lisette, après « Pour retrouver Lisette, il faudrait des indices… »).
	const questPop = (allRevealed || scene.puzzle) && !runeCast?.drawing ? questPops[0] : undefined;
	const dock = (
		<ActionDock
			fight={fighting}
			journalFresh={journalFresh}
			questUnread={unreadQuests.length > 0 && !questPop && !fairyFlying}
			journalRef={journalBtn}
			onBag={() => setPanel('sac')}
			onJournal={() => openJournal()}
		/>
	);

	/** Les objets du sac, posés sous un mini-jeu. */
	/*
	 * Un jeu caché (`puzzle.secret`) apparaît quand son aide arrive (l'objet ou le talent utilisé dans la scène),
	 * pendant que le récit continue.
	 */
	const [secretUp, setSecretUp] = useState<string>();
	/** Un objet utile, utilisé pendant le jeu : son aide se rejoue. */
	const [pzReplay, setPzReplay] = useState(0);
	/*
	 * Le sac (le même volet partout) : l'objet touché (« Utiliser ici ») ou lâché sur le jeu. S'il sert, une petite
	 * victoire là où il est tombé (ou au centre du jeu, ou de l'écran) et, dans un jeu, son aide se rejoue ; sinon sa
	 * phrase reste sous l'objet.
	 */
	const tryHere = (itemId: string, at?: { x: number; y: number }): TryResult => {
		if (tryRolled({ item: itemId })) return { ok: true };
		const r = tryItem(campaign, game, itemId);
		const ok = !r.events.some((e) => e.kind === 'sfx' && e.id === 'sfx-echec');
		if (!ok) {
			const toast = r.events.find((e): e is Extract<GameEvent, { kind: 'toast' }> => e.kind === 'toast');
			// L'essai raté compte quand même (pour l'indice de secours), sans la bulle : la phrase est sous l'objet.
			apply({ ...r, events: r.events.filter((e) => e.kind !== 'toast') });
			return { ok, text: toast?.text.replace(/^🎒\s*/, '') };
		}
		const board = document.querySelector('[data-drop="puzzle"]')?.getBoundingClientRect();
		const where = at ?? (board ? { x: board.left + board.width / 2, y: board.top + board.height / 2 } : { x: window.innerWidth / 2, y: window.innerHeight / 2 });
		if (fx === 'full') {
			lightBurst(where);
			screenFx.current?.celebrate(where);
		}
		if (puzzleOpen) setPzReplay((n) => n + 1);
		apply(r);
		return { ok };
	};
	const secretReady = Boolean(started && scene.puzzle?.secret && puzzleHelped(game, scene.puzzle));
	useEffect(() => {
		if (secretReady) setSecretUp(scene.id);
	}, [secretReady, scene.id]);

	/*
	 * Le jeu gagné : le plateau a un instant pour briller, puis tout l'écran se désagrège en braises et en cendres
	 * (shader, effets complets) et la suite apparaît dessous. Sinon, la suite arrive tout de suite.
	 */
	const solving = useRef(false);
	const submitPuzzle = (answer: PuzzleAnswer) => {
		if (solving.current) return;
		const result = solvePuzzle(campaign, game, answer);
		const won = result.events.some((e) => e.kind === 'sfx' && e.id === 'sfx-succes');
		const image = stageImage ? media[stageImage] : undefined;
		if (!won || !screenFx.current || !image) return apply(result);
		solving.current = true;
		const [w, h] = [window.innerWidth, window.innerHeight];
		window.setTimeout(() => {
			castSpell({ x: w / 2, y: h / 2 }, { x: -60, y: -60, w: w + 120, h: h + 120 }, () => {
				solving.current = false;
				apply(result);
			}, { image, dim: true });
		}, 500);
	};

	/*
	 * Le « ? » d'un jeu sans son aide : l'intrigue s'affiche et sa quête s'ouvre, puis le jeu se referme et l'on
	 * revient à la scène (on n'y arrivera pas sans l'objet). Il se rouvre quand on revient, ou quand l'aide arrive.
	 */
	const [shut, setShut] = useState<string>();
	const [leavingPz, setLeavingPz] = useState(false);
	const helpedNow = Boolean(scene.puzzle && puzzleHelped(game, scene.puzzle));
	useEffect(() => {
		if (shut && (shut !== scene.id || helpedNow)) setShut(undefined);
	}, [shut, scene.id, helpedNow]);
	/*
	 * 1. Le « ? » touché : le jeu s'efface et le conteur dit l'intrigue tout de suite, sur le gros plan (le temps de
	 *    la lire, ou de l'entendre).
	 * 2. Une fois dite, la vue se dé-zoome doucement jusqu'à la scène ; puis vient « Que faites-vous ? ».
	 */
	const [telling, setTelling] = useState<string>();
	const toldAt = useRef(0);
	const mystery = () => {
		toldAt.current = Date.now();
		setTelling(scene.id);
		apply(askMystery(campaign, game), { bare: true });
	};
	useEffect(() => {
		if (!telling || telling !== scene.id || !allRevealed) return;
		const id = telling;
		// Le temps de lire, même si la réplique était déjà connue (dévoilée d'un coup) : 4 s au moins en tout.
		const wait = Math.max(900, 4000 - (Date.now() - toldAt.current));
		const t1 = window.setTimeout(() => setLeavingPz(true), wait);
		const t2 = window.setTimeout(() => {
			setLeavingPz(false);
			setShut(id);
			setTelling(undefined);
		}, wait + 1500);
		return () => {
			window.clearTimeout(t1);
			window.clearTimeout(t2);
		};
	}, [telling, scene.id, allRevealed]);
	const puzzleOpen = Boolean(
		scene.puzzle && started && shut !== scene.id && (scene.puzzle.secret ? secretUp === scene.id : allRevealed || puzzleUp === scene.id),
	);

	// La plongée dans le décor (puzzle.focus), calculée à l'ouverture du jeu sur la taille de l'écran.
	const dive = useMemo(
		() => (puzzleOpen && scene.puzzle?.focus && stageImage && media[stageImage] && typeof window !== 'undefined' ? zoomGeometry(scene.puzzle.focus, window.innerWidth, window.innerHeight) : null),
		[puzzleOpen, scene.puzzle, stageImage, media],
	);

	/* ---------------- Rendu ---------------- */
	return (
		<div className={`game${fighting ? ' game--fight' : ' game--cinema'}${puzzleOpen ? ' is-puzzle' : ''}${puzzleOpen && questPop ? ' is-announcing' : ''}${telling === scene.id ? ' is-telling' : ''}${runeCast?.drawing && runeCast.scene === scene.id ? ' is-casting' : ''}${uiAway || (mapOpen && canMap && !mapShrink) ? ' is-mapping' : ''}`}>
			{/* En haut, au centre : où l'on est, et ce qu'on cherche (🎯). Dans le coin : le son et les réglages. */}
			<header className="game__bar" ref={barRef}>
				<div className="game__home">
					<Link href={sandbox ? '/atelier/test' : '/portail'} className="game__home-link">
						<GameIcon name="back" />
						{sandbox ? 'Tests' : 'Accueil'}
					</Link>
					{sandbox ? <span className="game__sandbox">🧪 Mode test : rien n’est sauvegardé</span> : null}
				</div>
				{fighting ? null : (
					// En haut à gauche, toujours là : regarder le sac et les talents. Pour s'en servir, c'est sous les choix.
					<div className="game__quick">
						<button ref={bagBtn} type="button" className="game__icon-btn" onClick={() => setPanel('sac-voir')} aria-label="Voir le sac" title="Voir le sac">
							<GameIcon name="bag" />
						</button>
						<button type="button" className="game__icon-btn" onClick={() => setPanel('talents-voir')} aria-label="Voir les talents" title="Voir les talents">
							<GameIcon name="talent" />
						</button>
					</div>
				)}
				<div className="game__titles">
					<h1 id="scene-title" className="game__scene-title">
						{scene.title}
					</h1>
					<p className="game__chapter">{chapter ? `Chapitre ${chapter.n} · ${chapter.title}` : adventureName}</p>
					{questPop && !fighting ? (
						// Elle s'efface d'elle-même (la fin de son animation) ; survolée, elle attend.
						<div
							key={questPop.id}
							className={`questpop questpop--${questPop.tone}`}
							role="status"
							onAnimationEnd={(e) => {
								// Seulement la fin de la bulle elle-même (pas celle de son texte ni de sa lumière, qui finissent en même temps).
								if (e.target !== e.currentTarget || !['questpop-life', 'questpop-still'].includes(e.animationName)) return;
								// La bulle s'est refermée sur le rond de sa droite (48 px) : de son centre part l'orbe, qui volette jusqu'au journal.
								const from = e.currentTarget.getBoundingClientRect();
								const to = journalBtn.current?.getBoundingClientRect();
								if (screenFx.current && to?.width) {
									setFairyFlying(true);
									screenFx.current.fairy({ x: from.right - 24, y: from.top + from.height / 2 }, { x: to.left + to.width / 2, y: to.top + to.height / 2 }, () => {
										// Le petit son du soin : l'orbe s'est posée sur le journal.
										playSfx('sfx-soin');
										setFairyFlying(false);
									});
								}
								setQuestPops((q) => q.slice(1));
							}}
						>
							<GameIcon name="target" className="questpop__icon" />
							<span className="questpop__text">{questPop.text}</span>
							<button
								type="button"
								className="questpop__btn"
								onClick={() => {
									setQuestPops((q) => q.slice(1));
									openJournal(questPop.quest);
								}}
							>
								<GameIcon name="journal" />
								Voir le journal
							</button>
						</div>
					) : null}
				</div>
				<div className="game__corner">
					{/* En combat, le sac et le journal restent à portée, dans le coin. */}
					{fighting ? dock : null}
					<p className={`game__save is-${save}`} role="status">
						{save === 'saving' ? 'Sauvegarde…' : save === 'saved' ? '✓ Sauvegardé' : save === 'error' ? '⚠ Sauvegarde impossible' : save === 'stale' ? '⚠ Aventure recommencée : rechargez la page.' : ''}
					</p>
					{sandbox ? null : (
						<Link className="game__icon-btn" href={`/aventure/${adventureId}/fiches`} target="_blank" aria-label="Imprimer les fiches" title="Imprimer les fiches">
							<GameIcon name="print" />
						</Link>
					)}
					<SoundMenu prefs={prefs} onChange={updatePrefs} />
					<button type="button" className="game__icon-btn" onClick={() => setPanel('reglages')} aria-label="Réglages" title="Réglages">
						<GameIcon name="settings" />
					</button>
				</div>
			</header>

			<div className={`game__layout${fighting ? ' game__layout--fight' : ''}`}>
				{/* Derrière tout : l'image de la scène en plein écran, ou le plateau en combat. */}
				<div className="game__visual">
					{fighting && combat && combatDef && actor ? (
						<CombatPanel
							def={finale?.def ?? combatDef}
							combat={finale?.combat ?? combat}
							party={finale?.result.party ?? party}
							actor={finale?.actor ?? actor}
							onSequenceEnd={finale ? endFinale : undefined}
							media={media}
							events={step.events}
							seq={step.seq}
							onSfx={playSfx}
							voiceFor={(text) => {
								const id = voiceIds.get(voiceKey('narrateur', text));
								return id ? voices[id] : undefined;
							}}
							voiceVolume={prefs.voice.npc || prefs.voice.narrator ? prefs.voice.volume : 0}
							log={state.log.filter((l) => l.kind === 'combat' && l.turn === state.turn).slice(-3).map((l) => l.text)}
							onAbility={useAbility}
							onMove={(to) => apply(combatTurn(campaign, game, { kind: 'move', to }))}
							onWait={() => apply(combatTurn(campaign, game, { kind: 'wait' }))}
							// Pas par-dessus l'écran de départ ni pendant la plongée dans la carte : le tutoriel attend qu'on y soit.
							tutorial={tutorial && started && !diving}
							onTutorialDone={() => {
								setTutorial(false);
								// En test (atelier), rien n'est retenu sur le compte.
								if (!sandbox) void setTutorialDoneAction(true);
							}}
							onResolve={() => apply(combatTurn(campaign, game, { kind: 'resolve' }))}
							onTalk={() =>
								askRoll({
									kind: 'talk',
									request: { title: combatDef.talk!.label, stat: combatDef.talk!.stat, difficulty: combatDef.talk!.difficulty, heroId: actor.id, cancellable: true },
								})
							}
							onFlee={() =>
								askRoll({
									kind: 'flee',
									request: { title: combatDef.flee!.label, stat: combatDef.flee!.stat, difficulty: combatDef.flee!.difficulty, heroId: actor.id, cancellable: true },
								})
							}
							viewId={viewId}
							onView={setViewId}
							onSheet={(id) => setPanel({ sheet: id })}
							fx={fx}
							introFrom={scene.media?.image ? media[scene.media.image] : undefined}
							introTo={combatDef.enemy.image ? media[combatDef.enemy.image] : undefined}
						/>
					) : (
						<div className="game__stage">
							{/* L'image remplit l'écran (recadrée comme une couverture) : le cadre 16:9 garde les lumières calées. */}
							<div className="game__frame">
								<MediaView
									className="game__media"
									media={media}
									image={stageImage}
									video={combat ? undefined : scene.media?.video}
									alt=""
									placeholder={scene.title}
								/>
								<LightLayer key={stageImage} lights={(stageImage && campaign.lights?.[stageImage]) || NO_LIGHTS} />
								<AuraLayer key={`aura-${stageImage}`} lights={(stageImage && campaign.lights?.[stageImage]) || NO_LIGHTS} image={stageImage ? media[stageImage] : undefined} />
								{runeCast && runeCast.scene === scene.id ? (
									<RuneCast
										key={runeCast.n}
										rune={runeCast.rune}
										ok={runeCast.ok}
										sigil={runeCast.sigil}
										onPeak={(ok) => {
											setRuneCast((r) => (r ? { ...r, drawing: false } : r));
											if (!ok || fx !== 'full') return;
											const mid = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
											lightBurst(mid);
											screenFx.current?.celebrate(mid);
										}}
									/>
								) : null}
							</div>
						</div>
					)}
				</div>

				{fighting ? null : (
					<div className={`game__party${uiAway ? ' is-exiting' : mapOpen && canMap && !mapShrink ? ' is-away' : ''}`}>
						<PartyPanel party={party} media={media} onOpenSheet={(id) => setPanel({ sheet: id })} />
					</div>
				)}

				{/* Au centre : le récit qui remonte en s'effaçant, puis « Que faites-vous ? » et les choix. */}
				<main className={`game__dialog${allRevealed ? '' : ' game__dialog--talk'}`} ref={mainRef} tabIndex={-1} aria-labelledby="scene-title">
					{fighting || (mapOpen && canMap) ? null : (
						<>
							<section className={`story${storyFade ? ' story--fade' : ''}`} onScroll={(e) => setStoryFade(e.currentTarget.scrollTop > 4)} aria-live="polite" aria-label="Le récit (faire défiler pour relire)" tabIndex={0} ref={storyRef}>
								{lines.map((l, i) => (i < revealed ? renderLine(l, i) : null))}
							</section>
							{/* Les commandes de lecture, sous le récit. */}
							<div className="story__tools" ref={toolsRef} role="group" aria-label="Lecture à voix haute">
								{playerState === 'idle' && !allRevealed ? (
									// Pas de voix : on peut quand même tout afficher d'un coup.
									<button type="button" className="story__tool" onClick={showAll} aria-label="Tout afficher" title="Tout afficher">
										<GameIcon name="showAll" />
									</button>
								) : playerState === 'idle' ? (
									canSpeak ? (
										<button type="button" className="story__tool" onClick={replayScene} aria-label="Relire depuis le début" title="Relire depuis le début">
											<GameIcon name="replay" />
										</button>
									) : null
								) : (
									<>
										<button
											type="button"
											className="story__tool"
											onClick={() => player.current?.toggle()}
											aria-keyshortcuts="Space"
											aria-label={playerState === 'paused' ? 'Reprendre' : 'Pause'}
											title={playerState === 'paused' ? 'Reprendre (espace)' : 'Pause (espace)'}
										>
											<GameIcon name={playerState === 'paused' ? 'play' : 'pause'} />
										</button>
										<button type="button" className="story__tool" onClick={() => player.current?.next()} aria-label="Réplique suivante" title="Réplique suivante">
											<GameIcon name="next" />
										</button>
										<button type="button" className="story__tool" onClick={showAll} aria-label="Tout afficher" title="Tout afficher">
											<GameIcon name="showAll" />
										</button>
									</>
								)}
							</div>
						</>
					)}
					{/* Les choix (ou le combat, ou la fin) n'arrivent qu'une fois le récit dévoilé. */}
					{!allRevealed ? null : scene.ending ? (
						<section className="ending card">
							<h2>{scene.ending.title}</h2>
							<p>{scene.ending.text}</p>
							<Link className="btn" href="/portail">
								Retour au portail
							</Link>
						</section>
					) : fighting || (mapOpen && canMap && zmap) ? null : (
						<section className={`decide${scene.board ? ' decide--board' : ''}${folded ? ' is-folded' : ''}`} aria-labelledby="decide-title">
							<div className="decide__head">
								<h2 id="decide-title" className="decide__title">
									{/* On s'adresse à la table, sans nommer personne : « vous » à plusieurs, « tu » seul. */}
									{scene.board ? `📜 ${scene.board.title}` : party.length > 1 ? 'Que faites-vous ?' : 'Que fais-tu ?'}
								</h2>
								<button
									type="button"
									className="decide__fold"
									aria-expanded={!folded}
									aria-controls="decide-body"
									aria-label={folded ? 'Déplier les choix' : 'Replier les choix'}
									title={folded ? 'Déplier les choix' : 'Replier les choix'}
									onClick={() => setFolded((f) => !f)}
								>
									<GameIcon name="chevron" />
								</button>
							</div>
							<div id="decide-body" className="decide__body" hidden={folded}>
								{scene.search ? (
									<SearchView scene={scene} media={media} spots={searchSpots(game, scene)} onSearch={(id) => apply(searchSpot(campaign, game, id))} />
								) : null}
								{scene.shop ? <ShopView campaign={campaign} items={shopItems(game, scene)} gold={state.gold} onBuy={(id) => apply(buyItem(campaign, game, id))} /> : null}
								{[ownChoices, aroundChoices].map((group, g) =>
									group.length ? (
										<div key={g} className="choices-group">
											{g === 1 && ownChoices.length ? <p className="choices-group__title">Ou bien, ailleurs :</p> : null}
											<div className="choices">
												{group.map(({ choice, index }) => {
													const n = choices.findIndex((c) => c.index === index);
													const hint = hints.get(index);
													const tag = hint && hint !== 'new' ? hint : undefined;
													return (
														<button
															key={index}
															type="button"
															className={`choice${choice.label.startsWith('⭐') ? ' choice--main' : ''}${hint === 'seen' ? ' choice--seen' : ''}`}
															onClick={() => choose(index)}
														>
															<span className="choice__key" aria-hidden="true">
																{n + 1}
															</span>
															{choice.rune ? <Sigil id={choice.rune} className="choice__rune" /> : null}
															<span className="choice__body">
																<span className="choice__label">{choice.label}</span>
																{choice.check || tag || choice.reward ? (
																	<span className="choice__sub">
																		{choice.check ? (
																			<span className="choice__tag">
																				🎲 Jet {/^[AEÉIOU]/.test(STAT_LABEL[choice.check.stat]) ? 'd’' : 'de '}
																				{STAT_LABEL[choice.check.stat]} · {DIFFICULTY[choice.check.difficulty].label.toLowerCase()} · il faut{' '}
																				{DIFFICULTY[choice.check.difficulty].target} ou plus
																			</span>
																		) : null}
																		{tag ? <span className={`choice__hint choice__hint--${tag}`}>{HINT_LABEL[tag]}</span> : null}
																		{choice.reward ? <span className="choice__reward">🪙 {choice.reward} pièces</span> : null}
																	</span>
																) : null}
															</span>
														</button>
													);
												})}
											</div>
										</div>
									) : null,
								)}
								{canMap ? (
									<button type="button" className="choice choice--map" onClick={openMap}>
										<span className="choice__key" aria-hidden="true">
											<GameIcon name="map" />
										</span>
										<span className="choice__body">
											<span className="choice__label">Voir la carte</span>
											<span className="choice__sub">Aller ailleurs, parler à quelqu’un d’autre</span>
										</span>
									</button>
								) : null}
								<TryActions onTalents={() => setPanel('talents')} onBag={() => setPanel('sac')} />
							</div>
						</section>
					)}
				</main>

				{/* À droite : la petite carte de la zone, quand vient « Que faites-vous ? ». */}
				{zmap && allRevealed && !combat && !scene.ending ? (
					<MiniMap map={zmap} media={media} here={here} dots={pins} onOpen={canMap ? openMap : undefined} artRef={miniRef} hidden={mapOpen} />
				) : null}
				{fighting || (mapOpen && canMap) ? null : dock}
				{/* La carte en plein écran : la seule image, sans les héros ; une croix pour la fermer, le journal reste là. */}
				{mapOpen && canMap && zmap && allRevealed && !fighting
					? createPortal(
							<div className={`map-screen${mapFrom ? ' map-screen--grow' : ''}${mapLeaving ? ' is-leaving' : ''}${mapShrink ? ' is-shrinking' : ''}`} role="dialog" aria-modal="true" aria-label={zmap.title}>
								<h2 className="map-screen__title">{zmap.title}</h2>
								<button type="button" className="panel-close map-screen__close" onClick={closeMap} disabled={mapLeaving || Boolean(mapShrink)} aria-label="Fermer la carte" title="Fermer la carte">
									<GameIcon name="close" />
								</button>
								<div className="map-screen__map">
									<MapView campaign={campaign} map={zmap} media={media} pins={pins} hints={pinHints} here={here} onPin={(id) => leaveMap(() => choose(id))} from={mapFrom} shrinkTo={mapShrink} onShrunk={mapShrunk} />
								</div>
								{dock}
							</div>,
							document.body,
						)
					: null}
				{/* Le mini-jeu, posé sur la scène qui se floute peu à peu : pas de changement d'écran, on reste dans le lieu.
				    Une fois ouvert, il reste là jusqu'à la scène suivante. */}
				{puzzleOpen && scene.puzzle
					? createPortal(
							<div className={`puzzle-stage${dive ? ' puzzle-stage--focus' : ''}${leavingPz ? ' is-leaving' : ''}${telling === scene.id ? ' is-telling' : ''}`} style={dive ? ({ '--zone': `${dive.side}px` } as React.CSSProperties) : undefined}>
								{/*
								 * Le jeu dans le décor : la vue plonge lentement dans l'image jusqu'à la zone du jeu et y reste ;
								 * tout s'assombrit autour, seule la zone reste éclairée. On joue sur l'image elle-même.
								 */}
								{dive && stageImage ? (
									<>
										<div
											className="puzzle-zoom"
											aria-hidden="true"
											style={
												{
													backgroundImage: `url(${media[stageImage]})`,
													transformOrigin: `${dive.fx}px ${dive.fy}px`,
													'--tx': `${dive.tx}px`,
													'--ty': `${dive.ty}px`,
													'--z': dive.zoom,
												} as React.CSSProperties
											}
										/>
										<div className="puzzle-spot" aria-hidden="true" />
									</>
								) : null}
								<div className="puzzle-stage__inner">
									<PuzzleView
										key={scene.id}
										puzzle={scene.puzzle}
										tries={state.puzzleTries?.[scene.id] ?? 0}
										lastWrong={step.events.find((e): e is Extract<GameEvent, { kind: 'puzzle-wrong' }> => e.kind === 'puzzle-wrong') ?? null}
										onSubmit={submitPuzzle}
										onGiveUp={() => apply(giveUpPuzzle(campaign, game))}
										volume={prefs.audio.muted ? 0 : prefs.audio.sfx}
										helped={puzzleHelped(game, scene.puzzle)}
										media={media}
										backdrop={stageImage ? media[stageImage] : undefined}
										onBag={() => setPanel('sac')}
										replay={pzReplay}
										hasAid={puzzleAidInBag(game, scene)}
										onMystery={mystery}
										onTalents={() => setPanel('talents')}
										npcs={campaign.npcs}
									/>
								</div>
							</div>,
							document.body,
						)
					: null}
			</div>


			{/* Un objet trouvé surgit une fois le récit fini (le lard, quand Berthe l'a donné), après une rune tracée. */}
			{trophies[0] && campaign.items[trophies[0].id] && (allRevealed || scene.puzzle) && !runeCast?.drawing ? (
				<ItemFound
					key={trophies[0].n}
					item={campaign.items[trophies[0].id]}
					qty={trophies[0].qty}
					media={media}
					onShrunk={(from) => {
						setTrophies((t) => t.slice(1));
						// Le point de lumière part en orbe jusqu'au sac (en haut à gauche), et s'y pose.
						const to = bagBtn.current?.getBoundingClientRect();
						if (fx === 'full' && screenFx.current && to?.width)
							screenFx.current.fairy(from, { x: to.left + to.width / 2, y: to.top + to.height / 2 }, () => playSfx('sfx-soin'));
					}}
				/>
			) : null}

			<div className="toasts" aria-live="polite">
				{toasts.map((t) => (
					<div key={t.id} className={`toast toast--${t.tone}`}>
						{t.text}
					</div>
				))}
			</div>

			{pending ? (
				<RollDialog
					request={pending.request}
					party={party}
					media={media}
					realDice={prefs.realDice}
					onSfx={playSfx}
					onResolve={onResolve}
					onCancel={() => setPending(null)}
				/>
			) : null}

			{panel === 'journal' ? <JournalPopin campaign={campaign} game={game} focus={journalFocus} onClose={closePanel} /> : null}
			{panel === 'talents' ? (
				<TalentPopin party={party} media={media} onClose={closePanel} onTalent={(id) => tryRolled({ talent: id }) || apply(tryTalent(campaign, game, id))} />
			) : null}
			{panel === 'talents-voir' ? <TalentPopin party={party} media={media} onClose={closePanel} /> : null}
			{panel === 'sac' || panel === 'sac-voir' ? (
				<BagDrawer
					items={Object.entries(state.bag)
						.filter(([id, n]) => n > 0 && campaign.items[id])
						.map(([id, n]) => ({ item: campaign.items[id], count: n }))}
					media={media}
					gold={state.gold}
					party={party}
					onTry={panel === 'sac' ? tryHere : undefined}
					onConsume={(itemId, target) => apply(consumeItem(campaign, game, itemId, target))}
					onClose={closePanel}
				/>
			) : null}
			{sheetHero ? (
				<Popin title="Fiche de personnage" onClose={closePanel} className="sheetpop">
					{sheetHero.classId === 'barde' && sheetHero.powerReady && !fighting ? (
						<button type="button" className="btn btn--small sheetpop__song" onClick={() => apply(bardSong(game, sheetHero.id))}>
							Chanter pour soigner le groupe
						</button>
					) : null}
					{sheetHero.pv === 0 ? <p className="sheetpop__hint">Épuisé : une potion, un chant ou un repos le remettra sur pied.</p> : null}
					{/* En combat, on ouvre sur ses compétences. */}
					<CharacterSheet key={sheetHero.id} character={sheetHero} media={media} tabs initialTab={fighting ? 'competences' : 'carac'}>
						<NotesField
							key={sheetHero.id}
							initial={sheetHero.notes}
							onSave={(notes) => {
								setGame((g) => ({ ...g, party: g.party.map((c) => (c.id === sheetHero.id ? { ...c, notes } : c)) }));
								if (!sandbox) void saveNotesAction(adventureId, sheetHero.id, notes);
							}}
						/>
					</CharacterSheet>
				</Popin>
			) : null}
			{panel === 'reglages' ? (
				<Drawer title="Réglages" onClose={closePanel}>
					<SettingsContent
						prefs={prefs}
						onChange={updatePrefs}
						speech={speechSupported()}
						onReplayTutorial={() => {
							setTutorial(true);
							if (!sandbox) void setTutorialDoneAction(false);
							setPanel(null);
						}}
					/>
				</Drawer>
			) : null}

			{diving ? (
				// Travelling dans la carte vers l'endroit où est le groupe, puis fondu sur la scène.
				// Sans carte (pas encore illustrée) : on plonge simplement dans l'image de la scène.
				mapUrl ? (
					<DiveTransition
						image={mapUrl}
						plain
						ms={2400}
						fadeIn={0}
						focus={mapFocus}
						onDone={() => {
							setStarted(true);
							window.setTimeout(() => setDiving(false), 800);
						}}
					/>
				) : (
					<DiveTransition
						image={media[stageImage!]}
						ms={1400}
						night={false}
						onDone={() => {
							setStarted(true);
							// On laisse l'éclat de lumière s'effacer sur la scène avant de retirer le shader.
							window.setTimeout(() => setDiving(false), 600);
						}}
					/>
				)
			) : null}
			{!started ? (
				// L'écran de départ : la carte du monde en plein écran, tout de suite (ou la nuit, tant qu'elle n'est pas
				// illustrée) ; on ne voit pas la scène derrière. Elle reste sous le zoom jusqu'au bout : rien ne saute.
				<div className="overlay overlay--start" style={mapUrl ? ({ '--map': `url(${mapUrl})` } as React.CSSProperties) : undefined}>
					<div className="start card" hidden={diving}>
						{adventureName !== campaign.title ? <p className="start__eyebrow">{campaign.title}</p> : null}
						<h2>{adventureName}</h2>
						<p>
							{chapter ? `Chapitre ${chapter.n} — ${chapter.title}. ` : ''}
							Installez-vous confortablement, montez le son, et que l’aventure commence.
						</p>
						<button
							type="button"
							className="btn"
							disabled={diving}
							onClick={() => {
								audio.current?.resume();
								// Le thème du site s'efface : l'histoire commence.
								window.dispatchEvent(new Event(STORY_START_EVENT));
								if (stageImage && media[stageImage]) setDiving(true);
								else setStarted(true);
							}}
						>
							{state.turn > 1 ? 'Reprendre l’aventure' : 'Commencer l’aventure'}
						</button>
					</div>
				</div>
			) : null}
		</div>
	);
}

function NotesField({ initial, onSave }: { initial: string; onSave: (v: string) => void }) {
	const [value, setValue] = useState(initial);
	return (
		<div className="field sheet__notes">
			<label className="field__label" htmlFor="notes">
				Notes du joueur
			</label>
			<textarea
				id="notes"
				className="field__input"
				rows={4}
				value={value}
				onChange={(e) => setValue(e.target.value)}
				onBlur={() => value !== initial && onSave(value)}
				placeholder="Ce que votre héros veut retenir, ses rêves, ses amis…"
			/>
		</div>
	);
}
