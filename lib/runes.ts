/**
 * L'alphabet des veilleurs : une rune par lettre, tracée en traits droits (comme gravée au couteau).
 * Dessinées en SVG plutôt qu'avec les caractères runiques d'Unicode, absents de beaucoup de tablettes.
 * Chaque rune tient dans une grille de 4 × 6 ; un trait = « x1,y1 x2,y2 », séparés par « ; ».
 */
export const RUNES: Record<string, string> = {
	a: '0,0 0,6;0,0 3,2;0,2 3,4',
	b: '0,0 0,6;0,0 3,1.5;3,1.5 0,3;0,3 3,4.5;3,4.5 0,6',
	c: '3,0 0,2;0,2 3,4',
	d: '0,0 0,6;4,0 4,6;0,0 4,6;4,0 0,6',
	e: '0,0 0,6;4,0 4,6;0,0 2,2;2,2 4,0',
	f: '0,0 0,6;0,2 3,0;0,4 3,2',
	g: '0,0 4,6;4,0 0,6',
	h: '0,0 0,6;4,0 4,6;0,2 4,4',
	i: '2,0 2,6',
	j: '1,1 0,3;0,3 1,5;3,1 4,3;4,3 3,5',
	k: '1,0 1,6;1,3 4,0',
	l: '0,0 0,6;0,0 3,2',
	m: '0,0 0,6;4,0 4,6;0,0 4,3;4,0 0,3',
	n: '2,0 2,6;0,2 4,4',
	o: '2,0 0,2;2,0 4,2;0,2 4,6;4,2 0,6',
	p: '0,0 0,6;0,0 3,1;0,6 3,5;3,1 3,2;3,5 3,4',
	q: '0,0 4,6;4,0 0,6;2,0 2,6',
	r: '0,0 0,6;0,0 3,1.5;3,1.5 0,3;0,3 3,6',
	s: '3,0 0,2;0,2 3,4;3,4 0,6',
	t: '2,0 2,6;2,0 0,2;2,0 4,2',
	u: '0,6 0,0;0,0 4,2;4,2 4,6',
	v: '0,0 2,6;2,6 4,0',
	w: '0,0 0,6;0,0 3,1.5;3,1.5 0,3',
	x: '0,0 4,4;4,0 0,4;2,4 2,6',
	y: '2,0 2,6;2,4 0,6;2,4 4,6',
	z: '2,0 2,6;2,2 0,0;2,2 4,0',
};

/** Les traits d'une rune, prêts pour des <line>. */
export function runeStrokes(letter: string): [number, number, number, number][] {
	const def = RUNES[letter.toLowerCase()];
	if (!def) return [];
	return def.split(';').map((seg) => {
		const [a, b] = seg.split(' ').map((p) => p.split(',').map(Number));
		return [a[0], a[1], b[0], b[1]];
	});
}

/**
 * Les grandes runes des veilleurs, celles qui ont un sens (sur le parchemin des veilleurs) : chacune est un dessin
 * de quelques traits dans un carré de 100 × 100, et un mot. La rune du mur de la cave est la Porte : le mur cache
 * une salle. Les autres trompent l'œil, ou servent ailleurs (le Loup aux pierres dressées, le Sommeil au sanctuaire).
 */
export const SIGILS: { id: string; name: string; strokes: [number, number, number, number][] }[] = [
	{
		id: 'gardien',
		name: 'Réveiller le gardien de pierre',
		strokes: [
			[50, 10, 50, 90],
			[50, 42, 22, 16],
			[50, 42, 78, 16],
		],
	},
	{
		id: 'lumiere',
		name: 'Allumer la flamme dans le noir',
		strokes: [
			[50, 10, 80, 50],
			[80, 50, 50, 90],
			[50, 90, 20, 50],
			[20, 50, 50, 10],
			[50, 30, 50, 70],
		],
	},
	{
		id: 'porte',
		name: 'Ouvrir le passage secret',
		strokes: [
			[50, 12, 22, 38],
			[50, 12, 78, 38],
			[22, 38, 78, 88],
			[78, 38, 22, 88],
		],
	},
	{
		id: 'sommeil',
		name: 'Endormir celui qui veille',
		strokes: [
			[20, 22, 80, 22],
			[80, 22, 20, 78],
			[20, 78, 80, 78],
		],
	},
	{
		id: 'loup',
		name: 'Tenir le loup à distance',
		strokes: [
			[30, 10, 30, 90],
			[30, 22, 72, 46],
			[72, 46, 30, 70],
			[72, 46, 72, 90],
		],
	},
];

/**
 * Les runes qu'un héros trace dans une scène (effet `rune`) : des points en % d'un carré, et les traits qui les relient.
 * « mur » : la rune du vieux mur de la cave (« Ouvrir le passage secret »), la même que dans le jeu de l'atelier.
 */
export const CAST_RUNES: Record<string, { sigil: string; at: { x: number; y: number; h: number }; dots: { id: string; x: number; y: number }[]; solution: string[] }> = {
	mur: {
		// La Porte (SIGILS), sur la grande pierre lisse de img-mur-rune : son centre et sa hauteur, en % de l'image.
		sigil: 'porte',
		at: { x: 49, y: 50, h: 44 },
		dots: [
			{ id: 'a', x: 50, y: 12 },
			{ id: 'b', x: 22, y: 38 },
			{ id: 'c', x: 78, y: 38 },
			{ id: 'd', x: 50, y: 62 },
			{ id: 'e', x: 22, y: 88 },
			{ id: 'f', x: 78, y: 88 },
		],
		solution: ['a-b', 'a-c', 'b-f', 'c-e'],
	},
};
