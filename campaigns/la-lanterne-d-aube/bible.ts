import type { Item, Npc, Place, Quest, Zone } from '@/engine/types';

/**
 * BIBLE DE LA CAMPAGNE « La Lanterne d'Aube » (campagne 2, le Nord gelé). Plan complet : docs/campagne-2-lanterne-d-aube.md
 *
 * L'histoire — Il y a très longtemps, la Reine Aube, épouse du Roi de Sel, tomba malade d'un froid que rien ne guérissait.
 * Le Roi, fou de chagrin, vola la flamme de la Lanterne d'Aube à Valombre pour la garder au chaud. La Reine s'endormit
 * quand même, pour toujours ; le Roi ne voulut jamais lâcher la flamme. Il la garde près de son portrait, au sommet de sa
 * citadelle, et ne s'est plus jamais arrêté de veiller. Son chagrin a gelé tout le Nord.
 *
 * La règle du Nord — « Le Givre prend ceux qui s'arrêtent. » Le froid n'attaque pas : il attend. Les gens du Nord
 * marchent en chantant et ne dorment jamais sans feu. Se reposer coûte une braise (objet du sac).
 *
 * Le ton — un conte d'hiver. Le chagrin est là, doucement. Le Roi n'est pas méchant, il est perdu. Personne ne meurt.
 *
 * Fils narratifs (drapeaux) — la chanson du givre (couplet-1, couplet-2, couplet-3), les traces gelées (traces-1…3),
 * la lueur du Cœur (coeur-chaud), la médaille de la Reine (medaille), le secret de Sven (sven-*).
 */

