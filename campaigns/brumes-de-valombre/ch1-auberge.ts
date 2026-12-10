import type { Choice, Scene } from '@/engine/types';
import { LEADS, POEME_STROPHES } from './bible';

/**
 * CHAPITRE 1 — Une nuit au Chaudron Fêlé (intérieur de l'auberge)
 * Pivot : `salle-commune`. Tout ramène ici.
 */

/** Les quatre runes proposées devant le vieux mur (lib/runes SIGILS) : une seule ouvre le passage, la Porte. */
const RUNES_DU_MUR = ['lumiere', 'loup', 'porte', 'sommeil'];

/** L'échoppe de Gaspard : la même pendant toute la conversation avec lui (on peut acheter à tout moment). */
const GASPARD_SHOP: Scene['shop'] = {
	items: [
		{ id: 'amulette', price: 5, if: [{ notItem: 'amulette' }] },
		{ id: 'potion', price: 4 },
		{ id: 'boite-musique', price: 16, if: [{ notItem: 'boite-musique' }, { notFlag: 'puits-fini' }] },
		{
			id: 'coeur-aube',
			price: 15,
			if: [{ any: [{ clue: 'coffret' }, { clue: 'pierre-gaspard' }] }, { notItem: 'coeur-aube' }, { notFlag: 'gaspard-avoue' }, { notFlag: 'coeur-force' }],
			effects: [{ quest: 'q-coeur', status: 'active' }],
		},
	],
	};

