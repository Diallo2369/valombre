'use client';

import { className } from '@/engine/rules';
import type { Character } from '@/engine/types';
import type { MediaMap } from '@/lib/media-types';
import { HeroPortrait } from './HeroPortrait';

interface Props {
	party: Character[];
	media: MediaMap;
	onOpenSheet: (id: string) => void;
}

/** Les héros, à gauche de l'écran : portrait, nom, PV, classe. Toucher un héros ouvre sa fiche. */
export function PartyPanel({ party, media, onOpenSheet }: Props) {
	return (
		<ul className="party" aria-label="Le groupe">
			{party.map((c) => {
				const ratio = c.pvMax ? c.pv / c.pvMax : 0;
				return (
					<li key={c.id} className={`party__hero${c.pv === 0 ? ' is-down' : ''}${ratio < 0.5 ? ' is-hurt' : ''}`}>
						<button type="button" className="party__main" onClick={() => onOpenSheet(c.id)} aria-label={`Fiche de ${c.name} : ${c.pv} PV sur ${c.pvMax}`}>
							<HeroPortrait className="party__portrait" character={c} media={media} />
							<span className="party__text">
								<span className="party__name">{c.name}</span>
								<span className="party__row">
									<span className="party__pv" aria-hidden="true">
										<span className="party__pv-bar" style={{ width: `${Math.round(ratio * 100)}%` }} />
									</span>
									<span className="party__class">{className(c)}</span>
								</span>
							</span>
						</button>
					</li>
				);
			})}
		</ul>
	);
}