export const NPCS: Record<string, Npc> = {
	narrateur: {
		id: 'narrateur',
		name: 'Le Conteur',
		role: 'Voix du maître du jeu',
		color: '#d9c9a3',
		voice: { pitch: 0.95, rate: 0.95, gender: 'm' },
		casting:
			'Le même Conteur que la campagne 1 (voix déjà choisie) : vieillard sage et bienveillant, voix basse, chaude et rocailleuse, lecture fluide et calme, une pointe de malice.',
	},
	halvarde: {
		id: 'halvarde',
		name: 'Mère Halvarde',
		role: 'Caravanière du sel',
		color: '#d98a5f',
		voice: { pitch: 0.75, rate: 1, gender: 'f' },
		casting:
			'Femme d’une soixantaine d’années, cheffe de caravane : voix grave, forte, un peu enrouée par le froid et les cris aux chiens. Bourrue, directe, rire franc et sonore. Un cœur énorme sous l’écorce. Léger accent du Nord, rocailleux.',
		portrait: 'portrait-halvarde',
	},
	nilla: {
		id: 'nilla',
		name: 'Nilla',
		role: 'Fille de la caravanière',
		color: '#9fd4f0',
		voice: { pitch: 1.55, rate: 1.1, gender: 'f' },
		casting:
			'Fille de 10 ans, voix claire, vive et curieuse, qui pose mille questions et chantonne tout le temps. Pétillante, un peu bavarde, très courageuse. Une vraie voix d’enfant, pas d’adulte qui imite.',
		portrait: 'portrait-nilla',
	},
	sven: {
		id: 'sven',
		name: 'Sven Nuit-Blanche',
		role: 'Guide aveugle des cols',
		color: '#c9d6e8',
		voice: { pitch: 0.7, rate: 0.85, gender: 'm' },
		casting:
			'Homme de 70 ans, aveugle : voix douce, lente, un peu voilée, presque chantée. Il parle du froid comme d’une personne. Mélancolique et tendre, avec de longues respirations. On sent un secret ancien.',
		portrait: 'portrait-sven',
	},
	torgal: {
		id: 'torgal',
		name: 'Torgal',
		role: 'Cuisinier de la caravane',
		color: '#c7a25a',
		voice: { pitch: 0.7, rate: 0.95, gender: 'm' },
		casting:
			'Homme de 50 ans, gros cuisinier bougon : voix basse, ronchonne, il grogne entre ses phrases. Drôle sans le vouloir. Se radoucit d’un coup quand on complimente sa soupe.',
		portrait: 'portrait-torgal',
	},
	gaspard: {
		id: 'gaspard',
		name: 'Gaspard',
		role: 'Colporteur repenti',
		color: '#c9a227',
		voice: { pitch: 1, rate: 1.1, gender: 'm' },
		casting:
			'Le même Gaspard que la campagne 1 (reprendre sa voix) : colporteur bavard, voix mielleuse et rapide, qui se veut charmeur ; ici plus penaud, il veut se racheter.',
		portrait: 'portrait-gaspard',
	},
	pff: {
		id: 'pff',
		name: 'Pff',
		role: 'Petit brumelin',
		color: '#9db7d6',
		voice: { pitch: 1.9, rate: 1.2, gender: 'm' },
		casting: 'Le même Pff que la campagne 1 (reprendre sa voix) : petite créature de brume, voix de bouilloire aiguë et chuintante, qui finit ses phrases par « pff ! ».',
		portrait: 'portrait-pff',
	},
	frimas: {
		id: 'frimas',
		name: 'Frimas',
		role: 'Petit givrelin',
		color: '#d9f2ff',
		voice: { pitch: 2, rate: 1.25, gender: 'm' },
		casting:
			'Minuscule créature de givre : voix très aiguë, cristalline, qui tinte comme des glaçons. Peureux, affamé, il parle en mots courts et répète « froid, froid ». Adorable, jamais inquiétant.',
		portrait: 'portrait-frimas',
	},
	saumure: {
		id: 'saumure',
		name: 'Maître Saumure',
		role: 'Marchand de sel de Pierre-Givre',
		color: '#a7b3a0',
		voice: { pitch: 0.85, rate: 0.9, gender: 'm' },
		casting:
			'Homme de 60 ans, marchand pointilleux : voix sèche, nasale, qui compte tout à voix haute. Pas méchant, juste très attaché à ses comptes. Petit raclement de gorge.',
		portrait: 'portrait-saumure',
	},
	bourru: {
		id: 'bourru',
		name: 'Bourru',
		role: 'Géant des Hurlevents',
		color: '#b0c4d8',
		voice: { pitch: 0.4, rate: 0.75, gender: 'm' },
		casting:
			'Géant de neige : voix énorme, très grave, lente, comme un écho dans la montagne. Triste et timide malgré sa taille, il a peur qu’on se perde. Il parle simplement, avec des silences.',
		portrait: 'portrait-bourru',
	},
	cornebrume: {
		id: 'cornebrume',
		name: 'Frère Cornebrume',
		role: 'Chef des Sonneurs de cor',
		color: '#d6b47a',
		voice: { pitch: 0.85, rate: 1.05, gender: 'm' },
		casting:
			'Moine de 55 ans, jovial et bourru : grosse voix chaleureuse, rire tonitruant, il parle fort (il a l’habitude du vent). Gourmand, bon vivant, sage sous ses airs farceurs.',
		portrait: 'portrait-cornebrume',
	},
	aurore: {
		id: 'aurore',
		name: 'Mère Aurore',
		role: 'Vieille observatrice des aurores',
		color: '#b7e3c4',
		voice: { pitch: 0.95, rate: 0.85, gender: 'f' },
		casting:
			'Très vieille femme de 95 ans : voix fêlée, fine, un peu tremblante, mais pleine de malice et de lumière. Elle rit doucement de tout. Elle a connu la Reine quand elle était petite.',
		portrait: 'portrait-aurore',
	},
	grisemine: {
		id: 'grisemine',
		name: 'Grisemine',
		role: 'Intendant de Salinbourg',
		color: '#9a8fb0',
		voice: { pitch: 0.95, rate: 0.95, gender: 'm' },
		casting:
			'Homme de 50 ans, intendant mielleux : voix douce, trop polie, qui sourit en parlant. Il flatte, il élude, on sent qu’il cache quelque chose. Jamais menaçant ouvertement : un petit profiteur, pas un monstre.',
		portrait: 'portrait-grisemine',
	},
	brise: {
		id: 'brise',
		name: 'Capitaine Brise',
		role: 'Capitaine de la garde de Salinbourg',
		color: '#e0b0a0',
		voice: { pitch: 1, rate: 1.05, gender: 'f' },
		casting:
			'Femme de 40 ans, capitaine de la garde : voix franche, nette, un peu sèche au début, puis chaleureuse quand elle fait confiance. Droite, honnête, fatiguée de l’hiver sans fin.',
		portrait: 'portrait-brise',
	},
	roi: {
		id: 'roi',
		name: 'Le Roi de Sel',
		role: 'Vieux roi du Nord',
		color: '#e8f0ff',
		voice: { pitch: 0.6, rate: 0.78, gender: 'm' },
		casting:
			'Très vieil homme, roi fatigué : voix grave, lente, cristalline, comme si elle venait de loin dans une grande salle vide. Une tristesse immense mais digne, jamais menaçante. Il chuchote presque. À la fin, sa voix se réchauffe.',
		portrait: 'portrait-roi',
	},
};

