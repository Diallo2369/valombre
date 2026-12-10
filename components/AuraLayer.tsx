'use client';

import { useEffect, useRef } from 'react';
import type { Light } from '@/engine/types';

/**
 * Des flammes magiques bleu glacé autour d'une forme du décor (la pierre du vieux mur), dessinées par un shader
 * WebGL : de vraies langues de feu qui montent en ondulant le long du bord, reliées entre elles, et des filaments
 * vaporeux qui s'en échappent. Le tout est un bruit fractal déformé (domain warping) qui défile vers le haut.
 * Les lumières « aura » de la scène donnent la forme : son contour détouré dans l'image (`mask`), sinon un rectangle aux coins très arrondis (x, y : centre en % ; size : demi-largeur, ry : demi-hauteur,
 * en fraction de la largeur de l'image). Avec « réduire les animations », une seule image fixe.
 */

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uC;      // centre (en largeurs d'image ; y vers le bas)
uniform vec2 uR;      // demi-axes (en largeurs d'image)
uniform float uK;     // intensité
uniform sampler2D uMask; // le vrai contour, détouré dans l'image (scripts/masque-aura.py)
uniform sampler2D uImg;  // l'image du décor elle-même : le mur et ses flammes, dessinés ensemble (calés au pixel)
uniform float uHasImg;
uniform float uHasMask;
uniform vec2 uMaskSize;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
// Une case du contour, décodée (16 bits : rouge = poids fort, vert = poids faible).
float maskAt(vec2 cell) {
	vec4 m = texture2D(uMask, (cell + 0.5) / uMaskSize);
	return (m.r * 255.0 * 256.0 + m.g * 255.0) / 65535.0;
}
// Interpolée à la main entre quatre cases : le filtre du GPU mélangerait poids fort et poids faible à tort.
float maskDist(vec2 uv) {
	vec2 g = uv * uMaskSize - 0.5;
	vec2 c = floor(g), f = g - c;
	float v = mix(mix(maskAt(c), maskAt(c + vec2(1.0, 0.0)), f.x), mix(maskAt(c + vec2(0.0, 1.0)), maskAt(c + vec2(1.0, 1.0)), f.x), f.y);
	return (v - 0.5) * 0.2;
}
float fbm(vec2 p) {
	float v = 0.0, a = 0.5;
	mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
	for (int i = 0; i < 5; i++) { v += a * noise(p); p = m * p; a *= 0.5; }
	return v;
}

