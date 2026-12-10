import type { Character, ClassId, Difficulty, Gender, StatKey, Stats, StunKind } from './types';

/**
 * Règles « Valombre » pensées pour une première initiation :
 * - 6 caractéristiques, tirées chacune avec 1 dé à 6 faces (un 1 compte comme 2) ;
 * - +1 dans la caractéristique favorite de la classe ;
 * - un test = 1 dé + la caractéristique, à comparer à la difficulté ;
 * - un 6 naturel réussit toujours (« coup de chance ! ») ;
 * - les PV dépendent de l'Endurance ; l'armure prend les coups avant les PV (réparée à chaque combat) ;
 * - personne ne meurt : à 0 PV, un héros est épuisé jusqu'au prochain soin.
 */

export const STATS: { key: StatKey; label: string; short: string; hint: string }[] = [
	{ key: 'force', label: 'Force', short: 'FOR', hint: 'Soulever, frapper fort, grimper à la corde.' },
	{ key: 'agilite', label: 'Agilité', short: 'AGI', hint: 'Courir, se cacher, viser, sauter.' },
	{ key: 'endurance', label: 'Endurance', short: 'END', hint: 'Encaisser les coups, résister au froid : donne les points de vie.' },
	{ key: 'esprit', label: 'Esprit', short: 'ESP', hint: 'Observer, réfléchir, lancer un sort.' },
	{ key: 'charme', label: 'Charme', short: 'CHA', hint: 'Convaincre, rassurer, amadouer une bête.' },
	{ key: 'initiative', label: 'Initiative', short: 'INI', hint: 'Réagir le premier : en combat, décide qui joue avant les autres.' },
];

export const STAT_LABEL: Record<StatKey, string> = {
	force: 'Force',
	agilite: 'Agilité',
	endurance: 'Endurance',
	esprit: 'Esprit',
	charme: 'Charme',
	initiative: 'Initiative',
};

export const DIFFICULTY: Record<Difficulty, { label: string; target: number }> = {
	facile: { label: 'Facile', target: 5 },
	moyen: { label: 'Moyen', target: 7 },
	difficile: { label: 'Difficile', target: 9 },
};

/* ------------------------------------------------------------------ */
/* Les dés de combat                                                    */
/* ------------------------------------------------------------------ */

/**
 * Les faces des dés de combat. En combat, plus de caractéristique : chaque classe a ses dés à elle
 * (un d'attaque, un de défense), et on compte les symboles.
 * - 💥 touche · ❤️ touche + 1 PV pour le Cœur-sauvage · 🧪 (attaque du rôdeur) touche + poison ;
 * - ✨ touche (ou soigne, ou pare) + un dé bonus, lumineux (le bonus, lui, n'en relance pas d'autre) ;
 * - 🎵 soigne 1 PV (barde) ; en défense, pare + 1 PV au compagnon le plus blessé ;
 * - ⭐ (attaque du guerrier) touche + assomme · ⭐ (défense du guerrier) pare + 1 💢 dans sa jauge de Revanche ;
 * - 🛡️ pare un coup ;
 * - 🏹 (défense du rôdeur) pare + une flèche : 1 dégât à l'attaquant, même de loin ;
 * - 🔥 (défense du Cœur-sauvage) pare + rage de vivre : à sa prochaine attaque, une de ses 3 faces 💥 devient ❤️ ;
 * - 💀 coup de monstre · 🌑 parade de monstre · ⬜ rien.
 */
export type Face = 'hit' | 'heart' | 'star' | 'venom' | 'magic' | 'note' | 'shield' | 'arrow' | 'rage' | 'skull' | 'dark' | 'blank';

export const FACE_ICON: Record<Face, string> = {
	hit: '💥',
	heart: '❤️',
	star: '⭐',
	venom: '🧪',
	magic: '✨',
	note: '🎵',
	shield: '🛡️',
	arrow: '🏹',
	rage: '🔥',
	skull: '💀',
	dark: '🌑',
	blank: '',
};

export type DieId =
	| 'guerrier-att'
	| 'guerrier-def'
	| 'danseur-att'
	| 'danseur-def'
	| 'rodeur-att'
	| 'rodeur-def'
	| 'mage-att'
	| 'mage-def'
	| 'barde-chant'
	| 'barde-def'
	| 'monstre-att'
	| 'monstre-def';

