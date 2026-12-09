import type { Item } from '@/engine/types';
import { GameIcon, isIconName } from './GameIcon';

/**
 * L'icône d'un objet : son image si elle existe, sinon son icône au trait (`icon` est alors un nom de GameIcon),
 * sinon son ancien symbole (en attendant que tous les objets aient leur icône).
 */
export function ItemIcon({ item, media, className = '' }: { item: Item; media?: Record<string, string>; className?: string }) {
	if (item.image && media?.[item.image]) return <img className={`item-icon item-icon--img ${className}`} src={media[item.image]} alt="" />;
	if (isIconName(item.icon)) return <GameIcon name={item.icon} className={`item-icon ${className}`} />;
	return (
		<span className={`item-icon ${className}`} aria-hidden="true">
			{item.icon ?? '📦'}
		</span>
	);
}