export const ITEMS: Record<string, Item> = {
	braise: {
		id: 'braise',
		name: 'Braise',
		description: 'Une braise qui ne s’éteint pas, dans un petit pot de fer. Dans le Nord, c’est plus précieux que l’or : une nuit au chaud.',
	},
	potion: {
		id: 'potion',
		name: 'Potion de soin',
		description: 'Une fiole de sirop de baies de sorbier. Elle réchauffe jusqu’aux orteils.',
		use: { label: 'Boire', heal: 4, target: 'one' },
	},
	fourrures: {
		id: 'fourrures',
		name: 'Capes de fourrure',
		description: 'De grosses capes de renard blanc pour tout le groupe. Le vent passe moins.',
	},
	poisson: {
		id: 'poisson',
		name: 'Poisson séché',
		description: 'Un chapelet de poissons du Lac Miroir, séchés au vent. Ça sent fort… et ça plaît à certains.',
	},
	'carte-nord': {
		id: 'carte-nord',
		name: 'Carte du Nord',
		description: 'La carte d’Ossian : Gué-Blanc, le Lac Miroir, Pierre-Givre, le col des Hurlevents… et tout en haut, une tour de sel.',
		trophy: true,
		icon: '🗺️',
	},
	medaille: {
		id: 'medaille',
		name: 'Médaille de la Reine',
		description: 'Une médaille d’argent prise dans la glace du lac : le visage souriant d’une reine, et une petite flamme gravée au dos.',
		trophy: true,
		icon: '🏅',
	},
	'cristal-bleu': {
		id: 'cristal-bleu',
		name: 'Cristal bleu',
		description: 'Un cristal de sel bleu, trouvé au cœur de la mine. Il brille comme le ciel avant l’aube.',
		trophy: true,
		icon: '💎',
	},
	'cristal-rose': {
		id: 'cristal-rose',
		name: 'Cristal rose',
		description: 'Le cadeau de Bourru : un cristal rose, tiède, comme un soleil couchant sur la neige.',
		trophy: true,
		icon: '💗',
	},
	'cristal-vert': {
		id: 'cristal-vert',
		name: 'Cristal vert',
		description: 'Donné par Mère Aurore : un cristal vert où dansent de petites lumières, comme une aurore enfermée.',
		trophy: true,
		icon: '💚',
	},
	'plume-bourru': {
		id: 'plume-bourru',
		name: 'Écharpe de Bourru',
		description: 'Une écharpe immense, tricotée en laine de nuage. Avec elle, le vent du col vous laisse passer.',
		trophy: true,
		icon: '🧣',
	},
	'carte-etoiles': {
		id: 'carte-etoiles',
		name: 'Carte des étoiles',
		description: 'La carte des Sonneurs de cor : en suivant ces trois constellations, on trouve le chemin du plateau des Aurores.',
		trophy: true,
		icon: '✨',
	},
	registre: {
		id: 'registre',
		name: 'Registre de Grisemine',
		description: 'Le livre de comptes de l’intendant : les prix des braises y sont truqués. La preuve qu’il profite du froid.',
		trophy: true,
		icon: '📕',
	},
	flamme: {
		id: 'flamme',
		name: 'Flamme de l’Aube',
		description: 'La vraie flamme de la Lanterne d’Aube, dans sa petite cage de cristal. Elle ne brûle pas : elle réchauffe le cœur.',
		trophy: true,
		icon: '🔥',
	},
	'coeur-aube': {
		id: 'coeur-aube',
		name: 'Cœur de l’Aube',
		description: 'La pierre dorée de Valombre, que la Dame Grise vous a confiée. Elle tiédit quand on approche de la flamme.',
	},
	lanterne: {
		id: 'lanterne',
		name: 'Lanterne de Tilo',
		description: 'La petite lanterne de corne de Tilo. Sa flamme ne vacille jamais, même dans le blizzard.',
	},
};

