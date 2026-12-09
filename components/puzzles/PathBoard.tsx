'use client';

import { useState } from 'react';
import type { PathPuzzle } from '@/engine/types';
import { GameIcon, isIconName } from '../GameIcon';
import { PuzzleShell, type BoardProps } from './PuzzleShell';

/**
 * Module « chemin » : on trace une route sur une grille, case voisine après case voisine, du départ à l'arrivée.
 * Toucher une case déjà tracée revient jusqu'à elle. Les repères n'ont leur nom qu'avec l'aide (ex. la carte).
 */
export function PathBoard({ puzzle, tries, lastWrong, helped, onSubmit, onGiveUp, media }: BoardProps<PathPuzzle>) {
	const { cols, rows, start, end } = puzzle;
	const [path, setPath] = useState<number[]>([start]);
	const last = path[path.length - 1];
	const near = (a: number, b: number) => {
		const [ax, ay, bx, by] = [a % cols, Math.floor(a / cols), b % cols, Math.floor(b / cols)];
		return Math.abs(ax - bx) + Math.abs(ay - by) === 1;
	};
	const tap = (cell: number) => {
		const at = path.indexOf(cell);
		if (at >= 0) setPath(path.slice(0, Math.max(1, at + 1)));
		else if (near(last, cell) && last !== end) setPath([...path, cell]);
	};
	const center = (cell: number) => `${((cell % cols) + 0.5) * (100 / cols)},${(Math.floor(cell / cols) + 0.5) * (100 / rows)}`;
	const url = puzzle.image ? media[puzzle.image] : undefined;
	const steps = lastWrong ? Math.max(0, lastWrong.right - 1) : 0;

	return (
		<PuzzleShell
			puzzle={puzzle}
			tries={tries}
			helped={helped}
			onGiveUp={onGiveUp}
			className="puzzle--path"
			wrong={lastWrong ? (steps ? `Vous vous perdez après ${steps} pas.` : 'Dès le premier pas, ce n’est pas le bon chemin.') : null}
			actions={
				<>
					<button type="button" className="btn" disabled={last !== end} onClick={() => onSubmit(path)}>
						Suivre ce chemin
					</button>
					<button type="button" className="btn btn--ghost" disabled={path.length < 2} onClick={() => setPath([start])}>
						Tout effacer
					</button>
				</>
			}
		>
			<div className="path" style={{ '--cols': cols, '--rows': rows, backgroundImage: url ? `url(${url})` : undefined } as React.CSSProperties}>
				<svg className="path__line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
					<polyline points={path.map(center).join(' ')} />
				</svg>
				{Array.from({ length: cols * rows }, (_, cell) => {
					const mark = puzzle.marks.find((m) => m.cell === cell);
					const at = path.indexOf(cell);
					const label = cell === start ? 'Départ' : cell === end ? 'Arrivée' : mark && helped ? mark.label : undefined;
					return (
						<button
							key={cell}
							type="button"
							className={`path__cell${at >= 0 ? ' is-on' : ''}${cell === last ? ' is-last' : ''}${cell === start ? ' is-start' : ''}${cell === end ? ' is-end' : ''}${near(last, cell) && at < 0 && last !== end ? ' is-next' : ''}`}
							onClick={() => tap(cell)}
							title={label}
							aria-label={`${label ?? (mark ? 'Un repère' : 'Case')} (colonne ${(cell % cols) + 1}, rangée ${Math.floor(cell / cols) + 1})${at >= 0 ? `, pas ${at}` : ''}`}
						>
							{mark ? <span className="path__mark" aria-hidden="true">{isIconName(mark.icon) ? <GameIcon name={mark.icon} /> : mark.icon}</span> : null}
							{label && (helped || !mark) ? <span className="path__label">{label}</span> : null}
						</button>
					);
				})}
			</div>
		</PuzzleShell>
	);
}
