import type { StunKind } from '@/engine/types';

/** L'icône de chaque état qui fait passer son tour. */
export const STUN_ICON = { assomme: '💫', piege: '🧊', folie: '🌀' } as const;
/** L'état en mots (pour les lecteurs d'écran et la bulle d'info). */
export const STUN_LABEL = { assomme: 'sonnée', piege: 'prise dans la glace', folie: 'folle' } as const;

/**
 * Les états qui durent, dessinés sur le jeton tant qu'ils sont là : on voit tout de suite qui est gelé (piège glacé),
 * sonné, fou ou empoisonné. Un petit badge dit combien de tours il reste ; 🔮 marque une créature qui résiste aux sorts,
 * 📣 une créature provoquée par le guerrier.
 */
export function TokenStatus({ stun, turns = 0, poison = 0, resist = 0, taunt = false }: { stun?: StunKind; turns?: number; poison?: number; resist?: number; taunt?: boolean }) {
	if (!stun && !poison && !resist && !taunt) return null;
	return (
		<>
			{stun === 'piege' ? (
				<span className="status-ice" aria-hidden="true">
					<span className="status-ice__shine" />
					<span className="status-ice__crack" />
					<span className="status-ice__frost" />
				</span>
			) : null}
			{stun === 'assomme' ? (
				<span className="status-dizzy" aria-hidden="true">
					<span>★</span>
					<span>★</span>
					<span>★</span>
				</span>
			) : null}
			{stun === 'folie' ? (
				<span className="status-madness" aria-hidden="true">
					<span className="status-madness__spiral" />
					<span className="status-madness__q">?</span>
					<span className="status-madness__q">!</span>
					<span className="status-madness__q">?</span>
				</span>
			) : null}
			{poison ? (
				<span className="status-poison" aria-hidden="true">
					<span />
					<span />
					<span />
					<span />
				</span>
			) : null}
			{stun && turns > 0 ? (
				<span className={`status-turns status-turns--${stun}`} aria-hidden="true">
					{STUN_ICON[stun]} {turns}
				</span>
			) : null}
			{resist || taunt ? (
				<span className="status-tags" aria-hidden="true">
					{taunt ? <span>📣</span> : null}
					{resist ? <span>🔮{resist > 1 ? resist : ''}</span> : null}
				</span>
			) : null}
		</>
	);
}
