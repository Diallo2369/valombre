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
