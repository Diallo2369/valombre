/**
 * Les sons des mini-jeux, fabriqués dans le navigateur (Web Audio) : aucun fichier, aucun crédit,
 * des hauteurs exactes (indispensables pour reconnaître les cloches à l'oreille).
 *
 * - Les cloches suivent les harmoniques d'une vraie cloche d'église (bourdon, fondamentale, tierce mineure,
 *   quinte, nominale…), chacune avec sa propre extinction, doublées et très légèrement désaccordées :
 *   ça « bat » comme le bronze. Un coup de battant (bruit filtré) lance le son.
 * - Chaque lieu a son espace : une réverbération (réponse impulsionnelle générée) et un écho
 *   « ping-pong » gauche-droite qui s'assombrit à chaque rebond. Le temple résonne, la grotte renvoie tout.
 */

export type PuzzleSpace = 'temple' | 'grotte' | 'dehors';

interface SpaceDef {
	/** Durée de la réverbération (s) et sa part dans le mélange. */
	reverb: number;
	wet: number;
	/** Écho : délai (s), retour (0-1), part dans le mélange, coupure des aigus à chaque rebond (Hz). */
	delay: number;
	feedback: number;
	echo: number;
	tone: number;
}

const SPACES: Record<PuzzleSpace, SpaceDef> = {
	temple: { reverb: 3.2, wet: 0.35, delay: 0.29, feedback: 0.28, echo: 0.18, tone: 3200 },
	grotte: { reverb: 4.8, wet: 0.5, delay: 0.42, feedback: 0.52, echo: 0.42, tone: 1900 },
	dehors: { reverb: 1.4, wet: 0.15, delay: 0.2, feedback: 0.1, echo: 0.05, tone: 5000 },
};

/** Une cloche : sa fondamentale (Hz), sa taille (longueur du son, poids du coup) et sa place gauche-droite. */
const BELLS: Record<string, { f: number; size: number; pan: number }> = {
	'cloche-petite': { f: 1046.5, size: 0.55, pan: 0.45 },
	'cloche-moyenne': { f: 659.3, size: 0.8, pan: 0.15 },
	'cloche-grave': { f: 293.7, size: 1.15, pan: -0.2 },
	'cloche-grande': { f: 146.8, size: 1.6, pan: -0.4 },
	clochette: { f: 1568, size: 0.45, pan: 0.3 },
};

/** Harmoniques d'une cloche (rapport à la fondamentale, force, extinction relative). */
const PARTIALS: [number, number, number][] = [
	[0.5, 0.32, 1.6], // bourdon
	[1, 0.5, 1.1], // fondamentale
	[1.2, 0.34, 0.9], // tierce mineure : la couleur « cloche »
	[1.5, 0.18, 0.7], // quinte
	[2, 0.42, 0.75], // nominale
	[2.5, 0.14, 0.5],
	[2.67, 0.12, 0.45],
	[3.01, 0.1, 0.38],
	[4.07, 0.07, 0.3],
	[5.33, 0.05, 0.22],
];

export const SOUND_LABEL: Record<string, string> = {
	'cloche-petite': 'la petite cloche',
	'cloche-moyenne': 'la cloche moyenne',
	'cloche-grave': 'la cloche grave',
	'cloche-grande': 'la grande cloche',
	clochette: 'la clochette',
	goutte: 'la goutte d’eau',
	grondement: 'le grondement',
	sifflement: 'le sifflement',
};

class PuzzleSounds {
	private ctx: AudioContext | null = null;
	private master: GainNode | null = null;
	private dry: GainNode | null = null;
	private wet: GainNode | null = null;
	private echo: GainNode | null = null;
	private convolver: ConvolverNode | null = null;
	private delays: { l: DelayNode; r: DelayNode; fb: GainNode; tone: BiquadFilterNode } | null = null;
	private space: PuzzleSpace | null = null;
	private volume = 0.7;
	private noise: AudioBuffer | null = null;

	setVolume(v: number) {
		this.volume = Math.max(0, Math.min(1, v));
		if (this.master && this.ctx) this.master.gain.setTargetAtTime(this.volume * 0.8, this.ctx.currentTime, 0.05);
	}

