/**
 * Les icônes de l'écran de jeu : un trait fin, à la couleur du texte (currentColor), pour remplacer les emojis
 * (trop criards par-dessus les illustrations). Toujours décoratives : le bouton porte son propre libellé.
 */
const PATHS = {
	print: (
		<>
			<path d="M7 9V4h10v5" />
			<rect x="3.5" y="9" width="17" height="8" rx="2" />
			<path d="M7 14h10v6H7z" />
		</>
	),
	sound: (
		<>
			<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" />
			<path d="M15.5 9.5a3.5 3.5 0 0 1 0 5" />
			<path d="M18 7a7 7 0 0 1 0 10" />
		</>
	),
	mute: (
		<>
			<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" />
			<path d="M16 10l4 4M20 10l-4 4" />
		</>
	),
	settings: (
		<>
			<circle cx="12" cy="12" r="3" />
			<circle cx="12" cy="12" r="7" />
			<path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
		</>
	),
	target: (
		<>
			<circle cx="12" cy="12" r="8.5" />
			<circle cx="12" cy="12" r="4.5" />
			<circle cx="12" cy="12" r="1" fill="currentColor" />
		</>
	),
	talent: (
		<>
			<path d="M11 3.5l1.9 5.1 5.1 1.9-5.1 1.9L11 17.5l-1.9-5.1L4 10.5l5.1-1.9z" />
			<path d="M18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" />
		</>
	),
	bag: (
		<>
			<path d="M8.5 9.5V7a3.5 3.5 0 0 1 7 0v2.5" />
			<path d="M4.5 9.5h15l-1.2 9.6a2 2 0 0 1-2 1.9H7.7a2 2 0 0 1-2-1.9z" />
			<path d="M10 13.5h4" />
		</>
	),
	journal: (
		<>
			<path d="M3 5.5c3-1.2 6-1 9 1 3-2 6-2.2 9-1V19c-3-1.2-6-1-9 1-3-2-6-2.2-9-1z" />
			<path d="M12 6.5V20" />
		</>
	),
	back: <path d="M14.5 6l-6 6 6 6" />,
	play: <path d="M8 5.5v13l10-6.5z" />,
	pause: <path d="M8.5 5.5v13M15.5 5.5v13" />,
	next: (
		<>
			<path d="M6 6v12l8.5-6z" />
			<path d="M17.5 6v12" />
		</>
	),
	skip: (
		<>
			<path d="M4.5 6v12l7-6z" />
			<path d="M12.5 6v12l7-6z" />
		</>
	),
} as const;

export type IconName = keyof typeof PATHS;

export function GameIcon({ name, className }: { name: IconName; className?: string }) {
	return (
		<svg
			className={['game-icon', className].filter(Boolean).join(' ')}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.6"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			focusable="false"
		>
			{PATHS[name]}
		</svg>
	);
}
