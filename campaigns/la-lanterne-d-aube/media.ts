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
	amb('amb-mine', 'La mine de sel', 'Galerie souterraine : gouttes d’eau, échos, cristaux qui chantent doucement quand l’air passe, petits sifflements lointains. Boucle 1 min.'),
];

/** Lumières vivantes posées sur les images (à caler une fois les illustrations générées). */
export const LIGHTS: Record<string, Light[]> = {};
