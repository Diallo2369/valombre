'use client';

import { forwardRef, type CSSProperties, type ReactNode } from 'react';

interface Props {
	className?: string;
	children: ReactNode;
	onClose?: () => void;
	closeLabel?: string;
	role?: string;
	modal?: boolean;
	labelledBy?: string;
	describedBy?: string;
	style?: CSSProperties;
	/**
	 * Un contenu qui défile (popin haute) : il va dans un bloc à part, qui porte cette classe,
	 * pour que le défilement ne coupe pas les rondins qui dépassent du cadre.
	 */
	bodyClassName?: string;
}

/**
 * Une popin façon cabane : quatre rondins de bois, un peu de travers et qui dépassent aux coins,
 * cloués autour du contenu, et un gros bouton ✕ rouge cerclé de noir pour fermer (s'il y a `onClose`).
 * Le fond (feutre, parchemin…) vient de la classe donnée par l'appelant.
 */
export const WoodPanel = forwardRef<HTMLDivElement, Props>(function WoodPanel({ className = '', children, onClose, closeLabel = 'Fermer', role, modal, labelledBy, describedBy, style, bodyClassName }, ref) {
	return (
		<div ref={ref} className={`wood-panel ${className}`} role={role} aria-modal={modal} aria-labelledby={labelledBy} aria-describedby={describedBy} style={style}>
			<span className="wood-panel__logs" aria-hidden="true">
				<span className="wood-log wood-log--top" />
				<span className="wood-log wood-log--bottom" />
				<span className="wood-log wood-log--left" />
				<span className="wood-log wood-log--right" />
			</span>
			{bodyClassName ? <div className={bodyClassName}>{children}</div> : children}
			{onClose ? (
				<button type="button" className="wood-close" onClick={onClose} aria-label={closeLabel} title={closeLabel}>
					✕
				</button>
			) : null}
		</div>
	);
});
