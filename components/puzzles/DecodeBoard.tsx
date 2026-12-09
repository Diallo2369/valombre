'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { DecodePuzzle } from '@/engine/types';
import { RUNES } from '@/lib/runes';
import { PuzzleShell, shuffled, type BoardProps } from './PuzzleShell';
import { Rune } from './Rune';

/** Le rayon de la loupe, en pixels. */
const LENS = 64;
/** Les éclats de verre (en pixels autour de leur centre) : des morceaux cassés, irréguliers. */
const SHARDS: Record<'hachures' | 'lune', [number, number][]> = {
	hachures: [[-92, -38], [-34, -68], [48, -60], [96, -14], [74, 44], [10, 66], [-58, 54], [-100, 8]],
	lune: [[-74, -56], [6, -74], [80, -32], [90, 28], [34, 68], [-46, 60], [-94, 12]],
};
type Glass = 'flou' | 'hachures' | 'lune';
const isGlass = (mode: string): mode is Glass => mode === 'flou' || mode === 'hachures' || mode === 'lune';
const seeded = (seed: number) => () => {
	seed = (seed * 16807) % 2147483647;
	return (seed - 1) / 2147483646;
};
/** Les lettres de la grille qui noie le message (mode hachures). */
const SOUP = 'ABCDEFGHIJKLMNOPRSTUVZ';
/** La grille des hachures : le message court sur la rangée du milieu, perdu parmi les autres lettres. */
const SOUP_ROWS = 5;

/**
 * Module « lecture décodée » : un message illisible, puis on tape ce qu'il dit.
 * - flou : la loupe, qu'on fait glisser sur le texte : il devient net dessous ;
 * - hachures : une grille de lettres rouges et bleues sous des gribouillis rouges ; le message est caché dedans.
 *   Sous l'éclat de verre rouge qu'on fait glisser, le rouge disparaît et seul le message reste, sombre ;
 * - lune : une pierre lisse, aux lettres gravées presque invisibles ; sous l'éclat de verre de lune (vert), elles
 *   s'allument d'une lueur verte ;
 * - miroir : le texte est à l'envers ; le miroir le remet à l'endroit ;
 * - runes : des runes gravées dans la pierre, éteintes ; avec l'alphabet des veilleurs, elles s'éveillent une à une
 *   (la lumière court dans leurs sillons) et l'alphabet se déploie, rune glacée au-dessus de notre lettre dorée.
 * Sans l'aide, c'est presque impossible (sauf le miroir, qu'on peut lire en se tordant le cou).
 */
