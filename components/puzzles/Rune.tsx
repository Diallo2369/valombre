import { runeStrokes } from '@/lib/runes';

/** Une rune des veilleurs (ou, pour un espace ou un signe inconnu, un petit blanc). */
export function Rune({ letter, className = 'rune' }: { letter: string; className?: string }) {
	const strokes = runeStrokes(letter);
	if (!strokes.length) return <span className={`${className} ${className}--space`} aria-hidden="true" />;
	return (
		<svg className={className} viewBox="-1 -1 6 8" aria-hidden="true">
			{strokes.map(([x1, y1, x2, y2], i) => (
				<line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
			))}
		</svg>
	);
}
