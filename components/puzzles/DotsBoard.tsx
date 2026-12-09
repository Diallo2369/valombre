'use client';

import { useState } from 'react';
import type { DotsPuzzle } from '@/engine/types';
import { PuzzleShell, type BoardProps } from './PuzzleShell';

const key = (a: string, b: string) => [a, b].sort().join('-');

/**
 * Module « relier les points » : on touche un point, puis un autre, pour tracer (ou effacer) un trait.
 * L'aide (ex. le modèle runique) montre la figure en transparence.
 */
export function DotsBoard({ puzzle, tries, lastWrong, helped, onSubmit, onGiveUp }: BoardProps<DotsPuzzle>) {
	const [edges, setEdges] = useState<string[]>([]);
	const [from, setFrom] = useState<string | null>(null);
	const dot = (id: string) => puzzle.dots.find((d) => d.id === id)!;
	const tap = (id: string) => {
		if (!from) return setFrom(id);
		if (from !== id) {
			const k = key(from, id);
			setEdges((cur) => (cur.includes(k) ? cur.filter((e) => e !== k) : [...cur, k]));
		}
		setFrom(null);
	};
	const line = (k: string, className: string) => {
		const [a, b] = k.split('-').map(dot);
		return <line key={`${className}-${k}`} className={className} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
	};
	const wrong = lastWrong
		? `Pas encore… ${lastWrong.right} trait${lastWrong.right > 1 ? 's' : ''} juste${lastWrong.right > 1 ? 's' : ''} sur ${lastWrong.total}${lastWrong.extra ? `, et ${lastWrong.extra} en trop` : ''}.`
		: null;

	return (
		<PuzzleShell
			puzzle={puzzle}
			tries={tries}
			helped={helped}
			onGiveUp={onGiveUp}
			className="puzzle--dots"
			wrong={wrong}
			actions={
				<>
					<button type="button" className="btn" disabled={!edges.length} onClick={() => onSubmit(edges)}>
						Essayer
					</button>
					<button type="button" className="btn btn--ghost" disabled={!edges.length} onClick={() => setEdges([])}>
						Tout effacer
					</button>
				</>
			}
		>
			<div className="dots">
				<svg className="dots__lines" viewBox="0 0 100 100" aria-hidden="true">
					{helped ? puzzle.solution.map((k) => line(key(...(k.split('-') as [string, string])), 'dots__ghost')) : null}
					{edges.map((k) => line(k, 'dots__edge'))}
				</svg>
				{puzzle.dots.map((d) => (
					<button
						key={d.id}
						type="button"
						className={`dots__dot${from === d.id ? ' is-from' : ''}`}
						style={{ left: `${d.x}%`, top: `${d.y}%` }}
						onClick={() => tap(d.id)}
						aria-pressed={from === d.id}
						aria-label={from === d.id ? `Point ${d.id}, choisi : touchez un autre point` : `Point ${d.id}`}
					/>
				))}
			</div>
		</PuzzleShell>
	);
}
