'use client';

import { useState } from 'react';
import { currentGoal, evalAll, questSteps, type StepView } from '@/engine/engine';
import type { Campaign, Game, Quest, QuestStatus } from '@/engine/types';
import { GameIcon } from './GameIcon';
import { Popin } from './Popin';

type Tab = 'quetes' | 'indices' | 'chronique';

/**
 * Le journal de l'aventure, en popin à trois onglets.
 * Quêtes : la liste à gauche (principale, missions, terminées), la quête choisie à droite avec ses étapes cochées ;
 * on ouvre sur la quête de l'objectif du moment. Indices : ce qu'on a appris, et ce que ça ouvre. Chronique : tout ce qui s'est passé.
 * Les étapes disent un but, jamais la solution : on sait quoi faire, on réfléchit au comment.
 */
export function JournalPopin({ campaign, game, onClose }: { campaign: Campaign; game: Game; onClose: () => void }) {
	const { state } = game;
	const goal = currentGoal(campaign, game);
	const known = Object.entries(state.quests)
		.map(([id, status]) => ({ quest: campaign.quests[id], status }))
		.filter((q) => q.quest);
	const isOpen = (q: { quest: Quest; status: QuestStatus }) => q.status === 'active' || Boolean(q.quest.repeatable);
	const groups = [
		{ title: 'Quête principale', items: known.filter((q) => q.quest.kind === 'principale' && q.status === 'active') },
		{ title: 'Missions', items: known.filter((q) => q.quest.kind === 'secondaire' && isOpen(q)) },
		{ title: 'Terminées', items: known.filter((q) => !isOpen(q) && !(q.quest.kind === 'principale' && q.status === 'active')) },
	].filter((g) => g.items.length);
	const clues = (state.clues ?? []).flatMap((id) => (campaign.clues?.[id] ? [{ id, clue: campaign.clues[id] }] : []));

	const [tab, setTab] = useState<Tab>('quetes');
	const [selected, setSelected] = useState(goal?.quest.id ?? known[0]?.quest.id);
	const current = known.find((q) => q.quest.id === selected);

	const tabs: { id: Tab; label: string; count?: number }[] = [
		{ id: 'quetes', label: 'Quêtes', count: known.filter(isOpen).length },
		{ id: 'indices', label: 'Indices', count: clues.length },
		{ id: 'chronique', label: 'Chronique' },
	];

	return (
		<Popin
			title="Journal"
			onClose={onClose}
			className="journal"
			aside={
				<div className="journal__tabs" role="tablist" aria-label="Parties du journal">
					{tabs.map((t) => (
						<button
							key={t.id}
							type="button"
							role="tab"
							id={`journal-tab-${t.id}`}
							aria-selected={tab === t.id}
							aria-controls={`journal-panel-${t.id}`}
							className={`journal__tab${tab === t.id ? ' is-active' : ''}`}
							onClick={() => setTab(t.id)}
						>
							{t.label}
							{t.count ? <span className="journal__tab-count">{t.count}</span> : null}
						</button>
					))}
				</div>
			}
		>
			<div className="journal__body" role="tabpanel" id={`journal-panel-${tab}`} aria-labelledby={`journal-tab-${tab}`}>
				{tab === 'quetes' ? (
					known.length ? (
						<div className="journal__quests">
							<nav className="journal__list" aria-label="Les quêtes">
								{groups.map((g) => (
									<div key={g.title} className="journal__group">
										<p className="journal__group-title">{g.title}</p>
										<ul>
											{g.items.map(({ quest, status }) => {
												const steps = questSteps(game, quest);
												const done = steps.filter((v) => v.done).length;
												return (
													<li key={quest.id}>
														<button
															type="button"
															className={`journal__row is-${status}${quest.id === selected ? ' is-selected' : ''}`}
															aria-pressed={quest.id === selected}
															onClick={() => setSelected(quest.id)}
														>
															<span className="journal__row-title">{quest.title}</span>
															{status === 'active' && steps.length ? (
																<span className="journal__row-progress">
																	{done}/{steps.length}
																</span>
															) : status === 'done' ? (
																<span className="journal__row-progress" aria-label="terminée">
																	✓
																</span>
															) : null}
														</button>
													</li>
												);
											})}
										</ul>
									</div>
								))}
							</nav>
							{current ? <QuestDetail campaign={campaign} game={game} quest={current.quest} status={current.status} goalStep={goal?.step?.step.text} /> : null}
						</div>
					) : (
						<p className="journal__empty">Pas encore de quête. Parlez aux gens de l’auberge.</p>
					)
				) : tab === 'indices' ? (
					clues.length ? (
						<ul className="journal__clues">
							{clues.map(({ id, clue }) => {
								const followed = clue.then ? evalAll(game, clue.then.done) : false;
								return (
									<li key={id} className="journal__clue">
										<p className="journal__clue-title">{clue.title}</p>
										<p className="journal__clue-text">{clue.text}</p>
										{clue.then ? (
											<p className={`journal__clue-then${followed ? ' is-done' : ''}`}>
												{followed ? '✓ ' : '→ '}
												{clue.then.text}
											</p>
										) : null}
									</li>
								);
							})}
						</ul>
					) : (
						<p className="journal__empty">Aucun indice pour l’instant : parlez aux gens, fouillez, tendez l’oreille.</p>
					)
				) : (
					<ol className="journal__log" reversed>
						{[...state.log]
							.reverse()
							.slice(0, 80)
							.map((e, i) => (
								<li key={i} className={`journal__entry is-${e.kind}`}>
									{e.text}
								</li>
							))}
					</ol>
				)}
			</div>
		</Popin>
	);
}

