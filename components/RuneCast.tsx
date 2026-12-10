'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { CAST_RUNES, SIGILS } from '@/lib/runes';
import type { Stroke } from '@/lib/trace';
import { TraceSurface } from './puzzles/TraceSurface';

/** Le temps d'un trait, la pause entre deux, et combien de temps la bonne rune brille avant de s'effacer. */
const STROKE_MS = 650;
const GAP_MS = 160;
const GLOW_MS = 2200;
/** Points par trait : assez pour que la main tremble un peu. */
const STEPS = 18;

/** Un trait tracé à la main : il ondule un peu de part et d'autre de la ligne droite, ses bouts ne tombent pas pile. */
function handStroke([x1, y1, x2, y2]: [number, number, number, number], seed: number): number[] {
	const [dx, dy] = [x2 - x1, y2 - y1];
	const len = Math.hypot(dx, dy) || 1;
	const [nx, ny] = [-dy / len, dx / len];
	const pts: number[] = [];
	for (let i = 0; i <= STEPS; i += 1) {
		const t = -0.02 + (i / STEPS) * 1.04;
		const w = (Math.sin(t * 7.3 + seed * 1.9) * 1.1 + Math.sin(t * 15.1 + seed * 2.7) * 0.5) * Math.sin(Math.PI * Math.min(1, Math.max(0, t)));
		pts.push(x1 + dx * t + nx * w, y1 + dy * t + ny * w);
	}
	return pts;
}

/**
 * Une rune que trace un héros (le dé du mage), à main levée sur la pierre du décor, avec l'encre de givre et les
 * étincelles du traçage au doigt. La bonne s'allume puis s'efface ; une ratée (une autre rune, tracée quand même)
 * grésille, s'éteint à moitié et reste gravée sur le mur tant qu'on ne quitte pas la scène.
 */
export function RuneCast({ rune, ok, sigil, onPeak, onDone }: { rune: string; ok: boolean; sigil?: string; onPeak?: (ok: boolean) => void; onDone?: () => void }) {
	const cast = CAST_RUNES[rune];
	// La rune choisie ; sinon la bonne, ou une autre au hasard (la main a hésité).
	const segs = useMemo(() => {
		const others = SIGILS.filter((s) => s.id !== cast?.sigil);
		const pick = SIGILS.find((s) => s.id === (sigil ?? (ok ? cast?.sigil : undefined))) ?? others[Math.floor(Math.random() * others.length)];
		return (pick?.strokes ?? []).map((s, i) => handStroke(s, i + (ok ? 1 : 5)));
	}, [cast, ok, sigil]);

	const [strokes, setStrokes] = useState<Stroke[]>([]);
	const [pen, setPen] = useState<[number, number]>();
	const [done, setDone] = useState(false);
	const cb = useRef({ onPeak, onDone });
	cb.current = { onPeak, onDone };

	useEffect(() => {
		if (!segs.length) return;
		const per = STROKE_MS + GAP_MS;
		const total = segs.length * per - GAP_MS;
		const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		let raf = 0;
		let glow = 0;
		const t0 = performance.now();
		const finish = () => {
			setStrokes(segs);
			setPen(undefined);
			setDone(true);
			cb.current.onPeak?.(ok);
			if (ok) glow = window.setTimeout(() => cb.current.onDone?.(), GLOW_MS);
		};
		const frame = (now: number) => {
			// L'horodatage d'une image peut précéder t0 (début de l'image en cours) : jamais de temps négatif.
			const t = Math.max(0, now - t0);
			if (t >= total) return finish();
			const i = Math.min(segs.length - 1, Math.floor(t / per));
			const k = Math.min(1, (t - i * per) / STROKE_MS);
			const seg = segs[i];
			const n = Math.max(2, Math.round(k * (seg.length / 2)));
			const part = seg.slice(0, n * 2);
			setStrokes([...segs.slice(0, i), part]);
			if (k < 1) setPen([part[part.length - 2], part[part.length - 1]]);
			raf = requestAnimationFrame(frame);
		};
		if (calm) finish();
		else raf = requestAnimationFrame(frame);
		return () => {
			cancelAnimationFrame(raf);
			window.clearTimeout(glow);
		};
	}, [segs, ok]);

	if (!cast || !segs.length) return null;
	return (
		<div
			className={`rune-cast ${ok ? 'is-ok' : 'is-broken'}${done ? ' is-done' : ''}`}
			// Largeur explicite (le cadre est en 16:9) : un bloc absolu ne tient pas toujours sa largeur de l'aspect-ratio seul.
			style={{ left: `${cast.at.x}%`, top: `${cast.at.y}%`, height: `${cast.at.h}%`, width: `${(cast.at.h * 9) / 16}%` }}
			aria-hidden="true"
		>
			<TraceSurface ratio={1} strokes={strokes} onChange={() => undefined} tone="frost" label="" pen={pen} className="rune-cast__trace" />
		</div>
	);
}
