/**
 * Le sort d'un objet posé sur une énigme, dessiné par la carte graphique (un shader WebGL plein écran, en lumière
 * ajoutée par-dessus la page) :
 * 1. un éclair au point d'impact, puis un cercle magique qui s'ouvre : deux anneaux, une couronne de runes qui tourne,
 *    un hexagramme, et une énergie dorée qui tourbillonne dedans ;
 * 2. une onde de choc bleutée qui part du centre ;
 * 3. un rideau de lumière qui balaie le plateau de gauche à droite, au bord frangé de flammes, et laisse une poussière
 *    scintillante derrière lui : c'est le moment où l'aide apparaît.
 * Le canevas n'existe que le temps du sort. Sans WebGL ou avec « réduire les animations », rien n'est dessiné.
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
uniform vec4 box;
uniform float R;
const float PI = 3.14159265;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
	float v = 0.0, a = 0.5;
	for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
	return v;
}
/* Un trait lumineux : un cœur fin et un halo large. */
float glow(float d, float w) { return exp(-d * d / (w * w)) + 0.35 * exp(-abs(d) / (w * 6.0)); }
/* Distance au bord d'un triangle (en rayon normalisé), pour l'hexagramme. */
float tri(float a, float rr, float rot) {
	float k = 0.42 / cos(mod(a + rot, 2.0 * PI / 3.0) - PI / 3.0);
	return rr - k;
}

void main() {
	vec2 px = uv * res;
	vec2 d = px - c;
	float r = length(d);
	float a = atan(d.y, d.x);

	float open = smoothstep(0.0, 0.32, t);
	float fade = 1.0 - smoothstep(0.55, 1.0, t);
	float rr = r / (R * mix(0.25, 1.0, 1.0 - pow(1.0 - open, 3.0)));
	float px1 = 1.6 / R;

	vec3 gold = vec3(1.0, 0.78, 0.38);
	vec3 white = vec3(1.0, 0.97, 0.88);
	vec3 blue = vec3(0.45, 0.78, 1.0);

	/* Le cercle magique. */
	float rings = glow(rr - 1.0, px1 * 1.6) + 0.8 * glow(rr - 0.80, px1 * 1.2) + 0.5 * glow(rr - 0.30, px1);
	float spin = a + t * 2.4;
	float seg = floor(spin * 28.0 / (2.0 * PI));
	float band = step(0.82, rr) * step(rr, 0.98);
	float runes = band * step(0.42, hash(vec2(seg, 7.0))) * step(0.18, fract(spin * 28.0 / (2.0 * PI))) * step(fract(spin * 28.0 / (2.0 * PI)), 0.82);
	runes *= 0.55 + 0.45 * sin(seg * 1.7 + t * 9.0);
	float rot = -t * 1.3;
	float hex = glow(tri(a, rr, rot), px1 * 1.3) + glow(tri(a, rr, rot + PI / 3.0), px1 * 1.3);
	hex *= step(rr, 0.85);
	float sigil = (rings + runes * 0.9 + hex * 0.8) * fade * open;

	/* L'énergie qui tourbillonne dans le cercle. */
	float swirl = fbm(vec2(a * 2.0 + t * 4.0 + rr * 3.0, rr * 5.0 - t * 6.0));
	float energy = smoothstep(0.5, 1.0, swirl) * smoothstep(1.05, 0.15, rr) * fade * open * 1.4;

	/* L'éclair d'impact. */
	float flash = exp(-r / (R * 0.18)) * (1.0 - smoothstep(0.0, 0.28, t)) * 2.2;

	/* L'onde de choc. */
	float wave = smoothstep(0.08, 0.75, t);
	float sw = glow(r - wave * max(res.x, res.y) * 0.8, 10.0 + 40.0 * wave) * (1.0 - wave) * 0.7;

	/* Le rideau de lumière sur le plateau. */
	vec2 bq = (px - box.xy) / box.zw;
	float inside = step(0.0, bq.x) * step(bq.x, 1.0) * step(0.0, bq.y) * step(bq.y, 1.0);
	float sweep = smoothstep(0.22, 0.92, t);
	float edge = (bq.x - sweep * 1.15) * box.z + 30.0 * (fbm(vec2(bq.y * 6.0, t * 3.0)) - 0.5);
	float curtain = glow(edge, 18.0) * inside * (1.0 - smoothstep(0.85, 1.0, t));
	float dust = step(0.985, hash(floor(px / 3.0) + floor(t * 30.0))) * step(edge, 0.0) * inside * (1.0 - smoothstep(0.7, 1.0, t));

	vec3 col = gold * sigil * 1.3 + mix(gold, white, swirl) * energy + white * flash + blue * sw + mix(gold, white, 0.4) * curtain * 1.1 + white * dust * 1.5;
	col = col / (1.0 + col * 0.25);
	float al = clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0);
	gl_FragColor = vec4(min(col, vec3(al)), al);
}
`;

/** Lance le sort : `at` le point d'impact, `box` le plateau (en pixels d'écran). */
export function castSpell(at: { x: number; y: number }, box: { x: number; y: number; w: number; h: number }, ms = 1500) {
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	const canvas = document.createElement('canvas');
	canvas.setAttribute('aria-hidden', 'true');
	canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:71;mix-blend-mode:screen';
	document.body.appendChild(canvas);
	const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true });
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
	gl.uniform4f(gl.getUniformLocation(prog, 'box'), box.x * dpr, box.y * dpr, box.w * dpr, box.h * dpr);
	gl.uniform1f(gl.getUniformLocation(prog, 'R'), Math.min(260, Math.max(120, Math.min(box.w, box.h) * 0.42)) * dpr);
	const ut = gl.getUniformLocation(prog, 't');
	gl.clearColor(0, 0, 0, 0);
	const start = performance.now();
	const frame = (now: number) => {
		const t = Math.min(1, (now - start) / ms);
		gl.clear(gl.COLOR_BUFFER_BIT);
		gl.uniform1f(ut, t);
		gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
		if (t < 1) requestAnimationFrame(frame);
		else canvas.remove();
	};
	requestAnimationFrame(frame);
}