/** Les 6 faces de chaque dé. */
export const DICE: Record<DieId, Face[]> = {
	'guerrier-att': ['hit', 'hit', 'hit', 'star', 'blank', 'blank'],
	'guerrier-def': ['shield', 'shield', 'star', 'star', 'blank', 'blank'],
	'danseur-att': ['hit', 'hit', 'hit', 'heart', 'blank', 'blank'],
	'danseur-def': ['shield', 'shield', 'rage', 'blank', 'blank', 'blank'],
	'rodeur-att': ['hit', 'hit', 'hit', 'venom', 'blank', 'blank'],
	'rodeur-def': ['shield', 'shield', 'arrow', 'blank', 'blank', 'blank'],
	'mage-att': ['hit', 'hit', 'magic', 'magic', 'magic', 'blank'],
	'mage-def': ['shield', 'shield', 'magic', 'blank', 'blank', 'blank'],
	'barde-chant': ['note', 'magic', 'magic', 'magic', 'blank', 'blank'],
	'barde-def': ['shield', 'shield', 'note', 'blank', 'blank', 'blank'],
	'monstre-att': ['skull', 'skull', 'skull', 'blank', 'blank', 'blank'],
	'monstre-def': ['dark', 'blank', 'blank', 'blank', 'blank', 'blank'],
};

/** Un lancer : les dés, et les dés bonus lumineux nés des ✨. */
export interface DiceRoll {
	die: DieId;
	faces: Face[];
	bonus: Face[];
}

/** Une face au hasard du dé. */
export const rollFace = (die: DieId): Face => DICE[die][Math.floor(Math.random() * 6)];

/** La jauge de Revanche (💢) du guerrier garde au plus 6 points : deux Revanches d'avance. */
export const GRUDGE_MAX = 6;

/** Les ✨ du mage ne font pas de dé bonus : ils font écho (la rune rebondit sur une voisine). */
const ECHO_DICE = new Set<DieId>(['mage-att', 'mage-def']);

/**
 * Lance `n` dés. Chaque ✨ fait apparaître un dé bonus (sauf chez le mage) ; un dé bonus ne relance jamais d'autre bonus.
 * `sure` : la cible prise au piège, tout touche (les faces vides deviennent des coups).
 */
export function rollDice(die: DieId, n: number, sure = false): DiceRoll {
	const faces = Array.from({ length: Math.max(0, n) }, () => rollFace(die)).map((f) => (sure && f === 'blank' ? 'hit' : f));
	const sparks = ECHO_DICE.has(die) ? 0 : faces.filter((f) => f === 'magic').length;
	const bonus = Array.from({ length: sparks }, () => rollFace(die)).map((f) => (sure && f === 'blank' ? 'hit' : f));
	return { die, faces, bonus };
}

/** Toutes les faces d'un lancer, dés bonus compris. */
export const allFaces = (r: DiceRoll) => [...r.faces, ...r.bonus];
/** Les coups qui portent (💥 ❤️ 🧪 ✨, ou 💀 pour un monstre). */
export const hitsOf = (r: DiceRoll) => allFaces(r).filter((f) => f === 'hit' || f === 'heart' || f === 'star' || f === 'venom' || f === 'magic' || f === 'skull').length;
/** Les soins (🎵 ✨ du barde). */
export const notesOf = (r: DiceRoll) => allFaces(r).filter((f) => f === 'note' || f === 'magic').length;
/** Les parades : 🛡️, et les faces spéciales de défense des héros (⭐ 🏹 🔥 ✨ 🎵), ou 🌑 pour un monstre. */
export const blocksOf = (r: DiceRoll) => allFaces(r).filter((f) => f === 'shield' || f === 'star' || f === 'arrow' || f === 'rage' || f === 'magic' || f === 'note' || f === 'dark').length;
export const countFace = (r: DiceRoll, face: Face) => allFaces(r).filter((f) => f === face).length;

/* ------------------------------------------------------------------ */
/* Les compétences                                                      */
/* ------------------------------------------------------------------ */

