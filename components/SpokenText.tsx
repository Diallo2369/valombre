'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';

/** Le texte devance la voix : l'œil lit avant que l'oreille n'entende. Il part avec cette avance… */
const LEAD = 0.2;
/** … et va plus vite qu'elle : la phrase est écrite en entier vers la moitié de la réplique. */
const PACE = 2;
/** Largeur de la vague, en caractères : chaque mot passe du flou au net sur cette distance, puis sa lueur s'éteint sur autant. */
const SOFTNESS = 28;
/** Lissage (par image) : le texte suit la voix en glissant, sans à-coups quand elle avance par saccades. */
const EASE = 0.18;

/**
 * Le texte d'une réplique, qui s'écrit au rythme de la voix pendant qu'on l'entend :
 * une vague parcourt la phrase (chaque mot sort du flou en montant, avec une lueur dorée qui s'éteint), à peu près calée sur la voix, sans bouger la mise en page (la place de la phrase est déjà prise).
 * Hors lecture, le texte est simplement affiché en entier.
 */
export function SpokenText({ text, active, progress }: { text: string; active: boolean; progress: () => number }) {
	const words = useMemo(() => {
		let at = 0;
		return text.split(/(\s+)/).map((part) => {
			const start = at;
			at += part.length;
			return { part, start, space: /^\s+$/.test(part) };
		});
	}, [text]);
	const refs = useRef<(HTMLSpanElement | null)[]>([]);

	// Avant l'affichage : sinon la phrase entière apparaît une image, puis disparaît pour s'écrire.
	useLayoutEffect(() => {
		const spans = refs.current;
		const reset = () => spans.forEach((sp) => sp && (sp.style.removeProperty('--t'), sp.style.removeProperty('--g')));
		if (!active || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			reset();
			return;
		}
		let frame = 0;
		// On part un peu avant le début : la première ligne arrive elle aussi en fondu.
		let shown = -SOFTNESS / 2;
		const tick = () => {
			const target = Math.min(1, progress() * PACE + LEAD) * (text.length + 2 * SOFTNESS);
			shown += (target - shown) * EASE;
			words.forEach((w, i) => {
				const sp = spans[i];
				if (!sp) return;
				// u : 0 → 1 le mot apparaît (flou → net, il monte), 1 → 2 sa lueur dorée s'éteint.
				const u = Math.max(0, Math.min(2, (shown - w.start) / SOFTNESS));
				sp.style.setProperty('--t', Math.min(1, u).toFixed(3));
				sp.style.setProperty('--g', (u <= 1 ? u : 2 - u).toFixed(3));
			});
			frame = requestAnimationFrame(tick);
		};
		tick();
		return () => {
			cancelAnimationFrame(frame);
			reset();
		};
	}, [active, progress, text, words]);

	return (
		// Pendant la lecture, l'animation est menée image par image (pas de transition qui la ralentirait).
		<span className={`spoken${active ? ' is-live' : ''}`}>
			{words.map((w, i) =>
				w.space ? (
					w.part
				) : (
					<span
						key={i}
						className="spoken__word"
						ref={(el) => {
							refs.current[i] = el;
						}}
					>
						{w.part}
					</span>
				),
			)}
		</span>
	);
}
