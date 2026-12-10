'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { CAST_RUNES, SIGILS } from '@/lib/runes';

/**
 * Une rune que trace un héros, sur la pierre du décor, dessinée par un shader WebGL : un feu de givre qui suit
 * le trait à mesure qu'il avance (cœur blanc, flammèches bleu glacé qui montent, filaments vaporeux), une pointe
 * éclatante au bout du trait, et une brûlure sombre dessous pour qu'elle se lise sur une pierre claire.
 * La bonne s'embrase puis s'apaise et s'efface ; une ratée (une autre rune, tracée quand même) grésille, ses
 * flammes meurent, et il en reste une cicatrice grise sur le mur tant qu'on ne quitte pas la scène.
 */

/** Le temps d'un trait, la pause entre deux, la fin (embrasement ou extinction), puis l'éclat avant de s'effacer. */
const STROKE_MS = 700;
const GAP_MS = 170;
const SETTLE_MS = 1400;
const GLOW_MS = 2200;
const MAX_SEGS = 8;
/** Le canevas déborde de la case de la rune (les flammes montent au-dessus des traits). */
const PAD = 1.4;

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec4 uSeg[${MAX_SEGS}];
uniform float uCount;
uniform float uProg;   // traits déjà tracés (la partie décimale : le trait en cours)
uniform float uState;  // 0 : on trace ; 1 : la bonne s'embrase ; 2 : la ratée s'éteint
uniform float uSince;  // secondes depuis la fin du tracé
uniform float uFade;   // 1 → 0 : la bonne rune s'efface

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
	float v = 0.0, a = 0.5;
	mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
	for (int i = 0; i < 4; i++) { v += a * noise(p); p = m * p; a *= 0.5; }
	return v;
}
float segDist(vec2 p, vec2 a, vec2 b) {
	vec2 pa = p - a, ba = b - a;
	float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
	return length(pa - ba * h);
}
// Distance au tracé déjà fait (le trait en cours jusqu'à la pointe) ; tip : la pointe.
float runeDist(vec2 p, out vec2 tip) {
	float d = 10.0;
	tip = vec2(-10.0);
	for (int i = 0; i < ${MAX_SEGS}; i++) {
		float fi = float(i);
		if (fi >= uCount || fi > uProg) break;
		vec4 s = uSeg[i];
		float k = clamp(uProg - fi, 0.0, 1.0);
		vec2 b = mix(s.xy, s.zw, k);
		d = min(d, segDist(p, s.xy, b));
		if (k < 1.0) tip = b;
	}
	return d;
}

