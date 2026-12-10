/**
 * Types du moteur de jeu Valombre.
 * Une campagne est un graphe de scènes écrit à l'avance : le moteur ne fait que le dérouler.
 */

import type { Hex } from './board';
import type { DiceRoll } from './rules';

export type StatKey = 'force' | 'agilite' | 'endurance' | 'esprit' | 'charme' | 'initiative';
export type Stats = Record<StatKey, number>;
export type ClassId = 'guerrier' | 'danseur' | 'rodeur' | 'mage' | 'barde';
export type Gender = 'f' | 'm';
export type Difficulty = 'facile' | 'moyen' | 'difficile';
export type QuestStatus = 'active' | 'done' | 'failed';

/* ------------------------------------------------------------------ */
/* Personnages                                                         */
/* ------------------------------------------------------------------ */

export interface Character {
	id: string;
	/** Nom du héros. */
	name: string;
	/** Prénom du joueur ou de la joueuse autour de la table. */
	player: string;
	/**
	 * Un compagnon : la classe que personne n'a prise, pour que le groupe soit toujours complet
	 * (un héros par classe). Un des joueurs le fait jouer (`player`).
	 */
	companion?: boolean;
	/** Une héroïne (f) ou un héros (m) : accorde le nom de classe et choisit le portrait. */
	gender?: Gender;
	/**
	 * Image choisie par le joueur à la place du portrait de classe : adresse /heros/portrait/<id>?v=…
	 * (pendant la création seulement, une data URL pas encore enregistrée).
	 */
	portrait?: string;
	classId: ClassId;
	stats: Stats;
	pvMax: number;
	pv: number;
	xp: number;
	/** Le pouvoir de classe se recharge à chaque repos. */
	powerReady: boolean;
	/** Équipement de départ (texte libre, pour la fiche). */
	kit: string[];
	/** Les jets de création (un par caractéristique), pour la fiche. */
	rolls: number[];
	notes: string;
}

/* ------------------------------------------------------------------ */
/* Conditions et effets                                                */
/* ------------------------------------------------------------------ */

export type Cond =
	| { flag: string }
	| { notFlag: string }
	| { item: string }
	| { notItem: string }
	| { quest: string; status: QuestStatus | 'none' }
	| { visited: string }
	| { notVisited: string }
	/** Au moins `min` drapeaux de la liste `of`. */
	| { min: number; of: string[] }
	| { gold: number }
	| { hasClass: ClassId }
	/** Aucun héros de cette classe dans le groupe (ex. un indice de secours qui parle du briquet s'il n'y a pas de mage). */
	| { notClass: ClassId }
	/** `true` : le groupe découvre la scène actuelle ; `false` : il y revient. */
	| { firstVisit: boolean }
	/** Le groupe a déjà entendu parler ce personnage, dans une scène précédente (pas celle-ci). */
	| { met: string }
	| { notMet: string }
	/** Un indice que le groupe connaît (campaign.clues), ou pas encore. */
	| { clue: string }
	| { notClue: string }
	/** Essais ratés dans la scène actuelle (objet ou talent sans effet, retour sans avancer) : au moins `tries`. */
	| { tries: number }
	/** Combien d'indices de cette liste sont connus : au moins `atLeast`, et/ou moins de `under`. */
	| { cluesAmong: string[]; atLeast?: number; under?: number }
	/** Au moins une des conditions (un « ou »). */
	| { any: Cond[] };

export type BaseEffect =
	| { setFlag: string }
	| { clearFlag: string }
	| { addItem: string; qty?: number }
	| { removeItem: string }
	| { gold: number }
	| { heal: number | 'full' }
	| { damage: number; target?: 'all' | 'random' }
	| { xp: number }
	| { quest: string; status: QuestStatus }
	/** Repos complet : PV au maximum, pouvoirs rechargés. */
	| { rest: true }
	/** Message affiché en bulle. */
	| { message: string }
	/**
	 * Une rune se trace sur la scène (lib/runes CAST_RUNES) : la bonne qui s'allume, ou une ratée qui se brise.
	 * `sigil` : la rune tracée (SIGILS), si le joueur l'a choisie ; sinon la bonne, ou une autre au hasard.
	 */
	| { rune: string; ok: boolean; sigil?: string }
	/** Le groupe apprend un indice (campaign.clues), noté dans le journal. */
	| { clue: string };

export type Effect = BaseEffect & { if?: Cond[] };

/* ------------------------------------------------------------------ */
/* Scènes                                                              */
/* ------------------------------------------------------------------ */

export interface Line {
	/** `narrateur` ou l'identifiant d'un PNJ. */
	who: string;
	text: string;
	if?: Cond[];
}

export interface Outcome {
	to: string;
	effects?: Effect[];
	/** Phrase lue juste après le résultat du dé. */
	text?: string;
}

/**
 * Un mini-jeu (façon escape game), à résoudre en groupe. Plusieurs modules réutilisables, choisis par `kind` :
 * ordre (glisser des pièces dans des cases, sons compris), taquin, lecture décodée, chemin, relier les points.
 * Jamais bloquant : des indices arrivent après chaque essai raté, et on peut toujours laisser tomber.
 */
export type PuzzleDef = OrderPuzzle | TaquinPuzzle | DecodePuzzle | PathPuzzle | DotsPuzzle | LookPuzzle;
export type PuzzleKind = NonNullable<PuzzleDef['kind']>;