	/** Le contexte audio naît au premier geste (les navigateurs l'exigent). */
	private boot() {
		if (this.ctx) {
			if (this.ctx.state === 'suspended') void this.ctx.resume();
			return this.ctx;
		}
		const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
		if (!Ctx) return null;
		const ctx = new Ctx();
		this.ctx = ctx;
		this.master = ctx.createGain();
		this.master.gain.value = this.volume * 0.8;
		// Un compresseur doux : les grosses cloches et le grondement ne saturent pas.
		const comp = ctx.createDynamicsCompressor();
		comp.threshold.value = -14;
		comp.ratio.value = 3;
		this.master.connect(comp).connect(ctx.destination);

		this.dry = ctx.createGain();
		this.dry.connect(this.master);

		this.convolver = ctx.createConvolver();
		this.wet = ctx.createGain();
		this.convolver.connect(this.wet).connect(this.master);

		// Écho ping-pong : gauche → droite → gauche…, chaque rebond plus sombre (filtre dans la boucle).
		const l = ctx.createDelay(2);
		const r = ctx.createDelay(2);
		const fb = ctx.createGain();
		const tone = ctx.createBiquadFilter();
		tone.type = 'lowpass';
		const merger = ctx.createChannelMerger(2);
		this.echo = ctx.createGain();
		this.echo.connect(l);
		l.connect(r);
		r.connect(tone).connect(fb).connect(l);
		l.connect(merger, 0, 0);
		r.connect(merger, 0, 1);
		const echoOut = ctx.createGain();
		echoOut.gain.value = 1;
		merger.connect(echoOut).connect(this.master);
		// Les échos passent aussi dans la réverbération : ils se fondent dans l'espace.
		echoOut.connect(this.convolver);
		this.delays = { l, r, fb, tone };

		const len = ctx.sampleRate * 2;
		this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
		const data = this.noise.getChannelData(0);
		for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
		return ctx;
	}

