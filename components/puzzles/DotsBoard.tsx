'use client';

import { useEffect, useState } from 'react';
import type { DotsPuzzle } from '@/engine/types';
import type { Stroke } from '@/lib/trace';
import { PuzzleShell, type BoardProps } from './PuzzleShell';
import { TraceSurface } from './TraceSurface';
import { focusStyle } from './focus';

/**
 * Module « points » : on redessine une figure à main levée, en un ou plusieurs traits, sur la pierre nue (les
 * points de la figure ne sont pas montrés : ils ne servent qu'à la décrire).
 * Un trait tremblé passe (la marge d'erreur, `tolerance`) ; un trait qui part ailleurs compte « en trop ».
 * L'aide (ex. le modèle runique) dessine la figure sous nos yeux, trait après trait, puis elle disparaît vite :
 * c'est à nous de la reproduire de mémoire. « Revoir le modèle » la redessine.
 */
const DRAW_S = 0.55;

export function DotsBoard({ puzzle, tries, lastWrong, helped, onSubmit, onGiveUp, backdrop }: BoardProps<DotsPuzzle>) {
	const [strokes, setStrokes] = useState<Stroke[]>([]);
	// Le modèle qui se dessine : un numéro par démonstration (pour la rejouer), 0 quand elle est finie.
	const [demo, setDemo] = useState(0);
	useEffect(() => {
		if (helped) setDemo((d) => d + 1);
	}, [helped]);
	useEffect(() => {
		if (!demo) return;
		const id = window.setTimeout(() => setDemo(0), (puzzle.solution.length * DRAW_S + 0.8) * 1000);
		return () => window.clearTimeout(id);
	}, [demo, puzzle.solution.length]);
	const dot = (id: string) => puzzle.dots.find((d) => d.id === id)!;
	const zone = puzzle.focus && backdrop ? focusStyle(backdrop, puzzle.focus, 1) : undefined;
	const wrong = lastWrong
		? `Pas encore… ${lastWrong.right} trait${lastWrong.right > 1 ? 's' : ''} juste${lastWrong.right > 1 ? 's' : ''} sur ${lastWrong.total}${lastWrong.extra ? `, et ${lastWrong.extra} en trop` : ''}.`
		: null;
	const ghost = helped ? (
		<g key={demo} className={`dots__model${demo ? ' is-drawing' : ''}`}>
			{puzzle.solution.map((e, i) => {
				const [a, b] = e.split('-').map(dot);
				const len = Math.hypot(b.x - a.x, b.y - a.y);
				const style = { '--len': len, '--delay': `${i * DRAW_S}s`, '--draw': `${DRAW_S}s` } as React.CSSProperties;
				return (
					<g key={e} style={style}>
						<line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="dots__model-glow" />
						<line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="dots__model-line" />
					</g>
				);
			})}
		</g>
	) : null;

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
					<button type="button" className="btn" disabled={!strokes.length} onClick={() => onSubmit(strokes)}>
						Essayer
					</button>
					<button type="button" className="btn btn--ghost" disabled={!strokes.length} onClick={() => setStrokes(strokes.slice(0, -1))}>
						Effacer le dernier trait
					</button>
					<button type="button" className="btn btn--ghost" disabled={!strokes.length} onClick={() => setStrokes([])}>
						Tout effacer
					</button>
					{helped ? (
						<button type="button" className="btn btn--ghost" disabled={demo > 0} onClick={() => setDemo((d) => d + 1)}>
							Revoir le modèle
						</button>
					) : null}
				</>
			}
		>
			<TraceSurface
				ratio={1}
				tone="frost"
				strokes={strokes}
				onChange={setStrokes}
				under={ghost}
				className={`dots${zone ? ' dots--scene' : ''}`}
				style={zone}
				label="Le mur : redessinez la rune du doigt ou à la souris."
			/>
		</PuzzleShell>
	);
}