interface PuzzleBase {
	title: string;
	/** Ce qu'il faut faire, en une ou deux phrases (lu à l'écran). */
	prompt: string;
	/**
	 * L'aide qui rend faisable une énigme presque impossible (un objet utilisé ici, un talent : un drapeau posé par
	 * `scene.uses` ou `scene.talents`). Son effet dépend du module : modèle en transparence (taquin, points),
	 * outil de lecture (lecture décodée), repères nommés (chemin), sons ralentis (ordre).
	 */
	help?: { if: Cond[]; text: string };
	/**
	 * Caché tant que son aide n'est pas là : la scène se joue normalement (on parle, on choisit) et c'est l'objet
	 * utilisé ici (la carte montrée à Brac) qui fait apparaître le jeu, pendant que la scène continue de parler.
	 * Gagné, l'écran se désagrège et la suite apparaît dessous. Sans `secret`, le jeu s'ouvre à la fin du récit de la scène.
	 */
	secret?: boolean;
	/**
	 * Le jeu se joue dans le décor lui-même : en s'ouvrant, la vue plonge dans l'image de la scène jusqu'à ce point
	 * (`x`, `y` en % de l'image), et le plateau est ce morceau de l'image, en gros plan (`size` : sa largeur, en % de
	 * celle de l'image). Ex. le creux du mur de la cave, où l'on trace la rune. À régler sur l'illustration.
	 */
	focus?: { x: number; y: number; size: number };
	/** La règle en quelques mots, affichée en haut quand le jeu se joue dans le décor (« Dessinez la rune »). */
	rule?: string;
	/**
	 * Sans son aide, le jeu est presque impossible : un « ? » brille alors sous le jeu, et donne cette intrigue, qui dit
	 * qu'il manque quelque chose et où chercher, sans nommer l'objet (« quelque part dans cette bâtisse… »).
	 * Le « ? » n'est là que si le sac n'a pas l'objet qui aide ; sinon c'est « Regarder dans l'inventaire ».
	 */
	mystery?: string;
	/** La quête que le « ? » ouvre (sa bulle se replie en orbe jusqu'au journal). */
	mysteryQuest?: string;
	/** Indices dévoilés un à un, après chaque essai raté. */
	hints?: string[];
	success: Outcome;
	/** Laisser tomber : toujours possible, avec un petit prix (un détour, une braise…). */
	giveUp: { label: string; outcome: Outcome };
}

/** Glisser des pièces dans des cases (et, avec des sons, retrouver une mélodie). */
export interface OrderPuzzle extends PuzzleBase {
	kind?: 'ordre';
	/** `sound` : le son de la pièce (lib/puzzle-sounds.ts), joué quand on la prend, la pose ou la touche. */
	pieces: { id: string; label: string; icon?: string; sound?: string }[];
	slots: { id: string; label: string; icon?: string }[];
	/** Le lieu sonore : réverbération et écho (temple, grotte, dehors). */
	space?: 'temple' | 'grotte' | 'dehors';
	/** Un bouton pour écouter une suite de sons (ex. l'écho de la grotte), à reproduire. */
	listen?: { label: string; sequence: string[] };
	/** Un bouton « Faire sonner » : joue les pièces dans l'ordre des cases, avant d'essayer. */
	ring?: string;
	/** Ce drapeau posé (ex. le barde a tendu l'oreille), les sons ralentissent et les pièces brillent quand elles sonnent. */
	slowIf?: string;
	/**
	 * La suite « court, folle » tant que l'aide n'est pas là : à l'écoute, elle file trois fois de suite, bien trop
	 * vite pour la suivre (ex. la berceuse du puits, que seule la boîte à musique calme).
	 */
	rush?: boolean;
	/** Case → pièce attendue. */
	solution: Record<string, string>;
}

/** Reconstituer une image découpée en cases mélangées (on échange deux cases en les glissant l'une sur l'autre). */
export interface TaquinPuzzle extends PuzzleBase {
	kind: 'taquin';
	/** L'image (identifiant du média). */
	image: string;
	/** 4 (2 × 2), 8 (4 × 2), 16 (4 × 4) ou 32 (8 × 4) cases. */
	tiles: 4 | 8 | 16 | 32;
}

/** Lire un message illisible, puis taper ce qu'il dit. */
export interface DecodePuzzle extends PuzzleBase {
	kind: 'decode';
	/**
	 * flou : il faut une loupe ; hachures : il faut un verre rouge ; lune : une encre invisible, qu'il faut un verre
	 * de lune (vert) pour voir. La loupe et les verres se font glisser au-dessus du message : on ne lit que dessous.
	 * miroir : le texte est à l'envers ; runes : chaque lettre est une rune, il faut l'alphabet.
	 */
	mode: 'flou' | 'hachures' | 'lune' | 'miroir' | 'runes';
	/** Le message (en lettres simples pour les runes). */
	text: string;
	/** La question posée sous le message (« Quel est son nom ? »). */
	question: string;
	/** Les réponses acceptées (sans compter majuscules, accents ni espaces). */
	answers: string[];
}

/** Tracer une route sur une grille, case après case, à partir d'indications. */
export interface PathPuzzle extends PuzzleBase {
	kind: 'chemin';
	/** Le fond (identifiant du média), sinon un parchemin. */
	image?: string;
	/** Largeur / hauteur du plateau (celles de l'image) ; 16/9 par défaut. */
	ratio?: number;
	/**
	 * La route attendue, à suivre d'un seul trait au doigt ou à la souris : une ligne brisée, sinueuse si l'on veut,
	 * en % du cadre, du départ (premier point) à l'arrivée (dernier point).
	 */
	route: [number, number][];
	/** La marge d'erreur autour de la route, en % de la largeur (6 par défaut) : un tracé tremblé passe. */
	tolerance?: number;
	/** Les repères posés sur la carte, en % du cadre ; leur nom ne s'affiche qu'avec l'aide. */
	marks: { x: number; y: number; icon: string; label: string }[];
}

