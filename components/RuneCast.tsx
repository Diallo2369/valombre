'use client';

import { useEffect, useMemo, useRef } from 'react';
import { CAST_RUNES } from '@/lib/runes';
import { handDrawn } from './puzzles/DotsBoard';

/** Durée d'un trait, et le temps que la rune reste allumée (ou se brise) avant de s'effacer. */
const STROKE_S = 0.6;
const HOLD_S = 1.6;

/**
 * Une rune tracée sur la scène, après le dé du mage : trait après trait, à main levée, d'un bleu de glace.
 * Réussie, elle s'allume puis s'éteint doucement. Ratée, un trait part de travers, la rune grésille et se brise.
 */
export function RuneCast({ rune, ok, onPeak, onDone }: { rune: string; ok: boolean; onPeak?: (ok: boolean) => void; onDone: () => void }) {
	const paths = useMemo(() => {
		const def = CAST_RUNES[rune];
		if (!def) return [];
		const at = Object.fromEntries(def.dots.map((d) => [d.id, d]));
		const segs = def.solution.map((s) => s.split('-').map((id) => at[id]));
		if (!ok && segs.length > 1) {
			// Le dernier trait part de travers : il rejoint un mauvais point.
			const last = segs[segs.length - 1];
			const wrong = def.dots.find((d) => !segs.some((s) => s.includes(d)) && d !== last[0]) ?? def.dots[0];
			segs[segs.length - 1] = [last[0], { ...wrong, x: wrong.x + 9, y: wrong.y - 6 }];
		}
		return segs.map(([a, b], i) => handDrawn(a, b, i + (ok ? 1 : 7)));
	}, [rune, ok]);

	const drawn = paths.length * STROKE_S;
	const cb = useRef({ onPeak, onDone });
	cb.current = { onPeak, onDone };
	useEffect(() => {
		const peak = window.setTimeout(() => cb.current.onPeak?.(ok), drawn * 1000);
		const done = window.setTimeout(() => cb.current.onDone(), (drawn + HOLD_S + 0.8) * 1000);
		return () => {
			window.clearTimeout(peak);
			window.clearTimeout(done);
		};
	}, [drawn, ok]);

	if (!paths.length) return null;
	return (
		<div className={`rune-cast ${ok ? 'is-ok' : 'is-broken'}`} style={{ '--drawn': `${drawn}s`, '--hold': `${HOLD_S}s` } as React.CSSProperties} aria-hidden>
			<svg viewBox="0 0 100 100" className="rune-cast__svg">
				{paths.map((d, i) => (
					<g key={i} style={{ animationDelay: `${i * STROKE_S}s` }} className="rune-cast__stroke">
						<path d={d} pathLength={1} className="rune-cast__halo" style={{ animationDelay: `${i * STROKE_S}s` }} />
						<path d={d} pathLength={1} className="rune-cast__line" style={{ animationDelay: `${i * STROKE_S}s` }} />
					</g>
				))}
			</svg>
		</div>
	);
}