/** Actions de combat (et faces spéciales, affichées comme des passifs). Chaque classe a les siennes. */
export type AbilityId =
	// Guerrier
	| 'coup-bouclier'
	| 'revanche'
	| 'intervention'
	| 'coup-assommant'
	| 'provocation'
	| 'oeil-pour-oeil'
	// Cœur-sauvage
	| 'double-attaque'
	| 'tourbillon'
	| 'coeur-battant'
	| 'rage'
	// Rôdeur
	| 'tir'
	| 'salve'
	| 'filet'
	| 'plaie-beante'
	| 'riposte-arc'
	// Mage
	| 'projectiles-runes'
	| 'orbe-runique'
	| 'folie-mage'
	| 'echo'
	| 'magie-bonus'
	// Barde
	| 'air-guerison'
	| 'bouclier-lune'
	| 'chanson'
	| 'purete'
	| 'chant-garde';

/** Qui l'action vise : une créature, plusieurs, toutes celles au contact ; un compagnon ; le groupe. */
/** `cell` : une case libre du plateau, collée à un compagnon (l'Intervention). */
export type AbilityTarget = 'foe' | 'foes' | 'all' | 'ally' | 'party' | 'none' | 'cell';

export interface Ability {
	id: AbilityId;
	name: string;
	icon: string;
	text: string;
	/** Une face spéciale de ses dés (pas un bouton) : affichée comme un passif. */
	passive?: boolean;
	target: AbilityTarget;
	/** Portée en cases (1 = au contact). Sans portée : le groupe entier. */
	range?: number;
	/** Zone : la cible et les créatures collées à elle. */
	area?: boolean;
	/** Pour `foes` : nombre maximal de créatures visées. */
	maxTargets?: number;
	/** Pour `ally` : le héros peut se choisir lui-même ; relever un compagnon KO. */
	self?: boolean;
	revive?: boolean;
	/** Dés lancés (par cible pour une attaque) : ses dés d'attaque, ou de chant pour le barde. */
	dice?: number;
	/** Ce que donnent les dés du barde : des PV, ou un bouclier. */
	heal?: boolean;
	shield?: boolean;
	/**
	 * Le socle garanti, avant les dés : soin ou bouclier du barde (chaque 🎵 ou ✨ ajoute 1),
	 * ou dégâts d'un sort du mage (chaque ✨ ou 💥 ajoute 1).
	 */
	base?: number;
	/** Chanson de bravoure : le compagnon lance ces dés en plus à sa prochaine attaque. */
	inspire?: number;
	/** Provocation : les créatures à cette distance doivent attaquer le héros à leur prochain tour ; +1 dé de défense jusque-là. */
	taunt?: number;
	/** Ce qu'elle coûte en 💢 (jauge de Revanche du guerrier) : sans assez de 💢, pas d'utilisation. */
	revenge?: number;
	/** Purge : enlève les maux et réveille les compagnons à cette distance du héros (lui compris). */
	purge?: number;
	/** Le dessin de la face réussie (💥, ou 🎵 du barde) quand on lance les dés de cette compétence ; sinon son icône. */
	face?: string;
	/** La cible passe ses prochains tours (un monstre seul : 1 tour au plus). `needHit` : seulement si un coup porte. */
	stun?: { kind: StunKind; turns: number; needHit?: boolean };
	/** Quand elle achève sa cible : le héros peut se replacer et la relancer (au plus ce nombre de fois par tour). */
	chainOnKill?: number;
	/** Multiplie la menace (Coup de bouclier : la créature ne pense plus qu'à lui). */
	threatMul?: number;
	spell?: boolean;
	/** Balayage : en plus de la cible, jusqu'à `targets` autres créatures collées au héros prennent un coup plus faible (`dice` dés). */
	sweep?: { targets: number; dice: number };
	/** Remplace cette compétence quand elle est prête (la Revanche prend la place du Coup de bouclier). */
	replaces?: AbilityId;
	/** Écho (mage) : chaque ✨ de l'attaque rebondit, 1 dégât sur une créature collée à la cible. */
	echo?: boolean;
	/** Délai : utilisable 1 tour sur `every`. Sans délai : à volonté. */
	every?: number;
}

const A = (a: Ability) => a;

