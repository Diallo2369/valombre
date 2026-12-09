'use client';

import { useEffect, useRef, useState } from 'react';
import type { DotsPuzzle } from '@/engine/types';
import { scoreFigure, type Pt, type Stroke } from '@/lib/trace';
import { GameIcon } from '../GameIcon';
import { Parchment } from './Parchment';
import { PuzzleShell, type BoardProps } from './PuzzleShell';
import { TraceSurface } from './TraceSurface';

/**
 * Module « points » : on redessine une figure à main levée, en un ou plusieurs traits, sur la pierre nue (les
 * points de la figure ne sont pas montrés : ils ne servent qu'à la décrire).
 * Un trait tremblé passe (la marge d'erreur, `tolerance`) ; un trait qui part ailleurs compte « en trop ».
 * L'aide (ex. le modèle runique) dessine la figure sous nos yeux, trait après trait, puis elle disparaît vite :
 * c'est à nous de la reproduire de mémoire. « Revoir le modèle » la redessine ; « Obtenir de l'aide » allume ses
 * sommets, comme de petites flammes.
 */
/** Le temps de dessiner un segment du modèle (lentement, qu'on ait le temps de suivre). */
const DRAW_S = 1.2;
/** Les aides se gagnent : revoir la rune après 4 essais ratés, ses sommets après 5. */
const REPLAY_AFTER = 4;
const VERTICES_AFTER = 5;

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

export function DotsBoard({ puzzle, tries, lastWrong, helped, onSubmit, onGiveUp, media, backdrop, onBag, replay = 0 }: BoardProps<DotsPuzzle>) {
	const [strokes, setStrokes] = useState<Stroke[]>([]);
	// Le jeu dans le décor : on trace sur l'image de la scène, en gros plan, sans rien autour.
	const scenic = Boolean(puzzle.focus && backdrop);
	// Le modèle qui se dessine : un numéro par démonstration (pour la rejouer), 0 quand elle est finie.
	const [demo, setDemo] = useState(0);
	// « Obtenir de l'aide » : les sommets de la rune s'allument, comme de petites flammes.
	const [vertices, setVertices] = useState(false);
	/*
	 * Dans le décor, l'aide (le parchemin des veilleurs) s'ouvre à côté de la pierre : ses runes et leur sens, à nous
	 * de trouver laquelle dessiner. Ailleurs, l'aide dessine la rune sous nos yeux.
	 */
	const [scroll, setScroll] = useState(false);
	/** L'intrigue du « ? » (sans l'aide), dépliée au-dessus des bulles. */
	const [riddle, setRiddle] = useState(false);
	const opened = useRef(0);
	useEffect(() => {
		if (!helped) return;
		if (scenic) {
			setScroll(true);
			opened.current += 1;
		} else setDemo((d) => d + 1);
	}, [helped, replay, scenic]);
	useEffect(() => {
		if (!demo) return;
		const id = window.setTimeout(() => setDemo(0), (puzzle.solution.length * DRAW_S + 0.8) * 1000);
		return () => window.clearTimeout(id);
	}, [demo, puzzle.solution.length]);
	const dot = (id: string) => puzzle.dots.find((d) => d.id === id)!;
	const tol = puzzle.tolerance ?? 7;
	const segments = puzzle.solution.map((e) => e.split('-').map((id) => [dot(id).x, dot(id).y]) as [Pt, Pt]);
	/*
	 * Pas de bouton « Essayer » : une rune juste se reconnaît dès qu'on lève le doigt ; et quand on a tracé à peu près
	 * autant d'encre que la rune en demande sans qu'elle soit juste, c'est un essai raté (il compte pour les aides),
	 * et la pierre s'efface peu après pour recommencer.
	 */
	const runeLength = segments.reduce((n, [a, b]) => n + Math.hypot(b[0] - a[0], b[1] - a[1]), 0);
	const change = (next: Stroke[]) => {
		setStrokes(next);
		const r = scoreFigure(segments, next, 1, tol);
		if (r.right === r.total && !r.extra) return onSubmit(next);
		const ink = next.reduce((n, s) => {
			let len = 0;
			for (let i = 2; i + 1 < s.length; i += 2) len += Math.hypot(s[i] - s[i - 2], s[i + 1] - s[i - 1]);
			return n + len;
		}, 0);
		if (ink >= runeLength * 0.9) {
			onSubmit(next);
			window.setTimeout(() => setStrokes([]), 900);
		}
	};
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

	const surface = (
		<TraceSurface
			ratio={1}
			tone="frost"
			strokes={strokes}
			onChange={change}
			under={ghost}
			className={`dots${scenic ? ' dots--scene' : ''}`}
			label="Le mur : redessinez la rune du doigt ou à la souris."
		>
			{vertices
				? puzzle.dots.map((d, i) => (
						<span key={d.id} className="dots__vertex" style={{ left: `${d.x}%`, top: `${d.y}%`, '--i': i } as React.CSSProperties} aria-hidden="true" />
					))
				: null}
		</TraceSurface>
	);

	// Dans le décor : seulement la pierre, et une rangée de petites bulles en bas (les aides n'y viennent qu'avec les essais).
	if (scenic) {
		const bubble = (icon: Parameters<typeof GameIcon>[0]['name'], label: string, onClick: () => void, disabled = false) => (
			<button type="button" className="dots-bar__btn" onClick={onClick} disabled={disabled} aria-label={label} title={label}>
				<GameIcon name={icon} />
			</button>
		);
		return (
			<section className="puzzle puzzle--scenic" aria-label={puzzle.title} data-drop="puzzle">
				<h2 className="puzzle__rule">{puzzle.rule ?? puzzle.title}</h2>
				{surface}
				{scroll ? (
					<Parchment
						image={media['parchemin-veilleurs']}
						className={`dots-scroll${opened.current <= 1 ? ' is-first' : ''}`}
						onClose={() => setScroll(false)}
					/>
				) : null}
				<div className="dots-bar">
					{riddle && !helped && puzzle.mystery ? (
						<p className="dots-bar__say dots-bar__say--mystery" aria-live="polite">
							{puzzle.mystery}
						</p>
					) : wrong ? (
						<p className="dots-bar__say" aria-live="polite">
							{wrong}
						</p>
					) : null}
					<div className="dots-bar__row">
						{bubble('undo', 'Effacer le dernier trait', () => setStrokes(strokes.slice(0, -1)), !strokes.length)}
						{onBag ? bubble('bag', 'Utiliser ici', onBag) : null}
						{helped && tries >= REPLAY_AFTER ? bubble('replay', 'Revoir la rune', () => setDemo((d) => d + 1), demo > 0) : null}
						{!helped && puzzle.mystery ? (
							<button
								type="button"
								className={`dots-bar__btn dots-bar__btn--mystery${riddle ? ' is-open' : ''}`}
								onClick={() => setRiddle((r) => !r)}
								aria-expanded={riddle}
								aria-label="Un mystère ?"
								title="Un mystère ?"
							>
								<GameIcon name="question" />
							</button>
						) : null}
						{tries >= VERTICES_AFTER ? bubble('flame', 'Obtenir de l’aide', () => setVertices(true), vertices) : null}
						{bubble('back', puzzle.giveUp.label, onGiveUp)}
					</div>
				</div>
			</section>
		);
	}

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
			{surface}
		</PuzzleShell>
	);
}
