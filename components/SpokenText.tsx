'use client';

import { useEffect, useMemo, useRef } from 'react';

/** Un peu d'avance sur la voix : l'œil lit avant que l'oreille n'entende. */
const LEAD = 0.04;
/** Nombre de caractères sur lesquels un mot passe de transparent à net : plus c'est grand, plus c'est fondu. */
const SOFTNESS = 10;

/**
 * Le texte d'une réplique, qui s'écrit au rythme de la voix pendant qu'on l'entend :
 * chaque mot apparaît en fondu, sans bouger la mise en page (la place de la phrase est déjà prise).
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

	useEffect(() => {
		const spans = refs.current;
		const reset = () => spans.forEach((s) => s && (s.style.opacity = ''));
		if (!active || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			reset();
			return;
		}
		let frame = 0;
		const tick = () => {
			const shown = Math.min(1, progress() + LEAD) * text.length;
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
