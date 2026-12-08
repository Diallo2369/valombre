'use client';

import { useEffect, useRef, useState } from 'react';
import { TALENTS } from '@/engine/rules';
import type { Campaign, Character, GameState, Scene, SearchSpot } from '@/engine/types';
import type { MediaMap } from '@/lib/media-types';

/* ------------------------------------------------------------------ */
/* Le dock, en bas à droite : talents, sac, journal                    */
/* ------------------------------------------------------------------ */

/**
 * Rien n'est proposé d'office : ce sont les joueurs qui pensent à essayer un talent ou un objet du sac.
 * En combat (`fight`), seuls le sac et le journal restent (les talents servent hors combat).
 */
export function ActionDock({
	party,
	fight,
	journalFresh,
	onTalent,
	onBag,
	onJournal,
}: {
	party: Character[];
	fight?: boolean;
	journalFresh: boolean;
	onTalent: (heroId: string) => void;
	onBag: () => void;
	onJournal: () => void;
}) {
	const [open, setOpen] = useState(false);
	const ref = useRef<HTMLDivElement>(null);
	// Un clic ailleurs ou Échap referment la liste des talents.
	useEffect(() => {
		if (!open) return;
		const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
		const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
		window.addEventListener('pointerdown', onDown);
		window.addEventListener('keydown', onKey);
		return () => {
			window.removeEventListener('pointerdown', onDown);
			window.removeEventListener('keydown', onKey);
		};
	}, [open]);

	return (
		<nav className={`dock${fight ? ' dock--fight' : ''}`} aria-label="Talents, sac et journal" ref={ref}>
			{open && !fight ? (
				<ul className="dock__tray" id="dock-talents">
					{party.map((hero) => {
						const talent = TALENTS[hero.classId];
						return (
							<li key={hero.id}>
								<button
									type="button"
									className="dock__pick"
									onClick={() => {
										setOpen(false);
										onTalent(hero.id);
									}}
								>
									<span className="dock__pick-icon" aria-hidden="true">
										{talent.icon}
									</span>
									<span className="dock__pick-name">
										{hero.name} · {talent.name}
									</span>
									<span className="dock__pick-text">{talent.text}</span>
								</button>
							</li>
						);
					})}
				</ul>
			) : null}
			{fight ? null : (
				<button type="button" className={`dock__btn${open ? ' is-open' : ''}`} aria-expanded={open} aria-controls="dock-talents" onClick={() => setOpen((o) => !o)}>
					<span className="dock__icon" aria-hidden="true">
						✋
					</span>
					<span className="dock__text">Talents</span>
				</button>
			)}
			<button type="button" className="dock__btn" onClick={onBag}>
				<span className="dock__icon" aria-hidden="true">
					🎒
				</span>
				<span className="dock__text">Sac</span>
			</button>
			<button type="button" className="dock__btn" onClick={onJournal} aria-label={`Journal${journalFresh ? ' (du nouveau)' : ''}`}>
				<span className="dock__icon" aria-hidden="true">
					📜
				</span>
				<span className="dock__text">Journal</span>
				{journalFresh ? <span className="dock__dot" aria-hidden="true" /> : null}
			</button>
		</nav>
	);
}

/* ------------------------------------------------------------------ */
/* Le sac : une popin, un vrai sac dessiné, les objets dedans          */
/* ------------------------------------------------------------------ */

