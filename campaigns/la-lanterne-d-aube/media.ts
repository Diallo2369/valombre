import type { Light, MediaAsset } from '@/engine/types';

/**
 * Catalogue des médias de la campagne 2 (le Nord gelé).
 * Chaque entrée = un fichier à générer avec une autre IA, puis à déposer dans
 * public/medias/la-lanterne-d-aube/<id>.<ext>   (ext : webp/jpg/png, mp4/webm, mp3/ogg)
 * Le guide de style commun (campaigns/commun/media.ts) s'ajoute à chaque prompt à l'export.
 *
 * Images : 16:9 (1920×1080) sauf portraits (1:1, 1024×1024). Palette du Nord : bleus glacés, blancs,
 * argent, avec des touches chaudes (feux, lanternes, braises) — le contraste froid/chaud porte l'histoire.
 */

const img = (id: string, title: string, prompt: string, notes?: string): MediaAsset => ({ id, type: 'image', title, prompt, notes });
const portrait = (id: string, title: string, prompt: string): MediaAsset => ({
	id,
	type: 'image',
	title,
	prompt: `${prompt} Portrait en buste, fond uni bleu glacé légèrement brumeux, format carré 1:1.`,
	notes: 'Format carré 1024×1024.',
});
const mus = (id: string, title: string, prompt: string): MediaAsset => ({ id, type: 'music', title, prompt });
const amb = (id: string, title: string, prompt: string): MediaAsset => ({ id, type: 'ambience', title, prompt });