export const ABILITIES: Record<AbilityId, Ability> = {
	/* ---- Guerrier : il encaisse ---- */
	'coup-bouclier': A({
		id: 'coup-bouclier',
		range: 1,
		name: 'Coup de bouclier',
		icon: '🛡️',
		target: 'foe',
		dice: 3,
		threatMul: 2,
		text: '3 dés. Un grand coup de bouclier : la créature, vexée, ne pense plus qu’à toi (menace doublée). Une ⭐ assomme la créature !',
	}),
	revanche: A({
		id: 'revanche',
		range: 1,
		name: 'Revanche',
		icon: '💢',
		face: '⚔️',
		target: 'foe',
		dice: 5,
		revenge: 3,
		sweep: { targets: 2, dice: 3 },
		replaces: 'coup-bouclier',
		threatMul: 2,
		text: 'Avec 3 💢 dans ta jauge, ton Coup de bouclier est porté par la Revanche (il dépense les 3 💢) : 5 dés sur ta cible, et le coup balaie 2 autres créatures collées à toi, 3 dés chacune.',
	}),
	intervention: A({
		id: 'intervention',
		range: 4,
		name: 'Intervention',
		icon: '🦸',
		target: 'cell',
		shield: true,
		base: 2,
		every: 2,
		text: 'Choisis ta case (4 cases au plus), puis le compagnon collé à elle que tu viens protéger : tu y bondis, il reçoit un bouclier de 2, et jusqu’à ton prochain tour, c’est toi qui prends les coups qui lui sont destinés.',
	}),
	provocation: A({
		id: 'provocation',
		name: 'Provocation',
		icon: '📣',
		target: 'none',
		taunt: 3,
		every: 3,
		text: '« Hé, par ici ! » Toutes les créatures à 3 cases ou moins doivent t’attaquer à leur prochain tour, et tu lances 1 dé de défense de plus jusqu’à ton prochain tour. Qu’elles viennent !',
	}),
	'oeil-pour-oeil': A({
		id: 'oeil-pour-oeil',
		name: 'Rancune',
		icon: '💢',
		passive: true,
		target: 'none',
		text: 'Sur tes dés de défense, chaque ⭐ pare un coup ET met un 💢 dans ta jauge. La jauge garde tout : tu la vides avec ta Revanche.',
	}),
	'coup-assommant': A({
		id: 'coup-assommant',
		name: 'Coup assommant',
		icon: '⭐',
		passive: true,
		target: 'none',
		text: 'Sur tes dés d’attaque, une ⭐ touche ET assomme la créature : elle passe son prochain tour (un chef ne se laisse pas assommer deux tours de suite).',
	}),

	/* ---- Cœur-sauvage : deux haches, aucun répit ---- */
	'double-attaque': A({
		id: 'double-attaque',
		range: 1,
		name: 'Double attaque',
		icon: '🪓',
		target: 'foe',
		dice: 4,
		chainOnKill: 2,
		text: '4 dés. Une hache, puis l’autre. Si tu achèves la créature, tu peux te replacer et frapper encore (2 fois de plus au plus par tour).',
	}),
	tourbillon: A({
		id: 'tourbillon',
		range: 1,
		name: 'Tourbillon',
		icon: '🌀',
		target: 'all',
		dice: 4,
		every: 2,
		text: '4 dés sur chaque créature collée à toi : les deux haches tournoient.',
	}),
	'coeur-battant': A({
		id: 'coeur-battant',
		name: 'Cœur battant',
		icon: '❤️',
		passive: true,
		target: 'none',
		text: 'Sur tes dés d’attaque, chaque ❤️ touche ET te rend 1 PV. Au-delà de tes PV max, ça devient un bouclier (3 au plus, il s’efface à la fin du combat).',
	}),
	rage: A({
		id: 'rage',
		name: 'Rage de vivre',
		icon: '🔥',
		passive: true,
		target: 'none',
		text: 'Sur tes dés de défense, chaque 🔥 pare un coup ET, à ta prochaine attaque, change une de tes faces 💥 en ❤️ (3 🔥 : toutes !). Autant de coups, mais bien plus de soins. Plus on te frappe, plus tu tiens debout !',
	}),

	/* ---- Rôdeur : de loin, et ses pièges ---- */
	tir: A({
		id: 'tir',
		range: 5,
		name: 'Flèche',
		icon: '🏹',
		target: 'foe',
		dice: 4,
		text: '4 dés, de loin. Sur une créature immobilisée (gelée, sonnée, folle) : tous tes dés doublent, même ceux de la Chanson du barde, et tout touche !',
	}),
	salve: A({
		id: 'salve',
		range: 5,
		name: 'Salve',
		icon: '🎆',
		face: '🏹',
		target: 'foes',
		maxTargets: 3,
		dice: 2,
		every: 2,
		text: '2 dés sur chacune de 3 créatures à portée (au choix).',
	}),
	filet: A({
		id: 'filet',
		range: 4,
		name: 'Piège glacé',
		icon: '🧊',
		target: 'foe',
		dice: 2,
		stun: { kind: 'piege', turns: 2 },
		every: 3,
		text: '2 dés, et la glace se referme à tous les coups : la créature reste prise dans un bloc de glace pendant 2 tours. Et une créature immobilisée, tu la cribles de flèches !',
	}),
	'plaie-beante': A({
		id: 'plaie-beante',
		name: 'Pointes empoisonnées',
		icon: '🧪',
		passive: true,
		target: 'none',
		text: 'Sur tes dés d’attaque, chaque 🧪 touche ET empoisonne la créature : elle perd 1 PV à chacun de ses 2 prochains tours.',
	}),
	'riposte-arc': A({
		id: 'riposte-arc',
		name: 'Riposte à l’arc',
		icon: '🏹',
		passive: true,
		target: 'none',
		text: 'Sur tes dés de défense, chaque 🏹 pare un coup ET décoche une flèche : 1 dégât à l’attaquant, même de loin.',
	}),

	/* ---- Mage : la magie des runes ---- */
	'projectiles-runes': A({
		id: 'projectiles-runes',
		range: 4,
		name: 'Projectiles runiques',
		icon: '✴️',
		target: 'foe',
		dice: 3,
		base: 1,
		spell: true,
		echo: true,
		text: '1 dégât à coup sûr, puis 3 dés : chaque 💥 ou ✨ en ajoute 1, et chaque ✨ rebondit sur une créature collée à ta cible (Écho). Trois petites runes violettes filent du bout de tes doigts. La magie passe à travers les parades, mais certaines créatures résistent aux sorts 🔮.',
	}),
	'orbe-runique': A({
		id: 'orbe-runique',
		range: 4,
		area: true,
		name: 'Orbe runique',
		icon: '🔮',
		target: 'foe',
		dice: 2,
		base: 1,
		spell: true,
		every: 2,
		text: '1 dégât à coup sûr + 2 dés, sur la créature visée et sur chacune de celles collées à elle : une boule de runes éclate.',
	}),
	'folie-mage': A({
		id: 'folie-mage',
		range: 4,
		name: 'Rune de folie',
		icon: '🌀',
		target: 'foe',
		stun: { kind: 'folie', turns: 2 },
		spell: true,
		every: 3,
		text: 'Sans dé : la créature perd la tête et tourne en rond pendant 2 tours (1 seul pour un gros monstre seul).',
	}),
	echo: A({
		id: 'echo',
		name: 'Écho',
		icon: '✨',
		passive: true,
		target: 'none',
		text: 'Sur tes Projectiles runiques, chaque ✨ touche ET fait rebondir la rune : 1 dégât de plus sur une créature collée à ta cible. En défense, ✨ pare.',
	}),

	/* ---- Barde : il soigne et protège ---- */
	'magie-bonus': A({
		id: 'magie-bonus',
		name: 'Magie bonus',
		icon: '✨',
		passive: true,
		target: 'none',
		text: 'Sur tes dés de chant, chaque ✨ soigne ET fait apparaître un dé bonus, lumineux. Un dé bonus ne fait pas apparaître d’autre dé.',
	}),
	'air-guerison': A({
		id: 'air-guerison',
		range: 4,
		name: 'Air de guérison',
		icon: '💚',
		target: 'ally',
		self: true,
		revive: true,
		dice: 3,
		base: 3,
		heal: true,
		spell: true,
		text: '3 PV à coup sûr, à un compagnon ou à toi, puis 3 dés : chaque 🎵 ou ✨ rend 1 PV de plus, et chaque ✨ fait apparaître un dé bonus. Il relève même un compagnon KO !',
	}),
	'bouclier-lune': A({
		id: 'bouclier-lune',
		range: 4,
		name: 'Bouclier de lune',
		icon: '🌕',
		target: 'ally',
		self: true,
		dice: 2,
		base: 2,
		shield: true,
		spell: true,
		every: 2,
		text: 'Une bulle argentée qui absorbe 2 dégâts à coup sûr, puis 2 dés : chaque 🎵 ou ✨ en absorbe 1 de plus (même le poison ou le froid).',
	}),
	chanson: A({
		id: 'chanson',
		range: 4,
		name: 'Chanson de bravoure',
		icon: '🎶',
		target: 'ally',
		inspire: 2,
		spell: true,
		every: 2,
		text: 'Un air héroïque pour un compagnon : il lance 2 dés de plus à sa prochaine attaque.',
	}),
	purete: A({
		id: 'purete',
		name: 'Chant de pureté',
		icon: '🕊️',
		target: 'none',
		purge: 3,
		spell: true,
		every: 3,
		text: 'Un chant clair comme l’eau : tous les compagnons à 3 cases ou moins (toi compris) sont libérés de leurs maux (brûlure, froid, poison…) et se réveillent s’ils étaient assommés ou endormis.',
	}),
	'chant-garde': A({
		id: 'chant-garde',
		name: 'Chant de garde',
		icon: '🎵',
		passive: true,
		target: 'none',
		text: 'Sur tes dés de défense, chaque 🎵 pare un coup ET rend 1 PV au compagnon le plus blessé.',
	}),
};

