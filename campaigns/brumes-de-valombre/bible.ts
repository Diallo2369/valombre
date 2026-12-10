import type { Campaign, Item, Npc, Place, Quest, Zone } from '@/engine/types';

/**
 * BIBLE DE LA CAMPAGNE « Les Brumes de Valombre »
 *
 * L'univers — Valombre est une vallée encaissée entre des montagnes de schiste.
 * Autrefois, la Lanterne d'Aube brillait au sanctuaire du Bois-Noir et tenait la brume
 * (« la Grise ») au fond des ravins. Depuis des siècles, sa flamme a disparu : seul
 * son Cœur, une pierre dorée, y luisait encore. Il y a sept nuits, Gaspard le colporteur
 * a ramassé cette « jolie pierre » pour la vendre. Depuis, la Grise monte chaque soir.
 * La Dame Grise, gardienne du sanctuaire, n'est pas méchante : privée de lumière,
 * elle s'endort et ses feux-follets attirent les enfants pour qu'ils lui tiennent
 * compagnie dans son rêve. Lisette, 10 ans, la fille du meunier, en a suivi un ce soir.
 *
 * Le ton — sombre comme un conte de veillée, jamais cruel. Personne ne meurt.
 * Les monstres ont toujours une raison d'agir et peuvent souvent être apaisés.
 *
 * Structure —
 *   Chapitre 1 (Combeloup, l'auberge du Chaudron Fêlé) : pivot = la salle commune.
 *     On explore librement auberge, cour, village, lisière. Une « laisse » ramène le groupe
 *     à l'auberge (tempête, loups, cloche de Berthe, sergent Brac) s'il s'éloigne trop.
 *     Il faut 2 pistes sur Lisette (LEADS, indices du journal) pour pouvoir partir. Missions du tableau.
 *     Façon escape game (docs/mecaniques-aventure.md) : le sac de départ (corde, briquet, pain)
 *     ne sert que si l'on y pense ; chaque classe a son talent hors combat, jamais indispensable ;
 *     la chambre de Lisette se fouille (dans le noir sans lumière) ; la pierre du puits chante
 *     une berceuse à reproduire (le barde l'entend au ralenti) ; Gaspard tient échoppe (la pierre
 *     dorée coûte cher) ; le tableau des missions de l'auberge paie toujours (poulailler, vaisselle).
 *     Les indices du journal ouvrent des conversations ailleurs (Tilo, Ossian, Brac).
 *   Chapitre 2 (le Bois-Noir) : plusieurs chemins, un gué-énigme, une clairière, le Loup de Cendre.
 *   Chapitre 3 (le Sanctuaire) : rendre le Cœur, réveiller Lisette, retour et fête.
 *   Fin : débloque la campagne 2 « La Lanterne d'Aube ».
 *
 * Filets de sécurité (retour au scénario principal) —
 *   - Si le groupe n'a pas récupéré le Cœur au chapitre 1, Gaspard s'enfuit dans la nuit
 *     avec lui et se fait capturer par les brumelins : on le sauve au chapitre 2.
 *   - Une défaite en combat ramène à l'auberge (chap. 1) ou à l'orée (chap. 2), jamais de fin brutale.
 */

