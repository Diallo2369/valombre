/**
 * Le tracé au doigt, à la souris ou au pavé (modules « chemin » et « points ») : la géométrie, sans React.
 * Les points sont en % du cadre (x de la largeur, y de la hauteur). Pour mesurer des distances justes sur un cadre
 * qui n'est pas carré, tout est ramené en « % de la largeur » : y est divisé par le rapport largeur / hauteur.
 * La marge d'erreur (`tol`) est elle aussi en % de la largeur : un trait tremblé, qui déborde un peu, compte.
 */

export type Pt = [number, number];

/** Un trait, tel qu'on l'envoie au moteur : [x0, y0, x1, y1, …] en % du cadre. */
export type Stroke = number[];

export function strokePoints(stroke: Stroke): Pt[] {
	const pts: Pt[] = [];
	for (let i = 0; i + 1 < stroke.length; i += 2) pts.push([stroke[i], stroke[i + 1]]);
	return pts;
}

const flat = (pts: Pt[], ratio: number): Pt[] => pts.map(([x, y]) => [x, y / ratio]);
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function distToSegment(p: Pt, a: Pt, b: Pt) {
	const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
	const len = dx * dx + dy * dy;
	const t = len ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len)) : 0;
	return dist(p, [a[0] + t * dx, a[1] + t * dy]);
}

function distToLine(p: Pt, line: Pt[]) {
	if (line.length === 1) return dist(p, line[0]);
	let best = Infinity;
	for (let i = 1; i < line.length; i += 1) best = Math.min(best, distToSegment(p, line[i - 1], line[i]));
	return best;
}

/** Des points tous les `step` le long d'une ligne (pour qu'un trait rapide, aux points espacés, compte autant). */
export function resample(line: Pt[], step: number): Pt[] {
	if (line.length < 2) return line.slice();
	const out: Pt[] = [line[0]];
	let carry = 0;
	for (let i = 1; i < line.length; i += 1) {
		const [a, b] = [line[i - 1], line[i]];
		const len = dist(a, b);
		let at = step - carry;
		while (at <= len) {
			out.push([a[0] + ((b[0] - a[0]) * at) / len, a[1] + ((b[1] - a[1]) * at) / len]);
			at += step;
		}
		carry = (carry + len) % step;
	}
	const last = line[line.length - 1];
	if (dist(out[out.length - 1], last) > step / 4) out.push(last);
	return out;
}

/**
 * Une route suivie d'un seul trait : combien de jalons de la route on a passés dans l'ordre (`right` sur `total`),
 * et `extra` = 1 si le trait s'égare trop souvent hors de la marge (des détours, un raccourci par la mousse).
 */
export function scoreRoute(route: Pt[], stroke: Stroke, ratio: number, tol: number) {
	const line = flat(route, ratio);
	const marks = resample(line, 4);
	const pts = resample(flat(strokePoints(stroke), ratio), 1);
	if (!pts.length || dist(pts[0], line[0]) > tol * 1.5) return { right: 0, total: marks.length, extra: 0 };
	let right = 0;
	for (const p of pts) while (right < marks.length && dist(p, marks[right]) <= tol) right += 1;
	const astray = pts.filter((p) => distToLine(p, line) > tol * 1.3).length / pts.length;
	return { right, total: marks.length, extra: astray > 0.12 ? 1 : 0 };
}

/**
 * Une figure redessinée en plusieurs traits (une rune), très permissif : c'est la FORME qui compte, pas la taille ni la
 * place. Le dessin est d'abord recalé sur le cadre de la figure (on l'étire pour qu'il en ait la largeur, la hauteur et
 * la position), puis on compte ses segments couverts (70 % de leur longueur à moins de `tol` d'un trait) et les traits
 * qui partent ailleurs (plus de 30 % hors de la figure, ou trop d'encre égarée en tout).
 */
export function scoreFigure(segments: [Pt, Pt][], strokes: Stroke[], ratio: number, tol: number) {
	const segs = segments.map(([a, b]) => flat([a, b], ratio));
	const raw = strokes.map((s) => resample(flat(strokePoints(s), ratio), 1)).filter((l) => l.length);
	const lines = fitTo(raw, segs.flat());
	const ink = lines.flat();
	const right = segs.filter((seg) => {
		const along = resample(seg, 2);
		return along.filter((q) => ink.some((p) => dist(p, q) <= tol)).length / along.length >= 0.7;
	}).length;
	// L'encre hors de la figure : un trait surtout ailleurs compte « en trop » ; sinon, trop d'encre égarée en tout aussi.
	const astray = (p: Pt) => !segs.some(([a, b]) => distToSegment(p, a, b) <= tol);
	const lost = lines.map((l) => l.filter(astray).length);
	const extra = lines.filter((l, i) => lost[i] / l.length > 0.3).length || (lost.reduce((n, k) => n + k, 0) / Math.max(1, ink.length) > 0.12 ? 1 : 0);
	return { right, total: segs.length, extra };
}

/** Recale des traits sur le cadre d'une figure (même largeur, même hauteur, même place). */
function fitTo(lines: Pt[][], figure: Pt[]): Pt[][] {
	const box = (pts: Pt[]) => {
		const xs = pts.map((p) => p[0]);
		const ys = pts.map((p) => p[1]);
		return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
	};
	const ink = lines.flat();
	if (ink.length < 2) return lines;
	const from = box(ink);
	const to = box(figure);
	// Un dessin presque plat dans un sens (un seul trait) n'est pas étiré dans ce sens.
	const sx = from.w > 4 ? to.w / from.w : 1;
	const sy = from.h > 4 ? to.h / from.h : 1;
	return lines.map((l) => l.map(([x, y]): Pt => [to.x + (x - from.x) * sx, to.y + (y - from.y) * sy]));
}

/** Le dessin d'un trait à main levée : une courbe lissée qui passe par le milieu de chaque pas. */
export function inkPath(pts: Pt[], ratio: number) {
	const p = pts.map(([x, y]): Pt => [x, y / ratio]);
	if (!p.length) return '';
	if (p.length < 3) return `M${p.map((q) => q.join(' ')).join(' L')}`;
	let d = `M${p[0][0]} ${p[0][1]}`;
	for (let i = 1; i < p.length - 1; i += 1) {
		const mid: Pt = [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2];
		d += ` Q${p[i][0]} ${p[i][1]} ${mid[0]} ${mid[1]}`;
	}
	const last = p[p.length - 1];
	return `${d} L${last[0]} ${last[1]}`;
}