export function BagPopin({
	campaign,
	state,
	party,
	fight,
	onClose,
	onTry,
	onUse,
}: {
	campaign: Campaign;
	state: GameState;
	party: Character[];
	fight?: boolean;
	onClose: () => void;
	/** Essayer l'objet ici, dans la scène (la corde au puits). */
	onTry: (itemId: string) => void;
	/** Boire, manger, soigner : l'effet propre de l'objet, sur un héros ou tout le groupe. */
	onUse: (itemId: string, targetId?: string) => void;
}) {
	const items = Object.entries(state.bag).filter(([id, n]) => n > 0 && campaign.items[id]);
	const [selected, setSelected] = useState<string | null>(items[0]?.[0] ?? null);
	const [targeting, setTargeting] = useState(false);
	const ref = useRef<HTMLDivElement>(null);
	const item = selected && state.bag[selected] ? campaign.items[selected] : undefined;

	useEffect(() => {
		const previous = document.activeElement as HTMLElement | null;
		ref.current?.querySelector<HTMLElement>('button')?.focus();
		const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
		window.addEventListener('keydown', onKey);
		return () => {
			window.removeEventListener('keydown', onKey);
			if (previous?.isConnected) previous.focus();
		};
	}, [onClose]);

	const pick = (id: string) => {
		setSelected(id);
		setTargeting(false);
	};

	return (
		<div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()} role="presentation">
			<div className="bagpop" role="dialog" aria-modal="true" aria-labelledby="bagpop-title" ref={ref}>
				<header className="bagpop__head">
					<h2 id="bagpop-title">Le sac du groupe</h2>
					<span className="bagpop__purse">🪙 {state.gold} pièce{state.gold > 1 ? 's' : ''}</span>
					<button type="button" className="wood-close wood-close--inline" onClick={onClose} aria-label="Fermer le sac" title="Fermer">
						✕
					</button>
				</header>

				<div className="bagpop__bag">
					<BagArt />
					{items.length ? (
						<ul className="bagpop__items" aria-label="Dans le sac">
							{items.map(([id, n]) => {
								const it = campaign.items[id];
								return (
									<li key={id}>
										<button type="button" className={`bagpop__item${id === selected ? ' is-selected' : ''}`} aria-pressed={id === selected} onClick={() => pick(id)}>
											<span className="bagpop__icon" aria-hidden="true">
												{it.icon ?? '📦'}
											</span>
											<span className="bagpop__name">{it.name}</span>
											{n > 1 ? <span className="bagpop__count">×{n}</span> : null}
										</button>
									</li>
								);
							})}
						</ul>
					) : (
						<p className="bagpop__empty">Le sac est vide.</p>
					)}
				</div>

				{item && selected ? (
					<div className="bagpop__detail" aria-live="polite">
						<p className="bagpop__detail-name">
							<span aria-hidden="true">{item.icon ?? '📦'}</span> {item.name}
						</p>
						<p className="bagpop__detail-text">{item.description}</p>
						<div className="bagpop__actions">
							{fight ? null : (
								<button
									type="button"
									className="btn"
									onClick={() => {
										onClose();
										onTry(selected);
									}}
								>
									✋ Utiliser ici
								</button>
							)}
							{item.use ? (
								targeting ? (
									<>
										<span className="bagpop__for">Pour qui ?</span>
										{party.map((c) => (
											<button
												key={c.id}
												type="button"
												className="btn btn--small"
												onClick={() => {
													onUse(selected, c.id);
													setTargeting(false);
												}}
											>
												{c.name} ({c.pv}/{c.pvMax})
											</button>
										))}
										<button type="button" className="btn btn--small btn--ghost" onClick={() => setTargeting(false)}>
											Annuler
										</button>
									</>
								) : (
									<button type="button" className="btn btn--ghost" onClick={() => (item.use?.target === 'all' ? onUse(selected) : setTargeting(true))}>
										{item.use.label}
									</button>
								)
							) : null}
						</div>
					</div>
				) : null}
			</div>
		</div>
	);
}

/** Un sac de cuir ouvert, vu d'en haut : les objets se posent dans le creux sombre. */
function BagArt() {
	return (
		<svg className="bagpop__art" viewBox="0 0 400 360" aria-hidden="true" focusable="false">
			<defs>
				<linearGradient id="bag-leather" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#8a5a34" />
					<stop offset="1" stopColor="#4f2f18" />
				</linearGradient>
				<radialGradient id="bag-inside" cx="0.5" cy="0.3" r="0.8">
					<stop offset="0" stopColor="#3b2615" />
					<stop offset="1" stopColor="#170d06" />
				</radialGradient>
			</defs>
			{/* La bandoulière, puis le corps du sac. */}
			<path d="M105 82 C105 4 295 4 295 82" fill="none" stroke="#4f2f18" strokeWidth="16" strokeLinecap="round" />
			<path d="M105 82 C105 4 295 4 295 82" fill="none" stroke="#c9a36a" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="5 6" />
			<path d="M30 92 Q30 68 54 68 H346 Q370 68 370 92 L382 310 Q382 348 344 348 H56 Q18 348 18 310 Z" fill="url(#bag-leather)" stroke="#2a170a" strokeWidth="3" />
			<rect x="38" y="80" width="324" height="256" rx="30" fill="none" stroke="#e1bd7f" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="7 6" />
			{/* Le creux, où sont les objets. */}
			<rect x="50" y="94" width="300" height="230" rx="22" fill="url(#bag-inside)" />
			<path d="M50 104 Q200 84 350 104" fill="none" stroke="#a8743f" strokeWidth="7" strokeLinecap="round" />
			{/* La boucle de laiton. */}
			<rect x="182" y="56" width="36" height="26" rx="5" fill="#2a170a" stroke="#d9b36b" strokeWidth="4" />
		</svg>
	);
}