/** Le délai d'une compétence, en texte : « 1 tour sur 3 ». */
export const everyText = (ab: Ability) => (ab.every ? `1 tour sur ${ab.every}` : '');

export interface ClassDef {
	id: ClassId;
	name: string;
	/** Nom accordé : héroïne (f) ou héros (m). */
	names: Record<Gender, string>;
	tagline: string;
	/** Caractéristique principale (affichage, et les tests de l'histoire). */
	stat: StatKey;
	/** Bonus de classe ajoutés aux dés de création. */
	bonus: Partial<Stats>;
	/** Points de vie : fixés par la classe. */
	pv: number;
	/** Ses dés : d'attaque (de chant pour le barde) et de défense, et combien de dés de défense il lance. */
	attackDie: DieId;
	defenseDie: DieId;
	defense: number;
	/** Menace : ce qu'il fait énerve les monstres davantage. */
	threat?: number;
	/** Ordre de jeu : bonus ajouté au dé d'initiative. */
	speed: number;
	/** Points de mouvement : cases parcourues par tour. */
	move: number;
	/** Actions en combat (et faces spéciales de ses dés). */
	abilities: AbilityId[];
	/** Pouvoir hors combat, rechargé au repos. */
	power: { name: string; text: string };
	kit: string[];
}

/**
 * Les talents de classe, hors combat (bouton ✋ dans une scène) : ce que chacun sait faire mieux que les autres.
 * Une scène dit ce qu'ils débloquent (scene.talents) ; ailleurs, une petite phrase drôle (`nothing`).
 */
