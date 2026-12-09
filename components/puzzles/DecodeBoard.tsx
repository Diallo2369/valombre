'use client';

import { useMemo, useState } from 'react';
import type { DecodePuzzle } from '@/engine/types';
import { RUNES } from '@/lib/runes';
import { PuzzleShell, shuffled, type BoardProps } from './PuzzleShell';
import { Rune } from './Rune';

/** Le rayon de la loupe, en pixels. */
const LENS = 64;
/** Les fausses lettres rouges qui brouillent le message (mode hachures). */
const DECOYS = 'ABCDEFGHIJKLMNOPRSTUVZ';

/**
 * Module « lecture décodée » : un message illisible, puis on tape ce qu'il dit.
 * - flou : avec la loupe, on la promène sur le texte et il devient net dessous ;
 * - hachures : un message bleu noyé dans des traits rouges ; le verre rouge efface le rouge ;
 * - miroir : le texte est à l'envers ; le miroir le remet à l'endroit ;
 * - runes : chaque lettre est une rune ; l'alphabet des veilleurs les traduit.
 * Sans l'aide, c'est presque impossible (sauf le miroir, qu'on peut lire en se tordant le cou).
 */
export function DecodeBoard({ puzzle, tries, lastWrong, helped, onSubmit, onGiveUp }: BoardProps<DecodePuzzle>) {
	const [answer, setAnswer] = useState('');
	const [lens, setLens] = useState<{ x: number; y: number } | null>(null);
	const [tool, setTool] = useState(false);
	const decoys = useMemo(
		() =>
			shuffled(
				Array.from({ length: 46 }, (_, i) => i),
				puzzle.text.length * 31,
			).map((n, i) => ({ ch: DECOYS[n % DECOYS.length], x: (n * 37) % 100, y: (i * 53) % 100, r: ((n * 13) % 50) - 25 })),
		[puzzle.text],
	);
	const using = helped && tool;
	const toolLabel = { flou: null, hachures: 'Poser le verre rouge', miroir: 'Tenir le miroir', runes: 'Ouvrir l’alphabet des veilleurs' }[puzzle.mode];

	const message =
		puzzle.mode === 'runes' ? (
			<span className="decode__runes" aria-label="Un message en runes">
				{[...puzzle.text].map((ch, i) => (
					<Rune key={i} letter={ch} />
				))}
			</span>
		) : (
			<span className="decode__text">{puzzle.text}</span>
		);

	return (
		<PuzzleShell
			puzzle={puzzle}
			tries={tries}
			helped={helped}
			onGiveUp={onGiveUp}
			className="puzzle--decode"
			wrong={lastWrong ? 'Ce n’est pas ça… Relisez bien.' : null}
		>
			<div
				className={`decode decode--${puzzle.mode}${using ? ' is-tool' : ''}`}
				onPointerMove={(e) => {
					if (puzzle.mode !== 'flou' || !helped) return;
					const box = e.currentTarget.getBoundingClientRect();
					setLens({ x: e.clientX - box.left, y: e.clientY - box.top });
				}}
				onPointerLeave={() => setLens(null)}
			>
				{puzzle.mode === 'hachures'
					? decoys.map((d, i) => (
							<span key={i} className="decode__decoy" style={{ left: `${d.x}%`, top: `${d.y}%`, rotate: `${d.r}deg` }} aria-hidden="true">
								{d.ch}
							</span>
						))
					: null}
				{message}
				{/* La loupe : le même texte, net, découpé en rond sous le doigt. */}
				{puzzle.mode === 'flou' && helped && lens ? (
					<span className="decode__lens" style={{ clipPath: `circle(${LENS}px at ${lens.x}px ${lens.y}px)` }} aria-hidden="true">
						<span className="decode__text">{puzzle.text}</span>
					</span>
				) : null}
				{puzzle.mode === 'flou' && helped && lens ? <span className="decode__ring" style={{ left: lens.x, top: lens.y, width: LENS * 2, height: LENS * 2 }} aria-hidden="true" /> : null}
				{puzzle.mode === 'hachures' && using ? <span className="decode__glass" aria-hidden="true" /> : null}
			</div>

			{puzzle.mode === 'runes' && using ? (
				<ul className="decode__alphabet" aria-label="L’alphabet des veilleurs">
					{Object.keys(RUNES).map((l) => (
						<li key={l}>
							<Rune letter={l} />
							<span>{l.toUpperCase()}</span>
						</li>
					))}
				</ul>
			) : null}

			<form
				className="decode__answer"
				onSubmit={(e) => {
					e.preventDefault();
					if (answer.trim()) onSubmit(answer);
				}}
			>
				<label htmlFor="decode-answer">{puzzle.question}</label>
				<div className="decode__row">
					<input id="decode-answer" className="field__input" value={answer} onChange={(e) => setAnswer(e.target.value)} autoComplete="off" spellCheck={false} />
					<button type="submit" className="btn" disabled={!answer.trim()}>
						Essayer
					</button>
					{helped && toolLabel ? (
						<button type="button" className="btn btn--ghost" aria-pressed={tool} onClick={() => setTool((t) => !t)}>
							{tool ? 'Ranger' : toolLabel}
						</button>
					) : null}
				</div>
			</form>
		</PuzzleShell>
	);
}