void main() {
	// Coordonnées de la case de la rune (0 à 1, y vers le bas), le canevas débordant de PAD.
	vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uRes;
	p = (p - 0.5) * ${PAD.toFixed(2)} + 0.5;
	float t = uTime;
	// La main tremble un peu : le trait ondule.
	vec2 pw = p + 0.007 * (vec2(fbm(p * 7.0 + 1.3), fbm(p * 7.0 + 8.1)) - 0.5);
	vec2 tip;
	float d = runeDist(pw, tip);

	// Le feu monte : on cherche le trait un peu plus bas que le point (les flammes s'étirent vers le haut).
	vec2 q = p * vec2(16.0, 10.0);
	float w = fbm(q + vec2(0.0, t * 0.7));
	float n = fbm(q + 1.6 * vec2(w, w * 0.5) + vec2(0.0, t * 1.6));
	vec2 tip2;
	float dUp = runeDist(pw + vec2(0.0, 0.045 * n), tip2);
	float reach = 0.026 + 0.075 * n;
	float fire = pow(clamp(1.0 - dUp / reach, 0.0, 1.0), 1.5) * smoothstep(0.3, 0.7, n + 0.2);

	// Le trait : un cœur blanc, un halo bleu, et une brûlure sombre dessous.
	float core = exp(-d / 0.0045);
	float halo = exp(-d / 0.018);
	float scorch = exp(-d / 0.011);
	// Filaments vaporeux qui s'échappent du trait.
	float ridge = 1.0 - abs(2.0 * fbm(p * vec2(22.0, 11.0) + vec2(w + t * 0.15, t * 0.9)) - 1.0);
	float fil = smoothstep(0.88, 1.0, ridge) * exp(-d / 0.05);
	// La pointe qui trace : un éclat qui palpite.
	float spark = uState < 0.5 ? exp(-length(p - tip) / 0.018) * (0.8 + 0.2 * sin(t * 40.0)) : 0.0;

	float life = 1.0;
	float hot = 1.0;
	vec3 deep = vec3(0.12, 0.38, 1.0);
	vec3 ice = vec3(0.55, 0.9, 1.0);
	vec3 white = vec3(0.95, 1.0, 1.0);
	if (uState > 1.5) {
		// Ratée : quelques sursauts, puis le feu meurt ; le trait se fissure et grisaille.
		float flick = step(0.5, fract(sin(floor(uSince * 14.0) * 91.3) * 43758.5));
		life = exp(-uSince * 2.2) * (uSince < 0.5 ? 0.5 + 0.5 * flick : 1.0);
		float crack = smoothstep(0.35, 0.6, fbm(p * 30.0) + uSince * 0.25);
		core *= mix(1.0, 0.25, crack * min(uSince, 1.0));
		deep = mix(deep, vec3(0.35, 0.38, 0.45), min(uSince, 1.0));
		ice = mix(ice, vec3(0.55, 0.58, 0.62), min(uSince, 1.0));
		white = mix(white, vec3(0.7, 0.72, 0.75), min(uSince, 1.0));
	} else if (uState > 0.5) {
		// La bonne : elle s'embrase d'un coup, puis brûle calmement.
		hot = 1.0 + 1.6 * exp(-uSince * 2.0);
	}

	float flameA = (fire * 0.95 + fil * 0.6) * life * hot;
	float lineA = core * (uState > 1.5 ? mix(1.0, 0.45, min(uSince, 1.0)) : 1.0) + halo * 0.55 * max(life, 0.15) * hot;
	float glowA = clamp(lineA + flameA + spark, 0.0, 1.0) * uFade;
	vec3 col = mix(deep, ice, smoothstep(0.1, 0.6, lineA + fire * 0.6));
	col = mix(col, white, smoothstep(0.55, 1.0, core * hot + spark));
	// La brûlure sous le feu (prémultiplié) : la rune se lit même sur une pierre claire, et la ratée y laisse sa trace.
	float scA = scorch * 0.45 * uFade;
	vec3 rgb = col * glowA + vec3(0.04, 0.06, 0.12) * scA * (1.0 - glowA);
	float a = glowA + scA * (1.0 - glowA);
	gl_FragColor = vec4(rgb, a);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
	const s = gl.createShader(type)!;
	gl.shaderSource(s, src);
	gl.compileShader(s);
	if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
	return s;
}

/** Où en est le tracé à l'instant t (ms) : le nombre de traits faits, la partie décimale étant le trait en cours. */
function progress(t: number, count: number) {
	const per = STROKE_MS + GAP_MS;
	const i = Math.floor(t / per);
	if (i >= count) return count;
	return i + Math.min(1, (t - i * per) / STROKE_MS);
}

