import type { Act, Campaign, Item, PuzzleDef, Scene } from '@/engine/types';
import { COMMON_STYLE } from '../commun/media';
import { BRUMES_DE_VALOMBRE } from '../brumes-de-valombre';
import { RUNE_DU_MUR, RUNE_MYSTERE } from '../commun/puzzles';

/**
 * Le bac à sable des modules de mini-jeu (Atelier → Jeux) : chaque module, sans l'aide puis avec.
 * Jamais sur le portail. Les images sont celles de la campagne 1.
 */

/** Les objets qui aident : dans le sac dès le début, à utiliser dans la scène du module. */
const ITEMS: Record<string, Item> = {
	croquis: { id: 'croquis', name: 'Le croquis', description: 'Le dessin complet, à l’encre. Il montre le modèle sous le taquin.', icon: 'scroll' },
	loupe: { id: 'loupe', name: 'La loupe', description: 'On la promène sur un texte flou.', icon: 'loupe' },
	'verre-rouge': { id: 'verre-rouge', name: 'Le verre rouge', description: 'Posé sur un message hachuré, il efface le rouge.', icon: 'shard' },
	'verre-lune': { id: 'verre-lune', name: 'Le verre de lune', description: 'Un éclat de verre vert : dessous, on voit ce que la lune seule éclaire.', icon: 'shard' },
	miroir: { id: 'miroir', name: 'Le miroir', description: 'Il remet à l’endroit un texte écrit à l’envers.', icon: 'mirror' },
	// Les mêmes que dans la campagne 1.
	'parchemin-veilleurs': BRUMES_DE_VALOMBRE.items['parchemin-veilleurs'],
	'poeme-veilleurs': BRUMES_DE_VALOMBRE.items['poeme-veilleurs'],
	'carte-veilleurs': BRUMES_DE_VALOMBRE.items['carte-veilleurs'],
	oreille: { id: 'oreille', name: 'Le cornet', description: 'Il ralentit les sons, comme l’oreille du barde.', icon: 'horn' },
	carnet: { id: 'carnet', name: 'Le carnet de croquis', description: 'On y griffonne ce qu’on voit : on peut regarder deux fois plus longtemps.', icon: 'scroll' },
};

/** Un mini-jeu sans sa suite (toujours le retour à l'atelier) ni son aide (posée par l'objet). */
type Draft = PuzzleDef extends infer P ? (P extends PuzzleDef ? Omit<P, 'success' | 'giveUp' | 'help'> & { helpText: string } : never) : never;

/** Une scène de test : le module, l'objet qui l'aide, retour à l'atelier dans tous les cas. */
/**
 * Une scène d'essai, toujours en jeu caché (`secret`) : la scène se joue d'abord, et c'est l'objet utilisé ici qui
 * fait apparaître le jeu ; gagné, l'écran se désagrège. `talk` en fait une vraie mise en situation (un personnage qui parle).
 */
function test(
	id: string,
	title: string,
	image: string,
	item: keyof typeof ITEMS,
	flag: string,
	puzzle: Draft,
	talk?: { lines: Scene['lines']; use: string },
	/** `open` : le jeu s'ouvre à la fin du récit (pas caché) ; l'objet ne fait qu'apporter son aide. */
	open = false,
): Scene {
	const { helpText, ...rest } = puzzle;
	// `again` : l'objet resert dans le jeu (il rejoue son aide).
	const aid: Act = { text: talk?.use ?? `Vous sortez ${ITEMS[item].name.toLowerCase()} du sac.`, effects: [{ setFlag: flag }], again: true };
	return {
		id,
		title,
		chapter: 1,
		zone: 'atelier',
		media: { image },
		lines: talk?.lines ?? [{ who: 'narrateur', text: `Module : ${title}. Utilisez ${ITEMS[item].name.toLowerCase()} (Utiliser un objet du sac) : le jeu apparaît. Gagnez-le : l’écran se désagrège.` }],
		uses: { [item]: aid },
		choices: [{ label: 'Revenir à l’atelier', to: 'atelier' }],
		puzzle: {
			...rest,
			secret: !open,
			help: { if: [{ flag }], text: helpText },
			success: { to: 'atelier', text: 'Réussi !' },
			giveUp: { label: 'Revenir à l’atelier', outcome: { to: 'atelier' } },
		} as PuzzleDef,
	};
}

