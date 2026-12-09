'use client';

import { useEffect, useRef, useState } from 'react';
import type { Item } from '@/engine/types';
import type { MediaMap } from '@/lib/media-types';
import { ItemIcon } from './ItemIcon';

/** Combien de temps l'objet flotte au milieu de l'écran (ms) : plus longtemps s'il compte vraiment (sa description). */
const FLOAT_MS = 1900;
const FLOAT_BIG_MS = 3600;
const SHRINK_MS = 560;

/**
 * Un objet trouvé : il surgit au milieu de l'écran et flotte un instant, dans un halo doré (son nom dessous ; sa
 * description aussi s'il compte vraiment). Puis il se condense en un point de lumière : `onShrunk` reçoit ce point
 * (en pixels d'écran), d'où l'orbe part jusqu'au sac. Un toucher le range tout de suite.
 */
export function ItemFound({
	item,
	media,
	qty = 1,
	onShrunk,
}: {
	item: Item;
	media: MediaMap;
	qty?: number;
	onShrunk: (at: { x: number; y: number }) => void;
}) {
	const [shrinking, setShrinking] = useState(false);
	const medal = useRef<HTMLDivElement>(null);
	const done = useRef(false);
	const big = Boolean(item.trophy);
	const shrunk = useRef(onShrunk);
	shrunk.current = onShrunk;

	useEffect(() => {
		const t = window.setTimeout(() => setShrinking(true), big ? FLOAT_BIG_MS : FLOAT_MS);
		return () => window.clearTimeout(t);
	}, [big]);

	useEffect(() => {
		if (!shrinking) return;
		const r = medal.current?.getBoundingClientRect();
		const at = r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: window.innerWidth / 2, y: window.innerHeight / 2 };
		const t = window.setTimeout(() => {
			if (done.current) return;
			done.current = true;
			shrunk.current(at);
		}, SHRINK_MS);
		return () => window.clearTimeout(t);
	}, [shrinking]);

	return (
		<div className={`found${big ? ' found--big' : ''}${shrinking ? ' is-shrinking' : ''}`} role="status">
			<button type="button" className="found__catch" onClick={() => setShrinking(true)} aria-label={`${item.name} : ranger dans le sac`}>
				<span className="found__eyebrow">Objet trouvé</span>
				<div className="found__medal" ref={medal} aria-hidden="true">
					<span className="found__halo" />
					<span className="found__rays" />
					<span className="found__art">
						<ItemIcon item={item} media={media} />
					</span>
				</div>
				<span className="found__name">
					{item.name}
					{qty > 1 ? ` ×${qty}` : ''}
				</span>
				{big && item.description ? <span className="found__text">{item.description}</span> : null}
			</button>
		</div>
	);
}