/** Redessiner une figure (une rune, une constellation) au doigt ou à la souris, en un ou plusieurs traits. */
export interface DotsPuzzle extends PuzzleBase {
	kind: 'points';
	/** Les sommets de la figure, en % d'un cadre carré (pas montrés : ils ne servent qu'à décrire les segments). */
	dots: { id: string; x: number; y: number }[];
	/** Les segments de la figure, « a-b » d'un clou à l'autre. */
	solution: string[];
	/** La marge d'erreur autour de chaque segment, en % de la largeur (11 par défaut : la forme compte, pas la taille ni la place). */
	tolerance?: number;
}

/**
 * Mémoire visuelle : une image (ou une suite d'images) qu'on ne regarde qu'un court instant, puis quelqu'un nous
 * interroge (« Y avait-il un chat ? », « Combien de rats ? »). L'aide laisse regarder deux fois plus longtemps.
 */
export interface LookPuzzle extends PuzzleBase {
	kind: 'regard';
	/** Les images montrées l'une après l'autre (identifiants de médias). */
	images: string[];
	/** Combien de secondes on voit chaque image (4 par défaut ; le double avec l'aide). */
	seconds?: number;
	/** Le personnage qui pose les questions (identifiant de PNJ) ; sinon le conteur. */
	asker?: string;
	/** Les questions, une à la fois : `answer` est l'indice de la bonne réponse dans `options` (« Oui », « Non »…). */
	questions: { text: string; options: string[]; answer: number }[];
}

/**
 * Une action libre qui marche dans une scène : un objet du sac (scene.uses), un talent de classe
 * (scene.talents) ou un endroit fouillé (scene.search). Rien n'est proposé tout prêt : il faut y penser.
 */
export interface Act {
	/** Ce qui se passe, lu à voix haute. */
	text?: string;
	who?: string;
	effects?: Effect[];
	/** Change de scène ; sinon on reste ici, et la scène se relit avec ses nouvelles répliques. */
	to?: string;
	/** Ne marche que si… (sinon, comme un objet sans usage). */
	if?: Cond[];
	/** Peut resservir (par défaut, une seule fois). */
	again?: boolean;
	/** L'objet est perdu (consommé). */
	consume?: boolean;
	/**
	 * Le geste EST un déplacement (descendre dans le puits avec la corde) : seul cas où `to` peut changer de lieu.
	 * Sinon un objet ou un talent montre son effet sur place, et le groupe décide lui-même de la suite.
	 */
	travel?: boolean;
	/**
	 * Le geste se tente aux dés : un talent, c'est le héros de la classe qui lance ; un objet, on choisit qui.
	 * Réussi : l'action se joue. Raté : `failure` (sa phrase, ses effets), et l'on peut retenter.
	 */
	roll?: ActRoll;
}

export interface ActRoll {
	stat: StatKey;
	difficulty: Difficulty;
	/** Plus facile quand… (la boîte à musique ouverte, le parchemin déroulé). */
	easy?: { if: Cond[]; difficulty: Difficulty };
	/** Le raté : jamais une impasse, il dit ce qui manque. */
	failure: Act;
}

/** Une fouille : une illustration, des endroits à cliquer. */
export interface SearchDef {
	/** L'image (identifiant du média). */
	image: string;
	/** Ce qu'on cherche, en une phrase (à l'écran). */
	prompt: string;
	/** Tant que ces conditions ne sont pas vraies, la pièce est dans le noir : rien à voir (ex. le mage doit l'éclairer). */
	lit?: Cond[];
	spots: SearchSpot[];
}

export interface SearchSpot extends Act {
	id: string;
	/** Centre de l'endroit, en % de l'image, et son rayon (en % de la largeur). */
	x: number;
	y: number;
	r: number;
	/** Ce qu'on voit au survol, une fois trouvé (« le coffre », « la tache de suie »). */
	label: string;
}

export interface CheckDef {
	stat: StatKey;
	difficulty: Difficulty;
	success: Outcome;
	failure: Outcome;
}

export interface Choice {
	label: string;
	to?: string;
	if?: Cond[];
	effects?: Effect[];
	check?: CheckDef;
	/** Le choix disparaît une fois pris. */
	once?: boolean;
	/** Tableau des missions : la récompense affichée sur le papier (en pièces). */
	reward?: number;
	/** Ce qui se passe quand on fait ce choix, lu avant la scène suivante. Un choix qui décrit une action raconte son résultat. */
	text?: string;
	/** Qui dit `text` (le conteur par défaut). */
	who?: string;
	/** Une rune des veilleurs (SIGILS) dessinée sur le choix : on choisit laquelle tracer, en la comparant au parchemin. */
	rune?: string;
}

/**
 * Une pastille posée sur la carte d'une zone : un personnage à qui parler, un lieu où aller,
 * un objet à examiner, une sortie. C'est un choix comme les autres, placé sur l'image.
 * Sans `to`, on reste où l'on est (le geste se raconte sur place).
 */
export interface MapPin extends Choice {
	/** Identifiant stable (sert à `once` : une pastille prise disparaît). */
	id: string;
	kind: 'perso' | 'lieu' | 'objet' | 'sortie';
	/** Centre de la pastille, en % de la largeur et de la hauteur de l'image. */
	x: number;
	y: number;
	/** Personnage dont la pastille montre le visage (kind « perso »). */
	npc?: string;
	/** Un simple repère (plus loin sur le chemin) : il montre où l'on va, et où l'on est arrivé, mais ne se clique pas. */
	marker?: true;
}