export const CH1_AUBERGE: Scene[] = [
	/* ---------------------------------------------------------------- */
	{
		id: 'intro',
		place: 'route',
		title: 'La route dans la brume',
		chapter: 1,
		zone: 'route',
		media: { image: 'img-route-brume', video: 'vid-intro', music: 'mus-route', ambience: 'amb-pluie-route' },
		lines: [
			{
				who: 'narrateur',
				text: 'Il pleut depuis le matin. Vous marchez depuis des heures sur la route de Combeloup, un petit village perdu au fond de la vallée de Valombre.',
			},
			{
				who: 'narrateur',
				text: 'Le soir tombe, et avec lui monte la brume. Une brume grise, épaisse, qui colle aux bottes et avale les arbres un par un. Les gens d’ici l’appellent « la Grise ».',
			},
			{
				who: 'narrateur',
				text: 'Tout en haut de la colline, une fenêtre jaune brille comme une promesse : une auberge ! Mais dans la brume, juste à côté du chemin… vous avez l’impression que quelque chose vous regarde.',
			},
		],
		choices: [
			{ label: 'Monter jusqu’à l’auberge', to: 'auberge-porte' },
			{
				label: 'S’arrêter et observer la brume',
				if: [{ notFlag: 'yeux-route' }],
				once: true,
				check: {
					stat: 'esprit',
					difficulty: 'facile',
					success: {
						to: 'intro',
						text: 'Vous apercevez deux petits yeux bleus et ronds, au ras du sol. Ils clignent… et disparaissent avec un minuscule ricanement.',
						effects: [{ setFlag: 'vu-brumelin' }, { setFlag: 'yeux-route' }],
					},
					failure: {
						to: 'intro',
						text: 'Vous plissez les yeux… et vous mettez le pied en plein dans une flaque glacée ! Rien à voir à part de la brume.',
					},
				},
			},
		],
		// Ce qui guette dans la brume : on le voit (Rôdeur), on le flaire (Cœur-sauvage), on l'entend (Barde). Tout reste ici.
		talents: {
			rodeur: {
				text: 'Grâce à votre œil de lynx, vous les repérez : là, au ras du sol, deux petits yeux bleus et ronds ! Ils clignent… et disparaissent avec un minuscule ricanement.',
				effects: [{ setFlag: 'vu-brumelin' }, { setFlag: 'yeux-route' }],
			},
			danseur: {
				text: 'Grâce à votre instinct sauvage, vous reniflez l’air. Une petite bête, pas méchante du tout… curieuse, et qui a très faim. Deux yeux bleus s’allument au ras du sol, puis s’éteignent.',
				effects: [{ setFlag: 'vu-brumelin' }, { setFlag: 'yeux-route' }],
			},
			barde: {
				text: 'Grâce à votre oreille fine, vous l’entendez : sous la pluie, un tout petit ricanement, comme une bouilloire qui rit. Puis un gargouillis de ventre vide. Deux yeux bleus clignent au ras du sol.',
				effects: [{ setFlag: 'vu-brumelin' }, { setFlag: 'yeux-route' }],
			},
		},
		uses: {
			pain: {
				consume: true,
				text: 'Vous lancez le bout de pain dans la brume, à tout hasard. On entend croquer, puis un tout petit « merci ! » avec une voix de bouilloire. Deux yeux bleus clignent au ras du sol.',
				effects: [{ setFlag: 'pain-brumelin' }, { setFlag: 'vu-brumelin' }, { setFlag: 'yeux-route' }],
			},
		},
	},

	/* ---------------------------------------------------------------- */
	{
		id: 'auberge-porte',
		place: 'porte',
		title: 'Le Chaudron Fêlé',
		chapter: 1,
		zone: 'route',
		media: { image: 'img-auberge-porte', music: 'mus-route', ambience: 'amb-pluie-route' },
		lines: [
			{
				who: 'narrateur',
				text: 'Au-dessus d’une grosse porte de chêne se balance une enseigne en fer : un chaudron fendu d’où s’échappe une fumée peinte. « Le Chaudron Fêlé ».',
			},
			{
				who: 'narrateur',
				text: 'Vous frappez. Un œil apparaît par le judas, puis la porte s’ouvre d’un coup sur une femme aux bras ronds comme des jambons.',
			},
			{
				who: 'berthe',
				text: 'Entrez, entrez, malheureux ! Avant que la Grise vous avale tout crus ! Essuyez vos pieds… non, laissez tomber, entrez !',
			},
		],
		choices: [
			{ label: 'Entrer vite dans l’auberge', to: 'salle-arrivee' },
			{ label: 'Se retourner une dernière fois vers la brume', to: 'dernier-regard' },
		],
	},
	{
		id: 'dernier-regard',
		place: 'porte',
		title: 'Un dernier regard',
		chapter: 1,
		zone: 'route',
		media: { image: 'img-auberge-porte', music: 'mus-route', ambience: 'amb-pluie-route' },
		note: 'Fil des yeux bleus (vu-brumelin) : le geste fait ici change la rencontre avec Pff dans la cave.',
		lines: [
			{ who: 'narrateur', text: 'Vous vous retournez. La brume a avalé la route, les arbres, la colline. Tout est gris.' },
			{ who: 'narrateur', text: 'Et puis, tout près du sol, deux petits yeux bleus et ronds s’allument. Ils vous regardent sans cligner. Ce n’est pas un chat : c’est bien trop bleu pour un chat.' },
			{ who: 'narrateur', text: 'Encore eux ! Les yeux de tout à l’heure, sur le chemin.', if: [{ flag: 'yeux-route' }] },
			{ who: 'narrateur', text: 'C’est le petit gourmand du pain : il se lèche encore les babines.', if: [{ flag: 'pain-brumelin' }] },
			{ who: 'berthe', text: 'Qu’est-ce que vous fabriquez ? Vous voulez que la Grise vous mange ? Entrez, j’ai dit !' },
		],
		onEnter: [{ setFlag: 'vu-brumelin' }],
		choices: [
			{
				label: 'Faire un petit signe de la main aux yeux bleus',
				if: [{ notFlag: 'brumelin-salue' }],
				to: 'dernier-regard',
				text: 'Les yeux clignent… et un minuscule « pff ! » répond, comme un rire étouffé.',
				effects: [{ setFlag: 'brumelin-salue' }],
			},
			{ label: 'Entrer dans l’auberge', to: 'salle-arrivee' },
		],
		// Rien n'est proposé : il faut penser au bout de pain du sac, ou au talent du Cœur-sauvage.
		uses: {
			pain: {
				consume: true,
				text: 'Vous lancez le bout de pain vers la brume. On entend croquer, puis un tout petit « merci ! » avec une voix de bouilloire. Les yeux bleus clignent, tout contents.',
				effects: [{ setFlag: 'pain-brumelin' }],
			},
		},
		talents: {
			danseur: {
				text: 'Grâce à votre instinct sauvage, vous poussez un petit sifflement doux, comme pour appeler un animal. Les yeux bleus clignent, et un minuscule « pff ! » vous répond, tout content.',
				effects: [{ setFlag: 'brumelin-salue' }],
			},
		},
	},

	/* ---------------------------------------------------------------- */
	{
		id: 'salle-arrivee',
		place: 'salle-commune',
		title: 'Une soirée qui tourne mal',
		transition: false,
		chapter: 1,
		zone: 'auberge',
		map: false,
		media: { image: 'img-salle-commune', video: 'vid-aubin-entre', music: 'mus-auberge', ambience: 'amb-taverne', sfx: ['sfx-porte'] },
		note: 'Scène d’exposition : présente tous les PNJ du pivot, lance la quête principale et pose la règle de la Grise (elle endort ceux dont elle connaît le nom ; les héros, venus d’ailleurs, sont les seuls à pouvoir sortir, mais pas indéfiniment).',
		lines: [
			{
				who: 'narrateur',
				text: 'Il fait chaud. Ça sent la soupe aux poireaux et le feu de bois. Une grande cheminée ronfle au fond de la salle.',
			},
			{
				who: 'narrateur',
				text: 'Près du feu, un très vieil homme aux yeux tout blancs caresse une carte posée sur ses genoux. Dans un coin, un soldat grisonnant souffle sur sa soupe. Et à une table couverte de breloques, un homme à la moustache fine vous fait un grand sourire.',
			},
			{ who: 'berthe', text: 'Moi c’est Berthe. Asseyez-vous. Une soupe pour chacun, c’est la maison qui offre : par ce temps, on ne fait pas payer les gens perdus.' },
			{ who: 'narrateur', text: 'BLAM ! La porte s’ouvre violemment. La pluie et la brume s’engouffrent. Un homme couvert de farine, une torche à la main, crie :' },
			{ who: 'aubin', text: 'Lisette ! Ma Lisette a disparu ! Sa fenêtre est grande ouverte… et dehors, il y a des lumières bleues partout dans la brume !' },
			{ who: 'narrateur', text: 'Au même instant, DONG ! DONG ! DONG ! La cloche de l’église sonne l’alarme. Des cris dans la rue. Des villageois se ruent dans l’auberge, une mère serre deux petits contre elle.' },
			{ who: 'brac', text: 'La Grise descend dans les rues ! Fermez cette porte ! Les tables, les bancs, tout ce que vous trouvez !' },
			{ who: 'narrateur', text: 'On pousse les tables contre la porte. Deux hommes portent un garde du guet. Il dort, la tête ballante, avec un drôle de petit sourire. On a beau le secouer, l’appeler… il ne se réveille pas.' },
			{ who: 'brac', text: 'Mathis est sorti chercher la petite il y a une heure. On l’a trouvé couché au milieu de la rue. C’est la Grise : elle endort tous ceux qui entrent dedans.' },
			{ who: 'aubin', text: 'Je m’en moque ! Ma fille est dehors ! Elle a dix ans ! Laissez-moi passer !' },
			{ who: 'narrateur', text: 'Brac et deux hommes le retiennent de force. Sous la porte barricadée, un filet de brume se glisse et rampe sur le plancher. Les bougies faiblissent. Une vieille femme, tout près, bâille… et chancelle. Berthe la tire en arrière.' },
			{ who: 'ossian', text: 'Écoutez-moi. La Grise retient les noms. Elle connaît le mien, celui de Berthe, celui de la petite. Elle endort tous ceux qu’elle connaît.' },
			{ who: 'ossian', text: 'Mais vous… vous venez d’ailleurs, et vous avez traversé la Grise ce soir sans fermer l’œil. Elle ne vous connaît pas. Pas encore.' },
			{ who: 'ossian', text: 'Plus vous resterez dans la vallée, plus elle apprendra qui vous êtes. À l’aube, elle saura vos noms. Alors ne les dites jamais dans la brume… et faites vite.' },
			{ who: 'narrateur', text: 'Un silence tombe sur la salle. Puis tous les regards se tournent… vers vous.' },
			{ who: 'berthe', text: 'Vous êtes les seuls qui puissent sortir. Je vous en supplie… ramenez-la.' },
		],
		onEnter: [{ setFlag: 'regle-des-noms' }, { setFlag: 'mathis-endormi' }],
		// La quête s'annonce quand le groupe l'accepte (sa réponse à Berthe), pas pendant qu'on la lui demande.
		choices: [
			{
				label: '« On va la retrouver. On vous le promet. »',
				to: 'salle-commune',
				effects: [{ quest: 'q-lisette', status: 'active' }, { setFlag: 'promesse-berthe' }],
			},
			{
				label: 'Avaler la soupe en vitesse, puis se mettre en route',
				to: 'salle-commune',
				effects: [{ quest: 'q-lisette', status: 'active' }, { heal: 'full' }],
			},
		],
	},

	/* ---------------------------------------------------------------- */
	{
		id: 'salle-commune',
		place: 'salle-commune',
		title: 'La salle commune',
		chapter: 1,
		zone: 'auberge',
		hub: true,
		media: { image: 'img-salle-commune', video: 'vid-salle-commune', music: 'mus-auberge', ambience: 'amb-taverne' },
		note: 'PIVOT DU CHAPITRE 1. Les lignes s’adaptent à ce que le groupe sait déjà.',
		lines: [
			{ who: 'narrateur', text: 'La salle commune du Chaudron Fêlé. La porte est barricadée, les villageois réfugiés se serrent autour du feu. Dehors, la pluie frappe les carreaux.' },
			{
				who: 'narrateur',
				text: 'Pour retrouver Lisette, il faudrait des indices. Les gens d’ici savent peut-être quelque chose… et dehors, il y a la cour, le village, la forêt.',
				if: [{ cluesAmong: LEADS, under: 1 }],
			},
			{
				who: 'narrateur',
				text: 'Vous avez un premier indice. Encore un, et vous saurez où chercher.',
				if: [{ cluesAmong: LEADS, atLeast: 1 }, { notFlag: 'pret-a-partir' }],
			},
			{ who: 'berthe', text: 'Vous en savez assez maintenant. Allez-y, vite… avant que la Grise n’apprenne vos noms.', if: [{ flag: 'pret-a-partir' }] },
		],
		onEnter: [{ setFlag: 'pret-a-partir', if: [{ cluesAmong: LEADS, atLeast: 2 }] }],
	},

	/* ---------------------------------------------------------------- */
	{
		id: 'berthe',
		place: 'salle-commune',
		title: 'Berthe Mâchefer',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', closeup: 'img-gros-plan-berthe', music: 'mus-auberge', ambience: 'amb-taverne' },
		lines: [
			{ who: 'berthe', text: 'Qu’est-ce qu’il y a, mes poussins ? Encore faim ?', if: [{ visited: 'cuisine' }] },
			{ who: 'berthe', text: 'Ah, mes aventuriers ! Je vous écoute, mais faites vite, j’ai des rats qui me dévorent la cuisine.', if: [{ notVisited: 'cuisine' }] },
		],
		choices: [
			{ label: '« Parlez-nous de Lisette. »', to: 'berthe-lisette' },
			{ label: '« C’est quoi, cette brume ? »', to: 'berthe-brume' },
			{
				label: '« Des rats ? On peut vous aider ! »',
				to: 'cuisine',
				if: [{ quest: 'q-cave', status: 'none' }],
				effects: [{ quest: 'q-cave', status: 'active' }],
			},
			{
				label: '« Il nous faudrait des provisions pour la route. »',
				to: 'berthe',
				once: true,
				text: 'Berthe vous fourre une énorme saucisse fumée dans le sac : « On ne part jamais le ventre vide ! »', effects: [{ addItem: 'saucisse' }],
			},
		],
	},
	{
		id: 'berthe-lisette',
		place: 'salle-commune',
		title: 'Berthe parle de Lisette',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', closeup: 'img-gros-plan-berthe', music: 'mus-auberge', ambience: 'amb-taverne' },
		lines: [
			{
				who: 'berthe',
				text: 'Lisette ? Une petite futée, toujours fourrée avec mon neveu Tilo. Il garde les chevaux, dans l’écurie, au fond de la cour. Si quelqu’un sait quelque chose, c’est lui.',
			},
			{ who: 'berthe', text: 'Mais il ne parle pas facilement quand il a peur, le petit. Soyez gentils avec lui.' },
		],
		choices: [
			{ label: 'Aller voir Tilo à l’écurie', to: 'cour' },
			{ label: 'Poser une autre question', to: 'berthe' },
		],
	},
	{
		id: 'berthe-brume',
		place: 'salle-commune',
		title: 'Berthe parle de la Grise',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', closeup: 'img-gros-plan-berthe', music: 'mus-mystere', ambience: 'amb-taverne' },
		lines: [
			{
				who: 'berthe',
				text: 'La Grise ? Elle a toujours été là, au fond des ravins. Mais depuis sept nuits, elle monte, elle monte… Les lanternes s’éteignent toutes seules, les bêtes s’endorment dans les prés. Et ce soir, pour la première fois, elle est descendue jusque dans les rues.',
			},
			{ who: 'berthe', text: 'Le vieil Ossian, là, près du feu, il dit que c’est à cause d’une vieille légende. Moi je dis que c’est à cause d’une mauvaise humeur du ciel.' },
		],
		choices: [
			{ label: 'Aller écouter Ossian', to: 'ossian' },
			{ label: 'Poser une autre question', to: 'berthe' },
		],
	},

	/* ---------------------------------------------------------------- */
	{
		id: 'ossian',
		place: 'salle-commune',
		title: 'Le vieil Ossian',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', closeup: 'img-gros-plan-ossian', music: 'mus-mystere', ambience: 'amb-taverne' },
		note: 'Ossian n’est pas un veilleur : c’est un vieil aveugle qui sait les vieilles histoires. D’abord la Grise qui fait peur ; avec la carte des veilleurs ET la vision du puits, la légende de la Dame (le retournement).',
		lines: [
			{ who: 'ossian', text: 'Des pas jeunes… et un peu mouillés. Asseyez-vous, voyageurs. Mes yeux ne voient plus rien, mais mes oreilles voient tout.', if: [{ notVisited: 'ossian-legende' }] },
			{ who: 'ossian', text: 'Ah, vous revoilà. Que puis-je pour vous ?', if: [{ visited: 'ossian-legende' }] },
			{ who: 'ossian', text: 'Vous sentez la brume… Vous avez dormi dedans, n’est-ce pas ? Et elle vous a chanté quelque chose. Je l’entends encore dans votre voix.', if: [{ flag: 'reve-dame' }, { notVisited: 'ossian-dame' }] },
			// Des indices pour penser au sac, sans jamais proposer l'objet tout prêt.
			{ who: 'ossian', text: 'Tiens… ça sent la pierre froide et le vieux cuir, dans votre sac. Quelque chose de très, très ancien. Mais à quoi bon me le montrer, si l’on ne sait pas qui vit au bout de ces chemins ?', if: [{ item: 'carte-veilleurs' }, { notFlag: 'vision-sanctuaire' }, { notVisited: 'ossian-dame' }] },
			{ who: 'ossian', text: 'Vous avez la voix de ceux qui ont vu quelque chose… quelque chose qu’on n’oublie pas. Et ce vieux cuir, dans votre sac : montrez-le-moi donc.', if: [{ item: 'carte-veilleurs' }, { flag: 'vision-sanctuaire' }, { notVisited: 'ossian-dame' }] },
		],
		choices: [
			{ label: '« Racontez-nous la légende de la Grise. »', to: 'ossian-legende' },
			{ label: '« Lisette a dessiné une dame grise qui pleure. Vous lui avez parlé d’elle ? »', to: 'ossian-dessin', if: [{ clue: 'dessin-lisette' }, { notVisited: 'ossian-dessin' }] },
		],
		uses: {
			'carte-veilleurs': { to: 'ossian-dame', if: [{ flag: 'vision-sanctuaire' }] },
		},
	},
	{
		id: 'ossian-dessin',
		place: 'salle-commune',
		title: 'Le dessin de Lisette',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', closeup: 'img-gros-plan-ossian', music: 'mus-mystere', ambience: 'amb-taverne' },
		note: 'Indice qui ouvre une conversation : le dessin trouvé en fouillant la chambre de Lisette.',
		lines: [
			{ who: 'narrateur', text: 'Vous glissez le dessin entre les vieilles mains d’Ossian. Il ne peut pas le voir, mais il sourit en sentant les traits de craie sous ses doigts.' },
			{ who: 'ossian', text: 'Elle venait souvent m’écouter, la petite. Il y a trois jours, je lui ai raconté la Grise, pour lui faire un peu peur. Elle n’a pas eu peur du tout.' },
			{ who: 'ossian', text: 'Elle m’a demandé : « Et si elle était juste triste, la Grise ? Si quelqu’un lui tenait compagnie ? » Ah… Si un feu-follet est venu la chercher, elle l’a suivi de bon cœur.' },
		],
		onEnter: [{ clue: 'legende' }, { xp: 1 }],
		choices: [{ label: '« Racontez-nous la légende de la Grise. »', to: 'ossian-legende' }],
	},
	{
		id: 'ossian-legende',
		place: 'salle-commune',
		title: 'La légende de la Grise',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', closeup: 'img-gros-plan-ossian', music: 'mus-mystere', ambience: 'amb-taverne' },
		lines: [
			{ who: 'ossian', text: 'La Grise… On la voit quand la brume monte du Bois-Noir. Une grande ombre, plus grise que la nuit, qui glisse entre les maisons sans faire un bruit.' },
			{ who: 'ossian', text: 'Elle prend les enfants qui traînent dehors. Ma grand-mère disait : ferme tes volets, souffle ta chandelle, et ne réponds jamais quand on chante dans la brume.' },
			{ who: 'ossian', text: 'La dernière fois qu’elle est descendue, j’étais plus petit que vous. Et cette nuit… elle est revenue. Si Lisette est dehors… Ne sortez jamais seuls, mes enfants.' },
			{ who: 'ossian', text: 'Une dame qui chante, dites-vous ? Venez donc me raconter ça, et montrez-moi ce que vous avez trouvé…', if: [{ flag: 'vision-sanctuaire' }, { notVisited: 'ossian-dame' }] },
		],
		onEnter: [{ clue: 'legende' }],
	},
	{
		id: 'ossian-dame',
		place: 'salle-commune',
		title: 'La Dame de l’Aube',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', closeup: 'img-gros-plan-ossian', music: 'mus-mystere', ambience: 'amb-taverne' },
		note: 'Le retournement : la Grise n’est pas un monstre. Il faut la carte des veilleurs (la crypte) et la vision (le puits). Ossian ne donne jamais son nom : il est gardé pour la fresque du ravin.',
		lines: [
			{ who: 'narrateur', text: 'Vous posez la carte des veilleurs entre les mains d’Ossian. Ses doigts suivent les chemins gravés, lentement… et s’arrêtent sur une petite lanterne, tout au cœur du bois.' },
			{ who: 'ossian', text: 'Une carte des veilleurs… Alors ils ont vraiment existé. Et vous dites qu’au fond du puits, vous avez vu une dame qui chante ? Pas un monstre… une dame ?' },
			{ who: 'ossian', text: 'Alors c’est vrai, ce que disait ma grand-mère… La Grise n’a pas toujours été grise. On l’appelait la Dame de l’Aube. Elle gardait une lanterne merveilleuse, là, au cœur du Bois-Noir.' },
			{ who: 'ossian', text: 'Des veilleurs entretenaient sa lumière et lui tenaient compagnie. Puis ils sont partis, un à un. Il ne lui est resté que le Cœur de la lanterne : une pierre dorée, qui brillait encore un peu.' },
			{ who: 'ossian', text: 'Si la brume descend ce soir, c’est que quelqu’un a pris ce Cœur. Et si elle chante, c’est qu’elle est bien seule… Peut-être que Lisette est allée lui tenir compagnie.' },
			{ who: 'ossian', text: 'Son sanctuaire est au-delà du gué du Héron. Mais méfiez-vous : à force de dormir, elle a oublié bien des choses. Jusqu’à son propre nom, dit-on.' },
		],
		onEnter: [{ clue: 'legende' }, { quest: 'q-coeur', status: 'active' }, { xp: 1 }],
	},

	/* ---------------------------------------------------------------- */
	{
		id: 'gaspard',
		place: 'salle-commune',
		title: 'L’étal de Gaspard',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', closeup: 'img-gros-plan-gaspard', music: 'mus-auberge', ambience: 'amb-taverne' },
		lines: [
			{ who: 'gaspard', text: 'Approchez, approchez, jeunes gens ! Gaspard Belle-Langue, pour vous servir ! Peignes en os, rubans de soie, et surtout… mes célèbres amulettes anti-brume ! Cinq pièces seulement !' },
			{ who: 'gaspard', text: 'Ah, vous encore… Vous ne voulez toujours pas d’amulette ?', if: [{ flag: 'gaspard-mefiant' }, { notFlag: 'coeur-force' }] },
			{ who: 'gaspard', text: 'Vous… Mon coffret a été ouvert, je le sais ! Si c’est vous qui avez la pierre… gardez-la. Elle me donne des cauchemars. Une dame grise qui pleure, toutes les nuits.', if: [{ flag: 'coeur-force' }, { notFlag: 'gaspard-avoue' }] },
			// L'échoppe : la pierre dorée n'est à vendre qu'une fois qu'on sait qu'elle existe. Chère : il faudra des missions.
			{ who: 'gaspard', text: 'Et pour les vrais connaisseurs… une pierre dorée, très rare, tiède comme une main. Quinze pièces. Pas une de moins.', if: [{ any: [{ clue: 'coffret' }, { clue: 'pierre-gaspard' }] }, { notItem: 'coeur-aube' }, { notFlag: 'gaspard-avoue' }] },
			{ who: 'gaspard', text: 'Une affaire, mes amis, une affaire ! …Et entre nous, je dormirai mieux sans elle.', if: [{ item: 'coeur-aube' }, { notFlag: 'coeur-force' }, { notFlag: 'gaspard-avoue' }] },
			// La boîte de la Dame, prise au sanctuaire avec le Cœur : chère, pour qu'on ne règle pas le puits d'un coup.
			{ who: 'gaspard', text: 'Et ceci… une boîte à musique très ancienne, trouvée… euh, rapportée de très loin. Écoutez-moi cette berceuse ! Seize pièces, et c’est donné.', if: [{ notItem: 'boite-musique' }, { notFlag: 'puits-fini' }] },
		],
		shop: GASPARD_SHOP,
		choices: [
			{
				label: 'Examiner une amulette de près',
				if: [{ notFlag: 'amulette-fausse' }],
				check: {
					stat: 'esprit',
					difficulty: 'moyen',
					success: {
						to: 'gaspard-fausse',
						effects: [{ setFlag: 'amulette-fausse' }, { quest: 'q-gaspard', status: 'active' }],
					},
					failure: {
						to: 'gaspard',
						text: 'Ça a l’air d’une vraie amulette… enfin, vous croyez.',
					},
				},
			},
			{
				label: '« Le sergent Brac aimerait vous dire deux mots… »',
				if: [{ flag: 'brac-menace' }, { notFlag: 'gaspard-avoue' }, { notItem: 'coeur-aube' }],
				to: 'gaspard-avoue',
				text: 'Gaspard jette un coup d’œil vers le coin du sergent. Brac lève lentement les yeux de sa soupe… et fronce un sourcil. Gaspard devient tout pâle.',
			},
			{
				label: '« Vous êtes arrivé quand, à Combeloup ? »',
				if: [{ notClue: 'pierre-gaspard' }],
				check: {
					stat: 'charme',
					difficulty: 'moyen',
					success: { to: 'gaspard-gaffe' },
					failure: {
						to: 'gaspard',
						text: 'Gaspard éclate de rire et change de sujet : « Moi ? Je suis de partout et de nulle part ! Un ruban ? »',
					},
				},
			},
			{
				label: '« On a vu ce qu’il y a dans votre coffret. Expliquez-vous ! »',
				if: [{ flag: 'coffret-vu' }, { notFlag: 'gaspard-avoue' }],
				check: {
					stat: 'charme',
					difficulty: 'moyen',
					success: { to: 'gaspard-avoue' },
					failure: { to: 'gaspard-nie' },
				},
			},
		],
	},
	{
		id: 'gaspard-fausse',
		place: 'salle-commune',
		title: 'Une drôle d’amulette',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', closeup: 'img-gros-plan-gaspard', music: 'mus-auberge', ambience: 'amb-taverne' },
		shop: GASPARD_SHOP,
		// La conversation continue : les autres questions à Gaspard restent proposées.
		next: 'gaspard',
		lines: [
			{ who: 'narrateur', text: 'En grattant un peu avec l’ongle, la peinture dorée s’écaille : dessous, c’est un vulgaire caillou de rivière ! Ces amulettes ne protègent de rien du tout.' },
			{ who: 'gaspard', text: 'Ahem… C’est… c’est la protection qui s’use, voilà. Normal. Très normal.' },
		],
		choices: [
			{ label: '« Le sergent Brac va adorer cette histoire… »', to: 'brac' },
		],
	},
	{
		id: 'gaspard-gaffe',
		place: 'salle-commune',
		title: 'Gaspard parle trop',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', closeup: 'img-gros-plan-gaspard', music: 'mus-tension', ambience: 'amb-taverne' },
		shop: GASPARD_SHOP,
		// La conversation continue : les autres questions à Gaspard restent proposées.
		next: 'gaspard',
		lines: [
			{ who: 'gaspard', text: 'Il y a sept jours ! Je suis passé par le Bois-Noir, un raccourci. Des ruines magnifiques, et là, sur une sorte d’autel, j’ai trouvé une pierre qui brillait comme un…' },
			{ who: 'gaspard', text: '…euh. Comme un rien du tout. Je n’ai rien trouvé. Je n’ai rien dit. Il fait chaud ici, non ?' },
			{ who: 'narrateur', text: 'Sept jours. Exactement le jour où la Grise a commencé à monter…' },
		],
		onEnter: [{ clue: 'pierre-gaspard' }],
	},
	{
		id: 'gaspard-avoue',
		place: 'salle-commune',
		title: 'Gaspard avoue tout',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', closeup: 'img-gros-plan-gaspard', music: 'mus-mystere', ambience: 'amb-taverne' },
		shop: GASPARD_SHOP,
		// La conversation continue : les autres questions à Gaspard restent proposées.
		next: 'gaspard',
		lines: [
			{ who: 'gaspard', text: 'D’accord, d’accord ! Je l’ai prise, cette pierre. Elle était si belle… Je me disais qu’un riche seigneur me l’achèterait une fortune.' },
			{ who: 'gaspard', text: 'Mais depuis, je fais des cauchemars. Une dame toute grise qui pleure. Tenez, prenez-la. Je n’en veux plus. Et… dites à la petite que je suis désolé.' },
			{ who: 'gaspard', text: 'Et ce n’est pas tout. J’ai crié mon nom dans la brume, au sanctuaire, pour me donner du courage. Depuis deux jours, je n’arrive plus à garder les yeux ouverts… Elle me connaît, maintenant.', if: [{ flag: 'regle-des-noms' }] },
			{ who: 'narrateur', text: 'Il vous tend un petit coffret. Dedans, une pierre dorée, tiède comme une main, qui bat tout doucement. Le Cœur de l’Aube.' },
		],
		onEnter: [
			{ addItem: 'coeur-aube' },
			{ setFlag: 'gaspard-avoue' },
			{ clue: 'pierre-gaspard' },
			{ quest: 'q-coeur', status: 'active' },
			{ quest: 'q-gaspard', status: 'done' },
		],
	},
	{
		id: 'gaspard-nie',
		place: 'salle-commune',
		title: 'Gaspard nie tout',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', closeup: 'img-gros-plan-gaspard', music: 'mus-tension', ambience: 'amb-taverne' },
		shop: GASPARD_SHOP,
		// La conversation continue : les autres questions à Gaspard restent proposées.
		next: 'gaspard',
		lines: [
			{ who: 'gaspard', text: 'Un coffret ? Quel coffret ? Vous avez rêvé, mes jeunes amis. C’est la brume, ça donne des visions.' },
			{ who: 'narrateur', text: 'Il serre sa besace contre lui et jette des coups d’œil inquiets vers la porte. Il ne vous lâchera rien comme ça… mais vous savez où regarder.' },
		],
		onEnter: [{ setFlag: 'gaspard-mefiant' }],
	},

	/* ---------------------------------------------------------------- */
	{
		id: 'brac',
		place: 'salle-commune',
		title: 'Le sergent Brac',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', closeup: 'img-gros-plan-brac', music: 'mus-auberge', ambience: 'amb-taverne' },
		lines: [
			{ who: 'brac', text: 'Hmpf. Des étrangers que la Grise laisse tranquilles… J’aurais donné ma moustache pour être à votre place. Moi, je ne peux même pas passer cette porte.' },
			{ who: 'brac', text: 'Écoutez un vieux soldat : la cour et la place, allez-y. Mais ne traînez pas dehors. Chaque minute dans la brume, elle apprend un peu mieux qui vous êtes. Revenez souffler ici entre deux sorties.' },
			{
				who: 'brac',
				text: 'Quoi, des cailloux peints ? Ce Gaspard… Je l’ai à l’œil depuis qu’il est arrivé. Mais un caillou peint, ce n’est pas un crime. Trouvez-moi mieux que ça.',
				if: [{ flag: 'amulette-fausse' }],
			},
		],
		choices: [
			{ label: '« Vous avez une idée de ce qui est arrivé à Lisette ? »', to: 'brac-lisette' },
			{ label: 'Lui parler de la berceuse du puits', to: 'brac-berceuse', if: [{ visited: 'puits' }, { notVisited: 'brac-berceuse' }] },
			{ label: '« Gaspard cache un coffret qui brille, sous la bâche de sa roulotte. »', to: 'brac-gaspard', if: [{ clue: 'coffret' }, { notFlag: 'brac-menace' }, { notFlag: 'gaspard-avoue' }] },
			{
				label: '« Gaspard a ramassé une pierre sur un autel, dans le Bois-Noir. »',
				to: 'brac-gaspard',
				if: [{ clue: 'pierre-gaspard' }, { notClue: 'coffret' }, { notFlag: 'brac-menace' }, { notFlag: 'gaspard-avoue' }],
			},
		],
	},
	{
		id: 'brac-lisette',
		place: 'salle-commune',
		title: 'Brac se confie',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', closeup: 'img-gros-plan-brac', music: 'mus-mystere', ambience: 'amb-taverne' },
		lines: [
			{ who: 'brac', text: 'Quand j’étais gamin, mon petit frère a suivi une lumière bleue dans la forêt. On l’a retrouvé le lendemain, endormi au pied d’un arbre, en pleine forme. Il disait qu’une dame triste lui avait chanté des chansons.' },
			{ who: 'brac', text: 'Il dormait comme Mathis ce soir, avec le même sourire. Le lendemain, la brume est redescendue et il s’est réveillé. Mais cette fois… elle ne redescend pas. Trouvez où elle a emmené la petite.' },
		],
	},
	{
		id: 'brac-berceuse',
		place: 'salle-commune',
		title: 'La chanson du frère de Brac',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', closeup: 'img-gros-plan-brac', music: 'mus-mystere', ambience: 'amb-taverne' },
		note: 'Fil de la berceuse : relie le puits, le frère de Brac et la Dame Grise. Brac devient un allié (il ne vous rappellera plus à l’auberge).',
		lines: [
			{ who: 'narrateur', text: 'Vous fredonnez les quelques notes entendues au fond du puits. Le sergent repose lentement sa cuillère.' },
			{ who: 'brac', text: 'Cette chanson… Mon petit frère la chantonnait encore des semaines après. Celle de la dame triste, dans la forêt.' },
			{ who: 'brac', text: 'Si elle chante de nouveau, c’est qu’elle a pris la petite. Et qu’elle ne lui fera pas de mal. Mon frère est revenu, lui.' },
			{ who: 'brac', text: 'Allez-y quand vous voudrez, je garderai la porte. Mais ne vous perdez pas dans la Grise : plus vous y traînez, plus elle vous connaît.' },
		],
		onEnter: [{ setFlag: 'brac-allie' }, { xp: 1 }],
		choices: [{ label: '« Merci, sergent. On fera attention. »', to: 'salle-commune' }],
	},

	{
		id: 'brac-gaspard',
		place: 'salle-commune',
		title: 'Le sergent fronce les sourcils',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', closeup: 'img-gros-plan-brac', music: 'mus-tension', ambience: 'amb-taverne' },
		note: 'Indice qui ouvre une conversation : ce qu’on sait de Gaspard (roulotte ou bavardage) donne un moyen de le faire avouer sans dé.',
		lines: [
			{ who: 'brac', text: 'Une pierre qui brille, prise dans les ruines du Bois-Noir… Le jour où la Grise a commencé à monter.' },
			{ who: 'brac', text: 'Un caillou peint, ce n’était pas un crime. Mais voler dans un sanctuaire, si. Allez dire à ce beau parleur que le sergent Brac aimerait lui dire deux mots. Vous verrez sa tête.' },
		],
		onEnter: [{ setFlag: 'brac-menace' }],
		choices: [{ label: 'Retourner voir Gaspard', to: 'gaspard' }],
	},
	{
		id: 'aubin',
		place: 'salle-commune',
		title: 'Aubin le meunier',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', closeup: 'img-gros-plan-aubin', music: 'mus-mystere', ambience: 'amb-taverne' },
		lines: [
			{ who: 'narrateur', text: 'Aubin est assis par terre, le dos contre la porte barricadée, sa torche éteinte entre les mains. Il sursaute quand vous approchez.', if: [{ firstVisit: true }] },
			{ who: 'aubin', text: 'Vous allez la chercher ? Merci… merci. Lisette a des nattes brunes et une écharpe rouge, elle ne la quitte jamais.' },
			{ who: 'aubin', text: 'Ces derniers jours, elle parlait de lumières bleues dans la forêt. Je croyais que c’étaient des histoires…' },
			{ who: 'aubin', text: 'Allez voir sa chambre, sous le toit du moulin. Je n’ai touché à rien. Mais la bougie s’est éteinte, et il y fait noir comme dans un four… Prenez de quoi vous éclairer.', if: [{ firstVisit: true }] },
		],
		choices: [
			{
				label: 'Le réconforter',
				once: true,
				check: {
					stat: 'charme',
					difficulty: 'facile',
					success: {
						to: 'salle-commune',
						text: 'Aubin respire un grand coup et sourit un peu. « Vous avez raison. Elle est maligne, ma Lisette. »',
						effects: [{ xp: 1 }],
					},
					failure: { to: 'salle-commune', text: 'Aubin hoche la tête sans vous entendre vraiment. Il se remet à fixer la porte, comme s’il pouvait voir au travers.' },
				},
			},
		],
	},

	/* ---------------------------------------------------------------- */
	{
		id: 'cuisine',
		place: 'cuisine',
		title: 'La cuisine de Berthe',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-cuisine', music: 'mus-auberge', ambience: 'amb-cuisine', sfx: ['sfx-rats'] },
		lines: [
			{ who: 'narrateur', text: 'La cuisine est un fouillis de marmites en cuivre et de saucisses pendues. Deux rats filent entre vos jambes et disparaissent sous un buffet.', if: [{ firstVisit: true }] },
			{ who: 'berthe', text: 'Vous voyez ? Ils sortent de la cave, là, par la trappe. Ça fait trois nuits qu’ils ont peur de quelque chose, en bas. Moi je n’y descends plus.', if: [{ firstVisit: true }] },
			{ who: 'berthe', text: 'Alors, ces rats ? La trappe est toujours là, hein. Moi je n’y descends pas.', if: [{ firstVisit: false }, { quest: 'q-cave', status: 'active' }, { notVisited: 'cave' }] },
			{ who: 'narrateur', text: 'Sous le buffet, les rats couinent toujours. Berthe tourne sa soupe en jetant des coups d’œil inquiets vers la trappe.', if: [{ quest: 'q-cave', status: 'active' }, { visited: 'cave' }] },
			{ who: 'narrateur', text: 'Tout est calme, maintenant : plus un rat dans la cuisine. Berthe chantonne en remuant sa soupe.', if: [{ quest: 'q-cave', status: 'done' }] },
			{ who: 'berthe', text: 'Alors ? Plus un bruit, en bas… Venez par ici, mes poussins, que je vous paie !', if: [{ flag: 'cave-finie' }, { notFlag: 'cave-payee' }] },
		],
		onEnter: [{ quest: 'q-cave', status: 'active' }],
		choices: [
			{ label: 'Soulever la trappe et descendre à la cave', to: 'cave', if: [{ quest: 'q-cave', status: 'active' }] },
			{ label: 'Réclamer sa récompense à Berthe', to: 'cave-recompense', if: [{ flag: 'cave-finie' }, { notFlag: 'cave-payee' }] },
		],
	},
	/*
	 * Le lard fumé (une pastille de la carte) : une petite tentation, et ce qu'elle coûte.
	 * Chiper le lard : Berthe vous prend la main dans le sac, et pour vous faire pardonner, ce sont ses rats (sans récompense).
	 * La cave faite par la mission (sans rien chiper), Berthe donne le lard en récompense : la pastille disparaît aussi.
	 * Ne pas y toucher : Berthe arrive ; il faut alors la convaincre (le Barde chante, le Mage fait un tour, ou un jet de
	 * Charme), sinon rien. Dans tous les cas, l'histoire du four se termine là (la pastille disparaît).
	 */
	{
		id: 'lard',
		place: 'cuisine',
		title: 'Le lard fumé',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-cuisine', music: 'mus-auberge', ambience: 'amb-cuisine' },
		lines: [
			{ who: 'narrateur', text: 'Près de la cheminée, pendu à un crochet, un gros morceau de lard fumé. Ça sent si bon que vous en avez l’eau à la bouche.' },
			{ who: 'narrateur', text: 'Berthe est à l’autre bout de la cuisine, le nez dans sa soupe. Personne ne regarde…' },
		],
		choices: [
			{
				label: 'Chiper le lard, vite !',
				to: 'lard-pris',
				text: 'Vous tendez la main… vos doigts frôlent le lard tout fumé…',
				// Berthe donnera sa mission des rats en pénitence, si elle ne l'a pas déjà confiée.
				effects: [{ setFlag: 'cave-penitence', if: [{ quest: 'q-cave', status: 'none' }] }],
			},
			{ label: 'Ne pas y toucher', to: 'lard-berthe' },
		],
	},
	{
		id: 'lard-pris',
		place: 'cuisine',
		title: 'La main dans le pétrin',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-cuisine', music: 'mus-auberge', ambience: 'amb-cuisine' },
		lines: [
			{ who: 'berthe', text: 'HOP-HOP-HOP ! Je vous vois, petits chapardeurs ! Ce lard-là, c’est pour les réfugiés !' },
			{ who: 'narrateur', text: 'Berthe raccroche le lard à son crochet et vous fait les gros yeux, sa grande cuillère en bois pointée sur votre nez.' },
			{
				who: 'berthe',
				text: 'Pour vous faire pardonner, vous allez me rendre un service. Ma cave est pleine de rats, et ils ont peur de quelque chose, en bas. Allez donc voir ce que c’est !',
				if: [{ flag: 'cave-penitence' }],
			},
			{
				who: 'berthe',
				text: 'Et pour vous faire pardonner, vous allez enfin vous occuper de mes rats. La trappe est là. Allez, ouste !',
				if: [{ quest: 'q-cave', status: 'active' }, { notFlag: 'cave-penitence' }],
			},
			{
				who: 'berthe',
				text: 'Bon… vous m’avez débarrassée des rats, alors je passe l’éponge. Mais pas touche à mon lard !',
				if: [{ quest: 'q-cave', status: 'done' }],
			},
		],
		onEnter: [{ setFlag: 'lard-fini' }, { quest: 'q-cave', status: 'active' }],
		choices: [{ label: 'Soulever la trappe et descendre à la cave', to: 'cave', if: [{ quest: 'q-cave', status: 'active' }] }],
	},
	{
		id: 'lard-berthe',
		place: 'cuisine',
		title: 'Berthe vous surprend',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-cuisine', music: 'mus-auberge', ambience: 'amb-cuisine' },
		lines: [
			{ who: 'narrateur', text: 'Vous gardez les mains dans les poches. Trop tard pour filer : Berthe s’est retournée.' },
			{ who: 'berthe', text: 'Tiens, tiens… Qu’est-ce que vous faites dans ma cuisine, vous ?' },
		],
		choices: [{ label: '« Rien, rien… C’est que votre lard sent tellement bon ! »', to: 'lard-envie' }],
	},
	{
		id: 'lard-envie',
		place: 'cuisine',
		title: 'Le lard de Berthe',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-cuisine', music: 'mus-auberge', ambience: 'amb-cuisine' },
		lines: [
			{ who: 'berthe', text: 'Bon ? Il est DÉLICIEUX, mon lard. Mais il est pour les réfugiés, pas pour les gourmands.' },
			{ who: 'narrateur', text: 'Elle croise les bras. Pourtant, au coin de sa bouche, il y a comme un petit sourire…' },
		],
		// Rien ne le dit : c'est aux joueurs de penser à la musique du Barde ou au tour du Mage. Ça marche à coup sûr.
		talents: {
			barde: {
				to: 'lard-donne',
				text: 'Grâce à votre oreille fine, vous savez exactement quoi faire : vous fredonnez une vieille chanson de cuisine, en tapant le rythme sur une marmite. Berthe éclate de rire et se met à chanter avec vous !',
			},
			mage: {
				to: 'lard-donne',
				text: 'Grâce à votre magie, vous claquez des doigts : la louche de Berthe se soulève toute seule, fait trois petits tours dans les airs et retombe dans la soupe en saluant. Berthe en reste bouche bée… puis elle applaudit !',
			},
		},
		choices: [
			{
				label: 'Faire les yeux doux à Berthe',
				check: {
					stat: 'charme',
					difficulty: 'moyen',
					success: { to: 'lard-donne', text: 'Vous lui faites vos plus beaux yeux de chaton. Berthe tient bon… deux secondes. Puis elle fond.' },
					failure: {
						to: 'lard-refus',
						text: 'Vous lui faites vos plus beaux yeux de chaton. Berthe hausse un sourcil : « Ça marche peut-être avec votre mère, ça. Pas avec moi ! »',
					},
				},
			},
			{ label: 'Tant pis, laisser Berthe à sa soupe', to: 'cuisine', text: 'Vous reculez sur la pointe des pieds. Berthe retourne à ses marmites en chantonnant.' },
		],
	},
	{
		id: 'lard-donne',
		place: 'cuisine',
		title: 'Un morceau de lard',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-cuisine', music: 'mus-auberge', ambience: 'amb-cuisine' },
		lines: [
			{ who: 'berthe', text: 'Allez, ça va pour cette fois. Tenez, mes poussins. Mais ne le mangez pas tout de suite !' },
			{ who: 'narrateur', text: 'Elle décroche le lard et vous le tend, enveloppé dans un torchon. Vous le glissez dans le sac… ça peut toujours faire plaisir à quelqu’un.' },
		],
		onEnter: [{ setFlag: 'lard-fini' }, { addItem: 'lard' }],
	},
	{
		id: 'lard-refus',
		place: 'cuisine',
		title: 'Pas de lard pour les gourmands',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-cuisine', music: 'mus-auberge', ambience: 'amb-cuisine' },
		lines: [{ who: 'berthe', text: 'Bien essayé ! Allez, hors de ma cuisine, j’ai trois chaudrons sur le feu.' }],
		onEnter: [{ setFlag: 'lard-fini' }],
	},
	{
		id: 'cave',
		place: 'cave',
		title: 'La cave qui grince',
		chapter: 1,
		zone: 'auberge',
		// Pff parti, chassé ou devenu ami : la cave est calme, et l'on y voit le vieux mur.
		redirects: [{ if: [{ flag: 'cave-finie' }], to: 'cave-calme' }],
		media: { image: 'img-cave', music: 'mus-tension', ambience: 'amb-cave' },
		lines: [
			{ who: 'narrateur', text: 'L’escalier de bois craque sous vos pieds. En bas, il fait froid et humide. Les tonneaux font des ombres bizarres.' },
			{ who: 'narrateur', text: 'Au fond, un tonneau couché tremble tout seul. Et il en sort… de la brume ? Et un tout petit reniflement.' },
		],
		choices: [
			{
				label: 'S’approcher sans faire de bruit',
				check: {
					stat: 'agilite',
					difficulty: 'moyen',
					success: { to: 'cave-tonneau', text: 'Pas un craquement. Vous arrivez juste à côté du tonneau.' },
					failure: {
						to: 'combat-pff',
						text: 'CRAC ! Une marche cède. La chose dans le tonneau pousse un cri aigu et vous saute dessus !',
					},
				},
			},
			{ label: 'Foncer et renverser le tonneau !', to: 'combat-pff' },
			{ label: 'Remonter vite fait', to: 'cuisine' },
		],
	},
	{
		id: 'cave-tonneau',
		place: 'cave',
		title: 'Dans le tonneau',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-pff', music: 'mus-mystere', ambience: 'amb-cave' },
		lines: [
			{ who: 'narrateur', text: 'Dans le tonneau, roulée en boule, il y a une petite créature de brume grise, grande comme un chat, avec d’immenses yeux bleus tout mouillés.' },
			{ who: 'pff', text: 'Pff ! Pff pas méchant ! Pff perdu ! Pas taper Pff !' },
			{ who: 'narrateur', text: 'Ces deux grands yeux bleus… Ce sont ceux qui vous regardaient dans la brume, au bord de la route !', if: [{ flag: 'vu-brumelin' }] },
			{ who: 'pff', text: 'Grand gentil a fait coucou à Pff ! Pff se souvient !', if: [{ flag: 'brumelin-salue' }] },
			{ who: 'pff', text: 'Pain ! Vous êtes pain ! Pain était bon. Pff a encore faim…', if: [{ flag: 'pain-brumelin' }] },
			{ who: 'narrateur', text: 'Ces petites pattes rondes, sur le rebord du tonneau… les mêmes que sur la fenêtre de Lisette !', if: [{ flag: 'traces-brumelin' }] },
			{ who: 'narrateur', text: 'Son petit ventre gargouille. Il renifle vers votre sac, les yeux tout ronds.', if: [{ notFlag: 'pain-brumelin' }] },
		],
		// Pff a faim : le pain, le lard ou la saucisse du sac, ou le talent du Cœur-sauvage, en font un ami sans dé.
		uses: {
			pain: { to: 'pff-ami', consume: true, text: 'Pff attrape le pain à deux mains et le grignote en fermant les yeux de bonheur. Puis il sort du tonneau.' },
			lard: { to: 'pff-ami', consume: true, text: 'Pff renifle le lard, les yeux tout ronds… puis il croque dedans à pleines dents. Il en a plein les moustaches !' },
			saucisse: { to: 'pff-ami', consume: true, text: 'Pff engloutit la saucisse d’un coup. Elle était plus grosse que lui !' },
		},
		talents: {
			danseur: { to: 'pff-ami', text: 'Grâce à votre instinct sauvage, vous vous accroupissez, lentement, et vous lui parlez comme à un petit animal blessé. Pff arrête de trembler et pose sa minuscule main sur la vôtre.' },
		},
		choices: [
			{
				label: 'Lui parler doucement',
				check: {
					stat: 'charme',
					difficulty: 'facile',
					success: { to: 'pff-ami' },
					failure: { to: 'pff-fuit', text: 'Vous tendez la main un peu trop vite. Pff prend peur !' },
				},
			},
			{
				label: 'Lui rappeler le bout de pain de la route',
				to: 'pff-ami',
				if: [{ flag: 'pain-brumelin' }],
				text: 'Pff écarquille les yeux, puis bondit hors du tonneau en battant des mains. Plus besoin de discuter : vous êtes ses amis.',
			},
			{
				label: 'Lui refaire un petit signe de la main',
				to: 'pff-ami',
				if: [{ flag: 'brumelin-salue' }],
				text: 'Pff vous répond par un petit signe, tout content. Il sort du tonneau sans plus trembler.',
			},
			{ label: 'Le chasser de la cave', to: 'combat-pff' },
		],
	},
	{
		id: 'combat-pff',
		place: 'cave',
		title: 'La bestiole de la cave',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-pff', music: 'mus-combat', ambience: 'amb-cave', sfx: ['sfx-ricanement'] },
		lines: [{ who: 'narrateur', text: 'Une petite boule de brume rebondit de tonneau en tonneau en sifflant comme une bouilloire ! Elle est rapide !' }],
		combat: {
			enemy: { name: 'la boule de brume', hearts: 16, difficulty: 'facile', damage: 4, resist: 1, stun: 0.2, spell: { id: 'nuage-endormant', name: 'Nuage endormant', icon: '💤', kind: 'sleep', range: 3, every: 3, prepare: 'gonfle ses joues, toute ronde : un Nuage endormant se prépare !' }, move: 3, brume: true, image: 'img-pff', attack: 'La boule de brume rebondit de tonneau en tonneau et vous fonce dessus en sifflant !' },
			victory: {
				to: 'pff-chasse',
				effects: [{ quest: 'q-cave', status: 'done' }],
			},
			defeat: { to: 'pff-chasse', effects: [{ quest: 'q-cave', status: 'done' }, { heal: 2 }] },
			talk: {
				label: 'Crier « Stop ! On ne te veut pas de mal ! »',
				stat: 'charme',
				difficulty: 'moyen',
				outcome: { to: 'pff-ami' },
			},
		},
	},
	{
		id: 'pff-chasse',
		place: 'cave',
		title: 'La cave est libre',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-cave', music: 'mus-auberge', ambience: 'amb-cave' },
		lines: [
			{ who: 'narrateur', text: 'La petite créature file par le soupirail en laissant derrière elle un filet de brume. Les rats, eux, reviennent tranquillement grignoter leurs miettes à leur place.' },
		],
		onEnter: [{ setFlag: 'pff-chasse' }, { setFlag: 'cave-finie' }],
		choices: [{ label: 'Inspecter la cave', to: 'cave-calme' }],
	},
	{
		id: 'pff-fuit',
		place: 'cave',
		title: 'Pff s’enfuit',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-cave', music: 'mus-auberge', ambience: 'amb-cave' },
		lines: [
			{ who: 'narrateur', text: 'Pff bondit hors du tonneau et disparaît par le soupirail en couinant. Les rats reviennent à leur place, rassurés.' },
			{ who: 'narrateur', text: 'Dommage : il avait l’air de vouloir dire quelque chose…' },
		],
		onEnter: [{ quest: 'q-cave', status: 'done' }, { setFlag: 'cave-finie' }],
		choices: [{ label: 'Inspecter la cave', to: 'cave-calme' }],
	},
	{
		id: 'pff-ami',
		place: 'cave',
		title: 'Un nouvel ami',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-pff', music: 'mus-mystere', ambience: 'amb-cave' },
		note: 'Récompense de la gentillesse : Pff devient un compagnon, compte comme un indice et ouvre un raccourci au chapitre 2.',
		lines: [
			{ who: 'pff', text: 'Gentils ! Gentils grands ! Pff s’appelle Pff. Pff vient de la forêt. Pff perdu à cause de la Grise trop grande.' },
			{ who: 'pff', text: 'Grande Dame Grise triste. Très triste. Quelqu’un a volé sa pierre qui brille. Alors elle dort, et la Grise déborde partout, et Pff tombe dans tonneau.' },
			{ who: 'pff', text: 'Pff connaît chemin secret sous les racines ! Pff vient avec vous ? Oui ? Oui !' },
			{ who: 'pff', text: 'Sur la route, c’était Pff ! Pff vous a suivis jusqu’ici. Pff a eu peur de la grosse dame à la porte, alors Pff est passé par le soupirail.', if: [{ flag: 'vu-brumelin' }] },
			{ who: 'narrateur', text: 'Sans attendre la réponse, Pff saute dans votre sac et ne laisse dépasser que ses deux oreilles.' },
		],
		onEnter: [{ setFlag: 'pff-ami' }, { clue: 'pff' }, { quest: 'q-cave', status: 'done' }, { setFlag: 'cave-finie' }],
		choices: [{ label: 'Inspecter la cave', to: 'cave-calme' }],
	},
	/*
	 * La récompense de la cave, qu'on vient chercher en remontant : la potion, les pièces et le lard fumé.
	 * Le lard chipé : ni pièces ni lard… sauf si l'on s'est fait ami de Pff (le rachat). La pastille du lard disparaît.
	 */
	{
		id: 'cave-recompense',
		place: 'cuisine',
		title: 'La récompense de Berthe',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-cuisine', closeup: 'img-gros-plan-berthe', music: 'mus-auberge', ambience: 'amb-cuisine' },
		lines: [
			{ who: 'narrateur', text: 'Pff sort la tête de votre sac. Berthe pousse un cri… puis éclate de rire.', if: [{ flag: 'pff-ami' }] },
			{ who: 'berthe', text: 'C’était donc lui, mon fantôme de cave ? Une petite bête comme ça, qui fait peur à tous mes rats !', if: [{ flag: 'pff-ami' }] },
			{ who: 'berthe', text: 'Plus un couinement ! Vous êtes des champions ! Tenez : les quatre pièces promises sur le tableau… et le lard fumé de la cheminée. Vous l’avez bien mérité.', if: [{ notFlag: 'cave-penitence' }] },
			{ who: 'berthe', text: 'Et vous avez été si doux avec la petite bête… Bon. Pour le lard, on est quittes. Tenez, vos quatre pièces, et le lard avec : vous l’avez bien gagné.', if: [{ flag: 'cave-penitence' }, { flag: 'pff-ami' }] },
			{ who: 'berthe', text: 'Plus un couinement, merci. Mais pas de pièces cette fois, mes poussins, et pas de lard : ça, c’était pour la main dans le sac.', if: [{ flag: 'cave-penitence' }, { notFlag: 'pff-ami' }] },
			{ who: 'berthe', text: 'Et une potion de ma grand-mère, pour la route. On ne sait jamais.', if: [{ notFlag: 'pff-ami' }] },
		],
		onEnter: [
			{ setFlag: 'cave-payee' },
			{ setFlag: 'lard-fini' },
			{ addItem: 'potion', if: [{ notFlag: 'pff-ami' }] },
			{ gold: 4, if: [{ any: [{ notFlag: 'cave-penitence' }, { flag: 'pff-ami' }] }] },
			{ addItem: 'lard', if: [{ any: [{ notFlag: 'cave-penitence' }, { flag: 'pff-ami' }] }] },
		],
	},

	/* ---- Le vieux mur de la cave : la rune des veilleurs, puis la crypte (la carte des veilleurs) ---- */
	{
		id: 'cave-calme',
		place: 'cave',
		title: 'La cave',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-cave', music: 'mus-mystere', ambience: 'amb-cave' },
		lines: [
			{ who: 'narrateur', text: 'La cave est calme, maintenant. Les rats grignotent dans leur coin. Au fond, derrière les tonneaux, un mur plus vieux que l’auberge.', if: [{ notFlag: 'crypte-ouverte' }] },
			{ who: 'pff', text: 'Pff ! Le mur, là… Il sent l’eau ! L’eau froide qui dort, tout au fond, tout au fond !', if: [{ flag: 'pff-ami' }, { notFlag: 'crypte-ouverte' }, { notItem: 'parchemin-veilleurs' }] },
			{ who: 'narrateur', text: 'Au fond de la cave, le vieux mur est ouvert. L’escalier de la crypte descend dans une lueur bleue.', if: [{ flag: 'crypte-ouverte' }] },
		],
		choices: [
			{ label: 'S’approcher du vieux mur', to: 'vieux-mur', if: [{ notFlag: 'crypte-ouverte' }] },
			{ label: 'Descendre dans la crypte', to: 'crypte', if: [{ flag: 'crypte-ouverte' }] },
			{ label: 'Remonter dans la cuisine', to: 'cuisine', text: 'Vous remontez l’escalier de bois et soulevez la trappe.' },
		],
	},
	{
		id: 'vieux-mur',
		place: 'cave',
		title: 'Le vieux mur',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-mur-rune', music: 'mus-mystere', ambience: 'amb-cave' },
		/*
		 * La rune se trace ici, et reste sur la pierre tant qu'on ne repart pas. Sans le parchemin, le mage tente une rune
		 * au hasard (jet difficile) ; raté, l'indice et la quête de l'alphabet. Avec le parchemin déroulé, on choisit
		 * laquelle tracer parmi quatre, en comparant au parchemin : la bonne (la Porte) ouvre la crypte.
		 */
		lines: [
			{ who: 'narrateur', text: 'Vous vous approchez du vieux mur. Au centre, une grande pierre lisse, plus claire que les autres. Un filet de lueur bleue suinte de ses joints.', if: [{ notFlag: 'crypte-ouverte' }] },
			{ who: 'narrateur', text: 'Dans la pierre, un creux en forme de rune, comme si on avait arraché une clé. Le creux est usé par le temps : on devine seulement, en bas, deux traits qui se croisent.', if: [{ notFlag: 'crypte-ouverte' }] },
			{ who: 'pff', text: 'Pff ! Ça sent l’eau froide… et la vieille chanson !', if: [{ flag: 'pff-ami' }, { notItem: 'parchemin-veilleurs' }] },
			{ who: 'narrateur', text: 'Une vieille magie dort dans la pierre. Mais quelle rune tracer ? Au hasard, il faudrait beaucoup de chance… Les anciens disaient que les veilleurs écrivaient leurs secrets là où ils dormaient.', if: [{ tries: 1 }, { notFlag: 'aide-rune' }] },
			{ who: 'narrateur', text: 'Le mage se tient prêt devant la pierre. Laquelle de ces runes tracer ?', if: [{ flag: 'aide-rune' }, { notFlag: 'crypte-ouverte' }] },
			{ who: 'narrateur', text: 'La grande pierre a glissé sur le côté. Derrière, quelques marches descendent dans une lueur bleue.', if: [{ flag: 'crypte-ouverte' }] },
		],
		uses: {
			'parchemin-veilleurs': {
				if: [{ notFlag: 'crypte-ouverte' }],
				text: 'Vous déroulez le parchemin des veilleurs contre le mur. Des runes, chacune avec son sens… Laquelle ouvrira ce mur ? Le mage s’approche, le doigt levé, prêt à tracer.',
				effects: [{ setFlag: 'aide-rune' }],
			},
		},
		// Sans le parchemin : une rune au hasard, aux dés.
		talents: {
			mage: {
				if: [{ notFlag: 'aide-rune' }, { notFlag: 'crypte-ouverte' }],
				roll: {
					stat: 'esprit',
					difficulty: 'difficile',
					failure: {
						text: 'Le mage trace une rune, au hasard… Le trait grésille, se tord, et la rune s’éteint à moitié. Le mur ne bouge pas.',
						// L'indice du conteur s'affiche, et la quête de l'alphabet s'annonce.
						effects: [{ rune: 'mur', ok: false }, { quest: 'q-alphabet', status: 'active', if: [{ quest: 'q-alphabet', status: 'none' }] }],
					},
				},
				text: 'Le mage trace une rune, au hasard… et c’est la bonne ! Elle s’allume d’un bleu de glace. Un grondement sourd, et la grande pierre recule, puis glisse sur le côté.',
				effects: [{ rune: 'mur', ok: true }, { setFlag: 'crypte-ouverte' }, { xp: 1 }],
			},
		},
		choices: [
			...RUNES_DU_MUR.map(
				(r): Choice =>
					r === 'porte'
						? {
								label: 'Tracer cette rune',
								rune: r,
								to: 'vieux-mur',
								if: [{ flag: 'aide-rune' }, { notFlag: 'crypte-ouverte' }],
								text: 'Le mage pose deux doigts sur la pierre et trace la rune, lentement… Elle s’allume d’un bleu de glace. Un grondement sourd, et la grande pierre recule, puis glisse sur le côté.',
								effects: [{ rune: 'mur', ok: true, sigil: r }, { setFlag: 'crypte-ouverte' }, { xp: 1 }],
							}
						: {
								label: 'Tracer cette rune',
								rune: r,
								to: 'vieux-mur',
								if: [{ flag: 'aide-rune' }, { notFlag: 'crypte-ouverte' }],
								text: 'Le mage trace la rune… Elle grésille, se tord, et s’éteint à moitié. Une décharge glacée lui remonte le long du bras ! Le mur ne bouge pas : ce n’était pas la bonne. Que dit le parchemin, déjà, de chaque rune ?',
								effects: [{ rune: 'mur', ok: false, sigil: r }, { damage: 1, target: 'random' }],
							},
			),
			{ label: 'Descendre dans la crypte', to: 'crypte', if: [{ flag: 'crypte-ouverte' }] },
			{ label: 'Retourner dans la cave', to: 'cave-calme' },
		],
	},
	{
		id: 'crypte',
		place: 'cave',
		title: 'La crypte des veilleurs',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-crypte', music: 'mus-mystere', ambience: 'amb-cave' },
		lines: [
			{ who: 'narrateur', text: 'Derrière le mur, quelques marches descendent dans une petite crypte voûtée. Il y fait froid, et une lueur bleue flotte au ras du sol.', if: [{ firstVisit: true }] },
			{ who: 'narrateur', text: 'Sur les murs, des lanternes gravées, et des noms, tant de noms… si vieux que le temps les a presque tous effacés. Des veilleurs ont monté la garde ici, bien avant l’auberge.', if: [{ firstVisit: true }] },
			{ who: 'narrateur', text: 'Au milieu, une longue table de pierre et des bancs tout autour, comme si les veilleurs venaient de partir pour leur ronde. Au bout, leurs lanternes éteintes sont encore alignées.', if: [{ firstVisit: true }] },
			{ who: 'narrateur', text: 'Sur la table, une grande carte, gravée en relief dans une plaque de cuir durci : le Bois-Noir, ses chemins, ses repères. Au milieu du bois, une toute petite lanterne.', if: [{ notItem: 'carte-veilleurs' }] },
			{ who: 'narrateur', text: 'Au fond de la crypte, un couloir s’enfonce dans le noir… et s’arrête net, sous un tas de pierres effondrées. Il en sort un air humide et, tout bas, si bas qu’on croit l’imaginer, une berceuse.', if: [{ firstVisit: true }] },
			{ who: 'narrateur', text: 'Cette berceuse… c’est celle du puits ! Autrefois, ce couloir menait jusqu’au puits de la place.', if: [{ firstVisit: true }, { flag: 'puits-fini' }] },
			{ who: 'narrateur', text: 'Personne là-haut ne sait que ce passage existe. Mieux vaut peut-être garder ça pour vous, pour l’instant…', if: [{ firstVisit: true }] },
			{ who: 'narrateur', text: 'La crypte des veilleurs est silencieuse. La lueur bleue flotte toujours au ras du sol.', if: [{ firstVisit: false }] },
		],
		onEnter: [
			{ addItem: 'carte-veilleurs', if: [{ notItem: 'carte-veilleurs' }] },
			{ quest: 'q-alphabet', status: 'done', if: [{ quest: 'q-alphabet', status: 'active' }] },
		],
		choices: [{ label: 'Remonter dans la cave', to: 'cave-calme' }],
	},

	/* ---------------------------------------------------------------- */
	{
		id: 'tableau',
		place: 'salle-commune',
		title: 'Le tableau des missions',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', music: 'mus-auberge', ambience: 'amb-taverne' },
		note: 'Quêtes secondaires payées. Le poulailler et la vaisselle reviennent toujours : on peut toujours regagner de l’argent (la pierre de Gaspard coûte cher).',
		lines: [
			{ who: 'berthe', text: 'Le tableau des missions ! Avec la Grise, les gens n’osent plus rien faire eux-mêmes, alors ils épinglent leurs soucis là, avec ce qu’ils paient. Servez-vous.', if: [{ firstVisit: true }] },
			{ who: 'narrateur', text: 'De nouveaux papiers ont été épinglés. Berthe en a même souligné un deux fois.', if: [{ firstVisit: false }] },
		],
		board: { title: 'Le tableau des missions' },
		choices: [
			{
				label: '🐀 « Quelque chose fait peur aux rats de ma cave. Qui ira voir ? » — Berthe',
				reward: 4,
				to: 'cuisine',
				effects: [{ quest: 'q-cave', status: 'active' }],
				if: [{ notFlag: 'cave-finie' }],
				text: 'Vous décrochez le papier. Berthe pousse la porte de la cuisine pour vous : « Par la trappe, au fond. Moi, je n’y descends plus ! »',
			},
			{
				label: '🐈‍⬛ « Perdu : chat noir aux yeux d’or, répond (rarement) au nom de Minuit. » — Corvine, la hutte de la lisière',
				reward: 4,
				to: 'hutte',
				effects: [{ quest: 'q-minuit', status: 'active' }],
				if: [{ notFlag: 'minuit-rendu' }, { notItem: 'minuit' }],
				text: 'Vous décrochez le papier, qui sent l’ortie et la menthe, et partez vers la lisière.',
			},
			{
				label: '🐔 « Des brumelins volent mes œufs toutes les nuits ! Chassez-les ! » — Berthe',
				reward: 5,
				to: 'poulailler',
				effects: [{ quest: 'q-poulailler', status: 'active' }],
			},
			{
				label: '🍽️ « Cherche des bras : vaisselle et épluchures. Soupe offerte. » — Berthe',
				reward: 2,
				to: 'vaisselle',
			},
		],
	},
	{
		id: 'vaisselle',
		place: 'cuisine',
		title: 'Un coup de main en cuisine',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-cuisine', music: 'mus-auberge', ambience: 'amb-cuisine' },
		note: 'Mission sans risque, toujours possible : de quoi ne jamais rester bloqué par l’argent.',
		lines: [
			{ who: 'berthe', text: 'Ah, des bras ! La vaisselle, là, et les poireaux à éplucher. Deux pièces, et la soupe en plus.' },
			{ who: 'narrateur', text: 'Une montagne d’assiettes plus tard, vous avez les doigts tout fripés… mais deux pièces de plus dans la bourse, et le ventre plein.' },
		],
		onEnter: [{ gold: 2 }, { heal: 1 }],
		choices: [{ label: 'Relire le tableau des missions', to: 'tableau' }],
	},

	/* ---------------------------------------------------------------- */
	{
		id: 'repos',
		place: 'chambre',
		title: 'Une chambre à l’étage',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-repos', music: 'mus-mystere', ambience: 'amb-pluie-route' },
		lines: [
			{ who: 'narrateur', text: 'Berthe vous a préparé une chambre sous les toits. Les lits sentent la lavande. Vous dormez quelques heures, d’un sommeil sans rêves.' },
			{ who: 'narrateur', text: 'Quand vous redescendez, il fait encore nuit, et la brume colle toujours aux carreaux.', if: [{ notFlag: 'pret-a-partir' }] },
			{ who: 'narrateur', text: 'Par la fenêtre, le ciel commence à pâlir. Bientôt l’aube… le moment de partir ?', if: [{ flag: 'pret-a-partir' }] },
		],
		onEnter: [{ rest: true }],
		choices: [
			{ label: 'Fouiller la chambre', to: 'chambre-fouille', if: [{ notItem: 'poeme-veilleurs' }] },
		],
	},
	{
		id: 'chambre-fouille',
		place: 'chambre',
		title: 'La feuille clouée au mur',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-repos', music: 'mus-mystere', ambience: 'amb-pluie-route' },
		lines: [
			{ who: 'narrateur', text: 'Vous regardez sous les lits, derrière le rideau, dans le vieux coffre vide. Rien… Rien ?' },
			{ who: 'narrateur', text: 'Derrière la tête du grand lit, quelque chose dépasse : une feuille jaunie, clouée au mur depuis si longtemps que le clou a rouillé. L’encre a pâli, mais on lit encore le titre : « Aux veilleurs qui viendront ».' },
		],
		choices: [
			{ label: 'Décrocher la feuille et la lire', to: 'poeme' },
		],
	},
	{
		id: 'poeme',
		place: 'chambre',
		title: 'Aux veilleurs qui viendront',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-repos', music: 'mus-mystere', ambience: 'amb-pluie-route' },
		note: 'Le poème mène au puits. La deuxième strophe égare aussi vers le moulin, la troisième départage (l’eau qui dort, où la lune se mire). Il reste dans le sac pour le relire.',
		lines: [
			{ who: 'narrateur', text: 'Le clou cède. Quelqu’un a écrit ces mots il y a très, très longtemps, d’une écriture penchée.' },
			...POEME_STROPHES.map((text) => ({ who: 'narrateur', text })),
			{ who: 'narrateur', text: 'Au bas de la feuille, une petite lanterne dessinée à l’encre. Vous la pliez avec soin et la rangez dans le sac.' },
		],
		onEnter: [{ addItem: 'poeme-veilleurs', if: [{ notItem: 'poeme-veilleurs' }] }],
	},
];
