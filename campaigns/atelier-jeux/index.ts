import type { Act, Campaign, Item, PuzzleDef, Scene } from '@/engine/types';
import { COMMON_STYLE } from '../commun/media';
import { BRUMES_DE_VALOMBRE } from '../brumes-de-valombre';

/**
 * Le bac à sable des modules de mini-jeu (Atelier → Jeux) : chaque module, sans l'aide puis avec.
 * Jamais sur le portail. Les images sont celles de la campagne 1.
 */

/** Les objets qui aident : dans le sac dès le début, à utiliser dans la scène du module. */
const ITEMS: Record<string, Item> = {
	croquis: { id: 'croquis', name: 'Le croquis', description: 'Le dessin complet, à l’encre. Il montre le modèle sous le taquin.', icon: '📜' },
	lanterne: { id: 'lanterne', name: 'La lanterne', description: 'Elle éclaire toutes les cartes un instant, au mémory.', icon: '🏮' },
	loupe: { id: 'loupe', name: 'La loupe', description: 'On la promène sur un texte flou.', icon: '🔍' },
	'verre-rouge': { id: 'verre-rouge', name: 'Le verre rouge', description: 'Posé sur un message hachuré, il efface le rouge.', icon: '🟥' },
	miroir: { id: 'miroir', name: 'Le miroir', description: 'Il remet à l’endroit un texte écrit à l’envers.', icon: '🪞' },
	'modele-runique': { id: 'modele-runique', name: 'Le modèle runique', description: 'L’alphabet des veilleurs, et une rune à reproduire.', icon: '🗒️' },
	'carte-veilleurs': { id: 'carte-veilleurs', name: 'La carte des veilleurs', description: 'Elle nomme les repères du bois.', icon: '🗺️' },
	oreille: { id: 'oreille', name: 'Le cornet', description: 'Il ralentit les sons, comme l’oreille du barde.', icon: '📯' },
};

/** Un mini-jeu sans sa suite (toujours le retour à l'atelier) ni son aide (posée par l'objet). */
type Draft = PuzzleDef extends infer P ? (P extends PuzzleDef ? Omit<P, 'success' | 'giveUp' | 'help'> & { helpText: string } : never) : never;

/** Une scène de test : le module, l'objet qui l'aide, retour à l'atelier dans tous les cas. */
function test(id: string, title: string, image: string, item: keyof typeof ITEMS, flag: string, puzzle: Draft): Scene {
	const { helpText, ...rest } = puzzle;
	const aid: Act = { text: `Vous sortez ${ITEMS[item].name.toLowerCase()} du sac.`, effects: [{ setFlag: flag }] };
	return {
		id,
		title,
		chapter: 1,
		zone: 'atelier',
		media: { image },
		lines: [{ who: 'narrateur', text: `Module : ${title}. Essayez sans aide, puis utilisez ${ITEMS[item].name.toLowerCase()} depuis le sac.` }],
		uses: { [item]: aid },
		puzzle: {
			...rest,
			help: { if: [{ flag }], text: helpText },
			success: { to: 'atelier', text: 'Réussi !' },
			giveUp: { label: 'Revenir à l’atelier', outcome: { to: 'atelier' } },
		} as PuzzleDef,
	};
}

