import type { Campaign, Scene } from '@/engine/types';
import { CHAPTERS, ITEMS, NPCS, PLACES, QUESTS, TRANSITIONS, ZONES } from './bible';
import { CH1 } from './ch1';
import { CH2 } from './ch2';
import { LIGHTS, MEDIA } from './media';
import { COMMON_STYLE } from '../commun/media';

/**
 * CAMPAGNE 2 — La Lanterne d'Aube (en cours d'écriture : chapitres 1 et 2 écrits, chapitre 3 à venir).
 * Plan complet : docs/campagne-2-lanterne-d-aube.md. Débloquée en finissant « Les Brumes de Valombre », ou avec le code.
 * `playable` passera à true quand les trois chapitres seront écrits ; en attendant, on la teste depuis l'atelier.
 */

const scenes: Record<string, Scene> = {};
for (const scene of [...CH1, ...CH2]) {
	if (scenes[scene.id]) throw new Error(`Scène en double : ${scene.id}`);
	scenes[scene.id] = scene;
}

export const LANTERNE_D_AUBE: Campaign = {
	id: 'la-lanterne-d-aube',
	title: 'La Lanterne d’Aube',
	subtitle: 'Campagne 2 — Le Nord gelé',
	pitch:
		'La flamme de l’Aube a été volée il y a des siècles par le Roi de Sel. Remontez vers le Nord gelé avec la caravane du sel, franchissez le col des Hurlevents et découvrez pourquoi le vieux roi ne s’est plus jamais arrêté de veiller.',
	age: 'Dès 8 ans, avec un adulte',
	duration: 'Environ 2 heures, en 2 ou 3 séances',
	playable: false,
	unlock: { type: 'after', campaign: 'brumes-de-valombre', codes: ['AUBE-DE-SEL'] },
	cover: 'img-couverture',
	startScene: 'intro',
	startGold: 10,
	chapters: CHAPTERS,
	zones: ZONES,
	transitions: TRANSITIONS,
	places: PLACES,
	npcs: NPCS,
	items: ITEMS,
	quests: QUESTS,
	scenes,
	media: MEDIA,
	lights: LIGHTS,
	style: COMMON_STYLE,
};
