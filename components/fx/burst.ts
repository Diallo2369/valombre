/**
 * La victoire d'un objet posé au bon endroit, dessinée par la carte graphique (un shader WebGL plein écran, en mode
 * « screen » : de la lumière qui s'ajoute à la scène).
 * 1. Un éclair blanc au point d'impact, qui gonfle et retombe.
 * 2. Des rais de lumière dorée qui jaillissent tout autour, en tremblant, puis s'éteignent.
 * 3. Deux ondes de choc : un anneau net, blanc-or, puis un second plus large et plus doux.
 * 4. Une poussière d'étoiles qui scintille derrière l'onde, puis se dissipe.
 * Le canevas n'existe que le temps de l'effet. Sans WebGL ou avec « réduire les animations », rien n'est dessiné.
 */

const VERT = `
attribute vec2 p;
varying vec2 uv;
void main() { uv = p * 0.5 + 0.5; uv.y = 1.0 - uv.y; gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
varying vec2 uv;
uniform vec2 res;
uniform float t;
uniform vec2 c;
uniform float dpr;
uniform float R;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

void main() {
	vec2 px = uv * res;
	vec2 d = px - c;
	float k = length(d) / (R * dpr);
	vec2 dir = normalize(d + 0.0001);
	vec3 gold = vec3(1.0, 0.76, 0.38);
	vec3 warm = vec3(1.0, 0.9, 0.66);
	vec3 white = vec3(1.0, 0.98, 0.93);

	/* L'éclair : un cœur blanc qui gonfle puis retombe, et un halo plus large. */
	float pop = smoothstep(0.0, 0.06, t) * exp(-max(t - 0.06, 0.0) * 6.0);
	float flash = exp(-k * k * 40.0) * pop * 2.2 + exp(-k * 4.0) * pop * 0.5;

	/* Les rais : du bruit sur la direction (sans couture), qui s'allongent et tremblent. */
	float ang = noise(dir * 5.0 + t * 0.8) * 0.65 + noise(dir * 13.0 - t * 1.3) * 0.35;
	float rays = pow(ang, 2.6) * 1.8;
	float reach = smoothstep(0.0, 0.3, t) * 1.25;
	rays *= smoothstep(reach, reach * 0.2, k) * smoothstep(0.0, 0.04, k) * (1.0 - smoothstep(0.35, 0.95, t));

	/* Les ondes de choc. */
	float e1 = 1.0 - pow(1.0 - min(t / 0.75, 1.0), 3.0);
	float ring1 = exp(-pow((k - e1 * 1.05) / (0.018 + 0.03 * e1), 2.0)) * (1.0 - smoothstep(0.45, 0.8, t)) * 1.3;
	float t2 = clamp((t - 0.1) / 0.9, 0.0, 1.0);
	float e2 = 1.0 - pow(1.0 - t2, 2.0);
	float ring2 = exp(-pow((k - e2 * 1.5) / 0.09, 2.0)) * (1.0 - t2) * 0.55;

	/* La poussière d'étoiles, derrière l'onde. */
	vec2 g = px / (11.0 * dpr);
	vec2 id = floor(g);
	vec2 f = fract(g) - 0.5;
	float h = hash(id);
	float star = step(0.9, h) * smoothstep(0.16, 0.0, length(f)) * (0.55 + 0.45 * sin(t * 38.0 + h * 80.0));
	star *= smoothstep(e1 * 1.1, e1 * 0.3, k) * smoothstep(0.05, 0.25, t) * (1.0 - smoothstep(0.55, 1.0, t)) * 1.6;

	vec3 col = white * flash + gold * rays + mix(warm, white, 0.4) * ring1 + gold * ring2 + warm * star;
	gl_FragColor = vec4(min(col, vec3(1.0)), 1.0);
}
`;

/** La victoire au point `at` (en pixels d'écran), sur un rayon d'environ `radius` pixels. */
export function lightBurst(at: { x: number; y: number }, { ms = 1500, radius = 420 }: { ms?: number; radius?: number } = {}) {
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	const canvas = document.createElement('canvas');
	canvas.setAttribute('aria-hidden', 'true');
	// « screen » : le noir ne change rien, la lumière s'ajoute à ce qu'on voit dessous.
	canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:72;mix-blend-mode:screen';
	document.body.appendChild(canvas);
	const gl = canvas.getContext('webgl', { premultipliedAlpha: false, alpha: false });
	if (!gl) return canvas.remove();
	const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
	canvas.width = Math.round(window.innerWidth * dpr);
	canvas.height = Math.round(window.innerHeight * dpr);
	gl.viewport(0, 0, canvas.width, canvas.height);
	const sh = (type: number, src: string) => {
		const s = gl.createShader(type)!;
		gl.shaderSource(s, src);
		gl.compileShader(s);
		return s;
	};
	const prog = gl.createProgram()!;
	gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
	gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
	gl.linkProgram(prog);
	if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return canvas.remove();
	gl.useProgram(prog);
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
	const loc = gl.getAttribLocation(prog, 'p');
	gl.enableVertexAttribArray(loc);
	gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
	gl.uniform2f(gl.getUniformLocation(prog, 'res'), canvas.width, canvas.height);
	gl.uniform2f(gl.getUniformLocation(prog, 'c'), at.x * dpr, at.y * dpr);
	gl.uniform1f(gl.getUniformLocation(prog, 'dpr'), dpr);
	gl.uniform1f(gl.getUniformLocation(prog, 'R'), radius);
	const ut = gl.getUniformLocation(prog, 't');
	const start = performance.now();
	const frame = (now: number) => {
		const t = Math.min(1, (now - start) / ms);
		gl.uniform1f(ut, t);
		gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
		if (t < 1) requestAnimationFrame(frame);
		else canvas.remove();
	};
	requestAnimationFrame(frame);
}
