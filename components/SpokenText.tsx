'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';

/** Le texte devance la voix : l'œil lit avant que l'oreille n'entende. Il part avec cette avance… */
const LEAD = 0.12;
/** … et va plus vite qu'elle : la phrase est écrite en entier vers les trois quarts de la réplique. */
const PACE = 1.35;
/** Largeur du fondu, en caractères : une vague douce qui parcourt la phrase, pas un mot qui s'allume d'un coup. */
const SOFTNESS = 40;
/** Lissage (par image) : le texte suit la voix en glissant, sans à-coups quand elle avance par saccades. */
const EASE = 0.12;

/**
 * Le texte d'une réplique, qui s'écrit au rythme de la voix pendant qu'on l'entend :
 * une vague de fondu léger parcourt la phrase, à peu près calée sur la voix, sans bouger la mise en page (la place de la phrase est déjà prise).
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
		const reset = () => spans.forEach((s) => s && (s.style.opacity = ''));
		if (!active || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			reset();
			return;
		}
		let frame = 0;
		// On part un peu avant le début : la première ligne arrive elle aussi en fondu.
		let shown = -SOFTNESS / 2;
		const tick = () => {
			const target = Math.min(1, progress() * PACE + LEAD) * (text.length + SOFTNESS);
			shown += (target - shown) * EASE;
			words.forEach((w, i) => {
				const s = spans[i];
				if (s) s.style.opacity = String(Math.max(0, Math.min(1, (shown - w.start) / SOFTNESS)));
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
		<>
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
		</>
	);
}