/** La quête choisie : pour qui, ce que ça rapporte, l'histoire, puis les étapes (celle en cours mise en avant). */
function QuestDetail({ campaign, game, quest, status, goalStep }: { campaign: Campaign; game: Game; quest: Quest; status: QuestStatus; goalStep?: string }) {
	const steps = questSteps(game, quest);
	const giver = quest.giver ? campaign.npcs[quest.giver]?.name : undefined;
	const again = quest.repeatable && status === 'done';
	return (
		<article className="journal__detail" aria-labelledby="journal-quest-title">
			<h3 id="journal-quest-title" className="journal__detail-title">
				{quest.title}
			</h3>
			{giver || quest.reward || again ? (
				<p className="journal__meta">
					{giver ? <span>Pour {giver}</span> : null}
					{quest.reward ? <span>🪙 {quest.reward} pièces</span> : null}
					{again ? <span>Faite : à refaire quand vous voulez</span> : null}
				</p>
			) : null}
			<p className="journal__desc">{quest.description}</p>
			{steps.length && !again ? (
				<ol className="journal__steps">
					{steps.map((view, i) => {
						const now = !view.done && view.step.text === goalStep;
						return (
							<li key={i} className={`journal__step${view.done ? ' is-done' : ''}${now ? ' is-now' : ''}`}>
								<span className="journal__check" aria-hidden="true">
									{view.done ? '✓' : ''}
								</span>
								<span className="visually-hidden">{view.done ? 'Fait : ' : now ? 'En cours : ' : 'À faire : '}</span>
								<span className="journal__step-text">
									{view.step.text}
									<Count view={view} />
								</span>
							</li>
						);
					})}
				</ol>
			) : null}
		</article>
	);
}

/** « 1 / 2 » à côté d'une étape qui compte des indices. */
function Count({ view }: { view?: StepView }) {
	if (!view?.step.count) return null;
	return (
		<span className="journal__count">
			{' '}
			{view.have} / {view.step.count.need}
		</span>
	);
}

/** L'objectif du moment, en haut sous le titre de la scène. Un clic ouvre le journal. */
export function GoalBanner({ campaign, game, onOpen, fresh }: { campaign: Campaign; game: Game; onOpen: () => void; fresh: boolean }) {
	const goal = currentGoal(campaign, game);
	if (!goal) return null;
	return (
		<button
			type="button"
			className={`goal${fresh ? ' is-fresh' : ''}`}
			onClick={onOpen}
			title={`${goal.quest.title} : ouvrir le journal`}
			aria-label={`Objectif, ${goal.quest.title} : ${goal.step?.step.text ?? goal.quest.description}. Ouvrir le journal${fresh ? ' (du nouveau)' : ''}`}
		>
			<GameIcon name="target" className="goal__icon" />
			<span className="goal__step">
				{goal.step?.step.text ?? goal.quest.description}
				<Count view={goal.step} />
			</span>
			{fresh ? <span className="goal__new">Nouveau</span> : null}
		</button>
	);
}
