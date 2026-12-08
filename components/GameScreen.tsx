'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { saveGameAction, saveNotesAction, setTutorialDoneAction } from '@/app/actions/game';
import {
	activeHeroes,
	combatTurn,
	currentGoal,
	getScene,
	hasFlag,
	placeOf,
	choiceHint,
	resolveCheck,
	takeChoice,
	bardSong,
	buyItem,
	consumeItem,
	giveUpPuzzle,
	sceneChoices,
	searchSpot,
	searchSpots,
	shopItems,
	solvePuzzle,
	tryItem,
	tryTalent,
	visibleChoices,
	visibleLines,
} from '@/engine/engine';
import { DIFFICULTY, STAT_LABEL, evaluateRoll, rollD6, type AbilityId, type RollResult } from '@/engine/rules';
import type { Hex } from '@/engine/board';
import type { Campaign, Character, CombatDef, CombatState, Game, GameEvent, StepResult } from '@/engine/types';
import { AudioDirector } from '@/lib/audio';
import { mediaVariants, type MediaMap } from '@/lib/media-types';
import { DEFAULT_PREFS, fxLevel, loadPrefs, savePrefs, type Prefs } from '@/lib/prefs';
import { VoicePlayer, speechSupported, type PlayerState, type VoiceItem } from '@/lib/voice';
import { voiceHash, voiceIndex, voiceKey } from '@/engine/voices';
import { SceneTools, SearchView, ShopView } from './AdventureTools';
import { CharacterSheet } from './CharacterSheet';
import { BagContent, Drawer, SettingsContent, SidePanel } from './Drawers';
import { GoalBanner, JournalContent } from './Journal';
import { SoundMenu } from './SoundMenu';
import { STORY_START_EVENT } from './SiteMusic';
import { CombatPanel } from './CombatPanel';
import { LightLayer } from './LightLayer';
import { DiveTransition } from './fx/DiveTransition';
import { MediaView } from './MediaView';
import { PartyPanel } from './PartyPanel';
import { PuzzleBoard } from './PuzzleBoard';
import { TrophyPopup } from './TrophyPopup';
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
}

type PendingRoll =
	| { kind: 'check'; choiceIndex: number; request: RollRequest }
	| { kind: 'talk'; request: RollRequest }
	| { kind: 'flee'; request: RollRequest };

/** Le volet ouvert ; pour le groupe, la fiche du héros ouverte à côté (à gauche). */
type Panel = null | 'groupe' | 'journal' | 'sac' | 'reglages' | { sheet: string };


let toastSeq = 0;
/** Respiration entre l'arrivée dans une scène et la première réplique. */
const SETTLE_MS = 1200;
/** Temps de lecture d'une réplique sans enregistrement (pour la dévoiler à son tour). */
const HINT_LABEL = { new: '✨ Nouveau', news: '💬 Du neuf', seen: '✓ Déjà vu' } as const;
const readMs = (text: string) => Math.max(2200, text.length * 55);
const NO_LIGHTS: never[] = [];

/** Vrai à partir de la largeur où le jeu affiche sa colonne du groupe ($bp-l). */
function useWideScreen() {
	const [wide, setWide] = useState(false);
	useEffect(() => {
		const mq = window.matchMedia('(min-width: 1100px)');
		const update = () => setWide(mq.matches);
		update();
		mq.addEventListener('change', update);
		return () => mq.removeEventListener('change', update);
	}, []);
	return wide;
}

