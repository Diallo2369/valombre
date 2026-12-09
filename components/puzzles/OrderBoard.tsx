'use client';

import { useEffect, useRef, useState } from 'react';
import type { OrderPuzzle } from '@/engine/types';
import { puzzleSounds } from '@/lib/puzzle-sounds';
import { GameIcon } from '../GameIcon';
import { PuzzleShell, type BoardProps } from './PuzzleShell';

/**
 * Module « ordre » : on glisse les pièces dans les cases (ou on touche une pièce, puis une case : au clavier et au doigt),
 * puis on vérifie. Avec des sons, on retrouve une mélodie ; l'aide (ex. l'oreille du barde) ralentit les sons et fait
 * briller les pièces.
 */
export function OrderBoard({ puzzle, tries, lastWrong, helped: slow, onSubmit, onGiveUp, volume, onBag, hasAid = true, onMystery, onTalents }: BoardProps<OrderPuzzle>) {
	/** Sans l'aide, la suite court, folle : elle file trois fois, beaucoup trop vite, sans échos à compter. */
	const rush = !!puzzle.rush && !slow;
	const [rushed, setRushed] = useState(false);
	const [placed, setPlaced] = useState<Record<string, string>>({});
	const [selected, setSelected] = useState<string | null>(null);
	const [drag, setDrag] = useState<{ id: string; x: number; y: number; over: string | null } | null>(null);
	const start = useRef<{ id: string; x: number; y: number; moved: boolean } | null>(null);

	/* ---- Les sons : chaque pièce sonne quand on la touche ou la pose ; on peut écouter et faire sonner. ---- */
	const space = puzzle.space ?? 'temple';
	const hasSound = puzzle.pieces.some((p) => p.sound);
	/** La pièce qui sonne (elle se balance), la case qui sonne (« Faire sonner »), l'écho qu'on écoute. */
	const [ringing, setRinging] = useState<string | null>(null);
	const [ringSlot, setRingSlot] = useState<number | null>(null);
	const [echo, setEcho] = useState<number | null>(null);
	const stopSeq = useRef<(() => void) | null>(null);
	const ringTimer = useRef<number | undefined>(undefined);
	useEffect(() => puzzleSounds().setVolume(volume), [volume]);
	useEffect(() => () => stopSeq.current?.(), []);
	// Un essai raté : deux cloches graves, un peu fausses.
	useEffect(() => {
		if (lastWrong && hasSound) puzzleSounds().play('rate', space);
	}, [lastWrong, tries, hasSound, space]);
	const ding = (pieceId: string) => {
		const sound = puzzle.pieces.find((p) => p.id === pieceId)?.sound;
		if (!sound) return;
		puzzleSounds().play(sound, space);
		setRinging(pieceId);
		window.clearTimeout(ringTimer.current);
		ringTimer.current = window.setTimeout(() => setRinging(null), 900);
	};
	const playSeq = (ids: string[], mark: (i: number | null) => void, fast = false) => {
		stopSeq.current?.();
		setEcho(null);
		setRingSlot(null);
		stopSeq.current = puzzleSounds().sequence(ids, space, mark, slow ? 1.4 : undefined, fast ? 0.12 : undefined);
	};
	/** Ralenti, chaque écho fait briller la pièce qui sonne pareil : on peut suivre à l'oreille et à l'œil. */
	const listen = () => {
		const seq = puzzle.listen?.sequence;
		if (!seq) return;
		if (rush) {
			setRushed(true);
			playSeq([...seq, ...seq, ...seq], () => {}, true);
			return;
		}
		playSeq(seq, (i) => {
			setEcho(i);
			if (slow) setRinging(i === null ? null : (puzzle.pieces.find((p) => p.sound === seq[i])?.id ?? null));
		});
	};
	const ringPlaced = () => {
		const order = puzzle.slots.flatMap((s, si) => (placed[s.id] ? [{ piece: placed[s.id], si }] : []));
		playSeq(
			order.map(({ piece }) => puzzle.pieces.find((p) => p.id === piece)?.sound ?? ''),
			(i) => {
				setRingSlot(i === null ? null : order[i].si);
				setRinging(i === null ? null : order[i].piece);
			},
		);
	};
	const submit = () => {
		const right = puzzle.slots.every((s) => placed[s.id] === puzzle.solution[s.id]);
		if (right && hasSound) puzzleSounds().play('victoire', space);
		onSubmit(placed);
	};

	const inSlot = new Set(Object.values(placed));
	const tray = puzzle.pieces.filter((p) => !inSlot.has(p.id));
	const pieceOf = (id: string) => puzzle.pieces.find((p) => p.id === id);
	const full = puzzle.slots.every((s) => placed[s.id]);

	/** Pose une pièce dans une case (celle qui y était retourne dans la réserve ou prend la place laissée). */
	const put = (pieceId: string, slotId: string) => {
		ding(pieceId);
		setPlaced((cur) => {
			const next = { ...cur };
			const from = Object.keys(next).find((k) => next[k] === pieceId);
			const there = next[slotId];
			if (from) delete next[from];
			if (there && from) next[from] = there;
			next[slotId] = pieceId;
			return next;
		});
		setSelected(null);
	};
	const takeBack = (slotId: string) =>
		setPlaced((cur) => {
			const next = { ...cur };
			delete next[slotId];
			return next;
		});

	const slotUnder = (x: number, y: number) => {
		const el = document.elementsFromPoint(x, y).find((n) => n instanceof HTMLElement && n.dataset.slot);
		return el instanceof HTMLElement ? (el.dataset.slot ?? null) : null;
	};
	const dragProps = (id: string) => ({
		onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
			if (e.button !== 0) return;
			start.current = { id, x: e.clientX, y: e.clientY, moved: false };
			e.currentTarget.setPointerCapture(e.pointerId);
		},
		onPointerMove: (e: React.PointerEvent<HTMLButtonElement>) => {
			const st = start.current;
			if (!st) return;
			if (!st.moved && Math.hypot(e.clientX - st.x, e.clientY - st.y) < 6) return;
			st.moved = true;
			setDrag({ id, x: e.clientX, y: e.clientY, over: slotUnder(e.clientX, e.clientY) });
		},
		onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
			const st = start.current;
			start.current = null;
			setDrag(null);
			if (!st?.moved) return;
			const slot = slotUnder(e.clientX, e.clientY);
			if (slot) put(id, slot);
		},
		onPointerCancel: () => {
			start.current = null;
			setDrag(null);
		},
		// Un toucher sans glisser : on choisit la pièce (puis on touche une case).
		onClick: () => {
			if (start.current?.moved) return;
			if (selected !== id) ding(id);
			setSelected((s) => (s === id ? null : id));
		},
		onDragStart: (e: React.DragEvent) => e.preventDefault(),
	});

	const piece = (id: string, where: 'tray' | 'slot') => {
		const p = pieceOf(id)!;
		return (
			<button
				key={id}
				type="button"
				className={`puzzle__piece${selected === id ? ' is-selected' : ''}${drag?.id === id ? ' is-dragging' : ''}${ringing === id ? ' is-ringing' : ''}`}
				style={drag?.id === id ? ({ '--x': `${drag.x}px`, '--y': `${drag.y}px` } as React.CSSProperties) : undefined}
				aria-pressed={selected === id}
				aria-label={`${p.label}${where === 'slot' ? ' (posée)' : ''}${selected === id ? ', choisie : touche une case' : ''}`}
				{...dragProps(id)}
			>
				{p.icon ? <span className="puzzle__icon" aria-hidden="true">{p.icon}</span> : null}
				<span>{p.label}</span>
			</button>
		);
	};

	return (
		<PuzzleShell
			puzzle={puzzle}
			tries={tries}
			helped={slow}
			onGiveUp={onGiveUp}
			wrong={lastWrong ? <>Pas encore… <strong>{lastWrong.right}</strong> sur {lastWrong.total} {lastWrong.right > 1 ? 'sont' : 'est'} à la bonne place.</> : null}
			actions={
				<>
					{puzzle.ring && hasSound ? (
						<button type="button" className="btn btn--ghost" disabled={!Object.keys(placed).length} onClick={ringPlaced}>
							{puzzle.ring}
						</button>
					) : null}
					<button
						type="button"
						className="btn"
						disabled={!full || rush}
						onClick={submit}
						title={rush ? 'Impossible de suivre : la chanson court bien trop vite.' : undefined}
					>
						Essayer
					</button>
					<button type="button" className="btn btn--ghost" disabled={!Object.keys(placed).length} onClick={() => setPlaced({})}>
						Tout reprendre
					</button>
					{onTalents ? (
						<button type="button" className="btn btn--ghost" onClick={onTalents}>
							Essayer un talent
						</button>
					) : null}
					{onBag && (hasAid || !puzzle.mystery) ? (
						<button type="button" className="btn btn--ghost" onClick={onBag}>
							Regarder dans l’inventaire
						</button>
					) : null}
					{!hasAid && puzzle.mystery ? (
						<button type="button" className="puzzle__mystery" onClick={() => onMystery?.()} aria-label="Un mystère ?" title="Un mystère ?">
							<GameIcon name="question" />
						</button>
					) : null}
				</>
			}
		>
			{slow && !puzzle.help ? <p className="puzzle__slow">Oreille fine : les sons arrivent lentement, et chaque pièce brille quand elle sonne.</p> : null}
			{puzzle.listen ? (
				<div className="puzzle__sound">
					<button type="button" className="btn btn--ghost puzzle__listen" onClick={listen}>
						{puzzle.listen.label}
					</button>
					{/* Les échos qui reviennent : un rond s'allume pour chacun (on compte aussi avec les yeux). */}
					<ol className="puzzle__echoes" aria-label="Les échos">
						{puzzle.listen.sequence.map((_, i) => (
							<li key={i} className={`puzzle__echo${echo === i ? ' is-on' : ''}${echo !== null && i < echo ? ' is-past' : ''}`}>
								<span className="visually-hidden">Écho {i + 1}</span>
							</li>
						))}
					</ol>
				</div>
			) : null}
			{rush && rushed ? <p className="puzzle__wrong">La chanson court, folle, comme un fleuve en crue : impossible de la suivre.</p> : null}
			{hasSound && volume <= 0 ? <p className="puzzle__mute">🔇 Le son est coupé dans les réglages : les indices vous aideront.</p> : null}

			<ol className="puzzle__slots">
				{puzzle.slots.map((s, si) => {
					const there = placed[s.id];
					return (
						<li
							key={s.id}
							className={`puzzle__slot${drag?.over === s.id ? ' is-over' : ''}${there ? ' is-filled' : ''}${ringSlot === si ? ' is-ringing' : ''}`}
							data-slot={s.id}
						>
							<span className="puzzle__slot-label">
								{s.icon ? <span aria-hidden="true">{s.icon} </span> : null}
								{s.label}
							</span>
							{there ? (
								<span className="puzzle__slot-piece">
									{piece(there, 'slot')}
									<button type="button" className="puzzle__out" onClick={() => takeBack(s.id)} aria-label={`Retirer ${pieceOf(there)?.label}`}>
										✕
									</button>
								</span>
							) : (
								<button
									type="button"
									className="puzzle__drop"
									onClick={() => selected && put(selected, s.id)}
									disabled={!selected}
									aria-label={selected ? `Poser ${pieceOf(selected)?.label} ici : ${s.label}` : `Case vide : ${s.label}`}
								>
									{selected ? 'Poser ici' : '…'}
								</button>
							)}
						</li>
					);
				})}
			</ol>

			<div className="puzzle__tray" aria-label="Les pièces à placer">
				{tray.length ? tray.map((p) => piece(p.id, 'tray')) : <p className="puzzle__empty">Toutes les pièces sont posées.</p>}
			</div>

		</PuzzleShell>
	);
}