export const TALENTS: Record<ClassId, { name: string; icon: string; text: string; nothing: string }> = {
	guerrier: { name: 'Force', icon: '💪', text: 'pousser, soulever, enfoncer, briser', nothing: 'cherche quelque chose à pousser ou à briser… rien à faire ici.' },
	danseur: { name: 'Instinct sauvage', icon: '🐾', text: 'grimper, flairer, parler aux bêtes', nothing: 'renifle, grimpe, appelle les bêtes… personne ne répond.' },
	rodeur: { name: 'Œil de lynx', icon: '👁️', text: 'voir les traces, les détails cachés, ce qui bouge au loin', nothing: 'scrute chaque recoin : rien d’intéressant ici.' },
	mage: { name: 'Magie', icon: '✨', text: 'allumer, éclairer, sentir la magie, faire bouger les choses', nothing: 'fait crépiter ses doigts… mais rien ne réagit à la magie ici.' },
	barde: { name: 'Oreille fine', icon: '👂', text: 'entendre, reconnaître une mélodie, jouer de la musique, convaincre', nothing: 'tend l’oreille, gratte quelques notes… rien ne répond (à part un ventre qui gargouille).' },
};

export const CLASSES: Record<ClassId, ClassDef> = {
	guerrier: {
		id: 'guerrier',
		name: 'Guerrier·ère',
		names: { f: 'Guerrière', m: 'Guerrier' },
		tagline: 'Un bouclier cabossé, un cœur solide.',
		stat: 'force',
		bonus: { force: 1, endurance: 2 },
		pv: 20,
		attackDie: 'guerrier-att',
		defenseDie: 'guerrier-def',
		defense: 4,
		threat: 1.5,
		speed: 0,
		move: 2,
		abilities: ['coup-bouclier', 'revanche', 'intervention', 'provocation', 'oeil-pour-oeil', 'coup-assommant'],
		power: { name: 'Le rempart', text: 'Le plus de PV et 4 dés de défense : il attire les coups, les encaisse et les rend d’un seul coup (Revanche).' },
		kit: ['Épée courte', 'Bouclier cabossé', 'Gourde'],
	},
	danseur: {
		id: 'danseur',
		name: 'Cœur-sauvage',
		names: { f: 'Cœur-sauvage', m: 'Cœur-sauvage' },
		tagline: 'Deux haches, un grand sourire, et la fureur au fond des yeux.',
		stat: 'agilite',
		bonus: { agilite: 2, initiative: 1 },
		pv: 14,
		attackDie: 'danseur-att',
		defenseDie: 'danseur-def',
		defense: 2,
		threat: 1.7,
		speed: 2,
		move: 4,
		abilities: ['double-attaque', 'tourbillon', 'provocation', 'coeur-battant', 'rage'],
		power: { name: 'Ambidextre', text: 'Une hache dans chaque main : le plus de dégâts, mais rien qu’une fourrure sur le dos. Les monstres lui en veulent vite.' },
		kit: ['Deux haches de guerre', 'Manteau de fourrure', 'Pot de peinture de guerre'],
	},
	rodeur: {
		id: 'rodeur',
		threat: 1.3,
		name: 'Rôdeur·se',
		names: { f: 'Rôdeuse', m: 'Rôdeur' },
		tagline: 'Les sentiers n’ont pas de secret pour toi.',
		stat: 'agilite',
		bonus: { agilite: 1, force: 1, initiative: 2 },
		pv: 12,
		attackDie: 'rodeur-att',
		defenseDie: 'rodeur-def',
		defense: 2,
		speed: 2,
		move: 3,
		abilities: ['tir', 'salve', 'filet', 'plaie-beante', 'riposte-arc'],
		power: { name: 'Seconde chance', text: 'Après un dé raté (le tien ou celui d’un ami), tu peux le relancer. Rechargé au repos.' },
		kit: ['Arc et flèches', 'Cape de laine', 'Silex'],
	},
	mage: {
		id: 'mage',
		threat: 1.3,
		name: 'Mage',
		names: { f: 'Mage', m: 'Mage' },
		tagline: 'Des runes violettes qui s’allument au bout des doigts.',
		stat: 'esprit',
		bonus: { esprit: 2 },
		pv: 10,
		attackDie: 'mage-att',
		defenseDie: 'mage-def',
		defense: 1,
		speed: 0,
		move: 2,
		abilities: ['projectiles-runes', 'orbe-runique', 'folie-mage', 'echo'],
		power: { name: 'La magie des runes', text: 'Des dés pleins de ✨ : la moitié de ses jets font apparaître un dé bonus. Mais un seul dé de défense : il faut rester derrière.' },
		kit: ['Bâton noueux', 'Grimoire de runes', 'Craie violette'],
	},
	barde: {
		id: 'barde',
		threat: 1.3,
		name: 'Barde',
		names: { f: 'Barde', m: 'Barde' },
		tagline: 'Ta musique réchauffe les cœurs gelés.',
		stat: 'charme',
		bonus: { charme: 1, esprit: 1 },
		pv: 11,
		attackDie: 'barde-chant',
		defenseDie: 'barde-def',
		defense: 1,
		speed: 0,
		move: 3,
		abilities: ['air-guerison', 'bouclier-lune', 'chanson', 'magie-bonus', 'chant-garde'],
		power: { name: 'Chant de courage', text: 'Hors combat : tout le groupe récupère 2 PV. Rechargé au repos.' },
		kit: ['Luth de voyage', 'Dague', 'Carnet de chansons'],
	},
};

