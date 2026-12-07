/**
 * Le moteur d'effets du combat, dessiné par la carte graphique (PixiJS, en WebGL), posé en transparence sur le plateau.
 *
 * - Les coordonnées sont celles du plateau (unités du viewBox : BOARD_W × BOARD_H) ; la scène est mise à l'échelle du canvas.
 * - Les particules (points, étincelles, étoiles, anneaux, glyphes, reflets) sont des petites images lumineuses dessinées
 *   une seule fois, puis recopiées par la carte graphique en lumière additive : c'est le gros du travail, et il ne coûte presque rien.
 * - Les dessins libres de la bibliothèque (entailles, flèches, filet, tourbillon…) gardent leur code « façon canvas 2D » :
 *   `FxCtx` traduit chaque tracé en formes PixiJS. Le halo néon, qui coûtait cher en canvas 2D (shadowBlur), devient
 *   des traits plus larges et transparents superposés.
 * - Le moteur ne tourne (requestAnimationFrame) que tant qu'un effet est en cours. Sans WebGL, il ne dessine rien
 *   (le combat continue normalement, sans effets).
 * - `?fps` dans l'adresse affiche un petit compteur d'images par seconde (pour les tests).
 */
import type { Container, Graphics, Renderer, Sprite, Texture } from 'pixi.js';

export interface P {
	x: number;
	y: number;
}

/** Une particule : un point qui bouge, grossit ou rétrécit, et s'éteint. */
export interface Particle {
	x: number;
	y: number;
	vx?: number;
	vy?: number;
	/** Accélération (gravité, poussée). */
	ax?: number;
	ay?: number;
	/** Freinage par seconde (0 : aucun, 0.9 : très fort). */
	drag?: number;
	/** Durée de vie et retard avant d'apparaître, en ms. */
	life: number;
	delay?: number;
	size: number;
	sizeEnd?: number;
	color: string;
	alpha?: number;
	/** « twinkle » : une étincelle de lumière à 4 branches, façon reflet. */
	shape?: 'dot' | 'spark' | 'star' | 'ring' | 'glyph' | 'twinkle';
	glyph?: string;
	rot?: number;
	vr?: number;
	age?: number;
	/** Style néon : forme pleine et brillante, avec un halo coloré et un cœur blanc (sauf si core vaut false). */
	neon?: boolean;
	core?: boolean;
}

/** L'encre des contours BD (bulles d'onomatopées). */
export const INK = '#16111c';

/** Un dessin libre, animé de t = 0 à t = 1 sur sa durée. */
export interface Draw {
	life: number;
	delay?: number;
	age?: number;
	draw: (ctx: FxCtx, t: number, eng: FxEngine) => void;
}

type Pixi = typeof import('pixi.js');

/** Densité de pixels des effets : les halos n'ont pas besoin d'une résolution « retina » (c'est ce qui fatigue les tablettes). */
const MAX_RES = 1.5;

/* ================= Couleurs ================= */

const colorCache = new Map<string, [number, number]>();

/** Une couleur CSS (#rgb, #rrggbb, rgb(…), rgba(…), avec ou sans « / alpha ») → [couleur, opacité]. */
export function parseColor(css: string): [number, number] {
	const hit = colorCache.get(css);
	if (hit) return hit;
	let out: [number, number] = [0xffffff, 1];
	const s = css.trim();
	if (s[0] === '#') {
		let h = s.slice(1);
		if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
		out = [parseInt(h.slice(0, 6), 16), h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1];
	} else {
		const m = /rgba?\(([^)]+)\)/i.exec(s);
		if (m) {
			const parts = m[1].split(/[\s,/]+/).filter(Boolean);
			const ch = (v: string) => Math.max(0, Math.min(255, Math.round(v.endsWith('%') ? (parseFloat(v) * 255) / 100 : parseFloat(v))));
			const a = parts[3] === undefined ? 1 : parts[3].endsWith('%') ? parseFloat(parts[3]) / 100 : parseFloat(parts[3]);
			out = [(ch(parts[0]) << 16) | (ch(parts[1]) << 8) | ch(parts[2]), a];
		}
	}
	colorCache.set(css, out);
	return out;
}

/* ================= Le « faux canvas 2D » qui dessine avec PixiJS ================= */

/** Un dégradé radial, retenu tel quel : à la peinture, il devient une image floue posée par la carte graphique. */
export class FxGradient {
	stops: [number, string][] = [];
	constructor(
		readonly x0: number,
		readonly y0: number,
		readonly r0: number,
		readonly x1: number,
		readonly y1: number,
		readonly r1: number,
	) {}
	addColorStop(at: number, color: string) {
		this.stops.push([at, color]);
	}
}

type M = [number, number, number, number, number, number];

interface CtxState {
	m: M;
	globalAlpha: number;
	globalCompositeOperation: string;
	fillStyle: string | FxGradient;
	strokeStyle: string;
	lineWidth: number;
	lineCap: 'butt' | 'round' | 'square';
	lineJoin: 'miter' | 'round' | 'bevel';
	shadowBlur: number;
	shadowColor: string;
	font: string;
	textAlign: string;
	textBaseline: string;
}