/* ------------------------------------------------------------------ */
/* Fouille : des endroits invisibles sur l'illustration                */
/* ------------------------------------------------------------------ */

export function SearchView({
	scene,
	media,
	spots,
	onSearch,
}: {
	scene: Scene;
	media: MediaMap;
	/** Vide tant que la pièce est dans le noir. */
	spots: { spot: SearchSpot; found: boolean }[];
	onSearch: (spotId: string) => void;
}) {
	const search = scene.search!;
	const lit = spots.length > 0;
	const [miss, setMiss] = useState<{ x: number; y: number; n: number } | null>(null);
	const url = media[search.image];

	/** Un clic à côté : un petit « rien » là où on a cherché, sans toucher à la partie. */
	const onMiss = (e: React.MouseEvent<HTMLDivElement>) => {
		if (!lit || e.target !== e.currentTarget) return;
		const box = e.currentTarget.getBoundingClientRect();
		setMiss((m) => ({ x: ((e.clientX - box.left) / box.width) * 100, y: ((e.clientY - box.top) / box.height) * 100, n: (m?.n ?? 0) + 1 }));
	};

	return (
		<section className="search" aria-labelledby="search-title">
			<h2 id="search-title" className="search__title">
				🔍 {search.prompt}
			</h2>
			{/* Le clic « à côté » n'est qu'un retour visuel ; les endroits à fouiller sont des boutons. */}
			<div className={`search__pic${lit ? '' : ' is-dark'}`} onClick={onMiss}>
				{/* eslint-disable-next-line @next/next/no-img-element */}
				{url ? <img className="search__img" src={url} alt="" /> : null}
				{lit
					? spots.map(({ spot, found }, i) => (
							<button
								key={spot.id}
								type="button"
								className={`search__spot${found ? ' is-found' : ''}`}
								style={{ left: `${spot.x}%`, top: `${spot.y}%`, width: `${spot.r * 2}%` }}
								disabled={found}
								aria-label={found ? `Déjà fouillé : ${spot.label}` : `Fouiller le recoin ${i + 1}`}
								title={found ? spot.label : undefined}
								onClick={() => onSearch(spot.id)}
							>
								{found ? <span className="search__label">✔ {spot.label}</span> : null}
							</button>
						))
					: null}
				{miss ? (
					<span key={miss.n} className="search__miss" style={{ left: `${miss.x}%`, top: `${miss.y}%` }} aria-hidden="true">
						rien…
					</span>
				) : null}
				{lit ? null : <p className="search__dark">Il fait trop sombre pour fouiller. Il faudrait de la lumière…</p>}
			</div>
		</section>
	);
}

/* ------------------------------------------------------------------ */
/* Échoppe                                                             */
/* ------------------------------------------------------------------ */

export function ShopView({
	campaign,
	items,
	gold,
	onBuy,
}: {
	campaign: Campaign;
	items: { id: string; price: number }[];
	gold: number;
	onBuy: (itemId: string) => void;
}) {
	return (
		<section className="shop" aria-labelledby="shop-title">
			<h2 id="shop-title" className="shop__title">
				À vendre <span className="shop__purse">🪙 {gold} pièce{gold > 1 ? 's' : ''} dans la bourse</span>
			</h2>
			<ul className="shop__items">
				{items.map(({ id, price }) => {
					const item = campaign.items[id];
					return (
						<li key={id} className="shop__item">
							<span className="shop__icon" aria-hidden="true">
								{item.icon ?? '📦'}
							</span>
							<span className="shop__name">{item.name}</span>
							<span className="shop__text">{item.description}</span>
							<button type="button" className={`btn btn--small${gold < price ? ' btn--ghost' : ''}`} onClick={() => onBuy(id)}>
								Acheter · 🪙 {price}
							</button>
						</li>
					);
				})}
			</ul>
		</section>
	);
}
