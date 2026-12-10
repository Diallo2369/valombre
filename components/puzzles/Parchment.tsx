'use client';

import { RUNES, SIGILS } from '@/lib/runes';
import { Rune } from './Rune';
import { Sigil } from './Sigil';

/**
 * Le parchemin des veilleurs : l'image d'un parchemin vide (fond transparent), où le jeu écrit les grandes runes
 * et leur sens, puis l'alphabet des veilleurs (une rune par lettre). Écrit par le code, pour que ce soient
 * exactement les runes du jeu.
 */
export function Parchment({ image, className = '', onClose }: { image?: string; className?: string; onClose?: () => void }) {
	return (
		<button
			type="button"
			className={`parchment ${className}`}
			style={image ? { backgroundImage: `url(${image})` } : undefined}
			onClick={onClose}
			aria-label="Le parchemin des veilleurs (toucher pour le ranger)"
			title="Ranger le parchemin"
		>
			<span className="parchment__title">Les runes des veilleurs</span>
			<span className="parchment__sigils">
				{SIGILS.map((s) => (
					<span key={s.id} className="parchment__sigil">
						<Sigil id={s.id} />
						<span>{s.name}</span>
					</span>
				))}
			</span>
			<span className="parchment__rule" aria-hidden="true" />
			<span className="parchment__title parchment__title--small">L’alphabet</span>
			<span className="parchment__alphabet">
				{Object.keys(RUNES).map((l) => (
					<span key={l} className="parchment__letter">
						<Rune letter={l} />
						<span>{l.toUpperCase()}</span>
					</span>
				))}
			</span>
		</button>
	);
}
