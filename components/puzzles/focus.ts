/**
 * La plongée dans le décor, en pixels d'écran : l'image de la scène est en `cover` ; on la déplace pour amener la
 * zone au centre de l'écran, puis on la grossit pour que la zone y fasse un carré de `side` pixels.
 */
export function zoomGeometry(focus: { x: number; y: number; size: number }, w: number, h: number, art = 16 / 9) {
	const [dw, dh] = w / h > art ? [w, w / art] : [h * art, h];
	const [ox, oy] = [(w - dw) / 2, (h - dh) / 2];
	const [fx, fy] = [ox + (focus.x / 100) * dw, oy + (focus.y / 100) * dh];
	const side = Math.min(h * 0.74, w * 0.58);
	const zoom = side / ((focus.size / 100) * dw);
	return { fx, fy, tx: w / 2 - fx, ty: h / 2 - fy, zoom, side };
}
