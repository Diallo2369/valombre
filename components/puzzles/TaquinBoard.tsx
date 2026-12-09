'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { TaquinPuzzle } from '@/engine/types';
import { PuzzleShell, shuffled, type BoardProps } from './PuzzleShell';

/** Le découpage : 4 = 2 × 2, 8 = 4 × 2, 16 = 4 × 4, 32 = 8 × 4. */
const GRID: Record<TaquinPuzzle['tiles'], [number, number]> = { 4: [2, 2], 8: [4, 2], 16: [4, 4], 32: [8, 4] };

/**
 * Module « taquin » : l'image est découpée en cases mélangées ; on échange deux cases en glissant l'une sur l'autre
 * (ou en touchant l'une puis l'autre). Résolu dès que tout est en place. L'aide montre le modèle en transparence.
 */
export function TaquinBoard({ puzzle, tries, helped, onSubmit, onGiveUp, media }: BoardProps<TaquinPuzzle>) {
	const [cols, rows] = GRID[puzzle.tiles];
	const url = media[puzzle.image];
	// Un mélange qui n'est jamais déjà juste.
	const first = useMemo(() => {
		const all = Array.from({ length: puzzle.tiles }, (_, i) => i);
		const mix = shuffled(all, puzzle.tiles * 7919 + puzzle.image.length);
		return mix.every((t, i) => t === i) ? [...mix.slice(1), mix[0]] : mix;
	}, [puzzle.tiles, puzzle.image]);
	const [order, setOrder] = useState(first);
	const [picked, setPicked] = useState<number | null>(null);
	const [drag, setDrag] = useState<{ from: number; x: number; y: number; over: number | null } | null>(null);
	const start = useRef<{ from: number; x: number; y: number; moved: boolean } | null>(null);
	/** Un glisser vient de finir : le clic qui suit le relâcher ne compte pas. */
	const dropped = useRef(false);
	const done = order.every((t, i) => t === i);
	// Le plateau prend les proportions de l'image, pour que les cases ne soient pas étirées.
	const [ratio, setRatio] = useState(16 / 9);
	useEffect(() => {
		if (!url) return;
		const img = new Image();
		img.onload = () => img.naturalHeight && setRatio(img.naturalWidth / img.naturalHeight);
		img.src = url;
	}, [url]);

	const swap = (a: number, b: number) => {
		setPicked(null);
		if (a === b) return;
		const next = [...order];
		[next[a], next[b]] = [next[b], next[a]];
		setOrder(next);
		if (next.every((t, i) => t === i)) window.setTimeout(() => onSubmit(next), 700);
	};
	/** La taille d'une case à l'écran, mesurée au début du glisser. */
	const [tileBox, setTileBox] = useState({ w: 80, h: 80 });
	const cellUnder = (x: number, y: number) => {
		const el = document.elementsFromPoint(x, y).find((n) => n instanceof HTMLElement && n.dataset.cell !== undefined);
		return el instanceof HTMLElement ? Number(el.dataset.cell) : null;
	};
	const tileStyle = (tile: number) => {
		const c = tile % cols;
		const r = Math.floor(tile / cols);
		return {
			backgroundImage: url ? `url(${url})` : undefined,
			backgroundSize: `${cols * 100}% ${rows * 100}%`,
			backgroundPosition: `${(c / (cols - 1)) * 100}% ${(r / (rows - 1)) * 100}%`,
		};
	};

	return (
		<PuzzleShell puzzle={puzzle} tries={tries} helped={helped} onGiveUp={onGiveUp} className="puzzle--taquin">
			<div className="taquin" style={{ '--cols': cols, '--rows': rows, '--ratio': ratio } as React.CSSProperties} aria-label={`Image découpée en ${puzzle.tiles} cases`}>
				{order.map((tile, at) => (
					<button
						key={tile}
						type="button"
						data-cell={at}
						className={`taquin__tile${picked === at ? ' is-picked' : ''}${drag?.over === at && drag.from !== at ? ' is-over' : ''}${drag?.from === at ? ' is-lifted' : ''}${done ? ' is-done' : ''}`}
						style={tileStyle(tile)}
						disabled={done}
						aria-pressed={picked === at}
						aria-label={`Case ${at + 1}${tile === at ? ', à sa place' : ''}${picked === at ? ', choisie : touchez la case à échanger' : ''}`}
						onPointerDown={(e) => {
							if (e.button !== 0) return;
							start.current = { from: at, x: e.clientX, y: e.clientY, moved: false };
							const box = e.currentTarget.getBoundingClientRect();
							setTileBox({ w: box.width, h: box.height });
							e.currentTarget.setPointerCapture(e.pointerId);
						}}
						onPointerMove={(e) => {
							const st = start.current;
							if (!st) return;
							if (!st.moved && Math.hypot(e.clientX - st.x, e.clientY - st.y) < 6) return;
							st.moved = true;
							setDrag({ from: st.from, x: e.clientX, y: e.clientY, over: cellUnder(e.clientX, e.clientY) });
						}}
						onPointerUp={(e) => {
							const st = start.current;
							start.current = null;
							setDrag(null);
							dropped.current = Boolean(st?.moved);
							if (!st?.moved) return;
							const to = cellUnder(e.clientX, e.clientY);
							if (to !== null) swap(st.from, to);
						}}
						onPointerCancel={() => {
							start.current = null;
							setDrag(null);
						}}
						onClick={() => {
							if (dropped.current) {
								dropped.current = false;
								return;
							}
							if (picked === null) setPicked(at);
							else swap(picked, at);
						}}
					/>
				))}
				{helped && url ? <span className="taquin__ghost" style={{ backgroundImage: `url(${url})` }} aria-hidden="true" /> : null}
			</div>
			{/* La case qu'on glisse, sous le doigt : hors du panneau (dont le flou décale les positions « fixes »). */}
			{drag
				? createPortal(
						<span
							className="taquin__float"
							style={{ ...tileStyle(order[drag.from]), left: drag.x, top: drag.y, width: tileBox.w, height: tileBox.h } as React.CSSProperties}
							aria-hidden="true"
						/>,
						document.body,
					)
				: null}
		</PuzzleShell>
	);
}