	/** Règle l'espace (réverbération + écho) ; la réponse impulsionnelle n'est refaite que si l'espace change. */
	private place(space: PuzzleSpace) {
		const ctx = this.ctx!;
		const def = SPACES[space];
		if (this.space !== space) {
			this.space = space;
			const len = Math.floor(ctx.sampleRate * def.reverb);
			const ir = ctx.createBuffer(2, len, ctx.sampleRate);
			for (let ch = 0; ch < 2; ch++) {
				const d = ir.getChannelData(ch);
				for (let i = 0; i < len; i++) {
					const t = i / len;
					// Bruit qui s'éteint, avec quelques premières réflexions plus fortes (les murs proches).
					const early = i < ctx.sampleRate * 0.08 && Math.random() < 0.004 ? 3 : 1;
					d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 3.2) * early;
				}
			}
			this.convolver!.buffer = ir;
		}
		const now = ctx.currentTime;
		this.wet!.gain.setTargetAtTime(def.wet, now, 0.05);
		this.dry!.gain.setTargetAtTime(1 - def.wet * 0.4, now, 0.05);
		this.echo!.gain.setTargetAtTime(def.echo, now, 0.05);
		const { l, r, fb, tone } = this.delays!;
		l.delayTime.setTargetAtTime(def.delay, now, 0.05);
		r.delayTime.setTargetAtTime(def.delay, now, 0.05);
		fb.gain.setTargetAtTime(def.feedback, now, 0.05);
		tone.frequency.setTargetAtTime(def.tone, now, 0.05);
	}

	/** Une voie de sortie : panoramique, puis sec + réverbération + écho. */
	private out(pan: number, send = 1) {
		const ctx = this.ctx!;
		const p = ctx.createStereoPanner();
		p.pan.value = pan;
		p.connect(this.dry!);
		const s = ctx.createGain();
		s.gain.value = send;
		p.connect(s);
		s.connect(this.convolver!);
		s.connect(this.echo!);
		return p;
	}

	private bell(at: number, f: number, size: number, pan: number, gain = 1) {
		const ctx = this.ctx!;
		const bus = this.out(pan);
		const body = ctx.createGain();
		body.gain.value = 0.22 * gain;
		body.connect(bus);
		const decay = 2.4 * size;
		for (const [ratio, amp, dec] of PARTIALS) {
			const freq = f * ratio;
			if (freq > 14000) continue;
			const t = decay * dec * Math.pow(f / 440, -0.25);
			// Deux oscillateurs à peine désaccordés : le battement du bronze.
			for (const detune of [-0.6, 0.7]) {
				const o = ctx.createOscillator();
				o.type = 'sine';
				o.frequency.value = freq + detune * (ratio > 1 ? ratio : 1);
				const g = ctx.createGain();
				g.gain.setValueAtTime(0.0001, at);
				g.gain.exponentialRampToValueAtTime(amp * 0.5, at + 0.004);
				g.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(0.3, t));
				o.connect(g).connect(body);
				o.start(at);
				o.stop(at + Math.max(0.3, t) + 0.05);
			}
		}
		// Le coup de battant : un éclat de bruit métallique, court.
		const n = ctx.createBufferSource();
		n.buffer = this.noise;
		const bp = ctx.createBiquadFilter();
		bp.type = 'bandpass';
		bp.frequency.value = Math.min(9000, f * 3.2);
		bp.Q.value = 6;
		const ng = ctx.createGain();
		ng.gain.setValueAtTime(0.25 * gain * size, at);
		ng.gain.exponentialRampToValueAtTime(0.0001, at + 0.05);
		n.connect(bp).connect(ng).connect(bus);
		n.start(at, Math.random());
		n.stop(at + 0.06);
		return decay;
	}

	private drop(at: number) {
		const ctx = this.ctx!;
		const bus = this.out(0.25, 1.2);
		// « Plic » : une note qui tombe très vite, puis un petit rebond plus aigu (« oc »).
		for (const [start, from, to, dur, amp] of [
			[0, 1900, 520, 0.09, 0.5],
			[0.07, 1300, 900, 0.05, 0.18],
		] as const) {
			const o = ctx.createOscillator();
			o.type = 'sine';
			o.frequency.setValueAtTime(from, at + start);
			o.frequency.exponentialRampToValueAtTime(to, at + start + dur);
			const g = ctx.createGain();
			g.gain.setValueAtTime(0.0001, at + start);
			g.gain.exponentialRampToValueAtTime(amp, at + start + 0.003);
			g.gain.exponentialRampToValueAtTime(0.0001, at + start + dur * 1.6);
			o.connect(g).connect(bus);
			o.start(at + start);
			o.stop(at + start + dur * 2);
		}
		return 0.3;
	}

	private rumble(at: number) {
		const ctx = this.ctx!;
		const bus = this.out(-0.3, 0.9);
		const dur = 2.2;
		// Bruit sombre (filtré très bas) qui enfle et retombe, plus une basse qui tremble.
		const n = ctx.createBufferSource();
		n.buffer = this.noise;
		n.loop = true;
		const lp = ctx.createBiquadFilter();
		lp.type = 'lowpass';
		lp.frequency.setValueAtTime(90, at);
		lp.frequency.linearRampToValueAtTime(220, at + dur * 0.45);
		lp.frequency.linearRampToValueAtTime(70, at + dur);
		lp.Q.value = 4;
		const ng = ctx.createGain();
		ng.gain.setValueAtTime(0.0001, at);
		ng.gain.exponentialRampToValueAtTime(1.6, at + dur * 0.4);
		ng.gain.exponentialRampToValueAtTime(0.0001, at + dur);
		n.connect(lp).connect(ng).connect(bus);
		n.start(at);
		n.stop(at + dur + 0.1);

		const o = ctx.createOscillator();
		o.type = 'triangle';
		o.frequency.setValueAtTime(48, at);
		o.frequency.linearRampToValueAtTime(38, at + dur);
		const trem = ctx.createOscillator();
		trem.frequency.value = 7;
		const tremDepth = ctx.createGain();
		tremDepth.gain.value = 0.18;
		const og = ctx.createGain();
		og.gain.setValueAtTime(0.0001, at);
		og.gain.exponentialRampToValueAtTime(0.35, at + dur * 0.35);
		og.gain.exponentialRampToValueAtTime(0.0001, at + dur);
		// Le tremblement module un gain intermédiaire (autour de 0,8) : il ne s'entend qu'à l'intérieur de l'enveloppe.
		const shake = ctx.createGain();
		shake.gain.value = 0.8;
		trem.connect(tremDepth).connect(shake.gain);
		o.connect(shake).connect(og).connect(bus);
		o.start(at);
		trem.start(at);
		o.stop(at + dur + 0.1);
		trem.stop(at + dur + 0.1);
		return dur;
	}

	private whistle(at: number) {
		const ctx = this.ctx!;
		const bus = this.out(0.5, 1);
		const dur = 2;
		// Le vent dans une fente : du bruit filtré très serré qui monte puis redescend…
		const n = ctx.createBufferSource();
		n.buffer = this.noise;
		n.loop = true;
		const bp = ctx.createBiquadFilter();
		bp.type = 'bandpass';
		bp.Q.value = 14;
		bp.frequency.setValueAtTime(700, at);
		bp.frequency.exponentialRampToValueAtTime(1900, at + dur * 0.55);
		bp.frequency.exponentialRampToValueAtTime(1100, at + dur);
		const ng = ctx.createGain();
		ng.gain.setValueAtTime(0.0001, at);
		ng.gain.exponentialRampToValueAtTime(0.9, at + dur * 0.3);
		ng.gain.exponentialRampToValueAtTime(0.0001, at + dur);
		n.connect(bp).connect(ng).connect(bus);
		n.start(at, Math.random());
		n.stop(at + dur + 0.1);
		// … et un sifflement presque pur, qui tremble (vibrato).
		const o = ctx.createOscillator();
		o.type = 'sine';
		o.frequency.setValueAtTime(700, at);
		o.frequency.exponentialRampToValueAtTime(1900, at + dur * 0.55);
		o.frequency.exponentialRampToValueAtTime(1100, at + dur);
		const vib = ctx.createOscillator();
		vib.frequency.value = 5.5;
		const vibDepth = ctx.createGain();
		vibDepth.gain.value = 18;
		vib.connect(vibDepth).connect(o.frequency);
		const og = ctx.createGain();
		og.gain.setValueAtTime(0.0001, at);
		og.gain.exponentialRampToValueAtTime(0.07, at + dur * 0.35);
		og.gain.exponentialRampToValueAtTime(0.0001, at + dur);
		o.connect(og).connect(bus);
		o.start(at);
		vib.start(at);
		o.stop(at + dur + 0.1);
		vib.stop(at + dur + 0.1);
		return dur;
	}

	/** Joue un son à `delay` secondes ; renvoie sa durée utile (s), ou 0 si rien n'a été joué. */
	play(id: string, space: PuzzleSpace = 'temple', delay = 0): number {
		if (this.volume <= 0) return 0;
		const ctx = this.boot();
		if (!ctx) return 0;
		this.place(space);
		const at = ctx.currentTime + 0.02 + delay;
		const bell = BELLS[id];
		if (bell) return this.bell(at, bell.f, bell.size, bell.pan) * 0.45;
		if (id === 'goutte') return this.drop(at);
		if (id === 'grondement') return this.rumble(at);
		if (id === 'sifflement') return this.whistle(at);
		if (id === 'victoire') {
			// Un carillon qui monte : quatre petites cloches en arpège, la dernière qui reste.
			[1046.5, 1318.5, 1568, 2093].forEach((f, i) => this.bell(at + i * 0.14, f, i === 3 ? 0.9 : 0.5, -0.4 + i * 0.27, 0.8));
			return 1.2;
		}
		if (id === 'rate') {
			// Deux cloches graves un peu fausses : « pas encore ».
			this.bell(at, 220, 0.6, -0.2, 0.6);
			this.bell(at + 0.22, 207.7, 0.7, 0.2, 0.6);
			return 0.8;
		}
		return 0;
	}

	/** Joue une suite de sons l'un après l'autre ; `onEach(i)` est appelé quand chacun commence. */
	sequence(ids: string[], space: PuzzleSpace, onEach?: (i: number | null) => void, gap = 0.35, step?: number): () => void {
		const timers: number[] = [];
		let t = 0;
		ids.forEach((id, i) => {
			timers.push(window.setTimeout(() => {
				onEach?.(i);
				this.play(id, space);
			}, t * 1000));
			t += step ?? Math.max(0.55, this.estimate(id)) + gap;
		});
		timers.push(window.setTimeout(() => onEach?.(null), t * 1000));
		return () => timers.forEach((x) => window.clearTimeout(x));
	}

	private estimate(id: string) {
		if (BELLS[id]) return 0.5 + BELLS[id].size * 0.35;
		return { goutte: 0.45, grondement: 1.9, sifflement: 1.7 }[id] ?? 0.6;
	}
}

let instance: PuzzleSounds | null = null;
export function puzzleSounds() {
	instance ??= new PuzzleSounds();
	return instance;
}
