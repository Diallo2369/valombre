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
	// La carte de la zone, et ce qu'on y pose : un lieu (une porte), un objet à examiner (un œil), une sortie (une flèche).
	map: (
		<>
			<path d="M3.5 6.5l5-2 7 2.5 5-2v13l-5 2-7-2.5-5 2z" />
			<path d="M8.5 4.5v13M15.5 7v13" />
		</>
	),
	door: (
		<>
			<path d="M6.5 20.5V5a1.5 1.5 0 0 1 1.5-1.5h8A1.5 1.5 0 0 1 17.5 5v15.5" />
			<path d="M4 20.5h16" />
			<circle cx="14.5" cy="12.5" r=".9" fill="currentColor" />
		</>
	),
	look: (
		<>
			<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
			<circle cx="12" cy="12" r="3" />
		</>
	),
	exit: (
		<>
			<path d="M4.5 12h13" />
			<path d="M13 7l5 5-5 5" />
		</>
	),
	// Les commandes de lecture : des formes pleines, centrées à l'œil (un triangle se cale un peu à droite).
	play: <path d="M9 6.2v11.6a.8.8 0 0 0 1.2.7l9-5.8a.8.8 0 0 0 0-1.4l-9-5.8a.8.8 0 0 0-1.2.7z" fill="currentColor" />,
	pause: (
		<>
			<rect x="7" y="5.5" width="3.5" height="13" rx="1" fill="currentColor" />
			<rect x="13.5" y="5.5" width="3.5" height="13" rx="1" fill="currentColor" />
		</>
	),
	next: (
		<>
			<path d="M6.5 6.8v10.4a.8.8 0 0 0 1.2.7l7.6-5.2a.8.8 0 0 0 0-1.4L7.7 6.1a.8.8 0 0 0-1.2.7z" fill="currentColor" />
			<rect x="16" y="6" width="2.5" height="12" rx="1" fill="currentColor" />
		</>
	),
	chevron: <path d="M6 9.5l6 6 6-6" strokeWidth="2" />,
	// Relire depuis le début : une flèche qui tourne et revient.
	replay: (
		<>
			<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" strokeWidth="2" />
			<path d="M4 4.5v4h4" strokeWidth="2" />
		</>
	),
	// Tout afficher : des lignes de texte, et une flèche qui descend jusqu'en bas.
	shrink: (
		<>
			<path d="M20 4l-6 6M4 20l6-6" />
			<path d="M14 5v5h5M10 19v-5H5" />
		</>
	),
	expand: (
		<>
			<path d="M14 4h6v6M10 20H4v-6" />
			<path d="M20 4l-6.5 6.5M4 20l6.5-6.5" />
		</>
	),
	showAll: (
		<>
			<path d="M4 6h11M4 11h11M4 16h7" strokeWidth="2" />
			<path d="M19 6v12M16 15l3 3 3-3" strokeWidth="2" />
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