export const NPCS: Record<string, Npc> = {
	narrateur: {
		id: 'narrateur',
		name: 'Le Conteur',
		role: 'Voix du maître du jeu',
		color: '#d9c9a3',
		voice: { pitch: 0.95, rate: 0.95, gender: 'm' },
		casting:
			'Vieillard de 85 à 90 ans, vieux magicien sage et bienveillant : voix basse, profonde, éraillée et usée par les années, timbre rocailleux, souffle audible entre les phrases, très légère fragilité dans la voix, mais chaude et rassurante. Lecture fluide et naturelle, comme un grand-père qui raconte une histoire qu’il connaît par cœur : phrasé régulier, calme, sans emphase ni effets théâtraux, sans déclamer. Une pointe de malice et de mystère dans la voix. Français de France neutre, enregistrement intime, proche du micro.',
	},
	berthe: {
		id: 'berthe',
		name: 'Berthe Mâchefer',
		role: 'Aubergiste du Chaudron Fêlé',
		color: '#e08a3c',
		voice: { pitch: 0.8, rate: 1.02, gender: 'f' },
		casting:
			'Femme d’une cinquantaine d’années, voix ronde et puissante d’aubergiste habituée à couvrir le bruit d’une salle. Franche, maternelle, bourrue en surface. Léger accent rocailleux du Massif central. Rit facilement, mais l’inquiétude pour Lisette affleure.',
		portrait: 'portrait-berthe',
	},
	tilo: {
		id: 'tilo',
		name: 'Tilo',
		role: 'Garçon d’écurie, meilleur ami de Lisette',
		color: '#8fc0e8',
		voice: { pitch: 1.55, rate: 1.1, gender: 'm' },
		casting:
			'Garçon de 11 ans, voix claire et vive, un peu essoufflée. Il parle vite quand il a peur ou qu’il est excité, se reprend, hésite. Sincère, courageux malgré lui. Pas de voix d’adulte imitant un enfant : une vraie voix juvénile.',
		portrait: 'portrait-tilo',
	},
	ossian: {
		id: 'ossian',
		name: 'Ossian',
		role: 'Vieux cartographe aveugle',
		color: '#b7a6d9',
		voice: { pitch: 0.6, rate: 0.82, gender: 'm' },
		casting:
			'Vieil homme de 80 ans, voix basse, lente et rêveuse, un peu chevrotante. Il cherche ses mots comme on cherche un chemin dans le noir, avec une grande douceur. Petit rire sec de temps en temps. Sagesse tranquille.',
		portrait: 'portrait-ossian',
	},
	aubin: {
		id: 'aubin',
		name: 'Aubin',
		role: 'Le meunier, père de Lisette',
		color: '#c9b27c',
		voice: { pitch: 0.9, rate: 1.08, gender: 'm' },
		casting:
			'Homme de 40 ans, meunier, voix solide mais brisée par l’angoisse : il parle vite, la gorge serrée, au bord des larmes sans y tomber. Accent rural léger. Dans les dernières scènes, soulagement et gratitude débordante.',
		portrait: 'portrait-aubin',
	},
	gaspard: {
		id: 'gaspard',
		name: 'Gaspard Belle-Langue',
		role: 'Colporteur bavard',
		color: '#d6c14a',
		voice: { pitch: 1.15, rate: 1.22, gender: 'm' },
		casting:
			'Homme de 45 ans, colporteur bavard et théâtral, voix légère et chantante de bonimenteur de foire. Débit rapide, emphase sur les grands mots, un brin de mauvaise foi. Quand il est pris en faute, il bafouille et sa voix monte d’un ton.',
		portrait: 'portrait-gaspard',
	},
	corvine: {
		id: 'corvine',
		name: 'Dame Corvine',
		role: 'Herboriste de la lisière',
		color: '#7fb38a',
		voice: { pitch: 1.2, rate: 0.86, gender: 'f' },
		casting:
			'Femme âgée de 70 ans, herboriste, voix fine et un peu craquelée, débit lent, chuchotements et petites pauses mystérieuses. Malicieuse plutôt qu’inquiétante ; elle aime faire durer le suspense. Ricanement doux de vieille sorcière bienveillante.',
		portrait: 'portrait-corvine',
	},
	brac: {
		id: 'brac',
		name: 'Sergent Brac',
		role: 'Garde du village',
		color: '#a8b0bd',
		voice: { pitch: 0.65, rate: 0.95, gender: 'm' },
		casting:
			'Homme de 50 ans, garde du village, voix grave et sèche, phrases courtes, ton d’ancien soldat qui donne des ordres. Bourru, mais on sent qu’il a bon cœur. Aucune agressivité réelle.',
		portrait: 'portrait-brac',
	},
	pff: {
		id: 'pff',
		name: 'Pff',
		role: 'Petit brumelin perdu',
		color: '#bcd3e0',
		voice: { pitch: 1.95, rate: 1.3, gender: 'm' },
		casting:
			'Petite créature de brume de la taille d’un chaton : voix très aiguë, minuscule, soufflée, comme un murmure qui pétille. Parle en phrases courtes et naïves, avec de petits « pff » de vapeur. Adorable, jamais strident ; prévoir un léger effet de souffle ou de réverbération aérienne.',
		portrait: 'portrait-pff',
	},
	heron: {
		id: 'heron',
		name: 'L’Esprit du Héron',
		role: 'Gardien du gué',
		color: '#9ec9c4',
		voice: { pitch: 0.7, rate: 0.78, gender: 'f' },
		casting:
			'Esprit ancien du gué, voix féminine grave, très lente, calme comme l’eau qui dort. Légère réverbération, comme si la voix venait de la rivière. Solennelle mais bienveillante ; elle pose ses énigmes avec patience.',
		portrait: 'portrait-heron',
	},
	'dame-grise': {
		id: 'dame-grise',
		name: 'La Dame Grise',
		role: 'Gardienne endormie du sanctuaire',
		color: '#cfd6e6',
		voice: { pitch: 0.85, rate: 0.72, gender: 'f' },
		casting:
			'Gardienne du sanctuaire, voix féminine profonde et lointaine, presque un souffle, avec beaucoup d’écho. Fatiguée d’un sommeil de plusieurs siècles, puis de plus en plus claire et chaleureuse en se réveillant. Majestueuse, triste puis apaisée, jamais menaçante.',
		portrait: 'portrait-dame-grise',
	},
	lisette: {
		id: 'lisette',
		name: 'Lisette',
		role: 'Fille du meunier, 10 ans',
		color: '#e88f8f',
		voice: { pitch: 1.65, rate: 1.05, gender: 'f' },
		casting:
			'Fille de 10 ans, voix douce et claire. D’abord ensommeillée et perdue (à moitié dans un rêve), puis soulagée, puis pleine d’entrain. Spontanée, polie, un peu fière d’avoir vu des choses extraordinaires. Une vraie voix d’enfant.',
		portrait: 'portrait-lisette',
	},
};