void main() {
	// Position en largeurs d'image, y vers le bas (comme les % du décor).
	vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uRes.x;
	vec2 e = (p - uC) / uR;
	// Un rectangle aux coins très arrondis (superellipse), comme la pierre : pas une ellipse.
	vec2 ae = abs(e) + 1e-4;
	float L = pow(pow(ae.x, 3.2) + pow(ae.y, 3.2), 1.0 / 3.2);
	// Distance au bord, à peu près en largeurs d'image (positive dehors).
	float Ln = max(length(e), 1e-4);
	float d = (L - 1.0) * mix(uR.x, uR.y, abs(e.y) / Ln);
	// Avec le contour détouré : la distance au vrai bord de la pierre (±10 % de la largeur, sur 16 bits rouge + vert).
	if (uHasMask > 0.5) d = maskDist(vec2(gl_FragCoord.x / uRes.x, 1.0 - gl_FragCoord.y / uRes.y));
	// Le haut de la pierre : les flammes y montent plus haut ; en bas, à peine (le feu ne descend pas).
	float up = clamp(-e.y / Ln, 0.0, 1.0);
	float down = clamp(e.y / Ln, 0.0, 1.0);
	float t = uTime;

	// Le feu monte : le bruit défile vers le haut, déformé par un autre bruit (langues qui ondulent et se tordent).
	vec2 q = p * vec2(9.0, 6.0);
	float w = fbm(q + vec2(0.0, t * 0.55));
	float n = fbm(q + 1.8 * vec2(w, w * 0.6) + vec2(0.0, t * 1.25));
	float h = 0.024 + 0.05 * up - 0.014 * down;
	float reach = h * (0.3 + 1.7 * n);
	float f = d > 0.0 ? clamp(1.0 - d / reach, 0.0, 1.0) : 0.0;
	// Dans le joint, une lueur qui va et vient (pas un tube de néon continu).
	float rim = d <= 0.0 ? smoothstep(-0.006, 0.0, d) * smoothstep(0.4, 0.8, n) * 0.8 : 0.0;
	// Les langues se séparent par endroits, se rejoignent ailleurs ; jamais éteintes tout à fait (le feu fait le tour).
	float tongues = 0.2 + 0.8 * smoothstep(0.38, 0.75, n + 0.2 * (1.0 - clamp(d / h, 0.0, 1.0)));
	float flame = max(pow(f, 1.6) * tongues, rim);

	// Les filaments : des crêtes fines dans un bruit qui monte et dérive, qui s'étirent loin du bord.
	vec2 fq = p * vec2(14.0, 7.0) + vec2(w * 1.4 + t * 0.12, t * 0.8);
	float ridge = 1.0 - abs(2.0 * fbm(fq) - 1.0);
	float fil = smoothstep(0.9, 1.0, ridge) * exp(-max(d, 0.0) / (h * 1.5)) * smoothstep(-0.004, 0.004, d);
	// Un voile de vapeur, par nappes, tout près du bord (sans teinter tout le mur).
	float vapor = smoothstep(0.4, 0.8, fbm(q * 0.7 + vec2(t * 0.1, t * 0.35))) * exp(-max(d, 0.0) / (h * 0.9)) * smoothstep(-0.004, 0.006, d) * 0.3;

	// Le bord respire, plus vif dans les joints.
	float ang = atan(e.y, e.x);
	float beat = 0.8 + 0.2 * sin(ang * 9.0 + t * 1.7 + n * 4.0);
	float a = clamp((flame * 1.1 + fil * 0.7 + vapor) * beat * uK, 0.0, 1.0);

	// Bleu profond au bout des flammes, cyan au milieu, presque blanc au cœur.
	vec3 deep = vec3(0.10, 0.32, 1.0);
	vec3 ice = vec3(0.50, 0.86, 1.0);
	vec3 core = vec3(0.92, 0.98, 1.0);
	vec3 col = mix(deep, ice, smoothstep(0.15, 0.6, flame + fil * 0.5));
	col = mix(col, core, smoothstep(0.7, 1.0, flame));
	if (uHasImg > 0.5) {
		vec3 wall = texture2D(uImg, vec2(gl_FragCoord.x / uRes.x, 1.0 - gl_FragCoord.y / uRes.y)).rgb;
		gl_FragColor = vec4(wall * (1.0 - a) + col * a, 1.0);
	} else {
		gl_FragColor = vec4(col * a, a);
	}
}
`;

/** Le canevas est rendu plus petit puis agrandi : les flammes sont floues par nature, et ça ménage la machine. */
const SCALE = 0.75;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
	const s = gl.createShader(type)!;
	gl.shaderSource(s, src);
	gl.compileShader(s);
	if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
	return s;
}

/** `image` : l'image du décor ; elle est redessinée dans le canevas, sous les flammes, pour qu'elles tombent pile sur la forme. */
export function AuraLayer({ lights, image }: { lights: Light[]; image?: string }) {
	const canvas = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const el = canvas.current;
		const aura = lights.find((l) => l.kind === 'aura');
		if (!el || !aura) return;
		const gl = el.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
		if (!gl) return; // Pas de WebGL : pas de flammes, l'image reste.
		const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		let prog: WebGLProgram;
		try {
			prog = gl.createProgram()!;
			gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
			gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
			gl.linkProgram(prog);
			if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link');
		} catch (err) {
			console.warn('Flammes magiques : shader refusé', err);
			return;
		}
		gl.useProgram(prog);
		const buf = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, buf);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
		const loc = gl.getAttribLocation(prog, 'aPos');
		gl.enableVertexAttribArray(loc);
		gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
		const u = (name: string) => gl.getUniformLocation(prog, name);
		const [uRes, uTime, uC, uR, uK, uMask, uHasMask, uMaskSize, uImg, uHasImg] = ['uRes', 'uTime', 'uC', 'uR', 'uK', 'uMask', 'uHasMask', 'uMaskSize', 'uImg', 'uHasImg'].map(u);
		let maskSize: [number, number] = [1, 1];
		// Le contour détouré de la forme (s'il y en a un) : chargé à part, les flammes s'y calent dès qu'il arrive.
		let hasMask = 0;
		const tex = gl.createTexture();
		const imgTex = gl.createTexture();
		let hasImg = 0;
		if (image) {
			const pic = new Image();
			pic.onload = () => {
				gl.activeTexture(gl.TEXTURE1);
				gl.bindTexture(gl.TEXTURE_2D, imgTex);
				gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.BROWSER_DEFAULT_WEBGL);
				gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
				gl.activeTexture(gl.TEXTURE0);
				hasImg = 1;
				if (still) raf = requestAnimationFrame(draw);
			};
			pic.src = image;
		}
		if (aura.mask) {
			const img = new Image();
			img.onload = () => {
				gl.bindTexture(gl.TEXTURE_2D, tex);
				// Les valeurs telles quelles (ce sont des distances, pas des couleurs).
				gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
				gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
				gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
				maskSize = [img.naturalWidth, img.naturalHeight];
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
				hasMask = 1;
				if (still) raf = requestAnimationFrame(draw);
			};
			img.src = aura.mask;
		}

		const resize = () => {
			// Le mur redessiné dans le canevas : en pleine définition (sinon l'image serait floue).
			const k = image ? Math.min(window.devicePixelRatio || 1, 1.5) : SCALE;
			const w = Math.max(1, Math.round(el.clientWidth * k));
			const h = Math.max(1, Math.round(el.clientHeight * k));
			if (el.width !== w || el.height !== h) {
				el.width = w;
				el.height = h;
			}
			gl.viewport(0, 0, el.width, el.height);
		};
		const ro = new ResizeObserver(resize);
		ro.observe(el);
		resize();

		let raf = 0;
		const t0 = performance.now();
		const draw = (now: number) => {
			resize();
			const ratio = el.height / el.width;
			gl.uniform2f(uRes, el.width, el.height);
			gl.uniform1f(uTime, still ? 3.0 : (now - t0) / 1000);
			gl.uniform2f(uC, (aura.x ?? 50) / 100, ((aura.y ?? 50) / 100) * ratio);
			gl.uniform2f(uR, aura.size ?? 0.25, aura.ry ?? aura.size ?? 0.25);
			gl.uniform1f(uK, aura.intensity ?? 1);
			gl.uniform1i(uMask, 0);
			gl.uniform1i(uImg, 1);
			gl.uniform1f(uHasImg, hasImg);
			gl.uniform1f(uHasMask, hasMask);
			gl.uniform2f(uMaskSize, maskSize[0], maskSize[1]);
			gl.clearColor(0, 0, 0, 0);
			gl.clear(gl.COLOR_BUFFER_BIT);
			gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
			if (!still) raf = requestAnimationFrame(draw);
		};
		raf = requestAnimationFrame(draw);

		return () => {
			cancelAnimationFrame(raf);
			ro.disconnect();
			gl.deleteBuffer(buf);
			gl.deleteTexture(tex);
			gl.deleteTexture(imgTex);
			gl.deleteProgram(prog);
		};
	}, [lights, image]);

	if (!lights.some((l) => l.kind === 'aura')) return null;
	return <canvas ref={canvas} className="aura-layer" aria-hidden="true" />;
}