/** La carte d'une zone (ou de plusieurs zones voisines) : un décor vide, et les pastilles posées dessus. */
export interface ZoneMap {
	/** Image du catalogue de médias (décor sans personnages). */
	image: string;
	title: string;
	pins: MapPin[];
	/**
	 * Scènes où l'on peut se servir de la carte (par défaut : toutes celles de la zone). Pour un voyage (le Bois-Noir),
	 * on choisit son chemin à l'orée ; ensuite, la petite carte montre seulement où l'on en est.
	 */
	openAt?: string[];
}

/** Un mal qui ronge un héros : il perd des PV au début de ses tours. */
export interface Affliction {
	/** « brûlure », « poison », « froid de brume »… */
	name: string;
	/** PV perdus au début de chacun de ses tours. */
	damage: number;
	turns: number;
	/** Probabilité que le coup le transmette (1 par défaut). */
	chance?: number;
}

/** Une créature d'un groupe. Ce qui n'est pas précisé vient de `CombatDef.enemy`. */
/**
 * Un sort de monstre. Il s'annonce un tour à l'avance (la créature le prépare, sans attaquer) : le groupe a un tour
 * pour réagir (bâillonner, assommer, endormir la créature, ou sortir de la zone). Puis il part, à la place de son attaque.
 */
export interface FoeSpell {
	id: string;
	name: string;
	icon: string;
	/** Endormir un héros, le frapper de loin, souffler sur une zone (la cible et ses voisins), encourager les autres. */
	kind: 'sleep' | 'bolt' | 'blast' | 'rally';
	/** Ce qu'on voit pendant la préparation (« prend une grande inspiration… »). */
	prepare: string;
	/** Force du sort (bolt, blast), comme `damage` d'une créature : elle lance `damage + 1` dés. Pour rally : dés en plus au prochain coup de chaque créature. */
	damage?: number;
	afflict?: Affliction;
	/** Portée en cases (pour viser au moment de préparer). */
	range: number;
	/** Délai : 1 tour sur `every`. */
	every: number;
}

export interface FoeDef {
	name: string;
	hearts: number;
	image?: string;
	/** Force de ses coups : elle lance `damage + 1` dés 💀 (ou `dice`, pour forcer). */
	damage?: number;
	dice?: number;
	/** Dés de défense 🌑 (sinon : selon la difficulté). */
	defense?: number;
	afflict?: Affliction;
	move?: number;
	range?: number;
	/** Coup balayé : frappe aussi les autres héros collés à elle. */
	cleave?: boolean;
	/** Attaques par tour (1 par défaut). */
	attacks?: number;
	/** Chance (0-1) qu'un coup qui porte assomme le héros : il passe son prochain tour. */
	stun?: number;
	/** Son sort (un seul par créature). */
	spell?: FoeSpell;
	/** Résistance aux sorts 🔮 : dégâts magiques en moins à chaque sort (sinon : 1 si difficile). */
	resist?: number;
}

export interface CombatDef {
	enemy: {
		name: string;
		/** Nombre de coups à porter pour gagner. */
		hearts: number;
		difficulty: Difficulty;
		/** Force de ses coups : il lance `damage + 1` dés 💀 (ou `dice`, pour forcer). */
		damage: number;
		dice?: number;
		/** Dés de défense 🌑 (sinon : 1, 2 si difficile, +1 pour un monstre seul). */
		defense?: number;
		/** Son attaque, racontée à son tour (« Coup de griffes de braise ! »). */
		attack?: string;
		/** Créature de brume : le pouvoir du mage fait double effet. */
		brume?: boolean;
		image?: string;
		/** Mal laissé par ses coups (brûlure, poison…) : le barde peut l'enlever. */
		afflict?: Affliction;
		/** Cases parcourues par tour (2 par défaut) et portée de ses coups (1 = au contact). */
		move?: number;
		range?: number;
		/** Coup balayé (les gros monstres) : sa griffe frappe aussi les autres héros collés à elle. */
		cleave?: boolean;
		/** Attaques par tour (1 par défaut) : le Loup frappe deux fois. */
		attacks?: number;
		/** Gros coup : chance (0-1) qu'un coup qui porte assomme le héros, qui passe son prochain tour. */
		stun?: number;
		/** Son sort (une créature seule ; dans une bande, sur la créature de `foes`). */
		spell?: FoeSpell;
		/** Résistance aux sorts 🔮 : dégâts magiques en moins à chaque sort (sinon : 1 si difficile, 0 sinon). */
		resist?: number;
	};
	/**
	 * Plusieurs créatures, chacune avec ses cœurs (sinon une seule : `enemy`).
	 * `enemy` garde alors le nom du groupe, la difficulté, l'attaque racontée et les valeurs par défaut.
	 * La liste est écrite pour une table de 6 : avec moins de héros, on n'en garde que les premières
	 * (4 sur 6 à 4 héros, 2 sur 6 à 2 héros) ; mettre les plus importantes en tête.
	 */
	foes?: FoeDef[];
	victory: Outcome;
	defeat: Outcome;
	talk?: { label: string; stat: StatKey; difficulty: Difficulty; outcome: Outcome };
	flee?: { label: string; stat: StatKey; difficulty: Difficulty; outcome: Outcome };
}

/** Références vers le catalogue de médias de la campagne (ou le catalogue commun). */
export interface MediaRef {
	image?: string;
	/** Le gros plan sur le personnage à qui l'on parle (l'image large tant qu'il n'est pas généré). */
	closeup?: string;
	video?: string;
	music?: string;
	/** La musique démarre dès l'entrée en scène (sinon elle attend un peu : voir lib/audio.ts). */
	musicNow?: boolean;
	ambience?: string;
	/** Bruitages joués à l'entrée de la scène. */
	sfx?: string[];
}

