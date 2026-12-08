'use client';

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { GlassPanel } from './GlassPanel';

/**
 * Une étape de tutoriel : un projecteur éclaire l'élément `[data-tuto="focus"]` (le reste s'assombrit),
 * une bulle explique, toujours entière dans l'écran. Sans élément à éclairer, la bulle est au centre.
 * Partagée par le tutoriel du combat et celui de l'aventure.
 */
export function TutorialBubble({
	focus,
	stepKey,
	index,
	total,
	title,
	body,
	actions,
}: {
	focus: string | null;
	/** Change à chaque étape : le projecteur se recale, le bouton principal prend le focus. */
	stepKey: string;
	index: number;
	total: number;
	title: string;
	body: ReactNode;
	actions: ReactNode;
}) {
	const [rect, setRect] = useState<DOMRect | null>(null);
	/** Hauteur réelle de la bulle (elle dépend du texte et de la largeur) : pour la garder dans l'écran. */
	const [bubbleH, setBubbleH] = useState(240);
	const bubble = useRef<HTMLDivElement>(null);

	// Le projecteur suit l'élément éclairé (la mise en page bouge : on la relit à chaque image).
	useLayoutEffect(() => {
		let raf = 0;
		const read = () => {
			const el = focus ? document.querySelector<HTMLElement>(`[data-tuto="${focus}"]`) : null;
			const r = el?.getBoundingClientRect() ?? null;
			setRect((old) => (old && r && old.x === r.x && old.y === r.y && old.width === r.width && old.height === r.height ? old : r));
			const h = bubble.current?.offsetHeight;
			if (h) setBubbleH((old) => (old === h ? old : h));
			raf = requestAnimationFrame(read);
		};
		read();
		return () => cancelAnimationFrame(raf);
	}, [focus, stepKey]);

	// Une étape avec un bouton : il prend le focus.
	useEffect(() => {
		bubble.current?.querySelector<HTMLButtonElement>('.tuto__next')?.focus();
	}, [stepKey]);

	// La bulle : sous l'élément éclairé s'il y a la place, sinon au-dessus, sinon posée sur le bas de l'élément.
	const pad = 10;
	const gap = 16;
	const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
	const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
	const w = Math.min(400, vw - 2 * gap);
	const h = Math.min(bubbleH, vh - 2 * gap);
	let style: React.CSSProperties = { width: w, left: (vw - w) / 2, top: Math.max(gap, (vh - h) / 2) };
	if (rect) {
		const left = Math.max(gap, Math.min(vw - w - gap, rect.left + rect.width / 2 - w / 2));
		const below = rect.bottom + pad + gap;
		const above = rect.top - pad - gap - h;
		const top = below + h <= vh - gap ? below : above >= gap ? above : Math.min(vh - gap - h, Math.max(gap, rect.bottom - h - gap));
		style = { width: w, left, top };
	}
	style.maxHeight = vh - 2 * gap;

	return createPortal(
		<div className="tuto" aria-live="polite">
			<div
				className={`tuto__spot${rect ? '' : ' is-full'}`}
				style={rect ? { left: rect.left - pad, top: rect.top - pad, width: rect.width + 2 * pad, height: rect.height + 2 * pad } : undefined}
				aria-hidden="true"
			/>
			<GlassPanel ref={bubble} className="tuto__bubble card" role="dialog" modal={false} labelledBy="tuto-title" style={style} bodyClassName="tuto__scroll">
				<p className="tuto__step" aria-hidden="true">
					Tutoriel · {index + 1}/{total}
				</p>
				<h2 id="tuto-title" className="tuto__title">
					{title}
				</h2>
				<p className="tuto__body">{body}</p>
				<div className="tuto__actions">{actions}</div>
			</GlassPanel>
		</div>,
		document.body,
	);
}
