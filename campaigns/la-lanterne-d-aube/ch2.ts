import type { Choice, Scene } from '@/engine/types';

/**
 * CHAPITRE 2 — Le col des Hurlevents
 * Le vent qui vole les voix (on fait des gestes ; la musique du barde, elle, passe), trois chemins
 * (le pont de glace, la grotte des échos, le sentier des chiens), Bourru le géant, puis le refuge des Sonneurs
 * de cor (pivot, carte des étoiles, le secret de Sven). Fin de la première séance au refuge.
 */

/** Calmer Bourru : chacune de ces façons marche (on ne force jamais le combat). */
const CALMER_BOURRU: Choice[] = [
	{ label: 'Lui offrir le poisson séché du Lac Miroir', to: 'bourru-ami', if: [{ item: 'poisson' }], text: 'Vous tendez le chapelet de poissons. Le géant le renifle… et ses yeux de pierre bleue s’illuminent. Il les avale d’un coup, tout entiers, en fermant les yeux de bonheur. « Bon. Très bon. Personne ne m’apporte jamais rien. »', effects: [{ removeItem: 'poisson' }, { setFlag: 'bourru-calme' }] },
	{ label: 'Lui rendre l’énorme moufle trouvée dans la nuit blanche', to: 'bourru-ami', if: [{ flag: 'moufle-geant' }], text: 'Vous lui tendez la moufle géante. Bourru la regarde longtemps, puis l’enfile, tout doucement. « Ma moufle… Je l’avais perdue en vous regardant passer. Vous me l’avez rapportée. »', effects: [{ setFlag: 'bourru-calme' }] },
	{ label: 'Jouer de la musique (le vent ne vole pas la musique)', to: 'bourru-ami', if: [{ hasClass: 'barde' }], text: 'Les mots s’envolent, mais pas la musique : le barde joue la chanson du givre, et le vent lui-même se tait pour écouter. Le géant s’assoit dans la neige, tout doucement, et ferme les yeux.', effects: [{ setFlag: 'bourru-calme' }] },
	{ label: 'Laisser Tison se blottir contre le géant', to: 'bourru-ami', if: [{ flag: 'avec-tison' }], text: 'Tison trottine vers le géant et se roule en boule contre son énorme pied. Là où il se pose, la neige fond, et le géant sourit pour la première fois. « Chaud… Ça fait longtemps que je n’ai pas eu chaud. »', effects: [{ setFlag: 'bourru-calme' }] },
];