export interface Scene {
	id: string;
	title: string;
	chapter: number;
	zone: string;
	/** Scène « pivot » : on y revient toujours, l'excursion repart à zéro. */
	hub?: boolean;
	/**
	 * `false` : pas de carte ici, il faut choisir (un dilemme, un rappel, le fond du puits).
	 * Sinon, dans une zone qui a une carte, « Voir la carte » arrive à la fin du récit.
	 */
	map?: false;
	/** Une scène de rappel ne déclenche jamais un autre rappel. */
	noRecall?: boolean;
	media?: MediaRef;
	lines: Line[];
	onEnter?: Effect[];
	choices?: Choice[];
	/** Un mini-jeu à résoudre (il remplace les choix, qu'on peut garder en plus pour partir). */
	puzzle?: PuzzleDef;
	combat?: CombatDef;
	/** Objets du sac qui servent ici (clé : objet). Jamais proposés en choix : il faut y penser. */
	uses?: Record<string, Act>;
	/** Talents de classe qui servent ici (l'oreille du barde, l'œil du rôdeur, la magie du mage…). */
	talents?: Partial<Record<ClassId, Act>>;
	/** Une échoppe : ce qu'on peut acheter ici, et à quel prix. */
	shop?: { items: { id: string; price: number; if?: Cond[]; effects?: Effect[] }[] };
	/** Tableau des missions : les choix s'affichent en papiers épinglés (avec `reward`). */
	board?: { title: string };
	/** Une pièce à fouiller. */
	search?: SearchDef;
	ending?: { title: string; text: string; unlock?: string };
	/**
	 * Lieu « autour » de la scène : ses choix sont proposés en plus de ceux de la scène
	 * (sauf ceux qui ramènent ici). Ex. après avoir parlé à Berthe, on peut aller voir Ossian
	 * ou sortir, sans repasser par la salle commune.
	 */
	next?: string;
	/**
	 * Lieu physique de la scène (voir Campaign.places) : la salle commune, l'écurie, le grenier…
	 * Plusieurs scènes partagent un lieu (une conversation). Par défaut : la zone.
	 */
	place?: string;
	/** `false` : la scène raconte elle-même comment on y arrive (réveil, départ…) ; pas de phrase de trajet. */
	transition?: false;
	/** Aiguillage à l'entrée : la première règle vraie envoie vers une autre scène. */
	redirects?: { if: Cond[]; to: string }[];
	/** Note d'écriture pour toi (non affichée en jeu). */
	note?: string;
}

/**
 * Une zone peut avoir une « laisse » : après `leash` scènes loin du pivot,
 * le moteur déclenche un événement de rappel (tempête, loups…) qui ramène au pivot.
 * La laisse saute quand le drapeau `leashUntil` est posé (le scénario avance).
 */
export interface Zone {
	id: string;
	name: string;
	leash?: number;
	leashUntil?: string;
	recalls?: string[];
	/** Carte de la zone (clé de Campaign.zoneMaps) ; plusieurs zones voisines peuvent partager la même. */
	map?: string;
}

/** Un lieu physique : ce qu'on dit en y arrivant et en le quittant. */
export interface Place {
	name: string;
	/** Lue en arrivant, selon le lieu d'où l'on vient (`>` : depuis une autre zone ; `*` : tous les autres ; '' : rien à dire). */
	arrive?: Record<string, string>;
	/** Lue en quittant ce lieu, selon la destination (`>` : vers une autre zone ; `*` : toutes les autres ; '' : rien à dire). */
	leave?: Record<string, string>;
}

export interface Npc {
	id: string;
	name: string;
	role: string;
	color: string;
	/** Réglages de la voix de secours du navigateur. */
	voice: { pitch: number; rate: number; gender: 'f' | 'm' };
	/** Fiche de casting pour générer la vraie voix (âge, timbre, accent, jeu). */
	casting?: string;
	portrait?: string;
}

export interface Item {
	id: string;
	name: string;
	description: string;
	/** Objet consommable utilisable depuis le sac. */
	use?: { label: string; heal: number; target: 'one' | 'all' };
	/** Un objet qui compte vraiment : il apparaît en grand à l'écran, comme un trophée gagné. */
	trophy?: boolean;
	/** Son emblème (un emoji), et son image dans le catalogue des médias. */
	icon?: string;
	image?: string;
}

export interface Quest {
	id: string;
	title: string;
	kind: 'principale' | 'secondaire';
	description: string;
	xp: number;
	/**
	 * Les étapes, cochées dans le journal. Chacune dit un BUT, jamais la solution
	 * (« Trouver un moyen de descendre au fond du puits », pas « Utiliser la corde ») : on comprend quoi faire, on réfléchit au comment.
	 */
	steps?: QuestStep[];
	/** Qui la confie (un PNJ) et ce qu'elle rapporte : une mission du tableau. */
	giver?: string;
	reward?: number;
	/**
	 * La récompense est perdue après une bêtise (le drapeau `flag` posé) : le journal dit pourquoi (`text`) à la place
	 * des pièces. Ce sont les scènes de fin de mission qui ne paient pas (ou paient quand même, si on s'est racheté).
	 */
	rewardLost?: { flag: string; text: string };
	/** Une mission qu'on peut refaire (le tableau en redemande toujours). */
	repeatable?: boolean;
}

export interface QuestStep {
	text: string;
	/** L'étape est faite quand… (avec `count`, elle l'est aussi quand le compte est atteint). */
	done?: Cond[];
	/** Elle n'apparaît qu'une fois que… (ex. « Ramener le chat », une fois le chat trouvé). */
	if?: Cond[];
	/** Un compteur affiché « 1 / 2 » : les indices de la liste déjà trouvés. */
	count?: { clues: string[]; need: number };
}