export const CLASS_LIST = Object.values(CLASSES);

/** Un dé à 6 faces. */
export function rollD6(): number {
	return 1 + Math.floor(Math.random() * 6);
}

/** Valeur d'une caractéristique à la création : un 1 compte comme un 2. */
export function statFromDie(die: number): number {
	return Math.max(2, die);
}

export function levelFromXp(xp: number): number {
	return 1 + Math.floor(xp / 10);
}

/** Initiative d'un héros en combat : son dé + la vivacité de sa classe (les caractéristiques servent à l'histoire). */
export function initiativeOf(c: Character): number {
	return CLASSES[c.classId].speed;
}

/** Points de vie : fixés par la classe. */
export function computePvMax(classId: ClassId): number {
	return CLASSES[classId].pv;
}

/** Ancien bonus d'initiative des classes, ajouté à l'Agilité avant que l'Initiative soit une caractéristique. */
const LEGACY_INITIATIVE: Partial<Record<ClassId, number>> = { danseur: 1, rodeur: 2 };

/**
 * Remet un héros d'avant aux règles du jour :
 * - les caractéristiques qu'il n'avait pas : l'Endurance d'après sa Force, l'Initiative d'après son Agilité ;
 * - ses PV max, fixés par la classe (ses PV actuels gardent la même proportion).
 */
