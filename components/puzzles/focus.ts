/**
 * Un morceau de l'image de la scène, en gros plan, comme fond d'un plateau (`puzzle.focus`) : l'image entière est
 * agrandie et décalée pour que le cadre montre la zone visée, centrée sur (`x`, `y`) et large de `size` % de l'image.
 * `ratio` : largeur / hauteur du plateau ; `art` : celui de l'image (16/9 pour les illustrations du jeu).
 */
export function focusStyle(url: string, focus: { x: number; y: number; size: number }, ratio: number, art = 16 / 9): React.CSSProperties {
	const cw = focus.size / 100;
	const ch = Math.min(1, (cw * art) / ratio);
	const pos = (c: number, span: number) => (span >= 1 ? 50 : Math.max(0, Math.min(100, ((c / 100 - span / 2) / (1 - span)) * 100)));
	return {
		backgroundImage: `url(${url})`,
		backgroundSize: `${100 / cw}% auto`,
		backgroundPosition: `${pos(focus.x, cw)}% ${pos(focus.y, ch)}%`,
	};
}
