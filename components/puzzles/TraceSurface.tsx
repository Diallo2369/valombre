'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { inkPath, strokePoints, type Stroke } from '@/lib/trace';

interface Props {
	/** Largeur / hauteur du cadre. */
	ratio: number;
	strokes: Stroke[];
	/** Un trait vient d'être fini (le doigt levé) : la liste complète des traits. */
	onChange: (strokes: Stroke[]) => void;
	/** Un seul trait à la fois (chemin) : en recommencer un efface le précédent. */
	single?: boolean;
	/** Ce qu'il y a sous l'encre, en coordonnées du cadre (viewBox 0 0 100 100/ratio) : un guide, une figure fantôme. */
	under?: ReactNode;
	/** Ce qui est posé par-dessus, en HTML (repères, départ, arrivée), positionné en %. */
	children?: ReactNode;
	className?: string;
	style?: React.CSSProperties;
	label: string;
	/** La couleur de l'encre et des étincelles : or (une route sur une carte) ou givre (une rune gravée). */
	tone?: 'gold' | 'frost';
	/** Une pointe qui trace toute seule (une rune que trace un héros) : là où elle passe, des étincelles jaillissent. En % du cadre. */
	pen?: [number, number];
}

interface Spark {
	x: number;
	y: number;
	vx: number;
	vy: number;
	life: number;
	max: number;
	size: number;
	/** Une flammèche qui monte, une étincelle qui retombe, ou une étoile qui scintille sur un trait fini. */
	kind: 'wisp' | 'spark' | 'star';
}

const TONES = {
	gold: { spark: ['#fff6d8', '#ffd27a', '#f2a94a'], wisp: [255, 186, 90] },
	frost: { spark: ['#ffffff', '#d6f3ff', '#8fd8ff'], wisp: [110, 200, 255] },
};

/**
 * Sous la pointe : des étincelles qui jaillissent et retombent, et des flammèches qui montent en vacillant
 * (un petit canevas 2D en lumière ajoutée, qui ne tourne que tant qu'il y a des étincelles).
 */
