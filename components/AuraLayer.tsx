'use client';

import { useEffect, useRef } from 'react';
import type { Light } from '@/engine/types';

/**
 * Une fumée magique, rendue avec PixiJS, qui suinte autour d'une forme du décor (la pierre du vieux mur) :
 * des volutes bleu glacé qui sortent des joints, s'élargissent et montent, et de petites flammèches qui lèchent
 * le bord avant de s'éteindre. Tout est en fusion additive : ça n'éclaire que l'image.
 * Les lumières « aura » de la scène donnent l'ellipse (x, y : centre en % ; size : demi-largeur, ry : demi-hauteur,
 * en fraction de l'image). Avec « réduire les animations », seul un halo immobile reste.
 */

/** Une volute ou une flammèche en vol. */
interface Puff {
	x: number;
	y: number;
	vx: number;
	vy: number;
	life: number;
	max: number;
	size: number;
	spin: number;
	flame: boolean;
	seed: number;
}

const MAX_PUFFS = 360;

/** Un rond très doux (la fumée) ou une goutte effilée vers le haut (la flammèche), peints une fois sur un canevas. */
function paint(kind: 'smoke' | 'flame' | 'glow'): HTMLCanvasElement {
	const c = document.createElement('canvas');
	const [w, h] = kind === 'flame' ? [64, 128] : [128, 128];
	c.width = w;
	c.height = h;
	const g = c.getContext('2d')!;
	if (kind === 'flame') {
		const grad = g.createRadialGradient(w / 2, h * 0.72, 0, w / 2, h * 0.72, h * 0.6);
		grad.addColorStop(0, 'rgba(255,255,255,1)');
		grad.addColorStop(0.25, 'rgba(190,235,255,0.85)');
		grad.addColorStop(1, 'rgba(120,190,255,0)');
		g.fillStyle = grad;
		g.beginPath();
		g.moveTo(w / 2, 2);
		g.bezierCurveTo(w * 0.95, h * 0.45, w * 0.92, h * 0.98, w / 2, h - 2);
		g.bezierCurveTo(w * 0.08, h * 0.98, w * 0.05, h * 0.45, w / 2, 2);
		g.fill();
		return c;
	}
	const grad = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
	if (kind === 'smoke') {
		grad.addColorStop(0, 'rgba(255,255,255,0.55)');
		grad.addColorStop(0.45, 'rgba(255,255,255,0.22)');
		grad.addColorStop(1, 'rgba(255,255,255,0)');
	} else {
		grad.addColorStop(0, 'rgba(255,255,255,1)');
		grad.addColorStop(0.3, 'rgba(255,255,255,0.35)');
		grad.addColorStop(1, 'rgba(255,255,255,0)');
	}
	g.fillStyle = grad;
	g.fillRect(0, 0, w, h);
	return c;
}

