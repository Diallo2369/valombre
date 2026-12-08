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
	/** Un contenu qui défile (popin haute) : il va dans un bloc à part, qui porte cette classe. */
	bodyClassName?: string;
}

/**
 * Une popin de l'écran de jeu : du verre dépoli cerclé d'un liseré doré, et un ✕ rond pour fermer (s'il y a `onClose`).
 * Même allure que les choix et les boutons posés sur l'image.
 */
export const GlassPanel = forwardRef<HTMLDivElement, Props>(function GlassPanel({ className = '', children, onClose, closeLabel = 'Fermer', role, modal, labelledBy, describedBy, style, bodyClassName }, ref) {
	return (
		<div ref={ref} className={`glass-panel ${className}`} role={role} aria-modal={modal} aria-labelledby={labelledBy} aria-describedby={describedBy} style={style}>
			{bodyClassName ? <div className={bodyClassName}>{children}</div> : children}
			{onClose ? (
				<button type="button" className="panel-close" onClick={onClose} aria-label={closeLabel} title={closeLabel}>
					✕
				</button>
			) : null}
		</div>
	);
});
