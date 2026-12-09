'use client';

import { useState } from 'react';
import type { PathPuzzle } from '@/engine/types';
import { strokePoints, type Stroke } from '@/lib/trace';
import { GameIcon, isIconName } from '../GameIcon';
import { PuzzleShell, type BoardProps } from './PuzzleShell';
import { TraceSurface } from './TraceSurface';

/**
 * Module « chemin » : on suit la route d'un seul trait, à main levée, du départ à l'arrivée. Un trait tremblé passe
 * (la marge d'erreur, `tolerance`) ; un raccourci ou un détour hors de la route, non. Lever le doigt sur l'arrivée
 * propose le tracé. Les repères n'ont leur nom qu'avec l'aide (ex. la carte des veilleurs).
 */
export function PathBoard({ puzzle, tries, lastWrong, helped, onSubmit, onGiveUp, media }: BoardProps<PathPuzzle>) {
	const ratio = puzzle.ratio ?? 16 / 9;
	const tol = puzzle.tolerance ?? 6;
	const [strokes, setStrokes] = useState<Stroke[]>([]);
	const [start, end] = [puzzle.route[0], puzzle.route[puzzle.route.length - 1]];
	const url = puzzle.image ? media[puzzle.image] : undefined;
	const near = (s: Stroke, [x, y]: [number, number]) => {
		const pts = strokePoints(s);
		const [lx, ly] = pts[pts.length - 1];
		return Math.hypot(lx - x, (ly - y) / ratio) <= tol * 1.5;
	};
	const change = (next: Stroke[]) => {
		setStrokes(next);
		if (near(next[0], end)) onSubmit(next);
	};
	const wrong = !lastWrong
		? null
		: lastWrong.right === 0
			? 'Il faut partir du départ, et dès les premiers pas, ce n’est pas la route.'
			: lastWrong.right >= lastWrong.total
				? 'Vous arrivez, mais par des détours hors de la route.'
				: lastWrong.right < lastWrong.total / 2
					? 'Vous vous perdez assez vite.'
					: 'Presque : vous vous perdez vers la fin.';

	return (
		<PuzzleShell
			puzzle={puzzle}
			tries={tries}
			helped={helped}
			onGiveUp={onGiveUp}
			className="puzzle--path"
			wrong={wrong}
			actions={
				<>
					<button type="button" className="btn" disabled={!strokes.length} onClick={() => onSubmit(strokes)}>
						Suivre ce tracé
					</button>
					<button type="button" className="btn btn--ghost" disabled={!strokes.length} onClick={() => setStrokes([])}>
						Effacer
					</button>
				</>
			}
		>
			<TraceSurface
				ratio={ratio}
				strokes={strokes}
				onChange={change}
				single
				className="path"
				style={{ backgroundImage: url ? `url(${url})` : undefined }}
				label="La carte : tracez la route du doigt ou à la souris, d’un seul trait, du départ à l’arrivée."
			>
				{[
					{ at: start, label: 'Départ', end: false },
					{ at: end, label: 'Arrivée', end: true },
				].map((p) => (
					<span key={p.label} className={`path__pin${p.end ? ' is-end' : ''}`} style={{ left: `${p.at[0]}%`, top: `${p.at[1]}%` }}>
						<span className="path__label">{p.label}</span>
					</span>
				))}
				{puzzle.marks.map((m, i) => (
					<span key={i} className="path__mark" style={{ left: `${m.x}%`, top: `${m.y}%` }} title={helped ? m.label : undefined}>
						{isIconName(m.icon) ? <GameIcon name={m.icon} /> : m.icon}
						{helped ? <span className="path__label">{m.label}</span> : null}
					</span>
				))}
			</TraceSurface>
		</PuzzleShell>
	);
}
