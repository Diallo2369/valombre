import { useId } from 'react';
import type { StunKind } from '@/engine/types';

/** L'icône de chaque état qui fait passer son tour. */
export const STUN_ICON = { assomme: '💫', piege: '🪤', folie: '🌀' } as const;
/** L'état en mots (pour les lecteurs d'écran et la bulle d'info). */
export const STUN_LABEL = { assomme: 'sonnée', piege: 'prise au piège', folie: 'folle' } as const;

/**
 * Les mailles du filet, dans un cercle de 100 × 100 : des cordes en diagonale dans les deux sens,
 * des nœuds aux croisements, et un bourrelet tout autour.
 */
const STEP = 16;
const ROPES = Array.from({ length: 13 }, (_, i) => -96 + i * STEP);
const KNOTS = ROPES.flatMap((a) => ROPES.map((b) => ({ x: (a + b) / 2 + 50, y: (b - a) / 2 + 50 }))).filter((k) => (k.x - 50) ** 2 + (k.y - 50) ** 2 < 44 ** 2);

/**
 * Les états qui durent, dessinés sur le jeton tant qu'ils sont là : on voit tout de suite qui est pris au piège,
 * sonné, fou ou qui saigne. Un petit badge dit combien de tours il reste.
 */
export function TokenStatus({ stun, turns = 0, bleed = 0 }: { stun?: StunKind; turns?: number; bleed?: number }) {
	// Un identifiant par filet (plusieurs créatures peuvent être prises en même temps).
	const clip = `net-${useId().replace(/:/g, '')}`;
	if (!stun && !bleed) return null;
	return (
		<>
			{stun === 'piege' ? (
				<span className="status-net" aria-hidden="true">
					<svg viewBox="0 0 100 100">
						<defs>
							<clipPath id={clip}>
								<circle cx="50" cy="50" r="46" />
							</clipPath>
						</defs>
						<g clipPath={`url(#${clip})`}>
							{ROPES.map((o) => (
								<g key={o}>
									<line x1={o} y1="0" x2={o + 100} y2="100" />
									<line x1={o + 100} y1="0" x2={o} y2="100" />
								</g>
							))}
						</g>
						{KNOTS.map((k, i) => (
							<circle key={i} className="status-net__knot" cx={k.x} cy={k.y} r="2.6" />
						))}
						<circle className="status-net__rim" cx="50" cy="50" r="46" />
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
			{bleed ? (
				<span className="status-bleed" aria-hidden="true">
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
		</>
	);
}
