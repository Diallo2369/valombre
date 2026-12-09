'use client';

import { useState, type Ref } from 'react';
import { TALENTS } from '@/engine/rules';
import type { Campaign, Character, GameState, Scene, SearchSpot } from '@/engine/types';
import type { MediaMap } from '@/lib/media-types';
import { GameIcon } from './GameIcon';
import { ItemIcon } from './ItemIcon';
import { HeroPortrait } from './HeroPortrait';
import { Popin } from './Popin';

/* ------------------------------------------------------------------ */
/* Le dock, en bas à droite : talents, sac, journal                    */
/* ------------------------------------------------------------------ */

/** Le dock, en bas à droite : le journal ; en combat, le sac aussi (les potions). */
export function ActionDock({
	fight,
	journalFresh,
	questUnread,
	journalRef,
	onBag,
	onJournal,
}: {
	fight?: boolean;
	journalFresh: boolean;
	/** Une nouvelle quête pas encore lue : le bouton bat et luit jusqu'à ce qu'on ouvre le journal. */
	questUnread?: boolean;
	/** Le bouton Journal (l'orbe d'une nouvelle quête vole jusqu'à lui). */
	journalRef?: Ref<HTMLButtonElement>;
	onBag: () => void;
	onJournal: () => void;
}) {
	return (
		<nav className={`dock${fight ? ' dock--fight' : ''}`} aria-label={fight ? 'Sac et journal' : 'Journal'}>
			{fight ? (
				<button type="button" className="dock__btn" onClick={onBag}>
					<GameIcon name="bag" className="dock__icon" />
					<span className="dock__text">Sac</span>
				</button>
			) : null}
			<button
				ref={journalRef}
				type="button"
				className={`dock__btn${questUnread ? ' is-calling' : ''}`}
				onClick={onJournal}
				aria-label={`Journal${questUnread ? ' (nouvelle quête)' : journalFresh ? ' (du nouveau)' : ''}`}
			>
				<GameIcon name="journal" className="dock__icon" />
				<span className="dock__text">Journal</span>
				{journalFresh ? <span className="dock__dot" aria-hidden="true" /> : null}
			</button>
		</nav>
	);
}

/**
 * Dans « Que faites-vous ? », sous les choix, sur toutes les scènes (pour ne rien trahir) : essayer un talent
 * ou un objet du sac. Rien n'est proposé d'office : c'est aux joueurs d'y penser, ces deux boutons le rappellent.
 */
export function TryActions({ onTalents, onBag }: { onTalents: () => void; onBag: () => void }) {
	return (
		<div className="try-actions">
			<button type="button" className="choice choice--try" onClick={onTalents}>
				<GameIcon name="talent" className="choice__icon" />
				<span className="choice__body">
					<span className="choice__label">Essayer un talent</span>
					<span className="choice__sub">Un héros a peut-être un don utile ici</span>
				</span>
			</button>
			<button type="button" className="choice choice--try" onClick={onBag}>
				<GameIcon name="bag" className="choice__icon" />
				<span className="choice__body">
					<span className="choice__label">Utiliser un objet du sac</span>
					<span className="choice__sub">Corde, pain, briquet… à vous d’y penser</span>
				</span>
			</button>
		</div>
	);
}

/* ------------------------------------------------------------------ */
/* Les talents : une popin, un talent par héros                        */
/* ------------------------------------------------------------------ */

export function TalentPopin({
	party,
	media,
	onClose,
	onTalent,
}: {
	party: Character[];
	media: MediaMap;
	onClose: () => void;
	/** Absent : la popin montre juste les talents, sans rien tenter. */
	onTalent?: (heroId: string) => void;
}) {
	return (
		<Popin title={onTalent ? 'Essayer un talent' : 'Les talents du groupe'} onClose={onClose} className="talentpop">
			<p className="talentpop__intro">
				{onTalent
					? 'Chaque héros a un don hors du commun. Lequel pourrait changer quelque chose ici ?'
					: 'Chaque héros a un don hors du commun. Pour en essayer un, choisis « Essayer un talent » sous les choix.'}
			</p>
			<ul className="talentpop__list">
				{party.map((hero) => {
					const talent = TALENTS[hero.classId];
					const content = (
						<>
							<HeroPortrait className="talentpop__portrait" character={hero} media={media} />
							<span className="talentpop__name">
								{hero.name} · {talent.name}
							</span>
							<span className="talentpop__text">{talent.text}</span>
						</>
					);
					return (
						<li key={hero.id}>
							{onTalent ? (
								<button
									type="button"
									className="talentpop__pick"
									onClick={() => {
										onClose();
										onTalent(hero.id);
									}}
								>
									{content}
								</button>
							) : (
								<div className="talentpop__pick talentpop__pick--view">{content}</div>
							)}
						</li>
					);
				})}
			</ul>
		</Popin>
	);
}

/* ------------------------------------------------------------------ */
/* Le sac : une popin, un vrai sac dessiné, les objets dedans          */
/* ------------------------------------------------------------------ */

export function BagPopin({
	campaign,
	state,
	party,
	onClose,
	onTry,
	onUse,
}: {
	campaign: Campaign;
	state: GameState;
	party: Character[];
	onClose: () => void;
	/** Essayer l'objet ici, dans la scène (la corde au puits). Absent : le sac s'ouvre juste pour voir ce qu'il contient. */
	onTry?: (itemId: string) => void;
	/** Boire, manger, soigner : l'effet propre de l'objet, sur un héros ou tout le groupe. */
	onUse: (itemId: string, targetId?: string) => void;
}) {
	const items = Object.entries(state.bag).filter(([id, n]) => n > 0 && campaign.items[id]);
	const [selected, setSelected] = useState<string | null>(items[0]?.[0] ?? null);
	const [targeting, setTargeting] = useState(false);
	const item = selected && state.bag[selected] ? campaign.items[selected] : undefined;

	const pick = (id: string) => {
		setSelected(id);
		setTargeting(false);
	};

	return (
		<Popin
			title={onTry ? 'Utiliser un objet du sac' : 'Le sac du groupe'}
			onClose={onClose}
			className="bagpop"
			aside={<span className="bagpop__purse">🪙 {state.gold} pièce{state.gold > 1 ? 's' : ''}</span>}
		>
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
												<ItemIcon item={it} />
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
							<ItemIcon item={item} /> {item.name}
						</p>
						<p className="bagpop__detail-text">{item.description}</p>
						<div className="bagpop__actions">
							{onTry ? (
								<button
									type="button"
									className="btn"
									onClick={() => {
										onClose();
										onTry(selected);
									}}
								>
									Utiliser ici
								</button>
							) : null}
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
		</Popin>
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
								<ItemIcon item={item} />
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
