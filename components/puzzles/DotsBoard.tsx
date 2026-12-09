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
 * c'est à nous de la reproduire de mémoire. « Revoir le modèle » la redessine ; « Obtenir de l'aide » allume ses
 * sommets, comme de petites flammes.
 */
const DRAW_S = 0.55;

/**
 * Un segment du modèle, tracé à main levée comme par quelqu'un : il ondule un peu de part et d'autre de la ligne
 * droite (toujours le même tremblé pour un même segment), et ses bouts ne tombent pas pile sur les sommets.
 */
function handDrawn(a: { x: number; y: number }, b: { x: number; y: number }, seed: number) {
	const [dx, dy] = [b.x - a.x, b.y - a.y];
	const len = Math.hypot(dx, dy) || 1;
	const [nx, ny] = [-dy / len, dx / len];
	const wob = (t: number) => (Math.sin(t * 7.1 + seed * 1.7) * 0.9 + Math.sin(t * 13.3 + seed * 3.1) * 0.45) * Math.min(1.6, len / 25);
	const pts = Array.from({ length: 9 }, (_, i) => {
		const t = -0.02 + (i / 8) * 1.05;
		const w = wob(t) * Math.sin(Math.PI * Math.min(1, Math.max(0, t))) + (i === 0 ? 0.6 : 0);
		return [a.x + dx * t + nx * w, a.y + dy * t + ny * w];
	});
	let d = `M${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
	for (let i = 1; i < pts.length - 1; i += 1) {
		const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2];
		d += ` Q${pts[i][0].toFixed(2)} ${pts[i][1].toFixed(2)} ${m[0].toFixed(2)} ${m[1].toFixed(2)}`;
	}
	return d;
}

export function DotsBoard({ puzzle, tries, lastWrong, helped, onSubmit, onGiveUp, backdrop }: BoardProps<DotsPuzzle>) {
	const [strokes, setStrokes] = useState<Stroke[]>([]);
	// Le modèle qui se dessine : un numéro par démonstration (pour la rejouer), 0 quand elle est finie.
	const [demo, setDemo] = useState(0);
	// « Obtenir de l'aide » : les sommets de la rune s'allument, comme de petites flammes.
	const [vertices, setVertices] = useState(false);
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
				const d = handDrawn(a, b, i + 1);
				const style = { '--delay': `${i * DRAW_S}s`, '--draw': `${DRAW_S}s` } as React.CSSProperties;
				return (
					<g key={e} style={style}>
						<path d={d} pathLength={1} className="dots__model-glow" />
						<path d={d} pathLength={1} className="dots__model-line" />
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
					{helped ? (
						<button type="button" className="btn btn--ghost" disabled={demo > 0} onClick={() => setDemo((d) => d + 1)}>
							Revoir le modèle
						</button>
					) : null}
					<button type="button" className="btn btn--ghost" disabled={!strokes.length} onClick={() => setStrokes(strokes.slice(0, -1))}>
						Effacer le dernier trait
					</button>
					<button type="button" className="btn" disabled={!strokes.length} onClick={() => onSubmit(strokes)}>
						Essayer
					</button>
					<button type="button" className="btn btn--ghost" disabled={vertices} onClick={() => setVertices(true)}>
						{vertices ? 'Les sommets brillent' : 'Obtenir de l’aide'}
					</button>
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
			>
				{vertices
					? puzzle.dots.map((d, i) => (
							<span key={d.id} className="dots__vertex" style={{ left: `${d.x}%`, top: `${d.y}%`, '--i': i } as React.CSSProperties} aria-hidden="true" />
						))
					: null}
			</TraceSurface>
		</PuzzleShell>
	);
}
