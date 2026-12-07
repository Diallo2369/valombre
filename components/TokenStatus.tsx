import type { StunKind } from '@/engine/types';

/** L'icône de chaque état qui fait passer son tour. */
export const STUN_ICON = { assomme: '💫', piege: '🪤', folie: '🌀' } as const;
/** L'état en mots (pour les lecteurs d'écran et la bulle d'info). */
export const STUN_LABEL = { assomme: 'sonnée', piege: 'prise au piège', folie: 'folle' } as const;

type Pt = [number, number];

/** Un point de la courbe (Bézier quadratique) d'une mâchoire, sa tangente et sa normale. */
function onJaw(t: number, a: Pt, c: Pt, b: Pt) {
	const u = 1 - t;
	const x = u * u * a[0] + 2 * u * t * c[0] + t * t * b[0];
	const y = u * u * a[1] + 2 * u * t * c[1] + t * t * b[1];
	const dx = 2 * u * (c[0] - a[0]) + 2 * t * (b[0] - c[0]);
	const dy = 2 * u * (c[1] - a[1]) + 2 * t * (b[1] - c[1]);
	const len = Math.hypot(dx, dy) || 1;
	return { x, y, nx: -dy / len, ny: dx / len, tx: dx / len, ty: dy / len };
}

/** Les dents d'une mâchoire : des triangles posés sur la courbe, pointés vers l'intérieur (`dir`). */
function teeth(jaw: [Pt, Pt, Pt], dir: 1 | -1, n: number) {
	return Array.from({ length: n }, (_, i) => {
		const p = onJaw((i + 1) / (n + 1), ...jaw);
		const w = 4.2;
		const h = 10 * dir;
		return `${p.x - p.tx * w},${p.y - p.ty * w} ${p.x + p.nx * h},${p.y + p.ny * h} ${p.x + p.tx * w},${p.y + p.ty * w}`;
	});
}

/** Les deux mâchoires d'acier, refermées sur la créature (vue de face) : leurs dents s'emboîtent. */
const BACK: [Pt, Pt, Pt] = [
	[8, 46],
	[50, 8],
	[92, 46],
];
const FRONT: [Pt, Pt, Pt] = [
	[8, 46],
	[50, 78],
	[92, 46],
];
const BACK_TEETH = teeth(BACK, 1, 7);
const FRONT_TEETH = teeth(FRONT, -1, 6);
const jawPath = ([a, c, b]: [Pt, Pt, Pt]) => `M${a[0]} ${a[1]} Q${c[0]} ${c[1]} ${b[0]} ${b[1]}`;

/**
 * Les états qui durent, dessinés sur le jeton tant qu'ils sont là : on voit tout de suite qui est pris au piège,
 * sonné, fou ou empoisonné. Un petit badge dit combien de tours il reste ; 🔮 marque une créature qui résiste aux sorts,
 * 📣 une créature provoquée par le guerrier.
 */
export function TokenStatus({ stun, turns = 0, poison = 0, resist = 0, taunt = false }: { stun?: StunKind; turns?: number; poison?: number; resist?: number; taunt?: boolean }) {
	if (!stun && !poison && !resist && !taunt) return null;
	return (
		<>
			{stun === 'piege' ? (
				<span className="status-jaws" aria-hidden="true">
					<svg viewBox="0 0 100 84">
						<ellipse className="status-jaws__plate" cx="50" cy="48" rx="32" ry="10" />
						{[BACK, FRONT].map((jaw, j) => (
							<g key={j}>
								{(j ? FRONT_TEETH : BACK_TEETH).map((p, i) => (
									<polygon key={i} className="status-jaws__tooth" points={p} />
								))}
								<path className="status-jaws__jaw" d={jawPath(jaw)} />
							</g>
						))}
						<circle className="status-jaws__hinge" cx="8" cy="46" r="6" />
						<circle className="status-jaws__hinge" cx="92" cy="46" r="6" />
					</svg>
				</span>
			) : null}
			{stun === 'assomme' ? (
				<span className="status-dizzy" aria-hidden="true">
					<span>★</span>
					<span>★</span>
					<span>★</span>
				</span>
			) : null}
			{stun === 'folie' ? (
				<span className="status-madness" aria-hidden="true">
					<span className="status-madness__spiral" />
					<span className="status-madness__q">?</span>
					<span className="status-madness__q">!</span>
					<span className="status-madness__q">?</span>
				</span>
			) : null}
			{poison ? (
				<span className="status-poison" aria-hidden="true">
					<span />
					<span />
					<span />
					<span />
				</span>
			) : null}
			{stun && turns > 0 ? (
				<span className={`status-turns status-turns--${stun}`} aria-hidden="true">
					{STUN_ICON[stun]} {turns}
				</span>
			) : null}
			{resist || taunt ? (
				<span className="status-tags" aria-hidden="true">
					{taunt ? <span>📣</span> : null}
					{resist ? <span>🔮{resist > 1 ? resist : ''}</span> : null}
				</span>
			) : null}
		</>
	);
}
