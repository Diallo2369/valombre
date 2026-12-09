/**
 * Les effets lumineux de l'écran d'aventure (hors combat), sur une couche transparente posée sur tout l'écran.
 * Elle réutilise le moteur d'effets du combat (PixiJS), en pixels d'écran ; elle ne laisse passer aucun clic
 * et ne dessine que pendant un effet.
 *
 * L'orbe de fée : une quête annoncée se replie en petite lumière, qui volette jusqu'au bouton Journal en semant des
 * étincelles, puis s'y pose dans une gerbe dorée. Le sort d'un objet : posé sur une énigme, il la balaie d'étincelles.
 */
import { FxEngine, type P } from './fx-engine';

const GOLD = ['#fff6d8', '#ffe28a', '#f6c27f', '#ffd27a'];
/** Durée du vol, en ms. */
const FLIGHT_MS = 1500;

export class ScreenFx {
	private canvas: HTMLCanvasElement;
	private eng: FxEngine;
	private width: number;
	private height: number;
	private timers: number[] = [];

	constructor() {
		this.canvas = document.createElement('canvas');
		this.canvas.setAttribute('aria-hidden', 'true');
		this.canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:70';
		document.body.appendChild(this.canvas);
		this.width = window.innerWidth;
		this.height = window.innerHeight;
		this.eng = this.engine();
	}

	/** Le moteur travaille en pixels d'écran : on le refait si la fenêtre a changé de taille. */
	private engine() {
		const eng = new FxEngine(this.canvas, this.width, this.height);
		eng.speed = 1;
		return eng;
	}

	private fit() {
		if (window.innerWidth === this.width && window.innerHeight === this.height) return;
		this.eng.destroy();
		this.width = window.innerWidth;
		this.height = window.innerHeight;
		this.eng = this.engine();
	}

