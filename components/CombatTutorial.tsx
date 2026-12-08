'use client';

import { useEffect, useState } from 'react';
import { TutorialBubble } from './TutorialBubble';

/**
 * Le tutoriel du premier combat (tant qu'il n'a pas été terminé sur le compte, il revient au combat suivant).
 * Un projecteur éclaire ce dont on parle (le reste s'assombrit), une bulle explique. Il est interactif :
 * aux étapes « se déplacer », « choisir une action » et « viser », il attend que le joueur le fasse.
 * Les bulles n'apparaissent qu'entre deux animations, jamais par-dessus un coup.
 */

type Step = 'ordre' | 'actif' | 'deplacer' | 'action' | 'viser' | 'resultat' | 'monstres' | 'fin';

interface Props {
	/** Une animation se joue : on attend. */
	busy: boolean;
	phase: 'hero' | 'intent';
	actorName: string;
	/** Le héros qui joue s'est déjà déplacé ; il a des cases où aller. */
	moved: boolean;
	canMove: boolean;
	/** Une action est choisie (on vise). */
	aiming: boolean;
	/** Numéro de l'étape de jeu (il change à chaque action jouée), et si le héros vient d'agir. */
	seq: number;
	acted: boolean;
	/** Une créature prépare un sort. */
	spellComing: boolean;
	onDone: () => void;
}

const FOCUS: Record<Step, string | null> = {
	ordre: 'ordre',
	actif: 'actif',
	deplacer: 'plateau',
	action: 'actions',
	viser: 'plateau',
	resultat: 'plateau',
	monstres: 'plateau',
	fin: null,
};

export function CombatTutorial(props: Props) {
	const { busy, phase, actorName, moved, canMove, aiming, seq, acted, spellComing, onDone } = props;
	const [step, setStep] = useState<Step>('ordre');
	/** L'étape de jeu quand on a demandé de choisir une action : on attend une action jouée après. */
	const [mark, setMark] = useState(seq);
	const go = (s: Step) => {
		if (s === 'action') setMark(seq);
		setStep(s);
	};

	// Les étapes qui attendent une action du joueur.
	useEffect(() => {
		if ((step === 'action' || step === 'viser') && acted && seq !== mark) go('resultat');
		else if (step === 'deplacer' && (moved || (!canMove && !busy && phase === 'hero'))) go('action');
		else if (step === 'action' && aiming) go('viser');
		else if (step === 'viser' && !aiming && seq === mark) go('action');
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [step, moved, canMove, aiming, acted, seq, busy, phase, mark]);

	// Les bulles n'apparaissent qu'entre deux animations.
	const visible = !busy;

	if (!visible) return null;

	const text: Record<Step, { title: string; body: string; next?: string; stay?: boolean }> = {
		ordre: {
			title: 'Premier combat !',
			body: 'Je vais vous montrer comment on joue. En haut, la frise montre l’ordre de jeu : chacun a lancé un dé (le Cœur-sauvage et le rôdeur, plus vifs, ajoutent 2). Le plus rapide commence, et les monstres jouent à leur place dans la file.',
			next: 'Suivant',
		},
		actif: {
			title: `C’est au tour de ${actorName}`,
			body: 'Le héros qui joue a un jeton qui brille, et sa fiche est ouverte avec ses actions. Pendant son tour, il peut se déplacer, puis faire une action.',
			next: 'Suivant',
		},
		deplacer: {
			title: 'Se déplacer',
			body: 'Les cases vertes sont celles où tu peux aller. Touche une case verte, ou fais glisser ton jeton dessus. Ceux qui se battent au contact doivent être collés à leur cible ; ceux qui tirent ou lancent des sorts peuvent rester loin.',
			stay: true,
		},
		action: {
			title: 'Choisir une action',
			body: 'Voici les actions du héros. Sous chacune, le nombre de dés qu’elle lance. Certaines ne reviennent qu’« 1 tour sur 2 » ou « 1 tour sur 3 ». Une action en rouge ne peut pas servir maintenant (personne à portée : approche-toi). Choisis-en une !',
		},
		viser: {
			title: 'Viser',
			body: 'Les cibles possibles brillent sur le plateau, les autres s’effacent. Touche celle que tu veux. (Tu peux aussi revenir en arrière avec « Choisir une autre action ».)',
		},
		resultat: {
			title: 'Et voilà !',
			body: 'Les dés roulent : chaque face qui porte le dessin de ton action (🏹 pour une flèche, 🪓 pour la hache…) touche, et chaque 🌑 de la créature pare un coup. Ce qui passe fait baisser la barre de vie, avec un gros chiffre : rouge pour les dégâts, vert pour les soins. Chez le mage, un ✨ fait rebondir sa rune sur la créature d’à côté ; chez le barde, il fait apparaître un dé bonus, tout lumineux ! Quand une barre est vide, la créature est vaincue… ou le héros épuisé (personne ne meurt à Valombre).',
			next: 'Suivant',
		},
		monstres: {
			title: 'Le tour des monstres',
			body: `Les monstres attaquent celui qui les énerve le plus : celui qui leur fait mal, qui soigne ou qui les entrave. Ils lancent leurs dés 💀, et le héros visé lance lui-même ses dés de défense : chaque 🛡️ pare un coup. Chaque héros a sa face spéciale : ⭐ le guerrier prépare sa Revanche 💢, 🏹 le rôdeur décoche une flèche, 🔥 le Cœur-sauvage enrage et se soignera en frappant, ✨ le mage pare d’un éclat de magie, 🎵 le barde soigne un compagnon ! Certains monstres préparent un sort : on le voit venir un tour à l’avance${spellComing ? ' (comme maintenant !)' : ''}, et on peut l’immobiliser ou s’écarter de la zone rouge.`,
			next: 'Suivant',
		},
		fin: {
			title: 'À vous de jouer !',
			body: 'Vous savez tout. Bonne chance, et soyez malins : le guerrier encaisse, le barde soigne, et on vise ensemble la même créature !',
			next: 'C’est parti !',
		},
	};
	const t = text[step];
	const order: Step[] = ['ordre', 'actif', 'deplacer', 'action', 'viser', 'resultat', 'monstres', 'fin'];
	const next = () => {
		if (step === 'fin') return onDone();
		go(order[order.indexOf(step) + 1]);
	};

	return (
		<TutorialBubble
			focus={FOCUS[step]}
			stepKey={step}
			index={order.indexOf(step)}
			total={order.length}
			title={t.title}
			body={t.body}
			actions={
				<>
					{t.next ? (
						<button type="button" className="btn tuto__next" onClick={next}>
							{t.next}
						</button>
					) : null}
					{t.stay ? (
						<button type="button" className="btn btn--ghost tuto__next" onClick={() => go('action')}>
							Je reste ici
						</button>
					) : null}
					{step !== 'fin' ? (
						<button type="button" className="btn btn--ghost btn--small tuto__skip" onClick={onDone}>
							Passer le tutoriel
						</button>
					) : null}
				</>
			}
		/>
	);
}