function useSparks(canvas: React.RefObject<HTMLCanvasElement>, tone: 'gold' | 'frost') {
	const sparks = useRef<Spark[]>([]);
	const raf = useRef(0);
	const calm = useRef(false);
	useEffect(() => {
		calm.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		return () => cancelAnimationFrame(raf.current);
	}, []);
	const loop = () => {
		const cv = canvas.current;
		const ctx = cv?.getContext('2d');
		if (!cv || !ctx) return;
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const [w, h] = [cv.clientWidth, cv.clientHeight];
		if (cv.width !== Math.round(w * dpr)) cv.width = Math.round(w * dpr);
		if (cv.height !== Math.round(h * dpr)) cv.height = Math.round(h * dpr);
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, w, h);
		ctx.globalCompositeOperation = 'lighter';
		const { spark, wisp } = TONES[tone];
		sparks.current = sparks.current.filter((p) => (p.life -= 16) > 0);
		for (const p of sparks.current) {
			const k = p.life / p.max;
			if (p.kind === 'star') {
				// Une étoile à quatre branches qui s'ouvre puis se referme, posée sur l'encre.
				const r = p.size * Math.sin(k * Math.PI);
				ctx.strokeStyle = spark[0];
				ctx.globalAlpha = Math.sin(k * Math.PI);
				ctx.lineWidth = 1.2;
				ctx.beginPath();
				ctx.moveTo(p.x - r, p.y);
				ctx.lineTo(p.x + r, p.y);
				ctx.moveTo(p.x, p.y - r);
				ctx.lineTo(p.x, p.y + r);
				ctx.stroke();
				const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 0.8);
				g.addColorStop(0, `rgba(255,255,255,0.9)`);
				g.addColorStop(1, `rgba(${wisp.join(',')},0)`);
				ctx.fillStyle = g;
				ctx.beginPath();
				ctx.arc(p.x, p.y, r * 0.8, 0, Math.PI * 2);
				ctx.fill();
				ctx.globalAlpha = 1;
			} else if (p.kind === 'wisp') {
				p.vx += (Math.random() - 0.5) * 0.25;
				p.vy -= 0.03;
				p.x += p.vx;
				p.y += p.vy;
				const r = p.size * (0.6 + 0.6 * (1 - k)) * (0.85 + Math.random() * 0.3);
				const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
				g.addColorStop(0, `rgba(255,255,255,${0.55 * k})`);
				g.addColorStop(0.35, `rgba(${wisp.join(',')},${0.45 * k})`);
				g.addColorStop(1, `rgba(${wisp.join(',')},0)`);
				ctx.fillStyle = g;
				ctx.beginPath();
				ctx.ellipse(p.x, p.y, r * 0.6, r, 0, 0, Math.PI * 2);
				ctx.fill();
			} else {
				p.vy += 0.12;
				p.vx *= 0.97;
				p.x += p.vx;
				p.y += p.vy;
				ctx.strokeStyle = spark[Math.floor(Math.random() * spark.length)];
				ctx.globalAlpha = k;
				ctx.lineWidth = p.size;
				ctx.lineCap = 'round';
				ctx.beginPath();
				ctx.moveTo(p.x, p.y);
				ctx.lineTo(p.x - p.vx * 2.2, p.y - p.vy * 2.2);
				ctx.stroke();
				ctx.globalAlpha = 1;
			}
		}
		raf.current = sparks.current.length ? requestAnimationFrame(loop) : 0;
	};
	const twinkle = (x: number, y: number) => {
		if (calm.current) return;
		sparks.current.push({ x, y, vx: 0, vy: 0, life: 700, max: 700, size: 6 + Math.random() * 6, kind: 'star' });
		if (Math.random() < 0.4)
			sparks.current.push({ x, y, vx: (Math.random() - 0.5) * 0.4, vy: -0.4 - Math.random() * 0.5, life: 900, max: 900, size: 6 + Math.random() * 6, kind: 'wisp' });
		if (!raf.current) raf.current = requestAnimationFrame(loop);
	};
	const burst = (x: number, y: number, n = 5) => {
		if (calm.current) return;
		for (let i = 0; i < n; i += 1) {
			const a = Math.random() * Math.PI * 2;
			const v = 1.5 + Math.random() * 3.5;
			sparks.current.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, life: 380 + Math.random() * 300, max: 680, size: 1.2 + Math.random() * 1.8, kind: 'spark' });
		}
		if (Math.random() < 0.75)
			sparks.current.push({ x: x + (Math.random() - 0.5) * 6, y, vx: (Math.random() - 0.5) * 0.6, vy: -0.6 - Math.random() * 0.8, life: 700 + Math.random() * 400, max: 1100, size: 9 + Math.random() * 9, kind: 'wisp' });
		if (!raf.current) raf.current = requestAnimationFrame(loop);
	};
	return { burst, twinkle };
}

/**
 * Une surface où l'on trace à main levée, au doigt, au stylet, à la souris ou au pavé : les points sont gardés en %
 * du cadre, et l'encre est dessinée comme un trait de plume lumineux, légèrement tremblé (un filtre de bruit).
 */