const freshState = (): CtxState => ({
	m: [1, 0, 0, 1, 0, 0],
	globalAlpha: 1,
	globalCompositeOperation: 'lighter',
	fillStyle: '#000',
	strokeStyle: '#000',
	lineWidth: 1,
	lineCap: 'butt',
	lineJoin: 'miter',
	shadowBlur: 0,
	shadowColor: 'transparent',
	font: '10px sans-serif',
	textAlign: 'start',
	textBaseline: 'alphabetic',
});

interface SubPath {
	pts: number[];
	closed: boolean;
}

/**
 * Ce que voient les dessins de la bibliothèque : la même interface qu'un canvas 2D (le sous-ensemble utilisé),
 * mais chaque tracé part dans des formes PixiJS. Les chemins sont aplatis ici (arcs et courbes en segments),
 * avec la transformation déjà appliquée.
 */
export class FxCtx {
	private s: CtxState = freshState();
	private stack: CtxState[] = [];
	private path: SubPath[] = [];
	private cur: SubPath | null = null;

	constructor(private eng: FxEngine) {}

	/** Avant chaque dessin : état neuf (lumière additive par défaut, comme le reste du moteur). */
	reset() {
		this.s = freshState();
		this.stack = [];
		this.path = [];
		this.cur = null;
	}

	/* ---- état ---- */
	get globalAlpha() { return this.s.globalAlpha; }
	set globalAlpha(v: number) { this.s.globalAlpha = v; }
	get globalCompositeOperation() { return this.s.globalCompositeOperation; }
	set globalCompositeOperation(v: string) { this.s.globalCompositeOperation = v; }
	get fillStyle(): string | FxGradient { return this.s.fillStyle; }
	set fillStyle(v: string | FxGradient) { this.s.fillStyle = v; }
	get strokeStyle() { return this.s.strokeStyle; }
	set strokeStyle(v: string) { this.s.strokeStyle = v; }
	get lineWidth() { return this.s.lineWidth; }
	set lineWidth(v: number) { this.s.lineWidth = v; }
	get lineCap() { return this.s.lineCap; }
	set lineCap(v: CtxState['lineCap']) { this.s.lineCap = v; }
	get lineJoin() { return this.s.lineJoin; }
	set lineJoin(v: CtxState['lineJoin']) { this.s.lineJoin = v; }
	get shadowBlur() { return this.s.shadowBlur; }
	set shadowBlur(v: number) { this.s.shadowBlur = v; }
	get shadowColor() { return this.s.shadowColor; }
	set shadowColor(v: string) { this.s.shadowColor = v; }
	get font() { return this.s.font; }
	set font(v: string) { this.s.font = v; }
	get textAlign() { return this.s.textAlign; }
	set textAlign(v: string) { this.s.textAlign = v; }
	get textBaseline() { return this.s.textBaseline; }
	set textBaseline(v: string) { this.s.textBaseline = v; }

	save() {
		this.stack.push({ ...this.s, m: [...this.s.m] as M });
	}
	restore() {
		const prev = this.stack.pop();
		if (prev) this.s = prev;
	}

	/* ---- transformations ---- */
	translate(x: number, y: number) {
		const m = this.s.m;
		m[4] += m[0] * x + m[2] * y;
		m[5] += m[1] * x + m[3] * y;
	}
	rotate(a: number) {
		const [ma, mb, mc, md] = this.s.m;
		const c = Math.cos(a);
		const s = Math.sin(a);
		this.s.m[0] = ma * c + mc * s;
		this.s.m[1] = mb * c + md * s;
		this.s.m[2] = mc * c - ma * s;
		this.s.m[3] = md * c - mb * s;
	}
	scale(x: number, y: number) {
		const m = this.s.m;
		m[0] *= x;
		m[1] *= x;
		m[2] *= y;
		m[3] *= y;
	}
	/** Facteur d'agrandissement moyen de la transformation (pour les épaisseurs de trait et les textes). */
	private get k() {
		const [a, b, c, d] = this.s.m;
		return Math.sqrt(Math.abs(a * d - b * c)) || 1;
	}
	private tx(x: number, y: number): [number, number] {
		const [a, b, c, d, e, f] = this.s.m;
		return [a * x + c * y + e, b * x + d * y + f];
	}