/** Le poème des veilleurs, cloué derrière la tête du lit de la chambre : il mène au puits (et égare vers le moulin). */
export const POEME_STROPHES = [
	'Quand la Grise descend sur la vallée\nEt que meurent les lanternes du soir,\nCe que les veilleurs ont su garder,\nL’eau le cache, tout au fond du noir.',
	'Cherche la pierre taillée en rond,\nCherche la roue qui grince dans le vent,\nCherche l’eau qui chante sa chanson\nPour qui sait l’écouter, patiemment.',
	'Mais là-dessous, la chanson s’affole :\nElle court comme le fleuve en crue.\nIl faut la musique qui la console,\nCelle que la Dame a perdue.',
	'Et l’eau qui court ne garde rien :\nElle passe, et file sans un regard.\nSeule l’eau qui dort se souvient,\nLà où la lune se mire, le soir.',
	'Descends sans peur où le jour se retire,\nCompte les pierres, une à une, en bas :\nCe que la brume ne sait pas lire,\nUne main de veilleur l’a mis là.',
];
const POEME_VEILLEURS = `Aux veilleurs qui viendront\n\n${POEME_STROPHES.join('\n\n')}`;

export const ITEMS: Record<string, Item> = {
	potion: {
		id: 'potion',
		name: 'Potion de soin',
		description: 'Une fiole de sirop de sureau. Elle sent l’été.',
		use: { label: 'Boire', heal: 3, target: 'one' },
		icon: '🧪',
	},
	corde: { id: 'corde', name: 'Corde', description: 'Vingt pas de bonne corde de chanvre, enroulée au fond du sac.', icon: '🪢' },
	briquet: { id: 'briquet', name: 'Briquet', description: 'Un briquet d’amadou et de silex. Une étincelle, et la flamme est là.', icon: '🔥' },
	pain: { id: 'pain', name: 'Bout de pain', description: 'Un quignon un peu rassis, gardé pour la route. Ça peut toujours faire plaisir à quelqu’un.', icon: '🍞' },
	lard: {
		id: 'lard',
		name: 'Lard fumé de Berthe',
		description: 'Un gros morceau de lard fumé, pendu près de la cheminée. L’odeur fait saliver… et pas que les humains.',
		icon: '🥓',
	},
	saucisse: {
		id: 'saucisse',
		name: 'Saucisse fumée de Berthe',
		description: 'Énorme, odorante, irrésistible. Pour les humains… et peut-être pour d’autres.',
		icon: '🌭',
	},
	lanterne: {
		id: 'lanterne',
		name: 'Lanterne de Tilo',
		description: 'Une petite lanterne de corne. Sa flamme ne vacille pas dans la brume.',
		trophy: true,
		icon: '🏮',
	},
	minuit: { id: 'minuit', name: 'Minuit (le chat)', description: 'Un chat noir aux yeux d’or. Il ronronne dans le sac.', icon: '🐈‍⬛' },
	'herbes-veille': {
		id: 'herbes-veille',
		name: 'Herbes de veille',
		description: 'Un sachet de menthe sauvage et d’ortie. Qui le respire ne peut pas s’endormir.',
		trophy: true,
		icon: '🌿',
	},
	'fragment-carte': {
		id: 'fragment-carte',
		name: 'Fragment de carte',
		description: 'Un morceau de vieille carte en cuir huilé, trouvé au fond du puits.',
		trophy: true,
		icon: '🗺️',
	},
	'carte-ossian': {
		id: 'carte-ossian',
		name: 'Carte d’Ossian',
		description: 'Le fragment complété de mémoire par Ossian : un sentier caché mène au gué.',
		trophy: true,
		icon: '🗺️',
	},
	'piece-ancienne': {
		id: 'piece-ancienne',
		name: 'Pièce à la lanterne',
		description: 'Une pièce très ancienne frappée d’une lanterne entourée de rayons.',
		trophy: true,
		icon: '🪙',
	},
	amulette: {
		id: 'amulette',
		name: 'Amulette « anti-brume »',
		description: 'Gaspard jure qu’elle éloigne la Grise. Un pendentif doré au bout d’une ficelle… drôlement léger. À examiner de près ?',
		icon: '📿',
	},
	'plume-heron': {
		id: 'plume-heron',
		name: 'Plume du Héron',
		description: 'Une plume argentée. Quand on souffle dessus, le vent se lève.',
		trophy: true,
		icon: '🪶',
	},
	'coeur-aube': {
		id: 'coeur-aube',
		name: 'Cœur de l’Aube',
		description: 'Une pierre dorée, tiède comme une main. Elle bat très doucement.',
		trophy: true,
		icon: '💛',
	},
	'parchemin-veilleurs': {
		id: 'parchemin-veilleurs',
		name: 'Le codex runique des veilleurs',
		description: 'Le codex des veilleurs, trouvé dans la niche du puits. Les grandes runes, chacune avec son sens, et leur alphabet.',
		trophy: true,
		icon: 'scroll',
		image: 'parchemin-veilleurs',
	},
	'boite-musique': {
		id: 'boite-musique',
		name: 'La boîte à musique',
		description: 'Une boîte très ancienne, vendue cher par Gaspard. Sur le couvercle, une petite lanterne entourée de rayons. Ouverte, elle joue une berceuse, lente et douce.',
		trophy: true,
		icon: 'musicbox',
	},
	'poeme-veilleurs': {
		id: 'poeme-veilleurs',
		name: 'Le poème des veilleurs',
		description: POEME_VEILLEURS,
		icon: 'scroll',
	},
	'carte-veilleurs': {
		id: 'carte-veilleurs',
		name: 'La carte des veilleurs',
		description: 'Trouvée sur la table de la crypte, sous la cave. Le Bois-Noir gravé en relief, tel que les veilleurs le parcouraient, avec ses repères. Au milieu du bois, une petite lanterne. Personne d’autre ne sait que vous l’avez.',
		trophy: true,
		icon: 'map',
	},
	'echarpe-rouge': {
		id: 'echarpe-rouge',
		name: 'Écharpe rouge de Lisette',
		description: 'Accrochée à une ronce. Elle garde un peu de poussière bleue.',
		icon: '🧣',
	},
};