export function withStats(c: Character): Character {
	const s = c.stats as Partial<Stats> & Pick<Stats, 'force' | 'agilite' | 'esprit' | 'charme'>;
	const stats = typeof s.endurance === 'number' && typeof s.initiative === 'number' ? c.stats : { ...c.stats, endurance: s.endurance ?? s.force, initiative: s.initiative ?? s.agilite + (LEGACY_INITIATIVE[c.classId] ?? 0) };
	const pvMax = computePvMax(c.classId);
	if (stats === c.stats && c.pvMax === pvMax) return c;
	const pv = c.pvMax === pvMax ? c.pv : c.pv <= 0 ? 0 : Math.max(1, Math.min(pvMax, Math.round((c.pv / Math.max(1, c.pvMax)) * pvMax)));
	return { ...c, stats, pvMax, pv };
}

export function finalStats(classId: ClassId, base: Stats): Stats {
	const stats = { ...base };
	for (const [k, v] of Object.entries(CLASSES[classId].bonus) as [StatKey, number][]) stats[k] += v;
	return stats;
}

/** Bonus d'initiative du monstre selon sa difficulté (les héros ajoutent la vivacité de leur classe). */
export const ENEMY_INITIATIVE: Record<Difficulty, number> = { facile: 0, moyen: 1, difficile: 2 };

export function makeCharacter(input: {
	id: string;
	name: string;
	player: string;
	gender?: Gender;
	classId: ClassId;
	base: Stats;
	rolls: number[];
}): Character {
	const stats = finalStats(input.classId, input.base);
	const pvMax = computePvMax(input.classId);
	return {
		id: input.id,
		name: input.name.trim() || 'Héros sans nom',
		player: input.player.trim(),
		...(input.gender ? { gender: input.gender } : {}),
		classId: input.classId,
		stats,
		pvMax,
		pv: pvMax,
		xp: 0,
		powerReady: true,
		kit: [...CLASSES[input.classId].kit],
		rolls: input.rolls,
		notes: '',
	};
}

export interface RollResult {
	die: number;
	stat: number;
	total: number;
	target: number;
	success: boolean;
	lucky: boolean;
}

export function evaluateRoll(die: number, stat: number, difficulty: Difficulty, harder = 0): RollResult {
	const target = DIFFICULTY[difficulty].target + harder;
	const total = die + stat;
	const lucky = die === 6;
	return { die, stat, total, target, lucky, success: lucky || total >= target };
}

/** Nom de la classe accordé au genre du héros : « Guerrière », « Rôdeur »… (neutre si non précisé). */
export function className(c: { classId: ClassId; gender?: Gender }): string {
	const cls = CLASSES[c.classId];
	return c.gender ? cls.names[c.gender] : cls.name;
}

/** « la guerrière », « le rôdeur », « la mage »… */
export function classWithArticle(c: { classId: ClassId; gender?: Gender }): string {
	const n = className(c).toLowerCase();
	if (!c.gender) return n;
	return `${c.gender === 'f' ? 'la' : 'le'} ${n}`;
}

/** Identifiant du portrait de classe : classe-guerrier-f, classe-mage-m… */
export function classPortrait(c: { classId: ClassId; gender?: Gender }): string {
	return `classe-${c.classId}-${c.gender ?? 'f'}`;
}