	/* ---- chemins ---- */
	beginPath() {
		this.path = [];
		this.cur = null;
	}
	moveTo(x: number, y: number) {
		this.cur = { pts: [...this.tx(x, y)], closed: false };
		this.path.push(this.cur);
	}
	lineTo(x: number, y: number) {
		if (!this.cur) return this.moveTo(x, y);
		this.cur.pts.push(...this.tx(x, y));
	}
	closePath() {
		if (!this.cur) return;
		this.cur.closed = true;
		const [x, y] = this.cur.pts;
		this.cur = { pts: [x, y], closed: false };
		this.path.push(this.cur);
	}
	/** Un arc, aplati en segments (comme en canvas 2D, il se raccorde au point courant). */
	arc(cx: number, cy: number, r: number, a0: number, a1: number, ccw = false) {
		this.ellipse(cx, cy, r, r, 0, a0, a1, ccw);
	}
	ellipse(cx: number, cy: number, rx: number, ry: number, rot: number, a0: number, a1: number, ccw = false) {
		let span = a1 - a0;
		if (!ccw && span < 0) span = (span % (Math.PI * 2)) + Math.PI * 2;
		if (ccw && span > 0) span = (span % (Math.PI * 2)) - Math.PI * 2;
		if (Math.abs(a1 - a0) >= Math.PI * 2) span = ccw ? -Math.PI * 2 : Math.PI * 2;
		const r = Math.max(rx, ry) * this.k * this.eng.scale;
		const n = Math.max(6, Math.min(72, Math.ceil((Math.abs(span) / (Math.PI * 2)) * Math.max(12, Math.sqrt(r) * 5))));
		const cr = Math.cos(rot);
		const sr = Math.sin(rot);
		for (let i = 0; i <= n; i += 1) {
			const a = a0 + (span * i) / n;
			const ex = Math.cos(a) * rx;
			const ey = Math.sin(a) * ry;
			this.lineTo(cx + ex * cr - ey * sr, cy + ex * sr + ey * cr);
		}
	}
	quadraticCurveTo(cpx: number, cpy: number, x: number, y: number) {
		if (!this.cur) this.moveTo(cpx, cpy);
		const pts = this.cur!.pts;
		// Le point courant est déjà transformé : on le ramène dans le repère local.
		const [sx, sy] = this.untx(pts[pts.length - 2], pts[pts.length - 1]);
		for (let i = 1; i <= 10; i += 1) {
			const t = i / 10;
			const u = 1 - t;
			this.lineTo(u * u * sx + 2 * u * t * cpx + t * t * x, u * u * sy + 2 * u * t * cpy + t * t * y);
		}
	}
	private untx(X: number, Y: number): [number, number] {
		const [a, b, c, d, e, f] = this.s.m;
		const det = a * d - b * c || 1;
		const x = X - e;
		const y = Y - f;
		return [(d * x - c * y) / det, (a * y - b * x) / det];
	}

	createRadialGradient(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) {
		return new FxGradient(x0, y0, r0, x1, y1, r1);
	}

	/* ---- peinture ---- */
	fill() {
		const st = this.s;
		if (st.fillStyle instanceof FxGradient) {
			const g = st.fillStyle;
			const [x, y] = this.tx(g.x1, g.y1);
			this.eng.paintGradient(g, x, y, g.r1 * this.k, st.globalAlpha, st.globalCompositeOperation);
			return;
		}
		const [color, a] = parseColor(st.fillStyle);
		const alpha = a * st.globalAlpha;
		if (alpha <= 0.003) return;
		const shapes = this.path.filter((p) => p.pts.length >= 6);
		if (!shapes.length) return;
		if (st.shadowBlur > 0) {
			// Le halo du remplissage : le contour, large et transparent, en lumière.
			const [hc, ha] = parseColor(st.shadowColor);
			const g = this.eng.gfx('lighter');
			for (const p of shapes) g.poly(p.pts, true).stroke({ width: st.shadowBlur * this.k * 0.9, color: hc, alpha: ha * st.globalAlpha * 0.35, join: 'round', cap: 'round' });
		}
		const g = this.eng.gfx(st.globalCompositeOperation);
		for (const p of shapes) g.poly(p.pts, true).fill({ color, alpha });
	}

	stroke() {
		const st = this.s;
		const [color, a] = parseColor(st.strokeStyle);
		const alpha = a * st.globalAlpha;
		if (alpha <= 0.003) return;
		const lines = this.path.filter((p) => p.pts.length >= 4);
		if (!lines.length) return;
		const width = Math.max(0.3, st.lineWidth * this.k);
		if (st.shadowBlur > 0) {
			// Le halo du trait : deux traits plus larges et transparents, en lumière.
			const [hc, ha] = parseColor(st.shadowColor);
			const blur = st.shadowBlur * this.k;
			const g = this.eng.gfx('lighter');
			for (const p of lines) {
				g.poly(p.pts, p.closed).stroke({ width: width + blur * 1.3, color: hc, alpha: ha * st.globalAlpha * 0.18, cap: 'round', join: 'round' });
				g.poly(p.pts, p.closed).stroke({ width: width + blur * 0.55, color: hc, alpha: ha * st.globalAlpha * 0.3, cap: 'round', join: 'round' });
			}
		}
		const g = this.eng.gfx(st.globalCompositeOperation);
		for (const p of lines) g.poly(p.pts, p.closed).stroke({ width, color, alpha, cap: st.lineCap, join: st.lineJoin });
	}

	fillText(text: string, x: number, y: number) {
		this.text(text, x, y, false);
	}
	strokeText(text: string, x: number, y: number) {
		this.text(text, x, y, true);
	}
	private text(text: string, x: number, y: number, stroke: boolean) {
		const st = this.s;
		const [, a] = parseColor(stroke ? st.strokeStyle : (st.fillStyle as string));
		const alpha = a * st.globalAlpha;
		if (alpha <= 0.003) return;
		const [X, Y] = this.tx(x, y);
		const [ma, mb] = this.s.m;
		this.eng.paintText(
			{
				text,
				font: st.font,
				color: stroke ? st.strokeStyle : (st.fillStyle as string),
				stroke,
				lineWidth: st.lineWidth,
				shadowColor: st.shadowColor,
				shadowBlur: stroke ? 0 : st.shadowBlur,
				align: st.textAlign,
				baseline: st.textBaseline,
			},
			X,
			Y,
			Math.atan2(mb, ma),
			this.k,
			alpha,
			st.globalCompositeOperation,
		);
	}
}

interface TextSpec {
	text: string;
	font: string;
	color: string;
	stroke: boolean;
	lineWidth: number;
	shadowColor: string;
	shadowBlur: number;
	align: string;
	baseline: string;
}