/** Les pistes sur Lisette (indices du journal) : il en faut 2 pour partir au chapitre 2. Les autres indices ouvrent des conversations. */
export const LEADS = ['lumiere-bleue', 'legende', 'pierre-gaspard', 'pff', 'vision'];

/**
 * Chaque étape dit un BUT, jamais la solution : le journal et le bandeau 🎯 disent quoi faire, les joueurs trouvent comment.
 */
export const QUESTS: Record<string, Quest> = {
	'q-lisette': {
		id: 'q-lisette',
		title: 'Où est Lisette ?',
		kind: 'principale',
		description: 'La fille du meunier a disparu dans la brume. Elle a des nattes brunes et une écharpe rouge.',
		xp: 6,
		steps: [
			{ text: 'Trouver des pistes sur Lisette, à Combeloup : interroger les gens, fouiller, écouter', count: { clues: LEADS, need: 2 } },
			{ text: 'Partir à sa recherche dans le Bois-Noir : tout le monde attend dans la salle commune', done: [{ visited: 'depart' }] },
			{ text: 'Trouver le sanctuaire, au cœur du Bois-Noir', if: [{ visited: 'depart' }], done: [{ visited: 'sanctuaire' }] },
			{ text: 'Réveiller Lisette', if: [{ visited: 'sanctuaire' }], done: [{ quest: 'q-lisette', status: 'done' }] },
		],
	},
	// Le « ? » du vieux mur, sans le parchemin : la quête s'ouvre, et dit seulement où chercher.
	'q-alphabet': {
		id: 'q-alphabet',
		title: 'L’alphabet oublié',
		kind: 'secondaire',
		description: 'Les runes du vieux mur de la cave parlent une langue oubliée. Les anciens disaient que les veilleurs écrivaient leurs secrets là où ils dormaient.',
		xp: 2,
		steps: [
			{ text: 'Chercher là où dormaient les veilleurs : une chambre, à l’étage ?', done: [{ any: [{ item: 'poeme-veilleurs' }, { item: 'parchemin-veilleurs' }] }] },
			{ text: 'Trouver ce que cache le poème des veilleurs', if: [{ item: 'poeme-veilleurs' }], done: [{ item: 'parchemin-veilleurs' }] },
			{ text: 'Ouvrir le vieux mur de la cave', if: [{ item: 'parchemin-veilleurs' }], done: [{ flag: 'crypte-ouverte' }] },
		],
	},
	// Le « ? » du puits, sans la boîte : la berceuse court, folle ; il faut la musique que la Dame a perdue.
	'q-boite': {
		id: 'q-boite',
		title: 'La musique perdue',
		kind: 'secondaire',
		description: 'Au fond du puits, la berceuse court, folle comme un fleuve en crue. Seule la musique que la Dame a perdue saura la calmer.',
		xp: 2,
		steps: [
			{ text: 'Trouver la musique que la Dame a perdue : qui, à Combeloup, vend des choses venues de loin ?', done: [{ item: 'boite-musique' }] },
			{ text: 'Calmer la berceuse du puits', if: [{ item: 'boite-musique' }], done: [{ flag: 'puits-fini' }] },
		],
	},
	'q-coeur': {
		id: 'q-coeur',
		title: 'Le Cœur de l’Aube',
		kind: 'principale',
		description: 'Une pierre dorée, le Cœur de l’Aube, a été prise au sanctuaire. Tant qu’elle n’y est pas, la Grise monte.',
		xp: 6,
		steps: [
			{ text: 'Découvrir qui a pris la pierre du sanctuaire', done: [{ any: [{ clue: 'pierre-gaspard' }, { clue: 'coffret' }, { item: 'coeur-aube' }] }] },
			{ text: 'Récupérer la pierre dorée', done: [{ any: [{ item: 'coeur-aube' }, { visited: 'coeur-rendu' }] }] },
			{ text: 'La rendre à la Dame Grise, au sanctuaire', done: [{ visited: 'coeur-rendu' }] },
		],
	},
	'q-cave': {
		id: 'q-cave',
		title: 'La cave qui grince',
		kind: 'secondaire',
		description: 'Quelque chose effraie les rats de la cave de Berthe, qui envahissent la cuisine.',
		xp: 3,
		giver: 'berthe',
		reward: 4,
		// Confiée en punition (le lard chipé) : Berthe ne paiera pas… sauf si l'on se fait ami de Pff.
		rewardLost: { flag: 'cave-penitence', text: 'le lard chipé' },
		steps: [{ text: 'Descendre à la cave, par la cuisine, et découvrir ce qui fait peur aux rats', done: [{ flag: 'cave-finie' }] }],
	},
	'q-minuit': {
		id: 'q-minuit',
		title: 'Le chat de Dame Corvine',
		kind: 'secondaire',
		description: 'Minuit, le chat noir de l’herboriste, n’est pas rentré depuis que la brume est montée.',
		xp: 3,
		giver: 'corvine',
		reward: 4,
		steps: [
			{ text: 'Trouver Minuit, le chat noir aux yeux d’or', done: [{ any: [{ item: 'minuit' }, { flag: 'minuit-rendu' }] }] },
			{ text: 'Le ramener à Dame Corvine, dans sa hutte de la lisière', if: [{ any: [{ item: 'minuit' }, { flag: 'minuit-rendu' }] }], done: [{ flag: 'minuit-rendu' }] },
		],
	},
	'q-puits': {
		id: 'q-puits',
		title: 'Le puits qui chante',
		kind: 'secondaire',
		description: 'Une berceuse monte du vieux puits de la place. Une voix de femme, triste et douce.',
		xp: 3,
		steps: [
			{ text: 'Trouver un moyen de descendre au fond du vieux puits', done: [{ visited: 'fond-puits' }] },
			{ text: 'Découvrir d’où vient la berceuse', if: [{ visited: 'fond-puits' }], done: [{ flag: 'puits-fini' }] },
		],
	},
	'q-gaspard': {
		id: 'q-gaspard',
		title: 'Les amulettes de Gaspard',
		kind: 'secondaire',
		description: 'Les « amulettes anti-brume » du colporteur sont des cailloux peints. Et s’il cachait autre chose ?',
		xp: 2,
		steps: [{ text: 'Faire avouer Gaspard', done: [{ any: [{ flag: 'gaspard-avoue' }, { flag: 'gaspard-sauve' }] }] }],
	},
	'q-heron': {
		id: 'q-heron',
		title: 'L’énigme du gué',
		kind: 'secondaire',
		description: 'L’Esprit du Héron ne laisse passer que ceux qui résolvent son énigme.',
		xp: 2,
		steps: [{ text: 'Répondre à l’énigme du Héron', done: [{ quest: 'q-heron', status: 'done' }] }],
	},
	'q-poulailler': {
		id: 'q-poulailler',
		title: 'Les voleurs d’œufs',
		kind: 'secondaire',
		description: 'Des brumelins volent les œufs de Berthe toutes les nuits. Ils reviennent toujours : on peut les chasser encore et encore.',
		xp: 1,
		giver: 'berthe',
		reward: 5,
		repeatable: true,
		steps: [{ text: 'Chasser les brumelins du poulailler, derrière l’écurie', done: [{ quest: 'q-poulailler', status: 'done' }] }],
	},
};