export const CH2: Scene[] = [
	/* ================================================================ */
	/* Le col des Hurlevents                                             */
	/* ================================================================ */
	{
		id: 'col-entree',
		place: 'col-gorge',
		title: 'Le col des Hurlevents',
		chapter: 2,
		zone: 'col',
		media: { image: 'img-col-gorge', music: 'mus-col', ambience: 'amb-hurlevent' },
		lines: [
			{ who: 'narrateur', text: 'Le col est une gorge étroite entre deux falaises de glace noire. Le vent s’y engouffre en hurlant : HOUUUUU. Il hurle si fort qu’on n’entend plus ses propres pas.' },
			{ who: 'sven', text: 'Écoutez-moi bien, tant qu’on peut encore s’entendre. Là-dedans, le vent vole les voix. Les mots sortent de votre bouche… et s’envolent avant d’arriver aux oreilles. Il faudra parler avec les mains.' },
			{ who: 'sven', text: 'Une seule chose passe, dans le vent : la musique. Le vent aime trop la musique pour la voler.' },
			{ who: 'narrateur', text: 'Dans la neige soufflée, une ligne de pas gelés monte vers le sommet. Les mêmes qu’au Lac Miroir : les pas du Roi.', if: [{ flag: 'traces-1' }] },
			{ who: 'narrateur', text: 'Trois chemins s’ouvrent devant vous : un pont de glace au-dessus d’un gouffre, l’entrée d’une grotte qui murmure, et une petite piste qui grimpe entre les rochers.' },
			{ who: 'narrateur', text: 'Brindille s’agite, la truffe au vent, et tire sur votre botte vers la petite piste.', if: [{ flag: 'brindille-suit' }] },
		],
		onEnter: [{ setFlag: 'traces-2' }],
		choices: [
			{ label: 'Traverser le pont de glace', to: 'pont-glace' },
			{ label: 'Entrer dans la grotte qui murmure', to: 'grotte-echos' },
			{ label: 'Suivre Brindille sur le sentier des chiens', to: 'sentier-chiens', if: [{ flag: 'brindille-suit' }] },
		],
	},
	{
		id: 'pont-glace',
		place: 'pont',
		title: 'Le pont de glace',
		chapter: 2,
		zone: 'col',
		media: { image: 'img-pont-glace', music: 'mus-col', ambience: 'amb-hurlevent' },
		lines: [
			{ who: 'narrateur', text: 'Un pont de glace pure, pas plus large qu’une planche, enjambe un gouffre bleu si profond qu’on n’en voit pas le fond. Le vent pousse de côté, par grandes rafales.' },
			{ who: 'narrateur', text: 'Sven vous fait signe : « Moi d’abord. » Il traverse, sa canne tendue, aussi tranquillement que s’il était dans sa cuisine. Il connaît ce pont par cœur.' },
			{ who: 'narrateur', text: 'Tout en bas, sous la glace du gouffre, une forme brille : une fleur bleue, figée dans un glaçon, qui luit comme une veilleuse.' },
		],
		choices: [
			{
				label: 'Traverser à petits pas, bras écartés',
				check: {
					stat: 'agilite',
					difficulty: 'moyen',
					success: { to: 'col-milieu', text: 'Un pas, un autre, les bras écartés comme un funambule. Une rafale vous fait vaciller… mais vous tenez bon. De l’autre côté, Sven vous attrape la main et vous serre fort.' },
					failure: { to: 'col-milieu', text: 'Une rafale vous déséquilibre ! Vous tombez à genoux sur la glace et glissez jusqu’au bord… La canne de Sven vous rattrape par le col au dernier moment. Ouf. Vous avez des bleus partout.', effects: [{ damage: 2, target: 'random' }] },
				},
			},
			{
				label: 'Traverser à quatre pattes, encordés les uns aux autres',
				to: 'col-milieu',
				text: 'Pas très élégant, mais très sûr : à quatre pattes, encordés, vous traversez lentement. Le vent hurle de rage de ne pas pouvoir vous faire tomber.',
			},
			{
				label: 'Descendre en rappel cueillir la fleur bleue',
				check: {
					stat: 'force',
					difficulty: 'difficile',
					success: { to: 'col-milieu', text: 'Suspendu à la corde au-dessus du vide, vous cassez le glaçon et attrapez la fleur. Elle est tiède ! C’est une fleur de veille : on la respire et le froid recule. Vous la gardez comme une potion.', effects: [{ addItem: 'potion' }, { xp: 2 }] },
					failure: { to: 'col-milieu', text: 'La corde glisse, vos mains sont trop froides. Vous remontez sans la fleur, les bras tremblants, et vous traversez le pont en ronchonnant.', effects: [{ damage: 1, target: 'random' }] },
				},
			},
		],
	},
	{
		id: 'grotte-echos',
		place: 'grotte',
		title: 'La grotte des échos',
		chapter: 2,
		zone: 'col',
		media: { image: 'img-grotte-echos', music: 'mus-grotte', ambience: 'amb-grotte-echos' },
		lines: [
			{ who: 'narrateur', text: 'Dans la grotte, le vent se tait d’un coup. Vous pouvez de nouveau parler… mais chaque mot revient dix fois, de plus en plus petit : « … petit… petit… petit… »' },
			{ who: 'sven', text: 'La grotte des échos. Elle garde tous les sons qu’on lui donne. Au fond, il y a une porte de glace qui ne s’ouvre que si on lui rend ses sons dans l’ordre.' },
			{ who: 'narrateur', text: 'Vous tendez l’oreille. Du fond de la grotte reviennent quatre sons, toujours les mêmes : d’abord une goutte d’eau qui tombe, « plic ». Puis un grondement sourd. Puis un long sifflement. Et enfin un tintement de clochette.' },
		],
		choices: [
			{ label: 'S’approcher de la porte de glace', to: 'grotte-porte' },
			{ label: 'Rebrousser chemin et prendre le pont', to: 'pont-glace', text: 'Vous ressortez de la grotte. Le vent vous gifle à nouveau. Le pont de glace vous attend.' },
		],
	},
	{
		id: 'grotte-porte',
		place: 'grotte',
		title: 'La porte aux échos',
		chapter: 2,
		zone: 'col',
		media: { image: 'img-grotte-echos', music: 'mus-grotte', ambience: 'amb-grotte-echos' },
		lines: [
			{ who: 'narrateur', text: 'La porte de glace est couverte de quatre dessins : une goutte, un nuage d’orage, une spirale de vent et une petite cloche. Au-dessous, quatre creux attendent.' },
			{ who: 'narrateur', text: 'Vous vous souvenez de l’air des Bouleaux-Chantants : là aussi, le vent répétait les sons dans l’ordre.', if: [{ flag: 'air-bouleaux' }] },
		],
		puzzle: {
			title: 'Les quatre échos',
			prompt: 'Écoutez l’écho qui revient du fond, puis rendez à la grotte ses sons, dans le même ordre.',
			pieces: [
				{ id: 'tinte', label: 'Le tintement de clochette', icon: '🔔', sound: 'clochette' },
				{ id: 'goutte', label: 'La goutte d’eau', icon: '💧', sound: 'goutte' },
				{ id: 'siffle', label: 'Le long sifflement', icon: '🌬️', sound: 'sifflement' },
				{ id: 'gronde', label: 'Le grondement sourd', icon: '⛈️', sound: 'grondement' },
			],
			space: 'grotte',
			listen: { label: '👂 Écouter l’écho de la grotte', sequence: ['goutte', 'grondement', 'sifflement', 'clochette'] },
			ring: '🔊 Rejouer vos sons',
			slots: [
				{ id: 'e1', label: '1er écho' },
				{ id: 'e2', label: '2e écho' },
				{ id: 'e3', label: '3e écho' },
				{ id: 'e4', label: '4e écho' },
			],
			solution: { e1: 'goutte', e2: 'gronde', e3: 'siffle', e4: 'tinte' },
			hints: ['Le tout premier son, c’était tout petit : « plic ».', 'Le dernier son tinte, comme les cloches du temple de Gué-Blanc.'],
			success: {
				to: 'grotte-fond',
				text: 'Plic… GRRRRR… fiiiiiiou… ding ! La porte de glace se fend en deux, toute seule, avec un bruit de verre qui chante.',
				effects: [{ xp: 2 }],
			},
			giveUp: {
				label: 'Renoncer et ressortir par le pont de glace',
				outcome: { to: 'pont-glace', text: 'La porte reste fermée. Tant pis : vous ressortez de la grotte et marchez vers le pont de glace.' },
			},
		},
	},
	{
		id: 'grotte-fond',
		place: 'grotte-fond',
		title: 'Le rire de la Reine',
		chapter: 2,
		zone: 'col',
		media: { image: 'img-grotte-fond', music: 'mus-reine', ambience: 'amb-grotte-echos' },
		lines: [
			{ who: 'narrateur', text: 'Derrière la porte, une petite salle de glace bleue. Et dans la salle… un rire. Un rire de femme, clair et joyeux, qui rebondit sur les murs, encore et encore. Un écho qui ne s’est jamais éteint.' },
			{ who: 'sven', text: 'Elle… Elle est passée ici, il y a si longtemps. Avec le Roi. Ils revenaient de la fête du solstice. Elle a ri, ici, pour l’écho. Et la grotte a gardé son rire.' },
			{ who: 'narrateur', text: 'Sven ne dit plus rien. Des larmes coulent sur ses joues, et gèlent en petites perles. Vous le laissez écouter.' },
			{ who: 'narrateur', text: 'Dans un coin, des sacs oubliés par des voyageurs d’autrefois : deux pots de braises encore chaudes et une fiole de sorbier.' },
		],
		onEnter: [{ setFlag: 'echo-reine' }, { addItem: 'braise', qty: 2 }, { addItem: 'potion' }],
		choices: [
			{ label: 'Prendre la sortie de l’autre côté de la grotte', to: 'col-milieu', text: 'Un tunnel remonte vers la lumière. Vous ressortez sur l’autre versant du gouffre, le rire de la Reine dans les oreilles.' },
			{ label: 'Rire à votre tour, pour l’écho', to: 'col-milieu', text: 'Vous riez tous ensemble, fort. Votre rire rejoint celui de la Reine et rebondit avec lui. Sven rit aussi, à travers ses larmes. Puis vous sortez par le tunnel, le cœur plus léger.', effects: [{ heal: 'full' }, { xp: 1 }] },
		],
	},
	{
		id: 'sentier-chiens',
		place: 'sentier-chiens',
		title: 'Le sentier des chiens',
		chapter: 2,
		zone: 'col',
		media: { image: 'img-sentier-chiens', music: 'mus-col', ambience: 'amb-vent-neige' },
		lines: [
			{ who: 'narrateur', text: 'Brindille file entre les rochers, la truffe au ras de la neige. Le sentier est à l’abri du vent : ici, on s’entend parler. Les chiens des caravanes l’utilisaient autrefois, quand le col était trop dur.' },
			{ who: 'narrateur', text: 'Le sentier vous mène tout en haut, au-dessus de la crête… et vous découvrez, juste en dessous de vous, une montagne de neige qui respire. Ce n’est pas une montagne : c’est un géant, assis, qui regarde le chemin.' },
			{ who: 'sven', text: 'Bourru. Le gardien du col. Il ne nous a pas vus. On peut le surprendre… ou descendre le saluer gentiment.' },
		],
		onEnter: [{ setFlag: 'bourru-surpris' }],
		choices: [
			{ label: 'Descendre doucement vers le géant', to: 'bourru' },
			{ label: 'Lui lancer une boule de neige pour attirer son attention', to: 'bourru', text: 'PAF ! La boule de neige s’écrase sur l’épaule du géant. Il se retourne lentement, et… il éclate d’un rire énorme, qui fait trembler la montagne : « Une boule de neige ! Personne ne m’a jamais lancé de boule de neige ! »', effects: [{ setFlag: 'bourru-rire' }] },
		],
	},
	{
		id: 'col-milieu',
		place: 'col-haut',
		title: 'Plus haut dans le col',
		chapter: 2,
		zone: 'col',
		media: { image: 'img-col-haut', music: 'mus-col', ambience: 'amb-hurlevent' },
		lines: [
			{ who: 'narrateur', text: 'Le chemin monte, monte, entre des murs de glace. Le vent vous vole chaque mot. Vous parlez avec les mains, les yeux, les grimaces. Pff fait des signes si comiques que tout le monde rit en silence.', if: [{ flag: 'avec-pff' }] },
			{ who: 'narrateur', text: 'Le chemin monte, monte, entre des murs de glace. Le vent vous vole chaque mot. Vous parlez avec les mains, les yeux, les grimaces.', if: [{ notFlag: 'avec-pff' }] },
			{ who: 'narrateur', text: 'Et puis le sol tremble. BOUM. BOUM. Devant vous, une montagne de neige se lève, se lève… et vous regarde, avec deux yeux comme des pierres bleues.' },
		],
		choices: [
			{ label: 'Faire face au géant', to: 'bourru' },
			{ label: 'Lui faire un grand signe de paix avec les bras', to: 'bourru', text: 'Vous agitez les bras, doucement, paumes ouvertes. Le géant penche la tête, comme un chien qui ne comprend pas, puis il s’accroupit pour mieux vous voir.', effects: [{ setFlag: 'bourru-signe' }] },
		],
	},
	{
		id: 'bourru',
		place: 'crete',
		title: 'Bourru le géant',
		chapter: 2,
		zone: 'col',
		media: { image: 'img-bourru', music: 'mus-bourru', ambience: 'amb-hurlevent' },
		lines: [
			{ who: 'narrateur', text: 'Le géant est fait de neige tassée, avec un gros nez, une écharpe immense autour du cou et des mains grandes comme des traîneaux. Il souffle, et le vent se calme autour de lui : ici, on peut parler.' },
			{ who: 'bourru', text: 'Non. Pas passer. Le col est trop froid. Trop haut. Les petits se perdent, là-haut. Bourru garde. Bourru ne veut plus que personne se perde.' },
			{ who: 'bourru', text: 'Vous… Bourru vous a vus, dans la nuit blanche. Les petits qui marchaient vers le nord.', if: [{ flag: 'geant-vu' }] },
			{ who: 'bourru', text: 'Hi hi… une boule de neige. Bourru aime bien les boules de neige. Mais pas passer quand même.', if: [{ flag: 'bourru-rire' }] },
			{ who: 'bourru', text: 'Vous êtes arrivés par le sentier des chiens. Personne ne passe plus par là. Malins, les petits.', if: [{ flag: 'bourru-surpris' }, { notFlag: 'bourru-rire' }] },
			{ who: 'bourru', text: 'Vous avez fait signe avec les bras. Gentil. Mais pas passer quand même.', if: [{ flag: 'bourru-signe' }] },
			{ who: 'narrateur', text: 'Il est triste, ce géant. Pas méchant : triste. Et il bloque tout le chemin.' },
		],
		choices: [
			...CALMER_BOURRU,
			{
				label: 'Lui expliquer pourquoi vous devez passer',
				check: {
					stat: 'charme',
					difficulty: 'difficile',
					success: { to: 'bourru-ami', text: 'Vous lui parlez de Valombre, de la flamme volée, du Cœur qui bat dans votre sac. Le géant écoute, très sérieux. Puis il hoche sa grosse tête : « Pour rallumer la lumière. Bon. Alors, Bourru aide. »', effects: [{ setFlag: 'bourru-calme' }] },
					failure: { to: 'bourru-colere', text: 'Le géant secoue la tête, de plus en plus fort : « Non ! Non ! Tout le monde dit ça ! Et après, on se perd ! » Il frappe le sol, et la neige vole partout.' },
				},
			},
			{ label: 'Le pousser hors du chemin, par la force', to: 'bourru-colere' },
		],
	},
	{
		id: 'bourru-colere',
		place: 'crete',
		title: 'La colère du géant',
		chapter: 2,
		zone: 'col',
		media: { image: 'img-bourru', music: 'mus-combat-nord', ambience: 'amb-hurlevent' },
		lines: [{ who: 'bourru', text: 'Bourru a dit NON ! Pas passer ! Rentrez chez vous, petits !' }],
		combat: {
			enemy: {
				name: 'Bourru le géant',
				hearts: 16,
				difficulty: 'moyen',
				damage: 5,
				move: 2,
				cleave: true,
				stun: 0.2,
				image: 'img-bourru',
				attack: 'Bourru balaie la neige de ses mains énormes : une vague blanche vous roule dessus !',
				afflict: { name: 'le froid', damage: 1, turns: 2, chance: 0.4 },
				spell: { id: 'avalanche', name: 'Avalanche', icon: '🏔️', kind: 'blast', damage: 4, range: 3, every: 3, afflict: { name: 'le froid', damage: 1, turns: 2 }, prepare: 'lève les bras vers la montagne… la neige commence à glisser là-haut. Écartez-vous de la zone rouge !' },
			},
			victory: { to: 'bourru-ami', text: 'Bourru s’assoit dans la neige, essoufflé. Il ne veut plus se battre. Il vous regarde, tout triste : « Vous êtes forts. Plus forts que le petit d’autrefois. Peut-être que vous ne vous perdrez pas. »', effects: [{ setFlag: 'bourru-calme' }, { xp: 3 }] },
			defeat: { to: 'refuge-secours', text: 'Tout devient blanc. Puis vous sentez qu’on vous soulève, très doucement, dans deux mains énormes et chaudes…' },
			talk: {
				label: 'Arrêter de se battre et lui chanter la chanson du givre',
				stat: 'charme',
				difficulty: 'moyen',
				outcome: { to: 'bourru-ami', text: 'Vous baissez les armes et chantez : « Marche, marche, petit pied… » Le géant s’immobilise. Il reconnaît la chanson. Il s’assoit, et chante avec vous, d’une voix énorme et douce.', effects: [{ setFlag: 'bourru-calme' }, { xp: 3 }] },
			},
			flee: {
				label: 'Redescendre en courant à l’entrée du col',
				stat: 'agilite',
				difficulty: 'moyen',
				outcome: { to: 'col-entree', text: 'Vous dévalez la pente en glissant sur les fesses ! Bourru ne vous suit pas : il garde son col. En bas, vous reprenez votre souffle. Il faudra trouver une autre façon de passer.' },
			},
		},
	},
	{
		id: 'bourru-ami',
		place: 'crete',
		title: 'Le gardien du col',
		chapter: 2,
		zone: 'col',
		media: { image: 'img-bourru-ami', music: 'mus-bourru', ambience: 'amb-vent-neige' },
		lines: [
			{ who: 'bourru', text: 'Il y a longtemps, très longtemps, un petit garçon est passé ici, tout seul. Il descendait du nord en pleurant. Il ne voyait déjà presque plus rien, à force de pleurer dans le froid. Bourru l’a porté jusqu’en bas.' },
			{ who: 'bourru', text: 'Depuis, Bourru garde le col. Pour que plus jamais un petit ne se perde.' },
			{ who: 'narrateur', text: 'Le géant se penche vers Sven. Il le renifle. Ses yeux de pierre bleue s’agrandissent.' },
			{ who: 'bourru', text: '… Petit Sven ? C’est toi ? Tu es revenu ! Tu es devenu tout vieux !' },
			{ who: 'sven', text: 'Bonjour, Bourru. Oui. C’est moi. Je reviens. Il était temps, je crois.' },
			{ who: 'narrateur', text: 'Le petit garçon qui descendait du nord en pleurant… c’était Sven. Vous vous regardez. Le vieux guide a encore bien des secrets.' },
			{ who: 'bourru', text: 'Tenez. Pour passer. Avec mon écharpe, le vent vous laissera tranquilles. Et ça, c’est un cadeau. Bourru l’a trouvé dans la neige, il y a longtemps. C’est joli. Comme un soleil couché.' },
		],
		onEnter: [{ addItem: 'plume-bourru' }, { addItem: 'cristal-rose' }, { setFlag: 'sven-bourru' }],
		choices: [
			{ label: 'Remercier Bourru et monter vers le sommet', to: 'col-sommet' },
			{ label: 'Faire un câlin au géant (enfin, à sa jambe)', to: 'col-sommet', text: 'Vous serrez la jambe du géant dans vos bras : c’est tout ce que vous arrivez à attraper. Bourru rougit, ce qui est très étonnant pour un bonhomme de neige. « Revenez me voir. Avec des boules de neige. »', effects: [{ xp: 1 }] },
		],
	},
	{
		id: 'col-sommet',
		place: 'sommet',
		title: 'Le sommet du col',
		chapter: 2,
		zone: 'col',
		media: { image: 'img-col-sommet', music: 'mus-col', ambience: 'amb-vent-neige' },
		lines: [
			{ who: 'narrateur', text: 'Avec l’écharpe de Bourru autour des épaules, le vent passe à côté de vous sans vous toucher. Vous arrivez au sommet. De l’autre côté, une vallée blanche immense s’étend jusqu’à l’horizon.' },
			{ who: 'narrateur', text: 'Les pas gelés du Roi s’arrêtent ici. Il y en a beaucoup, serrés, tournés vers le sud. Comme s’il était resté là très longtemps, à regarder derrière lui. Puis ils repartent vers le nord.' },
			{ who: 'sven', text: 'Il s’est arrêté ici. Il hésitait. Rendre la flamme… ou la garder. Il a choisi de la garder. Et c’est là que le froid a commencé à le prendre.' },
			{ who: 'narrateur', text: 'Au loin, tout au bout de la vallée, une tour trapue fume dans la neige : le refuge des Sonneurs de cor.' },
		],
		onEnter: [{ setFlag: 'traces-sommet' }],
		choices: [
			{ label: 'Descendre vers le refuge', to: 'refuge-arrivee' },
			{ label: 'Sonner un grand coup de cor… avec les mains (personne n’a de cor)', to: 'refuge-arrivee', text: 'Vous mettez les mains en porte-voix et criez « OHÉÉÉ ! » vers la vallée. Le vent, pour une fois, porte votre voix. Au loin, un vrai cor vous répond : HOUM HOUM ! On vous a entendus.', effects: [{ xp: 1 }] },
		],
	},
	{
		id: 'refuge-secours',
		place: 'refuge-salle',
		title: 'Le réveil au refuge',
		chapter: 2,
		zone: 'refuge',
		transition: false,
		media: { image: 'img-refuge-salle', music: 'mus-refuge', ambience: 'amb-refuge' },
		lines: [
			{ who: 'narrateur', text: 'Vous vous réveillez au chaud, sous des couvertures, devant un grand feu. Une grosse voix rit à côté de vous.' },
			{ who: 'cornebrume', text: 'Ha ha ! Les voilà réveillés ! C’est Bourru qui vous a déposés devant notre porte, tout délicatement, comme des œufs. Il avait l’air bien désolé, le pauvre.' },
			{ who: 'cornebrume', text: 'Il nous a laissé ça pour vous : une écharpe immense et une jolie pierre rose. Il a dit : « Pour qu’ils ne se perdent pas. »' },
		],
		onEnter: [{ addItem: 'plume-bourru' }, { addItem: 'cristal-rose' }, { heal: 'full' }, { setFlag: 'bourru-calme' }],
		choices: [
			{ label: 'Remercier Frère Cornebrume', to: 'refuge' },
			{ label: 'Demander où est Sven', to: 'refuge', text: 'Frère Cornebrume montre le coin du feu : Sven est là, une tasse fumante dans les mains. « Bourru l’a reconnu, vous savez. Il l’appelait “petit Sven”. Drôle d’histoire. »', effects: [{ setFlag: 'sven-bourru' }] },
		],
	},

	/* ================================================================ */
	/* Le refuge des Sonneurs de cor (pivot)                             */
	/* ================================================================ */
	{
		id: 'refuge-arrivee',
		place: 'refuge-salle',
		title: 'Le refuge des Sonneurs',
		chapter: 2,
		zone: 'refuge',
		media: { image: 'img-refuge', music: 'mus-refuge', ambience: 'amb-refuge' },
		lines: [
			{ who: 'narrateur', text: 'La porte du refuge s’ouvre avant même que vous frappiez. Un moine énorme, la barbe rousse et les joues comme des pommes, vous serre dans ses bras tous en même temps.' },
			{ who: 'cornebrume', text: 'Des visiteurs ! Par le col ! Vivants ! Frères, sortez les marmites, sortez le miel, sortez tout ! Je suis Frère Cornebrume, et ici, personne ne repart le ventre vide !' },
			{ who: 'cornebrume', text: 'Sven ? Sven Nuit-Blanche ? Le vieux Sven ! Ça fait cinquante ans que je te dis de revenir !' },
		],
		choices: [
			{ label: 'Entrer se réchauffer', to: 'refuge' },
			{ label: 'Demander pourquoi on les appelle les Sonneurs de cor', to: 'refuge', text: 'Frère Cornebrume tapote le grand cor de cuivre à son épaule : « Quand le blizzard se lève, on sonne toute la nuit, pour que les voyageurs perdus suivent le son jusqu’ici. On a sauvé bien du monde, comme ça ! »' },
		],
	},
	{
		id: 'refuge',
		place: 'refuge-salle',
		title: 'La grande salle du refuge',
		chapter: 2,
		zone: 'refuge',
		hub: true,
		media: { image: 'img-refuge-salle', music: 'mus-refuge', ambience: 'amb-refuge' },
		lines: [
			{ who: 'narrateur', text: 'La grande salle du refuge est ronde, avec une cheminée au milieu où rôtissent des pommes de terre. Des cors de toutes tailles pendent aux murs. Des moines rient, mangent, jouent aux dés.', if: [{ firstVisit: true }] },
			{ who: 'narrateur', text: 'Sven est assis tout près du feu, seul. Il a l’air de vouloir vous dire quelque chose.', if: [{ notFlag: 'couplet-2' }] },
		],
		choices: [
			{ label: 'S’asseoir près de Sven, au coin du feu', to: 'sven-recit', if: [{ notFlag: 'couplet-2' }] },
			{ label: 'Demander à Frère Cornebrume le chemin du plateau', to: 'cornebrume' },
			{ label: 'Monter en haut de la tour des cors', to: 'refuge-tour' },
			{ label: 'Écouter les moines bavarder autour des dés', to: 'refuge-des', once: true },
			{ label: '⭐ Partir vers le plateau des Aurores', to: 'refuge-depart', if: [{ flag: 'chemin-plateau' }] },
		],
	},
	{
		id: 'sven-recit',
		place: 'refuge-salle',
		title: 'Le récit de Sven',
		chapter: 2,
		zone: 'refuge',
		next: 'refuge',
		media: { image: 'img-sven-feu', music: 'mus-sven', ambience: 'amb-refuge' },
		lines: [
			{ who: 'sven', text: 'Je vous dois la vérité. Vous l’avez à moitié devinée, de toute façon.' },
			{ who: 'sven', text: 'Quand j’étais petit, j’étais le page de la Reine Aube. Elle m’avait recueilli, tout petit, perdu dans la neige. Elle riait tout le temps. Elle me portait sur ses épaules, et elle chantait la chanson du givre. Les trois couplets.' },
			{ who: 'sven', text: 'Un hiver, elle est tombée malade. Un froid que rien ne guérissait. Le Roi est devenu fou de chagrin. Il est parti vers le sud, et il est revenu avec une flamme volée : la flamme de votre Lanterne d’Aube.' },
			{ who: 'sven', text: 'Mais la flamme n’a pas suffi. La Reine s’est endormie quand même, pour toujours. Et le Roi n’a plus jamais voulu lâcher la flamme. Il s’est assis devant, et il a arrêté de vivre. Il a même arrêté de me voir.' },
			{ who: 'sven', text: 'Alors je suis parti. Je suis descendu par le col, tout seul, en pleurant. C’est Bourru qui m’a porté. Et je ne suis jamais revenu.', if: [{ flag: 'sven-bourru' }] },
			{ who: 'sven', text: 'Le deuxième couplet, c’est elle qui me l’a appris. Écoutez :' },
			{ who: 'sven', text: '« Chante, chante, petit cœur, la nuit finit toujours par l’heure. Qui s’arrête pour pleurer, la Reine viendra le relever. »' },
			{ who: 'narrateur', text: 'Vous connaissez maintenant deux couplets sur trois. Le troisième, Sven ne l’a jamais su : la Reine le chantait au Roi, rien qu’au Roi.' },
			{ who: 'narrateur', text: 'Vous repensez à la médaille, à la gravure de la mine, au rire dans la grotte. Tout se tient.', if: [{ min: 2, of: ['reine-connue', 'gravure-mine', 'echo-reine', 'sven-secret-4'] }] },
			{ who: 'narrateur', text: 'Tout ce que Sven ne disait pas, depuis Gué-Blanc : quelqu’un qu’il avait laissé là-haut, les couplets qu’il ne chantait plus, ce guide venu du nord qui ne vieillissait pas. C’était donc ça.', if: [{ min: 2, of: ['sven-secret-1', 'sven-secret-2', 'sven-secret-3'] }] },
		],
		onEnter: [{ setFlag: 'couplet-2' }, { setFlag: 'sven-avoue' }],
		choices: [
			{ label: 'Prendre la main du vieux Sven', to: 'refuge', text: 'Vous prenez la main de Sven. Elle est glacée, puis elle se réchauffe un peu dans la vôtre. « Merci. Ça fait du bien de ne plus porter ça tout seul. »', effects: [{ xp: 2 }] },
			{ label: 'Lui promettre de l’emmener jusqu’au Roi', to: 'refuge', text: 'Sven hoche la tête, très lentement : « Oui. Il faut que je lui parle. Il faut que je lui dise qu’elle ne voulait pas qu’il s’arrête. Elle ne voulait jamais que personne s’arrête. »', effects: [{ setFlag: 'sven-promis' }, { xp: 2 }] },
		],
	},
	{
		id: 'cornebrume',
		place: 'refuge-salle',
		title: 'Frère Cornebrume',
		chapter: 2,
		zone: 'refuge',
		next: 'refuge',
		media: { image: 'img-cornebrume', music: 'mus-refuge', ambience: 'amb-refuge' },
		lines: [
			{ who: 'cornebrume', text: 'Le plateau des Aurores ? Ha ! On n’y va pas en suivant un chemin, on y va en suivant les étoiles. Le chemin, le vent l’efface chaque nuit.' },
			{ who: 'cornebrume', text: 'J’ai une vieille carte du ciel, là-haut, dans la tour. Les trois étoiles qui mènent au plateau sont effacées. Si vous savez les remettre à leur place, je vous la donne.', if: [{ notItem: 'carte-etoiles' }] },
			{ who: 'cornebrume', text: 'Vous avez la carte des étoiles. Il n’y a plus qu’à attendre la nuit… ou à partir tout de suite, si vous êtes pressés !', if: [{ item: 'carte-etoiles' }] },
			{ who: 'cornebrume', text: 'Ah, et méfiez-vous de Salinbourg, en bas. L’intendant Grisemine vend les braises dix fois leur prix. Dix fois ! Mes frères n’ont plus les moyens d’en acheter. Ça sent la magouille, tout ça.' },
		],
		onEnter: [{ setFlag: 'rumeur-grisemine' }],
		choices: [
			{ label: 'Monter dans la tour remettre les étoiles à leur place', to: 'carte-etoiles', if: [{ notItem: 'carte-etoiles' }] },
			{ label: 'Lui demander des braises pour la route', to: 'refuge', once: true, text: 'Frère Cornebrume vous donne deux braises, en soupirant : « Les dernières de la semaine. Mais vous en avez plus besoin que nous. » Puis il éclate de rire : « On a des pommes de terre, nous ! »', effects: [{ addItem: 'braise', qty: 2 }] },
		],
	},
	{
		id: 'carte-etoiles',
		place: 'refuge-tour',
		title: 'La carte des étoiles',
		chapter: 2,
		zone: 'refuge',
		media: { image: 'img-carte-etoiles', music: 'mus-etoiles', ambience: 'amb-tour-vent' },
		lines: [
			{ who: 'narrateur', text: 'En haut de la tour, sur une table, une grande carte du ciel peinte sur une peau tannée. Trois étoiles ont été effacées par le temps. Trois petits jetons de cuivre attendent à côté, gravés chacun d’une constellation.' },
			{ who: 'cornebrume', text: 'La comptine des sonneurs, pour s’en souvenir : « Le Grand Chien garde la porte du nord. La Lanterne éclaire la crête de l’est. Et la Reine danse, tout là-haut, au-dessus du plateau. »' },
			{ who: 'narrateur', text: 'Nilla vous avait montré ces étoiles-là, le soir de la fête !', if: [{ visited: 'fete-fin' }] },
		],
		puzzle: {
			title: 'Les étoiles du chemin',
			prompt: 'Posez chaque constellation à sa place sur la carte du ciel, comme dans la comptine des sonneurs.',
			pieces: [
				{ id: 'lanterne', label: 'La Lanterne', icon: '🏮' },
				{ id: 'reine', label: 'La Reine qui danse', icon: '💃' },
				{ id: 'chien', label: 'Le Grand Chien', icon: '🐕' },
			],
			slots: [
				{ id: 'nord', label: 'La porte du nord', icon: '🚪' },
				{ id: 'est', label: 'La crête de l’est', icon: '⛰️' },
				{ id: 'plateau', label: 'Au-dessus du plateau', icon: '🌌' },
			],
			solution: { nord: 'chien', est: 'lanterne', plateau: 'reine' },
			hints: ['Qui garde une porte ? Un chien, bien sûr.', 'La Reine danse tout là-haut : au-dessus du plateau.'],
			success: {
				to: 'refuge',
				text: 'Les trois jetons de cuivre se mettent à briller sur la carte, et les étoiles dessinent un chemin lumineux jusqu’au plateau des Aurores ! Frère Cornebrume vous donne la carte en vous tapant dans le dos à vous décrocher les épaules.',
				effects: [{ addItem: 'carte-etoiles' }, { setFlag: 'chemin-plateau' }, { xp: 2 }],
			},
			giveUp: {
				label: 'Demander à Frère Cornebrume de vous accompagner jusqu’au plateau',
				outcome: {
					to: 'refuge',
					text: 'Frère Cornebrume rit : « Les étoiles, ce n’est pas pour tout le monde ! Bon, je vous montrerai le chemin moi-même, demain matin. Mais il faudra marcher vite : je suis gourmand, et je veux être rentré pour le déjeuner. »',
					effects: [{ setFlag: 'chemin-plateau' }],
				},
			},
		},
	},
	{
		id: 'refuge-tour',
		place: 'refuge-tour',
		title: 'La tour des cors',
		chapter: 2,
		zone: 'refuge',
		next: 'refuge',
		media: { image: 'img-refuge-tour', music: 'mus-etoiles', ambience: 'amb-tour-vent' },
		lines: [
			{ who: 'narrateur', text: 'Du haut de la tour, on voit tout : le col derrière vous, la vallée blanche devant. Et très loin au nord, dans la nuit qui tombe, des voiles de lumière verte et rose qui ondulent dans le ciel : les aurores.' },
			{ who: 'narrateur', text: 'Et sous les aurores, encore plus loin, un point blanc qui brille comme une étoile tombée sur la terre : la Citadelle de Sel. Au fond du sac, le Cœur de l’Aube devient presque chaud.' },
		],
		onEnter: [{ setFlag: 'citadelle-vue' }],
		choices: [
			{ label: 'Sonner le grand cor de la tour', to: 'refuge', text: 'Vous soufflez de toutes vos forces dans le grand cor : HOUUUUUM ! Le son roule jusqu’au col… et très loin, une voix énorme répond : « HOUUUM ! » C’est Bourru, qui vous dit bonsoir.', effects: [{ xp: 1 }] },
			{ label: 'Regarder les aurores en silence', to: 'refuge', text: 'Vous restez longtemps à regarder les lumières danser. Elles ressemblent à une femme qui danse, avec une robe verte et rose. Puis le froid vous pique le nez, et vous redescendez.', effects: [{ heal: 2 }] },
		],
	},
	{
		id: 'refuge-des',
		place: 'refuge-salle',
		title: 'Les moines aux dés',
		chapter: 2,
		zone: 'refuge',
		next: 'refuge',
		media: { image: 'img-refuge-salle', music: 'mus-refuge', ambience: 'amb-refuge' },
		lines: [
			{ who: 'narrateur', text: 'Trois moines jouent aux dés en se plaignant. « Six pièces la braise, à Salinbourg ! Six ! L’année dernière, c’était une ! » « Et Grisemine qui dit que c’est la faute du Roi… » « Le Roi ? Personne ne l’a vu depuis cent ans, le Roi ! »' },
			{ who: 'narrateur', text: 'L’un d’eux baisse la voix : « Mon cousin travaille au palais. Il dit que l’intendant garde un livre de comptes rouge, dans son bureau. Et qu’il le cache dès que quelqu’un entre. »' },
		],
		onEnter: [{ setFlag: 'rumeur-registre' }],
		choices: [
			{
				label: 'Jouer une partie de dés avec les moines',
				check: {
					stat: 'charme',
					difficulty: 'facile',
					success: { to: 'refuge', text: 'Vous gagnez ! Les moines rient de bon cœur et vous paient en pommes de terre chaudes… et en deux pièces, que vous rangez dans la bourse commune.', effects: [{ gold: 2 }, { heal: 2 }] },
					failure: { to: 'refuge', text: 'Vous perdez, mais les moines ne prennent pas votre argent : « Ici, on joue pour rire ! » Ils vous donnent quand même une pomme de terre.', effects: [{ heal: 1 }] },
				},
			},
			{ label: 'Les laisser jouer', to: 'refuge' },
		],
	},
	{
		id: 'refuge-depart',
		place: 'refuge-salle',
		title: 'La nuit au refuge',
		chapter: 2,
		zone: 'refuge',
		media: { image: 'img-refuge-nuit', music: 'mus-refuge', ambience: 'amb-refuge' },
		note: 'Fin de la première séance : un bon endroit pour s’arrêter et sauvegarder.',
		lines: [
			{ who: 'narrateur', text: 'Ce soir, vous dormez au refuge, au chaud, sans avoir besoin de braise : les moines entretiennent le feu toute la nuit. Dehors, le vent chante dans les cors.' },
			{ who: 'narrateur', text: 'C’est un bon endroit pour faire une pause, si vous voulez reprendre l’aventure un autre soir. Le Conteur gardera votre place au coin du feu.' },
		],
		onEnter: [{ rest: true }],
		choices: [
			{ label: '⭐ Partir à l’aube vers le plateau des Aurores', to: 'aurores-arrivee' },
			{ label: 'Dire au revoir aux moines avant de partir', to: 'aurores-arrivee', text: 'Frère Cornebrume vous serre une dernière fois dans ses bras : « Revenez quand vous voulez ! Et rapportez-moi des braises pas chères ! » Les moines sonnent les cors pour votre départ.', effects: [{ xp: 1 }] },
		],
	},

];