export const QUESTS: Record<string, Quest> = {
	'q-flamme': {
		id: 'q-flamme',
		title: 'La flamme de l’Aube',
		kind: 'principale',
		description: 'Remonter vers le Nord jusqu’à la Citadelle de Sel et rapporter la flamme volée à Valombre.',
		xp: 8,
	},
	'q-caravane': {
		id: 'q-caravane',
		title: 'Une place dans la caravane',
		kind: 'principale',
		description: 'Mère Halvarde ne prend personne sans un guide qui connaisse les cols. Il y en a un, au temple des cloches.',
		xp: 3,
	},
	'q-braises': {
		id: 'q-braises',
		title: 'Le voleur de braises',
		kind: 'secondaire',
		description: 'Chaque nuit, des braises disparaissent du camp. Qui les vole ? Trouvez des indices avant d’accuser quelqu’un.',
		xp: 4,
	},
	'q-chiot': {
		id: 'q-chiot',
		title: 'Le chiot perdu',
		kind: 'secondaire',
		description: 'Brindille, le plus petit des chiens de traîneau, s’est sauvé vers le lac. Nilla est inquiète.',
		xp: 3,
	},
	'q-gaspard': {
		id: 'q-gaspard',
		title: 'La dette de Gaspard',
		kind: 'secondaire',
		description: 'Gaspard doit de l’argent à Maître Saumure, le marchand de sel de Pierre-Givre. L’aider à se racheter ?',
		xp: 3,
	},
	'q-mine': {
		id: 'q-mine',
		title: 'La mine qui chante',
		kind: 'secondaire',
		description: 'Les pêcheurs de Pierre-Givre disent qu’on entend chanter au fond de la vieille mine de sel.',
		xp: 4,
	},
	'q-chanson': {
		id: 'q-chanson',
		title: 'La chanson du givre',
		kind: 'secondaire',
		description: 'Une comptine du Nord, pour « ne pas s’arrêter ». Nilla en connaît un couplet. Qui connaît les autres ?',
		xp: 4,
	},
};

/**
 * Trajets d'une zone à l'autre (docs/conventions.md : on ne change jamais de lieu sans le raconter).
 */
export const TRANSITIONS: Record<string, string> = {
	'gue-blanc>route': 'Les traîneaux s’ébranlent dans un concert de clochettes. Gué-Blanc rapetisse derrière vous, et devant, il n’y a plus que la neige.',
	'route>camp': 'Le soir tombe vite, dans le Nord. La caravane tourne en rond pour former un cercle, et en un rien de temps, un grand feu crépite au milieu.',
	'camp>abords-camp': 'Vous quittez la chaleur du grand feu. Après trois pas, le froid vous saute au visage.',
	'abords-camp>camp': 'Vous revenez vers le cercle des traîneaux, guidés par la lueur du grand feu. Quel bonheur, cette chaleur !',
	'camp>pierre-givre': 'À l’aube, la caravane repart. Toute la matinée, vous longez le lac gelé, jusqu’à un village perché sur des pilotis de bois : Pierre-Givre.',
	'pierre-givre>mine': 'Vous suivez la falaise de sel derrière le village. L’entrée de la vieille mine bâille, noire, entre deux rochers blancs.',
	'mine>pierre-givre': 'Vous ressortez de la mine en clignant des yeux. Le village de Pierre-Givre et ses lanternes vous attendent en bas.',
	'pierre-givre>col': 'La caravane vous laisse au pied de la montagne. Mère Halvarde vous serre dans ses bras à vous étouffer. Puis il n’y a plus que vous, Sven… et le col des Hurlevents.',
	'col>refuge': 'Au bout du col, une tour trapue sort de la neige, avec une fumée qui monte : le refuge des Sonneurs de cor.',
	'refuge>aurores': 'Au matin, vous suivez les étoiles de la carte. Le chemin monte jusqu’à un grand plateau blanc où le ciel est immense.',
	'aurores>salinbourg': 'Le traîneau à voile glisse des heures sur la neige, puis descend vers une ville toute blanche, au pied d’une montagne : Salinbourg. Tout en haut brille la Citadelle de Sel.',
	'salinbourg>citadelle': 'Vous grimpez l’escalier taillé dans le sel, marche après marche, jusqu’aux portes de la citadelle. Le vent siffle, la ville rapetisse en bas.',
	'citadelle>salinbourg': 'Vous redescendez le grand escalier de sel jusqu’à la ville.',
	'citadelle>retour': '',
};