/** Le sac de départ : rien n'est proposé tout prêt, il faut penser à s'en servir (le puits, la chambre noire, Pff). */
export const START_ITEMS: Campaign['startItems'] = { corde: 1, briquet: 1, pain: 1 };

/** Les indices notés dans le journal. Certains ouvrent une conversation ailleurs (condition `clue`). */
export const JOURNAL_CLUES: Campaign['clues'] = {
	'lumiere-bleue': { title: 'La lumière bleue', text: 'Lisette a suivi une petite lumière bleue, un feu-follet, jusqu’à la lisière du Bois-Noir.' },
	'lettre-lisette': {
		title: 'Le mot de Lisette',
		text: 'Sous son oreiller : « Tilo, ce soir je suis la lumière bleue. Ne dis rien à personne, promis ! »',
		then: { text: 'Tilo, le garçon d’écurie, en sait plus qu’il ne le dit.', done: [{ visited: 'tilo-raconte' }] },
	},
	'dessin-lisette': {
		title: 'Le dessin de Lisette',
		text: 'Une grande dame grise qui pleure, une lanterne vide, et écrit en gros : « Ossian dit qu’elle est triste. »',
		then: { text: 'Qu’est-ce qu’Ossian a bien pu raconter à Lisette ?', done: [{ visited: 'ossian-dessin' }] },
	},
	legende: { title: 'La Lanterne d’Aube', text: 'Au sanctuaire du Bois-Noir, la Dame Grise veillait sur le Cœur de l’Aube. Si la Grise monte, c’est que quelqu’un a touché au Cœur.' },
	coffret: {
		title: 'Le coffret de Gaspard',
		text: 'Sous la bâche de sa roulotte, Gaspard cache un coffret cadenassé d’où sort une lumière dorée, qui bat comme un cœur.',
		then: {
			text: 'Un sergent qui n’aime pas les voleurs aimerait sûrement savoir ça… à moins d’ouvrir ce coffret soi-même.',
			done: [{ any: [{ visited: 'brac-gaspard' }, { flag: 'gaspard-avoue' }, { item: 'coeur-aube' }, { visited: 'coeur-rendu' }] }],
		},
	},
	'pierre-gaspard': {
		title: 'La pierre de Gaspard',
		text: 'Il y a sept jours, Gaspard a ramassé une pierre qui brillait sur un autel, dans des ruines du Bois-Noir. Le jour où la Grise a commencé à monter.',
		then: {
			text: 'Un sergent qui n’aime pas les voleurs aimerait sûrement savoir ça.',
			done: [{ any: [{ visited: 'brac-gaspard' }, { flag: 'gaspard-avoue' }, { item: 'coeur-aube' }, { visited: 'coeur-rendu' }] }],
		},
	},
	pff: {
		title: 'Ce que dit Pff',
		text: 'Quelqu’un a volé la pierre qui brille de la Dame Grise. Pff connaît un chemin secret sous les racines.',
		then: { text: 'Dans le Bois-Noir, Pff saura montrer son chemin.', done: [{ any: [{ visited: 'terriers' }, { visited: 'sanctuaire' }] }] },
	},
	berceuse: {
		title: 'Les mots de la berceuse',
		text: '« Dors, petite… je ne serai plus seule… » La Dame Grise chante pour ne pas rester seule.',
		then: { text: 'Une chanson qu’on connaît par cœur, on peut la chanter avec quelqu’un…', done: [{ visited: 'autel' }] },
	},
	vision: { title: 'La vision du puits', text: 'Lisette dort dans un temple blanc, au cœur du Bois-Noir, gardée par un grand loup de cendre.' },
	'loup-maison': {
		title: 'Le Loup de Cendre',
		text: 'Selon Corvine, il garde, il ne hait pas, et il aime ce qui sent bon la maison et le foyer.',
		then: { text: 'Devant le Loup, se souvenir de ce qui sent bon la maison.', done: [{ any: [{ flag: 'loup-ami' }, { flag: 'louveteau' }] }] },
	},
};


