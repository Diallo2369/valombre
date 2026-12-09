/**
 * Le sort d'un objet posé sur une énigme, dessiné par la carte graphique (un shader WebGL plein écran) : une
 * désagrégation.
 * 1. Un éclair au point d'impact, et un voile de brume nocturne qui recouvre le plateau en un instant : c'est
 *    sous lui que l'énigme change (l'aide apparaît, voir `onCovered`).
 * 2. Le voile se désagrège depuis le point d'impact, par un front irrégulier (du bruit) : ses bords rougeoient
 *    comme du papier qui brûle, de l'or au blanc, et s'en détachent des cendres qui s'envolent en s'éteignant.
 * 3. Il ne reste que le plateau, avec l'aide. Le canevas n'existe que le temps du sort.
 * Sans WebGL ou avec « réduire les animations », rien n'est dessiné et `onCovered` est appelé tout de suite.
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
uniform float dpr;
uniform sampler2D img;
uniform float hasImg;
uniform float imgAR;
uniform float instant;
uniform float dim;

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

/* Quand le front de désagrégation passe en ce point (0 : tout de suite, 1 : à la fin). */
float front(vec2 px) {
	float far = length(max(abs(box.xy + box.zw * 0.5 - c) + box.zw * 0.5, vec2(1.0)));
	float r = length(px - c) / far;
	vec2 q = px / (90.0 * dpr);
	return r * 0.78 + (fbm(q) - 0.5) * 0.42 + (noise(q * 6.0) - 0.5) * 0.08;
}

/* Dans le plateau (bords arrondis). */
float inBox(vec2 px) {
	vec2 h = box.zw * 0.5;
	vec2 d = abs(px - box.xy - h) - h + 40.0 * dpr;
	return 1.0 - smoothstep(-1.0, 1.0, length(max(d, 0.0)) - 40.0 * dpr);
}