/** Un indice du journal. */
export interface ClueDef {
	title: string;
	text: string;
	/** Ce qu'il ouvre ailleurs (« Tilo en sait plus : allez lui parler »), barré une fois fait. */
	then?: { text: string; done: Cond[] };
}

export type MediaType = 'image' | 'video' | 'music' | 'ambience' | 'sfx';

export interface MediaAsset {
	id: string;
	type: MediaType;
	title: string;
	/** Prompt spécifique (le guide de style de la campagne s'y ajoute à l'export). */
	prompt: string;
	/** Version anglaise complète, utilisée par `npm run voix -- son` (les générateurs de sons comprennent mieux l'anglais). */
	promptEn?: string;
	/** Images : où placer les éléments importants (calé sur les lumières vivantes posées sur l'image). */
	composition?: string;
	notes?: string;
}

/**
 * Lumière vivante posée sur une image (components/LightLayer.tsx).
 * x, y : position du foyer en % de l'image ; size : rayon en fraction de la largeur ; intensity : 0 à 1,5.
 */
export interface Light {
	/** « pluie » : des gouttes qui tombent sur toute l'image (intensity : densité, x : vent en degrés). */
	/** « yeux » : une paire d'yeux qui clignent et se déplacent parfois ; « flaque » : des ronds dans l'eau (size : largeur de la flaque). */
	/** « aura » : une fumée magique (PixiJS) qui suinte autour d'une ellipse du décor (size : demi-largeur, ry : demi-hauteur, en fraction de la largeur de l'image). */
	kind: 'feu' | 'lanterne' | 'bougie' | 'magie' | 'brume' | 'eclair' | 'pluie' | 'yeux' | 'flaque' | 'aura';
	x?: number;
	y?: number;
	size?: number;
	ry?: number;
	/** « aura » : le contour exact de la forme, détouré dans l'image (URL d'un champ de distance, scripts/masque-aura.py). */
	mask?: string;
	intensity?: number;
	/** Couleur « r,g,b » (sinon celle du type). */
	color?: string;
}

export interface StyleGuide {
	image: string;
	video: string;
	music: string;
	ambience: string;
	sfx: string;
}

export type Unlock =
	| { type: 'default' }
	| { type: 'code'; codes: string[] }
	| { type: 'after'; campaign: string; codes?: string[] };

export interface Campaign {
	id: string;
	title: string;
	subtitle: string;
	pitch: string;
	age: string;
	duration: string;
	/** false : campagne annoncée mais pas encore écrite. */
	playable: boolean;
	unlock: Unlock;
	cover: string;
	startScene: string;
	startGold: number;
	/** Le sac de départ du groupe (objet → quantité) : corde, briquet, craie… */
	startItems?: Record<string, number>;
	/** Les indices qu'on peut apprendre (notés dans le journal). */
	clues?: Record<string, ClueDef>;
	chapters: { n: number; title: string }[];
	zones: Record<string, Zone>;
	/**
	 * Phrases de transition entre zones, clé « depart>arrivee » (ex. 'auberge>village').
	 * Lues quand le groupe change de zone sans que le choix raconte déjà le trajet.
	 */
	transitions?: Record<string, string>;
	/** Lieux physiques (arrivée, sortie). */
	places?: Record<string, Place>;
	/** Cartes de zone (voir Zone.map) : on y choisit où aller et à qui parler. */
	zoneMaps?: Record<string, ZoneMap>;
	npcs: Record<string, Npc>;
	items: Record<string, Item>;
	quests: Record<string, Quest>;
	scenes: Record<string, Scene>;
	media: MediaAsset[];
	/** Lumières vivantes par image (clé : identifiant de l'image). À ajuster quand l'illustration existe. */
	lights?: Record<string, Light[]>;
	/** Carte du monde (écran de chargement au début de l'aventure) : son image, et la position de chaque zone en %. */
	map?: { image: string; zones: Record<string, [number, number]> };
	style: StyleGuide;
}

/* ------------------------------------------------------------------ */
/* État de partie                                                      */
/* ------------------------------------------------------------------ */

/** Une créature pendant le combat. */
export interface FoeState {
	id: string;
	name: string;
	hp: number;
	maxHp: number;
	image?: string;
	/** Dés 💀 de ses coups, dés 🌑 de sa défense. */
	dice: number;
	defense: number;
	afflict?: Affliction;
	move: number;
	range: number;
	cleave?: boolean;
	attacks?: number;
	stun?: number;
	/** Plafond d'un coup (la moitié des PV d'un héros moyen du groupe) : personne n'est mis KO d'un seul coup. */
	maxHit?: number;
	spell?: FoeSpell;
	/** Dés 💀 de son sort (trait ou souffle). */
	spellDice?: number;
	/** Tour à partir duquel son sort est de nouveau prêt. */
	spellReady?: number;
	/** Le sort qu'elle prépare : il part à son prochain tour (la cible, et la zone pour un souffle). */
	charging?: { heroId?: string; zone?: Hex[] };
	/** Cri de ralliement : dés en plus à son prochain coup. */
	rallied?: number;
	/** Menace de chaque héros sur elle : elle attaque celui qui l'énerve le plus (parmi ceux qu'elle peut atteindre). */
	threat?: Record<string, number>;
	/** Tours qu'elle doit encore passer : sonnée, prise au piège, folle. */
	stunned?: number;
	stunKind?: StunKind;
	/** Le boss se reprend : on ne peut plus l'immobiliser jusqu'à ce tour (compris). */
	steady?: number;
	/** Poison (🧪 du rôdeur) : tours restants, 1 PV perdu à chacun de ses tours. */
	poison?: number;
	/** Provocation : elle doit attaquer ce héros à son prochain tour. */
	taunt?: string;
	/** Résistance aux sorts 🔮 : dégâts magiques en moins à chaque sort. */
	resist?: number;
}

