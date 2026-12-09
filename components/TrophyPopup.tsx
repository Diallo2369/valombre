'use client';

import { useEffect, useRef } from 'react';
import type { Item } from '@/engine/types';
import type { MediaMap } from '@/lib/media-types';
import { MediaView } from './MediaView';
import { GameIcon, isIconName } from './GameIcon';
import { GlassPanel } from './GlassPanel';

/**
 * Un objet qui compte vraiment : il surgit en grand au milieu de l'écran, comme un trophée gagné
 * (médaillon doré, rayons de lumière), puis on le range dans le sac d'un geste.
 */
export function TrophyPopup({ item, media, onClose }: { item: Item; media: MediaMap; onClose: () => void }) {
	const button = useRef<HTMLButtonElement>(null);
	// La fonction de fermeture change à chaque rendu de l'écran de jeu : on garde la dernière, sans relancer l'effet.
	const close = useRef(onClose);
	close.current = onClose;
	useEffect(() => {
		const previous = document.activeElement as HTMLElement | null;
		button.current?.focus();
		const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current();
		window.addEventListener('keydown', onKey);
		return () => {
			window.removeEventListener('keydown', onKey);
			if (previous?.isConnected) previous.focus();
		};
	}, []);
	return (
		<div className="trophy" role="dialog" aria-modal="true" aria-labelledby="trophy-title" aria-describedby="trophy-text">
			<GlassPanel className="trophy__card">
				{/* Les rayons tournent dans le cadre, sans en déborder. */}
				<span className="trophy__glow" aria-hidden="true">
					<span className="trophy__rays" />
				</span>
				<p className="trophy__eyebrow">Objet trouvé !</p>
				<div className="trophy__medal" aria-hidden="true">
					{item.image && media[item.image] ? <MediaView className="trophy__img" media={media} image={item.image} alt="" /> : <span className="trophy__icon">{isIconName(item.icon) ? <GameIcon name={item.icon} /> : (item.icon ?? '✨')}</span>}
				</div>
				<h2 id="trophy-title" className="trophy__name">
					{item.name}
				</h2>
				<p id="trophy-text" className="trophy__text">
					{item.description}
				</p>
				<button ref={button} type="button" className="btn" onClick={onClose}>
					🎒 Ranger dans le sac
				</button>
			</GlassPanel>
		</div>
	);
}