void main() {
	vec2 px = uv * res;
	vec3 gold = vec3(1.0, 0.72, 0.32);
	vec3 white = vec3(1.0, 0.96, 0.86);
	vec3 ember = vec3(1.0, 0.38, 0.12);

	/* Le voile monte en 12 % du temps, puis le front avance. */
	float cover = instant > 0.5 ? 1.0 : smoothstep(0.0, 0.12, t);
	float prog = instant > 0.5 ? mix(-0.12, 1.05, smoothstep(0.0, 0.88, t)) : mix(-0.25, 1.05, smoothstep(0.12, 0.92, t));
	float f = front(px);
	float k = f - prog;

	/* Le voile : une brume de nuit, marbrée, un peu plus claire là où elle va céder. */
	float mist = fbm(px / (140.0 * dpr) + vec2(t * 0.4, -t * 0.2));
	vec3 veil = mix(vec3(0.03, 0.045, 0.08), vec3(0.10, 0.12, 0.19), mist);
	/* Ou la scène elle-même (son image, cadrée comme à l'écran) : c'est elle qui part en cendres. */
	if (hasImg > 0.5) {
		float sa = res.x / res.y;
		vec2 iu = sa > imgAR ? vec2(uv.x, (uv.y - 0.5) * imgAR / sa + 0.5) : vec2((uv.x - 0.5) * sa / imgAR + 0.5, uv.y);
		if (dim > 0.5) {
			/* La scène telle qu'on la voit derrière le jeu : floutée, assombrie en dégradé radial. */
			vec3 acc = vec3(0.0);
			for (int i = -2; i <= 2; i++)
				for (int j = -2; j <= 2; j++) acc += texture2D(img, iu + vec2(float(i), float(j)) * 0.006).rgb;
			float vig = length((uv - 0.5) * vec2(1.4, 1.5));
			veil = acc / 25.0 * 0.6 * mix(0.85, 0.18, smoothstep(0.15, 0.75, vig));
		} else veil = texture2D(img, iu).rgb * 0.92;
	}
	veil += gold * 0.12 * smoothstep(0.25, 0.0, k);
	float va = step(0.0, k) * inBox(px) * cover;

	/* Le bord qui brûle : une braise, de l'orange au blanc tout contre le front. */
	float rim = exp(-abs(k) / 0.012) * inBox(px) * step(0.0, t - (instant > 0.5 ? 0.0 : 0.12));
	float hot = exp(-max(k, 0.0) / 0.004);
	vec3 burn = mix(ember, mix(gold, white, hot), smoothstep(0.0, 1.0, rim)) * rim * 2.2;
	burn *= 1.0 - smoothstep(0.92, 1.0, t);

	/* Les cendres : des éclats nés sur le front, emportés vers le haut et le vent, qui s'éteignent. */
	vec3 ash = vec3(0.0);
	for (int l = 0; l < 3; l++) {
		float fl = float(l);
		float cell = (5.0 + fl * 2.0) * dpr;
		for (int a = 1; a < 5; a++) {
			float age = float(a) * 0.05 + fl * 0.013;
			vec2 drift = vec2(70.0 + 50.0 * fl, -170.0 - 60.0 * fl) * dpr * age / 0.2;
			vec2 src = px - drift;
			vec2 id = floor(src / cell);
			float h = hash(id + fl * 17.0);
			vec2 sway = vec2(sin(h * 40.0 + t * 12.0), 0.0) * 6.0 * dpr * age / 0.2;
			id = floor((src - sway) / cell);
			h = hash(id + fl * 17.0);
			float born = front((id + 0.5) * cell);
			float since = prog - born;
			float alive = step(0.0, since) * step(since, age * 1.6) * inBox((id + 0.5) * cell);
			vec2 inCell = fract((src - sway) / cell) - 0.5;
			float spark = smoothstep(0.42, 0.0, length(inCell)) * step(0.86, h);
			float life = 1.0 - since / (age * 1.6 + 0.0001);
			ash += mix(ember, white, h) * spark * alive * life * life * 1.6;
		}
	}
	ash *= 1.0 - smoothstep(0.9, 1.0, t);

	/* L'éclair d'impact. */
	float flash = exp(-length(px - c) / (60.0 * dpr)) * (1.0 - smoothstep(0.0, 0.25, t)) * 1.8;

	vec3 light = burn + ash + white * flash;
	light = light / (1.0 + light * 0.3);
	float la = clamp(max(light.r, max(light.g, light.b)), 0.0, 1.0);
	/* Prémultiplié : le voile opaque par-dessous, la lumière ajoutée par-dessus. */
	vec3 col = veil * va * (1.0 - la) + light;
	float al = clamp(va + la * (1.0 - va), 0.0, 1.0);
	gl_FragColor = vec4(min(col, vec3(al)), al);
}
`;

/**
 * Lance le sort : `at` le point d'impact, `box` le plateau (en pixels d'écran). `onCovered` est appelé quand le
 * voile cache le plateau : c'est là qu'on fait changer l'énigme, pour que la désagrégation la révèle.
 */
export function castSpell(
	at: { x: number; y: number },
	box: { x: number; y: number; w: number; h: number },
	onCovered: () => void,
	/**
	 * `image` : l'image de la scène, qui se désagrège elle-même (déjà là : pas de voile qui monte) ; `dim` : telle
	 * qu'on la voit derrière un jeu (floutée, assombrie).
	 */
	opts: { ms?: number; image?: string; dim?: boolean } = {},
) {
	if (opts.image) {
		const pic = new Image();
		pic.onload = () => run(at, box, onCovered, opts.ms ?? 3400, pic, opts.dim);
		pic.onerror = () => run(at, box, onCovered, opts.ms ?? 3400);
		pic.src = opts.image;
		return;
	}
	run(at, box, onCovered, opts.ms ?? 3000);
}

function run(at: { x: number; y: number }, box: { x: number; y: number; w: number; h: number }, onCovered: () => void, ms: number, pic?: HTMLImageElement, dim = false) {
	let covered = false;
	const cover = () => {
		if (covered) return;
		covered = true;
		onCovered();
	};
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return cover();
	const canvas = document.createElement('canvas');
	canvas.setAttribute('aria-hidden', 'true');
	canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:71';
	document.body.appendChild(canvas);
	const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true });
	if (!gl) {
		canvas.remove();
		return cover();
	}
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
	if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
		canvas.remove();
		return cover();
	}
	gl.useProgram(prog);
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
	const loc = gl.getAttribLocation(prog, 'p');
	gl.enableVertexAttribArray(loc);
	gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
	gl.uniform2f(gl.getUniformLocation(prog, 'res'), canvas.width, canvas.height);
	gl.uniform2f(gl.getUniformLocation(prog, 'c'), at.x * dpr, at.y * dpr);
	gl.uniform4f(gl.getUniformLocation(prog, 'box'), box.x * dpr, box.y * dpr, box.w * dpr, box.h * dpr);
	gl.uniform1f(gl.getUniformLocation(prog, 'dpr'), dpr);
	gl.uniform1f(gl.getUniformLocation(prog, 'hasImg'), pic ? 1 : 0);
	gl.uniform1f(gl.getUniformLocation(prog, 'instant'), pic ? 1 : 0);
	gl.uniform1f(gl.getUniformLocation(prog, 'dim'), dim ? 1 : 0);
	if (pic) {
		gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, pic);
		gl.uniform1f(gl.getUniformLocation(prog, 'imgAR'), pic.naturalWidth / pic.naturalHeight);
	}
	const ut = gl.getUniformLocation(prog, 't');
	gl.clearColor(0, 0, 0, 0);
	const start = performance.now();
	const frame = (now: number) => {
		const t = Math.min(1, (now - start) / ms);
		gl.clear(gl.COLOR_BUFFER_BIT);
		gl.uniform1f(ut, t);
		gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
		if (pic || t >= 0.13) cover();
		if (t < 1) requestAnimationFrame(frame);
		else {
			cover();
			canvas.remove();
		}
	};
	requestAnimationFrame(frame);
}