/* ================= Le moteur ================= */

const BLEND: Record<string, 'add' | 'normal'> = { lighter: 'add', 'source-over': 'normal' };

export class FxEngine {
	private particles: Particle[] = [];
	private draws: Draw[] = [];
	private raf = 0;
	private last = 0;
	private ctx: FxCtx;
	/** Unités du plateau → pixels CSS du canvas. */
	scale = 1;
	/**
	 * Vitesse des effets (1 : temps réel). Plus lent, façon jeu de tactique : on a le temps de voir chaque coup.
	 * Les durées écrites dans les effets sont en « temps d'effet » ; real() les convertit en vraies ms.
	 */
	speed = 0.6;
	/** Qualité (1 : tout ; elle baisse toute seule si l'appareil peine) : moins de particules par gerbe. */
	private quality = 1;
	private slowFrames = 0;

	private pixi: Pixi | null = null;
	private renderer: Renderer | null = null;
	private stage: Container | null = null;
	private drawLayer: Container | null = null;
	private particleLayer: Container | null = null;
	private res = 1;
	private dead = false;

	/** Les objets PixiJS réutilisés d'une image à l'autre. */
	private gfxPool: Graphics[] = [];
	private gfxUsed = 0;
	private spritePool: Sprite[] = [];
	private spriteUsed = 0;
	private partPool: Sprite[] = [];
	private textures = new Map<string, Texture>();
	/** Le Graphics en cours (on y accumule les formes tant que le mode de fusion ne change pas). */
	private openGfx: Graphics | null = null;
	private openBlend = '';

	private fpsEl: HTMLElement | null = null;
	private fpsFrames = 0;
	private fpsAt = 0;

	/** Convertit une durée d'effet en millisecondes réelles. */
	real(ms: number) {
		return Math.round(ms / this.speed);
	}

	constructor(
		private canvas: HTMLCanvasElement,
		private boardW: number,
		private boardH: number,
	) {
		this.ctx = new FxCtx(this);
		void this.init();
		if (typeof location !== 'undefined' && new URLSearchParams(location.search).has('fps')) {
			this.fpsEl = document.createElement('div');
			this.fpsEl.style.cssText = 'position:fixed;left:8px;top:8px;z-index:9999;padding:4px 8px;border-radius:6px;background:#000c;color:#7dff8a;font:700 12px monospace;pointer-events:none';
			this.fpsEl.textContent = 'fx : prêt';
			document.body.appendChild(this.fpsEl);
		}
	}

	/** PixiJS est chargé à la demande (il ne pèse rien tant qu'on ne combat pas). */
	private async init() {
		try {
			const pixi = await import('pixi.js');
			if (this.dead) return;
			this.res = Math.min(window.devicePixelRatio || 1, MAX_RES);
			const renderer = await pixi.autoDetectRenderer({
				canvas: this.canvas,
				preference: 'webgl',
				backgroundAlpha: 0,
				antialias: true,
				resolution: this.res,
				autoDensity: false,
				width: Math.max(1, this.canvas.offsetWidth),
				height: Math.max(1, this.canvas.offsetHeight),
			});
			if (this.dead) {
				renderer.destroy();
				return;
			}
			this.pixi = pixi;
			this.renderer = renderer;
			this.stage = new pixi.Container();
			this.drawLayer = new pixi.Container();
			this.particleLayer = new pixi.Container();
			this.stage.addChild(this.drawLayer, this.particleLayer);
			this.resize();
		} catch {
			// Pas de WebGL : pas d'effets, mais le combat continue.
			this.pixi = null;
		}
	}

	/** À appeler quand le plateau change de taille. */
	resize() {
		// Taille de mise en page (offsetWidth), pas getBoundingClientRect : la table est penchée en 3D,
		// et la boîte projetée ne correspond plus aux coordonnées du plateau.
		const w = Math.max(1, this.canvas.offsetWidth);
		const h = Math.max(1, this.canvas.offsetHeight);
		this.scale = w / this.boardW;
		if (!this.renderer || !this.stage) return;
		this.renderer.resize(w, h, this.res);
		this.stage.scale.set(this.scale);
		if (!this.raf) this.renderer.render(this.stage);
	}

	add(p: Particle) {
		this.particles.push({ age: 0, alpha: 1, vx: 0, vy: 0, ax: 0, ay: 0, drag: 0, rot: 0, vr: 0, shape: 'dot', ...p });
		this.start();
	}

	draw(d: Draw) {
		this.draws.push({ age: 0, ...d });
		this.start();
	}

	/** Une gerbe de particules autour d'un point (moins nombreuses si l'appareil peine). */
	burst(at: P, n: number, opts: Omit<Partial<Particle>, 'color'> & { speed: number; spread?: number; angle?: number; color: string | string[] }) {
		const { speed, spread = Math.PI * 2, angle = 0, color, ...rest } = opts;
		const count = Math.max(1, Math.round(n * this.quality));
		for (let i = 0; i < count; i += 1) {
			const a = angle - spread / 2 + Math.random() * spread;
			const v = speed * (0.4 + Math.random() * 0.8);
			this.add({
				x: at.x,
				y: at.y,
				vx: Math.cos(a) * v,
				vy: Math.sin(a) * v,
				life: 500,
				size: 3,
				...rest,
				color: Array.isArray(color) ? color[i % color.length] : color,
			});
		}
	}