export function DecodeBoard({ puzzle, tries, lastWrong, helped, onSubmit, onGiveUp }: BoardProps<DecodePuzzle>) {
	const [answer, setAnswer] = useState('');
	// La loupe ou l'éclat de verre : là où il est posé sur le message (en pixels), et s'il est tenu.
	const [lens, setLens] = useState<{ x: number; y: number } | null>(null);
	const [held, setHeld] = useState(false);
	const [moved, setMoved] = useState(false);
	const board = useRef<HTMLDivElement>(null);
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
	const glass = isGlass(puzzle.mode) && using ? puzzle.mode : null;
	const toolLabel = { flou: 'Prendre la loupe', hachures: 'Sortir le verre rouge', lune: 'Sortir le verre de lune', miroir: 'Tenir le miroir', runes: 'Ouvrir l’alphabet des veilleurs' }[puzzle.mode];
	// L'outil sorti se pose d'abord au milieu, un peu à gauche du message : on le fait glisser ensuite.
	useEffect(() => {
		if (!glass) return setLens(null);
		const el = board.current;
		if (el) setLens({ x: el.clientWidth * 0.32, y: el.clientHeight / 2 });
	}, [glass]);
	const place = (e: React.PointerEvent) => {
		const box = e.currentTarget.getBoundingClientRect();
		setLens({ x: e.clientX - box.left, y: e.clientY - box.top });
	};
	/* Les gribouillis rouges qui noient les hachures : des boucles au hasard, mais toujours les mêmes. */
	const scribbles = useMemo(() => {
		const rnd = seeded(puzzle.text.length * 97 + 13);
		return Array.from({ length: 34 }, () => {
			let [x, y] = [rnd() * 100, rnd() * 100];
			let d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
			for (let i = 0; i < 5; i += 1) {
				const [cx, cy] = [x + (rnd() - 0.5) * 30, y + (rnd() - 0.5) * 40];
				[x, y] = [x + (rnd() - 0.5) * 24, y + (rnd() - 0.5) * 34];
				d += ` Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
			}
			return d;
		});
	}, [puzzle.text]);
	const clip = !lens
		? undefined
		: glass === 'flou'
			? `circle(${LENS}px at ${lens.x}px ${lens.y}px)`
			: glass
				? `polygon(${SHARDS[glass].map(([dx, dy]) => `${lens.x + dx}px ${lens.y + dy}px`).join(', ')})`
				: undefined;

	const message =
		puzzle.mode === 'runes' ? (
			<span className="decode__runes" aria-label="Un message en runes">
				{[...puzzle.text].map((ch, i) => (
					<Rune key={i} letter={ch} className={`rune${lit && ch.toLowerCase() === lit ? ' is-lit' : ''}`} style={{ '--i': i } as React.CSSProperties} />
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
		) : puzzle.mode === 'lune' ? (
			<span className="decode__text decode__carved">{puzzle.text}</span>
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
				ref={board}
				className={`decode decode--${puzzle.mode}${using ? ' is-tool' : ''}${held ? ' is-holding' : ''}`}
				onPointerDown={(e) => {
					if (!glass) return;
					e.currentTarget.setPointerCapture(e.pointerId);
					setHeld(true);
					setMoved(true);
					place(e);
				}}
				onPointerMove={(e) => {
					if (glass && held) place(e);
				}}
				onPointerUp={() => setHeld(false)}
				onPointerCancel={() => setHeld(false)}
			>
				{puzzle.mode === 'hachures' ? (
					<svg className="decode__scribbles" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
						{scribbles.map((d, i) => (
							<path key={i} d={d} />
						))}
					</svg>
				) : null}
				{message}
				{/* Sous l'outil : le même message, tel qu'on le voit à travers (net, sans le rouge, ou allumé de lune). */}
				{glass && lens ? (
					<span className={`decode__reveal decode__reveal--${glass}`} style={{ clipPath: clip }} aria-hidden="true">
						{message}
					</span>
				) : null}
				{glass === 'flou' && lens ? <span className="decode__ring" style={{ left: lens.x, top: lens.y, width: LENS * 2, height: LENS * 2 }} aria-hidden="true" /> : null}
				{glass && glass !== 'flou' && lens ? (
					<svg className={`decode__shard decode__shard--${glass}`} style={{ left: lens.x, top: lens.y }} viewBox="-110 -80 220 160" width="220" height="160" aria-hidden="true">
						<defs>
							<filter id={`frost-${glass}`}>
								<feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="3" />
								<feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.18 0" />
								<feComposite in2="SourceGraphic" operator="in" />
							</filter>
						</defs>
						<polygon points={SHARDS[glass].map((p) => p.join(',')).join(' ')} className="decode__shard-tint" />
						<polygon points={SHARDS[glass].map((p) => p.join(',')).join(' ')} filter={`url(#frost-${glass})`} />
						<polygon points={SHARDS[glass].map((p) => p.join(',')).join(' ')} className="decode__shard-edge" />
						<polyline points={SHARDS[glass].slice(0, 3).map((p) => p.join(',')).join(' ')} className="decode__shard-shine" />
					</svg>
				) : null}
			</div>
			{glass && !moved ? <p className="decode__how">Faites glisser {glass === 'flou' ? 'la loupe' : 'l’éclat de verre'} sur le message.</p> : null}

			{puzzle.mode === 'runes' && using ? (
				<ul className="decode__alphabet" aria-label="L’alphabet des veilleurs">
					{Object.keys(RUNES).map((l, i) => (
						<li key={l} style={{ '--i': i } as React.CSSProperties}>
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
