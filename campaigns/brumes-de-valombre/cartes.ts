import type { ZoneMap } from '@/engine/types';

/**
 * Les cartes de zone du chapitre 1 (voir docs/conventions.md, « La carte de la zone »).
 * Le décor est vide ; chaque pastille est un choix posé sur l'image : un personnage à qui parler,
 * un lieu où aller, un objet à examiner, une sortie. Positions en % de l'image (centre du rond).
 * Elles suivent la composition demandée dans media.ts : à recaler une fois l'illustration reçue.
 */
export const ZONE_MAPS: Record<string, ZoneMap> = {
	/* L'intérieur du Chaudron Fêlé, vu du dessus : la grande salle et la cuisine ; l'escalier (les chambres) et la trappe (la cave). */
	auberge: {
		image: 'carte-auberge',
		title: 'Le Chaudron Fêlé',
		pins: [
			{ id: 'salle', kind: 'lieu', label: 'La grande salle', to: 'salle-commune', x: 40, y: 84 },
			{ id: 'aubin', kind: 'perso', npc: 'aubin', label: 'Aubin', to: 'aubin', x: 26, y: 80 },
			{ id: 'brac', kind: 'perso', npc: 'brac', label: 'Le sergent Brac', to: 'brac', x: 12, y: 40 },
			{ id: 'gaspard', kind: 'perso', npc: 'gaspard', label: 'Gaspard', to: 'gaspard', if: [{ notFlag: 'gaspard-parti' }], x: 33, y: 52 },
			{ id: 'berthe', kind: 'perso', npc: 'berthe', label: 'Berthe', to: 'berthe', x: 52, y: 52 },
			{ id: 'tableau', kind: 'objet', label: 'Le tableau des missions', to: 'tableau', x: 46, y: 14 },
			{ id: 'ossian', kind: 'perso', npc: 'ossian', label: 'Ossian', to: 'ossian', x: 28, y: 30 },
			{ id: 'chambres', kind: 'lieu', label: 'Les chambres', to: 'repos', x: 58, y: 74 },
			{ id: 'cuisine', kind: 'lieu', label: 'La cuisine', to: 'cuisine', x: 82, y: 62 },
			// Une petite tentation : chiper le lard, ou pas (ch1-auberge.ts). L'histoire finie (ou la cave faite), la pastille disparaît.
			{ id: 'lard', kind: 'objet', label: 'Le lard fumé', to: 'lard', if: [{ notFlag: 'lard-fini' }], x: 82, y: 24 },
			{ id: 'cave', kind: 'lieu', label: 'La cave', to: 'cave', if: [{ any: [{ quest: 'q-cave', status: 'active' }, { flag: 'cave-finie' }] }], x: 80, y: 82 },
			{ id: 'village', kind: 'sortie', label: 'Le village', to: 'place', x: 16, y: 92 },
			{ id: 'cour', kind: 'sortie', label: 'La cour', to: 'cour', x: 96, y: 50 },
			{ id: 'depart', kind: 'sortie', label: '⭐ Partir pour le Bois-Noir', to: 'depart', if: [{ flag: 'pret-a-partir' }], x: 6, y: 80 },
		],
	},

	/*
	 * Le Bois-Noir : un voyage, pas un lieu qu'on explore. À l'orée, on choisit son chemin sur la carte ;
	 * le gué, la clairière et le sanctuaire sont des repères (on voit où l'on va, et où l'on est arrivé).
	 */
	'bois-noir': {
		image: 'carte-bois-noir',
		title: 'Le Bois-Noir',
		openAt: ['oree'],
		pins: [
			{ id: 'oree', kind: 'lieu', label: 'L’orée', to: 'oree', x: 50, y: 88 },
			{ id: 'pierres', kind: 'lieu', label: 'L’allée des pierres dressées', to: 'pierres', x: 24, y: 62 },
			{ id: 'sentier', kind: 'lieu', label: 'Le sentier d’Ossian', to: 'sentier-cache', if: [{ item: 'carte-ossian' }], x: 8, y: 52 },
			{ id: 'ravin', kind: 'lieu', label: 'Le ravin', to: 'ravin', x: 50, y: 64 },
			{ id: 'terriers', kind: 'lieu', label: 'Le trou de Pff', to: 'terriers', if: [{ flag: 'pff-ami' }], x: 76, y: 66 },
			{ id: 'gue', kind: 'lieu', marker: true, label: 'Le gué du Héron', to: 'gue', x: 50, y: 42 },
			{ id: 'clairiere', kind: 'lieu', marker: true, label: 'La clairière', to: 'clairiere', x: 34, y: 22 },
			{ id: 'sanctuaire', kind: 'lieu', marker: true, label: 'Le sanctuaire', to: 'approche', x: 80, y: 12 },
		],
	},

	/* Dehors : la cour de l'auberge, le village, la lisière du Bois-Noir. */
	combeloup: {
		image: 'carte-combeloup',
		title: 'Le village de Combeloup',
		pins: [
			{ id: 'auberge', kind: 'lieu', label: 'L’auberge', to: 'salle-commune', x: 16, y: 21 },
			{ id: 'cour', kind: 'lieu', label: 'La cour', to: 'cour', x: 25, y: 28 },
			{ id: 'ecurie', kind: 'perso', npc: 'tilo', label: 'Tilo, à l’écurie', to: 'ecurie', x: 36, y: 17 },
			{ id: 'roulotte', kind: 'lieu', label: 'La roulotte', to: 'roulotte', if: [{ notItem: 'coeur-aube' }], x: 31, y: 35 },
			{ id: 'poulailler', kind: 'lieu', label: 'Le poulailler', to: 'poulailler', if: [{ quest: 'q-poulailler', status: 'active' }], x: 18, y: 40 },
			{ id: 'place', kind: 'lieu', label: 'La place', to: 'place', x: 47, y: 64 },
			{ id: 'puits', kind: 'objet', label: 'Le vieux puits', to: 'puits', if: [{ notFlag: 'puits-fini' }], x: 54, y: 56 },
			{ id: 'moulin', kind: 'lieu', label: 'Le moulin de Lisette', to: 'moulin', x: 24, y: 78 },
			{ id: 'lisiere', kind: 'lieu', label: 'La lisière', to: 'lisiere', x: 79, y: 54 },
			{ id: 'corvine', kind: 'perso', npc: 'corvine', label: 'Dame Corvine', to: 'hutte', x: 86, y: 76 },
			{ id: 'depart', kind: 'sortie', label: '⭐ Partir pour le Bois-Noir', to: 'depart', if: [{ flag: 'pret-a-partir' }], x: 88, y: 32 },
		],
	},
};
