'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { PuzzleAnswer } from '@/engine/engine';
import type { Npc, PuzzleDef } from '@/engine/types';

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
	/** L'image de la scène (pour un jeu qui se joue dans le décor, `puzzle.focus`). */
	backdrop?: string;
	/** Ouvrir le sac pour utiliser un objet ici (jeu dans le décor). */
	onBag?: () => void;
	/** Augmente quand un objet utile est utilisé pendant le jeu : son aide se rejoue. */
	replay?: number;
	/** Le sac a l'objet qui aide ce jeu : « Regarder dans l'inventaire » ; sinon, le « ? » du mystère. */
	hasAid?: boolean;
	/** Le « ? » touché : son intrigue s'affiche, et sa quête s'ouvre. */
	onMystery?: () => void;
	/** Essayer un talent ici, sans quitter le jeu (ex. le barde qui joue avec la boîte à musique). */
	onTalents?: () => void;
	/** Les personnages de la campagne (celui qui interroge, au jeu de mémoire). */
	npcs?: Record<string, Npc>;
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
	// L'aide vient d'arriver : le plateau s'illumine un instant (en plus des étincelles, ou à leur place en effets simples).
	const [glow, setGlow] = useState(false);
	const was = useRef(helped);
	useEffect(() => {
		if (helped && !was.current) setGlow(true);
		was.current = helped;
	}, [helped]);
	return (
		<section
			className={`puzzle card ${className}${glow ? ' is-enchanted' : ''}`}
			aria-labelledby="puzzle-title"
			data-drop="puzzle"
			onAnimationEnd={(e) => e.animationName === 'puzzle-enchant' && setGlow(false)}
		>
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