/**
 * Trajets d'une zone à l'autre : on ne change jamais de lieu sans le raconter (voir docs/conventions.md).
 * Chaque phrase situe le groupe dans l'espace et dans l'ambiance (la nuit, la pluie, la Grise).
 */
export const TRANSITIONS: Record<string, string> = {
	'auberge>abords': 'Vous poussez la lourde porte de l’auberge et sortez dans la nuit. Le froid vous pique les joues.',
	'auberge>village': 'Vous quittez la chaleur de l’auberge. Dehors, il pleut toujours, et la Grise étouffe tous les bruits. Vous descendez vers la place du village.',
	'auberge>lisiere': 'Vous sortez dans la nuit et filez vers la forêt, à travers le village endormi.',
	'abords>auberge': 'Vous traversez la cour sous la pluie et rentrez dans l’auberge. Quelle douceur, après le froid du dehors !',
	'abords>village': 'Vous quittez la cour et descendez le chemin pavé jusqu’au village, noyé dans la Grise.',
	'abords>lisiere': 'Vous traversez le village endormi et suivez le chemin de terre jusqu’à la lisière.',
	'village>auberge': 'Vous remontez vers l’auberge, le col relevé. Quand la porte se referme derrière vous, l’odeur de la soupe vous fait du bien.',
	'village>abords': 'Vous remontez le chemin jusqu’à l’auberge et entrez dans la cour.',
	'village>lisiere': 'Vous laissez les dernières maisons derrière vous et suivez le chemin de terre, de plus en plus étroit.',
	'lisiere>village': 'Vous quittez l’ombre des arbres et revenez vers le village. Les premières maisons sortent de la brume, une à une.',
	'lisiere>auberge': 'Vous tournez le dos aux arbres noirs et rentrez à l’auberge à grands pas, sans regarder derrière vous.',
	'lisiere>abords': 'Vous revenez sur vos pas à travers le village endormi, jusqu’à la cour de l’auberge.',
};

