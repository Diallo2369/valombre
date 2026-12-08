'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Une popin de l'écran de jeu (sac, journal) : centrée, en verre dépoli, un titre, un ✕.
 * Elle prend le focus en s'ouvrant, se ferme avec Échap ou un clic à côté, et rend le focus en se fermant.
 */
export function Popin({
	title,
	onClose,
	className = '',
	aside,
	children,
}: {
	title: string;
	onClose: () => void;
	className?: string;
	/** Ce qui se place dans l'en-tête, entre le titre et le ✕ (la bourse, des onglets…). */
	aside?: ReactNode;
	children: ReactNode;
}) {
	const ref = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const previous = document.activeElement as HTMLElement | null;
		ref.current?.querySelector<HTMLElement>('button')?.focus();
		const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
		window.addEventListener('keydown', onKey);
		return () => {
			window.removeEventListener('keydown', onKey);
			if (previous?.isConnected) previous.focus();
		};
	}, [onClose]);

	return (
		<div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()} role="presentation">
			<div className={`popin ${className}`} role="dialog" aria-modal="true" aria-labelledby="popin-title" ref={ref}>
				<header className="popin__head">
					<h2 id="popin-title" className="popin__title">
						{title}
					</h2>
					{aside}
					<button type="button" className="panel-close panel-close--inline" onClick={onClose} aria-label="Fermer" title="Fermer">
						✕
					</button>
				</header>
				{children}
			</div>
		</div>
	);
}