export function RuneCast({ rune, ok, sigil, onPeak, onDone }: { rune: string; ok: boolean; sigil?: string; onPeak?: (ok: boolean) => void; onDone?: () => void }) {
	const cast = CAST_RUNES[rune];
	// La rune choisie ; sinon la bonne, ou une autre au hasard (la main a hésité).
	const segs = useMemo(() => {
		const others = SIGILS.filter((s) => s.id !== cast?.sigil);
		const pick = SIGILS.find((s) => s.id === (sigil ?? (ok ? cast?.sigil : undefined))) ?? others[Math.floor(Math.random() * others.length)];
		return (pick?.strokes ?? []).slice(0, MAX_SEGS);
	}, [cast, ok, sigil]);
	const canvas = useRef<HTMLCanvasElement>(null);
	const cb = useRef({ onPeak, onDone });
	cb.current = { onPeak, onDone };
	const [gone, setGone] = useState(false);

	useEffect(() => {
		const el = canvas.current;
		if (!el || !segs.length) return;
		const total = segs.length * (STROKE_MS + GAP_MS) - GAP_MS;
		const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		let peaked = false;
		const peak = () => {
			if (peaked) return;
			peaked = true;
			cb.current.onPeak?.(ok);
		};
		const gl = el.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: true });
		let prog: WebGLProgram;
		try {
			if (!gl) throw new Error('webgl');
			prog = gl.createProgram()!;
			gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
			gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
			gl.linkProgram(prog);
			if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link');
		} catch (err) {
			// Pas de shader : la suite du récit vient quand même.
			console.warn('Rune : shader refusé', err);
			peak();
			return;
		}
		const ctx = gl;
		ctx.useProgram(prog);
		const buf = ctx.createBuffer();
		ctx.bindBuffer(ctx.ARRAY_BUFFER, buf);
		ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), ctx.STATIC_DRAW);
		const loc = ctx.getAttribLocation(prog, 'aPos');
		ctx.enableVertexAttribArray(loc);
		ctx.vertexAttribPointer(loc, 2, ctx.FLOAT, false, 0, 0);
		const u = (name: string) => ctx.getUniformLocation(prog, name);
		const flat = new Float32Array(MAX_SEGS * 4);
		segs.forEach((s, i) => flat.set(s.map((v) => v / 100), i * 4));
		ctx.uniform4fv(u('uSeg[0]'), flat);
		ctx.uniform1f(u('uCount'), segs.length);
		const [uRes, uTime, uProg, uState, uSince, uFade] = ['uRes', 'uTime', 'uProg', 'uState', 'uSince', 'uFade'].map(u);

		const resize = () => {
			const k = Math.min(window.devicePixelRatio || 1, 2);
			const w = Math.max(1, Math.round(el.clientWidth * k));
			const h = Math.max(1, Math.round(el.clientHeight * k));
			if (el.width !== w || el.height !== h) {
				el.width = w;
				el.height = h;
			}
			ctx.viewport(0, 0, el.width, el.height);
		};

		let raf = 0;
		const t0 = performance.now();
		const frame = (now: number) => {
			resize();
			// L'horodatage d'une image peut précéder t0 : jamais de temps négatif.
			const t = calm ? total + SETTLE_MS : Math.max(0, now - t0);
			const drawn = t >= total;
			if (drawn) peak();
			const since = drawn ? (t - total) / 1000 : 0;
			const fadeStart = total + SETTLE_MS + GLOW_MS;
			const fade = ok && t > fadeStart ? Math.max(0, 1 - (t - fadeStart) / 900) : 1;
			ctx.uniform2f(uRes, el.width, el.height);
			ctx.uniform1f(uTime, now / 1000);
			ctx.uniform1f(uProg, progress(t, segs.length));
			ctx.uniform1f(uState, drawn ? (ok ? 1 : 2) : 0);
			ctx.uniform1f(uSince, since);
			ctx.uniform1f(uFade, fade);
			ctx.clearColor(0, 0, 0, 0);
			ctx.clear(ctx.COLOR_BUFFER_BIT);
			ctx.drawArrays(ctx.TRIANGLE_STRIP, 0, 4);
			if (ok && fade <= 0) {
				cb.current.onDone?.();
				setGone(true);
				return;
			}
			// La ratée finit par se figer (une cicatrice grise) : plus besoin d'animer.
			if (calm || (!ok && since > 3)) return;
			raf = requestAnimationFrame(frame);
		};
		raf = requestAnimationFrame(frame);
		return () => {
			cancelAnimationFrame(raf);
			ctx.deleteBuffer(buf);
			ctx.deleteProgram(prog);
		};
	}, [segs, ok]);

	if (!cast || !segs.length || gone) return null;
	return (
		<div
			className="rune-cast"
			// Largeur explicite (le cadre est en 16:9) : un bloc absolu ne tient pas toujours sa largeur de l'aspect-ratio seul.
			style={{ left: `${cast.at.x}%`, top: `${cast.at.y}%`, height: `${cast.at.h}%`, width: `${(cast.at.h * 9) / 16}%` }}
			aria-hidden="true"
		>
			<canvas ref={canvas} className="rune-cast__fire" />
		</div>
	);
}