/**
 * Lieux physiques du chapitre 1. On ne passe jamais d'un lieu à l'autre sans le raconter :
 * sortie (selon la destination), trajet entre zones (TRANSITIONS), arrivée (selon la provenance).
 * '' = rien à dire pour ce passage (la scène ou le choix le raconte déjà).
 */
export const PLACES: Record<string, Place> = {
	route: { name: 'La route de Combeloup' },
	porte: { name: 'La porte de l’auberge', arrive: { '*': 'Vous grimpez la colline à grands pas, la pluie dans le dos, jusqu’à la porte de l’auberge.' } },
	'salle-commune': { name: 'La salle commune' },
	cuisine: {
		name: 'La cuisine',
		arrive: { cave: '', '*': 'Vous poussez la porte battante de la cuisine. Une bouffée de chaleur et de vapeur vous accueille.' },
		leave: { cave: '', '>': '', '*': 'Vous ressortez de la cuisine et retrouvez la grande salle, son feu et ses murmures.' },
	},
	cave: {
		name: 'La cave',
		arrive: { '*': 'Vous soulevez la lourde trappe et descendez dans le noir.' },
		leave: {
			cuisine: 'Vous remontez l’escalier de la cave et repoussez la trappe.',
			'>': 'Vous remontez de la cave et traversez la cuisine.',
			'*': 'Vous remontez l’escalier de la cave, traversez la cuisine et retrouvez la grande salle.',
		},
	},
	chambre: {
		name: 'La chambre sous les toits',
		arrive: { '*': 'Vous montez l’escalier qui grince jusqu’à l’étage.' },
		leave: { '>': 'Vous redescendez l’escalier.', '*': 'Vous redescendez l’escalier jusqu’à la grande salle.' },
	},
	cour: { name: 'La cour de l’auberge' },
	poulailler: {
		name: 'Le poulailler de Berthe',
		arrive: { '*': 'Vous contournez l’écurie jusqu’au poulailler. Les poules caquettent de terreur, et quelque chose ricane dans la paille.' },
		leave: { '*': 'Vous refermez la porte du poulailler. Les poules se rendorment, une à une.' },
	},
	ecurie: {
		name: 'L’écurie',
		arrive: { grenier: '', '*': 'Vous traversez la cour jusqu’à l’écurie et poussez la porte de bois. Une bonne odeur de foin vous accueille.' },
		leave: { grenier: '', '*': 'Vous ressortez de l’écurie.' },
	},
	grenier: {
		name: 'Le grenier à foin',
		arrive: { '*': 'Vous grimpez à l’échelle du grenier à foin. Ça sent la poussière, la paille… et le chat.' },
		leave: { ecurie: 'Vous redescendez l’échelle du grenier.', '*': 'Vous redescendez l’échelle du grenier, Minuit bien au chaud contre vous, et ressortez de l’écurie.' },
	},
	roulotte: {
		name: 'La roulotte du colporteur',
		arrive: { '*': 'Vous traversez la cour et vous approchez à pas de loup de la roulotte du colporteur.' },
		leave: { '*': 'Vous vous éloignez de la roulotte, l’air de rien.' },
	},
	place: { name: 'La place du village' },
	moulin: {
		name: 'Le moulin',
		arrive: { '*': 'Vous suivez le ruisseau jusqu’au moulin, dont la grande roue tourne lentement dans la nuit. Une échelle grimpe le long du mur.' },
		leave: { '*': 'Vous redescendez l’échelle de la chambre et quittez le moulin, le cœur serré.' },
	},
	puits: {
		name: 'Le vieux puits',
		arrive: { 'fond-puits': '', '*': 'Vous traversez la place jusqu’au vieux puits, sous son petit toit de bois.' },
		leave: { 'fond-puits': '', '*': 'Vous laissez le vieux puits derrière vous. La berceuse s’éteint peu à peu dans votre dos.' },
	},
	'fond-puits': { name: 'Le fond du puits' },
	lisiere: { name: 'La lisière du Bois-Noir' },
	hutte: {
		name: 'La hutte de Dame Corvine',
		arrive: { '*': 'Vous longez la lisière jusqu’à la petite hutte au toit d’herbes, et frappez à la porte.' },
		leave: { '*': 'Vous ressortez de la hutte de Corvine et refermez la porte derrière vous.' },
	},
	'sous-bois': {
		name: 'Sous les arbres',
		arrive: { '*': 'Vous quittez le chemin et entrez sous les arbres. Les branches se referment au-dessus de vos têtes.' },
		leave: { '*': 'Vous rebroussez chemin entre les troncs, jusqu’à la lisière.' },
	},
	dehors: { name: 'Dehors, dans la brume' },
	brume: { name: 'Perdus dans la Grise' },
	/* ---- Chapitres 2 et 3 : le voyage dans le Bois-Noir ---- */
	oree: {
		name: 'L’orée du Bois-Noir',
		arrive: {
			cour: 'Vous traversez le village encore endormi et suivez le chemin de terre. À la lisière, Dame Corvine vous fait un petit signe depuis sa fenêtre. Puis les grands arbres noirs se referment derrière vous.',
			ravin: '',
			pierres: '',
			'*': 'Vous revenez sur vos pas jusqu’à l’orée, là où les chemins se séparent.',
		},
		leave: {
			pierres: 'Vous prenez à gauche l’allée des grandes pierres dressées.',
			ravin: 'Vous marchez droit devant, jusqu’au bord du ravin.',
			terriers: 'Pff saute de votre sac et file vers le trou sombre entre les racines. Il faut se baisser pour le suivre.',
			sentier: 'Carte en main, vous cherchez les deux bouleaux. Le sentier d’Ossian est bien là, presque invisible sous les fougères.',
			'*': '',
		},
	},
	pierres: {
		name: 'Les pierres dressées',
		leave: { oree: 'Vous revenez sur vos pas jusqu’à l’orée.', '*': 'Vous suivez l’allée des pierres jusqu’au bout. Peu à peu, on entend une rivière qui court, quelque part devant vous.' },
	},
	ravin: {
		name: 'Le ravin',
		leave: { oree: 'Vous remontez la pente jusqu’à l’orée, en vous accrochant aux racines.', '*': '' },
	},
	terriers: {
		name: 'Les terriers des brumelins',
		leave: {
			clairiere: 'Le tunnel remonte doucement. Une lumière pâle apparaît au bout, et des petits rires : vous ressortez à quatre pattes, juste au bord d’une clairière.',
			gue: 'Le tunnel de côté descend, devient humide, puis débouche entre deux rochers, au bord d’une grande rivière.',
		},
	},
	sentier: {
		name: 'Le sentier d’Ossian',
		leave: { '*': 'Le sentier descend entre les bouleaux et vous mène tout droit au bord de la rivière.' },
	},
	gue: {
		name: 'Le gué du Héron',
		arrive: { ravin: 'Au fond du ravin, le ruisseau vous conduit jusqu’à une grande rivière.', '*': '' },
		leave: { '*': 'De l’autre côté de la rivière, le chemin s’enfonce sous les arbres. Bientôt, des petits rires et une chanson résonnent devant vous.' },
	},
	clairiere: {
		name: 'La clairière des brumelins',
		leave: { oree: '', '*': 'Vous laissez la clairière derrière vous. Le chemin monte, et l’air devient plus chaud, comme près d’un feu.' },
	},
	escalier: {
		name: 'L’escalier du sanctuaire',
		leave: { oree: '', '*': 'Vous gravissez les dernières marches de l’escalier et passez entre deux colonnes brisées.' },
	},
	temple: {
		name: 'Le Sanctuaire de l’Aube',
		leave: { '*': 'Lisette bien serrée contre vous, vous quittez le temple.' },
	},
	'chemin-retour': { name: 'Le chemin du retour' },
	ronde: {
		name: 'La ronde des brumelins',
		arrive: { '*': 'Vous avancez à pas de loup vers les lumières bleues, de tronc en tronc, en retenant votre souffle.' },
		leave: { '*': 'Vous vous éloignez sans bruit de la ronde. Derrière vous, la berceuse des brumelins continue.' },
	},
};

