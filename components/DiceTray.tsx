'use client';

import { DICE, FACE_ICON, type DiceRoll, type DieId, type Face } from '@/engine/rules';

/** Une ligne de dés : celui qui lance (et ses dés bonus), contre la défense de l'autre, et ce qui en sort. */
export interface TrayRow {
	attack: DiceRoll;
	defense?: DiceRoll;
	who: string;
	vs?: string;
	/** « −2 », « Paré ! », « +3 PV »… */
	result: string;
	/** Bon pour le groupe (en vert) ou non (en rouge). */
	good: boolean;
	/** Soin ou bouclier : ce qui est gagné à coup sûr, avant les dés. */
	base?: number;
	baseIcon?: string;
	/** Le dessin des faces réussies, à l'image de la compétence (🏹 pour une flèche, 💚 pour un soin…). */
	look?: string;
	/** Le calcul en clair : « 3 touchent − 1 parade ». */
	sum?: string;
	/** Encaissé par le bouclier. */
	shielded?: number;
}

/** Les faces qui font quelque chose en plus : le dessin principal, et leur petite icône en haut à droite. */
const EXTRA = new Set<Face>(['heart', 'venom', 'magic', 'star', 'arrow', 'rage', 'note']);

/**
 * Ce qui est dessiné sur une face : le dessin principal (`main` : celui de la compétence en attaque, 🛡️ en défense),
 * avec en petit, en haut à droite, l'effet en plus (❤️, 🧪, ✨…). Les dés des monstres gardent leurs 💀 et 🌑.
 */
function FaceArt({ f, main, guard }: { f: Face; main?: string; guard: boolean }) {
	if (f === 'blank') return <span className="cube__blank">✕</span>;
	if (!main) return <>{FACE_ICON[f]}</>;
	// La note du barde, en attaque, c'est le soin lui-même : pas de petite icône.
	if (f === 'hit' || f === 'shield' || (f === 'note' && !guard)) return <>{main}</>;
	if (!EXTRA.has(f)) return <>{FACE_ICON[f]}</>;
	return (
		<>
			{main}
			<span className="cube__extra">{FACE_ICON[f]}</span>
		</>
	);
}

/** Le socle garanti, posé devant les dés : « 💚 2 + ». */
function Base({ row }: { row: TrayRow }) {
	return row.base ? (
		<span className="dice-tray__base">
			{row.baseIcon} {row.base} +
		</span>
	) : null;
}

/** Temps de roulement d'un dé (il tombe en tournoyant), et décalage entre deux dés (ms). */
const ROLL = 650;
const STEP = 70;
/** Les dés bonus apparaissent après les autres, par magie. */
const BONUS_GAP = 260;

/** Quand les dés de la séquence sont tous posés (et lisibles) : le coup peut partir. */
export function diceMs(rows: TrayRow[]): number {
	const longest = Math.max(0, ...rows.map((r) => Math.max(r.attack.faces.length, r.defense?.faces.length ?? 0)));
	const bonus = rows.some((r) => r.attack.bonus.length || r.defense?.bonus.length) ? BONUS_GAP + ROLL : 0;
	return ROLL + longest * STEP + bonus + 200;
}

const FACE_NAME: Record<Face, string> = {
	hit: 'touché',
	heart: 'touché et soin',
	star: 'étoile',
	venom: 'poison',
	magic: 'magie',
	note: 'note',
	shield: 'parade',
	arrow: 'flèche',
	rage: 'rage',
	skull: 'tête de mort',
	dark: 'parade',
	blank: 'rien',
};

/**
 * La rotation du cube qui amène chaque face devant (faces 1 à 6 : devant, droite, derrière, gauche, dessus, dessous).
 * Un même dessin peut être sur plusieurs faces : on prend la première.
 */
const FRONT: [number, number][] = [
	[0, 0],
	[0, -90],
	[0, -180],
	[0, 90],
	[-90, 0],
	[90, 0],
];

/**
 * Un vrai dé : un cube en 3D, avec les 6 faces du dé de la classe. Il tombe en tournoyant
 * et s'arrête sur la face tirée. En attente (`waiting`), il tourne doucement sur lui-même.
 */