/**
 * Les lieux physiques. Chaque lieu dit comment on y arrive : le jeu raconte toujours le déplacement.
 */
export const PLACES: Record<string, Place> = {
	/* ---- Chapitre 1 : Gué-Blanc ---- */
	'gue-route': { name: 'La route de Gué-Blanc' },
	'gue-place': {
		name: 'La place de Gué-Blanc',
		arrive: { '*': 'Vous revenez sur la petite place de Gué-Blanc, où la neige craque sous les bottes.' },
	},
	relais: {
		name: 'Le relais de la caravane',
		arrive: { '*': 'Vous poussez la porte du relais. Il y fait chaud, ça sent le cuir mouillé, la soupe et le chien.' },
		leave: { '*': 'Vous ressortez du relais dans le froid mordant.' },
	},
	marche: {
		name: 'Le marché aux fourrures',
		arrive: { '*': 'Vous traversez la place jusqu’aux étals du marché, couverts de fourrures, de bottes et de pots de braises.' },
	},
	temple: {
		name: 'Le temple des cloches',
		arrive: { '*': 'Vous montez jusqu’au petit temple de bois, tout en haut du village. Le vent fait tinter des dizaines de cloches.' },
		leave: { '*': 'Vous redescendez du temple, accompagnés par le chant des cloches.' },
	},
	/* ---- La route ---- */
	traineau: { name: 'Sur les traîneaux' },
	bouleaux: {
		name: 'La forêt des Bouleaux-Chantants',
		arrive: { '*': 'La caravane entre dans une forêt de bouleaux blancs. Le vent passe entre les troncs… et il chante.' },
	},
	lac: {
		name: 'Le Lac Miroir',
		arrive: { '*': 'La forêt s’ouvre sur un lac gelé, immense, lisse comme un miroir.' },
	},
	/* ---- Le camp ---- */
	feu: { name: 'Le grand feu du camp', arrive: { '*': 'Vous revenez au grand feu, au milieu du cercle des traîneaux.' } },
	'tente-halvarde': {
		name: 'La tente de Mère Halvarde',
		arrive: { '*': 'Vous soulevez la peau qui ferme la grande tente de Mère Halvarde.' },
		leave: { '*': 'Vous ressortez de la tente de la caravanière.' },
	},
	cuisine: {
		name: 'La tente de cuisine',
		arrive: { '*': 'Vous suivez l’odeur de soupe jusqu’à la tente de cuisine, où Torgal remue une marmite grande comme une baignoire.' },
		leave: { '*': 'Vous laissez Torgal à ses marmites.' },
	},
	chenil: {
		name: 'Les chiens de traîneau',
		arrive: { '*': 'Vous faites le tour des traîneaux jusqu’aux chiens, couchés en boule dans la neige, le museau sous la queue.' },
	},
	caisses: {
		name: 'Les caisses de sel',
		arrive: { '*': 'Vous vous faufilez entre les traîneaux chargés de grosses caisses de sel.' },
	},
	'tente-sven': {
		name: 'La tente du guide',
		arrive: { '*': 'Vous grattez à la toile de la petite tente du guide. Une voix douce vous dit d’entrer.' },
		leave: { '*': 'Vous laissez le vieux guide à son silence.' },
	},
	'bord-lac': {
		name: 'Le bord du lac, la nuit',
		arrive: { '*': 'Vous descendez jusqu’au bord du lac. La lune fait briller la glace comme de l’argent.' },
	},
	'nuit-blanche': { name: 'Dans la nuit blanche', arrive: { '*': 'Vous vous éloignez du lac et marchez droit vers le nord, dans la neige jusqu’aux genoux. La lueur du camp disparaît derrière vous.' } },
	/* ---- Pierre-Givre ---- */
	'pg-ponton': {
		name: 'Le grand ponton de Pierre-Givre',
		arrive: { '*': 'Vous revenez sur le grand ponton du village, où se balancent des lanternes de papier.' },
	},
	'pg-marche': {
		name: 'Le marché au troc',
		arrive: { '*': 'Vous longez le ponton jusqu’au marché au troc, où l’on échange tout contre tout.' },
	},
	'pg-saumure': {
		name: 'La maison de Maître Saumure',
		arrive: { '*': 'Vous frappez à la porte d’une maison de bois toute droite, aux volets bien alignés : celle de Maître Saumure.' },
		leave: { '*': 'Vous ressortez de chez le marchand.' },
	},
	'pg-fete': {
		name: 'La fête des lanternes',
		arrive: { '*': 'Vous rejoignez la foule au bout du ponton, où l’on prépare la fête des lanternes.' },
	},
	'pied-col': { name: 'Le pied du col' },
	/* ---- Chapitre 2 : le col ---- */
	'col-gorge': { name: 'L’entrée du col', arrive: { '*': 'Vous revenez à l’entrée du col, là où les trois chemins se séparent. Le vent hurle de plus belle.' } },
	pont: { name: 'Le pont de glace', arrive: { '*': 'Vous avancez jusqu’au bord du gouffre, là où commence le pont de glace.' } },
	grotte: { name: 'La grotte des échos', arrive: { '*': 'Vous entrez dans la grotte. Le vent se tait d’un coup derrière vous.' } },
	'grotte-fond': { name: 'Le fond de la grotte', arrive: { '*': 'Vous passez la porte de glace fendue et entrez dans une petite salle bleue.' } },
	'sentier-chiens': { name: 'Le sentier des chiens', arrive: { '*': 'Vous suivez Brindille sur la petite piste, entre les rochers, à l’abri du vent.' } },
	'col-haut': { name: 'Le haut du col', arrive: { '*': 'Le chemin continue de grimper entre deux murs de glace.' } },
	crete: { name: 'La crête de Bourru', arrive: { '*': 'Vous arrivez sur la crête, là où le géant garde le passage.' } },
	sommet: { name: 'Le sommet du col', arrive: { '*': 'Vous grimpez les derniers mètres jusqu’au sommet du col.' } },
	'refuge-salle': { name: 'La grande salle du refuge', arrive: { '*': 'Vous redescendez dans la grande salle ronde du refuge, où ronfle la cheminée.' } },
	'refuge-tour': { name: 'La tour des cors', arrive: { '*': 'Vous grimpez l’escalier en colimaçon jusqu’en haut de la tour, où le vent fait chanter les cors.' } },
	/* ---- Chapitre 3 : le plateau, Salinbourg, la citadelle ---- */
	plateau: { name: 'Le plateau des Aurores', arrive: { '*': 'Vous ressortez sur le plateau immense, sous le grand ciel.' } },
	observatoire: { name: 'L’observatoire de Mère Aurore', arrive: { '*': 'Vous poussez la porte ronde de l’observatoire. Ça sent le thé et le cuivre.' }, leave: { '*': 'Vous ressortez de l’observatoire.' } },
	voile: { name: 'Le traîneau à voile', arrive: { '*': 'Vous grimpez sur le traîneau à voile de Mère Aurore.' } },
	'sb-place': { name: 'La grand-place de Salinbourg', arrive: { '*': 'Vous revenez sur la grand-place de Salinbourg, où tout brille de sel.' } },
	'sb-comptoir': { name: 'Le comptoir des braises', arrive: { '*': 'Vous rejoignez la file d’attente devant le comptoir des braises.' } },
	'sb-hareng': { name: 'L’auberge du Hareng Gelé', arrive: { '*': 'Vous poussez la porte de l’auberge du Hareng Gelé. Il n’y fait pas beaucoup plus chaud que dehors.' }, leave: { '*': 'Vous ressortez de l’auberge.' } },
	'sb-caserne': { name: 'La caserne de la garde', arrive: { '*': 'Vous entrez dans la caserne, une grande salle aux murs de sel.' }, leave: { '*': 'Vous ressortez de la caserne.' } },
	'sb-palais': { name: 'Le palais de l’intendant', arrive: { '*': 'Vous traversez la ville jusqu’au palais de l’intendant, aux volets dorés.' } },
	'sb-bureau': { name: 'Le bureau de Grisemine' },
	'sb-souffleurs': { name: 'Le quartier des souffleurs', arrive: { '*': 'Vous descendez dans le quartier des souffleurs de sel, où chantent de petits fours.' } },
	'sb-fontaine': { name: 'La fontaine gelée', arrive: { '*': 'Vous suivez une ruelle jusqu’à une petite place, où se dresse une fontaine gelée.' } },
	'sb-escalier': { name: 'Le pied du grand escalier', arrive: { '*': 'Vous montez jusqu’au pied du grand escalier de sel qui mène à la citadelle.' } },
	'cit-porte': { name: 'La grande porte de la citadelle', arrive: { '*': 'Vous voilà devant la grande porte de la citadelle.' } },
	'cit-cuisines': { name: 'Les cuisines du Roi', arrive: { '*': 'Vous longez la muraille jusqu’à une petite porte de bois, cachée derrière un tas de neige.' } },
	'cit-couloir': { name: 'Le couloir des Gardiens', arrive: { '*': 'Vous entrez dans un long couloir blanc.' } },
	'cit-jouets': { name: 'La salle des jouets', arrive: { '*': 'Au bout du couloir, une porte s’ouvre sur une grande salle.' } },
	'cit-hall': { name: 'Le grand hall', arrive: { '*': 'Vous revenez dans le grand hall rond, au cœur du château.' } },
	'cit-biblio': { name: 'La bibliothèque de givre', arrive: { '*': 'Vous entrez dans la bibliothèque. Une lumière bleutée tombe des fenêtres givrées.' } },
	'cit-serre': { name: 'La serre de la Reine', arrive: { '*': 'Vous poussez la porte de verre de la serre. Elle tinte comme une clochette.' } },
	'cit-tour': { name: 'La tour du Roi', arrive: { '*': 'Vous montez l’escalier en colimaçon, marche après marche, jusqu’en haut de la plus haute tour.' }, leave: { '*': 'Vous redescendez l’escalier de la tour.' } },
	'retour-route': { name: 'Le chemin du retour' },
	'retour-sanctuaire': { name: 'Le Sanctuaire de l’Aube', arrive: { '*': 'Quelques jours plus tard, vous voilà de retour à Valombre. Vous traversez le Bois-Noir jusqu’aux marches du Sanctuaire de l’Aube.' } },
	/* ---- La mine ---- */
	'mine-entree': { name: 'L’entrée de la mine' },
	'mine-galerie': {
		name: 'Les galeries de sel',
		arrive: { '*': 'Vous avancez dans les galeries. Les murs de sel brillent à la lueur de la lanterne.' },
	},
	'mine-coeur': {
		name: 'La salle du chant',
		arrive: { '*': 'La galerie débouche sur une grande salle ronde, hérissée de cristaux qui chantent doucement.' },
	},
};