/**
 * Le vieux mur de la cave et sa rune (jeu dans le décor, ouvert dès l'arrivée). Sans le parchemin des veilleurs, c'est
 * presque impossible : un « ? » brille et donne l'intrigue. Avec, le parchemin s'ouvre à côté de la pierre.
 */
function runeWall(id: string, cave: string): Scene {
	const scene = test(
		id, 'Relier les points : la rune du mur', 'img-mur-rune', 'parchemin-veilleurs', 'aide-points', {
		...RUNE_DU_MUR,
		title: 'La rune du mur',
		prompt: 'Le creux du mur a la forme d’une rune. Redessinez-la du doigt sur la pierre, en autant de traits qu’il faut.',
		helpText: 'Le parchemin des veilleurs : laquelle de ses runes ouvre un passage ?',
		mysteryQuest: 'q-alphabet',
		mystery: RUNE_MYSTERE,
		hints: ['Derrière ce mur, il y a une salle : quelle rune ouvre un passage ?', 'Deux traits qui se croisent en bas, un toit pointu en haut.'],
	}, {
		lines: [
			{ who: 'narrateur', text: 'Vous vous approchez du vieux mur. Au centre, une grande pierre lisse, plus claire que les autres. Un filet de lueur bleue suinte de ses joints.' },
			{ who: 'narrateur', text: 'Dans la pierre, un creux en forme de rune, comme si on avait arraché une clé. Pff renifle le creux en éternuant : « Pff ! Ça sent pareil… là-haut ! »' },
			{ who: 'narrateur', text: 'Le creux est usé par le temps. On devine seulement, en bas, deux traits qui se croisent.' },
		],
		use: 'Vous déroulez le parchemin des veilleurs près du mur. Plusieurs runes, chacune avec son sens… Laquelle ouvre ce mur ?',
	}, true);
	// On repart par où l'on est venu (dans la campagne, c'est la carte de l'auberge).
	scene.choices = [{ label: 'Retourner dans la cave', to: cave }, ...(scene.choices ?? [])];
	return scene;
}

/** La cave, avant le vieux mur : avec ou sans le parchemin dans le sac (les deux essais de l'atelier). */
function caveRune(id: string, wall: string, withScroll: boolean): Scene {
	return {
		id,
		title: 'La cave',
		chapter: 1,
		zone: 'atelier',
		media: { image: 'img-cave' },
		// On repart de zéro : l'aide du mur oubliée, le parchemin mis dans le sac ou retiré.
		onEnter: [
			{ clearFlag: 'aide-points' },
			withScroll ? { addItem: 'parchemin-veilleurs', if: [{ notItem: 'parchemin-veilleurs' }] } : { removeItem: 'parchemin-veilleurs', if: [{ item: 'parchemin-veilleurs' }] },
		],
		lines: [{ who: 'narrateur', text: 'La cave sent la terre et le vin aigre. Au fond, derrière les tonneaux, un mur plus vieux que l’auberge.' }],
		choices: [
			{ label: 'S’approcher du vieux mur', to: wall },
			{ label: 'Revenir à l’atelier', to: 'atelier' },
		],
	};
}

