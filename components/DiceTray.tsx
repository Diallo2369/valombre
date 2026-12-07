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
}

/** Le socle garanti, posé devant les dés : « 💚 2 + ». */
function Base({ row }: { row: TrayRow }) {
	return row.base ? (
		<span className="dice-tray__base">
			{row.baseIcon} {row.base} +
		</span>
	) : null;
}

/** Temps de roulement d'un dé, et décalage entre deux dés (ms). */
const ROLL = 380;
const STEP = 45;
/** Les dés bonus apparaissent après les autres, par magie. */
const BONUS_GAP = 260;

/** Quand les dés de la séquence sont tous posés (et lisibles) : le coup peut partir. */
export function diceMs(rows: TrayRow[]): number {
	const longest = Math.max(0, ...rows.map((r) => Math.max(r.attack.faces.length, r.defense?.faces.length ?? 0)));
	const bonus = rows.some((r) => r.attack.bonus.length) ? BONUS_GAP + ROLL : 0;
	return ROLL + longest * STEP + bonus + 200;
}

const FACE_NAME: Record<Face, string> = {
	hit: 'touché',
	heart: 'touché et soin',
	star: 'étoile',
	magic: 'magie',
	note: 'note',
	shield: 'parade',
	skull: 'tête de mort',
	dark: 'parade',
	blank: 'rien',
};

function Die({ die, face, i, bonus = false, delay = 0 }: { die: DieId; face: Face; i: number; bonus?: boolean; delay?: number }) {
	return (
		<span
			className={`die die--${die}${bonus ? ' die--bonus' : ''}${face === 'blank' ? ' is-blank' : ''}`}
			style={{ '--d': `${delay + i * STEP}ms` } as React.CSSProperties}
			title={FACE_NAME[face]}
		>
			<span className="die__face">{FACE_ICON[face]}</span>
		</span>
	);
}

/**
 * Les dés qui roulent au milieu du plateau : les dés du héros (ou de la créature), puis ceux de la défense.
 * Les ✨ font apparaître des dés bonus, lumineux.
 * `waiting` : nos dés sont posés, pas encore lancés (le joueur clique pour les lancer).
 */
export function DiceTray({ rows, waiting = false }: { rows: TrayRow[]; waiting?: boolean }) {
	if (waiting) {
		return (
			<div className="dice-tray dice-tray--waiting" aria-hidden="true">
				{rows.map((r, n) => (
					<div key={n} className="dice-tray__row">
						<span className="dice-tray__who">{r.who}</span>
						<Base row={r} />
						<span className="dice-tray__dice">
							{r.attack.faces.map((_, i) => (
								<span key={i} className={`die die--${r.attack.die} is-waiting`} style={{ '--d': `${i * 90}ms` } as React.CSSProperties}>
									<span className="die__face">?</span>
								</span>
							))}
						</span>
						{r.vs ? <span className="dice-tray__vs">→ {r.vs}</span> : null}
					</div>
				))}
			</div>
		);
	}
	return (
		<div className="dice-tray" aria-hidden="true">
			{rows.map((r, n) => {
				const bonusAt = ROLL + r.attack.faces.length * STEP + BONUS_GAP;
				return (
					<div key={n} className="dice-tray__row">
						<span className="dice-tray__who">{r.who}</span>
						<Base row={r} />
						<span className="dice-tray__dice">
							{r.attack.faces.map((f, i) => (
								<Die key={i} die={r.attack.die} face={f} i={i} />
							))}
							{r.attack.bonus.map((f, i) => (
								<Die key={`b${i}`} die={r.attack.die} face={f} i={i} bonus delay={bonusAt} />
							))}
						</span>
						{r.defense ? (
							<>
								<span className="dice-tray__vs">contre</span>
								<span className="dice-tray__dice">
									{r.defense.faces.map((f, i) => (
										<Die key={i} die={r.defense!.die} face={f} i={i} />
									))}
								</span>
							</>
						) : r.vs ? (
							<span className="dice-tray__vs">→ {r.vs}</span>
						) : null}
						<span className={`dice-tray__result${r.good ? ' is-good' : ' is-bad'}`} style={{ '--d': `${diceMs([r]) - 200}ms` } as React.CSSProperties}>
							{r.result}
						</span>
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
				<span key={i} className={`die die--${die} die--mini${f === 'blank' ? ' is-blank' : ''}`}>
					<span className="die__face">{FACE_ICON[f]}</span>
				</span>
			))}
		</span>
	);
}