export const MEDIA: MediaAsset[] = [
	/* ================================================================ */
	/* Couverture                                                        */
	/* ================================================================ */
	img(
		'img-couverture',
		'Couverture de la campagne 2',
		'Une citadelle de sel blanc cristallin au sommet d’une montagne enneigée, la nuit, sous une aurore boréale bleue et verte. Tout en haut de la plus haute tour, une flamme dorée prisonnière d’une cage de cristal. Au premier plan, une caravane de traîneaux et quatre jeunes aventuriers emmitouflés qui lèvent les yeux.',
		'Garder le haut de l’image dégagé pour le titre.',
	),

	/* ================================================================ */
	/* Chapitre 1 — Gué-Blanc                                            */
	/* ================================================================ */
	img('img-gue-route', 'La route du Nord', 'Une route enneigée qui file droit vers le nord dans une plaine blanche immense, sous un ciel gris pâle. Au loin, les fumées d’un petit village enfoui sous la neige. Des traces de pas sur la route. Ambiance de voyage, froid, silence, un peu de mélancolie et d’espoir.'),
	img('img-gue-blanc', 'Gué-Blanc', 'Un village du grand Nord : maisons basses de rondins enterrées jusqu’aux fenêtres dans la neige, fumées qui montent de chaque toit, une petite place où des gens emmitouflés tapent des pieds. Au fond, une longue file de traîneaux chargés de caisses et des chiens. Sur la colline, un petit temple de bois couvert de cloches. Lumières chaudes aux fenêtres.'),
	img('img-relais', 'Le relais de la caravane', 'Intérieur d’un relais de caravaniers dans le Nord : grande salle de bois sombre, poêle rougeoyant, harnais et fourrures pendus aux poutres, gros chiens couchés au sol, caisses de sel empilées. Une grande femme aux joues rouges et à la tresse grise compte des caisses. Chaleur dorée, buée sur les carreaux.'),
	img('img-marche-fourrures', 'Le marché aux fourrures', 'Un marché en plein air dans la neige : étals couverts de fourrures blanches, rousses et grises, bottes, bonnets, petits pots de fer d’où monte la fumée de braises rougeoyantes. Une marchande ronde emmitouflée jusqu’aux yeux. Neige qui tombe doucement.'),
	img('img-temple-cloches', 'Le temple des cloches', 'Un petit temple de bois en haut d’une colline enneigée, sous lequel pendent des dizaines de cloches de bronze de toutes les tailles, de la toute petite à la très grande. Sur les marches, un vieil homme aveugle aux yeux blancs, enveloppé dans une cape, le visage tourné vers le nord. Ciel pâle, vent qui fait bouger les cloches.'),

	/* ---- La route ---- */
	img('img-caravane', 'La caravane du sel', 'Une longue caravane de vingt traîneaux tirés par des chiens qui galopent sur une plaine de neige étincelante, sous un ciel bleu glacé. Caisses de sel arrimées, caravaniers en fourrures, une petite fille au bonnet gris debout sur un traîneau qui rit. Mouvement, joie, souffle des chiens dans l’air froid.'),
	img('img-bouleaux', 'Les Bouleaux-Chantants', 'Une forêt de milliers de bouleaux blancs très serrés, comme des barreaux de lumière, dans la neige. Le vent passe entre les troncs et fait voler des tourbillons de neige scintillante. Lumière douce et laiteuse, ambiance magique et musicale, presque irréelle. La caravane passe au loin entre les arbres.'),
	img('img-lac-miroir', 'Le Lac Miroir', 'Un lac gelé immense et parfaitement lisse qui reflète le ciel comme un miroir, sous un soleil pâle. Sur la glace, une ligne de grandes empreintes de pas figées en blocs de glace transparente, qui vont vers le nord. Sous la glace, un petit éclat d’argent brille. La caravane fait halte au bord, caravaniers debout qui sautillent.'),
	img('img-medaille', 'La médaille de la Reine', 'Gros plan : dans une main gantée, une médaille d’argent ronde, gravée du visage souriant d’une reine portant une couronne de fleurs de givre. Des cristaux de glace sur la médaille. Arrière-plan flou de neige et de lumière dorée. Émotion douce, nostalgie.'),

	/* ---- Le camp ---- */
	img('img-camp-nuit', 'Le camp de la caravane', 'La nuit dans le grand Nord : un cercle de traîneaux autour d’un énorme feu de camp qui crépite, étincelles qui montent vers un ciel rempli d’étoiles. Chiens couchés en boule dans la neige, tentes de peau, caravaniers qui chantent en tapant des mains, une petite fille qui danse. Grand contraste entre la chaleur orange du feu et le bleu de la nuit.'),
	img('img-tente-halvarde', 'La tente de la caravanière', 'Intérieur d’une grande tente de peau éclairée par une lampe à huile : fourrures au sol, théière qui fume, cartes et harnais. Une grande femme à la tresse grise recoud un harnais, l’air bourru et bienveillant. Ambiance chaude et intime, ombres dansantes.'),
	img('img-cuisine-camp', 'La tente de cuisine', 'Une tente de cuisine de caravane : une marmite géante qui fume sur un feu, louches, poissons pendus, navets, herbes séchées. Un gros cuisinier bougon à la moustache tombante remue la soupe. Vapeur, lumière orange, ambiance comique et chaleureuse.'),
	img('img-chiens', 'Les chiens de traîneau', 'Des chiens de traîneau couchés en boule dans la neige la nuit, sous les étoiles, le museau sous la queue. Une grande chienne grise lève la tête, inquiète. Un tout petit chiot noir aux grandes oreilles. Lueur du feu de camp au loin. Tendresse.'),
	img('img-caisses-sel', 'Les caisses de sel', 'Des caisses de bois remplies de sel empilées sur des traîneaux, hautes comme des murs, la nuit, dans la pénombre bleue. Une caisse entrouverte d’où dépasse une main gantée. Petites traces à trois doigts dans la neige, entourées de givre. Ambiance d’enquête, mystérieuse mais drôle.'),
	img('img-gaspard-caisse', 'Le passager clandestin', 'Un colporteur maigre au chapeau cabossé, couvert de sel de la tête aux pieds, qui sort la tête d’une caisse en bois avec un grand sourire gêné, claquant des dents. Nuit, lueur de lanterne. Comique et attendrissant.'),
	img('img-tente-sven', 'La tente du guide', 'Une petite tente sombre, à peine éclairée par la lueur du feu à travers la toile. Un vieil homme aveugle aux yeux blancs, assis en tailleur, une médaille d’argent dans les mains, le visage ému. Ambiance intime, mélancolique, secrète.'),
	img('img-frimas', 'Le voleur de braises', 'Une minuscule créature de givre, haute comme une main, translucide et scintillante, aux grands yeux bleus et aux mains à trois doigts, qui serre contre elle une braise rougeoyante dans un petit pot de fer, l’air coupable et heureux. Derrière des caisses de sel, la nuit. Adorable, jamais effrayant.'),
	img('img-lac-nuit', 'Le lac sous la lune', 'Le lac gelé la nuit sous une grande lune ronde qui le fait briller comme de l’argent. Une fissure dans la glace, et au bord, un tout petit chiot noir qui tremble. Au loin, la lueur orange du camp. Froid intense, beauté silencieuse.'),
	img('img-nuit-blanche', 'La nuit blanche', 'Une plaine de neige immense la nuit, sous la lune. Sur une crête au loin, la silhouette d’un géant de neige haut comme un sapin, avec une longue écharpe qui flotte au vent, qui regarde vers le spectateur. Mystère, grandeur, un peu d’inquiétude mais pas de peur.'),
	img('img-blizzard', 'Le blizzard', 'Un blizzard qui avale tout : neige qui fouette à l’horizontale, silhouettes d’aventuriers qui se tiennent par la main, et au loin, une petite lumière dorée de feu de camp qui tremble dans la tempête. Le monde est blanc et bleu.'),

	/* ---- Pierre-Givre ---- */
	img('img-pierre-givre', 'Pierre-Givre', 'Un village de pêcheurs perché sur de hauts pilotis de bois au-dessus d’un lac gelé : maisons de rondins, passerelles, échelles, filets de pêche, trous dans la glace. Des lanternes de papier accrochées partout. Lumière de fin d’après-midi rosée sur la neige. Au fond, une falaise de sel blanche percée d’une entrée de mine noire.'),
	img('img-marche-troc', 'Le marché au troc', 'Un marché sur un ponton de bois : poissons argentés, bonnets, pots de braises, colliers d’os, objets échangés de main en main. Une vieille pêcheuse édentée et malicieuse qui fait signe d’approcher. Ambiance animée, chaleureuse malgré le froid.'),
	img('img-saumure', 'Maître Saumure', 'Intérieur d’une maison de marchand parfaitement rangée : sacs de sel alignés au millimètre, plumes taillées, grand registre ouvert plein de chiffres. Un homme maigre et pointilleux à lunettes lève le nez de ses comptes. Lumière froide et nette, un peu comique.'),
	img('img-fete-lanternes', 'La fête des lanternes', 'La nuit, sur un lac gelé, tout un village lâche des centaines de lanternes de papier lumineuses qui montent dans le ciel noir étoilé. Reflets dorés sur la glace, visages levés, enfants qui rient, un vieil homme aveugle qui lève le visage. Émerveillement, chaleur, un peu de nostalgie.'),

	/* ---- La mine ---- */
	img('img-mine-entree', 'La vieille mine de sel', 'L’entrée d’une vieille mine creusée dans une falaise de sel blanc, la nuit : un trou noir, de vieux rails rouillés qui s’enfoncent dans l’obscurité, une lanterne de corne qui brille dans une main. Mystère et petite peur.'),
	img('img-mine-galerie', 'Les galeries de sel', 'Une galerie de mine aux murs de sel blanc qui scintillent comme du sucre à la lumière d’une lanterne. Sur un mur, une gravure ancienne d’un roi et d’une reine qui dansent entourés de flammes. Au fond, dans le noir, une multitude de petits yeux bleus.'),
	img('img-givrelins', 'Les givrelins', 'Une bande de petites créatures de givre translucides et scintillantes, aux grands yeux bleus et aux mains à trois doigts, qui sifflent et sautillent dans une galerie de sel, dont une plus grande aux joues gonflées. Espiègles, un peu menaçantes pour rire, jamais effrayantes. Lumière bleue et blanche.'),
	img('img-mine-coeur', 'La salle du chant', 'Une grande salle ronde au cœur d’une mine de sel, hérissée de cristaux géants qui scintillent. Au centre, sur un piédestal de sel gravé, un gros cristal bleu qui brille comme le ciel juste avant l’aube. Lumière magique, émerveillement.'),
	img('img-pied-col', 'Le pied du col', 'Au pied d’une montagne immense dont le sommet se perd dans les nuages, une gorge étroite s’enfonce entre deux falaises noires couvertes de glace : le col des Hurlevents. Une caravane de traîneaux fait demi-tour au loin. Quelques aventuriers et un vieil homme à canne regardent la montagne. Vent, neige soufflée, grandeur.'),

	/* ================================================================ */
	/* Chapitre 2 — Le col des Hurlevents                                */
	/* ================================================================ */
	img('img-col-gorge', 'L’entrée du col', 'Une gorge étroite entre deux falaises de glace noire, où le vent souffle des tourbillons de neige. Trois chemins : un pont de glace au-dessus d’un gouffre bleu, l’entrée d’une grotte, une petite piste entre les rochers. Une ligne de pas gelés monte vers le sommet. Petits aventuriers et vieil homme à canne, minuscules dans le paysage.'),
	img('img-pont-glace', 'Le pont de glace', 'Un pont de glace pure, étroit comme une planche, au-dessus d’un gouffre bleu sans fond. Rafales de neige. Un vieil homme aveugle le traverse avec sa canne, tranquille. Tout en bas, une fleur bleue lumineuse prise dans un glaçon. Vertige, beauté.'),
	img('img-grotte-echos', 'La grotte des échos', 'Une grotte de glace bleue aux parois lisses comme du verre, où des ondes sonores visibles rebondissent en cercles lumineux. Au fond, une porte de glace gravée de quatre dessins : une goutte, un nuage d’orage, une spirale de vent, une petite cloche. Mystère musical.'),
	img('img-grotte-fond', 'Le rire de la Reine', 'Une petite salle de glace bleue où flottent des notes et des reflets dorés, comme l’écho visible d’un rire de femme. Un vieil homme aveugle écoute, le visage levé, des larmes gelées en perles sur ses joues. Dans un coin, de vieux sacs de voyageurs. Émotion douce, merveilleuse.'),
	img('img-sentier-chiens', 'Le sentier des chiens', 'Une petite piste entre des rochers, à l’abri du vent, qu’un chiot noir aux grandes oreilles suit la truffe au sol. Tout en bas, sur une crête, un géant de neige assis, de dos, qui regarde le chemin. Lumière du matin.'),
	img('img-col-haut', 'Le haut du col', 'Un chemin qui grimpe entre deux murs de glace, sous un ciel blanc. Des aventuriers emmitouflés communiquent par gestes dans le vent qui emporte tout. Devant eux, une énorme masse de neige qui commence à se lever : la tête d’un géant.'),
	img('img-bourru', 'Bourru le géant', 'Un géant fait de neige tassée, haut comme un sapin, au visage doux et triste, gros nez, yeux comme deux pierres bleues, immense écharpe tricotée, des mains grandes comme des traîneaux. Il bloque un col de montagne, devant de petits aventuriers. Impressionnant mais pas effrayant : on sent sa tristesse.'),
	img('img-bourru-ami', 'Le gardien du col', 'Le même géant de neige accroupi, souriant, qui renifle un vieil homme aveugle avec tendresse. Des aventuriers à ses pieds, l’un d’eux serre sa jambe dans ses bras. Il tend une écharpe immense et un cristal rose qui brille. Chaleur, émotion, retrouvailles.'),
	img('img-col-sommet', 'Le sommet du col', 'Le sommet d’un col de montagne : d’un côté, le chemin parcouru ; de l’autre, une vallée blanche immense jusqu’à l’horizon. Des pas gelés serrés, tournés vers le sud, comme quelqu’un resté longtemps immobile. Au loin, une tour trapue qui fume. Grand ciel, vent calmé.'),
	img('img-refuge', 'Le refuge des Sonneurs', 'Une tour de pierre trapue au milieu de la neige, fumée qui monte de la cheminée, grands cors de cuivre aux fenêtres. Un moine énorme à la barbe rousse ouvre grand la porte et les bras, lumière chaude qui déborde dans la neige bleue du soir.'),
	img('img-refuge-salle', 'La grande salle du refuge', 'Une grande salle ronde de pierre avec une cheminée au milieu où rôtissent des pommes de terre. Des cors de toutes tailles pendent aux murs. Des moines joviaux mangent, rient et jouent aux dés. Chaleur dorée, ambiance de fête simple.'),
	img('img-sven-feu', 'Le récit de Sven', 'Un vieil homme aveugle assis au coin d’un feu, qui raconte, les mains ouvertes. Dans la fumée du feu apparaissent, comme un souvenir, une reine souriante qui porte un petit garçon sur ses épaules. Des enfants aventuriers écoutent, émus.'),
	img('img-cornebrume', 'Frère Cornebrume', 'Un moine jovial énorme à la barbe rousse, joues comme des pommes, un grand cor de cuivre à l’épaule, qui rit en tenant une louche. Derrière lui, des étagères de cartes roulées et de pots de miel.'),
	img('img-carte-etoiles', 'La carte des étoiles', 'En haut d’une tour, sur une table de bois, une grande carte du ciel peinte sur une peau tannée, avec des constellations dorées. Trois étoiles effacées, et trois jetons de cuivre gravés : une lanterne, une danseuse, un chien. Lumière de bougie, ciel étoilé par la fenêtre.'),
	img('img-refuge-tour', 'La tour des cors', 'Du haut d’une tour, la vue sur une vallée blanche immense au crépuscule. Dans le ciel, des aurores vertes et roses ondulent comme une robe de danseuse. Tout au loin, un point blanc brillant sur une montagne : une citadelle. Émerveillement, appel du lointain.'),
	img('img-refuge-nuit', 'La nuit au refuge', 'La nuit, une tour de pierre dans la neige, fenêtres dorées, fumée, et des cors qui dépassent du toit. Au-dessus, un ciel rempli d’étoiles et d’aurores. Paix, repos, la fin d’une étape.'),

	/* ================================================================ */
	/* Portraits                                                         */
	/* ================================================================ */
	portrait('portrait-halvarde', 'Mère Halvarde', 'Une grande femme d’une soixantaine d’années, joues rouges, longue tresse grise sur l’épaule, manteau de fourrure épais, sourire franc, regard bourru et bienveillant de cheffe de caravane.'),
	portrait('portrait-nilla', 'Nilla', 'Une petite fille de 10 ans au bonnet de laine gris, joues rouges, yeux brillants, sourire espiègle, une écharpe trop grande, l’air curieux de tout.'),
	portrait('portrait-sven', 'Sven Nuit-Blanche', 'Un vieil homme de 70 ans aveugle aux yeux blancs laiteux, longue barbe blanche fine, cape de laine, visage doux et mélancolique, une canne de bois sculptée. Un secret dans le regard.'),
	portrait('portrait-torgal', 'Torgal', 'Un gros cuisinier bougon de 50 ans, moustache tombante, toque de fourrure, tablier taché, sourcils froncés mais yeux gentils.'),
	portrait('portrait-gaspard', 'Gaspard', 'Le colporteur de la campagne 1 : homme maigre au chapeau cabossé et à la moustache fine, ici couvert de sel et emmitouflé dans une écharpe trop courte, sourire penaud.'),
	portrait('portrait-pff', 'Pff', 'Le petit brumelin de la campagne 1 : une petite boule de brume grise aux grands yeux bleus ronds, ici avec un minuscule bonnet de laine, l’air content.'),
	portrait('portrait-frimas', 'Frimas', 'Un minuscule givrelin : créature de givre translucide et scintillante, grands yeux bleus, mains à trois doigts, qui serre une petite braise contre lui, l’air timide et heureux.'),
	portrait('portrait-saumure', 'Maître Saumure', 'Un homme maigre de 60 ans, petites lunettes, plume derrière l’oreille, col boutonné jusqu’en haut, air pointilleux mais pas méchant.'),
	portrait('portrait-bourru', 'Bourru', 'Un géant de neige au visage doux et triste, gros nez, yeux comme deux pierres bleues, une immense écharpe tricotée autour du cou, de la neige sur les épaules.'),
	portrait('portrait-cornebrume', 'Frère Cornebrume', 'Un moine jovial de 55 ans, joues rebondies et rouges, grande barbe rousse, capuche de laine, un grand cor de cuivre à l’épaule, rire aux éclats.'),
	portrait('portrait-aurore', 'Mère Aurore', 'Une très vieille femme de 95 ans, ridée comme une pomme, yeux pétillants, châle vert brodé d’étoiles, une longue-vue de cuivre à la main.'),
	portrait('portrait-grisemine', 'Grisemine', 'Un intendant de 50 ans aux cheveux gominés, sourire trop poli, manteau de velours gris brodé, mains jointes, regard fuyant. Un petit profiteur, pas un monstre.'),
	portrait('portrait-brise', 'Capitaine Brise', 'Une capitaine de la garde de 40 ans, cheveux courts poivre et sel, armure de cuir blanchie par le sel, regard franc et fatigué, une cape bleue.'),
	portrait('portrait-roi', 'Le Roi de Sel', 'Un très vieux roi à la longue barbe blanche cristallisée de sel, couronne de cristal, visage d’une tristesse immense mais digne, yeux gris pâles, manteau blanc brodé de givre.'),

	/* ================================================================ */
	/* Musiques                                                          */
	/* ================================================================ */
	mus('mus-theme-nord', 'Thème du Nord', 'Variation du thème de Valombre dans une ambiance glacée : cristallophone, cordes aiguës en harmoniques, cor lointain, chœur d’hommes grave sans paroles. Majestueux et froid, avec une lueur d’espoir. 70 BPM, 2 min, boucle.'),
	mus('mus-gue-blanc', 'Gué-Blanc', 'Musique de village du Nord, chaleureuse : violon folk, accordéon doux, tambour sur cadre léger, rythme de marche qui « tape des pieds ». Joyeuse mais emmitouflée. 95 BPM, 2 min, boucle.'),
	mus('mus-temple', 'Le temple des cloches', 'Pièce calme et recueillie : cloches et carillons tubulaires, nappes de cordes, une flûte en bois lointaine. Mystérieux, contemplatif, un peu triste. 60 BPM, 2 min, boucle.'),
	mus('mus-caravane', 'La caravane', 'Musique de voyage entraînante : clochettes de traîneau, violon et nyckelharpa, percussions qui galopent, chœur qui chante une mélodie de comptine. Grand air, aventure, joie. 110 BPM, 2 min, boucle.'),
	mus('mus-lac', 'Le Lac Miroir', 'Pièce suspendue et cristalline : harpe, verres chantants, pad très doux, quelques notes de piano. Beauté fragile, légère étrangeté. 65 BPM, 2 min, boucle.'),
	mus('mus-camp', 'Le camp de nuit', 'Musique de veillée autour du feu : guitare folk et violon, mélodie de la comptine du givre, crépitement musical, chaleur. Douce et réconfortante. 80 BPM, 2 min, boucle.'),
	mus('mus-sven', 'Le secret de Sven', 'Thème intime et mélancolique pour le vieux guide : violoncelle solo, harpe, la mélodie de la chanson du givre jouée lentement en mineur. Nostalgie, tendresse. 58 BPM, 1 min 30, boucle.'),
	mus('mus-enquete', 'L’enquête', 'Musique d’enquête pour enfants, malicieuse : pizzicati de cordes, clarinette espiègle, petit xylophone, contrebasse qui avance à pas de loup. Mystère drôle. 90 BPM, 1 min 30, boucle.'),
	mus('mus-nuit-blanche', 'La nuit blanche', 'Pièce d’atmosphère froide et tendue : nappes de cordes très aiguës, vent synthétique, cor lointain, battement sourd. Solitude, grandeur, un peu d’inquiétude. 60 BPM, 2 min, boucle.'),
	mus('mus-pierre-givre', 'Pierre-Givre', 'Musique de village de pêcheurs : accordéon, mandoline, clochettes, rythme balancé comme les passerelles. Chaleureuse, un peu farceuse. 100 BPM, 2 min, boucle.'),
	mus('mus-fete-lanternes', 'La fête des lanternes', 'Grande valse lumineuse : orchestre de chambre, chœur d’enfants sur la mélodie de la comptine du givre, glockenspiel. Émerveillement, joie, une pointe d’émotion. 3/4, 2 min, boucle.'),
	mus('mus-mine', 'La mine qui chante', 'Pièce mystérieuse : verres chantants, cristallophone, échos, gouttes d’eau musicales, pad grave. Merveilleux et un peu inquiétant. 70 BPM, 2 min, boucle.'),
	mus('mus-combat-nord', 'Combat dans le Nord', 'Musique de combat entraînante pour enfants : percussions celtiques, cordes rapides, cor héroïque, clochettes glacées. Épique sans être effrayante. 130 BPM, 2 min, boucle.'),

	mus('mus-col', 'Le col des Hurlevents', 'Musique de montagne tendue et grandiose : cordes graves, vent orchestral (flûtes en souffle), percussions sourdes comme des pas de géant, chœur lointain. Effort, vertige. 80 BPM, 2 min, boucle.'),
	mus('mus-grotte', 'La grotte des échos', 'Pièce mystérieuse faite d’échos : notes de harpe et de cristallophone répétées en écho, gouttes musicales, pad très doux. Énigme, attente. 70 BPM, 2 min, boucle.'),
	mus('mus-reine', 'Le rire de la Reine', 'Thème de la Reine Aube : une valse lente et lumineuse, violon solo et harpe, la mélodie de la chanson du givre en majeur, très tendre. Nostalgie heureuse, émotion. 3/4, 1 min 30, boucle.'),
	mus('mus-bourru', 'Bourru le géant', 'Thème du géant : tuba et contrebasse lents et pesants, mais une mélodie tendre au cor, un peu maladroite. Grand, triste et attachant. 60 BPM, 1 min 30, boucle.'),
	mus('mus-refuge', 'Le refuge des Sonneurs', 'Musique de refuge chaleureuse : cors joyeux, violon, tambourin, rires. Bon vivant, réconfortant, un peu farceur. 100 BPM, 2 min, boucle.'),
	mus('mus-etoiles', 'Les étoiles', 'Pièce céleste : célesta, harpe, cordes en harmoniques, chœur doux sans paroles. Infini, émerveillement, calme. 60 BPM, 2 min, boucle.'),

	/* ================================================================ */
	/* Ambiances                                                         */
	/* ================================================================ */
	amb('amb-vent-neige', 'Vent sur la neige', 'Vent froid continu sur une plaine enneigée, rafales douces, neige qui crisse sous les pas au loin. Boucle sans coupure, 1 min.'),
	amb('amb-village-neige', 'Village sous la neige', 'Village du Nord : pas dans la neige, portes de bois, chiens au loin, voix lointaines, quelqu’un qui tape des pieds en cadence, cloches au vent. Boucle 1 min.'),
	amb('amb-auberge-nord', 'Intérieur chauffé', 'Intérieur de bois chauffé : poêle qui ronfle, craquements de bois, vent dehors contre les volets, chien qui soupire. Boucle 1 min.'),
	amb('amb-cloches-vent', 'Cloches au vent', 'Des dizaines de cloches de toutes tailles qui tintent doucement dans le vent, au sommet d’une colline. Boucle 1 min.'),
	amb('amb-traineaux', 'Traîneaux en route', 'Patins de traîneaux sur la neige, clochettes, chiens qui halètent et aboient de joie, vent de course. Boucle 1 min.'),
	amb('amb-bouleaux-vent', 'La forêt qui chante', 'Vent qui passe entre des troncs de bouleaux en produisant des notes douces, comme un orgue lointain, neige qui tombe des branches. Boucle 1 min.'),
	amb('amb-glace', 'La glace du lac', 'Lac gelé : craquements profonds et chantants de la glace, petits tintements, vent léger, grand silence. Boucle 1 min.'),
	amb('amb-feu-camp', 'Le feu de camp', 'Grand feu de camp qui crépite, chants lointains, chiens qui se grattent, vent froid autour. Boucle 1 min.'),
	amb('amb-marmite', 'La marmite', 'Marmite qui bouillonne, louche contre le métal, feu qui crépite, grognements du cuisinier au loin. Boucle 1 min.'),
	amb('amb-chiens', 'Les chiens', 'Chiens de traîneau qui respirent en dormant, petits gémissements, neige qui crisse. Boucle 1 min.'),
	amb('amb-blizzard', 'Le blizzard', 'Tempête de neige : vent qui hurle, rafales violentes, neige qui fouette, puis accalmies. Boucle 1 min.'),
	amb('amb-village-pilotis', 'Village sur pilotis', 'Passerelles de bois qui grincent, glace qui craque sous le village, pêcheurs qui remontent des filets, rires, lanternes qui claquent au vent. Boucle 1 min.'),
	amb('amb-fete-nord', 'La fête des lanternes', 'Foule en fête sur la glace, rires, papier des lanternes qui froisse, chants lointains, applaudissements. Boucle 1 min.'),
	amb('amb-hurlevent', 'Le vent qui hurle', 'Vent très fort qui hurle dans une gorge de montagne, rafales qui sifflent, neige soufflée, grondements lointains. Boucle 1 min.'),
	amb('amb-grotte-echos', 'La grotte des échos', 'Grotte de glace : gouttes qui résonnent en écho, souffle étouffé du vent dehors, petits tintements cristallins. Boucle 1 min.'),
	amb('amb-refuge', 'Le refuge', 'Grande salle de pierre : feu qui crépite, dés qui roulent, rires de moines, cuillères dans les bols, vent dehors. Boucle 1 min.'),
	amb('amb-tour-vent', 'Le haut de la tour', 'Haut d’une tour : vent qui chante dans des cors de cuivre, bois qui craque, nuit calme. Boucle 1 min.'),
	amb('amb-mine', 'La mine de sel', 'Galerie souterraine : gouttes d’eau, échos, cristaux qui chantent doucement quand l’air passe, petits sifflements lointains. Boucle 1 min.'),
];

/** Lumières vivantes posées sur les images (à caler une fois les illustrations générées). */
export const LIGHTS: Record<string, Light[]> = {};