const SCENES: Scene[] = [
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
			{ label: 'Mémory', to: 'memory' },
			{ label: 'Lecture : le texte flou (loupe)', to: 'decode-flou' },
			{ label: 'Lecture : les hachures (verre rouge)', to: 'decode-hachures' },
			{ label: 'Lecture : le miroir', to: 'decode-miroir' },
			{ label: 'Lecture : les runes (alphabet)', to: 'decode-runes' },
			{ label: 'Chemin : la route de Brac (carte)', to: 'chemin' },
			{ label: 'Relier les points : la rune du mur (modèle)', to: 'points' },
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
		test(`taquin-${tiles}`, `Taquin, ${tiles} cases`, 'img-salle-commune', 'croquis', `aide-taquin-${tiles}`, {
			kind: 'taquin',
			title: `La fresque en ${tiles} morceaux`,
			prompt: 'Échangez les morceaux deux par deux (glissez l’un sur l’autre, ou touchez l’un puis l’autre) jusqu’à retrouver l’image.',
			helpText: 'Le croquis posé dessous : on devine le modèle en transparence.',
			image: 'img-salle-commune',
			tiles,
		}),
	),
	test('memory', 'Mémory', 'img-cuisine', 'lanterne', 'aide-memory', {
		kind: 'memory',
		title: 'Les ingrédients de Berthe',
		prompt: 'Retournez les cartes deux par deux, et retrouvez chaque paire.',
		helpText: 'La lanterne à la main : on peut tout éclairer un instant, deux fois.',
		pairs: [
			{ id: 'lard', label: 'Le lard', icon: '🥓' },
			{ id: 'pain', label: 'Le pain', icon: '🍞' },
			{ id: 'fromage', label: 'Le fromage', icon: '🧀' },
			{ id: 'pomme', label: 'La pomme', icon: '🍎' },
			{ id: 'oignon', label: 'L’oignon', icon: '🧅' },
			{ id: 'champignon', label: 'Le champignon', icon: '🍄' },
			{ id: 'miel', label: 'Le miel', icon: '🍯' },
			{ id: 'oeuf', label: 'L’œuf', icon: '🥚' },
		],
	}),
	test('decode-flou', 'Lecture : le texte flou', 'img-salle-commune', 'loupe', 'aide-flou', {
		kind: 'decode',
		title: 'Le mot effacé',
		prompt: 'L’encre a bavé : impossible de lire à l’œil nu.',
		helpText: 'La loupe à la main : promenez-la sur le texte.',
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
		helpText: 'Le verre rouge : posez-le sur le message.',
		mode: 'hachures',
		text: 'CHERCHEZ SOUS LE LIT',
		question: 'Où faut-il chercher ?',
		answers: ['sous le lit', 'le lit', 'lit'],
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
	test('decode-runes', 'Lecture : les runes', 'img-cave', 'modele-runique', 'aide-runes', {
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
			'Brac : « Depuis le chêne foudroyé, le soleil dans le dos, on descend jusqu’au ruisseau qui coule à l’envers. On le longe sans jamais marcher sur la mousse, et on monte aux deux rochers jumeaux. » Tracez la route.',
		helpText: 'La carte des veilleurs : les repères ont leur nom.',
		cols: 6,
		rows: 4,
		start: 0,
		end: 23,
		marks: [
			{ cell: 1, icon: '🌳', label: 'Le chêne foudroyé' },
			{ cell: 13, icon: '💧', label: 'Le ruisseau à l’envers' },
			{ cell: 14, icon: '💧', label: 'Le ruisseau à l’envers' },
			{ cell: 15, icon: '💧', label: 'Le ruisseau à l’envers' },
			{ cell: 9, icon: '🌿', label: 'La mousse' },
			{ cell: 10, icon: '🌿', label: 'La mousse' },
			{ cell: 20, icon: '🌿', label: 'La mousse' },
			{ cell: 17, icon: '🪨', label: 'Les rochers jumeaux' },
		],
		solution: [0, 1, 7, 13, 14, 15, 16, 17, 23],
		hints: ['Commencez par le chêne, juste à côté du départ.', 'Le ruisseau traverse la carte au milieu.'],
	}),
	test('points', 'Relier les points : la rune du mur', 'img-cave', 'modele-runique', 'aide-points', {
		kind: 'points',
		title: 'La rune du mur',
		prompt: 'Le creux du mur a la forme d’une rune. Reliez les clous pour la redessiner.',
		helpText: 'Le modèle runique : la rune apparaît en transparence.',
		dots: [
			{ id: 'a', x: 50, y: 12 },
			{ id: 'b', x: 22, y: 38 },
			{ id: 'c', x: 78, y: 38 },
			{ id: 'd', x: 50, y: 62 },
			{ id: 'e', x: 22, y: 88 },
			{ id: 'f', x: 78, y: 88 },
		],
		solution: ['a-b', 'a-c', 'b-f', 'c-e'],
		hints: ['Elle ressemble à une lanterne posée sur deux jambes croisées.'],
	}),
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
	npcs: { narrateur: BRUMES_DE_VALOMBRE.npcs.narrateur },
	items: ITEMS,
	quests: {},
	scenes,
	media: BRUMES_DE_VALOMBRE.media,
	style: COMMON_STYLE,
};