function Cube({ die, face, i, bonus = false, delay = 0, waiting = false, look }: { die: DieId; face?: Face; i: number; bonus?: boolean; delay?: number; waiting?: boolean; look?: string }) {
	// Un dé de défense de héros : 🛡️ en dessin principal.
	const guard = die.endsWith('-def') && !die.startsWith('monstre');
	const main = guard ? '🛡️' : look;
	const faces = DICE[die];
	const side = face ? Math.max(0, faces.indexOf(face)) : 0;
	const [fx, fy] = FRONT[side];
	// Des tours en plus, différents d'un dé à l'autre (mais stables d'un rendu à l'autre).
	const sx = (i % 2 ? -1 : 1) * 360 * (1 + (i % 3 === 0 ? 1 : 0));
	const sy = (i % 2 ? 1 : -1) * 360 * (1 + (i % 2));
	return (
		<span
			className={`cube cube--${die}${bonus ? ' cube--bonus' : ''}${waiting ? ' is-waiting' : ''}${!waiting && face === 'blank' ? ' is-blank' : ''}`}
			style={{ '--d': `${delay + i * STEP}ms`, '--fx': `${fx}deg`, '--fy': `${fy}deg`, '--sx': `${sx}deg`, '--sy': `${sy}deg` } as React.CSSProperties}
			title={face ? FACE_NAME[face] : undefined}
		>
			<span className="cube__body">
				{faces.map((f, n) => (
					<span key={n} className={`cube__side cube__side--${n + 1}`}>
						<FaceArt f={f} main={main} guard={guard} />
					</span>
				))}
			</span>
		</span>
	);
}

/**
 * La piste de lancer : les dés du héros (ou de la créature), puis ceux de la défense.
 * Les ✨ font apparaître des dés bonus, lumineux.
 * `waiting` : des dés sont posés, pas encore lancés (le joueur clique pour les lancer) :
 * nos dés d'attaque (`attack`), ou nos dés de défense contre les 💀 déjà tombés de la créature (`defense`).
 */
export function DiceTray({ rows, waiting = false }: { rows: TrayRow[]; waiting?: false | 'attack' | 'defense' }) {
	const still = waiting === 'attack';
	return (
		<div className={`dice-tray${waiting ? ` dice-tray--waiting dice-tray--waiting-${waiting}` : ''}`} aria-hidden="true">
			{rows.map((r, n) => {
				const bonusAt = ROLL + r.attack.faces.length * STEP + BONUS_GAP;
				const guardAt = ROLL + (r.defense?.faces.length ?? 0) * STEP + BONUS_GAP;
				return (
					<div key={n} className="dice-tray__row">
						{/* Une ligne par lanceur : son nom, puis ses dés. */}
						<div className="dice-tray__line">
							<span className="dice-tray__who">{r.who}</span>
							<Base row={r} />
							<span className="dice-tray__dice">
								{r.attack.faces.map((f, i) => (
									<Cube key={i} die={r.attack.die} face={still ? undefined : f} i={i} waiting={still} look={r.look} />
								))}
								{still ? null : r.attack.bonus.map((f, i) => <Cube key={`b${i}`} die={r.attack.die} face={f} i={i} bonus delay={bonusAt} look={r.look} />)}
							</span>
						</div>
						{r.defense && !still ? (
							<div className="dice-tray__line dice-tray__line--defense">
								<span className="dice-tray__who">{r.vs} se défend</span>
								<span className="dice-tray__dice">
									{r.defense.faces.map((f, i) => (
										<Cube key={i} die={r.defense!.die} face={waiting ? undefined : f} i={i} waiting={Boolean(waiting)} />
									))}
									{waiting ? null : r.defense.bonus.map((f, i) => <Cube key={`b${i}`} die={r.defense!.die} face={f} i={i} bonus delay={guardAt} />)}
								</span>
							</div>
						) : r.vs ? (
							<span className="dice-tray__vs">sur {r.vs}</span>
						) : null}
						{/* Le calcul en clair, puis ce qui en sort : « 3 touchent − 1 parade → −2 PV ». */}
						{waiting ? null : (
							<p className="dice-tray__sum" style={{ '--d': `${diceMs([r]) - 200}ms` } as React.CSSProperties}>
								{r.sum ? <span>{r.sum}</span> : null}
								<strong className={`dice-tray__result${r.good ? ' is-good' : ' is-bad'}`}>{r.result}</strong>
							</p>
						)}
					</div>
				);
			})}
		</div>
	);
}

/** Les 6 faces d'un dé, en petit (sur la fiche du héros). */
export function DieFaces({ die, label }: { die: DieId; label: string }) {
	return (
		<span className="die-faces" aria-label={`${label} : ${DICE[die].map((f) => FACE_NAME[f]).join(', ')}`} role="img">
			{DICE[die].map((f, i) => (
				<span key={i} className={`die die--${die}${f === 'blank' ? ' is-blank' : ''}`}>
					{FACE_ICON[f]}
				</span>
			))}
		</span>
	);
}
