'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { MemoryPuzzle } from '@/engine/types';
import { PuzzleShell, shuffled, type BoardProps } from './PuzzleShell';

/** Avec l'aide, on peut tout éclairer un instant, deux fois. */
const PEEKS = 2;
const PEEK_MS = 2200;
const MISS_MS = 1000;

/**
 * Module « mémory » : les cartes sont retournées ; on en retourne deux, elles restent si elles vont ensemble.
 * Résolu quand toutes les paires sont trouvées. L'aide (ex. la lanterne) éclaire toutes les cartes un instant.
 */
export function MemoryBoard({ puzzle, tries, helped, onSubmit, onGiveUp, media }: BoardProps<MemoryPuzzle>) {
	const cards = useMemo(
		() => shuffled(puzzle.pairs.flatMap((p) => [`${p.id}:a`, `${p.id}:b`]), puzzle.pairs.length * 104729 + puzzle.title.length),
		[puzzle.pairs, puzzle.title],
	);
	const [open, setOpen] = useState<number[]>([]);
	const [found, setFound] = useState<Set<string>>(new Set());
	const [turns, setTurns] = useState(0);
	const [peeking, setPeeking] = useState(false);
	const [peeks, setPeeks] = useState(PEEKS);
	const timer = useRef<number | undefined>(undefined);
	useEffect(() => () => window.clearTimeout(timer.current), []);
	const pairOf = (card: string) => card.split(':')[0];

	const flip = (i: number) => {
		if (peeking || open.length === 2 || open.includes(i) || found.has(pairOf(cards[i]))) return;
		const next = [...open, i];
		setOpen(next);
		if (next.length < 2) return;
		setTurns((t) => t + 1);
		const [a, b] = next.map((n) => pairOf(cards[n]));
		if (a === b) {
			const all = new Set(found).add(a);
			setFound(all);
			setOpen([]);
			if (all.size === puzzle.pairs.length) timer.current = window.setTimeout(() => onSubmit(true), 800);
		} else {
			timer.current = window.setTimeout(() => setOpen([]), MISS_MS);
		}
	};
	const peek = () => {
		setPeeks((n) => n - 1);
		setPeeking(true);
		timer.current = window.setTimeout(() => setPeeking(false), PEEK_MS);
	};

	return (
		<PuzzleShell
			puzzle={puzzle}
			tries={tries}
			helped={helped}
			onGiveUp={onGiveUp}
			className="puzzle--memory"
			actions={
				helped ? (
					<button type="button" className="btn btn--ghost" disabled={!peeks || peeking} onClick={peek}>
						Tout éclairer un instant ({peeks})
					</button>
				) : null
			}
		>
			<p className="memory__count" aria-live="polite">
				{found.size} paire{found.size > 1 ? 's' : ''} sur {puzzle.pairs.length} · {turns} essai{turns > 1 ? 's' : ''}
			</p>
			<ul className="memory" style={{ '--n': cards.length } as React.CSSProperties}>
				{cards.map((card, i) => {
					const pair = puzzle.pairs.find((p) => p.id === pairOf(card))!;
					const shown = peeking || open.includes(i) || found.has(pair.id);
					return (
						<li key={card}>
							<button
								type="button"
								className={`memory__card${shown ? ' is-shown' : ''}${found.has(pair.id) ? ' is-found' : ''}`}
								onClick={() => flip(i)}
								aria-label={shown ? pair.label : `Carte ${i + 1}, retournée`}
							>
								<span className="memory__back" aria-hidden="true" />
								<span className="memory__face" aria-hidden="true">
									{pair.image && media[pair.image] ? <img src={media[pair.image]} alt="" /> : <span className="memory__icon">{pair.icon}</span>}
									<span className="memory__label">{pair.label}</span>
								</span>
							</button>
						</li>
					);
				})}
			</ul>
		</PuzzleShell>
	);
}
