import type { Choice, Scene } from '@/engine/types';

/**
 * CHAPITRE 1 — Dehors : cour, village, lisière.
 * Ces zones sont « en laisse » (voir bible.ts / ZONES) : au bout de quelques scènes,
 * un rappel (cloche, tempête, sergent Brac, loups) ramène le groupe à la salle commune.
 * Les scènes de récompense sont marquées `noRecall` pour ne jamais couper un moment fort.
 */

/**
 * Descendre dans le puits : rien n'est proposé, il faut penser à la corde du sac (ou au Cœur-sauvage, qui grimpe).
 * Valable au bord du puits comme après l'écho.
 */
const DESCENDRE_DANS_LE_PUITS: Pick<Scene, 'uses' | 'talents'> = {
	uses: {
		corde: {
			to: 'fond-puits',
			travel: true,
			again: true,
			text: 'Vous nouez la corde à la poulie et descendez, main après main, dans le noir. Plouf ! Vos pieds touchent l’eau.',
		},
	},
	talents: {
		danseur: {
			to: 'fond-puits',
			travel: true,
			again: true,
			text: 'Grâce à votre instinct sauvage, vous descendez de pierre en pierre comme un lézard, puis vous guidez les autres, prise après prise. Plouf ! Tout le monde est en bas.',
		},
	},
};

/** Remonter du fond du puits : avant ou après la pierre qui chante (on peut repartir sans l'avoir ouverte). */
const REMONTER_DU_PUITS: Choice[] = [
	{
		label: 'Escalader les pierres glissantes',
		check: {
			stat: 'agilite',
			difficulty: 'facile',
			success: { to: 'place', text: 'De prise en prise, vous grimpez comme un chat. Vous voilà dehors, à peine mouillé.' },
			failure: {
				to: 'place',
				text: 'Votre pied dérape deux fois sur la mousse. Vous sortez enfin, trempé et un peu écorché.',
				effects: [{ damage: 1, target: 'random' }],
			},
		},
	},
	{
		label: 'Remonter à la force des bras',
		check: {
			stat: 'force',
			difficulty: 'facile',
			success: { to: 'place', text: 'Vous remontez à la force des bras. Ouf, l’air de la nuit !' },
			failure: {
				to: 'place',
				text: 'Vous glissez deux fois avant d’y arriver. Vous voilà dehors, couvert de mousse.',
				effects: [{ damage: 1, target: 'random' }],
			},
		},
	},
];

