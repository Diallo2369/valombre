'use client';

import type { ChoiceHint } from '@/engine/engine';
import type { Campaign, MapPin, ZoneMap } from '@/engine/types';
import type { MediaMap } from '@/lib/media-types';
import { GameIcon, type IconName } from './GameIcon';
import { MediaView } from './MediaView';

const PIN_ICON: Record<Exclude<MapPin['kind'], 'perso'>, IconName> = { lieu: 'door', objet: 'look', sortie: 'exit' };

/** Le décor de la carte (ou, tant que l'illustration n'existe pas, un fond de brume avec le nom de la zone). */
function MapBackdrop({ map, media }: { map: ZoneMap; media: MediaMap }) {
	return media[map.image] ? (
		<MediaView className="zmap__image" media={media} image={map.image} alt="" />
	) : (
		<div className="zmap__image zmap__image--empty" aria-hidden="true">
			<span>{map.title}</span>
		</div>
	);
}

/**
 * Petite carte, en bas à droite pendant le récit : on voit où l'on est, et un clic ouvre la grande carte.
 */
export function MiniMap({ map, media, here, onOpen }: { map: ZoneMap; media: MediaMap; here?: MapPin; onOpen: () => void }) {
	return (
		<button type="button" className="minimap" onClick={onOpen} aria-label={`Voir la carte : ${map.title}`} title="Voir la carte">
			<MapBackdrop map={map} media={media} />
			{here ? <span className="minimap__here" style={{ left: `${here.x}%`, top: `${here.y}%` }} aria-hidden="true" /> : null}
			<span className="minimap__label">
				<GameIcon name="map" />
				Carte
			</span>
		</button>
	);
}

/**
 * La grande carte : elle prend la place du récit. Chaque pastille est un choix : un personnage à qui parler,
 * un lieu où aller, un objet à examiner, une sortie. Les nouveautés brillent, ce qui est déjà vu pâlit.
 */
export function MapView({
	campaign,
	map,
	media,
	pins,
	hints,
	here,
	onPin,
}: {
	campaign: Campaign;
	map: ZoneMap;
	media: MediaMap;
	pins: MapPin[];
	hints: Map<string, ChoiceHint>;
	/** La pastille du lieu où se trouve le groupe (« Vous êtes ici »). */
	here?: MapPin;
	onPin: (id: string) => void;
}) {
	return (
		<div className="zmap" role="group" aria-label={map.title}>
			<MapBackdrop map={map} media={media} />
			{pins.map((pin) => {
				const npc = pin.npc ? campaign.npcs[pin.npc] : undefined;
				const hint = hints.get(pin.id);
				const isHere = pin.id === here?.id;
				return (
					<button
						key={pin.id}
						type="button"
						className={['zmap__pin', `zmap__pin--${pin.kind}`, hint === 'new' ? 'is-new' : '', hint === 'seen' ? 'is-seen' : '', isHere ? 'is-here' : '']
							.filter(Boolean)
							.join(' ')}
						style={{ left: `${pin.x}%`, top: `${pin.y}%`, ...(npc ? { '--npc': npc.color } : {}) } as React.CSSProperties}
						onClick={() => onPin(pin.id)}
						aria-label={`${pin.label}${isHere ? ' (vous êtes ici)' : ''}${hint === 'new' ? ' (nouveau)' : ''}`}
					>
						<span className="zmap__dot" aria-hidden="true">
							{npc ? (
								npc.portrait && media[npc.portrait] ? (
									<MediaView className="zmap__face" media={media} image={npc.portrait} alt="" />
								) : (
									<span className="zmap__initial">{npc.name.replace(/^(le |la |l’|l')/i, '').charAt(0).toUpperCase()}</span>
								)
							) : (
								<GameIcon name={PIN_ICON[pin.kind === 'perso' ? 'lieu' : pin.kind]} />
							)}
						</span>
						<span className="zmap__label">
							{pin.label}
							{pin.check ? <span className="zmap__die"> · 🎲</span> : null}
						</span>
						{isHere ? <span className="zmap__here">Vous êtes ici</span> : null}
					</button>
				);
			})}
		</div>
	);
}