export type StunKind = 'assomme' | 'piege' | 'folie';

/** Ce qui arrive à un héros pendant le combat. */
export interface HeroCombatState {
	/** Bouclier : de lune (barde) ou trop-plein de PV du Cœur-sauvage ; absorbe les prochains dégâts. */
	shield?: number;
	/** Assommé par un gros coup : il passe son prochain tour. */
	stunned?: boolean;
	afflict?: Affliction;
	/** Rage de vivre (🔥 en défense du Cœur-sauvage) : faces 💥 changées en ❤️ à sa prochaine attaque (3 au plus). */
	rage?: number;
	/** Chanson de bravoure : dés en plus à sa prochaine attaque. */
	inspired?: number;
	/** Provocation : dés de défense en plus jusqu'à son prochain tour. */
	guard?: number;
	/** Jauge de Revanche du guerrier (💢) : un point par ⭐ de défense ; une Revanche en dépense 3. */
	grudge?: number;
	/** Intervention : le guerrier prend à sa place les coups destinés à ce compagnon, jusqu'à son prochain tour. */
	covering?: string;
}

export interface CombatState {
	foes: FoeState[];
	/** Index du héros dont c'est le tour dans le groupe. */
	actor: number;
	round: number;
	/** Ordre de jeu tiré à l'initiative : identifiants des héros, et 'enemy' pour les monstres. */
	order: string[];
	/** Position actuelle dans l'ordre de jeu. */
	turn: number;
	/** Jets d'initiative (dé + bonus), pour les afficher. */
	initiative: Record<string, { die: number; bonus: number; total: number }>;
	/** Délais de récupération : pour chaque héros, le tour (round) où chaque compétence redevient utilisable. */
	ready: Record<string, Record<string, number>>;
	heroes: Record<string, HeroCombatState>;
	/** Position de chacun sur le plateau (héros et créatures). */
	pos: Record<string, Hex>;
	/** Le héros dont c'est le tour s'est déjà déplacé. */
	moved: boolean;
	/** 'hero' : un héros joue. 'intent' : vieilles parties seulement (les créatures attendaient avant de frapper). */
	phase: 'hero' | 'intent';
	/** Ce que chaque créature va faire à son tour. */
	intents: Intent[];
	/** Exécution : la Double attaque a achevé sa cible, le héros peut se replacer et frapper encore (`left` fois). */
	frenzy?: { heroId: string; ability: string; left: number };
}

/** Ce qu'une créature s'apprête à faire : aller frapper tel héros. */
export interface Intent {
	foeId: string;
	heroId: string;
	/** La plus forte menace, la plus proche, ou un sort (préparé ou lancé). */
	why: 'threat' | 'near' | 'spell';
}

export interface LogEntry {
	turn: number;
	kind: 'scene' | 'roll' | 'effect' | 'combat' | 'quest';
	text: string;
}

export interface GameState {
	version: 1;
	campaignId: string;
	sceneId: string;
	turn: number;
	flags: string[];
	visited: string[];
	quests: Record<string, QuestStatus>;
	bag: Record<string, number>;
	gold: number;
	/** Excursion en cours : scènes enchaînées loin du pivot (au total, et dans la zone actuelle). */
	excursion: { total: number; zone: string; steps: number };
	/** Index du porte-parole qui choisit pour le groupe. */
	spokes: number;
	combat: CombatState | null;
	/** La scène actuelle vient d'être découverte (pour les répliques de première visite). */
	firstVisit: boolean;
	/** Personnages déjà rencontrés (qui ont parlé au groupe), dans les scènes précédentes. Tenu par le moteur. */
	met?: string[];
	/** Empreintes des répliques déjà entendues : on ne relit pas automatiquement ce qui a été lu. */
	heard?: string[];
	/** Mini-jeux : nombre d'essais ratés par scène (pour dévoiler les indices). */
	puzzleTries?: Record<string, number>;
	/** Essais ratés par scène (objet ou talent sans effet, retour sans avancer) : pour l'indice de secours. */
	tries?: Record<string, number>;
	/** Indices appris (campaign.clues). */
	clues?: string[];
	/** Identifiant de la « manche » : change quand on recommence, pour qu'un vieil onglet ne l'écrase pas. */
	run?: string;
	log: LogEntry[];
	ended: boolean;
}

export interface Game {
	state: GameState;
	party: Character[];
}

