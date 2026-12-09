'use client';

import type { ReactNode } from 'react';
import type { PuzzleAnswer } from '@/engine/engine';
import type { PuzzleDef } from '@/engine/types';

/** Ce que chaque plateau de mini-jeu reçoit. */
export interface BoardProps<P extends PuzzleDef = PuzzleDef> {
	puzzle: P;
	/** Essais ratés jusqu'ici (les indices se dévoilent un à un). */
	tries: number;
	/** Le dernier essai raté. */
	lastWrong: { right: number; total: number; extra?: number } | null;
	/** L'aide du mini-jeu est là (objet utilisé, talent). */
	helped: boolean;
	onSubmit: (answer: PuzzleAnswer) => void;
	onGiveUp: () => void;
	/** Volume des bruitages (0 : son coupé). */
	volume: number;
	/** Les images du catalogue (identifiant → adresse). */
	media: Record<string, string>;
}

/**
 * Le cadre commun des mini-jeux : titre, consigne, aide présente, plateau, essai raté, indices, actions.
 * Laisser tomber est toujours possible.
 */
export function PuzzleShell({
	puzzle,
	tries,
	helped,
	wrong,
	actions,
	onGiveUp,
	className = '',
	children,
}: {
	puzzle: PuzzleDef;
	tries: number;
	helped: boolean;
	/** Ce que dit un essai raté (propre à chaque module), ou rien. */
	wrong?: ReactNode;
	actions?: ReactNode;
	onGiveUp: () => void;
	className?: string;
	children: ReactNode;
}) {
	const hints = (puzzle.hints ?? []).slice(0, tries);
	return (
		<section className={`puzzle card ${className}`} aria-labelledby="puzzle-title">
			<h2 id="puzzle-title" className="puzzle__title">
				{puzzle.title}
			</h2>
			<p className="puzzle__prompt">{puzzle.prompt}</p>
			{helped && puzzle.help ? <p className="puzzle__slow">{puzzle.help.text}</p> : null}
			{children}
			<div className="puzzle__feedback" aria-live="polite">
				{wrong ? <p className="puzzle__wrong">{wrong}</p> : null}
				{hints.map((h, i) => (
					<p key={i} className="puzzle__hint">
						{h}
					</p>
				))}
			</div>
			<div className="puzzle__actions">
				{actions}
				<button type="button" className="btn btn--ghost btn--small puzzle__giveup" onClick={onGiveUp}>
					{puzzle.giveUp.label}
				</button>
			</div>
		</section>
	);
}

/** Mélange stable (même graine, même ordre) : le plateau ne se remélange pas à chaque rendu. */
export function shuffled<T>(list: T[], seed: number): T[] {
	const out = [...list];
	let s = seed || 1;
	for (let i = out.length - 1; i > 0; i--) {
		s = (s * 16807) % 2147483647;
		const j = s % (i + 1);
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}