export function TraceSurface({ ratio, strokes, onChange, single, under, children, className = '', style, label, tone = 'gold', pen }: Props) {
	const ink = useId().replace(/:/g, '');
	const box = useRef<HTMLDivElement>(null);
	const [live, setLive] = useState<Stroke | null>(null);
	const liveRef = useRef<Stroke | null>(null);
	const canvas = useRef<HTMLCanvasElement>(null);
	const { burst: spark, twinkle } = useSparks(canvas, tone);
	// Les traits finis restent vivants : des étoiles s'y allument et des flammèches s'en échappent, au hasard.
	useEffect(() => {
		if (!strokes.length) return;
		const id = window.setInterval(() => {
			const el = box.current;
			if (!el) return;
			const s = strokes[Math.floor(Math.random() * strokes.length)];
			const i = Math.floor(Math.random() * (s.length / 2)) * 2;
			twinkle((s[i] / 100) * el.clientWidth, (s[i + 1] / 100) * el.clientHeight);
		}, 140);
		return () => window.clearInterval(id);
	}, [strokes, twinkle]);
	// La pointe qui trace toute seule : les mêmes étincelles que sous le doigt.
	useEffect(() => {
		const el = box.current;
		if (!pen || !el) return;
		spark((pen[0] / 100) * el.clientWidth, (pen[1] / 100) * el.clientHeight);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [pen]);
	const pixel = (e: React.PointerEvent) => {
		const r = box.current!.getBoundingClientRect();
		return [e.clientX - r.left, e.clientY - r.top] as const;
	};

	const at = (e: React.PointerEvent) => {
		const r = box.current!.getBoundingClientRect();
		return [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100];
	};
	const down = (e: React.PointerEvent) => {
		if (e.button > 0) return;
		e.currentTarget.setPointerCapture(e.pointerId);
		liveRef.current = at(e);
		setLive(liveRef.current);
		spark(...pixel(e), 12);
	};
	const move = (e: React.PointerEvent) => {
		const cur = liveRef.current;
		if (!cur) return;
		const [x, y] = at(e);
		const [lx, ly] = [cur[cur.length - 2], cur[cur.length - 1]];
		if (Math.hypot(x - lx, (y - ly) / ratio) < 0.5) return;
		liveRef.current = [...cur, Math.max(0, Math.min(100, x)), Math.max(0, Math.min(100, y))];
		setLive(liveRef.current);
		spark(...pixel(e));
	};
	const up = () => {
		const done = liveRef.current;
		liveRef.current = null;
		setLive(null);
		if (done && done.length >= 4) onChange(single ? [done] : [...strokes, done]);
	};

	const shown = live ? (single ? [live] : [...strokes, live]) : strokes;
	const h = 100 / ratio;
	return (
		<div
			ref={box}
			className={`trace trace--${tone} ${className}`}
			style={{ ...style, aspectRatio: String(ratio) }}
			onPointerDown={down}
			onPointerMove={move}
			onPointerUp={up}
			onPointerCancel={up}
			role="img"
			aria-label={label}
		>
			<svg className="trace__svg" viewBox={`0 0 100 ${h}`} aria-hidden="true">
				<defs>
					<filter id={`${ink}-rough`} x="-10%" y="-10%" width="120%" height="120%">
						<feTurbulence type="fractalNoise" baseFrequency="0.35" numOctaves="2" seed="4" />
						<feDisplacementMap in="SourceGraphic" scale="0.9" />
					</filter>
					<filter id={`${ink}-glow`} x="-20%" y="-20%" width="140%" height="140%">
						<feGaussianBlur stdDeviation="1.1" />
					</filter>
					<filter id={`${ink}-aura`} x="-30%" y="-30%" width="160%" height="160%">
						<feGaussianBlur stdDeviation="3.2" />
					</filter>
				</defs>
				{under}
				{shown.map((s, i) => {
					const d = inkPath(strokePoints(s), ratio);
					return (
						<g key={i} className={`trace__ink${live && i === shown.length - 1 ? ' is-live' : ''}`}>
							<path d={d} className="trace__aura" filter={`url(#${ink}-aura)`} />
							<path d={d} className="trace__glow" filter={`url(#${ink}-glow)`} />
							<path d={d} className="trace__line" filter={`url(#${ink}-rough)`} />
							<path d={d} className="trace__flow" />
							<path d={d} className="trace__core" filter={`url(#${ink}-rough)`} />
						</g>
					);
				})}
			</svg>
			{children}
			<canvas ref={canvas} className="trace__sparks" aria-hidden="true" />
		</div>
	);
}
