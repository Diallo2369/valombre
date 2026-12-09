'use client';

import { useEffect, useState } from 'react';
import type { LookPuzzle } from '@/engine/types';
import { PuzzleShell, type BoardProps } from './PuzzleShell';

type Phase = 'ready' | 'look' | 'ask';

/**
 * Module « regard » (mémoire visuelle) : on regarde une image, ou une suite d'images, un court instant ; puis
 * quelqu'un nous interroge, une question à la fois. Raté : on peut regarder encore. L'aide double le temps de regard.
 */
export function LookBoard({ puzzle, tries, lastWrong, helped, onSubmit, onGiveUp, media, npcs }: BoardProps<LookPuzzle>) {
	const [phase, setPhase] = useState<Phase>('ready');
	const [shown, setShown] = useState(0);
	const [picks, setPicks] = useState<number[]>([]);
	const seconds = (puzzle.seconds ?? 4) * (helped ? 2 : 1);
	const asker = puzzle.asker ? npcs?.[puzzle.asker] : undefined;
	const portrait = asker?.portrait ? media[asker.portrait] : undefined;

	// Un essai raté : on repart du début, prêt à regarder encore.
	useEffect(() => {
		setPhase('ready');
		setPicks([]);
	}, [tries]);

	// Chaque image reste `seconds` secondes, puis la suivante ; après la dernière, les questions.
	useEffect(() => {
		if (phase !== 'look') return;
		const t = window.setTimeout(() => {
			if (shown + 1 < puzzle.images.length) setShown(shown + 1);
			else setPhase('ask');
		}, seconds * 1000);
		return () => window.clearTimeout(t);
	}, [phase, shown, seconds, puzzle.images.length]);

	const look = () => {
		setShown(0);
		setPicks([]);
		setPhase('look');
	};
	const answer = (option: number) => {
		const next = [...picks, option];
		setPicks(next);
		if (next.length === puzzle.questions.length) onSubmit(next);
	};
	const question = puzzle.questions[picks.length];
	const many = puzzle.images.length > 1;

	return (
		<PuzzleShell
			puzzle={puzzle}
			tries={tries}
			helped={helped}
			onGiveUp={onGiveUp}
			className="puzzle--regard"
			wrong={lastWrong && phase === 'ready' ? `${lastWrong.right} bonne${lastWrong.right > 1 ? 's' : ''} réponse${lastWrong.right > 1 ? 's' : ''} sur ${lastWrong.total}.` : null}
		>
			<div className="look">
				{phase === 'ready' ? (
					<div className="look__ready">
						<p>
							{many ? `${puzzle.images.length} images vont passer` : 'Une image va apparaître'}, {seconds} secondes {many ? 'chacune' : ''}. Regardez bien : on va vous
							poser des questions.
						</p>
						<button type="button" className="btn" onClick={look}>
							{tries ? 'Regarder encore' : 'Regarder'}
						</button>
					</div>
				) : null}

				{phase === 'look' ? (
					<figure className="look__view" key={shown}>
						<img className="look__img" src={media[puzzle.images[shown]]} alt="Regardez bien cette image : elle va disparaître." />
						<span className="look__timer" style={{ animationDuration: `${seconds}s` }} aria-hidden="true" />
						{many ? (
							<figcaption className="look__count">
								{shown + 1} / {puzzle.images.length}
							</figcaption>
						) : null}
					</figure>
				) : null}

				{phase === 'ask' && question ? (
					<div className="look__ask" key={picks.length} aria-live="polite">
						<div className="look__asker">
							{portrait ? <img className="look__portrait" src={portrait} alt="" /> : null}
							<span>
								{asker ? <strong style={{ color: asker.color }}>{asker.name}</strong> : null}
								<small>
									Question {picks.length + 1} sur {puzzle.questions.length}
								</small>
							</span>
						</div>
						<p className="look__question">{question.text}</p>
						<div className="look__options">
							{question.options.map((o, i) => (
								<button key={o} type="button" className="btn btn--ghost" onClick={() => answer(i)}>
									{o}
								</button>
							))}
						</div>
					</div>
				) : null}
			</div>
		</PuzzleShell>
	);
}