const SCENES: Scene[] = [
	// La cave d'abord : on y voit le vieux mur au fond, et on s'en approche (la scène du mur, avec son jeu dans le décor).
	caveRune('cave-rune', 'points', true),
	caveRune('cave-rune-sans', 'points-sans', false),
	{
		id: 'atelier',
		title: 'L’atelier des jeux',
		chapter: 1,
		zone: 'atelier',
		hub: true,
		media: { image: 'img-salle-commune' },
		lines: [{ who: 'narrateur', text: 'Choisissez un module à essayer. Les objets d’aide sont dans le sac.' }],
		choices: [
			{ label: 'Sons : la berceuse des cailloux', to: 'sons' },
			{ label: 'Taquin, 4 cases', to: 'taquin-4' },
			{ label: 'Taquin, 8 cases', to: 'taquin-8' },
			{ label: 'Taquin, 16 cases', to: 'taquin-16' },
			{ label: 'Taquin, 32 cases', to: 'taquin-32' },
			{ label: 'Lecture : le texte flou (loupe)', to: 'decode-flou' },
			{ label: 'Lecture : les hachures (verre rouge)', to: 'decode-hachures' },
			{ label: 'Lecture : l’encre de lune (verre de lune)', to: 'decode-lune' },
			{ label: 'Lecture : le miroir', to: 'decode-miroir' },
			{ label: 'Lecture : les runes (alphabet)', to: 'decode-runes' },
			{ label: 'Chemin : la route de Brac (jeu caché : montrer la carte)', to: 'chemin' },
			{ label: 'Regard : la cuisine de Berthe (une image)', to: 'regard-cuisine' },
			{ label: 'Regard : l’auberge en deux images', to: 'regard-suite' },
			{ label: 'La rune du mur, avec le parchemin des veilleurs', to: 'cave-rune' },
			{ label: 'La rune du mur, sans le parchemin', to: 'cave-rune-sans' },
		],
	},
	test('sons', 'La berceuse des cailloux', 'img-cave', 'oreille', 'aide-sons', {
		kind: 'ordre',
		title: 'La berceuse des cailloux',
		prompt: 'Écoutez la berceuse, puis faites glisser les cailloux dans l’ordre de ses notes. Touchez un caillou pour l’entendre.',
		helpText: 'Le cornet à l’oreille : les sons arrivent lentement, et chaque caillou brille quand il sonne.',
		pieces: [
			{ id: 'grosse', label: 'Le gros caillou', sound: 'cloche-grave' },
			{ id: 'brillante', label: 'Le caillou qui brille', sound: 'clochette' },
			{ id: 'ronde', label: 'Le caillou rond', sound: 'cloche-moyenne' },
			{ id: 'petite', label: 'Le petit caillou', sound: 'cloche-petite' },
		],
		space: 'grotte',
		listen: { label: 'Écouter la berceuse', sequence: ['cloche-moyenne', 'cloche-petite', 'clochette', 'cloche-grave'] },
		ring: 'Faire chanter les cailloux',
		slots: [
			{ id: 'n1', label: '1re note' },
			{ id: 'n2', label: '2e note' },
			{ id: 'n3', label: '3e note' },
			{ id: 'n4', label: '4e note' },
		],
		solution: { n1: 'ronde', n2: 'petite', n3: 'brillante', n4: 'grosse' },
		hints: ['La berceuse commence par une note du milieu.', 'La plus grave arrive en dernier.'],
	}),
	...([4, 8, 16, 32] as const).map((tiles) =>
		test(`taquin-${tiles}`, `Taquin, ${tiles} cases`, 'img-couverture', 'croquis', `aide-taquin-${tiles}`, {
			kind: 'taquin',
			title: `La fresque en ${tiles} morceaux`,
			prompt: 'Échangez les morceaux deux par deux (glissez l’un sur l’autre, ou touchez l’un puis l’autre) jusqu’à retrouver l’image.',
			helpText: 'Le croquis posé dessous : on devine le modèle en transparence.',
			image: 'img-couverture',
			tiles,
		}),
	),
	test('decode-flou', 'Lecture : le texte flou', 'img-salle-commune', 'loupe', 'aide-flou', {
		kind: 'decode',
		title: 'Le mot effacé',
		prompt: 'L’encre a bavé : impossible de lire à l’œil nu.',
		helpText: 'La loupe à la main : faites-la glisser sur le texte.',
		mode: 'flou',
		text: 'Le veilleur cache sa clé sous la troisième marche.',
		question: 'Sous quelle marche est la clé ?',
		answers: ['troisième', 'la troisième', '3', 'troisieme marche', 'la troisième marche'],
		hints: ['C’est un nombre.'],
	}),
	test('decode-hachures', 'Lecture : les hachures', 'img-salle-commune', 'verre-rouge', 'aide-hachures', {
		kind: 'decode',
		title: 'Le message caché',
		prompt: 'Un message bleu, noyé sous des traits rouges.',
		helpText: 'Le verre rouge : faites-le glisser sur le message.',
		mode: 'hachures',
		text: 'CHERCHEZ SOUS LE LIT',
		question: 'Où faut-il chercher ?',
		answers: ['sous le lit', 'le lit', 'lit'],
	}),
	test('decode-lune', 'Lecture : l’encre de lune', 'img-salle-commune', 'verre-lune', 'aide-lune', {
		kind: 'decode',
		title: 'La pierre muette',
		prompt: 'La pierre dressée semble lisse. Pourtant, du bout des doigts, on sent des lettres gravées.',
		helpText: 'Le verre de lune : faites-le glisser sur la pierre.',
		mode: 'lune',
		text: 'Le loup craint le nom de sa mère.',
		question: 'Que craint le loup ?',
		answers: ['le nom de sa mère', 'nom de sa mère', 'le nom de sa mere', 'son nom', 'le nom'],
	}),
	test('decode-miroir', 'Lecture : le miroir', 'img-salle-commune', 'miroir', 'aide-miroir', {
		kind: 'decode',
		title: 'L’écriture à l’envers',
		prompt: 'Quelqu’un a écrit à l’envers, pour que personne ne lise.',
		helpText: 'Le miroir : tenez-le devant le texte.',
		mode: 'miroir',
		text: 'Le chat dort sur la poutre.',
		question: 'Où dort le chat ?',
		answers: ['sur la poutre', 'la poutre', 'poutre'],
	}),
	test('decode-runes', 'Lecture : les runes', 'img-cave', 'parchemin-veilleurs', 'aide-runes', {
		kind: 'decode',
		title: 'Le nom gravé',
		prompt: 'Sous la fresque, une inscription en runes.',
		helpText: 'Le modèle runique : l’alphabet des veilleurs est ouvert.',
		mode: 'runes',
		text: 'albe',
		question: 'Quel est le nom de la Dame ?',
		answers: ['albe'],
		hints: ['Quatre lettres.'],
	}),
	test('chemin', 'Chemin : la route de Brac', 'carte-combeloup', 'carte-veilleurs', 'aide-chemin', {
		kind: 'chemin',
		title: 'La route des patrouilles',
		prompt:
			'Brac : « Depuis le chêne foudroyé, le soleil dans le dos, on descend jusqu’au ruisseau qui coule à l’envers. On le longe sans jamais marcher sur la mousse, et on monte aux deux rochers jumeaux. » Tracez la route du doigt, d’un seul trait, du départ aux rochers.',
		helpText: 'La carte des veilleurs : les repères ont leur nom.',
		// Une route qui serpente : le chêne, la descente au ruisseau, sa rive sans toucher la mousse, les rochers.
		route: [
			[6, 14], [14, 18], [20, 26], [24, 38], [30, 50], [38, 56], [48, 58], [58, 55], [66, 61], [74, 64], [82, 60], [88, 52],
		],
		marks: [
			{ x: 16, y: 14, icon: 'oak', label: 'Le chêne foudroyé' },
			{ x: 40, y: 64, icon: 'stream', label: 'Le ruisseau à l’envers' },
			{ x: 58, y: 64, icon: 'stream', label: 'Le ruisseau à l’envers' },
			{ x: 36, y: 40, icon: 'moss', label: 'La mousse' },
			{ x: 56, y: 40, icon: 'moss', label: 'La mousse' },
			{ x: 70, y: 88, icon: 'moss', label: 'La mousse' },
			{ x: 92, y: 46, icon: 'rock', label: 'Les rochers jumeaux' },
		],
		hints: ['Commencez par le chêne, juste à côté du départ.', 'Le ruisseau traverse la carte au milieu : longez-le.'],
	}, {
		lines: [
			{ who: 'narrateur', text: 'Module : un jeu caché. Brac attend, les bras croisés. Utilisez la carte des veilleurs (Utiliser un objet du sac) : la carte apparaît.' },
			{ who: 'narrateur', text: 'Brac : « Le passage ? Je le connais comme ma poche… mais dans cette brume, sans repères, autant chercher une aiguille. »' },
		],
		use: 'Vous dépliez la carte des veilleurs devant Brac. Ses yeux s’allument : « Ça alors… Là ! Depuis le chêne foudroyé, le soleil dans le dos, on descend jusqu’au ruisseau qui coule à l’envers. On le longe sans jamais marcher sur la mousse, et on monte aux deux rochers jumeaux. »',
	}),
	runeWall('points', 'cave-rune'),
	runeWall('points-sans', 'cave-rune-sans'),
	// Mémoire visuelle : on regarde un instant, puis Berthe (ou Ossian) interroge.
	test('regard-cuisine', 'Regard : la cuisine de Berthe', 'img-salle-commune', 'carnet', 'aide-regard', {
		kind: 'regard',
		title: 'Qui a fait ça ?',
		prompt: 'Berthe : « Quelqu’un a mis le bazar dans ma cuisine ! Vous y êtes passés, vous : qu’est-ce que vous avez vu ? »',
		helpText: 'Le carnet de croquis : vous regardez deux fois plus longtemps.',
		images: ['img-cuisine'],
		seconds: 4,
		asker: 'berthe',
		questions: [
			{ text: 'Qui a renversé mon bol de lait ?', options: ['Le chat', 'Les rats', 'Personne'], answer: 0 },
			{ text: 'Combien de rats sortaient de la trappe ?', options: ['Un', 'Deux', 'Trois'], answer: 1 },
			{ text: 'Il y avait des saucisses pendues au plafond ?', options: ['Oui', 'Non'], answer: 0 },
			{ text: 'Et dans le four, qu’est-ce qui cuisait ?', options: ['Du pain', 'Une marmite de soupe', 'Un poulet'], answer: 0 },
		],
		hints: ['Le lait était renversé tout près du four.', 'Regardez bien du côté de la trappe, à droite.'],
	}, {
		lines: [{ who: 'narrateur', text: 'Module : la mémoire visuelle. Le jeu s’ouvre à la fin du récit. Le carnet de croquis (Utiliser un objet du sac) laisse regarder deux fois plus longtemps.' }],
		use: 'Vous sortez le carnet de croquis et un bout de fusain.',
	}, true),
	test('regard-suite', 'Regard : l’auberge en deux images', 'img-salle-commune', 'carnet', 'aide-regard', {
		kind: 'regard',
		title: 'Ce que vous avez vu',
		prompt: 'Ossian : « Mes yeux ne voient plus, alors prêtez-moi les vôtres. Regardez la cuisine, puis la salle, et racontez-moi. »',
		helpText: 'Le carnet de croquis : vous regardez deux fois plus longtemps.',
		images: ['img-cuisine', 'img-salle-commune'],
		seconds: 3,
		asker: 'ossian',
		questions: [
			{ text: 'Dans la cuisine, la lune se voyait-elle par la fenêtre ?', options: ['Oui', 'Non'], answer: 0 },
			{ text: 'Dans la salle, que tenait le vieil homme près du feu ?', options: ['Un livre', 'Une carte', 'Une pipe'], answer: 1 },
			{ text: 'Et le soldat attablé, que faisait-il ?', options: ['Il dormait', 'Il mangeait sa soupe', 'Il chantait'], answer: 1 },
		],
		hints: ['La fenêtre de la cuisine est tout en haut, à droite.'],
	}, {
		lines: [{ who: 'narrateur', text: 'Module : la mémoire visuelle. Le jeu s’ouvre à la fin du récit. Le carnet de croquis (Utiliser un objet du sac) laisse regarder deux fois plus longtemps.' }],
		use: 'Vous sortez le carnet de croquis et un bout de fusain.',
	}, true),

];

const scenes: Record<string, Scene> = Object.fromEntries(SCENES.map((s) => [s.id, s]));

export const ATELIER_JEUX: Campaign = {
	id: 'atelier-jeux',
	title: 'L’atelier des jeux',
	subtitle: 'Bac à sable des modules',
	pitch: 'Chaque module de mini-jeu, à essayer sans aide puis avec.',
	age: '—',
	duration: '—',
	playable: false,
	unlock: { type: 'default' },
	cover: 'img-couverture',
	startScene: 'atelier',
	startGold: 0,
	startItems: Object.fromEntries(Object.keys(ITEMS).map((id) => [id, 1])),
	chapters: [{ n: 1, title: 'L’atelier' }],
	zones: { atelier: { id: 'atelier', name: 'L’atelier' } },
	npcs: { narrateur: BRUMES_DE_VALOMBRE.npcs.narrateur, berthe: BRUMES_DE_VALOMBRE.npcs.berthe, ossian: BRUMES_DE_VALOMBRE.npcs.ossian },
	items: ITEMS,
	quests: { 'q-alphabet': BRUMES_DE_VALOMBRE.quests['q-alphabet'] },
	scenes,
	media: BRUMES_DE_VALOMBRE.media,
	style: COMMON_STYLE,
};