export const ZONES: Record<string, Zone> = {
	'gue-blanc': { id: 'gue-blanc', name: 'Gué-Blanc' },
	route: { id: 'route', name: 'La route du Nord' },
	camp: { id: 'camp', name: 'Le camp de la caravane' },
	'abords-camp': { id: 'abords-camp', name: 'Autour du camp', leash: 1, leashUntil: 'nuit-finie', recalls: ['rappel-corne', 'rappel-blizzard'] },
	'pierre-givre': { id: 'pierre-givre', name: 'Pierre-Givre' },
	mine: { id: 'mine', name: 'La mine de sel' },
	col: { id: 'col', name: 'Le col des Hurlevents' },
	refuge: { id: 'refuge', name: 'Le refuge des Sonneurs' },
	aurores: { id: 'aurores', name: 'Le plateau des Aurores' },
	salinbourg: { id: 'salinbourg', name: 'Salinbourg' },
	citadelle: { id: 'citadelle', name: 'La Citadelle de Sel' },
	retour: { id: 'retour', name: 'Le retour à Valombre' },
};

export const CHAPTERS = [
	{ n: 1, title: 'La caravane de sel' },
	{ n: 2, title: 'Le col des Hurlevents' },
	{ n: 3, title: 'Salinbourg et la Citadelle' },
];
