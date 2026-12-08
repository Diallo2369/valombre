'use client';

import { useState } from 'react';
import { TALENTS } from '@/engine/rules';
import type { Campaign, Character, GameState, Scene, SearchSpot } from '@/engine/types';
import type { MediaMap } from '@/lib/media-types';

/* ------------------------------------------------------------------ */
/* Objets et talents : à essayer soi-même, rien n'est proposé d'office */
/* ------------------------------------------------------------------ */

type Tray = 'objet' | 'talent' | null;

export function SceneTools({
	campaign,
	state,
	party,
	onItem,
	onTalent,
}: {
	campaign: Campaign;
	state: GameState;
	party: Character[];
	onItem: (itemId: string) => void;
	onTalent: (heroId: string) => void;
}) {
	const [open, setOpen] = useState<Tray>(null);
	const items = Object.entries(state.bag).filter(([id, n]) => n > 0 && campaign.items[id]);
	const toggle = (t: Tray) => setOpen((o) => (o === t ? null : t));
	const pick = (run: () => void) => {
		setOpen(null);
		run();
	};

	return (
		<div className="tools">
			<div className="tools__bar">
				<button type="button" className={`tools__btn${open === 'objet' ? ' is-open' : ''}`} aria-expanded={open === 'objet'} onClick={() => toggle('objet')}>
					🎒 Utiliser un objet
				</button>
				<button type="button" className={`tools__btn${open === 'talent' ? ' is-open' : ''}`} aria-expanded={open === 'talent'} onClick={() => toggle('talent')}>
					✋ Utiliser un talent
				</button>
			</div>
			{open === 'objet' ? (
				items.length ? (
					<ul className="tools__tray">
						{items.map(([id, n]) => {
							const item = campaign.items[id];
							return (
								<li key={id}>
									<button type="button" className="tools__pick" onClick={() => pick(() => onItem(id))}>
										<span className="tools__icon" aria-hidden="true">
											{item.icon ?? '📦'}
										</span>
										<span className="tools__name">
											{item.name}
											{n > 1 ? ` ×${n}` : ''}
										</span>
										<span className="tools__text">{item.description}</span>
									</button>
								</li>
							);
						})}
					</ul>
				) : (
					<p className="tools__empty">Le sac est vide.</p>
				)
			) : null}
			{open === 'talent' ? (
				<ul className="tools__tray">
					{party.map((hero) => {
						const talent = TALENTS[hero.classId];
						return (
							<li key={hero.id}>
								<button type="button" className="tools__pick" onClick={() => pick(() => onTalent(hero.id))}>
									<span className="tools__icon" aria-hidden="true">
										{talent.icon}
									</span>
									<span className="tools__name">
										{hero.name} — {talent.name}
									</span>
									<span className="tools__text">{talent.text}</span>
								</button>
							</li>
						);
					})}
				</ul>
			) : null}
		</div>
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
