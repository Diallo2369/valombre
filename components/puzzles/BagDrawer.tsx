'use client';

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import type { Item } from '@/engine/types';
import { GameIcon } from '../GameIcon';
import { ItemIcon } from '../ItemIcon';

/** Le résultat d'un objet essayé sur le jeu : `ok` s'il sert ici, sinon la petite phrase du « rien ne se passe ». */
export type TryResult = { ok: boolean; text?: string };

/**
 * Le sac, en volet, pendant un jeu : il sort sur la gauche, par-dessus les héros. On touche un objet : il s'affiche en
 * grand à côté du volet, pour le voir en détail, avec la bulle « Utiliser ici ». On peut aussi le faire glisser sur le
 * jeu (tout élément `[data-drop="puzzle"]`). S'il sert, c'est une petite victoire et le volet se referme ; sinon,
 * l'objet tremble et la phrase s'affiche sous lui.
 */
export function BagDrawer({
	items,
	media,
	onTry,
	onClose,
}: {
	items: { item: Item; count: number }[];
	media: Record<string, string>;
	/** `at` : où l'objet a été lâché (en pixels d'écran) ; absent avec « Utiliser ici ». */
	onTry: (itemId: string, at?: { x: number; y: number }) => TryResult;
	onClose: () => void;
}) {
	const [selected, setSelected] = useState<string | null>(null);
	const [refused, setRefused] = useState<{ id: string; text?: string; n: number } | null>(null);
	const [leaving, setLeaving] = useState(false);
	const [drag, setDrag] = useState<{ id: string; x: number; y: number; over: boolean } | null>(null);
	const start = useRef<{ id: string; x: number; y: number; moved: boolean } | null>(null);
	const item = items.find((i) => i.item.id === selected)?.item;

	/* Échap referme le volet. */
	useEffect(() => {
		const key = (e: KeyboardEvent) => e.key === 'Escape' && close();
		window.addEventListener('keydown', key);
		return () => window.removeEventListener('keydown', key);
	});

	const close = () => {
		if (leaving) return;
		setLeaving(true);
		window.setTimeout(onClose, 380);
	};

	const attempt = (id: string, at?: { x: number; y: number }) => {
		const r = onTry(id, at);
		if (r.ok) close();
		else setRefused((p) => ({ id, text: r.text, n: (p?.n ?? 0) + 1 }));
	};

	const target = (x: number, y: number) => Boolean(document.elementFromPoint(x, y)?.closest('[data-drop="puzzle"]'));

	const down = (id: string) => (e: ReactPointerEvent<HTMLElement>) => {
		if (e.button !== 0) return;
		start.current = { id, x: e.clientX, y: e.clientY, moved: false };
		e.currentTarget.setPointerCapture(e.pointerId);
	};
	const move = (e: ReactPointerEvent<HTMLElement>) => {
		const s = start.current;
		if (!s) return;
		if (!s.moved && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 8) return;
		s.moved = true;
		setDrag({ id: s.id, x: e.clientX, y: e.clientY, over: target(e.clientX, e.clientY) });
	};
	const up = (e: ReactPointerEvent<HTMLElement>) => {
		const s = start.current;
		start.current = null;
		if (!s) return;
		if (!s.moved) {
			setSelected(s.id);
			setRefused(null);
			return;
		}
		setDrag(null);
		if (target(e.clientX, e.clientY)) attempt(s.id, { x: e.clientX, y: e.clientY });
	};
	const cancel = () => {
		start.current = null;
		setDrag(null);
	};
	const grab = (id: string) => ({ onPointerDown: down(id), onPointerMove: move, onPointerUp: up, onPointerCancel: cancel });

	const dragged = drag ? items.find((i) => i.item.id === drag.id)?.item : undefined;

	return createPortal(
		<div className={`bag-drawer${leaving ? ' is-leaving' : ''}${drag ? ' is-dragging' : ''}`}>
			<button type="button" className="bag-drawer__scrim" aria-label="Refermer le sac" tabIndex={-1} onClick={close} />
			<aside className="bag-drawer__panel" aria-label="Le sac du groupe">
				<header className="bag-drawer__head">
					<GameIcon name="bag" className="bag-drawer__mark" />
					<h2>Le sac</h2>
					<button type="button" className="bag-drawer__close" onClick={close} aria-label="Refermer le sac" title="Refermer le sac">
						<GameIcon name="close" />
					</button>
				</header>
				<p className="bag-drawer__tip">Touchez un objet pour le voir, ou faites-le glisser sur le jeu.</p>
				{items.length ? (
					<ul className="bag-drawer__items">
						{items.map(({ item: it, count }, i) => (
							<li key={it.id} style={{ ['--i' as string]: i }}>
								<button
									type="button"
									className={`bag-drawer__item${it.id === selected ? ' is-selected' : ''}${refused?.id === it.id ? ' is-refused' : ''}`}
									key={refused?.id === it.id ? refused.n : 0}
									aria-pressed={it.id === selected}
									onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setSelected(it.id))}
									{...grab(it.id)}
								>
									<span className="bag-drawer__icon">
										<ItemIcon item={it} media={media} />
									</span>
									<span className="bag-drawer__name">{it.name}</span>
									{count > 1 ? <span className="bag-drawer__count">×{count}</span> : null}
								</button>
							</li>
						))}
					</ul>
				) : (
					<p className="bag-drawer__empty">Le sac est vide.</p>
				)}
			</aside>

			{item ? (
				<div className="bag-drawer__detail" key={item.id} aria-live="polite">
					<div className={`bag-drawer__big${refused?.id === item.id ? ' is-refused' : ''}`} key={refused?.id === item.id ? refused.n : 0} {...grab(item.id)}>
						<ItemIcon item={item} media={media} />
					</div>
					<p className="bag-drawer__title">{item.name}</p>
					{item.description ? <p className="bag-drawer__desc">{item.description}</p> : null}
					{refused?.id === item.id && refused.text ? <p className="bag-drawer__nope">{refused.text}</p> : null}
					<button type="button" className="bag-drawer__use" onClick={() => attempt(item.id)}>
						<GameIcon name="target" />
						<span>Utiliser ici</span>
					</button>
				</div>
			) : null}

			{drag && dragged ? (
				<div className={`bag-drawer__ghost${drag.over ? ' is-over' : ''}`} style={{ left: drag.x, top: drag.y }} aria-hidden="true">
					<ItemIcon item={dragged} media={media} />
				</div>
			) : null}
		</div>,
		document.body,
	);
}