export type GameEvent =
	/** `quest` : une quête qui commence ou se termine (annoncée en grand, avec « Voir le journal »). */
	| { kind: 'toast'; text: string; tone: 'good' | 'bad' | 'info'; quest?: string }
	/** Un objet-trophée gagné : il apparaît en grand à l'écran. */
	/** Un objet trouvé (rangé dans le sac) : il surgit à l'écran puis file jusqu'au sac. */
	| { kind: 'item-found'; itemId: string; qty: number }
	/** Un essai raté de mini-jeu : combien de pièces sont à la bonne place. */
	/** Un essai raté : `right` sur `total` justes (pièces bien placées, pas du bon chemin, traits) ; `extra` : traits en trop. */
	| { kind: 'puzzle-wrong'; right: number; total: number; extra?: number }
	| { kind: 'sfx'; id: string }
	/** Une rune tracée sur la scène, bonne ou ratée (effet `rune`). */
	| { kind: 'rune'; rune: string; ok: boolean; sigil?: string }
	/** Phrase de résultat (après un dé) lue en tête de la scène suivante. */
	| { kind: 'narration'; text: string; who?: string }
	/** Un coup en combat, pour l'animer : l'ennemi touché (carte qui tremble, cœur barré) ou un héros blessé. */
	/** Un héros touche une créature (PV perdus ; `heal` : PV repris par le Cœur-sauvage). */
	| { kind: 'hit'; heroId: string; foeId: string; amount: number; spell?: boolean }
	/** Un héros rate son action (aucun coup ne porte). */
	| { kind: 'miss'; heroId: string }
	/**
	 * Une compétence part (pour les effets visuels) : qui, laquelle, vers qui, et si elle réussit.
	 * `rolls` : les dés lancés, pour chaque cible (attaque du héros, défense de la créature) ; pour le barde, ses dés de chant.
	 */
	| { kind: 'ability'; heroId: string; ability: string; foeIds: string[]; allyId?: string; success: boolean; rolls?: { targetId?: string; attack: DiceRoll; defense?: DiceRoll }[] }
	/** Fin du combat (victoire, défaite, paix ou fuite), avec le plateau tel qu'il était au dernier coup. */
	| { kind: 'combat-end'; result: 'victory' | 'defeat' | 'peace' | 'escape'; name: string; combat: CombatState }
	/** Début du tour des monstres (l'attaque du groupe, racontée par le conteur). */
	| { kind: 'enemy-turn'; name: string; attack: string }
	/** Une créature attaque un héros : ses dés 💀, la défense du héros, ce qui passe. */
	| {
			kind: 'foe-attack';
			foeId: string;
			name: string;
			heroId: string;
			/** PV perdus. */
			amount: number;
			/** Encaissé par le bouclier (de lune, ou trop-plein du Cœur-sauvage). */
			shielded: number;
			attack?: DiceRoll;
			defense?: DiceRoll;
			/** Mal transmis (brûlure…). */
			afflict?: string;
			/** Coup balayé : ce héros était collé à la créature, à côté de sa cible. */
			cleave?: boolean;
			/** Intervention : le coup visait ce compagnon, le guerrier (`heroId`) l'a pris à sa place. */
			coverFor?: string;
			/** Gros coup : le héros est assommé (ou endormi, par un sort). */
			stunned?: boolean;
			/** Un sort, pas un coup (son nom). */
			spell?: string;
			/** 🔥 en défense : le Cœur-sauvage enrage (sa réserve de rage après ce coup). */
			rage?: number;
			/** 🎵 en défense : le barde soigne ce compagnon de `songHeal` PV. */
			songTarget?: string;
			songHeal?: number;
	  }
	/** Un héros assommé passe son tour. */
	| { kind: 'hero-skip'; heroId: string }
	/** Une créature prépare son sort (il partira à son prochain tour). */
	| { kind: 'foe-charge'; foeId: string; name: string; spell: string; icon: string; text: string; zone?: Hex[] }
	/** Elle le lance. */
	| { kind: 'foe-cast'; foeId: string; name: string; spell: string; icon: string; spellKind: FoeSpell['kind'] }
	/** Le sort ne part pas : elle a été immobilisée pendant qu'elle le préparait. */
	| { kind: 'foe-fizzle'; foeId: string; name: string; spell: string }
	/** Riposte à l'arc : chaque 🏹 de défense du rôdeur renvoie une flèche (1 dégât). */
	| { kind: 'riposte'; heroId: string; foeId: string; name: string; amount: number; dead: boolean }
	/** Écho du mage : la rune rebondit de `fromId` sur `foeId`. */
	| { kind: 'echo'; heroId: string; fromId: string; foeId: string; name: string; amount: number; dead: boolean }
	/** Une créature se met à en vouloir à ce héros (il lui a pris la menace) : bulle d'alerte façon BD. */
	| { kind: 'aggro'; heroId: string; foeIds: string[] }
	/** Une créature passe son tour (sonnée, prise au piège, folle). */
	| { kind: 'foe-skip'; foeId: string; name: string; reason: StunKind }
	/** Le poison ronge une créature (🧪 du rôdeur). */
	| { kind: 'foe-poison'; foeId: string; name: string; amount: number; dead: boolean }
	/** Un état posé sur une créature par un héros (ou raté). */
	| { kind: 'foe-status'; foeId: string; heroId: string; what: StunKind | 'empoisonne' | 'provoque'; failed?: boolean }
	/** Un mal ronge un héros au début de son tour. */
	| { kind: 'affliction'; heroId: string; name: string; amount: number; shielded?: number }
	/** Le héros KO se relève à la fin du combat. */
	| { kind: 'wake'; heroId: string }
	/** Déplacements sur le plateau. */
	| { kind: 'hero-move'; heroId: string; from: Hex; to: Hex }
	| { kind: 'foe-move'; foeId: string; from: Hex; to: Hex }
	/** Ordre de jeu tiré au début du combat. */
	| { kind: 'initiative'; order: { id: string; name: string; die: number; bonus: number; total: number }[] }
	/** Soutien : soigner, bouclier, chanson. `targetIds` + `label` : un effet sur plusieurs héros, raconté à part. */
	| { kind: 'support'; heroId: string; what: 'heal' | 'shield' | 'inspire' | 'guard' | 'purge'; targetId?: string; targetIds?: string[]; amount?: number; label?: string }
	/** Un effet se déclenche (bulle de BD) : Exécution… */
	| { kind: 'proc'; heroId: string; name: string; icon: string; foeId?: string }
	/** Début du tour d'un héros (bandeau « Au tour de… »). */
	| { kind: 'turn'; heroId: string };

export interface StepResult extends Game {
	events: GameEvent[];
	/** Répliques entendues pour la première fois dans cette étape (empreintes voiceHash). */
	fresh?: string[];
}
