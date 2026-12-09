'use client';

import type { PuzzleDef } from '@/engine/types';
import { DecodeBoard } from './DecodeBoard';
import { DotsBoard } from './DotsBoard';
import { MemoryBoard } from './MemoryBoard';
import { OrderBoard } from './OrderBoard';
import { PathBoard } from './PathBoard';
import type { BoardProps } from './PuzzleShell';
import { TaquinBoard } from './TaquinBoard';

/** Le plateau du mini-jeu, selon son module. */
export function PuzzleView(props: BoardProps<PuzzleDef>) {
	const pz = props.puzzle;
	switch (pz.kind) {
		case 'taquin':
			return <TaquinBoard {...props} puzzle={pz} />;
		case 'memory':
			return <MemoryBoard {...props} puzzle={pz} />;
		case 'decode':
			return <DecodeBoard {...props} puzzle={pz} />;
		case 'chemin':
			return <PathBoard {...props} puzzle={pz} />;
		case 'points':
			return <DotsBoard {...props} puzzle={pz} />;
		default:
			return <OrderBoard {...props} puzzle={pz} />;
	}
}
