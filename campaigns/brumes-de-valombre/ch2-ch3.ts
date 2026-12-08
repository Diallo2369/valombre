import type { Scene } from '@/engine/types';

/**
 * CHAPITRE 2 — Le Bois-Noir   /   CHAPITRE 3 — Le Sanctuaire de l'Aube
 *
 * Quatre chemins mènent au gué ou à la clairière (pierres levées, ravin, terriers de Pff,
 * sentier caché d'Ossian). Tout converge vers la clairière : si Gaspard s'est enfui avec
 * le Cœur, il y est prisonnier — c'est le filet de sécurité qui garantit qu'on arrive
 * au sanctuaire avec le Cœur.
 * Le Loup de Cendre se résout de 4 façons : saucisse, Cœur + secret des pierres, parole, combat.
 */

export const CH2_CH3: Scene[] = [
	/* ======================== DÉPART ======================== */
	{
		id: 'depart',
		place: 'cour',
		title: 'Le départ à l’aube',
		transition: false,
		chapter: 2,
		zone: 'foret',
		media: { image: 'img-depart', music: 'mus-aube', ambience: 'amb-foret-matin' },
		onEnter: [
			{ setFlag: 'ch2' },
			{ setFlag: 'gaspard-fui', if: [{ notItem: 'coeur-aube' }] },
			{ setFlag: 'gaspard-parti', if: [{ notItem: 'coeur-aube' }] },
			{ addItem: 'potion' },
		],
		lines: [
			{ who: 'narrateur', text: 'Le ciel pâlit enfin. La brume est toujours là, mais on y voit à vingt pas. Toute l’auberge est sortie dans la cour pour vous dire au revoir.' },
			{ who: 'berthe', text: 'Une potion de ma grand-mère, et du pain pour trois jours. Revenez entiers, tous. C’est un ordre.' },
			{ who: 'tilo', text: 'Ramenez-la. S’il vous plaît.' },
			{ who: 'ossian', text: 'Que la lumière de l’Aube marche devant vous.' },
			{
				who: 'brac',
				text: 'Mauvaise nouvelle : la roulotte de Gaspard est vide. Il a filé dans la nuit, vers la forêt, avec un petit coffret sous le bras. Si vous le croisez… ramenez-le aussi.',
				if: [{ flag: 'gaspard-fui' }],
			},
			{ who: 'brac', text: 'Je reste garder le village. Bonne chance, aventuriers. Vous en avez plus dans le ventre que bien des soldats.', if: [{ notFlag: 'gaspard-fui' }] },
		],
		choices: [
			{ label: 'Marcher vers le Bois-Noir', to: 'oree' },
			{ label: 'Partir en chantant, pour se donner du courage', to: 'oree', text: 'Même Berthe reprend le refrain depuis la porte. Ça réchauffe le cœur !', effects: [{ heal: 1 }] },
		],
	},
	{
		id: 'oree',
		place: 'oree',
		title: 'L’orée du Bois-Noir',
		chapter: 2,
		zone: 'foret',
		media: { image: 'img-oree', music: 'mus-foret', ambience: 'amb-foret-matin' },
		lines: [
			{ who: 'narrateur', text: 'De jour, le Bois-Noir est encore plus impressionnant. Les troncs sont noirs et lisses comme du charbon. Trois chemins s’enfoncent dans la forêt.' },
			{ who: 'narrateur', text: 'À gauche, une allée de grandes pierres dressées. Au centre, un ravin qui plonge, raide mais direct. À droite, un trou sombre entre deux énormes racines.' },
			{ who: 'pff', text: 'Le trou ! Le trou ! Pff connaît le trou ! C’est chez les cousins de Pff !', if: [{ flag: 'pff-ami' }] },
			{ who: 'narrateur', text: 'Sur la carte d’Ossian, un quatrième chemin, presque invisible, part entre deux bouleaux.', if: [{ item: 'carte-ossian' }] },
		],
		choices: [
			{ label: 'Prendre l’allée des pierres dressées', to: 'pierres' },
			{ label: 'Descendre dans le ravin', to: 'ravin' },
			{ label: 'Suivre Pff dans le trou entre les racines', to: 'terriers', if: [{ flag: 'pff-ami' }] },
			{ label: 'Suivre le sentier caché de la carte d’Ossian', to: 'sentier-cache', if: [{ item: 'carte-ossian' }] },
		],
	},
	{
		id: 'pierres',
		place: 'pierres',
		title: 'Les pierres dressées',
		chapter: 2,
		zone: 'foret',
		media: { image: 'img-pierres-levees', music: 'mus-mystere', ambience: 'amb-foret-matin' },
		lines: [
			{ who: 'narrateur', text: 'Les grandes pierres sont couvertes de lichen. Sur chacune, quelqu’un a gravé une lanterne entourée de rayons. La brume tourne autour, sans jamais oser les toucher.' },
			{ who: 'narrateur', text: 'Sous les dessins, il y a des signes anciens. Peut-être une histoire…' },
			{ who: 'narrateur', text: 'Cette lanterne… c’est la même que sur la pierre qui chantait, au fond du puits de Combeloup !', if: [{ flag: 'puits-fini' }] },
		],
		choices: [
			{
				label: 'Essayer de déchiffrer les gravures',
				if: [{ notFlag: 'secret-loup' }],
				once: true,
				check: {
					stat: 'esprit',
					difficulty: 'facile',
					success: {
						to: 'pierres-secret',
					},
					failure: { to: 'pierres', text: 'Les signes s’emmêlent devant vos yeux. Impossible d’y voir clair… pour l’instant.' },
				},
			},
			{ label: 'Continuer le chemin', to: 'gue' },
		],
		talents: {
			rodeur: { if: [{ notFlag: 'secret-loup' }], to: 'pierres-secret', text: 'Grâce à votre œil de lynx, sous le lichen, vous repérez les traits les plus fins. Les signes s’assemblent, pierre après pierre…' },
			mage: { if: [{ notFlag: 'secret-loup' }], to: 'pierres-secret', text: 'Grâce à votre magie, vous posez la main sur la première pierre. Les gravures s’allument d’une lueur dorée, l’une après l’autre, et racontent leur histoire.' },
		},
	},
	{
		id: 'pierres-secret',
		place: 'pierres',
		title: 'L’histoire gravée',
		chapter: 2,
		zone: 'foret',
		media: { image: 'img-pierres-levees', music: 'mus-mystere', ambience: 'amb-foret-matin' },
		lines: [
			{ who: 'narrateur', text: 'Pierre après pierre, l’histoire apparaît : un grand loup de feu couché aux pieds d’une dame. La dame tient une lanterne. Le loup lève la tête vers la lumière et s’incline.' },
			{ who: 'narrateur', text: 'Le Loup de Cendre est le gardien de la lumière. Si on lui montre la lumière de l’Aube, il saura qu’on vient en amis.' },
		],
		onEnter: [{ setFlag: 'secret-loup' }, { xp: 1 }],
		choices: [
			{ label: 'Continuer le chemin', to: 'gue' },
			{ label: 'Poser la main sur la pierre gravée avant de repartir', to: 'gue', text: 'La pierre est tiède. Vous avez l’impression qu’on vous souhaite bonne chance.', effects: [{ xp: 1 }] },
		],
	},
	{
		id: 'ravin',
		place: 'ravin',
		title: 'Le ravin',
		chapter: 2,
		zone: 'foret',
		media: { image: 'img-ravin', music: 'mus-tension', ambience: 'amb-foret-matin' },
		lines: [{ who: 'narrateur', text: 'Le ravin est raide, plein de cailloux qui roulent et de racines qui pendent comme des cordes. En bas, un petit ruisseau. C’est le chemin le plus court… et le plus casse-cou.' }],
		choices: [
			{
				label: 'Descendre en sautant de rocher en rocher',
				check: {
					stat: 'agilite',
					difficulty: 'moyen',
					success: { to: 'gue', text: 'Hop, hop, hop ! Vous arrivez en bas en un temps record, fiers comme des chamois.' },
					failure: {
						to: 'gue',
						text: 'Un caillou roule sous un pied, et c’est la glissade sur les fesses jusqu’en bas ! Aïe.',
						effects: [{ damage: 2, target: 'random' }],
					},
				},
			},
			{ label: 'Remonter et prendre un autre chemin', to: 'oree' },
		],
		uses: { corde: { to: 'gue', travel: true, text: 'Vous attachez la corde à un tronc et descendez tranquillement, l’un après l’autre. Bien joué : avec une corde, le ravin est un jeu d’enfant.' } },
		talents: {
			danseur: { to: 'gue', travel: true, text: 'Grâce à votre instinct sauvage, vous repérez le chemin des chamois, de racine en racine, et montrez aux autres où poser les pieds. Personne ne glisse.' },
		},
	},
	{
		id: 'terriers',
		place: 'terriers',
		title: 'Les terriers des brumelins',
		chapter: 2,
		zone: 'foret',
		media: { image: 'img-terriers', music: 'mus-foret', ambience: 'amb-cave' },
		lines: [
			{ who: 'narrateur', text: 'Il faut se baisser beaucoup pour suivre Pff dans le tunnel. Les murs sont couverts d’une mousse qui brille en bleu. Dans des petites niches, il y a des trésors : des boutons, des cuillères, des rubans, une chaussette.' },
			{ who: 'pff', text: 'Trésors des cousins ! Pas toucher, sinon cousins fâchés. Sauf ça. Ça, Pff donne. Cadeau.' },
			{ who: 'narrateur', text: 'Pff vous tend une petite fiole poussiéreuse. Une potion de soin ! Sans doute « empruntée » à quelqu’un du village.' },
			{ who: 'pff', text: 'Tunnel va tout droit à la clairière des cousins. Cousins pas méchants. Juste… très farceurs. Pff va leur parler.' },
		],
		onEnter: [{ addItem: 'potion' }],
		choices: [
			{ label: 'Sortir du tunnel près de la clairière', to: 'clairiere' },
			{ label: 'Prendre un tunnel de côté qui mène à la rivière', to: 'gue' },
		],
	},
	{
		id: 'sentier-cache',
		place: 'sentier',
		title: 'Le sentier d’Ossian',
		chapter: 2,
		zone: 'foret',
		media: { image: 'img-pierres-levees', music: 'mus-foret', ambience: 'amb-foret-matin' },
		lines: [
			{ who: 'narrateur', text: 'Le sentier caché serpente entre les bouleaux. Ici, la brume est plus légère, et des oiseaux chantent timidement. Ossian avait raison : personne ne passe jamais par là.' },
			{ who: 'narrateur', text: 'Au bord du chemin, un buisson de mûres sauvages. Vous en mangez à pleines poignées. Elles redonnent des forces !' },
		],
		onEnter: [{ heal: 2 }, { setFlag: 'secret-loup', if: [{ flag: 'piece-reconnue' }] }],
		choices: [
			{ label: 'Continuer jusqu’à la rivière', to: 'gue' },
			{ label: 'Faire une pause au soleil, puis repartir vers le gué', to: 'gue', text: 'Quelques minutes au soleil : ça fait un bien fou.', effects: [{ heal: 2 }] },
		],
	},

	/* ======================== LE GUÉ DU HÉRON ======================== */
	{
		id: 'gue',
		place: 'gue',
		title: 'Le gué du Héron',
		chapter: 2,
		zone: 'foret',
		media: { image: 'img-gue', video: 'vid-heron', music: 'mus-mystere', ambience: 'amb-riviere', sfx: ['sfx-heron'] },
		redirects: [{ if: [{ quest: 'q-heron', status: 'done' }], to: 'clairiere' }],
		lines: [
			{ who: 'narrateur', text: 'Une large rivière coupe la forêt. Des pierres plates permettent de traverser. Mais au milieu, la brume se met à tourner… et forme un héron immense, lumineux, aussi grand qu’un arbre.' },
			{ who: 'heron', text: 'Petits voyageurs… Nul ne traverse mon gué sans répondre à mon énigme. Écoutez bien.' },
			{ who: 'heron', text: 'Je suis plus léger qu’une plume, mais même le plus fort des guerriers ne peut pas me retenir plus de quelques instants. Qui suis-je ?' },
		],
		onEnter: [{ quest: 'q-heron', status: 'active' }],
		choices: [
			{ label: '« Une plume ! »', to: 'gue-rate' },
			{ label: '« La brume ! »', to: 'gue-rate' },
			{ label: '« Le souffle ! »', to: 'gue-reussi' },
			{
				label: 'Traverser sans répondre, en nageant à côté du gué',
				check: {
					stat: 'force',
					difficulty: 'difficile',
					success: {
						to: 'clairiere',
						text: 'Le courant est fort, mais vous tenez bon. Le héron vous regarde passer en secouant la tête : « Têtus… »',
						effects: [{ quest: 'q-heron', status: 'failed' }],
					},
					failure: {
						to: 'gue',
						text: 'Le courant vous ramène sur la rive, trempés et frigorifiés. Le héron attend toujours sa réponse.',
						effects: [{ damage: 1 }],
					},
				},
			},
		],
	},
	{
		id: 'gue-rate',
		place: 'gue',
		title: 'Pas tout à fait…',
		chapter: 2,
		zone: 'foret',
		media: { image: 'img-gue', music: 'mus-mystere', ambience: 'amb-riviere' },
		lines: [
			{ who: 'heron', text: 'Non… Mais vous avez essayé, et c’est déjà du courage. Je vous en donne une autre. Écoutez.' },
			{ who: 'heron', text: 'J’ai des dents, beaucoup de dents… mais je ne mords jamais personne. Qui suis-je ?' },
		],
		choices: [
			{ label: '« Un loup ! »', to: 'gue-passe' },
			{ label: '« Un peigne ! »', to: 'gue-reussi' },
			{ label: '« Une scie ! »', to: 'gue-passe' },
		],
	},
	{
		id: 'gue-reussi',
		place: 'gue',
		title: 'L’énigme est résolue',
		chapter: 2,
		zone: 'foret',
		media: { image: 'img-gue', music: 'mus-aube', ambience: 'amb-riviere', sfx: ['sfx-succes'] },
		lines: [
			{ who: 'heron', text: 'Bien répondu, petits voyageurs. Rares sont ceux qui réfléchissent avant de foncer.' },
			{ who: 'heron', text: 'Prenez cette plume. Soufflez dessus, et le vent se lèvera pour chasser la brume, une fois. Et passez… la Dame vous attend depuis longtemps.' },
		],
		onEnter: [{ addItem: 'plume-heron' }, { quest: 'q-heron', status: 'done' }],
		choices: [
			{ label: 'Traverser le gué', to: 'clairiere' },
			{ label: 'Saluer le héron avant de traverser', to: 'clairiere', text: 'Le héron incline la tête. Les esprits aiment la politesse.', effects: [{ xp: 1 }] },
		],
	},
	{
		id: 'gue-passe',
		place: 'gue',
		title: 'Le héron rit',
		chapter: 2,
		zone: 'foret',
		media: { image: 'img-gue', music: 'mus-mystere', ambience: 'amb-riviere' },
		lines: [
			{ who: 'heron', text: 'Ha ! Ha ! Non, non… C’était un peigne. Mais je vois dans vos yeux que vous ne venez pas faire le mal. Passez. Sans cadeau, cette fois.' },
		],
		onEnter: [{ quest: 'q-heron', status: 'failed' }],
		choices: [
			{ label: 'Traverser le gué à pied, en se tenant la main', to: 'clairiere' },
			{
				label: 'Sauter de pierre en pierre',
				check: {
					stat: 'agilite',
					difficulty: 'facile',
					success: { to: 'clairiere', text: 'Hop, hop, hop ! Vous arrivez de l’autre côté sans une goutte sur les bottes.' },
					failure: { to: 'clairiere', text: 'PLOUF ! Un pied dans l’eau glacée. Le héron rit encore plus fort.', effects: [{ damage: 1, target: 'random' }] },
				},
			},
		],
	},

	/* ======================== LA CLAIRIÈRE ======================== */
	{
		id: 'clairiere',
		place: 'clairiere',
		title: 'La clairière des brumelins',
		chapter: 2,
		zone: 'foret',
		redirects: [{ if: [{ notFlag: 'gaspard-fui' }], to: 'clairiere-vide' }],
		media: { image: 'img-clairiere', music: 'mus-tension', ambience: 'amb-clairiere', sfx: ['sfx-ricanement'] },
		note: 'Version avec Gaspard prisonnier (il a fui avec le Cœur).',
		lines: [
			{ who: 'narrateur', text: 'Une clairière ronde, entourée de champignons pâles. Des dizaines de brumelins y dansent en rond en chantonnant.' },
			{ who: 'narrateur', text: 'Et au-dessus d’eux, pendu à une branche dans un filet de lianes, il y a… Gaspard ! Il serre contre lui son petit coffret.' },
			{ who: 'gaspard', text: 'Au secours ! Ils veulent me chatouiller jusqu’à demain matin ! Faites quelque chose !' },
			{ who: 'narrateur', text: 'Parmi eux, un petit brumelin aux grands yeux bleus vous tire la langue : c’est celui que vous avez chassé de la cave ! Il a rejoint les siens.', if: [{ flag: 'pff-chasse' }] },
		],
		choices: [
			{ label: 'Charger les brumelins !', to: 'combat-clairiere' },
			{
				label: 'Se glisser jusqu’au filet sans être vus',
				check: {
					stat: 'agilite',
					difficulty: 'moyen',
					success: { to: 'gaspard-sauve', text: 'Vous rampez sous les fougères et tranchez les lianes. Gaspard tombe… droit dans vos bras.' },
					failure: { to: 'combat-clairiere', text: 'Une brindille craque. Cent petits yeux bleus se tournent vers vous…' },
				},
			},
			{
				label: 'Laisser Pff parler à ses cousins',
				if: [{ flag: 'pff-ami' }],
				check: {
					stat: 'charme',
					difficulty: 'facile',
					success: { to: 'clairiere-amis' },
					failure: { to: 'combat-clairiere', text: 'Pff parle trop vite, les cousins se vexent… et la bagarre commence !' },
				},
			},
		],
		uses: { 'plume-heron': { to: 'clairiere-vent', consume: true } },
		talents: {
			danseur: { to: 'clairiere-amis', text: 'Grâce à votre instinct sauvage, vous vous mettez à quatre pattes et sifflez comme une bouilloire. Les brumelins s’arrêtent net… puis éclatent de rire : vous parlez leur langue !' },
		},
	},
	{
		id: 'clairiere-vide',
		place: 'clairiere',
		title: 'La clairière des brumelins',
		chapter: 2,
		zone: 'foret',
		media: { image: 'img-clairiere-vide', music: 'mus-tension', ambience: 'amb-clairiere', sfx: ['sfx-ricanement'] },
		note: 'Version sans Gaspard (le groupe a déjà le Cœur).',
		lines: [
			{ who: 'narrateur', text: 'Une clairière ronde, entourée de champignons pâles. Des dizaines de brumelins y dansent en rond en chantonnant. Un filet de lianes vide pend à une branche : un piège.' },
			{ who: 'narrateur', text: 'Le chemin du sanctuaire passe juste au milieu.' },
			{ who: 'narrateur', text: 'Parmi eux, un petit brumelin aux grands yeux bleus vous tire la langue : c’est celui que vous avez chassé de la cave ! Il a rejoint les siens.', if: [{ flag: 'pff-chasse' }] },
		],
		choices: [
			{ label: 'Charger les brumelins !', to: 'combat-clairiere' },
			{
				label: 'Contourner la clairière sans être vus',
				check: {
					stat: 'agilite',
					difficulty: 'moyen',
					success: { to: 'approche', text: 'Pas un bruit. Les brumelins continuent leur ronde sans rien remarquer.' },
					failure: { to: 'combat-clairiere', text: 'Une brindille craque. Cent petits yeux bleus se tournent vers vous…' },
				},
			},
			{
				label: 'Laisser Pff parler à ses cousins',
				if: [{ flag: 'pff-ami' }],
				check: {
					stat: 'charme',
					difficulty: 'facile',
					success: { to: 'clairiere-amis' },
					failure: { to: 'combat-clairiere', text: 'Pff parle trop vite, les cousins se vexent… et la bagarre commence !' },
				},
			},
		],
		uses: { 'plume-heron': { to: 'clairiere-vent', consume: true } },
		talents: {
			danseur: { to: 'clairiere-amis', text: 'Grâce à votre instinct sauvage, vous vous mettez à quatre pattes et sifflez comme une bouilloire. Les brumelins s’arrêtent net… puis éclatent de rire : vous parlez leur langue !' },
		},
	},
	{
		id: 'combat-clairiere',
		place: 'clairiere',
		title: 'La ronde des brumelins',
		chapter: 2,
		zone: 'foret',
		media: { image: 'img-brumelins', music: 'mus-combat', ambience: 'amb-clairiere', sfx: ['sfx-ricanement'] },
		lines: [{ who: 'narrateur', text: 'Les brumelins vous encerclent en ricanant. Ils sont nombreux, rapides, et ils mordillent les chevilles !' }],
		combat: {
			enemy: { name: 'la bande de brumelins', hearts: 13, difficulty: 'moyen', damage: 2, move: 3, brume: true, image: 'img-brumelins', attack: 'La ronde des brumelins se resserre : ça pince, ça chatouille, ça mordille de partout !', afflict: { name: 'le froid de brume', damage: 1, turns: 2, chance: 0.3 } },
			foes: [
				{ name: 'le grand brumelin', hearts: 4, damage: 3, cleave: true, stun: 0.2, spell: { id: 'ralliement', name: 'Cri de ralliement', icon: '📣', kind: 'rally', damage: 1, range: 6, every: 3, prepare: 'bombe le torse et prend son souffle pour appeler les autres…' } },
				{ name: 'le brumelin siffleur', hearts: 3 },
				{ name: 'le petit brumelin', hearts: 3 },
				{ name: 'le brumelin cracheur', hearts: 3, spell: { id: 'crachat', name: 'Crachat de brume', icon: '💦', kind: 'bolt', damage: 2, range: 3, every: 3, afflict: { name: 'le froid de brume', damage: 1, turns: 2 }, prepare: 'se racle la gorge en faisant des bulles grises…' } },
				{ name: 'le brumelin hargneux', hearts: 3 },
				{ name: 'le brumelin rieur', hearts: 3 },
				{ name: 'le brumelin pinceur', hearts: 3 },
				{ name: 'le brumelin fouineur', hearts: 3 },
				{ name: 'le brumelin glouton', hearts: 3 },
			],
			victory: { to: 'clairiere-libre', effects: [{ xp: 2 }] },
			defeat: { to: 'defaite-foret' },
			talk: {
				label: 'Leur proposer un concours de grimaces au lieu de se battre',
				stat: 'charme',
				difficulty: 'moyen',
				outcome: { to: 'clairiere-amis', text: 'Les brumelins adorent ça ! Ils se roulent par terre de rire.' },
			},
		},
	},
	{
		id: 'clairiere-vent',
		place: 'clairiere',
		title: 'Le souffle du Héron',
		chapter: 2,
		zone: 'foret',
		media: { image: 'img-clairiere-vide', music: 'mus-aube', ambience: 'amb-clairiere', sfx: ['sfx-souffle-vent'] },
		lines: [
			{ who: 'narrateur', text: 'Vous soufflez sur la plume. Un vent puissant se lève d’un coup et balaie la clairière ! Les brumelins s’envolent comme des feuilles mortes en criant « Wiiii ! » et disparaissent entre les arbres.' },
		],
		choices: [
			{ label: 'Libérer Gaspard', to: 'gaspard-sauve', if: [{ flag: 'gaspard-fui' }] },
			{ label: 'Libérer Gaspard… et lui faire promettre de rembourser ses amulettes', to: 'gaspard-sauve', if: [{ flag: 'gaspard-fui' }], effects: [{ xp: 1 }] },
			{ label: 'Continuer vers le sanctuaire', to: 'approche', if: [{ notFlag: 'gaspard-fui' }] },
			{ label: 'Se reposer un moment avant de continuer', to: 'approche', if: [{ notFlag: 'gaspard-fui' }], effects: [{ heal: 2 }] },
		],
	},
	{
		id: 'clairiere-amis',
		place: 'clairiere',
		title: 'Les cousins de Pff',
		chapter: 2,
		zone: 'foret',
		media: { image: 'img-clairiere-vide', music: 'mus-fete', ambience: 'amb-clairiere' },
		lines: [
			{ who: 'narrateur', text: 'Les brumelins s’arrêtent de danser et vous regardent avec de grands yeux. Puis l’un d’eux fait une révérence maladroite, et tous l’imitent.' },
			{ who: 'pff', text: 'Cousins disent : vous gentils. Cousins disent : chemin du sanctuaire, tout droit. Cousins disent aussi : attention au gros chien de cendre.', if: [{ flag: 'pff-ami' }] },
			{ who: 'narrateur', text: 'Ils vous font même une haie d’honneur jusqu’au bout de la clairière, en ricanant gentiment.' },
		],
		onEnter: [{ xp: 2 }],
		choices: [
			{ label: 'Leur demander de libérer Gaspard', to: 'gaspard-sauve', if: [{ flag: 'gaspard-fui' }] },
			{ label: 'Les remercier et libérer Gaspard soi-même', to: 'gaspard-sauve', if: [{ flag: 'gaspard-fui' }], effects: [{ xp: 1 }] },
			{ label: 'Continuer vers le sanctuaire', to: 'approche', if: [{ notFlag: 'gaspard-fui' }] },
			{ label: 'Jouer un moment avec les brumelins, puis repartir', to: 'approche', if: [{ notFlag: 'gaspard-fui' }], text: 'Ils rient comme des bouilloires. Impossible de rester fatigué !', effects: [{ heal: 2 }] },
		],
	},
	{
		id: 'clairiere-libre',
		place: 'clairiere',
		title: 'La clairière est calme',
		chapter: 2,
		zone: 'foret',
		media: { image: 'img-clairiere-vide', music: 'mus-foret', ambience: 'amb-foret-matin' },
		redirects: [{ if: [{ flag: 'gaspard-fui' }], to: 'gaspard-sauve' }],
		lines: [{ who: 'narrateur', text: 'Les brumelins se sont enfuis en sifflant. La clairière est silencieuse. Le chemin du sanctuaire monte vers une colline.' }],
		choices: [
			{ label: 'Continuer vers le sanctuaire', to: 'approche' },
			{ label: 'Se reposer un moment dans la clairière, puis repartir', to: 'approche', text: 'L’herbe est douce, la brume s’est levée. Vous repartez reposés.', effects: [{ heal: 2 }] },
		],
	},
	{
		id: 'gaspard-sauve',
		place: 'clairiere',
		title: 'Gaspard est libre',
		chapter: 2,
		zone: 'foret',
		media: { image: 'img-clairiere-vide', music: 'mus-mystere', ambience: 'amb-foret-matin' },
		lines: [
			{ who: 'gaspard', text: 'Merci… merci ! Je… je voulais rapporter la pierre là où je l’ai trouvée. J’avais trop de cauchemars. Mais ces bestioles m’ont attrapé avant.' },
			{ who: 'gaspard', text: 'C’est le Cœur de l’Aube, n’est-ce pas ? C’est moi qui ai réveillé toute cette Grise. Prenez-le. Vous, vous saurez quoi en faire.' },
			{ who: 'gaspard', text: 'Moi, je rentre au village. Je dois des excuses à beaucoup de monde. Et je rembourserai mes amulettes, promis.' },
		],
		onEnter: [
			{ addItem: 'coeur-aube' },
			{ clearFlag: 'gaspard-fui' },
			{ setFlag: 'gaspard-sauve' },
			{ quest: 'q-gaspard', status: 'done' },
			{ quest: 'q-coeur', status: 'active' },
		],
		choices: [
			{ label: 'Continuer vers le sanctuaire', to: 'approche' },
			{ label: '« Gaspard, courez dire à Aubin qu’on n’est plus très loin ! »', to: 'approche', text: 'Gaspard file vers le village. Pour une fois, il porte une bonne nouvelle.', effects: [{ xp: 1 }] },
		],
	},

	/* ======================== LE LOUP DE CENDRE ======================== */
	{
		id: 'approche',
		place: 'escalier',
		title: 'Le Loup de Cendre',
		chapter: 2,
		zone: 'foret',
		media: { image: 'img-loup', video: 'vid-loup', music: 'mus-boss', ambience: 'amb-sanctuaire', sfx: ['sfx-grondement'] },
		lines: [
			{ who: 'narrateur', text: 'Un grand escalier de pierre blanche monte vers des ruines. Sur les marches, un tas de cendres grises. Rien d’autre.' },
			{ who: 'narrateur', text: 'Puis les cendres bougent. Des braises s’allument une à une. Et un loup immense se dresse devant vous, fait de cendre et de feu, les yeux comme deux charbons ardents.' },
			{ who: 'narrateur', text: 'Il gronde. Il ne vous laissera pas passer.' },
			{ who: 'narrateur', text: 'C’est le loup de votre vision, celui qui vous regardait depuis l’eau du puits. Il vous reconnaît peut-être, lui aussi…', if: [{ flag: 'vision-sanctuaire' }] },
			{ who: 'narrateur', text: 'Vous repensez aux mots de Corvine : « Il garde, il ne hait pas. Il aime ce qui sent bon la maison. »', if: [{ flag: 'conseil-loup' }] },
		],
		choices: [
			{
				label: 'Lui parler doucement, du feu de cheminée, de la maison',
				if: [{ flag: 'conseil-loup' }],
				check: {
					stat: 'charme',
					difficulty: 'moyen',
					success: { to: 'loup-apaise', text: 'Le loup penche la tête. Ses braises rougeoient plus doucement. Il écoute.' },
					failure: { to: 'combat-loup', text: 'Le loup secoue la tête et des étincelles volent. Il ne veut rien entendre !' },
				},
			},
			{
				label: 'Essayer de le calmer',
				if: [{ notFlag: 'conseil-loup' }],
				check: {
					stat: 'charme',
					difficulty: 'difficile',
					success: { to: 'loup-apaise', text: 'Contre toute attente, le loup se calme et vous observe.' },
					failure: { to: 'combat-loup', text: 'Le loup bondit en grondant !' },
				},
			},
			{ label: 'Dégainer les armes !', to: 'combat-loup' },
		],
		// Ce qui sent bon la maison (la saucisse), la lumière de l'Aube (si l'on sait lire les pierres), ou parler aux bêtes.
		uses: {
			saucisse: { to: 'loup-apaise', consume: true, effects: [{ setFlag: 'loup-saucisse' }] },
			'coeur-aube': { if: [{ flag: 'secret-loup' }], to: 'loup-apaise', effects: [{ setFlag: 'loup-lumiere' }] },
		},
		talents: {
			danseur: { to: 'loup-apaise', effects: [{ setFlag: 'loup-bete' }] },
		},
	},
	{
		id: 'combat-loup',
		place: 'escalier',
		title: 'Combat contre le Loup de Cendre',
		chapter: 2,
		zone: 'foret',
		media: { image: 'img-loup', music: 'mus-boss', ambience: 'amb-sanctuaire', sfx: ['sfx-grondement'] },
		lines: [{ who: 'narrateur', text: 'Le Loup de Cendre est puissant ! Chaque coup de patte soulève des étincelles. Il faudra rester unis.' }],
		combat: {
			enemy: { name: 'le Loup de Cendre', hearts: 16, difficulty: 'moyen', damage: 4, move: 3, cleave: true, attacks: 2, stun: 0.2, spell: { id: 'souffle-braise', name: 'Souffle de braise', icon: '🔥', kind: 'blast', damage: 4, range: 3, every: 3, afflict: { name: 'la brûlure', damage: 1, turns: 2 }, prepare: 'prend une grande inspiration… les braises rougeoient au fond de sa gorge. Écartez-vous de la zone rouge !' }, image: 'img-loup', attack: 'Le Loup de Cendre bondit et donne un grand coup de griffes de braise !', afflict: { name: 'la brûlure', damage: 1, turns: 2, chance: 0.5 } },
			victory: { to: 'loup-vaincu', effects: [{ xp: 3 }] },
			defeat: { to: 'defaite-foret' },
			talk: {
				label: 'Baisser son arme et lui parler de la Dame',
				stat: 'charme',
				difficulty: 'difficile',
				outcome: { to: 'loup-apaise', text: 'Au mot « Dame », le loup s’arrête net. Ses braises tremblent.' },
			},
			flee: {
				label: 'Reculer jusqu’à la clairière',
				stat: 'agilite',
				difficulty: 'moyen',
				outcome: { to: 'clairiere-libre', text: 'Vous dévalez l’escalier. Le loup ne vous suit pas : il garde, il ne chasse pas.' },
			},
		},
	},
	{
		id: 'loup-apaise',
		place: 'escalier',
		title: 'Le gardien s’incline',
		chapter: 2,
		zone: 'foret',
		media: { image: 'img-loup-apaise', music: 'mus-sanctuaire', ambience: 'amb-sanctuaire' },
		lines: [
			{ who: 'narrateur', text: 'Le loup attrape la saucisse au vol, la renifle… et la mange d’un coup, en fermant les yeux comme un gros chien heureux.', if: [{ flag: 'loup-saucisse' }] },
			{ who: 'narrateur', text: 'La lumière dorée du Cœur se reflète dans les yeux du loup. Ils deviennent dorés, eux aussi. Lentement, il baisse la tête jusqu’au sol.', if: [{ flag: 'loup-lumiere' }] },
			{ who: 'narrateur', text: 'Vous avancez à pas lents, sans le regarder dans les yeux, et vous lui tendez le dos de la main, comme à un grand chien. Le loup renifle… et pousse un long soupir de fumée.', if: [{ flag: 'loup-bete' }] },
			{ who: 'narrateur', text: 'Le Loup de Cendre se couche sur les marches, la tête sur les pattes. Ses braises ronronnent. Il vous laisse passer.' },
		],
		onEnter: [{ setFlag: 'loup-ami' }, { xp: 3 }],
		choices: [
			{ label: 'Monter l’escalier jusqu’au sanctuaire', to: 'sanctuaire' },
			{ label: 'Caresser le grand loup avant de monter', to: 'sanctuaire', text: 'Sa fourrure de braise est tiède. Toute votre fatigue s’envole.', effects: [{ heal: 'full' }] },
		],
	},
	{
		id: 'loup-vaincu',
		place: 'escalier',
		title: 'Un tas de cendres',
		chapter: 2,
		zone: 'foret',
		media: { image: 'img-louveteau', music: 'mus-sanctuaire', ambience: 'amb-sanctuaire', sfx: ['sfx-braises'] },
		lines: [
			{ who: 'narrateur', text: 'Le grand loup s’effondre en une pluie d’étincelles. Il ne reste qu’un tas de cendres fumantes.' },
			{ who: 'narrateur', text: 'Puis le tas bouge. Et il en sort… un tout petit louveteau de braise, pas plus gros qu’un chiot, qui remue la queue en jappant.' },
			{ who: 'narrateur', text: 'On ne détruit pas un gardien. On le fait juste… redevenir petit. Le louveteau vous suit en trottinant.' },
		],
		onEnter: [{ setFlag: 'louveteau' }],
		choices: [
			{ label: 'Monter l’escalier jusqu’au sanctuaire', to: 'sanctuaire' },
			{ label: 'Souffler un peu avant de monter', to: 'sanctuaire', text: 'Vous reprenez votre souffle sur les marches. Ça ira mieux pour la suite.', effects: [{ heal: 2 }] },
		],
	},
	{
		id: 'defaite-foret',
		place: 'oree',
		title: 'Réveil dans la forêt',
		transition: false,
		chapter: 2,
		zone: 'foret',
		media: { image: 'img-oree', music: 'mus-foret', ambience: 'amb-foret-matin' },
		lines: [
			{ who: 'narrateur', text: 'Vous rouvrez les yeux à l’orée du bois, emmitouflés dans un châle couleur mousse. Une odeur de tisane flotte dans l’air.' },
			{ who: 'corvine', text: 'Je me doutais que vous auriez besoin de moi. Buvez. Et réfléchissez avant de foncer, cette fois.' },
		],
		onEnter: [{ rest: true }],
		choices: [
			{ label: 'Repartir dans le Bois-Noir', to: 'oree' },
			{ label: 'Se reposer d’abord au pied d’un arbre', to: 'oree', effects: [{ rest: true }] },
		],
	},

	/* ======================== CHAPITRE 3 : LE SANCTUAIRE ======================== */
	{
		id: 'sanctuaire',
		place: 'temple',
		title: 'Le Sanctuaire de l’Aube',
		chapter: 3,
		zone: 'sanctuaire',
		media: { image: 'img-sanctuaire', music: 'mus-sanctuaire', ambience: 'amb-sanctuaire' },
		lines: [
			{ who: 'narrateur', text: 'Le sanctuaire est un grand temple de pierre blanche, envahi de racines et de brume. Au fond, sur un autel, une grande lanterne de bronze. Vide.' },
			{ who: 'narrateur', text: 'Et devant l’autel, flottant dans un cocon de brume argentée… une petite fille aux nattes brunes. Lisette ! Elle dort, paisiblement, avec un léger sourire.' },
			{ who: 'narrateur', text: 'Le temple blanc, le cocon d’argent… Tout est exactement comme dans votre vision au fond du puits.', if: [{ flag: 'vision-sanctuaire' }] },
			{ who: 'narrateur', text: 'Une berceuse résonne sous les voûtes, la même que dans le puits. Vos paupières deviennent lourdes, si lourdes…' },
		],
		choices: [
			{
				label: 'Fredonner la berceuse avec elle, sans s’y laisser prendre',
				if: [{ clue: 'berceuse' }],
				to: 'autel',
				text: '« Dors, petite… je ne serai plus seule… » Vous chantez avec elle, tout doucement. La voix sous les voûtes hésite… puis s’adoucit. Elle ne vous endort plus : elle vous écoute.',
			},
			{
				label: 'Résister au sommeil de toutes ses forces',
				check: {
					stat: 'esprit',
					difficulty: 'moyen',
					success: { to: 'autel', text: 'Vous vous pincez le bras. Ça marche ! Vous restez éveillés.' },
					failure: {
						to: 'autel',
						text: 'Vous vous endormez une seconde et tombez à genoux sur la pierre froide. Ça réveille !',
						effects: [{ damage: 1 }],
					},
				},
			},
			{
				label: 'Chanter plus fort que la berceuse',
				check: {
					stat: 'charme',
					difficulty: 'moyen',
					success: { to: 'autel', text: 'Votre chanson de marche couvre la berceuse. Impossible de dormir avec un tel vacarme !' },
					failure: {
						to: 'autel',
						text: 'Votre voix se met à bâiller au milieu du refrain… Vous vous réveillez en sursaut, le nez contre la pierre.',
						effects: [{ damage: 1 }],
					},
				},
			},
		],
		uses: { 'herbes-veille': { to: 'autel', text: 'Vous froissez les herbes de Corvine sous votre nez. Menthe et ortie : vous voilà parfaitement réveillés !' } },
		talents: {
			barde: { to: 'autel', text: 'Grâce à votre oreille fine, au milieu de la berceuse, vous entendez une note qui tremble, une note triste. Vous chantez la note juste par-dessus. Le charme se brise, et tout le monde se réveille d’un coup.' },
		},
	},
	{
		id: 'autel',
		place: 'temple',
		title: 'La Dame Grise',
		chapter: 3,
		zone: 'sanctuaire',
		media: { image: 'img-dame-grise', music: 'mus-sanctuaire', ambience: 'amb-sanctuaire' },
		lines: [
			{ who: 'narrateur', text: 'La brume se rassemble au-dessus de l’autel et forme une femme immense, translucide, aux longs cheveux qui s’effilochent. Ses yeux sont fermés.' },
			{ who: 'dame-grise', text: 'Qui vient troubler mon rêve… ? J’ai si froid. On m’a pris mon cœur. Je n’ai plus de lumière, plus rien qu’une enfant pour me tenir compagnie.' },
			{ who: 'dame-grise', text: 'Tu portes la pièce des pèlerins… Alors vous venez en amis. Cela faisait si longtemps.', if: [{ item: 'piece-ancienne' }] },
			{ who: 'dame-grise', text: 'Je vous connais… Vous étiez penchés sur l’eau du puits, et vous m’avez entendue chanter. Vous êtes venus jusqu’ici pour elle.', if: [{ flag: 'vision-sanctuaire' }] },
			{ who: 'dame-grise', text: 'Vous avez dormi dans ma brume, un soir, au milieu du village. Je vous ai chanté ma chanson… et vous vous êtes réveillés. Les enfants, eux, ne se réveillent pas.', if: [{ flag: 'reve-dame' }, { notFlag: 'vision-sanctuaire' }] },
			// Le geste final n'est pas proposé : c'est aux joueurs d'y penser. Le Cœur, lui, les met sur la voie.
			{ who: 'narrateur', text: 'Au fond de votre sac, quelque chose se met à battre plus fort. Toc… toc… toc… Le Cœur de l’Aube a reconnu sa maison.', if: [{ item: 'coeur-aube' }] },
		],
		uses: { 'coeur-aube': { to: 'coeur-rendu' } },
		choices: [
			{ label: '« Pourquoi avez-vous emmené Lisette ? »', to: 'dame-pourquoi', once: true },
			{ label: '« Ses parents l’attendent. Ils sont très tristes. »', to: 'dame-parents', once: true },
			{
				label: '« Comment pouvons-nous vous aider ? »',
				to: 'autel',
				who: 'dame-grise',
				text: 'Ma lumière… Je la sens, tout près. Elle bat contre vous, au fond de votre sac. Rendez-la-moi.',
			},
		],
	},
	{
		id: 'dame-pourquoi',
		place: 'temple',
		title: 'Le chagrin de la Dame',
		chapter: 3,
		zone: 'sanctuaire',
		media: { image: 'img-dame-grise', music: 'mus-sanctuaire', ambience: 'amb-sanctuaire' },
		lines: [
			{ who: 'dame-grise', text: 'Mes feux-follets cherchent ce qui brille. Le rire des enfants brille. Quand ma lumière s’est éteinte, ils m’ont apporté la sienne pour que je n’aie plus peur du noir.' },
			{ who: 'dame-grise', text: 'Je ne voulais pas la garder. Je voulais juste… ne plus être seule.' },
		],
		choices: [
			{ label: '« Vous ne serez plus seule : on reviendra vous voir, promis. »', to: 'autel', once: true, who: 'dame-grise', text: 'Revenir… me voir ? Personne n’a dit cela depuis des siècles.', effects: [{ xp: 1 }] },
		],
		next: 'autel',
	},
	{
		id: 'dame-parents',
		place: 'temple',
		title: 'Ceux qui attendent',
		chapter: 3,
		zone: 'sanctuaire',
		media: { image: 'img-dame-grise', music: 'mus-sanctuaire', ambience: 'amb-sanctuaire' },
		lines: [
			{ who: 'dame-grise', text: 'Des parents… Oui. J’entends un homme qui appelle, là-bas, dans la vallée. Il a la voix pleine de farine et de larmes.' },
			{ who: 'dame-grise', text: 'Rendez-moi ma lumière, et je vous rendrai la sienne.' },
		],
		choices: [
			{ label: '« Vous ne serez plus seule : on reviendra vous voir, promis. »', to: 'autel', once: true, who: 'dame-grise', text: 'Revenir… me voir ? Personne n’a dit cela depuis des siècles.', effects: [{ xp: 1 }] },
		],
		next: 'autel',
	},
	{
		id: 'coeur-rendu',
		place: 'temple',
		title: 'La lumière revient',
		chapter: 3,
		zone: 'sanctuaire',
		media: { image: 'img-coeur-lumiere', video: 'vid-coeur', music: 'mus-aube', ambience: 'amb-sanctuaire', sfx: ['sfx-aube'] },
		note: 'Climax : laisser le temps à la vidéo et à la musique.',
		lines: [
			{ who: 'narrateur', text: 'Vous posez doucement la pierre dorée au fond de la grande lanterne de bronze.' },
			{ who: 'narrateur', text: 'Un battement. Puis deux. Et soudain, une lumière d’aube jaillit en rayons dans tout le temple ! La brume recule comme un rideau qu’on tire. Sur les racines, des fleurs blanches s’ouvrent une à une.' },
			{ who: 'narrateur', text: 'La Dame Grise ouvre les yeux. Ils sont couleur de lever de soleil.' },
			{ who: 'dame-grise', text: 'Merci, petits voyageurs. Je n’avais pas vu la lumière depuis si longtemps…' },
			{ who: 'dame-grise', text: 'Mais écoutez-moi bien. Ce Cœur n’est qu’une braise. La vraie flamme de la Lanterne d’Aube m’a été volée il y a bien des siècles, par le Prince de Sel, là-haut, dans le Nord gelé. Tant qu’elle ne sera pas revenue, la Grise reviendra un jour.' },
			{ who: 'dame-grise', text: 'Mais pas aujourd’hui. Aujourd’hui, rentrez chez vous. Et emmenez votre amie.' },
		],
		onEnter: [{ removeItem: 'coeur-aube' }, { quest: 'q-coeur', status: 'done' }],
		choices: [
			{ label: 'Regarder Lisette', to: 'lisette-reveil' },
			{ label: 'Remercier la Dame Grise', to: 'lisette-reveil', text: 'La Dame vous sourit. Sa lumière vous réchauffe jusqu’au bout des doigts.', effects: [{ xp: 1 }] },
		],
	},
	{
		id: 'lisette-reveil',
		place: 'temple',
		title: 'Lisette se réveille',
		chapter: 3,
		zone: 'sanctuaire',
		media: { image: 'img-coeur-lumiere', music: 'mus-aube', ambience: 'amb-sanctuaire' },
		lines: [
			{ who: 'narrateur', text: 'Le cocon de brume se dissout comme du sucre dans l’eau, et Lisette se pose doucement sur la pierre. Elle bâille, se frotte les yeux.' },
			{ who: 'lisette', text: 'J’ai fait un rêve tellement long… Une dame me chantait des chansons. Vous êtes qui, vous ? Où est Tilo ? Il va être jaloux, c’est sûr !' },
			{ who: 'lisette', text: 'Oh ! Mon écharpe ! Vous l’avez retrouvée ! Merci !', if: [{ item: 'echarpe-rouge' }] },
		],
		onEnter: [{ quest: 'q-lisette', status: 'done' }, { removeItem: 'echarpe-rouge' }],
		choices: [
			{ label: 'Rentrer à Combeloup', to: 'retour' },
			{ label: 'Porter Lisette sur le dos jusqu’au village', to: 'retour', text: 'Lisette ne pèse rien. Elle vous raconte son rêve tout le long du chemin.' },
		],
	},
	{
		id: 'retour',
		place: 'chemin-retour',
		title: 'Le retour',
		chapter: 3,
		zone: 'sanctuaire',
		media: { image: 'img-retour', music: 'mus-aube', ambience: 'amb-foret-matin' },
		lines: [
			{ who: 'narrateur', text: 'Vous redescendez l’escalier dans la lumière du matin. Le Bois-Noir n’a plus l’air si noir : des oiseaux chantent partout.' },
			{ who: 'narrateur', text: 'Le Loup de Cendre vous accompagne jusqu’à l’orée, puis s’assoit et vous regarde partir, la queue battant les cendres.', if: [{ flag: 'loup-ami' }] },
			{ who: 'narrateur', text: 'Le petit louveteau de braise trottine derrière vous jusqu’à l’orée, puis repart en jappant vers son sanctuaire. Il grandira, et il gardera de nouveau la lumière.', if: [{ flag: 'louveteau' }] },
			{ who: 'pff', text: 'Pff rentre chez les cousins ! Mais Pff viendra manger de la saucisse à l’auberge. Souvent. Très souvent.', if: [{ flag: 'pff-ami' }] },
			{ who: 'narrateur', text: 'Et quand vous sortez enfin de la forêt, la brume se déchire : la vallée de Valombre apparaît, verte et dorée, avec le village et son auberge tout au fond.' },
		],
		choices: [
			{ label: 'Rejoindre l’auberge', to: 'fete' },
			{ label: 'Ramener d’abord Lisette chez elle, au moulin', to: 'fete', text: 'Aubin serre sa fille si fort qu’elle pousse un petit cri. Puis tout le monde file à l’auberge.', effects: [{ xp: 1 }] },
		],
	},
	{
		id: 'fete',
		place: 'salle-commune',
		title: 'Fête au Chaudron Fêlé',
		transition: false,
		chapter: 3,
		zone: 'auberge',
		media: { image: 'img-fete', video: 'vid-final', music: 'mus-fete', ambience: 'amb-fete', sfx: ['sfx-applaudissements'] },
		lines: [
			{ who: 'aubin', text: 'LISETTE !' },
			{ who: 'narrateur', text: 'Le meunier court si vite qu’il laisse un nuage de farine derrière lui. Il serre sa fille si fort qu’elle éclate de rire.' },
			{ who: 'tilo', text: 'Tu m’as fait trop peur ! Plus jamais tu suis des lumières, d’accord ? …Sauf si tu m’emmènes.' },
			{ who: 'narrateur', text: 'Avec la lumière revenue, la Grise est redescendue au fond des ravins… et elle a oublié tous les noms qu’elle avait appris. Partout dans le village, les dormeurs se réveillent en bâillant.', if: [{ flag: 'regle-des-noms' }] },
			{ who: 'narrateur', text: 'Mathis, le garde du guet, se frotte les yeux près du feu : « J’ai rêvé d’une dame qui chantait… » Et l’homme qui dormait contre le puits arrive en courant, sa cape encore sur les épaules.', if: [{ flag: 'mathis-endormi' }, { flag: 'dormeur-vu' }] },
			{ who: 'narrateur', text: 'Mathis, le garde du guet, se frotte les yeux près du feu : « J’ai rêvé d’une dame qui chantait… »', if: [{ flag: 'mathis-endormi' }, { notFlag: 'dormeur-vu' }] },
			{ who: 'berthe', text: 'Ce soir, c’est la fête ! Tartes, saucisses et soupe pour tout le monde, et c’est encore la maison qui offre !' },
			{ who: 'gaspard', text: 'Et moi… je fais la vaisselle. Pendant un mois. C’est le prix de mes bêtises.', if: [{ flag: 'gaspard-sauve' }] },
			{ who: 'brac', text: 'Vous avez fait ce que personne ici ne pouvait faire. Vous êtes de vrais aventuriers. Combeloup vous doit une fière chandelle.' },
			{ who: 'ossian', text: 'Venez par ici… J’ai entendu parler du Prince de Sel. Tenez : une carte du Nord. Un jour, peut-être, vous rallumerez l’Aube pour de bon…' },
		],
		onEnter: [{ xp: 4 }, { gold: 10 }, { rest: true }],
		ending: {
			title: 'Fin de la campagne',
			text: 'Lisette est sauvée, le village s’est réveillé et la Grise est retournée au fond des ravins. Mais très loin au nord, sur une montagne de sel, une citadelle blanche brille dans la nuit… La campagne « La Lanterne d’Aube » est débloquée !',
			unlock: 'la-lanterne-d-aube',
		},
	},
];