export const CH1_DEHORS: Scene[] = [
	/* ======================== LA COUR ======================== */
	{
		id: 'cour',
		place: 'cour',
		title: 'La cour de l’auberge',
		chapter: 1,
		zone: 'abords',
		media: { image: 'img-cour', music: 'mus-village-nuit', ambience: 'amb-cour' },
		lines: [
			{ who: 'narrateur', text: 'La pluie tambourine sur les pavés. À gauche, l’écurie, où brille une petite lanterne. Au milieu, la roulotte bariolée du colporteur, couverte d’une grande bâche.' },
			{ who: 'narrateur', text: 'Une lueur dorée passe par une fente de la bâche. Elle s’allume… s’éteint… s’allume… comme un cœur qui bat.', if: [{ notFlag: 'coffret-vu' }, { notItem: 'coeur-aube' }] },
		],
	},
	{
		id: 'ecurie',
		place: 'ecurie',
		title: 'L’écurie',
		chapter: 1,
		zone: 'abords',
		media: { image: 'img-ecurie', music: 'mus-village-nuit', ambience: 'amb-ecurie' },
		lines: [
			{ who: 'narrateur', text: 'Il fait chaud dans l’écurie. Une jument pommelée mâchonne son foin. Assis sur une botte de paille, un garçon roux renifle très fort en faisant semblant de ne pas pleurer.', if: [{ notVisited: 'tilo-raconte' }] },
			{ who: 'tilo', text: 'Vous êtes qui, vous ? Vous venez pour Lisette ?', if: [{ notVisited: 'tilo-raconte' }] },
			{ who: 'tilo', text: 'Vous l’avez trouvée ? Non ? Alors dépêchez-vous !', if: [{ visited: 'tilo-raconte' }] },
			{ who: 'narrateur', text: 'Au-dessus de vous, dans le grenier à foin, quelque chose fait « miaou ».', if: [{ notItem: 'minuit' }, { notFlag: 'minuit-rendu' }] },
		],
		onEnter: [],
		choices: [
			{
				label: '« On est là pour t’aider, Tilo. Raconte-nous. »',
				if: [{ notVisited: 'tilo-raconte' }],
				check: {
					stat: 'charme',
					difficulty: 'facile',
					success: { to: 'tilo-raconte' },
					failure: {
						to: 'tilo-boude',
						text: 'Tilo se renfrogne. Peut-être qu’il faut lui montrer que vous êtes sérieux…',
					},
				},
			},
			{
				label: '« Tilo… On a trouvé le mot de Lisette, sous son oreiller. »',
				if: [{ notVisited: 'tilo-raconte' }, { clue: 'lettre-lisette' }],
				to: 'tilo-raconte',
				text: 'Tilo devient tout rouge. « Elle l’a écrit… Alors je n’ai plus besoin de garder le secret. »',
			},
			{ label: 'Grimper au grenier voir ce qui miaule', to: 'grenier', if: [{ notItem: 'minuit' }, { notFlag: 'minuit-rendu' }] },
		],
	},
	{
		id: 'tilo-boude',
		place: 'ecurie',
		title: 'Tilo se méfie',
		chapter: 1,
		zone: 'abords',
		media: { image: 'img-ecurie', music: 'mus-village-nuit', ambience: 'amb-ecurie' },
		lines: [
			{ who: 'tilo', text: 'Tout le monde dit qu’il faut attendre l’aube. Même Brac. Pourquoi vous, vous feriez quelque chose ?' },
		],
		choices: [
			{ label: '« Parce qu’on a promis à Berthe ! »', to: 'tilo-raconte', if: [{ flag: 'promesse-berthe' }] },
			{ label: '« Lisette t’a laissé un mot. On l’a trouvé sous son oreiller. »', to: 'tilo-raconte', if: [{ clue: 'lettre-lisette' }] },
			{
				label: 'Lui montrer qu’on est de vrais aventuriers (Force)',
				check: {
					stat: 'force',
					difficulty: 'facile',
					success: {
						to: 'tilo-raconte',
						text: 'Vous soulevez une botte de paille à bout de bras. Tilo ouvre de grands yeux.',
					},
					failure: { to: 'tilo-raconte', text: 'La botte de paille vous tombe sur la tête. Tilo éclate de rire… et ça le décoince.' },
				},
			},
		],
		talents: {
			barde: { to: 'tilo-raconte', text: 'Grâce à votre oreille fine, vous entendez qu’il ne boude pas, il a honte. Vous lui fredonnez doucement : « On a tous eu peur, un jour. » Tilo renifle… et se met à parler.' },
		},
	},
	{
		id: 'tilo-raconte',
		place: 'ecurie',
		title: 'Le secret de Tilo',
		chapter: 1,
		zone: 'abords',
		noRecall: true,
		media: { image: 'img-ecurie', music: 'mus-mystere', ambience: 'amb-ecurie' },
		lines: [
			{ who: 'tilo', text: 'Ce soir, Lisette est venue me voir ici, en cachette. Elle m’a dit : « Tilo, regarde ! » Il y avait une petite lumière bleue, qui dansait dans la cour. Comme une luciole, mais plus grosse.' },
			{ who: 'tilo', text: 'Elle a dit « Elle est si jolie, je veux voir où elle va. » Je lui ai dit non ! Mais elle l’a suivie jusqu’à la lisière du Bois-Noir. Moi… moi j’ai eu peur, je suis resté.' },
			{ who: 'tilo', text: 'Tenez. C’est ma lanterne. Sa flamme ne s’éteint jamais, même dans la Grise. Ramenez-la, d’accord ? Et ramenez Lisette.' },
		],
		onEnter: [{ clue: 'lumiere-bleue' }, { addItem: 'lanterne' }],
		choices: [
			{ label: '« Promis, Tilo. »', to: 'cour' },
			{ label: 'Grimper au grenier voir ce qui miaule', to: 'grenier', if: [{ notItem: 'minuit' }, { notFlag: 'minuit-rendu' }] },
		],
	},
	{
		id: 'grenier',
		place: 'grenier',
		title: 'Le grenier à foin',
		chapter: 1,
		zone: 'abords',
		media: { image: 'img-grenier', music: 'mus-village-nuit', ambience: 'amb-ecurie', sfx: ['sfx-miaou'] },
		lines: [
			{ who: 'narrateur', text: 'En haut de l’échelle, sur une poutre, un chat noir aux yeux d’or fait le dos rond. Il a l’air coincé… et très vexé de l’être.' },
		],
		choices: [
			{
				label: 'Marcher sur la poutre pour l’attraper',
				check: {
					stat: 'agilite',
					difficulty: 'facile',
					success: {
						to: 'grenier-chat',
						text: 'Pas à pas, en équilibre… hop ! Vous attrapez le chat, qui se met aussitôt à ronronner.',
					},
					failure: {
						to: 'grenier-chat',
						text: 'Vous glissez et tombez dans le foin ! Le chat, curieux, saute sur votre ventre. Gagné… un peu par hasard.',
						effects: [{ damage: 1, target: 'random' }],
					},
				},
			},
			{
				label: 'L’appeler doucement : « Petit, petit… »',
				once: true,
				check: {
					stat: 'charme',
					difficulty: 'moyen',
					success: { to: 'grenier-chat', text: 'Le chat descend de sa poutre avec une grâce de roi et vient se frotter contre vos jambes.' },
					failure: { to: 'grenier', text: 'Le chat vous regarde comme si vous étiez un navet. Il ne bouge pas.' },
				},
			},
			{ label: 'Redescendre', to: 'ecurie' },
		],
		talents: {
			danseur: { to: 'grenier-chat', text: 'Grâce à votre instinct sauvage, vous miaulez tout bas, exactement comme un chat. Minuit dresse les oreilles, vous répond, et descend de sa poutre pour venir vous renifler.' },
		},
	},
	{
		id: 'grenier-chat',
		place: 'grenier',
		title: 'Un chat noir',
		chapter: 1,
		zone: 'abords',
		noRecall: true,
		media: { image: 'img-grenier', music: 'mus-village-nuit', ambience: 'amb-ecurie' },
		lines: [
			{ who: 'narrateur', text: 'Le chat porte un petit collier de cuir avec une plume de corbeau. Gravé dessus : « MINUIT — rendre à Corvine, la hutte de la lisière ».' },
			{ who: 'tilo', text: 'C’est le chat de la sorcière ! Enfin… de l’herboriste. Elle n’est pas méchante. Juste un peu… piquante.' },
		],
		onEnter: [{ addItem: 'minuit' }, { quest: 'q-minuit', status: 'active' }],
		choices: [{ label: 'Emmener Minuit chez Dame Corvine, à la lisière', to: 'hutte' }],
	},
	{
		id: 'roulotte',
		place: 'roulotte',
		title: 'La roulotte de Gaspard',
		chapter: 1,
		zone: 'abords',
		media: { image: 'img-cour', music: 'mus-tension', ambience: 'amb-cour' },
		lines: [{ who: 'narrateur', text: 'La roulotte est couverte d’une bâche trempée. La fente lumineuse est juste là. Et si Gaspard regardait par la fenêtre de l’auberge ?' }],
		choices: [
			{
				label: 'Soulever la bâche discrètement',
				check: {
					stat: 'agilite',
					difficulty: 'moyen',
					success: { to: 'roulotte-dedans', effects: [{ setFlag: 'coffret-vu' }] },
					failure: { to: 'roulotte-surpris' },
				},
			},
		],
	},
	{
		id: 'roulotte-dedans',
		place: 'roulotte',
		title: 'Sous la bâche',
		chapter: 1,
		zone: 'abords',
		noRecall: true,
		media: { image: 'img-roulotte', music: 'mus-mystere', ambience: 'amb-cour' },
		lines: [
			{ who: 'narrateur', text: 'Des rubans, des peignes, des cailloux peints… et au fond, un petit coffret de bois fermé par un cadenas. C’est de là que vient la lumière dorée. Elle pulse doucement, comme si elle respirait.' },
		],
		onEnter: [{ clue: 'coffret' }],
		// Le cadenas : la Guerrière l'arrache, le mage le fait sauter ; sinon un jet difficile, ou faire parler Gaspard.
		talents: {
			guerrier: { to: 'roulotte-coeur', text: 'Grâce à votre force, vous prenez le cadenas à pleine main et tirez. CRAC ! L’anneau de fer cède comme une brindille.' },
			mage: { to: 'roulotte-coeur', text: 'Grâce à votre magie, vous soufflez une étincelle dans la serrure. Clic… clic… CLAC ! Le cadenas s’ouvre tout seul, l’air un peu vexé.' },
		},
		choices: [
			{
				label: 'Forcer le cadenas',
				once: true,
				check: {
					stat: 'force',
					difficulty: 'difficile',
					success: {
						to: 'roulotte-coeur',
					},
					failure: { to: 'roulotte-dedans', text: 'Le cadenas résiste. Il faudra plutôt faire parler Gaspard…' },
				},
			},
			{ label: 'Tout remettre en place et aller interroger Gaspard', to: 'gaspard' },
		],
	},
	{
		id: 'roulotte-coeur',
		place: 'roulotte',
		title: 'Le Cœur de l’Aube',
		chapter: 1,
		zone: 'abords',
		noRecall: true,
		media: { image: 'img-roulotte', music: 'mus-mystere', ambience: 'amb-cour', sfx: ['sfx-coffret'] },
		lines: [
			{ who: 'narrateur', text: 'Clac ! Le couvercle s’ouvre. Une pierre dorée, tiède comme une main, bat tout doucement dans la paille. Vous sentez que la brume autour de vous recule d’un pas.' },
			{ who: 'narrateur', text: 'Ce n’est pas un caillou ordinaire. C’est quelque chose de très ancien… et qui n’a rien à faire dans une roulotte.' },
		],
		onEnter: [{ addItem: 'coeur-aube' }, { setFlag: 'coeur-force' }, { quest: 'q-coeur', status: 'active' }],
		choices: [{ label: 'Montrer la pierre au vieil Ossian', to: 'ossian' }],
	},
	{
		id: 'roulotte-surpris',
		place: 'cour',
		title: 'Pris la main dans la bâche',
		chapter: 1,
		zone: 'abords',
		media: { image: 'img-cour', music: 'mus-tension', ambience: 'amb-cour' },
		lines: [
			{ who: 'gaspard', text: 'Hé ! Pas touche à ma marchandise ! Bande de petits fouineurs ! Allez, ouste !' },
			{ who: 'narrateur', text: 'Gaspard resserre les cordes de sa bâche et rentre en grommelant. Il faudra être plus malin.' },
		],
		onEnter: [{ setFlag: 'gaspard-mefiant' }],
	},

	{
		id: 'poulailler',
		place: 'poulailler',
		title: 'Les voleurs d’œufs',
		chapter: 1,
		zone: 'abords',
		noRecall: true,
		media: { image: 'img-brumelins', music: 'mus-combat', ambience: 'amb-cour', sfx: ['sfx-ricanement'] },
		note: 'Mission du tableau, toujours possible : un petit combat qui rapporte 5 pièces (on peut aussi négocier).',
		lines: [
			{ who: 'narrateur', text: 'Trois brumelins ont passé la tête par le grillage. Ils chipent les œufs un par un, et les poules en perdent leurs plumes !' },
		],
		combat: {
			enemy: { name: 'les voleurs d’œufs', hearts: 10, difficulty: 'facile', damage: 2, move: 3, brume: true, image: 'img-brumelins', attack: 'Les brumelins vous bombardent d’œufs en ricanant !' },
			foes: [
				{ name: 'le brumelin aux œufs', hearts: 4 },
				{ name: 'le brumelin guetteur', hearts: 3 },
				{ name: 'le brumelin gobeur', hearts: 3 },
			],
			victory: { to: 'poulailler-fin' },
			defeat: { to: 'defaite-auberge' },
			talk: {
				label: 'Leur proposer un marché : un œuf chacun, et ils s’en vont',
				stat: 'charme',
				difficulty: 'facile',
				outcome: { to: 'poulailler-fin', text: 'Les brumelins se concertent en sifflant… puis filent chacun avec UN œuf, très fiers de leur affaire.' },
			},
			flee: {
				label: 'Ressortir du poulailler en vitesse',
				stat: 'agilite',
				difficulty: 'facile',
				outcome: { to: 'cour', text: 'Vous claquez la porte du poulailler. Les ricanements continuent derrière.' },
			},
		},
	},
	{
		id: 'poulailler-fin',
		place: 'poulailler',
		title: 'Les poules sont sauves',
		chapter: 1,
		zone: 'abords',
		noRecall: true,
		media: { image: 'img-cour', music: 'mus-village-nuit', ambience: 'amb-cour' },
		lines: [
			{ who: 'narrateur', text: 'Les brumelins détalent dans la brume. Les poules se remettent à couver en grommelant. Depuis le seuil de l’auberge, sans oser faire un pas dehors, Berthe applaudit à tout rompre.' },
			{ who: 'berthe', text: 'Bravo, mes poussins ! Attrapez : cinq pièces, comme promis. Et revenez quand vous voulez, ils reviennent toujours, ces chapardeurs.' },
		],
		onEnter: [{ gold: 5 }, { quest: 'q-poulailler', status: 'done' }],
	},

	/* ======================== LE VILLAGE ======================== */
	{
		id: 'place',
		place: 'place',
		title: 'La place de Combeloup',
		chapter: 1,
		zone: 'village',
		media: { image: 'img-place', music: 'mus-village-nuit', ambience: 'amb-village-nuit' },
		lines: [
			{ who: 'narrateur', text: 'Toutes les maisons ont fermé leurs volets ; derrière, on chuchote. Au milieu de la place, il y a un vieux puits couvert d’un petit toit. Plus loin, la roue du moulin grince au bord du ruisseau. Un chemin de terre part vers la forêt.' },
			{ who: 'narrateur', text: 'Contre le puits, un homme du guet est assis, la tête sur la poitrine. Sa lanterne s’est éteinte à ses pieds. Il ne bouge pas.', if: [{ notVisited: 'dormeur' }] },
			{ who: 'narrateur', text: 'Du puits monte une mélodie très douce, comme une berceuse.', if: [{ notFlag: 'puits-fini' }] },
		],
		choices: [
			{ label: 'S’approcher de l’homme assis contre le puits', to: 'dormeur', if: [{ notVisited: 'dormeur' }] },
		],
	},
	{
		id: 'dormeur',
		place: 'place',
		title: 'Le dormeur du puits',
		chapter: 1,
		zone: 'village',
		media: { image: 'img-place', music: 'mus-mystere', ambience: 'amb-village-nuit' },
		note: 'Digression : montre ce que la Grise fait aux gens de la vallée (fil des dormeurs, refermé à la fête) et rappelle la berceuse.',
		lines: [
			{ who: 'narrateur', text: 'Il porte la cape du guet, trempée de brume. Il dort, avec un petit sourire, comme un enfant qui fait un beau rêve.' },
			{ who: 'narrateur', text: 'En vous penchant, vous l’entendez fredonner tout bas… la même berceuse que celle qui monte du puits.' },
		],
		onEnter: [{ setFlag: 'dormeur-vu' }],
		choices: [
			{
				label: 'Le secouer doucement par l’épaule',
				to: 'place',
				text: 'Il ne se réveille pas. Ses lèvres bougent à peine : « …la dame… elle est si triste… elle ne veut pas être seule… »',
				effects: [{ xp: 1 }],
			},
			{
				label: 'Remonter sa cape sur ses épaules et le laisser dormir',
				to: 'place',
				text: 'Vous rabattez la cape sur lui pour qu’il n’ait pas froid. Il soupire, apaisé. Ça fait du bien de prendre soin de quelqu’un, même ici.',
				effects: [{ heal: 1 }],
			},
		],
		talents: {
			barde: {
				text: 'Grâce à votre oreille fine, vous collez l’oreille tout près de ses lèvres. Ce ne sont pas des notes au hasard, ce sont des mots : « Dors, petite… dors… je ne serai plus seule… » La Dame ne chante pas pour faire peur. Elle chante pour ne pas rester seule.',
				effects: [{ clue: 'berceuse' }, { xp: 1 }],
			},
		},
	},
	{
		id: 'moulin',
		place: 'moulin',
		title: 'La chambre de Lisette',
		chapter: 1,
		zone: 'village',
		media: { image: 'img-moulin', music: 'mus-mystere', ambience: 'amb-village-nuit' },
		note: 'Pièce à fouiller, dans le noir tant qu’on ne l’éclaire pas (briquet, lanterne de Tilo ou magie). Tout peut se rater : on peut repartir sans avoir rien cherché.',
		lines: [
			{ who: 'narrateur', text: 'La chambre de Lisette est sous le toit du moulin. Il y fait noir comme dans un four : la bougie s’est éteinte, et la Grise colle aux carreaux. On devine à peine un lit défait, et une fenêtre grande ouverte.' },
			{ who: 'narrateur', text: 'Sur le plancher, quelque chose scintille faiblement, en bleu.', if: [{ notFlag: 'moulin-eclaire' }] },
			// Le faux chemin du poème : la roue grince bien, mais l'eau du moulin court.
			{ who: 'narrateur', text: 'Par la fenêtre, la grande roue grince dans le vent, comme dans le poème… Mais en bas, l’eau court sous la roue et file sans s’arrêter. Pas une lune ne s’y regarde.', if: [{ item: 'poeme-veilleurs' }, { notItem: 'parchemin-veilleurs' }] },
			// Indice de secours, adapté au groupe : sans mage, on pense au sac.
			{ who: 'narrateur', text: 'Impossible de fouiller dans ce noir. Il faudrait une flamme… Il y a peut-être de quoi faire du feu, au fond du sac ?', if: [{ tries: 2 }, { notFlag: 'moulin-eclaire' }, { notClass: 'mage' }] },
			{ who: 'narrateur', text: 'Impossible de fouiller dans ce noir. Il faudrait de la lumière… et si le mage essayait un peu de magie ?', if: [{ tries: 2 }, { notFlag: 'moulin-eclaire' }, { hasClass: 'mage' }] },
			{ who: 'narrateur', text: 'À la lumière, la chambre apparaît : le lit défait, une poupée de chiffon tombée par terre, et une traînée de poussière bleue qui file jusqu’à la fenêtre.', if: [{ flag: 'moulin-eclaire' }] },
		],
		uses: {
			briquet: { if: [{ notFlag: 'moulin-eclaire' }], text: 'Fritt ! Une étincelle, et la bougie de Lisette s’allume. Sa petite flamme tremble, mais elle tient bon.', effects: [{ setFlag: 'moulin-eclaire' }] },
			lanterne: { if: [{ notFlag: 'moulin-eclaire' }], text: 'Vous levez la lanterne de Tilo. Sa flamme ne vacille pas, même ici : la chambre sort du noir.', effects: [{ setFlag: 'moulin-eclaire' }] },
		},
		talents: {
			mage: { if: [{ notFlag: 'moulin-eclaire' }], text: 'Grâce à votre magie, vous claquez des doigts. Une petite flamme bleue se met à danser au-dessus de votre main, et toute la chambre s’éclaire.', effects: [{ setFlag: 'moulin-eclaire' }] },
		},
		search: {
			image: 'img-moulin',
			prompt: 'Fouillez la chambre de Lisette : touchez l’image là où vous voulez chercher.',
			lit: [{ flag: 'moulin-eclaire' }],
			spots: [
				{
					id: 'poussiere',
					x: 50,
					y: 78,
					r: 8,
					label: 'la poussière bleue',
					text: 'Elle est froide, et elle sent la pluie. Ce n’est pas de la poussière : c’est de la brume devenue lumière. Un feu-follet est passé par là.',
					effects: [{ clue: 'lumiere-bleue' }],
				},
				{
					id: 'oreiller',
					x: 20,
					y: 50,
					r: 7,
					label: 'sous l’oreiller',
					text: 'Sous l’oreiller, un petit papier plié en quatre. L’écriture est ronde et appliquée : « Tilo, ce soir je suis la lumière bleue. Ne dis rien à personne, promis ! »',
					effects: [{ clue: 'lettre-lisette' }],
				},
				{
					id: 'poupee',
					x: 36,
					y: 70,
					r: 6,
					label: 'la poupée de chiffon',
					text: 'Dans la poche du tablier de la poupée, un dessin à la craie : une grande dame grise qui pleure, une lanterne vide… et, écrit en gros : « Ossian dit qu’elle est triste. »',
					effects: [{ clue: 'dessin-lisette' }],
				},
				{
					id: 'fenetre',
					x: 78,
					y: 28,
					r: 8,
					label: 'la fenêtre ouverte',
					text: 'Sur le rebord, de minuscules traces de pattes rondes, comme des pattes de chaton… mais en brume. Elles filent vers la forêt.',
					effects: [{ setFlag: 'traces-brumelin' }],
				},
			],
		},
		choices: [
		],
	},
	{
		id: 'puits',
		place: 'puits',
		title: 'Le vieux puits',
		chapter: 1,
		zone: 'village',
		media: { image: 'img-puits', music: 'mus-mystere', ambience: 'amb-puits' },
		lines: [
			{ who: 'narrateur', text: 'Vous vous penchez. Tout au fond, il y a une très faible lueur argentée. Et cette berceuse, qui monte, qui monte… Une voix de femme, triste et douce.' },
			{ who: 'narrateur', text: 'C’est bien trop profond pour sauter. Une vieille poulie grince au-dessus de vos têtes… mais le seau et sa corde ont disparu depuis longtemps.' },
			{ who: 'narrateur', text: 'Avec quelque chose pour s’attacher à la poulie, ce serait facile. Qu’avez-vous donc dans votre sac ?', if: [{ tries: 2 }] },
		],
		onEnter: [{ quest: 'q-puits', status: 'active' }],
		...DESCENDRE_DANS_LE_PUITS,
		choices: [
			{
				label: 'Descendre en s’agrippant aux vieilles pierres',
				check: {
					stat: 'agilite',
					difficulty: 'difficile',
					success: { to: 'fond-puits', text: 'Une prise, puis une autre… les pierres sont glissantes, mais vous tenez bon. Plouf ! Vous voilà en bas.' },
					failure: {
						to: 'place',
						text: 'Votre pied glisse sur la mousse ! Vous vous rattrapez de justesse à la margelle et remontez, le cœur battant. Comme ça, c’est trop dangereux.',
						effects: [{ damage: 1, target: 'random' }],
					},
				},
			},
			{ label: '« Ohé ! Il y a quelqu’un ? »', to: 'puits-echo', if: [{ notVisited: 'puits-echo' }] },
		],
	},
	{
		id: 'puits-echo',
		place: 'puits',
		title: 'L’écho',
		chapter: 1,
		zone: 'village',
		media: { image: 'img-puits', music: 'mus-mystere', ambience: 'amb-puits' },
		lines: [
			{ who: 'narrateur', text: '« …quelqu’un… quelqu’un… » répond l’écho. Puis la berceuse reprend, comme si de rien n’était.' },
		],
		...DESCENDRE_DANS_LE_PUITS,
	},
	{
		id: 'fond-puits',
		place: 'fond-puits',
		title: 'La pierre qui chante',
		chapter: 1,
		zone: 'village',
		map: false,
		noRecall: true,
		media: { image: 'img-fond-puits', music: 'mus-mystere', ambience: 'amb-puits', sfx: ['sfx-plouf'] },
		redirects: [{ if: [{ flag: 'puits-fini' }], to: 'puits-niche' }],
		note: 'Mini-jeu : reproduire la berceuse avec les cailloux. Elle court, folle, tant qu’on n’a pas ouvert la boîte à musique de la Dame (vendue cher par Gaspard : il faut des missions) et que le barde ne joue pas avec elle. Sans la boîte : le « ? », qui ouvre la quête de la musique perdue.',
		lines: [
			{ who: 'narrateur', text: 'L’eau vous arrive aux chevilles. Sur la paroi, une pierre est gravée d’une lanterne entourée de rayons. C’est elle qui brille faiblement.' },
			{ who: 'narrateur', text: 'Et la berceuse… elle sort de la pierre. Mais ici, tout près, elle ne berce plus personne : elle court, elle s’emballe, folle comme une rivière en crue.' },
			{ who: 'narrateur', text: 'Autour de la pierre gravée, quatre cailloux dépassent du mur. Quand on les touche, ils chantent, chacun sa note. On dirait que la pierre attend qu’on lui rechante sa berceuse… mais à ce rythme-là ?' },
			{ who: 'narrateur', text: '« Compte les pierres, une à une, en bas »… Vous repensez au poème des veilleurs, et vous regardez les quatre cailloux.', if: [{ item: 'poeme-veilleurs' }] },
			// Le barde reconnaît la mélodie : c'est l'indice vers la boîte de Gaspard.
			{ who: 'narrateur', text: 'Le barde fronce les sourcils. Cette mélodie, il l’a déjà entendue quelque part… toute petite, comme sortie d’une boîte à musique.', if: [{ hasClass: 'barde' }, { notItem: 'boite-musique' }] },
			{ who: 'narrateur', text: 'Vous bâillez sans le vouloir. Cette chanson donne terriblement sommeil… Mieux vaut ne pas rester là trop longtemps.' },
		],
		uses: {
			'boite-musique': {
				text: 'Vous ouvrez la boîte à musique. Sa berceuse s’élève, lente et douce… la même que celle de la pierre ! La chanson folle hésite, comme si elle écoutait.',
				effects: [{ setFlag: 'boite-ouverte' }],
				again: true,
			},
		},
		talents: {
			barde: {
				if: [{ flag: 'boite-ouverte' }],
				text: 'Vous prenez la mélodie de la boîte, et vous la jouez avec elle, tout doux, note à note. La pierre vous écoute… et sa berceuse se calme, jusqu’à prendre votre pas. Chaque caillou s’allume quand il chante.',
				effects: [{ setFlag: 'barde-joue' }],
				again: true,
			},
		},
		puzzle: {
			title: 'La berceuse de la pierre',
			prompt: 'Écoutez la berceuse, puis faites glisser les cailloux dans l’ordre de ses notes. Touchez un caillou pour l’entendre.',
			pieces: [
				{ id: 'grosse', label: 'Le gros caillou', icon: '🪨', sound: 'cloche-grave' },
				{ id: 'brillante', label: 'Le caillou qui brille', icon: '💎', sound: 'clochette' },
				{ id: 'ronde', label: 'Le caillou rond', icon: '🪨', sound: 'cloche-moyenne' },
				{ id: 'petite', label: 'Le petit caillou', icon: '🪨', sound: 'cloche-petite' },
			],
			space: 'grotte',
			listen: { label: '👂 Écouter la berceuse', sequence: ['cloche-moyenne', 'cloche-petite', 'clochette', 'cloche-grave'] },
			ring: '🎵 Faire chanter les cailloux',
			rush: true,
			// La boîte ouverte, et le barde qui joue avec elle (sans barde dans le groupe, la boîte seule suffit).
			help: {
				if: [{ flag: 'boite-ouverte' }, { any: [{ flag: 'barde-joue' }, { notClass: 'barde' }] }],
				text: 'La boîte à musique joue : la berceuse s’est calmée, et chaque caillou brille quand il chante.',
			},
			mystery: 'Cette berceuse court, folle comme un fleuve en crue : personne ne pourrait la suivre. Il faudrait une musique pour la calmer… celle que la Dame a perdue, peut-être. Qui, à Combeloup, vend des choses venues de très loin ?',
			mysteryQuest: 'q-boite',
			slots: [
				{ id: 'n1', label: '1re note' },
				{ id: 'n2', label: '2e note' },
				{ id: 'n3', label: '3e note' },
				{ id: 'n4', label: '4e note' },
			],
			solution: { n1: 'ronde', n2: 'petite', n3: 'brillante', n4: 'grosse' },
			hints: [
				'Plus un caillou est petit, plus il chante aigu : celui qui brille est le plus aigu de tous, le gros le plus grave.',
				'Une berceuse calme, ça se suit note à note, en regardant quel caillou s’allume.',
			],
			success: {
				to: 'puits-niche',
				text: 'La dernière note s’éteint doucement, avec celle de la boîte. La pierre gravée frémit… et pivote sur elle-même, comme une porte. Derrière, il y a une niche.',
				effects: [{ xp: 1 }, { quest: 'q-boite', status: 'done', if: [{ quest: 'q-boite', status: 'active' }] }],
			},
			giveUp: { label: 'Remonter pour l’instant', outcome: { to: 'puits' } },
		},
		choices: REMONTER_DU_PUITS,
	},
	{
		id: 'puits-niche',
		place: 'fond-puits',
		title: 'La niche du puits',
		chapter: 1,
		zone: 'village',
		map: false,
		noRecall: true,
		media: { image: 'img-fond-puits', music: 'mus-mystere', ambience: 'amb-puits', sfx: ['sfx-objet'] },
		lines: [
			{ who: 'narrateur', text: 'Dans la niche, bien au-dessus de l’eau, une boîte de fer enveloppée dans une toile cirée, et trois pièces d’argent toutes vertes.', if: [{ firstVisit: true }] },
			{ who: 'narrateur', text: 'Dans la boîte, tout sec, un vieux parchemin couvert de runes, chacune avec quelques mots à côté. Une main de veilleur l’a mis là… Le parchemin des veilleurs !', if: [{ firstVisit: true }] },
			{ who: 'narrateur', text: 'La berceuse continue, plus douce, juste derrière la pierre. On dirait qu’elle voudrait vous dire quelque chose.', if: [{ notFlag: 'vision-sanctuaire' }] },
		],
		onEnter: [
			{ addItem: 'parchemin-veilleurs', if: [{ notFlag: 'puits-fini' }, { notItem: 'parchemin-veilleurs' }] },
			{ gold: 3, if: [{ notFlag: 'puits-fini' }] },
			{ setFlag: 'puits-fini' },
		],
		choices: [{ label: 'Coller l’oreille contre la pierre qui chante', to: 'puits-vision', if: [{ notFlag: 'vision-sanctuaire' }] }, ...REMONTER_DU_PUITS],
	},
	{
		id: 'puits-vision',
		place: 'fond-puits',
		title: 'La vision dans l’eau',
		chapter: 1,
		zone: 'village',
		map: false,
		noRecall: true,
		media: { image: 'img-fond-puits', music: 'mus-mystere', musicNow: true, ambience: 'amb-puits' },
		note: 'Fil de la berceuse : la vision prépare le sanctuaire (temple blanc, cocon, loup de cendre) et compte comme un indice.',
		lines: [
			{ who: 'narrateur', text: 'La pierre est tiède contre votre joue. La berceuse devient plus nette… et vous comprenez les mots : « Dors, petite… dors… je ne serai plus seule… »' },
			{ who: 'narrateur', text: 'L’eau sous vos pieds se met à briller. Dedans, comme dans un miroir, une image apparaît : un temple de pierre blanche, au milieu d’une forêt noire.' },
			{ who: 'narrateur', text: 'Une petite fille aux nattes brunes y dort, roulée en boule dans un cocon de brume argentée. Au-dessus d’elle, une immense dame de brume chante, les yeux fermés.' },
			{ who: 'narrateur', text: 'Et sur les marches du temple, couché comme un chien de garde, un grand loup fait de cendre et de braises lève la tête… et vous regarde.' },
			{ who: 'narrateur', text: 'Plouf ! L’image se brouille. Il ne reste que l’eau froide et la berceuse. Mais maintenant, vous savez : Lisette est vivante. Elle dort, quelque part dans le Bois-Noir.' },
		],
		onEnter: [{ setFlag: 'vision-sanctuaire' }, { clue: 'vision' }, { clue: 'berceuse' }, { xp: 1 }],
		choices: REMONTER_DU_PUITS,
	},

	/* ======================== LA LISIÈRE ======================== */
	{
		id: 'lisiere',
		place: 'lisiere',
		title: 'La lisière du Bois-Noir',
		chapter: 1,
		zone: 'lisiere',
		media: { image: 'img-lisiere', music: 'mus-mystere', ambience: 'amb-lisiere' },
		// Un carrefour à deux directions évidentes (la lumière, la hutte) : ses choix suffisent, pas de carte.
		map: false,
		lines: [
			{ who: 'narrateur', text: 'Le chemin s’arrête devant un mur de troncs noirs. La brume sort d’entre les arbres comme un grand souffle froid. Tout au fond, une minuscule lumière bleue danse.' },
			{ who: 'narrateur', text: 'Sur la droite, une hutte au toit couvert d’herbes. Une lumière verte brille à la fenêtre.' },
		],
		choices: [
			{ label: 'Entrer sous les arbres, vers la lumière bleue', to: 'sous-bois' },
			{ label: 'Frapper à la hutte, là où brille la lumière verte', to: 'hutte' },
		],
	},
	{
		id: 'hutte',
		noRecall: true,
		place: 'hutte',
		title: 'La hutte de Dame Corvine',
		chapter: 1,
		zone: 'lisiere',
		media: { image: 'img-hutte', music: 'mus-mystere', ambience: 'amb-lisiere' },
		lines: [
			{ who: 'corvine', text: 'Entrez donc, au lieu de laisser la Grise entrer avec vous. Vous cherchez la petite du meunier, je suppose. Tout le monde la cherche, et personne ne cherche mon chat.', if: [{ firstVisit: true }] },
			{ who: 'corvine', text: 'Vous revoilà. Avez-vous trouvé Minuit ?', if: [{ firstVisit: false }, { notFlag: 'minuit-rendu' }, { notItem: 'minuit' }] },
			{ who: 'corvine', text: 'Mais… c’est Minuit que j’entends ronronner dans votre sac ?', if: [{ item: 'minuit' }] },
			{ who: 'corvine', text: 'Mes amis ! Une tisane ?', if: [{ flag: 'minuit-rendu' }] },
		],
		onEnter: [{ quest: 'q-minuit', status: 'active' }],
		choices: [
			{ label: '« Qu’est-ce que vous savez de la Grise ? »', to: 'hutte-savoir' },
			{ label: '« Où peut-il être, votre chat ? »', to: 'hutte', if: [{ notItem: 'minuit' }, { notFlag: 'minuit-rendu' }], once: true, who: 'corvine', text: 'Il adore les endroits chauds et hauts. Les greniers, les toits… Il déteste la pluie, cet idiot.' },
		],
		uses: { minuit: { to: 'hutte-minuit' } },
	},
	{
		id: 'hutte-minuit',
		place: 'hutte',
		title: 'Minuit est rentré',
		chapter: 1,
		zone: 'lisiere',
		noRecall: true,
		media: { image: 'img-hutte', music: 'mus-auberge', ambience: 'amb-lisiere', sfx: ['sfx-miaou'] },
		lines: [
			{ who: 'narrateur', text: 'Minuit saute du sac, s’étire, et va s’asseoir sur l’épaule de Corvine comme si de rien n’était.' },
			{ who: 'corvine', text: 'Vieux bandit. Je me suis fait un sang d’encre… Merci, mes enfants. Ça mérite un cadeau.' },
			{ who: 'corvine', text: 'Deux potions de sureau, les quatre pièces de mon petit papier… Et ce sachet d’herbes de veille : menthe sauvage et ortie. Qui le respire ne peut pas s’endormir. Là où vous allez, croyez-moi, ça servira.' },
		],
		onEnter: [
			{ removeItem: 'minuit' },
			{ setFlag: 'minuit-rendu' },
			{ addItem: 'potion', qty: 2 },
			{ addItem: 'herbes-veille' },
			{ gold: 4 },
			{ quest: 'q-minuit', status: 'done' },
		],
		choices: [
			{ label: '« Qu’est-ce que vous savez de la Grise ? »', to: 'hutte-savoir' },
		],
	},
	{
		id: 'hutte-savoir',
		noRecall: true,
		place: 'hutte',
		title: 'Ce que sait Corvine',
		chapter: 1,
		zone: 'lisiere',
		media: { image: 'img-hutte', music: 'mus-mystere', ambience: 'amb-lisiere' },
		lines: [
			{ who: 'corvine', text: 'La Grise endort ceux qui suivent ses feux-follets. Pas pour leur faire du mal : la Dame Grise a juste peur d’être seule dans son rêve. Mais un rêve trop long, ce n’est bon pour personne.' },
			{ who: 'corvine', text: 'Et devant son sanctuaire veille le Loup de Cendre. Il garde, il ne hait pas. Il est fait de feu éteint… Les loups comme lui aiment ce qui sent bon la maison et le foyer.' },
			{ who: 'corvine', text: 'Un conseil : ne partez pas de nuit. Attendez l’aube, et partez avec tout ce que vous aurez appris.' },
		],
		onEnter: [{ setFlag: 'conseil-loup' }, { clue: 'loup-maison' }],
	},
	{
		id: 'sous-bois',
		place: 'sous-bois',
		title: 'Sous les arbres',
		chapter: 1,
		zone: 'lisiere',
		media: { image: 'img-sous-bois-nuit', music: 'mus-tension', ambience: 'amb-lisiere', sfx: ['sfx-ricanement'] },
		note: 'Volontairement juste avant la limite de la laisse : un pas de plus et un rappel se déclenche.',
		lines: [
			{ who: 'narrateur', text: 'Il fait si noir que vous ne voyez plus vos pieds. La lumière bleue danse devant vous, toujours un peu trop loin.' },
			{ who: 'narrateur', text: 'Dans les racines, des petits yeux bleus s’ouvrent. Un, deux, cinq, dix… Quelqu’un ricane.' },
			{ who: 'narrateur', text: 'Heureusement, la lanterne de Tilo éclaire un peu le chemin.', if: [{ item: 'lanterne' }] },
		],
		choices: [
			{ label: 'Suivre la lumière bleue, plus profond', to: 'sous-bois-profond' },
			{
				label: 'Chercher des traces de Lisette',
				check: {
					stat: 'esprit',
					difficulty: 'moyen',
					success: {
						to: 'sous-bois',
						text: 'Accrochée à une ronce, une écharpe rouge ! Lisette est bien passée par ici.',
						effects: [{ addItem: 'echarpe-rouge' }, { clue: 'lumiere-bleue' }],
					},
					failure: { to: 'sous-bois-profond', text: 'Rien… à part de la boue. Et la lumière bleue qui s’éloigne. Vous la suivez sans réfléchir.' },
				},
				if: [{ notItem: 'echarpe-rouge' }],
			},
		],
		talents: {
			rodeur: {
				if: [{ notItem: 'echarpe-rouge' }],
				text: 'Grâce à votre œil de lynx, vous la repérez : là, accrochée à une ronce, une tache rouge ! Une écharpe. Lisette est bien passée par ici.',
				effects: [{ addItem: 'echarpe-rouge' }, { clue: 'lumiere-bleue' }],
			},
		},
	},
	{
		id: 'sous-bois-profond',
		place: 'sous-bois',
		title: 'Plus profond',
		chapter: 1,
		zone: 'lisiere',
		media: { image: 'img-sous-bois-nuit', music: 'mus-tension', ambience: 'amb-lisiere' },
		lines: [
			{ who: 'narrateur', text: 'Les arbres se resserrent. La brume vous arrive à la taille. La lumière bleue s’arrête… se retourne… et file comme une flèche vers le cœur de la forêt.' },
			{ who: 'narrateur', text: 'Vous comprenez qu’il est impossible d’aller plus loin cette nuit. Il faudra revenir de jour, préparés.' },
		],
	},

	/* ======================== RAPPELS ======================== */
	{
		id: 'rappel-cloche',
		place: 'dehors',
		title: 'La cloche de Berthe',
		chapter: 1,
		zone: 'village',
		map: false,
		noRecall: true,
		media: { image: 'img-cour', music: 'mus-auberge', ambience: 'amb-cour', sfx: ['sfx-cloche'] },
		lines: [
			{ who: 'narrateur', text: 'DING ! DING ! DING ! Une cloche résonne dans toute la vallée. C’est Berthe, sur le seuil de l’auberge, qui secoue la cloche de la cour de toutes ses forces, sans oser faire un pas dehors.' },
			{ who: 'berthe', text: 'Mes aventuriers ! Rentrez tout de suite ! Vous êtes dehors depuis trop longtemps : la Grise va finir par apprendre vos noms !' },
			{ who: 'narrateur', text: 'Vous bâillez sans le vouloir. Vos paupières sont lourdes, et la brume si épaisse que vous avez du mal à retrouver le chemin. Vous suivez le son de la cloche jusqu’à l’auberge.' },
		],
		choices: [
			{ label: 'Rentrer au chaud près du feu', to: 'salle-commune', effects: [{ heal: 1 }] },
			{ label: 'Rentrer et aller tout droit voir Berthe', to: 'berthe' },
			{
				label: 'Faire la sourde oreille et s’enfoncer dans la brume',
				to: 'brume-perdus',
				text: 'Vous tournez le dos à la cloche et vous enfoncez dans la brume, entre les maisons endormies.',
			},
		],
	},
	{
		id: 'rappel-tempete',
		place: 'dehors',
		title: 'La tempête se lève',
		chapter: 1,
		zone: 'village',
		map: false,
		noRecall: true,
		media: { image: 'img-tempete', video: 'vid-tempete', music: 'mus-tension', ambience: 'amb-tempete', sfx: ['sfx-tonnerre'] },
		lines: [
			{ who: 'narrateur', text: 'CRAAAC ! Un éclair déchire le ciel. Le vent se lève d’un coup, la pluie tombe à l’horizontale, les volets claquent dans tout le village.' },
			{ who: 'narrateur', text: 'Une enseigne arrachée passe en sifflant au-dessus de vos têtes ! Il faut se mettre à l’abri, vite !' },
		],
		choices: [
			{
				label: 'Courir jusqu’à l’auberge !',
				check: {
					stat: 'agilite',
					difficulty: 'facile',
					success: { to: 'salle-commune', text: 'Vous zigzaguez entre les flaques et plongez à l’intérieur juste avant la grosse averse.' },
					failure: {
						to: 'salle-commune',
						text: 'Une branche vous fouette au passage. Vous arrivez à l’auberge trempés et décoiffés.',
						effects: [{ damage: 1, target: 'random' }],
					},
				},
			},
			{
				label: 'S’abriter au moulin, plus proche',
				to: 'moulin',
				text: 'Vous poussez la porte du moulin juste avant l’averse. La grande roue grince dans le vent.',
			},
			{
				label: 'Se tenir par la main et avancer ensemble',
				to: 'salle-commune',
				text: 'Lentement mais sûrement, en file indienne, vous rejoignez l’auberge sans perdre personne.',
			},
		],
	},
	{
		id: 'rappel-brac',
		place: 'dehors',
		title: 'Le sergent Brac',
		chapter: 1,
		zone: 'village',
		map: false,
		noRecall: true,
		media: { image: 'img-place', music: 'mus-village-nuit', ambience: 'amb-village-nuit' },
		lines: [
			{ who: 'narrateur', text: 'Une voix tonne à travers la brume. Là-bas, sur le seuil de l’auberge, Brac lève sa torche aussi haut qu’il peut : il ne peut pas faire un pas de plus.' },
			{ who: 'brac', text: 'Hé, vous ! Ça fait trop longtemps que vous êtes dehors ! Vous bâillez, je le vois d’ici : elle commence à vous connaître. Rentrez souffler un peu !' },
			{ who: 'brac', text: '…Vous en savez assez, je le vois à vos têtes. Reprenez des forces, et partez.', if: [{ flag: 'pret-a-partir' }] },
			{ who: 'brac', text: 'Ah, c’est vous… Je vous ai promis de ne pas vous retenir. Mais si vous allez vers la forêt, ne traînez pas.', if: [{ flag: 'brac-allie' }] },
		],
		choices: [
			{ label: 'Suivre sa voix jusqu’à l’auberge', to: 'salle-commune' },
			{ label: '« Sergent, vous savez quelque chose sur Lisette ? »', to: 'brac-lisette' },
			{ label: 'Le saluer et continuer vers la forêt', to: 'fuite-foret', if: [{ flag: 'brac-allie' }] },
			{
				label: 'Faire la sourde oreille et filer vers la forêt',
				if: [{ notFlag: 'brac-allie' }],
				check: {
					stat: 'agilite',
					difficulty: 'moyen',
					success: { to: 'fuite-foret', text: 'Vous plongez dans la brume. « Revenez ! » crie Brac depuis le seuil. Sa torche devient un point, puis plus rien.' },
					failure: {
						to: 'salle-commune',
						text: 'Vos jambes deviennent lourdes, vos paupières aussi… La voix de Brac vous tire du sommeil. Vous rebroussez chemin jusqu’à l’auberge en titubant.',
					},
				},
			},
		],
	},
	{
		id: 'fuite-foret',
		place: 'lisiere',
		title: 'Dans la brume, vers la forêt',
		chapter: 1,
		zone: 'lisiere',
		map: false,
		noRecall: true,
		media: { image: 'img-lisiere', music: 'mus-tension', ambience: 'amb-lisiere' },
		note: 'Refus d’un rappel : la liberté a un prix (la nuit, la brume) mais ouvre la ronde des brumelins.',
		lines: [
			{ who: 'narrateur', text: 'Vous courez jusqu’à ne plus entendre le village. Autour de vous, il n’y a plus que la brume, et les troncs noirs de la lisière qui sortent de la nuit.' },
			{ who: 'narrateur', text: 'Et là, entre les arbres… des petites lumières bleues tournent en rond. On entend des rires, et une chanson. La berceuse du puits !' },
		],
		choices: [
			{ label: 'S’approcher sans bruit des lumières', to: 'ronde-brumelins' },
			{ label: 'Frapper chez l’herboriste pour se mettre à l’abri', to: 'hutte' },
			{ label: 'Rentrer au village, finalement', to: 'place' },
		],
	},
	{
		id: 'brume-perdus',
		place: 'brume',
		title: 'Perdus dans la Grise',
		chapter: 1,
		zone: 'village',
		map: false,
		noRecall: true,
		media: { image: 'img-place', music: 'mus-mystere', ambience: 'amb-village-nuit' },
		note: 'Refus de la cloche : la brume endort ceux qui traînent (fil de la berceuse).',
		lines: [
			{ who: 'narrateur', text: 'La cloche sonne toujours, mais de plus en plus loin. La brume est si épaisse que vous ne voyez plus vos mains.' },
			{ who: 'narrateur', text: 'Une petite lumière bleue apparaît devant vous. Elle danse, recule, revient… comme si elle vous attendait. Et tout doucement, quelqu’un fredonne la berceuse.' },
			{ who: 'narrateur', text: 'Vous bâillez. Vos jambes deviennent lourdes. Il ferait si bon s’allonger là, juste une minute…' },
		],
		choices: [
			{
				label: 'Suivre la lumière bleue sans s’endormir',
				check: {
					stat: 'esprit',
					difficulty: 'moyen',
					success: { to: 'ronde-brumelins', text: 'Vous vous pincez les joues et suivez la lumière. Elle vous mène jusqu’aux arbres noirs de la lisière.' },
					failure: { to: 'brume-sommeil', text: 'Vos paupières se ferment. Juste une minute… juste une…' },
				},
			},
			{ label: 'Suivre le son de la cloche, vite !', to: 'salle-commune', text: 'DING… DING… Vous finissez par tomber sur la porte de l’auberge. Ouf !' },
		],
	},
	{
		id: 'brume-sommeil',
		place: 'salle-commune',
		title: 'Réveillés par Brac',
		transition: false,
		chapter: 1,
		zone: 'auberge',
		noRecall: true,
		media: { image: 'img-salle-commune', music: 'mus-auberge', ambience: 'amb-taverne' },
		lines: [
			{ who: 'narrateur', text: 'Quelqu’un vous secoue l’épaule. Vous ouvrez les yeux : vous êtes assis près du feu de l’auberge, enroulés dans une couverture.' },
			{ who: 'brac', text: 'Endormis en plein milieu de la place, comme des marmottes ! Voilà ce que fait la Grise à ceux qui traînent dedans. Vous avez eu de la chance que je passe.' },
			{ who: 'narrateur', text: 'Dans votre rêve, une dame chantait. Vous vous souvenez encore de l’air… et d’un temple blanc, très loin dans la forêt.' },
		],
		onEnter: [{ setFlag: 'reve-dame' }],
		choices: [
			{ label: 'Raconter ce rêve au vieil Ossian', to: 'ossian' },
			{ label: '« Merci, sergent. » Et se réchauffer près du feu', to: 'salle-commune', effects: [{ heal: 1 }] },
		],
	},
	{
		id: 'ronde-brumelins',
		place: 'ronde',
		title: 'La ronde des brumelins',
		chapter: 1,
		zone: 'lisiere',
		map: false,
		noRecall: true,
		media: { image: 'img-brumelins', music: 'mus-mystere', musicNow: true, ambience: 'amb-lisiere' },
		note: 'Récompense des refus de rappel : l’écharpe de Lisette (indice), et la berceuse chantée par les brumelins.',
		lines: [
			{ who: 'narrateur', text: 'Cachés derrière un tronc, vous les voyez enfin : une dizaine de brumelins dansent en rond autour d’un feu-follet bleu, en chantant la berceuse avec leurs petites voix de bouilloire.' },
			{ who: 'narrateur', text: 'Au milieu de la ronde, posée sur un champignon comme un trésor, il y a une écharpe rouge. L’écharpe de Lisette !', if: [{ notItem: 'echarpe-rouge' }] },
			{ who: 'narrateur', text: 'Au milieu de la ronde, posé sur un champignon comme un trésor, il y a un petit ruban bleu. Un ruban du colporteur, sans doute « emprunté ».', if: [{ item: 'echarpe-rouge' }] },
			{ who: 'narrateur', text: 'Le feu-follet s’élève, puis file vers le cœur de la forêt. Les brumelins le suivent des yeux en soupirant : « La Dame… la Dame dort… »' },
		],
		choices: [
			{
				label: 'Bondir et attraper l’écharpe',
				if: [{ notItem: 'echarpe-rouge' }],
				check: {
					stat: 'agilite',
					difficulty: 'moyen',
					success: {
						to: 'lisiere',
						text: 'Hop ! Vous attrapez l’écharpe au vol. Les brumelins s’éparpillent en sifflant comme des bouilloires.',
						effects: [{ addItem: 'echarpe-rouge' }, { clue: 'lumiere-bleue' }],
					},
					failure: { to: 'combat-rappel', text: 'Vous glissez sur la mousse ! Les brumelins vous ont vus. Ils vous sautent dessus en ricanant !' },
				},
			},
			{
				label: 'Entrer dans la ronde et chanter avec eux',
				check: {
					stat: 'charme',
					difficulty: 'facile',
					success: {
						to: 'lisiere',
						text: 'Les brumelins éclatent de rire et vous font tourner avec eux. Quand la chanson s’arrête, ils vous laissent leur trésor en cadeau, et filent dans les arbres.',
						effects: [{ addItem: 'echarpe-rouge', if: [{ notItem: 'echarpe-rouge' }] }, { clue: 'lumiere-bleue' }, { xp: 1 }],
					},
					failure: { to: 'combat-rappel', text: 'Vous chantez faux. Très faux. Les brumelins se bouchent les oreilles… et vous attaquent !' },
				},
			},
			{ label: 'Repartir sans bruit vers le village', to: 'place' },
		],
	},
	{
		id: 'rappel-loups',
		place: 'lisiere',
		title: 'Des hurlements dans la nuit',
		chapter: 1,
		zone: 'lisiere',
		map: false,
		noRecall: true,
		media: { image: 'img-brumelins', music: 'mus-tension', ambience: 'amb-lisiere', sfx: ['sfx-loups'] },
		lines: [
			{ who: 'narrateur', text: 'AOUUUUH ! Un hurlement monte du fond de la forêt, puis un autre. Ce ne sont pas des loups ordinaires…' },
			{ who: 'narrateur', text: 'Et soudain, des hautes herbes surgissent des petites créatures de brume aux yeux bleus et aux sourires pointus. Des brumelins ! Ils vous encerclent en ricanant !' },
		],
		choices: [
			{ label: 'Se défendre !', to: 'combat-rappel' },
			{
				label: 'Prendre ses jambes à son cou',
				check: {
					stat: 'agilite',
					difficulty: 'moyen',
					success: { to: 'salle-commune', text: 'Vous filez comme le vent ! Les brumelins ricanent derrière vous, mais aucun ne vous rattrape.' },
					failure: { to: 'combat-rappel', text: 'Trop tard : ils vous ont coupé la route !' },
				},
			},
		],
	},
	{
		id: 'combat-rappel',
		place: 'lisiere',
		title: 'Les brumelins de la lisière',
		chapter: 1,
		zone: 'lisiere',
		noRecall: true,
		media: { image: 'img-brumelins', music: 'mus-combat', ambience: 'amb-lisiere', sfx: ['sfx-ricanement'] },
		lines: [{ who: 'narrateur', text: 'Les brumelins sautent dans tous les sens en essayant de vous tirer les cheveux et de vous chiper vos affaires !' }],
		combat: {
			enemy: { name: 'les brumelins', hearts: 16, difficulty: 'facile', damage: 3, move: 3, brume: true, image: 'img-brumelins', attack: 'Les brumelins vous sautent dessus : ils tirent les cheveux et mordillent les chevilles !' },
			foes: [
				{ name: 'le brumelin chapardeur', hearts: 4 },
				{ name: 'le brumelin grincheux', hearts: 4 },
				{ name: 'le brumelin farceur', hearts: 4 },
				{ name: 'le brumelin gourmand', hearts: 4 },
				{ name: 'le brumelin minuscule', hearts: 3 },
				{ name: 'le brumelin siffleur', hearts: 3 },
			],
			victory: {
				to: 'rappel-loups-fin',
			},
			defeat: { to: 'defaite-auberge' },
			flee: {
				label: 'Courir vers le village',
				stat: 'agilite',
				difficulty: 'facile',
				outcome: { to: 'salle-commune', text: 'Vous détalez jusqu’à l’auberge sans vous retourner !' },
			},
		},
	},
	{
		id: 'rappel-loups-fin',
		place: 'lisiere',
		title: 'Ils détalent !',
		chapter: 1,
		zone: 'lisiere',
		noRecall: true,
		media: { image: 'img-lisiere', music: 'mus-village-nuit', ambience: 'amb-lisiere' },
		lines: [
			{ who: 'narrateur', text: 'Les brumelins s’éparpillent en sifflant comme des bouilloires et disparaissent dans la forêt. Mais d’autres hurlements montent, plus près.' },
			{ who: 'narrateur', text: 'Cette nuit, la forêt n’est pas pour vous. Mieux vaut rentrer à l’auberge et revenir à l’aube.' },
		],
		onEnter: [{ xp: 1 }],
		choices: [
			{ label: 'Rentrer à l’auberge', to: 'salle-commune' },
			{ label: 'Se réfugier chez Dame Corvine, tout près', to: 'hutte' },
		],
	},
	{
		id: 'defaite-auberge',
		place: 'chambre',
		title: 'Réveil à l’auberge',
		transition: false,
		chapter: 1,
		zone: 'auberge',
		noRecall: true,
		media: { image: 'img-defaite', music: 'mus-auberge', ambience: 'amb-taverne' },
		lines: [
			{ who: 'narrateur', text: 'Vous ouvrez les yeux dans un lit qui sent la lavande. Berthe vous pose un linge humide sur le front.' },
			{ who: 'berthe', text: 'Le sergent vous a ramenés sur son dos, un par un. Vous avez de la chance que ces bestioles soient plus farceuses que méchantes. Elles vous ont juste chipé quelques pièces.' },
		],
		onEnter: [{ rest: true }, { gold: -3 }],
	},
];