	clear() {
		this.particles = [];
		this.draws = [];
		cancelAnimationFrame(this.raf);
		this.raf = 0;
		this.flush();
	}

	/** Libère la carte graphique (à la fin du combat). */
	destroy() {
		this.clear();
		this.dead = true;
		this.fpsEl?.remove();
		for (const t of this.textures.values()) t.destroy(true);
		this.textures.clear();
		this.renderer?.destroy();
		this.renderer = null;
		this.stage = null;
	}

	get size() {
		return { w: this.boardW, h: this.boardH };
	}

	private start() {
		if (this.raf) return;
		this.last = performance.now();
		this.raf = requestAnimationFrame(this.tick);
	}

	/** Vide l'écran (plus aucun effet). */
	private flush() {
		if (!this.renderer || !this.stage) return;
		this.drawLayer!.removeChildren();
		this.particleLayer!.removeChildren();
		this.renderer.render(this.stage);
	}

	private tick = (now: number) => {
		const frame = now - this.last;
		const dt = Math.min(50, frame) * this.speed;
		this.last = now;
		this.adapt(frame, now);

		// Les dessins libres : on recompose les formes à chaque image.
		this.beginFrame();
		this.draws = this.draws.filter((d) => {
			d.age = (d.age ?? 0) + dt;
			const local = d.age - (d.delay ?? 0);
			if (local < 0) return true;
			if (local > d.life) return false;
			if (this.pixi) {
				this.ctx.reset();
				d.draw(this.ctx, local / d.life, this);
			}
			return true;
		});

		// Les particules : de simples images que la carte graphique déplace.
		const s = dt / 1000;
		let used = 0;
		this.particles = this.particles.filter((p) => {
			p.age = (p.age ?? 0) + dt;
			const local = p.age - (p.delay ?? 0);
			if (local < 0) return true;
			if (local > p.life) return false;
			const t = local / p.life;
			p.vx = (p.vx! + p.ax! * s) * (1 - p.drag! * s);
			p.vy = (p.vy! + p.ay! * s) * (1 - p.drag! * s);
			p.x += p.vx * s;
			p.y += p.vy * s;
			p.rot! += p.vr! * s;
			if (this.pixi) {
				const size = p.size + ((p.sizeEnd ?? p.size) - p.size) * t;
				const alpha = p.alpha! * (t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85);
				if (alpha > 0.003 && size > 0.05) this.placeParticle(used++, p, size, alpha);
			}
			return true;
		});

		if (this.renderer && this.stage) {
			const layer = this.particleLayer!;
			if (layer.children.length > used) layer.removeChildren(used);
			this.renderer.render(this.stage);
		}

		if (this.particles.length || this.draws.length) this.raf = requestAnimationFrame(this.tick);
		else {
			this.raf = 0;
			this.flush();
		}
	};

	/** Si l'appareil peine (images trop lentes), on allège les gerbes ; le compteur ?fps est mis à jour. */
	private adapt(frame: number, now: number) {
		if (frame > 28 && frame < 200) this.slowFrames += 1;
		else this.slowFrames = Math.max(0, this.slowFrames - 0.5);
		if (this.slowFrames > 20 && this.quality > 0.4) {
			this.quality = Math.max(0.4, this.quality - 0.2);
			this.slowFrames = 0;
		}
		if (!this.fpsEl) return;
		this.fpsFrames += 1;
		if (now - this.fpsAt > 500) {
			const fps = Math.round((this.fpsFrames * 1000) / (now - this.fpsAt));
			this.fpsEl.textContent = `fx ${fps} i/s · ${this.particles.length} particules · qualité ${Math.round(this.quality * 100)} %${this.pixi ? '' : ' · sans WebGL'}`;
			this.fpsFrames = 0;
			this.fpsAt = now;
		}
	}

	/* ---------- les dessins libres ---------- */

	private beginFrame() {
		if (!this.drawLayer) return;
		this.drawLayer.removeChildren();
		this.gfxUsed = 0;
		this.spriteUsed = 0;
		this.openGfx = null;
		this.openBlend = '';
	}

	/** Le Graphics où tracer, pour ce mode de fusion (un nouveau dès que le mode change, pour garder l'ordre des couches). */
	gfx(op: string): Graphics {
		const blend = BLEND[op] ?? 'add';
		if (this.openGfx && this.openBlend === blend) return this.openGfx;
		const pixi = this.pixi!;
		let g = this.gfxPool[this.gfxUsed];
		if (!g) {
			g = new pixi.Graphics();
			this.gfxPool.push(g);
		}
		this.gfxUsed += 1;
		g.clear();
		g.blendMode = blend;
		this.drawLayer!.addChild(g);
		this.openGfx = g;
		this.openBlend = blend;
		return g;
	}

	private sprite(texture: Texture, op: string): Sprite {
		const pixi = this.pixi!;
		let sp = this.spritePool[this.spriteUsed];
		if (!sp) {
			sp = new pixi.Sprite(texture);
			this.spritePool.push(sp);
		}
		this.spriteUsed += 1;
		sp.texture = texture;
		sp.blendMode = BLEND[op] ?? 'add';
		sp.rotation = 0;
		sp.tint = 0xffffff;
		this.drawLayer!.addChild(sp);
		// Une image coupe le Graphics en cours : les tracés suivants passent par-dessus.
		this.openGfx = null;
		return sp;
	}

