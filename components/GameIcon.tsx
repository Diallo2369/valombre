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
	undo: (
		<>
			<path d="M9 6.5L4.5 11 9 15.5" strokeWidth="2" />
			<path d="M5 11h9.5a5 5 0 0 1 0 10H11" strokeWidth="2" />
		</>
	),
	check: <path d="M5 12.5l4.5 4.5L19 7.5" strokeWidth="2.2" />,
	close: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" strokeWidth="2" />,
	// Un mystère : le point d'interrogation, tracé à la plume.
	question: (
		<>
			<path d="M8.8 9.2a3.4 3.4 0 1 1 5 3c-1.2.7-1.8 1.4-1.8 2.8" strokeWidth="2" />
			<path d="M12 18.6v.2" strokeWidth="2.6" />
		</>
	),
	flame: <path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2.5-5.5.5 1.5 1.5 2 2.5 2.5C12 8 11.5 5.5 12 3z" />,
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
	/* Les objets d'aide des mini-jeux, et les repères des cartes à tracer. */
	loupe: (
		<>
			<circle cx="10" cy="10" r="6" />
			<path d="M14.5 14.5L20 20" strokeWidth="2.4" />
			<path d="M7 8.5a3.5 3.5 0 0 1 3-2" />
		</>
	),
	mirror: (
		<>
			<ellipse cx="12" cy="9" rx="5.5" ry="6.5" />
			<path d="M12 15.5V21M9 21h6" />
			<path d="M9.5 6.5l2 -1.5M9 9.5l4-3" />
		</>
	),
	lantern: (
		<>
			<path d="M9 5h6M12 2.5V5" />
			<path d="M8 7h8l-1 11H9z" />
			<path d="M7 18h10M12 10.5c1.3 1.2 1.3 3 0 4c-1.3-1-1.3-2.8 0-4z" />
		</>
	),
	scroll: (
		<>
			<path d="M7 4h11a2 2 0 0 1 0 4h-1v10a2 2 0 0 1-2 2H6a2 2 0 0 1 0-4h1z" />
			<path d="M6 16h9M10 9h4M10 12h4" />
		</>
	),
	shard: (
		<>
			<path d="M12 3l6 7-4 11-8-6z" />
			<path d="M12 3l2 7-8 5M14 10l4 0" />
		</>
	),
	horn: (
		<>
			<path d="M4 10l9-5v14l-9-5z" />
			<path d="M13 8.5c3 0 6-1.5 7-3.5v14c-1-2-4-3.5-7-3.5" />
		</>
	),
	musicbox: (
		<>
			<path d="M4 11h16v8H4z" />
			<path d="M4 11l2-5h12l2 5" />
			<path d="M12 6V3M12 3l3 1" />
			<path d="M8 15h1M11.5 15h1M15 15h1" />
		</>
	),
	oak: (
		<>
			<path d="M12 21v-7M12 14l-3-3M12 15l3-2" />
			<path d="M7 12a4 4 0 0 1 1-7a4.5 4.5 0 0 1 8 0a4 4 0 0 1 1 7z" />
			<path d="M13 3l-2 4 2 1-2 3" />
		</>
	),
	stream: (
		<>
			<path d="M3 8c3-2 6 2 9 0s6-2 9 0" />
			<path d="M3 13c3-2 6 2 9 0s6-2 9 0" />
			<path d="M3 18c3-2 6 2 9 0s6-2 9 0" />
		</>
	),
	moss: (
		<>
			<path d="M4 19c1-4 3-6 4-6s1 3 0 6M10 19c1-5 3-8 4-8s1 4 0 8M16 19c.5-3 2-5 3-5s1 2 .5 5" />
			<path d="M3 19.5h18" />
		</>
	),
	rock: (
		<>
			<path d="M3 19l3-7 4-3 4 2 3-2 4 10z" />
			<path d="M10 9l1 5-3 5M14 11l1 8" />
		</>
	),
} as const;

export type IconName = keyof typeof PATHS;

/** Le nom désigne-t-il une icône au trait (et non un caractère) ? */
export function isIconName(name: string | undefined): name is IconName {
	return Boolean(name && name in PATHS);
}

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