	/** L'orbe de fée part de `from`, volette jusqu'à `to`, s'y pose en gerbe ; `onArrive` est appelé à ce moment. */
	fairy(from: P, to: P, onArrive?: () => void) {
		this.fit();
		const eng = this.eng;
		// Une courbe qui monte d'abord un peu, puis plonge vers le journal ; le battement d'ailes la fait onduler.
		const dx = to.x - from.x;
		const dy = to.y - from.y;
		const c1 = { x: from.x + dx * 0.15, y: from.y - 90 };
		const c2 = { x: from.x + dx * 0.75, y: to.y - Math.max(160, dy * 0.6) };
		const len = Math.hypot(dx, dy) || 1;
		const nx = -dy / len;
		const ny = dx / len;
		const at = (t: number) => {
			const u = 1 - t;
			const x = u * u * u * from.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * to.x;
			const y = u * u * u * from.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * to.y;
			const wave = Math.sin(t * Math.PI * 6) * 16 * Math.sin(t * Math.PI);
			return { x: x + nx * wave, y: y + ny * wave + Math.sin(t * Math.PI * 11) * 3 };
		};

		// La naissance de l'orbe : elle prend le relais de la lumière de la bulle, qui s'ouvre en halo et lâche quelques reflets.
		eng.add({ x: from.x, y: from.y, life: 420, size: 16, sizeEnd: 46, color: '#f6c27f', alpha: 0.55, neon: true, core: false });
		eng.add({ x: from.x, y: from.y, life: 380, size: 8, sizeEnd: 30, color: '#ffe28a', shape: 'ring', alpha: 0.5, neon: true });
		eng.burst(from, 6, { speed: 70, life: 520, size: 3.5, sizeEnd: 1, color: GOLD, drag: 2, neon: true });

		eng.draw({
			life: FLIGHT_MS,
			draw: (_ctx, t, e) => {
				const p = at(t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
				// Le cœur et son halo (renouvelés à chaque image : ils suivent le vol).
				e.add({ x: p.x, y: p.y, life: 120, size: 30, sizeEnd: 24, color: '#f6c27f', alpha: 0.35, neon: true, core: false });
				e.add({ x: p.x, y: p.y, life: 90, size: 11, sizeEnd: 8, color: '#fff6d8', neon: true });
				// La traînée : des poussières dorées qui retombent doucement en s'éteignant.
				for (let i = 0; i < 2; i += 1)
					e.add({
						x: p.x + (Math.random() - 0.5) * 6,
						y: p.y + (Math.random() - 0.5) * 6,
						vx: (Math.random() - 0.5) * 50,
						vy: 10 + Math.random() * 40,
						ay: 50,
						drag: 1.5,
						life: 500 + Math.random() * 450,
						size: 2.5 + Math.random() * 2.5,
						sizeEnd: 0.5,
						color: GOLD[Math.floor(Math.random() * GOLD.length)],
						neon: true,
					});
				// De temps en temps, une étincelle à quatre branches.
				if (Math.random() < 0.12)
					e.add({ x: p.x, y: p.y, life: 420, size: 8 + Math.random() * 8, sizeEnd: 2, rot: Math.random(), vr: 3, color: '#ffe28a', shape: 'twinkle' });
			},
		});

		this.timers.push(
			window.setTimeout(() => {
				// L'orbe se pose : une gerbe d'étoiles et un anneau sur le journal.
				eng.add({ x: to.x, y: to.y, life: 450, size: 10, sizeEnd: 70, color: '#ffe28a', shape: 'ring', alpha: 0.8, neon: true });
				eng.burst(to, 18, { speed: 200, life: 700, size: 4, sizeEnd: 1, color: GOLD, ay: 120, drag: 1.6, neon: true });
				eng.burst(to, 5, { speed: 120, life: 600, size: 12, sizeEnd: 3, color: ['#ffe28a', '#ffffff'], shape: 'twinkle', vr: 4, drag: 1.2 });
				onArrive?.();
			}, FLIGHT_MS),
		);
	}

	/**
	 * Un objet du sac agit sur l'énigme : une petite lumière file de l'objet au point où on l'a posé, s'y ouvre en
	 * anneau, puis une vague d'étincelles balaie le plateau de gauche à droite, comme un sort qui le révèle.
	 */
	enchant(from: P, at: P, box: { x: number; y: number; w: number; h: number }) {
		this.fit();
		const eng = this.eng;
		const FLY = 320;
		const SWEEP = 650;
		eng.draw({
			life: FLY,
			draw: (_ctx, t, e) => {
				const k = 1 - (1 - t) ** 2;
				const p = { x: from.x + (at.x - from.x) * k, y: from.y + (at.y - from.y) * k - Math.sin(t * Math.PI) * 60 };
				e.add({ x: p.x, y: p.y, life: 90, size: 10, sizeEnd: 6, color: '#fff6d8', neon: true });
				e.add({ x: p.x, y: p.y, life: 380, vx: (Math.random() - 0.5) * 40, vy: 20, size: 3, sizeEnd: 0.5, color: GOLD[Math.floor(Math.random() * GOLD.length)], neon: true });
			},
		});
		this.timers.push(
			window.setTimeout(() => {
				eng.add({ x: at.x, y: at.y, life: 520, size: 12, sizeEnd: Math.max(box.w, box.h) * 0.6, color: '#ffe28a', shape: 'ring', alpha: 0.7, neon: true });
				eng.burst(at, 22, { speed: 240, life: 650, size: 4, sizeEnd: 1, color: GOLD, drag: 1.8, neon: true });
				eng.burst(at, 6, { speed: 140, life: 600, size: 13, sizeEnd: 3, color: ['#ffe28a', '#ffffff'], shape: 'twinkle', vr: 4, drag: 1.2 });
				// La vague : une ligne d'étincelles qui traverse le plateau.
				eng.draw({
					life: SWEEP,
					draw: (_ctx, t, e) => {
						const x = box.x + box.w * t;
						for (let i = 0; i < 5; i += 1)
							e.add({
								x: x + (Math.random() - 0.5) * 14,
								y: box.y + Math.random() * box.h,
								vy: -10 - Math.random() * 30,
								drag: 1.4,
								life: 380 + Math.random() * 380,
								size: 2 + Math.random() * 3,
								sizeEnd: 0.5,
								color: GOLD[Math.floor(Math.random() * GOLD.length)],
								neon: true,
							});
						if (Math.random() < 0.25) e.add({ x, y: box.y + Math.random() * box.h, life: 380, size: 9, sizeEnd: 2, vr: 3, color: '#ffe28a', shape: 'twinkle' });
					},
				});
			}, FLY),
		);
	}

	/** L'objet ne sert à rien ici : une petite bouffée grise qui retombe. */
	fizzle(at: P) {
		this.fit();
		this.eng.burst(at, 10, { speed: 70, life: 520, size: 4, sizeEnd: 1.5, color: ['#9aa3b5', '#c5cbd6', '#6f7890'], ay: 90, drag: 2 });
	}

	destroy() {
		for (const t of this.timers) window.clearTimeout(t);
		this.eng.destroy();
		this.canvas.remove();
	}
}