	/** Un dégradé radial (halo, fumée, nuage) : une image floue, dessinée une fois par jeu de couleurs. */
	paintGradient(g: FxGradient, x: number, y: number, r: number, alpha: number, op: string) {
		if (r <= 0.1 || alpha <= 0.003) return;
		const ox = Math.round(((g.x0 - g.x1) / (g.r1 || 1)) * 10) / 10;
		const oy = Math.round(((g.y0 - g.y1) / (g.r1 || 1)) * 10) / 10;
		const key = `grad|${ox}|${oy}|${g.stops.map(([a, c]) => `${a}:${c}`).join(',')}`;
		const tex = this.texture(key, 128, 128, (c) => {
			const gr = c.createRadialGradient(64 + ox * 64, 64 + oy * 64, (g.r0 / (g.r1 || 1)) * 64, 64, 64, 64);
			for (const [at, col] of g.stops) gr.addColorStop(at, col);
			c.fillStyle = gr;
			c.fillRect(0, 0, 128, 128);
		});
		const sp = this.sprite(tex, op);
		sp.anchor.set(0.5);
		sp.position.set(x, y);
		sp.scale.set(r / 64);
		sp.alpha = alpha;
	}

	/** Un texte (onomatopée, rune, note) : dessiné une fois en canvas 2D, avec son halo, puis posé comme une image. */
	paintText(t: TextSpec, x: number, y: number, rotation: number, k: number, alpha: number, op: string) {
		const px = parseFloat(/(\d+(?:\.\d+)?)px/.exec(t.font)?.[1] ?? '10');
		// Dessiné à la taille d'écran (par paliers, pour ne pas en refaire un à chaque image d'un rebond).
		const bake = Math.max(0.5, Math.ceil(this.scale * k * this.res * 2) / 2);
		const key = `txt|${bake}|${t.font}|${t.color}|${t.stroke ? `s${t.lineWidth}` : 'f'}|${t.shadowColor}|${t.shadowBlur}|${t.align}|${t.baseline}|${t.text}`;
		const tex = this.texture(key, 1, 1, (c, canvas) => {
			const font = t.font.replace(/(\d+(?:\.\d+)?)px/, `${px * bake}px`);
			c.font = font;
			const w = Math.ceil(c.measureText(t.text).width);
			const h = Math.ceil(px * bake * 1.3);
			const pad = Math.ceil(t.shadowBlur * bake * 1.5 + t.lineWidth * bake + 4);
			// Agrandir le canvas remet son état à zéro : on règle tout après.
			canvas.width = w + pad * 2;
			canvas.height = h + pad * 2;
			c.font = font;
			c.textAlign = 'left';
			c.textBaseline = 'middle';
			if (t.stroke) {
				c.lineJoin = 'round';
				c.lineWidth = t.lineWidth * bake;
				c.strokeStyle = t.color;
				c.strokeText(t.text, pad, pad + h / 2);
			} else {
				if (t.shadowBlur > 0) {
					c.shadowColor = t.shadowColor;
					c.shadowBlur = t.shadowBlur * bake;
				}
				c.fillStyle = t.color;
				c.fillText(t.text, pad, pad + h / 2);
			}
			this.textMeta.set(key, { w, pad, cw: canvas.width });
		});
		// Le point d'accroche suit textAlign (la ligne du milieu est au milieu de l'image).
		const meta = this.textMeta.get(key) ?? { w: 0, pad: 0, cw: 1 };
		const ax = t.align === 'center' ? (meta.pad + meta.w / 2) / meta.cw : t.align === 'right' || t.align === 'end' ? (meta.pad + meta.w) / meta.cw : meta.pad / meta.cw;
		const sp = this.sprite(tex, op);
		sp.anchor.set(ax, 0.5);
		sp.position.set(x, y);
		sp.rotation = rotation;
		sp.scale.set(k / bake);
		sp.alpha = alpha;
	}

	private textMeta = new Map<string, { w: number; pad: number; cw: number }>();