export const ZONES: Record<string, Zone> = {
	route: { id: 'route', name: 'La route de Combeloup' },
	auberge: { id: 'auberge', name: 'Le Chaudron Fêlé', map: 'auberge' },
	abords: {
		id: 'abords',
		map: 'combeloup',
		name: 'La cour de l’auberge',
		leash: 4,
		leashUntil: 'ch2',
		recalls: ['rappel-cloche', 'rappel-tempete'],
	},
	village: {
		id: 'village',
		map: 'combeloup',
		name: 'Le village de Combeloup',
		// 5 pas : la chambre de Lisette à fouiller et le puits qui chante demandent un peu de temps.
		leash: 5,
		leashUntil: 'ch2',
		recalls: ['rappel-brac', 'rappel-tempete', 'rappel-cloche'],
	},
	lisiere: {
		id: 'lisiere',
		map: 'combeloup',
		name: 'La lisière du Bois-Noir',
		leash: 3,
		leashUntil: 'ch2',
		recalls: ['rappel-loups', 'rappel-tempete'],
	},
	foret: { id: 'foret', name: 'Le Bois-Noir', map: 'bois-noir' },
	sanctuaire: { id: 'sanctuaire', name: 'Le Sanctuaire de l’Aube' },
};

export const CHAPTERS = [
	{ n: 1, title: 'Une nuit au Chaudron Fêlé' },
	{ n: 2, title: 'Le Bois-Noir' },
	{ n: 3, title: 'Le Sanctuaire de l’Aube' },
];
