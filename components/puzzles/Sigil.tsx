import { SIGILS } from '@/lib/runes';

/** Une grande rune des veilleurs (lib/runes SIGILS), dessinée en traits dans un carré : sur le parchemin, sur un choix. */
export function Sigil({ id, className }: { id: string; className?: string }) {
	const s = SIGILS.find((x) => x.id === id);
	if (!s) return null;
	return (
		<svg className={className} viewBox="0 0 100 100" aria-hidden="true">
			{s.strokes.map(([x1, y1, x2, y2], i) => (
				<line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
			))}
		</svg>
	);
}
