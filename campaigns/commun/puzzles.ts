import type { DotsPuzzle } from '@/engine/types';

/**
 * La rune qui ouvre le vieux mur de la cave (« Ouvrir le passage secret », lib/runes.ts SIGILS) : la même dans la
 * campagne 1 et dans le bac à sable de l'atelier. Elle se joue dans le décor, sur la grande pierre lisse au centre de
 * img-mur-rune (de 22 à 77 % en largeur, de 21 à 79 % en hauteur : le carré du jeu tient dans sa hauteur).
 */
export const RUNE_DU_MUR: Pick<DotsPuzzle, 'kind' | 'dots' | 'solution' | 'focus' | 'rule'> = {
	kind: 'points',
	dots: [
		{ id: 'a', x: 50, y: 12 },
		{ id: 'b', x: 22, y: 38 },
		{ id: 'c', x: 78, y: 38 },
		{ id: 'd', x: 50, y: 62 },
		{ id: 'e', x: 22, y: 88 },
		{ id: 'f', x: 78, y: 88 },
	],
	solution: ['a-b', 'a-c', 'b-f', 'c-e'],
	focus: { x: 49, y: 50, size: 32 },
	rule: 'Dessinez la rune',
};

/** L'intrigue du « ? » devant le mur, sans le parchemin : elle dit où chercher, sans nommer l'objet. */
export const RUNE_MYSTERE =
	'Connaissez-vous l’alphabet des veilleurs ? Si c’est un mystère pour vous, les anciens disaient que les veilleurs écrivaient leurs secrets là où ils dormaient…';