	/** Une texture dessinée une seule fois en canvas 2D, puis gardée en mémoire de la carte graphique. */
	private texture(key: string, w: number, h: number, paint: (c: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => void): Texture {
		const hit = this.textures.get(key);
		if (hit) return hit;
		const canvas = document.createElement('canvas');
		canvas.width = Math.max(1, w);
		canvas.height = Math.max(1, h);
		const c = canvas.getContext('2d')!;
		paint(c, canvas);
		const tex = this.pixi!.Texture.from(canvas);
		this.textures.set(key, tex);
		return tex;
	}

	/* ---------- les particules ---------- */

	private placeParticle(i: number, p: Particle, size: number, alpha: number) {
		const pixi = this.pixi!;
		let sp = this.partPool[i];
		if (!sp) {
			sp = new pixi.Sprite();
			sp.blendMode = 'add';
			this.partPool[i] = sp;
		}
		const layer = this.particleLayer!;
		if (layer.children[i] !== sp) layer.addChildAt(sp, Math.min(i, layer.children.length));
		const look = this.particleLook(p);
		sp.texture = look.tex;
		sp.anchor.set(look.ax, 0.5);
		sp.position.set(p.x, p.y);
		sp.alpha = Math.min(1, alpha);
		if (p.shape === 'spark') {
			// Un trait étiré dans le sens du mouvement : la tête au point, la traînée derrière.
			const len = Math.hypot(p.vx!, p.vy!) * 0.05 + size;
			sp.rotation = Math.atan2(p.vy!, p.vx!);
			sp.scale.set(len / look.base, (size * (p.neon ? 0.8 : 0.6)) / look.thick);
		} else {
			sp.rotation = p.shape === 'dot' || p.shape === 'ring' ? 0 : p.rot!;
			sp.scale.set(size / look.base);
		}
	}

	/** L'image d'une particule (forme × couleur × style), dessinée une fois. */
	private particleLook(p: Particle): { tex: Texture; base: number; thick: number; ax: number } {
		const shape = p.shape ?? 'dot';
		const neon = Boolean(p.neon) || shape === 'twinkle';
		const key = `p|${shape}|${p.color}|${neon ? 'n' : ''}|${p.core === false ? 'nc' : ''}|${shape === 'glyph' ? p.glyph ?? '♥' : ''}`;
		const cached = this.looks.get(key);
		if (cached) return cached;
		const B = 32;
		let look: { tex: Texture; base: number; thick: number; ax: number };
		const col = p.color;
		switch (shape) {
			case 'spark': {
				// Un trait de L px, épaisseur W, avec son halo ; accroché par sa tête (à droite).
				const L = 96;
				const W = 16;
				const pad = neon ? 22 : 6;
				const tex = this.texture(key, L + pad * 2, W + pad * 2, (c) => {
					c.lineCap = 'round';
					c.beginPath();
					c.moveTo(pad, pad + W / 2);
					c.lineTo(pad + L, pad + W / 2);
					c.strokeStyle = col;
					if (neon) {
						c.shadowColor = col;
						c.shadowBlur = W;
						c.lineWidth = W;
						c.stroke();
						c.shadowBlur = 0;
						c.strokeStyle = '#fff';
						c.lineWidth = W * 0.38;
						c.stroke();
					} else {
						c.lineWidth = W;
						c.stroke();
					}
				});
				// Le trait fait L px sur une image de L + 2 marges : on garde l'échelle du trait lui-même.
				look = { tex, base: L, thick: W, ax: (pad + L) / (L + pad * 2) };
				break;
			}
			case 'star': {
				const S = B * 4;
				const tex = this.texture(key, S, S, (c) => {
					bakeStar(c, S / 2, S / 2, B, 0);
					if (neon) {
						c.lineJoin = 'round';
						c.shadowColor = col;
						c.shadowBlur = B * 1.4;
						c.fillStyle = col;
						c.fill();
						c.shadowBlur = 0;
						c.lineWidth = B * 0.12;
						c.strokeStyle = 'rgba(255,255,255,0.85)';
						c.stroke();
					} else {
						c.fillStyle = col;
						c.fill();
					}
				});
				look = { tex, base: B, thick: 1, ax: 0.5 };
				break;
			}
			case 'ring': {
				const R = 64;
				const w = neon ? R * 0.1 : R * 0.12;
				const pad = neon ? w * 6 : w;
				const S = Math.ceil((R + pad) * 2);
				const tex = this.texture(key, S, S, (c) => {
					c.beginPath();
					c.arc(S / 2, S / 2, R, 0, Math.PI * 2);
					c.strokeStyle = col;
					if (neon) {
						c.shadowColor = col;
						c.shadowBlur = w * 2.5;
						c.globalAlpha = 0.45;
						c.lineWidth = w * 1.9;
						c.stroke();
						c.globalAlpha = 1;
						c.shadowBlur = w;
						c.lineWidth = w;
						c.stroke();
						c.shadowBlur = 0;
						c.strokeStyle = '#fff';
						c.lineWidth = w * 0.38;
						c.stroke();
					} else {
						c.lineWidth = w;
						c.stroke();
					}
				});
				look = { tex, base: R, thick: 1, ax: 0.5 };
				break;
			}
			case 'glyph': {
				const F = 64;
				const S = F * 2;
				const ch = p.glyph ?? '♥';
				const tex = this.texture(key, S, S, (c) => {
					c.textAlign = 'center';
					c.textBaseline = 'middle';
					if (neon) {
						c.font = `900 ${F}px "Arial Black", Impact, sans-serif`;
						c.shadowColor = col;
						c.shadowBlur = F * 0.45;
						c.fillStyle = col;
						c.fillText(ch, S / 2, S / 2);
						c.shadowBlur = 0;
						c.lineWidth = F * 0.05;
						c.strokeStyle = 'rgba(255,255,255,0.9)';
						c.strokeText(ch, S / 2, S / 2);
					} else {
						c.font = `${F}px serif`;
						c.fillStyle = col;
						c.fillText(ch, S / 2, S / 2);
					}
				});
				// La taille d'une particule glyphe est sa taille de police.
				look = { tex, base: F, thick: 1, ax: 0.5 };
				break;
			}
			case 'twinkle': {
				const S = B * 2 + 8;
				const tex = this.texture(key, S, S, (c) => {
					const x = S / 2;
					const y = S / 2;
					const g = c.createRadialGradient(x, y, 0, x, y, B * 0.8);
					g.addColorStop(0, col);
					g.addColorStop(1, 'rgba(0,0,0,0)');
					c.fillStyle = g;
					c.beginPath();
					c.arc(x, y, B * 0.8, 0, Math.PI * 2);
					c.fill();
					c.fillStyle = '#ffffff';
					for (const a of [0, Math.PI / 2]) {
						const co = Math.cos(a);
						const si = Math.sin(a);
						const w = B * 0.13;
						c.beginPath();
						c.moveTo(x + co * B, y + si * B);
						c.lineTo(x - si * w, y + co * w);
						c.lineTo(x - co * B, y - si * B);
						c.lineTo(x + si * w, y - co * w);
						c.closePath();
						c.fill();
					}
				});
				look = { tex, base: B, thick: 1, ax: 0.5 };
				break;
			}
			default: {
				if (neon) {
					// Le point néon : halo coloré (2,4 × le rayon), disque plein, cœur blanc.
					const S = Math.ceil(B * 2.4 * 2) + 4;
					const tex = this.texture(key, S, S, (c) => {
						const x = S / 2;
						const y = S / 2;
						const g = c.createRadialGradient(x, y, 0, x, y, B * 2.4);
						g.addColorStop(0, col);
						g.addColorStop(1, 'rgba(0,0,0,0)');
						c.fillStyle = g;
						c.beginPath();
						c.arc(x, y, B * 2.4, 0, Math.PI * 2);
						c.fill();
						c.fillStyle = col;
						c.beginPath();
						c.arc(x, y, B, 0, Math.PI * 2);
						c.fill();
						if (p.core !== false) {
							c.fillStyle = '#ffffff';
							c.beginPath();
							c.arc(x, y, B * 0.45, 0, Math.PI * 2);
							c.fill();
						}
					});
					look = { tex, base: B, thick: 1, ax: 0.5 };
				} else {
					// Le point doux : un dégradé de la couleur vers la transparence.
					const S = B * 2;
					const tex = this.texture(key, S, S, (c) => {
						const g = c.createRadialGradient(B, B, 0, B, B, B);
						g.addColorStop(0, col);
						g.addColorStop(1, 'rgba(0,0,0,0)');
						c.fillStyle = g;
						c.fillRect(0, 0, S, S);
					});
					look = { tex, base: B, thick: 1, ax: 0.5 };
				}
			}
		}
		this.looks.set(key, look);
		return look;
	}

	private looks = new Map<string, { tex: Texture; base: number; thick: number; ax: number }>();
}

/** Le chemin d'une étoile à cinq branches, sur un vrai canvas (pour dessiner les textures). */
function bakeStar(c: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number) {
	c.beginPath();
	for (let i = 0; i < 10; i += 1) {
		const a = rot + (i * Math.PI) / 5 - Math.PI / 2;
		const rr = i % 2 ? r * 0.45 : r;
		c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
	}
	c.closePath();
}

/* ================= Les briques de dessin de la bibliothèque ================= */

/** Le chemin d'une étoile à cinq branches (sans la remplir). */
export function starPath(ctx: FxCtx, x: number, y: number, r: number, rot = 0) {
	ctx.beginPath();
	for (let i = 0; i < 10; i += 1) {
		const a = rot + (i * Math.PI) / 5 - Math.PI / 2;
		const rr = i % 2 ? r * 0.45 : r;
		ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
	}
	ctx.closePath();
}

/** Une étoile à cinq branches. */
export function star(ctx: FxCtx, x: number, y: number, r: number, rot = 0) {
	starPath(ctx, x, y, r, rot);
	ctx.fill();
}

/** Remplit le chemin courant en lumière : halo coloré, puis un fin liseré blanc. */
export function glowFill(ctx: FxCtx, fill: string, line = 3.5) {
	const op = ctx.globalCompositeOperation;
	ctx.globalCompositeOperation = 'lighter';
	ctx.lineJoin = 'round';
	ctx.shadowColor = fill;
	ctx.shadowBlur = 18;
	ctx.fillStyle = fill;
	ctx.fill();
	ctx.shadowBlur = 0;
	ctx.lineWidth = Math.max(1, line * 0.5);
	ctx.strokeStyle = 'rgba(255,255,255,0.85)';
	ctx.stroke();
	ctx.globalCompositeOperation = op;
}

/** Trace le chemin courant en néon : un large halo, le trait coloré, puis un cœur blanc. */
export function glowStroke(ctx: FxCtx, color: string, width: number, halo = 3) {
	const op = ctx.globalCompositeOperation;
	const a = ctx.globalAlpha;
	ctx.globalCompositeOperation = 'lighter';
	ctx.lineCap = 'round';
	ctx.lineJoin = 'round';
	ctx.shadowColor = color;
	ctx.strokeStyle = color;
	if (halo > 0) {
		ctx.shadowBlur = width * 2.5;
		ctx.globalAlpha = a * 0.45;
		ctx.lineWidth = width * 1.9;
		ctx.stroke();
	}
	ctx.globalAlpha = a;
	ctx.shadowBlur = width;
	ctx.lineWidth = width;
	ctx.stroke();
	ctx.shadowBlur = 0;
	ctx.strokeStyle = '#ffffff';
	ctx.lineWidth = Math.max(1, width * 0.38);
	ctx.stroke();
	ctx.globalCompositeOperation = op;
}

export const ease = {
	out: (t: number) => 1 - (1 - t) ** 3,
	in: (t: number) => t * t * t,
	inOut: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
};

export const lerp = (a: P, b: P, t: number): P => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