export function AuraLayer({ lights }: { lights: Light[] }) {
	const canvas = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const el = canvas.current;
		const auras = lights.filter((l) => l.kind === 'aura');
		if (!el || !auras.length) return;
		const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		let dead = false;
		let raf = 0;
		let cleanup = () => {};

		(async () => {
			const pixi = await import('pixi.js');
			if (dead) return;
			const res = Math.min(window.devicePixelRatio || 1, 1.5);
			let renderer;
			try {
				renderer = await pixi.autoDetectRenderer({
					canvas: el,
					preference: 'webgl',
					backgroundAlpha: 0,
					antialias: false,
					resolution: res,
					width: Math.max(1, el.offsetWidth),
					height: Math.max(1, el.offsetHeight),
				});
			} catch (err) {
				console.warn('Fumée magique : pas de WebGL', err);
				return; // Pas de WebGL : pas de fumée, l'image reste.
			}
			if (dead) {
				renderer.destroy();
				return;
			}
			const stage = new pixi.Container();
			const tex = {
				smoke: pixi.Texture.from(paint('smoke')),
				flame: pixi.Texture.from(paint('flame')),
				glow: pixi.Texture.from(paint('glow')),
			};
			let w = el.offsetWidth;
			let h = el.offsetHeight;
			const resize = () => {
				w = Math.max(1, el.offsetWidth);
				h = Math.max(1, el.offsetHeight);
				renderer.resize(w, h, res);
			};
			const ro = new ResizeObserver(resize);
			ro.observe(el);

			// Le halo des joints : quelques lueurs fixes posées sur le bord, qui respirent.
			const rims = auras.flatMap((a, ai) =>
				Array.from({ length: still ? 10 : 18 }, (_, i) => {
					const sp = new pixi.Sprite(tex.glow);
					sp.anchor.set(0.5);
					sp.blendMode = 'add';
					sp.tint = 0x7cc8ff;
					stage.addChild(sp);
					return { sp, a, ang: (i / (still ? 10 : 18)) * Math.PI * 2 + ai, seed: Math.random() * 10 };
				}),
			);
			const pool: { sp: ReturnType<typeof makeSprite>; p: Puff | null }[] = [];
			function makeSprite() {
				const sp = new pixi.Sprite(tex.smoke);
				sp.anchor.set(0.5);
				sp.blendMode = 'add';
				sp.visible = false;
				stage.addChild(sp);
				return sp;
			}
			for (let i = 0; i < MAX_PUFFS; i += 1) pool.push({ sp: makeSprite(), p: null });

			/** Un point sur le bord de l'ellipse, un peu à l'extérieur (les joints), et la normale vers dehors. */
			const edge = (a: Light, ang: number, out = 1) => {
				const rx = (a.size ?? 0.25) * w;
				const ry = (a.ry ?? a.size ?? 0.25) * w;
				const [cx, cy] = [((a.x ?? 50) / 100) * w, ((a.y ?? 50) / 100) * h];
				const [c, s] = [Math.cos(ang), Math.sin(ang)];
				const nx = c / rx;
				const ny = s / ry;
				const nl = Math.hypot(nx, ny) || 1;
				return { x: cx + c * rx * out, y: cy + s * ry * out, nx: nx / nl, ny: ny / nl, rx };
			};

			const spawn = (flame: boolean) => {
				const slot = pool.find((s) => !s.p);
				if (!slot) return;
				const a = auras[Math.floor(Math.random() * auras.length)];
				const e = edge(a, Math.random() * Math.PI * 2, 0.98 + Math.random() * 0.05);
				const scale = e.rx / 300;
				const speed = (flame ? 18 : 10 + Math.random() * 14) * scale;
				slot.p = {
					x: e.x,
					y: e.y,
					vx: e.nx * speed + (Math.random() - 0.5) * 6 * scale,
					vy: e.ny * speed - (flame ? 30 : 12) * scale,
					life: 0,
					max: flame ? 0.6 + Math.random() * 0.5 : 2.6 + Math.random() * 2.4,
					size: (flame ? 0.32 + Math.random() * 0.25 : 0.5 + Math.random() * 0.7) * scale,
					spin: (Math.random() - 0.5) * 0.6,
					flame,
					seed: Math.random() * 10,
				};
				slot.sp.texture = flame ? tex.flame : tex.smoke;
				slot.sp.anchor.set(0.5, flame ? 0.85 : 0.5);
				slot.sp.rotation = flame ? 0 : Math.random() * Math.PI * 2;
				slot.sp.visible = true;
			};

			let last = performance.now();
			let smokeAcc = 0;
			let flameAcc = 0;
			const frame = (now: number) => {
				const t = now / 1000;
				const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
				last = now;
				for (const r of rims) {
					const e = edge(r.a, r.ang + (still ? 0 : Math.sin(t * 0.2 + r.seed) * 0.05));
					const breath = still ? 0.6 : 0.45 + 0.35 * Math.sin(t * 1.3 + r.seed) + 0.15 * Math.sin(t * 3.7 + r.seed * 2);
					r.sp.position.set(e.x, e.y);
					r.sp.scale.set((e.rx / 300) * 1.3);
					r.sp.alpha = 0.7 * (r.a.intensity ?? 1) * breath;
				}
				if (!still) {
					// Une dizaine de volutes et une vingtaine de flammèches par seconde.
					smokeAcc += dt * 20 * auras.length;
					flameAcc += dt * 34 * auras.length;
					for (; smokeAcc >= 1; smokeAcc -= 1) spawn(false);
					for (; flameAcc >= 1; flameAcc -= 1) spawn(true);
				}
				for (const s of pool) {
					const p = s.p;
					if (!p) continue;
					p.life += dt;
					const k = p.life / p.max;
					if (k >= 1) {
						s.p = null;
						s.sp.visible = false;
						continue;
					}
					// La fumée tourbillonne en montant ; la flammèche ondule et file vers le haut.
					p.vx += Math.sin(t * 2.3 + p.seed) * (p.flame ? 40 : 8) * dt * (p.size + 0.5);
					p.vy -= (p.flame ? 40 : 6) * dt * (p.size + 0.5);
					p.vx *= 1 - 0.6 * dt;
					p.x += p.vx * dt;
					p.y += p.vy * dt;
					const sp = s.sp;
					sp.position.set(p.x, p.y);
					if (p.flame) {
						const f = Math.sin(k * Math.PI);
						sp.scale.set(p.size * (1 - k * 0.6), p.size * (0.7 + f * 0.6));
						sp.rotation = Math.atan2(p.vx, -p.vy) * 0.6;
						sp.alpha = f;
						sp.tint = k < 0.4 ? 0xd8f2ff : 0x6fb8ff;
					} else {
						sp.scale.set(p.size * (0.6 + k * 1.6));
						sp.rotation += p.spin * dt;
						sp.alpha = Math.sin(Math.min(1, k * 1.6) * Math.PI * 0.5) * (1 - k) * 0.95;
						sp.tint = 0x5aa6ff;
					}
				}
				renderer.render(stage);
				raf = requestAnimationFrame(frame);
			};
			raf = requestAnimationFrame(frame);
			cleanup = () => {
				ro.disconnect();
				stage.destroy({ children: true });
				for (const x of Object.values(tex)) x.destroy(true);
				renderer.destroy();
			};
		})();

		return () => {
			dead = true;
			cancelAnimationFrame(raf);
			cleanup();
		};
	}, [lights]);

	if (!lights.some((l) => l.kind === 'aura')) return null;
	return <canvas ref={canvas} className="aura-layer" aria-hidden="true" />;
}
