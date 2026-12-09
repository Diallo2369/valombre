import type { Scene } from '@/engine/types';
import { LEADS } from './bible';
import { RUNE_DU_MUR, RUNE_MYSTERE } from '../commun/puzzles';

/**
 * CHAPITRE 1 — Une nuit au Chaudron Fêlé (intérieur de l'auberge)
 * Pivot : `salle-commune`. Tout ramène ici.
 */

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
		media: { image: 'img-salle-commune', music: 'mus-auberge', ambience: 'amb-taverne' },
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
		media: { image: 'img-salle-commune', music: 'mus-auberge', ambience: 'amb-taverne' },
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
		media: { image: 'img-salle-commune', music: 'mus-mystere', ambience: 'amb-taverne' },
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
		media: { image: 'img-salle-commune', music: 'mus-mystere', ambience: 'amb-taverne' },
		onEnter: [{ clue: 'legende', if: [{ flag: 'reve-dame' }] }],
		lines: [
			{ who: 'ossian', text: 'Des pas jeunes… et un peu mouillés. Asseyez-vous, voyageurs. Mes yeux ne voient plus rien, mais mes oreilles voient tout.', if: [{ notVisited: 'ossian-legende' }] },
			{ who: 'ossian', text: 'Ah, vous revoilà. Que puis-je pour vous ?', if: [{ visited: 'ossian-legende' }] },
			{ who: 'ossian', text: 'Vous sentez la brume… Vous avez dormi dedans, n’est-ce pas ? Et rêvé d’une dame qui chante, et d’un temple blanc ? Ce temple existe. C’est le Sanctuaire de l’Aube.', if: [{ flag: 'reve-dame' }, { notVisited: 'ossian-legende' }] },
			// Des indices pour penser au sac, sans jamais proposer l'objet tout prêt.
			{ who: 'ossian', text: 'Tiens… ça sent le cuir huilé et l’eau de puits. Qu’avez-vous donc rapporté dans ce sac ?', if: [{ item: 'fragment-carte' }] },
			{ who: 'ossian', text: 'Et j’entends tinter une pièce bien ancienne dans votre bourse. Le son d’autrefois… Me la laisseriez-vous toucher ?', if: [{ item: 'piece-ancienne' }, { notVisited: 'ossian-piece' }] },
		],
		choices: [
			{ label: '« Racontez-nous la légende de la Grise. »', to: 'ossian-legende' },
			{ label: '« Lisette a dessiné une dame grise qui pleure. Vous lui avez parlé d’elle ? »', to: 'ossian-dessin', if: [{ clue: 'dessin-lisette' }, { notVisited: 'ossian-dessin' }] },
		],
		uses: {
			'fragment-carte': { to: 'ossian-carte' },
			'piece-ancienne': { to: 'ossian-piece' },
		},
	},
	{
		id: 'ossian-dessin',
		place: 'salle-commune',
		title: 'Le dessin de Lisette',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', music: 'mus-mystere', ambience: 'amb-taverne' },
		note: 'Indice qui ouvre une conversation : le dessin trouvé en fouillant la chambre de Lisette.',
		lines: [
			{ who: 'narrateur', text: 'Vous glissez le dessin entre les vieilles mains d’Ossian. Il ne peut pas le voir, mais il sourit en sentant les traits de craie sous ses doigts.' },
			{ who: 'ossian', text: 'Elle venait souvent m’écouter, la petite. Il y a trois jours, je lui ai raconté la Dame Grise, qui s’endort quand sa lumière s’éteint.' },
			{ who: 'ossian', text: 'Elle m’a demandé : « Et si quelqu’un lui apportait de la lumière, elle ne serait plus triste ? » Ah… Si un feu-follet est venu la chercher, elle l’a suivi de bon cœur. Pour consoler la Dame.' },
		],
		onEnter: [{ clue: 'legende' }, { xp: 1 }],
		choices: [{ label: '« Racontez-nous la légende de la Grise. »', to: 'ossian-legende' }],
	},
	{
		id: 'ossian-legende',
		place: 'salle-commune',
		title: 'La légende de la Lanterne d’Aube',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', music: 'mus-mystere', ambience: 'amb-taverne' },
		lines: [
			{ who: 'ossian', text: 'Il y a très longtemps, au cœur du Bois-Noir, se dressait le Sanctuaire de l’Aube. On y gardait une lanterne merveilleuse, la Lanterne d’Aube. Sa lumière repoussait la Grise tout au fond des ravins.' },
			{ who: 'ossian', text: 'Un jour, la flamme de la Lanterne a disparu. Personne ne sait comment. Mais au fond de la Lanterne restait son Cœur : une pierre dorée, qui brillait encore un peu. Assez pour tenir la Grise à distance.' },
			{ who: 'ossian', text: 'Et la gardienne du sanctuaire, la Dame Grise, veillait sur ce Cœur. On dit qu’elle s’endort quand la lumière s’éteint… et que ses feux-follets bleus vont chercher des enfants pour lui tenir compagnie dans son rêve.' },
			{ who: 'ossian', text: 'Si la Grise monte, c’est que quelqu’un a touché au Cœur. Et si la petite Lisette a disparu… cherchez du côté du sanctuaire. Au-delà du gué du Héron.' },
		],
		onEnter: [{ clue: 'legende' }, { quest: 'q-coeur', status: 'active' }],
		choices: [
			{ label: '« Comment trouver ce sanctuaire ? »', to: 'ossian-chemin' },
		],
	},
	{
		id: 'ossian-chemin',
		place: 'salle-commune',
		title: 'Le chemin du sanctuaire',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', music: 'mus-mystere', ambience: 'amb-taverne' },
		lines: [
			{ who: 'ossian', text: 'Je dessinais les cartes de cette vallée, quand j’avais encore mes yeux. Le chemin passait par le gué du Héron, gardé par un esprit qui aime les énigmes.' },
			{ who: 'ossian', text: 'Ma vieille carte, je l’ai perdue il y a bien longtemps… Elle est tombée dans le puits de la place, figurez-vous. Si on la retrouvait, je pourrais vous montrer le sentier caché.' },
		],
		onEnter: [{ quest: 'q-puits', status: 'active', if: [{ notItem: 'fragment-carte' }, { notItem: 'carte-ossian' }] }],
		choices: [
			{
				label: 'Aller tout de suite voir le puits de la place',
				to: 'puits',
				if: [{ notFlag: 'puits-fini' }],
				text: 'Vous saluez le vieil Ossian et quittez l’auberge. Dehors, il pleut toujours, et la nuit est profonde. Sur la place, on devine à peine la forme du vieux puits.',
			},
		],
	},
	{
		id: 'ossian-carte',
		place: 'salle-commune',
		title: 'Ossian complète la carte',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', music: 'mus-mystere', ambience: 'amb-taverne' },
		lines: [
			{ who: 'ossian', text: 'Ma carte ! Je reconnais le cuir sous mes doigts… Donnez-moi une plume.' },
			{ who: 'narrateur', text: 'Les yeux fermés, le vieil homme trace des lignes fines au bord du fragment, sans jamais hésiter. Un sentier apparaît, qui contourne le ravin et mène tout droit au gué.' },
			{ who: 'ossian', text: 'Voilà. Ce sentier-là, personne ne le connaît. Il vous fera gagner une bonne heure. Et prenez ces trois pièces : c’est ce que j’avais promis sur le tableau de Berthe.' },
			{ who: 'ossian', text: 'Et cette berceuse, dans le puits… vous l’avez entendue, vous aussi ? C’est la Dame Grise qui chante en dormant. L’eau du puits vient du Bois-Noir, elle ramène sa voix jusqu’ici.', if: [{ visited: 'place' }] },
			{ who: 'ossian', text: 'Et allez écouter le vieux puits, sur la place : on y entend une berceuse. C’est la Dame Grise qui chante en dormant. L’eau du puits vient du Bois-Noir, elle ramène sa voix jusqu’ici.', if: [{ notVisited: 'place' }] },
			{ who: 'ossian', text: 'Méfiez-vous : sa chanson endort tous ceux qui l’écoutent. Dame Corvine, l’herboriste de la lisière, connaît des herbes qui tiennent éveillé. Allez la voir avant de partir.' },
			{ who: 'ossian', text: 'Un temple blanc et un loup de cendre, dites-vous ? Alors c’est bien le Sanctuaire de l’Aube. Et si la petite dort, c’est qu’on peut encore la réveiller.', if: [{ flag: 'vision-sanctuaire' }] },
		],
		// La mission du tableau : Ossian paie qui lui rapporte sa carte.
		onEnter: [{ removeItem: 'fragment-carte' }, { addItem: 'carte-ossian' }, { gold: 3 }, { quest: 'q-puits', status: 'done' }],
	},
	{
		id: 'ossian-piece',
		place: 'salle-commune',
		title: 'La pièce à la lanterne',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', music: 'mus-mystere', ambience: 'amb-taverne' },
		lines: [
			{ who: 'ossian', text: 'Une lanterne et des rayons… C’est une pièce du temps du sanctuaire ! On la donnait aux pèlerins. Gardez-la précieusement : la gardienne reconnaîtra que vous venez en amis.' },
		],
		onEnter: [{ setFlag: 'piece-reconnue' }, { xp: 1 }],
	},

	/* ---------------------------------------------------------------- */
	{
		id: 'gaspard',
		place: 'salle-commune',
		title: 'L’étal de Gaspard',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-salle-commune', music: 'mus-auberge', ambience: 'amb-taverne' },
		lines: [
			{ who: 'gaspard', text: 'Approchez, approchez, jeunes gens ! Gaspard Belle-Langue, pour vous servir ! Peignes en os, rubans de soie, et surtout… mes célèbres amulettes anti-brume ! Cinq pièces seulement !' },
			{ who: 'gaspard', text: 'Ah, vous encore… Vous ne voulez toujours pas d’amulette ?', if: [{ flag: 'gaspard-mefiant' }, { notFlag: 'coeur-force' }] },
			{ who: 'gaspard', text: 'Vous… Mon coffret a été ouvert, je le sais ! Si c’est vous qui avez la pierre… gardez-la. Elle me donne des cauchemars. Une dame grise qui pleure, toutes les nuits.', if: [{ flag: 'coeur-force' }, { notFlag: 'gaspard-avoue' }] },
			// L'échoppe : la pierre dorée n'est à vendre qu'une fois qu'on sait qu'elle existe. Chère : il faudra des missions.
			{ who: 'gaspard', text: 'Et pour les vrais connaisseurs… une pierre dorée, très rare, tiède comme une main. Quinze pièces. Pas une de moins.', if: [{ any: [{ clue: 'coffret' }, { clue: 'pierre-gaspard' }] }, { notItem: 'coeur-aube' }, { notFlag: 'gaspard-avoue' }] },
			{ who: 'gaspard', text: 'Une affaire, mes amis, une affaire ! …Et entre nous, je dormirai mieux sans elle.', if: [{ item: 'coeur-aube' }, { notFlag: 'coeur-force' }, { notFlag: 'gaspard-avoue' }] },
		],
		shop: {
			items: [
				{ id: 'amulette', price: 5, if: [{ notItem: 'amulette' }] },
				{ id: 'potion', price: 4 },
				{
					id: 'coeur-aube',
					price: 15,
					if: [{ any: [{ clue: 'coffret' }, { clue: 'pierre-gaspard' }] }, { notItem: 'coeur-aube' }, { notFlag: 'gaspard-avoue' }, { notFlag: 'coeur-force' }],
					effects: [{ quest: 'q-coeur', status: 'active' }],
				},
			],
		},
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
		media: { image: 'img-salle-commune', music: 'mus-auberge', ambience: 'amb-taverne' },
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
		media: { image: 'img-salle-commune', music: 'mus-tension', ambience: 'amb-taverne' },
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
		media: { image: 'img-salle-commune', music: 'mus-mystere', ambience: 'amb-taverne' },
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
		media: { image: 'img-salle-commune', music: 'mus-tension', ambience: 'amb-taverne' },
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
		media: { image: 'img-salle-commune', music: 'mus-auberge', ambience: 'amb-taverne' },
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
		media: { image: 'img-salle-commune', music: 'mus-mystere', ambience: 'amb-taverne' },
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
		media: { image: 'img-salle-commune', music: 'mus-mystere', ambience: 'amb-taverne' },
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
		media: { image: 'img-salle-commune', music: 'mus-tension', ambience: 'amb-taverne' },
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
		media: { image: 'img-salle-commune', music: 'mus-mystere', ambience: 'amb-taverne' },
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
			{ who: 'narrateur', text: 'La cuisine est un fouillis de marmites en cuivre et de saucisses pendues. Deux rats filent entre vos jambes et disparaissent sous un buffet.' },
			{ who: 'berthe', text: 'Vous voyez ? Ils sortent de la cave, là, par la trappe. Ça fait trois nuits qu’ils ont peur de quelque chose, en bas. Moi je n’y descends plus.', if: [{ quest: 'q-cave', status: 'active' }] },
			{ who: 'narrateur', text: 'Tout est calme maintenant. Berthe chantonne en remuant sa soupe.', if: [{ quest: 'q-cave', status: 'done' }] },
		],
		onEnter: [{ quest: 'q-cave', status: 'active' }],
		choices: [
			{ label: 'Soulever la trappe et descendre à la cave', to: 'cave', if: [{ quest: 'q-cave', status: 'active' }] },
		],
	},
	/*
	 * Le four à pain (une pastille de la carte) : une petite tentation, et ce qu'elle coûte.
	 * Chiper le pain : Berthe vous prend la main dans le pétrin, et pour vous faire pardonner, ce sont ses rats.
	 * Ne pas y toucher : Berthe arrive ; il faut alors la convaincre (le Barde chante, le Mage fait un tour, ou un jet de
	 * Charme), sinon rien. Dans tous les cas, l'histoire du four se termine là (la pastille disparaît).
	 */
	{
		id: 'four',
		place: 'cuisine',
		title: 'Le four à pain',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-cuisine', music: 'mus-auberge', ambience: 'amb-cuisine' },
		lines: [
			{ who: 'narrateur', text: 'Sur la pierre du four, une grosse miche toute dorée refroidit. Ça sent le pain chaud à vous faire gargouiller le ventre.' },
			{ who: 'narrateur', text: 'Juste à côté, un bout de pain encore tiède. Berthe est à l’autre bout de la cuisine, le nez dans sa soupe. Personne ne regarde…' },
		],
		choices: [
			{
				label: 'Chiper le bout de pain, vite !',
				to: 'four-pris',
				text: 'Vous tendez la main… vos doigts touchent la croûte toute chaude…',
				// Berthe donnera sa mission des rats en pénitence, si elle ne l'a pas déjà confiée.
				effects: [{ setFlag: 'cave-penitence', if: [{ quest: 'q-cave', status: 'none' }] }],
			},
			{ label: 'Ne pas y toucher', to: 'four-berthe' },
		],
	},
	{
		id: 'four-pris',
		place: 'cuisine',
		title: 'La main dans le pétrin',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-cuisine', music: 'mus-auberge', ambience: 'amb-cuisine' },
		lines: [
			{ who: 'berthe', text: 'HOP-HOP-HOP ! Je vous vois, petits chapardeurs ! Ce pain-là, c’est pour les réfugiés !' },
			{ who: 'narrateur', text: 'Berthe vous reprend le pain des mains et vous fait les gros yeux, sa grande cuillère en bois pointée sur votre nez.' },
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
				text: 'Bon… vous m’avez débarrassée des rats, alors je passe l’éponge. Mais pas touche à mon pain !',
				if: [{ quest: 'q-cave', status: 'done' }],
			},
		],
		onEnter: [{ setFlag: 'four-fini' }, { quest: 'q-cave', status: 'active' }],
		choices: [{ label: 'Soulever la trappe et descendre à la cave', to: 'cave', if: [{ quest: 'q-cave', status: 'active' }] }],
	},
	{
		id: 'four-berthe',
		place: 'cuisine',
		title: 'Berthe vous surprend',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-cuisine', music: 'mus-auberge', ambience: 'amb-cuisine' },
		lines: [
			{ who: 'narrateur', text: 'Vous gardez les mains dans les poches. Trop tard pour filer : Berthe s’est retournée.' },
			{ who: 'berthe', text: 'Tiens, tiens… Qu’est-ce que vous faites dans ma cuisine, vous ?' },
		],
		choices: [{ label: '« Rien, rien… C’est que votre pain a l’air tellement bon ! »', to: 'four-envie' }],
	},
	{
		id: 'four-envie',
		place: 'cuisine',
		title: 'Le pain de Berthe',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-cuisine', music: 'mus-auberge', ambience: 'amb-cuisine' },
		lines: [
			{ who: 'berthe', text: 'Bon ? Il est DÉLICIEUX, mon pain. Mais il est pour les réfugiés, pas pour les gourmands.' },
			{ who: 'narrateur', text: 'Elle croise les bras. Pourtant, au coin de sa bouche, il y a comme un petit sourire…' },
		],
		// Rien ne le dit : c'est aux joueurs de penser à la musique du Barde ou au tour du Mage. Ça marche à coup sûr.
		talents: {
			barde: {
				to: 'four-donne',
				text: 'Grâce à votre oreille fine, vous savez exactement quoi faire : vous fredonnez une vieille chanson de cuisine, en tapant le rythme sur une marmite. Berthe éclate de rire et se met à chanter avec vous !',
			},
			mage: {
				to: 'four-donne',
				text: 'Grâce à votre magie, vous claquez des doigts : la miche se soulève toute seule, fait trois petits tours dans les airs et se pose sur la table en saluant. Berthe en reste bouche bée… puis elle applaudit !',
			},
		},
		choices: [
			{
				label: 'Faire les yeux doux à Berthe',
				check: {
					stat: 'charme',
					difficulty: 'moyen',
					success: { to: 'four-donne', text: 'Vous lui faites vos plus beaux yeux de chaton. Berthe tient bon… deux secondes. Puis elle fond.' },
					failure: {
						to: 'four-refus',
						text: 'Vous lui faites vos plus beaux yeux de chaton. Berthe hausse un sourcil : « Ça marche peut-être avec votre mère, ça. Pas avec moi ! »',
					},
				},
			},
			{ label: 'Tant pis, laisser Berthe à sa soupe', to: 'cuisine', text: 'Vous reculez sur la pointe des pieds. Berthe retourne à ses marmites en chantonnant.' },
		],
	},
	{
		id: 'four-donne',
		place: 'cuisine',
		title: 'Un bout de pain tout chaud',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-cuisine', music: 'mus-auberge', ambience: 'amb-cuisine' },
		lines: [
			{ who: 'berthe', text: 'Allez, ça va pour cette fois. Tenez, mes poussins : il est encore tiède.' },
			{ who: 'narrateur', text: 'Elle vous tend un gros bout de pain. Vous le glissez dans le sac… ça peut toujours faire plaisir à quelqu’un.' },
		],
		onEnter: [{ setFlag: 'four-fini' }, { addItem: 'pain' }],
	},
	{
		id: 'four-refus',
		place: 'cuisine',
		title: 'Pas de pain pour les gourmands',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-cuisine', music: 'mus-auberge', ambience: 'amb-cuisine' },
		lines: [{ who: 'berthe', text: 'Bien essayé ! Allez, hors de ma cuisine, j’ai trois chaudrons sur le feu.' }],
		onEnter: [{ setFlag: 'four-fini' }],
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
		// Pff a faim : le pain ou la saucisse du sac, ou le talent du Cœur-sauvage, en font un ami sans dé.
		uses: {
			pain: { to: 'pff-ami', consume: true, text: 'Pff attrape le pain à deux mains et le grignote en fermant les yeux de bonheur. Puis il sort du tonneau.' },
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
			{ who: 'berthe', text: 'Plus un couinement ! Vous êtes des champions ! Tenez, une potion de ma grand-mère, et les quatre pièces promises sur le tableau.', if: [{ notFlag: 'cave-penitence' }] },
			{
				who: 'berthe',
				text: 'Plus un couinement ! Tenez, une potion de ma grand-mère. Mais pas de pièces cette fois, mes poussins : ça, c’était pour le pain. Merci quand même, hein.',
				if: [{ flag: 'cave-penitence' }],
			},
		],
		onEnter: [{ addItem: 'potion' }, { setFlag: 'pff-chasse' }, { setFlag: 'cave-finie' }, { gold: 4, if: [{ notFlag: 'cave-penitence' }] }],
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
			{ who: 'narrateur', text: 'Dommage : il avait l’air de vouloir dire quelque chose… Berthe, elle, est ravie : une potion et quatre pièces pour la peine.', if: [{ notFlag: 'cave-penitence' }] },
			{
				who: 'narrateur',
				text: 'Dommage : il avait l’air de vouloir dire quelque chose… Berthe, elle, est ravie : une potion pour la peine. Mais pas une pièce : « Ça, c’était pour le pain ! »',
				if: [{ flag: 'cave-penitence' }],
			},
		],
		onEnter: [{ quest: 'q-cave', status: 'done' }, { addItem: 'potion' }, { setFlag: 'cave-finie' }, { gold: 4, if: [{ notFlag: 'cave-penitence' }] }],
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
			{
				who: 'narrateur',
				text: 'Sans attendre la réponse, Pff saute dans votre sac et ne laisse dépasser que ses deux oreilles. Là-haut, Berthe n’en revient pas : plus un rat ne bouge. Elle vous glisse les quatre pièces promises.',
				if: [{ notFlag: 'cave-penitence' }],
			},
			// Le rachat : avoir été doux avec la petite bête efface le pain chipé.
			{
				who: 'narrateur',
				text: 'Sans attendre la réponse, Pff saute dans votre sac et ne laisse dépasser que ses deux oreilles. Là-haut, Berthe n’en revient pas : plus un rat ne bouge, et vous avez été si doux avec la petite bête…',
				if: [{ flag: 'cave-penitence' }],
			},
			{ who: 'berthe', text: 'Bon. Pour le pain, on est quittes. Tenez, vos quatre pièces : vous les avez bien gagnées.', if: [{ flag: 'cave-penitence' }] },
		],
		onEnter: [{ setFlag: 'pff-ami' }, { clue: 'pff' }, { quest: 'q-cave', status: 'done' }, { setFlag: 'cave-finie' }, { gold: 4 }],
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
			{ who: 'pff', text: 'Pff ! Le mur, là… Il sent pareil que là-haut ! Tout là-haut, sous les toits !', if: [{ flag: 'pff-ami' }, { notFlag: 'crypte-ouverte' }, { notItem: 'parchemin-veilleurs' }] },
			{ who: 'narrateur', text: 'Au fond de la cave, le vieux mur est ouvert. L’escalier de la crypte descend dans une lueur bleue.', if: [{ flag: 'crypte-ouverte' }] },
		],
		choices: [
			{ label: 'S’approcher du vieux mur', to: 'vieux-mur', if: [{ notFlag: 'crypte-ouverte' }] },
			{ label: 'Descendre dans la crypte', to: 'crypte', if: [{ flag: 'crypte-ouverte' }] },
			{ label: 'Remonter dans la cuisine', to: 'cuisine' },
		],
	},
	{
		id: 'vieux-mur',
		place: 'cave',
		title: 'Le vieux mur',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-mur-rune', music: 'mus-mystere', ambience: 'amb-cave' },
		redirects: [{ if: [{ flag: 'crypte-ouverte' }], to: 'crypte' }],
		lines: [
			{ who: 'narrateur', text: 'Vous vous approchez du vieux mur. Au centre, une grande pierre lisse, plus claire que les autres. Un filet de lueur bleue suinte de ses joints.' },
			{ who: 'narrateur', text: 'Dans la pierre, un creux en forme de rune, comme si on avait arraché une clé. Le creux est usé par le temps : on devine seulement, en bas, deux traits qui se croisent.' },
			{ who: 'pff', text: 'Pff ! Ça sent pareil… là-haut !', if: [{ flag: 'pff-ami' }, { notItem: 'parchemin-veilleurs' }] },
		],
		uses: {
			'parchemin-veilleurs': {
				text: 'Vous déroulez le parchemin des veilleurs près du mur. Plusieurs runes, chacune avec son sens… Laquelle ouvre ce mur ?',
				effects: [{ setFlag: 'aide-rune' }],
				again: true,
			},
		},
		puzzle: {
			...RUNE_DU_MUR,
			title: 'La rune du mur',
			prompt: 'Le creux du mur a la forme d’une rune. Redessinez-la du doigt sur la pierre.',
			help: { if: [{ flag: 'aide-rune' }], text: 'Le parchemin des veilleurs : laquelle de ses runes ouvre un passage ?' },
			mystery: RUNE_MYSTERE,
			mysteryQuest: 'q-alphabet',
			hints: ['Derrière ce mur, il y a une salle : quelle rune ouvre un passage ?', 'Deux traits qui se croisent en bas, un toit pointu en haut.'],
			success: { to: 'crypte', effects: [{ setFlag: 'crypte-ouverte' }], text: 'La rune s’allume d’un bleu de glace. Un grondement sourd… et la grande pierre recule, puis glisse sur le côté.' },
			giveUp: { label: 'Laisser le mur pour l’instant', outcome: { to: 'cave-calme' } },
		},
		choices: [{ label: 'Retourner dans la cave', to: 'cave-calme' }],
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
			{ who: 'narrateur', text: 'Sur les murs, des lanternes gravées, des noms effacés. Des veilleurs ont vécu et monté la garde ici, bien avant l’auberge.', if: [{ firstVisit: true }] },
			{ who: 'narrateur', text: 'Sur une pierre plate, roulée dans un étui de cuir, une carte : le Bois-Noir tel que les veilleurs le parcouraient, avec ses repères.', if: [{ notItem: 'carte-veilleurs' }] },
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
				label: '🗺️ « Récompense à qui me rapportera ma vieille carte, tombée au fond du puits. » — Ossian',
				reward: 3,
				to: 'puits',
				effects: [{ quest: 'q-puits', status: 'active' }],
				if: [{ notFlag: 'puits-fini' }],
				text: 'Vous décrochez le papier, écrit d’une main tremblante, et descendez jusqu’au vieux puits de la place.',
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
			{ label: 'Fouiller la chambre', to: 'chambre-lit', if: [{ notFlag: 'escalier-trouve' }] },
			{ label: 'Monter l’escalier caché', to: 'combles', if: [{ flag: 'escalier-trouve' }] },
		],
	},
	/*
	 * Derrière le mur du fond, l'escalier des veilleurs, qui monte sous les toits. Même Berthe n'en sait rien.
	 * Seul un talent le découvre, et un seul à la fois, selon le groupe : le rôdeur (les traces) s'il est là ; sinon
	 * la guerrière (elle pousse, le mur bouge) ; sinon le barde (l'écho derrière) ; sinon le mage (la magie runique) ;
	 * sinon le cœur-sauvage (une souris qui passe dessous). Il y a donc toujours quelqu'un, et jamais deux réponses.
	 */
	{
		id: 'chambre-lit',
		place: 'chambre',
		title: 'Le mur du fond',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-repos', music: 'mus-mystere', ambience: 'amb-pluie-route' },
		lines: [
			{ who: 'narrateur', text: 'Vous regardez sous les lits, derrière le rideau, dans le coffre vide. Rien… Pourtant, quelque chose cloche.' },
			{ who: 'narrateur', text: 'Près du mur du fond, la flamme de la bougie se couche toute seule, comme sous un souffle froid. Le mur est en planches, comme les autres. En apparence.' },
			{ who: 'narrateur', text: 'Regarder ne suffira pas. Peut-être que l’un de vous a un don qui pourrait aider ici ?', if: [{ tries: 2 }] },
		],
		talents: {
			rodeur: {
				to: 'escalier-cache',
				text: 'Vous vous accroupissez. Dans la poussière du plancher, un arc de cercle très fin, comme si ce morceau de mur avait déjà tourné… Vous poussez au bon endroit : il pivote.',
			},
			guerrier: {
				to: 'escalier-cache',
				if: [{ notClass: 'rodeur' }],
				text: 'Vous appuyez l’épaule contre le mur et vous poussez, fort. Il craque… et bouge ! Tout un pan de planches pivote sur lui-même.',
			},
			barde: {
				to: 'escalier-cache',
				if: [{ notClass: 'rodeur' }, { notClass: 'guerrier' }],
				text: 'Vous jouez trois notes, tout doux. Elles reviennent en écho… de derrière le mur. Il y a du vide, là ! Vous tâtez les planches : un pan pivote.',
			},
			mage: {
				to: 'escalier-cache',
				if: [{ notClass: 'rodeur' }, { notClass: 'guerrier' }, { notClass: 'barde' }],
				text: 'Vous posez la main sur les planches. Ça picote : une vieille magie, faite de runes, dort derrière. Vous murmurez, et un pan du mur pivote.',
			},
			danseur: {
				to: 'escalier-cache',
				if: [{ notClass: 'rodeur' }, { notClass: 'guerrier' }, { notClass: 'barde' }, { notClass: 'mage' }],
				text: 'Une souris file le long du mur et disparaît sous une planche. Vous lui parlez tout bas : elle revient, et vous montre l’endroit. Vous poussez : un pan du mur pivote.',
			},
		},
		choices: [{ label: 'Laisser ça', to: 'repos' }],
	},
	{
		id: 'escalier-cache',
		place: 'chambre',
		title: 'L’escalier caché',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-repos', music: 'mus-mystere', ambience: 'amb-pluie-route' },
		lines: [
			{ who: 'narrateur', text: 'Derrière le mur, un escalier étroit monte entre deux cloisons, dans le noir. Il sent la poussière et le vieux bois.' },
			{ who: 'narrateur', text: 'Sur la première marche, gravée dans le bois : une petite lanterne entourée de rayons.' },
		],
		onEnter: [{ setFlag: 'escalier-trouve' }],
		choices: [
			{ label: 'Monter', to: 'combles' },
			{ label: 'Refermer le mur pour l’instant', to: 'repos' },
		],
	},
	{
		id: 'combles',
		place: 'chambre',
		title: 'La salle des veilleurs',
		chapter: 1,
		zone: 'auberge',
		media: { image: 'img-combles', music: 'mus-mystere', ambience: 'amb-pluie-route' },
		lines: [
			{ who: 'narrateur', text: 'L’escalier débouche sous les toits, dans une petite salle que personne n’a ouverte depuis très longtemps. La poussière y est épaisse comme de la neige.', if: [{ firstVisit: true }] },
			{ who: 'narrateur', text: 'Une table, deux tabourets, une lanterne éteinte accrochée à une poutre. Sur le mur, la même lanterne gravée que sur la marche.', if: [{ firstVisit: true }] },
			{ who: 'narrateur', text: 'Sous un caillou, sur la table, un parchemin roulé. Des runes, chacune avec son sens, et tout un alphabet. Quelqu’un l’a oublié là… il y a bien longtemps.', if: [{ notItem: 'parchemin-veilleurs' }] },
			{ who: 'narrateur', text: 'La salle des veilleurs est silencieuse. La poussière retombe doucement dans la lumière.', if: [{ firstVisit: false }] },
		],
		onEnter: [{ addItem: 'parchemin-veilleurs', if: [{ notItem: 'parchemin-veilleurs' }] }],
		choices: [{ label: 'Redescendre dans la chambre', to: 'repos' }],
	},
];
