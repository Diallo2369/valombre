'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Item } from '@/engine/types';
import { GameIcon } from '../GameIcon';
import { ItemIcon } from '../ItemIcon';

/** Ce que l'objet a donné : il a servi (l'aide arrive), ou non (une phrase drôle). */
export interface TrayResult {
	ok: boolean;
	text?: string;
}

/**
 * Le sac, ouvert sous l'énigme : on glisse un objet sur le jeu (ou on le touche) et il agit aussitôt, sans popin.
 * Rien n'indique quel objet est le bon : c'est tout le sac, à vous d'y penser.
 */
export function PuzzleTray({
	items,
	media,
	onUse,
	onTalents,
}: {
	items: Item[];
	media: Record<string, string>;
	/** `from` : d'où part l'objet (le jeton du sac) ; `at` : où on l'a posé (le centre du jeu, s'il a été touché). */
	onUse: (itemId: string, from: { x: number; y: number }, at?: { x: number; y: number }) => TrayResult;
	onTalents: () => void;
}) {
	const [drag, setDrag] = useState<{ id: string; x: number; y: number; over: boolean } | null>(null);
	const [last, setLast] = useState<{ id: string; ok: boolean; text?: string; n: number } | null>(null);
	const start = useRef<{ id: string; x: number; y: number; moved: boolean } | null>(null);
	const timer = useRef<number | undefined>(undefined);
	/** Un glisser vient de finir : le clic qui suit le relâcher ne compte pas. */
	const dropped = useRef(false);
	useEffect(() => () => window.clearTimeout(timer.current), []);

	const overPuzzle = (x: number, y: number) => document.elementsFromPoint(x, y).some((n) => n instanceof HTMLElement && n.dataset.drop === 'puzzle');
	const use = (id: string, from: DOMRect, at?: { x: number; y: number }) => {
		const r = onUse(id, { x: from.left + from.width / 2, y: from.top + from.height / 2 }, at);
		setLast((l) => ({ id, ok: r.ok, text: r.text, n: (l?.n ?? 0) + 1 }));
		window.clearTimeout(timer.current);
		timer.current = window.setTimeout(() => setLast(null), 4000);
	};
	const dragged = drag ? items.find((i) => i.id === drag.id) : undefined;

	return (
		<div className="tray" aria-label="Votre sac">
			<p className="tray__hint">Glissez un objet sur l’énigme, ou touchez-le.</p>
			<ul className="tray__items">
				{items.map((it) => (
					<li key={it.id}>
						<button
							type="button"
							className={`tray__item${drag?.id === it.id ? ' is-lifted' : ''}${last?.id === it.id ? (last.ok ? ' is-used' : ' is-refused') : ''}`}
							// La clé change à chaque essai : l'animation (servi ou refusé) se rejoue.
							data-try={last?.id === it.id ? last.n : undefined}
							title={it.description}
							onPointerDown={(e) => {
								if (e.button !== 0) return;
								start.current = { id: it.id, x: e.clientX, y: e.clientY, moved: false };
								e.currentTarget.setPointerCapture(e.pointerId);
							}}
							onPointerMove={(e) => {
								const st = start.current;
								if (!st) return;
								if (!st.moved && Math.hypot(e.clientX - st.x, e.clientY - st.y) < 6) return;
								st.moved = true;
								setDrag({ id: st.id, x: e.clientX, y: e.clientY, over: overPuzzle(e.clientX, e.clientY) });
							}}
							onPointerUp={(e) => {
								const st = start.current;
								start.current = null;
								setDrag(null);
								dropped.current = Boolean(st?.moved);
								if (st?.moved && overPuzzle(e.clientX, e.clientY)) use(st.id, e.currentTarget.getBoundingClientRect(), { x: e.clientX, y: e.clientY });
							}}
							onPointerCancel={() => {
								start.current = null;
								setDrag(null);
							}}
							onClick={(e) => {
								if (dropped.current) dropped.current = false;
								else use(it.id, e.currentTarget.getBoundingClientRect());
							}}
						>
							<span className="tray__icon" aria-hidden="true">
								<ItemIcon item={it} media={media} />
							</span>
							<span className="tray__name">{it.name}</span>
						</button>
					</li>
				))}
				<li>
					<button type="button" className="tray__item tray__item--talent" onClick={onTalents}>
						<GameIcon name="talent" className="tray__icon" />
						<span className="tray__name">Un talent ?</span>
					</button>
				</li>
			</ul>
			<p className={`tray__say${last && !last.ok ? ' is-refused' : ''}`} aria-live="polite">
				{last?.text ?? ' '}
			</p>
			{dragged && drag
				? createPortal(
						<span className={`tray__float${drag.over ? ' is-over' : ''}`} style={{ left: drag.x, top: drag.y }} aria-hidden="true">
							<ItemIcon item={dragged} media={media} />
						</span>,
						document.body,
					)
				: null}
		</div>
	);
}
