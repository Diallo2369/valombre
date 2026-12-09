'use client';

import { useEffect, useMemo, useState } from 'react';
import type { DecodePuzzle } from '@/engine/types';
import { RUNES } from '@/lib/runes';
import { PuzzleShell, shuffled, type BoardProps } from './PuzzleShell';
import { Rune } from './Rune';

/** Le rayon de la loupe, en pixels. */
const LENS = 64;
/** Les lettres de la grille qui noie le message (mode hachures). */
const SOUP = 'ABCDEFGHIJKLMNOPRSTUVZ';
/** La grille des hachures : le message court sur la rangée du milieu, perdu parmi les autres lettres. */
const SOUP_ROWS = 5;

/**
 * Module « lecture décodée » : un message illisible, puis on tape ce qu'il dit.
 * - flou : avec la loupe, on la promène sur le texte et il devient net dessous ;
 * - hachures : une grille de lettres rouges et bleues, toutes pareilles ; le message est caché dedans. Le verre rouge
 *   efface les fausses lettres, et seul le message reste, sombre ;
 * - miroir : le texte est à l'envers ; le miroir le remet à l'endroit ;
 * - runes : chaque lettre est une rune ; l'alphabet des veilleurs les traduit.
 * Sans l'aide, c'est presque impossible (sauf le miroir, qu'on peut lire en se tordant le cou).
 */
export function DecodeBoard({ puzzle, tries, lastWrong, helped, onSubmit, onGiveUp }: BoardProps<DecodePuzzle>) {
	const [answer, setAnswer] = useState('');
	const [lens, setLens] = useState<{ x: number; y: number } | null>(null);
	// L'outil sort dès que l'objet est posé sur l'énigme (on peut le ranger, puis le ressortir).
	const [tool, setTool] = useState(helped);
	useEffect(() => {
		if (helped) setTool(true);
	}, [helped]);
	/** La rune survolée dans l'alphabet : ses semblables s'allument dans l'inscription. */
	const [lit, setLit] = useState<string | null>(null);
	const soup = useMemo(() => {
		const msg = puzzle.text.toUpperCase();
		const cols = Math.max(msg.length + 6, 22);
		const from = Math.floor((cols - msg.length) / 2);
		const mid = Math.floor(SOUP_ROWS / 2);
		const noise = shuffled(
			Array.from({ length: cols * SOUP_ROWS }, (_, i) => i),
			msg.length * 31 + 7,
		);
		return Array.from({ length: SOUP_ROWS * cols }, (_, i) => {
			const row = Math.floor(i / cols);
			const at = (i % cols) - from;
			const ch = row === mid && at >= 0 && at < msg.length ? msg[at] : '';
			// Un espace du message est une fausse lettre comme les autres : il disparaît sous le verre.
			const real = ch !== '' && ch !== ' ';
			return { ch: real ? ch : SOUP[noise[i] % SOUP.length], real, blue: noise[i] % 2 === 0, cols };
		});
	}, [puzzle.text]);
	const using = helped && tool;
	const toolLabel = { flou: null, hachures: 'Poser le verre rouge', miroir: 'Tenir le miroir', runes: 'Ouvrir l’alphabet des veilleurs' }[puzzle.mode];

	const message =
		puzzle.mode === 'runes' ? (
			<span className="decode__runes" aria-label="Un message en runes">
				{[...puzzle.text].map((ch, i) => (
					<Rune key={i} letter={ch} className={`rune${lit && ch.toLowerCase() === lit ? ' is-lit' : ''}`} />
				))}
			</span>
		) : puzzle.mode === 'hachures' ? (
			<span className="decode__soup" style={{ '--cols': soup[0]?.cols } as React.CSSProperties} aria-label="Une grille de lettres">
				{soup.map((c, i) => (
					<span key={i} className={`decode__letter${c.real ? ' is-real' : ''}${c.blue ? ' is-blue' : ''}`} aria-hidden="true">
						{c.ch}
					</span>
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
							<button
								type="button"
								className={`decode__glyph${lit === l ? ' is-lit' : ''}`}
								onPointerEnter={() => setLit(l)}
								onPointerLeave={() => setLit((cur) => (cur === l ? null : cur))}
								onFocus={() => setLit(l)}
								onBlur={() => setLit(null)}
								onClick={() => setLit((cur) => (cur === l ? null : l))}
								aria-label={`La rune ${l.toUpperCase()}`}
							>
								<Rune letter={l} />
								<span>{l.toUpperCase()}</span>
							</button>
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