export function GameScreen({ adventureId, adventureName, campaign, initial, media, voices, sandbox = false, tutorial: tutorialTodo = false }: Props) {
	const [game, setGame] = useState<Game>(initial);
	const [narration, setNarration] = useState<{ who: string; text: string }[]>([]);
	const [toasts, setToasts] = useState<Toast[]>([]);
	/** Les objets-trophées gagnés, affichés en grand l'un après l'autre. */
	const [trophies, setTrophies] = useState<string[]>([]);
	const [pending, setPending] = useState<PendingRoll | null>(null);
	const [panel, setPanel] = useState<Panel>(null);
	/** Le tutoriel du combat est encore à faire : il se lance au prochain combat. */
	const [tutorial, setTutorial] = useState(tutorialTodo);
	const [started, setStarted] = useState(false);
	/** « Commencer l'aventure » : on plonge dans l'image de la scène (shader), puis l'histoire démarre. */
	const [diving, setDiving] = useState(false);
	const [speaking, setSpeaking] = useState<number | null>(null);
	/**
	 * Jonctions entre scènes : le texte s'affiche d'un coup ; seule la voix fait attendre les choix.
	 * `revealed` = nombre de répliques lues par le conteur. Les choix apparaissent quand il a fini (ou qu'on passe),
	 * tout de suite s'il n'y a rien de nouveau à dire : on ne fait jamais attendre pour ce qu'on a déjà lu.
	 */
	const [revealed, setRevealed] = useState(Number.MAX_SAFE_INTEGER);
	/** Temps de respiration après l'arrivée dans une scène, avant que le conteur ne commence. */
	const [settling, setSettling] = useState(false);
	const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
	/** Niveau d'effets de combat, calculé après le montage (il dépend de l'appareil). */
	const [fx, setFx] = useState<'full' | 'simple'>('full');
	useEffect(() => setFx(fxLevel(prefs)), [prefs]);
	/** Événements de la dernière étape, pour mettre en scène le combat (coups, tour du monstre, tour suivant). */
	const [step, setStep] = useState<{ events: GameEvent[]; seq: number }>({ events: [], seq: 0 });
	const [save, setSave] = useState<'idle' | 'saving' | 'saved' | 'error' | 'stale'>('idle');
	const wide = useWideScreen();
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
		const narr = narration.map((n) => ({ ...n, result: true }));
		return [...narr, ...visibleLines(game, scene).map((l) => ({ ...l, result: false }))];
	}, [narration, game, scene]);
	/**
	 * Chaque choix annonce ce qu'il donnera (✨ nouveau, 💬 du neuf, ✓ déjà vu) ; ceux qui ne mènent à rien de neuf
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

	/**
	 * Le récit par blocs : ce qui a déjà été lu (en revenant quelque part) se replie dans « Déjà lu »,
	 * pour qu'on voie tout de suite ce qui est nouveau, puis les choix.
	 */
	const segments = useMemo(() => {
		const out: { heard: boolean; from: number; items: [typeof lines[number], number][] }[] = [];
		lines.forEach((l, i) => {
			const heard = !isFresh(i);
			const last = out[out.length - 1];
			if (last && last.heard === heard) last.items.push([l, i]);
			else out.push({ heard, from: i, items: [[l, i]] });
		});
		return out;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [lines, fresh, voiceHashes]);
	const renderLine = ([l, i]: [typeof lines[number], number]) => {
		const npc = campaign.npcs[l.who];
		const isNarr = l.who === 'narrateur';
		return (
			<div
				key={`${state.turn}-${i}`}
				className={['story__line', isNarr ? 'story__line--narr' : 'story__line--npc', l.result ? 'story__line--result' : '', speaking === i ? 'is-speaking' : '', isFresh(i) ? '' : 'is-heard']
					.filter(Boolean)
					.join(' ')}
				style={npc && !isNarr ? ({ '--npc': npc.color } as React.CSSProperties) : undefined}
			>
				{!isNarr && npc ? (
					<MediaView className="story__portrait" media={media} image={npc.portrait} alt="" />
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
						▶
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
		if (!news.size) return;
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

	// Le conteur s'est tu (fini, arrêté, ou rien de nouveau à dire, ou pas de voix) : les choix arrivent.
	useEffect(() => {
		if (!started || settling || playerState !== 'idle' || revealed >= lines.length) return;
		setRevealed(Number.MAX_SAFE_INTEGER);
	}, [started, settling, playerState, revealed, lines]);
	const allRevealed = revealed >= lines.length;

	// Sur grand écran, le récit défile dans sa colonne : on suit la réplique lue (ou la dernière arrivée), puis les choix.
	const storyRef = useRef<HTMLElement>(null);
	const barRef = useRef<HTMLElement>(null);
	useEffect(() => {
		const box = storyRef.current;
		if (!wide || !box) return;
		const items = box.querySelectorAll<HTMLElement>('.story__line');
		const target = speaking !== null ? items[speaking] : undefined;
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (target) target.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
		else box.scrollTo({ top: box.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
	}, [wide, speaking, revealed, lines.length]);
	// La hauteur de la barre du haut (elle passe sur deux lignes sur un écran étroit) : les colonnes prennent le reste.
	useEffect(() => {
		const bar = barRef.current;
		if (!bar) return;
		const ro = new ResizeObserver(() => document.documentElement.style.setProperty('--game-bar', `${bar.offsetHeight}px`));
		ro.observe(bar);
		return () => ro.disconnect();
	}, []);
	const fighting = Boolean(allRevealed && !scene.ending && combat && combatDef && actor);
	const showAll = () => {
		player.current?.stop();
		setSettling(false);
		setRevealed(Number.MAX_SAFE_INTEGER);
	};

	/* ---------------- Application d'une étape ---------------- */
	const pushToasts = (events: GameEvent[]) => {
		const fresh: Toast[] = [];
		for (const e of events) if (e.kind === 'toast') fresh.push({ id: ++toastSeq, text: e.text, tone: e.tone });
		const won = events.flatMap((e) => (e.kind === 'trophy' ? [e.itemId] : []));
		if (won.length) setTrophies((t) => [...t, ...won]);
		if (!fresh.length) return;
		setToasts((t) => [...t, ...fresh].slice(-5));
		for (const t of fresh) window.setTimeout(() => setToasts((all) => all.filter((x) => x.id !== t.id)), Math.max(6000, readMs(t.text) + 2000));
	};

	const apply = (result: StepResult) => {
		const end = result.events.find((e): e is Extract<GameEvent, { kind: 'combat-end' }> => e.kind === 'combat-end');
		if (end && combatDef && actor) {
			player.current?.stop();
			setFinale({ result, combat: end.combat, def: combatDef, actor });
			setStep((st) => ({ events: result.events, seq: st.seq + 1 }));
			for (const e of result.events) if (e.kind === 'sfx') playSfx(e.id);
			persist(result);
			return;
		}
		show(result);
		for (const e of result.events) if (e.kind === 'sfx') playSfx(e.id);
		persist(result);
	};

	/** La fin du combat est jouée : on affiche la suite (nouvelle scène, récit, messages). */
	const endFinale = () => {
		if (!finale) return;
		setFinale(null);
		show(finale.result);
	};

	const show = (result: StepResult) => {
		player.current?.stop();
		const changedScene = result.state.turn !== game.state.turn;
		setGame({ state: result.state, party: result.party });
		if (changedScene) {
			setNarration(
				result.events.flatMap((e) => (e.kind === 'narration' ? [{ who: e.who ?? 'narrateur', text: e.text }] : [])),
			);
			setFresh(new Set(result.fresh ?? []));
		}
		pushToasts(result.events);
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
	const choose = (index: number) => {
		const choice = sceneChoices(campaign, scene)[index]?.choice;
		if (!choice) return;
		if (choice.check) {
			setPending({
				kind: 'check',
				choiceIndex: index,
				request: { title: choice.label, stat: choice.check.stat, difficulty: choice.check.difficulty, cancellable: true },
			});
			return;
		}
		apply(takeChoice(campaign, game, index));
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

	const resolveWith = (p: PendingRoll, heroId: string, roll: RollResult, rerollBy?: string) => {
		if (p.kind === 'check') apply(resolveCheck(campaign, game, p.choiceIndex, heroId, roll, rerollBy));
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
			if (combat || !allRevealed) return;
			const n = Number(e.key);
			if (n >= 1 && n <= choices.length) choose(choices[n - 1].index);
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});

	/** Objets et talents : sous les choix (et sous un mini-jeu, où un talent peut aider). */
	const tools = (
		<SceneTools
			campaign={campaign}
			state={state}
			party={party}
			onItem={(id) => apply(tryItem(campaign, game, id))}
			onTalent={(id) => apply(tryTalent(campaign, game, id))}
		/>
	);

	const sheetHero = panel && typeof panel === 'object' ? party.find((c) => c.id === panel.sheet) : undefined;
	const groupOpen = panel === 'groupe' || Boolean(sheetHero);
	const stageImage = combat && combatDef?.enemy.image ? combatDef.enemy.image : scene.media?.image;
	// L'écran de chargement : la carte du monde, et la position du groupe dessus (sa zone).
	const mapUrl = campaign.map ? media[campaign.map.image] : undefined;
	const mapAt = campaign.map?.zones[scene.zone ?? ''];
	const mapFocus: [number, number] = mapAt ? [mapAt[0] / 100, mapAt[1] / 100] : [0.5, 0.5];

	/** Héros blessés (moins de la moitié de leurs PV) ou épuisés : un point rouge sur le bouton du groupe. */
	const hurtCount = party.filter((c) => c.pv < c.pvMax / 2).length;
	/** Du nouveau dans le journal (quête, étape, indice) depuis la dernière fois qu'on l'a ouvert : le bouton et le bandeau le signalent. */
	const journalNews = JSON.stringify([state.quests, state.clues, currentGoal(campaign, game)?.step?.step.text]);
	const [journalSeen, setJournalSeen] = useState(journalNews);
	const journalFresh = journalNews !== journalSeen;
	const openJournal = () => {
		playSfx('sfx-page');
		setJournalSeen(journalNews);
		setPanel('journal');
	};
	const partyPanel = (
		<PartyPanel
			party={party}
			media={media}
			activeId={actor?.id}
			openId={sheetHero?.id}
			onOpenSheet={(id) => setPanel(sheetHero?.id === id ? 'groupe' : { sheet: id })}
			onBardSong={(id) => apply(bardSong(game, id))}
		/>
	);

	/* ---------------- Rendu ---------------- */
	return (
		<div className="game">
			<header className="game__bar" ref={barRef}>
				<Link href={sandbox ? '/atelier/test' : '/portail'} className="game__back">
					{sandbox ? '← Tests' : '← Portail'}
				</Link>
				{sandbox ? <span className="game__sandbox">🧪 Mode test : rien n’est sauvegardé</span> : null}
				<div className="game__titles">
					<span className="game__campaign">{campaign.title}</span>
					<span className="game__chapter">
						{chapter ? `Chapitre ${chapter.n} · ${chapter.title}` : adventureName}
					</span>
				</div>
				<p className={`game__save is-${save}`} role="status">
					{save === 'saving' ? 'Sauvegarde…' : save === 'saved' ? '✓ Sauvegardé' : save === 'error' ? '⚠ Sauvegarde impossible' : save === 'stale' ? '⚠ Aventure recommencée : rechargez la page.' : ''}
				</p>
				<nav className="game__tools" aria-label="Outils de jeu">
					<button
						type="button"
						className="btn btn--small btn--ghost game__tool-btn"
						onClick={() => setPanel('groupe')}
						aria-label={`Le groupe${hurtCount ? ` (${hurtCount} blessé${hurtCount > 1 ? 's' : ''})` : ''}`}
					>
						👥 Le groupe
						{hurtCount ? <span className="game__dot" aria-hidden="true" /> : null}
					</button>
					<button
						type="button"
						className="btn btn--small btn--ghost game__tool-btn"
						onClick={openJournal}
						aria-label={`Journal${journalFresh ? ' (du nouveau)' : ''}`}
					>
						📜 Journal
						{journalFresh ? <span className="game__dot game__dot--news" aria-hidden="true" /> : null}
					</button>
					<button type="button" className="btn btn--small btn--ghost" onClick={() => setPanel('sac')}>
						🎒 Sac
					</button>
					{sandbox ? null : (
						<Link className="btn btn--small btn--ghost" href={`/aventure/${adventureId}/fiches`} target="_blank">
							🖨 Fiches
						</Link>
					)}
					<SoundMenu prefs={prefs} onChange={updatePrefs} />
					<button type="button" className="btn btn--small btn--ghost" onClick={() => setPanel('reglages')} aria-label="Réglages">
						⚙︎
					</button>
				</nav>
			</header>

			<div className={`game__layout${fighting ? ' game__layout--fight' : ''}`}>
				{/* À gauche, collé à l'écran : l'image de la scène, ou le plateau en combat. */}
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
							{/* L'image remplit la colonne (recadrée comme une couverture) : le cadre 16:9 garde les lumières calées. */}
							<div className="game__frame">
								<MediaView
									className="game__media"
									media={media}
									image={stageImage}
									video={combat ? undefined : scene.media?.video}
									alt={scene.title}
									placeholder={scene.title}
								/>
								<LightLayer key={stageImage} lights={(stageImage && campaign.lights?.[stageImage]) || NO_LIGHTS} />
							</div>
							<h1 id="scene-title" className="game__scene-title">
								{scene.title}
							</h1>
						</div>
					)}
				</div>

				{/* À droite : la boîte de dialogue (le récit, puis les choix). */}
				<main className="game__dialog" ref={mainRef} tabIndex={-1} aria-labelledby="scene-title">
					{fighting ? (
						<h1 id="scene-title" className="visually-hidden">
							{scene.title}
						</h1>
					) : (
						<>
						<GoalBanner campaign={campaign} game={game} onOpen={openJournal} fresh={journalFresh} />
						<section className="story" aria-live="polite" ref={storyRef}>
							{segments.map((seg) =>
								seg.heard ? (
									<details key={`${state.turn}-h${seg.from}`} className="story__heard">
										<summary className="story__heard-toggle">
											📜 Déjà lu <span className="story__heard-count">({seg.items.length} réplique{seg.items.length > 1 ? 's' : ''})</span>
										</summary>
										<div className="story__heard-lines">{seg.items.map(renderLine)}</div>
									</details>
								) : (
									seg.items.map(renderLine)
								),
							)}
							{lines.length && !lines.some((_, i) => isFresh(i)) ? (
								<div className="story__line story__line--narr story__line--return">
									<div className="story__body">
										<p className="story__text">Vous revoilà : {campaign.places?.[placeOf(scene)]?.name ?? scene.title}.</p>
									</div>
								</div>
							) : null}
							<div className="story__tools" role="group" aria-label="Lecture à voix haute">
								{playerState === 'idle' ? (
									<button type="button" className="btn btn--small btn--ghost" onClick={() => speakScene()} disabled={!canSpeak}>
										🔊 {canSpeak ? 'Relire' : 'Pas encore de voix pour cette scène'}
									</button>
								) : (
									<>
										<button type="button" className="btn btn--small" onClick={() => player.current?.toggle()} aria-keyshortcuts="Space">
											{playerState === 'paused' ? '▶ Reprendre' : '⏸ Pause'}
										</button>
										<button type="button" className="btn btn--small btn--ghost" onClick={() => player.current?.next()}>
											⏭ Réplique suivante
										</button>
										<button type="button" className="btn btn--small btn--ghost" onClick={() => player.current?.stop()}>
											⏩ Passer
										</button>
										<span className="story__hint">Barre d’espace : pause</span>
									</>
								)}
							</div>
						</section>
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
					) : fighting ? null : scene.puzzle ? (
						// Un mini-jeu : on le résout en groupe (ou on laisse tomber) ; les choix éventuels restent dessous.
						<>
							<PuzzleBoard
								key={scene.id}
								puzzle={scene.puzzle}
								tries={state.puzzleTries?.[scene.id] ?? 0}
								lastWrong={step.events.find((e): e is Extract<GameEvent, { kind: 'puzzle-wrong' }> => e.kind === 'puzzle-wrong') ?? null}
								onSubmit={(answer) => apply(solvePuzzle(campaign, game, answer))}
								onGiveUp={() => apply(giveUpPuzzle(campaign, game))}
								volume={prefs.audio.muted ? 0 : prefs.audio.sfx}
								slow={Boolean(scene.puzzle.slowIf && hasFlag(state, scene.puzzle.slowIf))}
							/>
							{choices.length ? (
								<div className="choices">
									{choices.map(({ choice, index }) => (
										<button key={index} type="button" className="choice" onClick={() => choose(index)}>
											<span className="choice__label">{choice.label}</span>
										</button>
									))}
								</div>
							) : null}
							{tools}
						</>
					) : (
						<>
						{scene.search ? (
							<SearchView scene={scene} media={media} spots={searchSpots(game, scene)} onSearch={(id) => apply(searchSpot(campaign, game, id))} />
						) : null}
						{scene.shop ? <ShopView campaign={campaign} items={shopItems(game, scene)} gold={state.gold} onBuy={(id) => apply(buyItem(campaign, game, id))} /> : null}
						<section className={`decide${scene.board ? ' decide--board' : ''}`} aria-labelledby="decide-title">
							<h2 id="decide-title" className="decide__title">
								{/* On s'adresse à la table, sans nommer personne : « vous » à plusieurs, « toi » seul. */}
								{scene.board ? `📜 ${scene.board.title}` : party.length > 1 ? 'À vous de choisir :' : 'À toi de choisir :'}
							</h2>
							{[ownChoices, aroundChoices].map((group, g) =>
								group.length ? (
									<div key={g} className="choices-group">
										{g === 1 && ownChoices.length ? <p className="choices-group__title">Ou bien, ailleurs :</p> : null}
										<div className="choices">
											{group.map(({ choice, index }) => {
												const n = choices.findIndex((c) => c.index === index);
												const hint = hints.get(index);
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
														<span className="choice__label">{choice.label}</span>
														{hint ? <span className={`choice__hint choice__hint--${hint}`}>{HINT_LABEL[hint]}</span> : null}
														{choice.reward ? <span className="choice__reward">🪙 {choice.reward} pièces</span> : null}
														{choice.check ? (
															<span className="choice__tag">
																🎲 {STAT_LABEL[choice.check.stat]} : il faut {DIFFICULTY[choice.check.difficulty].target} ou plus
															</span>
														) : null}
													</button>
												);
											})}
										</div>
									</div>
								) : null,
							)}
							{tools}
						</section>
						</>
					)}
				</main>
			</div>

			{trophies[0] && campaign.items[trophies[0]] ? (
				<TrophyPopup key={trophies[0]} item={campaign.items[trophies[0]]} media={media} onClose={() => setTrophies((t) => t.slice(1))} />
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
					realDice={prefs.realDice}
					onSfx={playSfx}
					onResolve={onResolve}
					onCancel={() => setPending(null)}
				/>
			) : null}

			{panel === 'journal' ? (
				<Drawer title="Journal de l’aventure" onClose={() => setPanel(null)}>
					<JournalContent campaign={campaign} game={game} />
				</Drawer>
			) : null}
			{panel === 'sac' ? (
				<Drawer title="Le sac du groupe" onClose={() => setPanel(null)}>
					<BagContent campaign={campaign} state={state} party={party} onUse={(itemId, target) => apply(consumeItem(campaign, game, itemId, target))} />
				</Drawer>
			) : null}
			{groupOpen ? (
				<Drawer
					title="Le groupe"
					onClose={() => setPanel(null)}
					onAsideClose={() => setPanel('groupe')}
					aside={
						sheetHero ? (
							<SidePanel key={sheetHero.id} title={`Fiche de ${sheetHero.name}`} onClose={() => setPanel('groupe')}>
								{/* On rouvre sur le premier onglet ; en combat, sur ses compétences. */}
								<CharacterSheet character={sheetHero} media={media} tabs initialTab={fighting ? 'competences' : 'carac'}>
									<NotesField
										key={sheetHero.id}
										initial={sheetHero.notes}
										onSave={(notes) => {
											setGame((g) => ({ ...g, party: g.party.map((c) => (c.id === sheetHero.id ? { ...c, notes } : c)) }));
											if (!sandbox) void saveNotesAction(adventureId, sheetHero.id, notes);
										}}
									/>
								</CharacterSheet>
							</SidePanel>
						) : undefined
					}
				>
					<div className="game__party">
						{partyPanel}
						<p className="game__gold">
							🪙 {state.gold} · 🎒 {Object.values(state.bag).reduce((a, b) => a + b, 0)} objet(s)
						</p>
						{activeHeroes(party).length < party.length ? (
							<p className="game__hint">Un héros épuisé ne peut plus agir en combat. Une potion, un chant ou un repos le remettra sur pied.</p>
						) : null}
					</div>
				</Drawer>
			) : null}
			{panel === 'reglages' ? (
				<Drawer title="Réglages" onClose={() => setPanel(null)}>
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
