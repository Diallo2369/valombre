'use client';

import { currentGoal, evalAll, questSteps, type StepView } from '@/engine/engine';
import type { Campaign, Game, Quest, QuestStatus } from '@/engine/types';
import { GameIcon } from './GameIcon';

/**
 * Le journal de l'aventure : d'abord ce qu'il faut faire MAINTENANT, puis les quêtes et leurs étapes cochées,
 * les missions du tableau, les indices (et ce qu'ils ouvrent), et la chronique tout en bas.
 * Les étapes disent un but, jamais la solution : on sait quoi faire, on réfléchit au comment.
 */
export function JournalContent({ campaign, game }: { campaign: Campaign; game: Game }) {
	const { state } = game;
	const goal = currentGoal(campaign, game);
	const chapter = campaign.chapters.find((c) => c.n === campaign.scenes[state.sceneId]?.chapter);
	const known = Object.entries(state.quests)
		.map(([id, status]) => ({ quest: campaign.quests[id], status }))
		.filter((q) => q.quest);
	const main = known.filter((q) => q.quest.kind === 'principale');
	const side = known.filter((q) => q.quest.kind === 'secondaire' && (q.status === 'active' || q.quest.repeatable));
	const sideDone = known.filter((q) => q.quest.kind === 'secondaire' && q.status !== 'active' && !q.quest.repeatable);
	// Les indices qui comptent pour une étape (« 1 / 2 ») sont des pistes : on les signale.
	const leads = new Set(Object.values(campaign.quests).flatMap((q) => (q.steps ?? []).flatMap((s) => s.count?.clues ?? [])));
	const clues = (state.clues ?? []).flatMap((id) => (campaign.clues?.[id] ? [{ id, clue: campaign.clues[id] }] : []));

	return (
		<div className="journal">
			{chapter ? (
				<p className="journal__chapter">
					Chapitre {chapter.n} — {chapter.title}
				</p>
			) : null}

			<section className="journal__now" aria-labelledby="journal-now">
				<h3 id="journal-now" className="journal__now-label">
					🎯 Maintenant
				</h3>
				{goal ? (
					<>
						<p className="journal__now-goal">
							{goal.step?.step.text ?? goal.quest.description}
							<Count view={goal.step} />
						</p>
						<p className="journal__now-quest">{goal.quest.title}</p>
					</>
				) : (
					<p className="journal__now-goal">Explorez, parlez aux gens : l’aventure vous attend.</p>
				)}
			</section>

			{main.length ? (
				<>
					<h3 className="journal__h">⭐ Quêtes principales</h3>
					<ul className="journal__quests">
						{main.map(({ quest, status }) => (
							<QuestCard key={quest.id} campaign={campaign} game={game} quest={quest} status={status} />
						))}
					</ul>
				</>
			) : null}

			<h3 className="journal__h">📌 Missions et quêtes secondaires</h3>
			{side.length ? (
				<ul className="journal__quests">
					{side.map(({ quest, status }) => (
						<QuestCard key={quest.id} campaign={campaign} game={game} quest={quest} status={status} />
					))}
				</ul>
			) : (
				<p className="journal__empty">Rien en cours. Le tableau des missions de l’auberge a toujours du travail (et ça paie).</p>
			)}
			{sideDone.length ? (
				<details className="journal__fold">
					<summary>Terminées ({sideDone.length})</summary>
					<ul className="journal__quests">
						{sideDone.map(({ quest, status }) => (
							<QuestCard key={quest.id} campaign={campaign} game={game} quest={quest} status={status} />
						))}
					</ul>
				</details>
			) : null}

			{campaign.clues ? (
				<>
					<h3 className="journal__h">🔎 Indices</h3>
					{clues.length ? (
						<ul className="journal__clues">
							{clues.map(({ id, clue }) => {
								const followed = clue.then ? evalAll(game, clue.then.done) : false;
								return (
									<li key={id} className="journal__clue">
										<span className="journal__clue-title">
											{clue.title}
											{leads.has(id) ? <span className="badge badge--ember">piste sur Lisette</span> : null}
										</span>
										<p>{clue.text}</p>
										{clue.then ? (
											<p className={`journal__clue-then${followed ? ' is-done' : ''}`}>
												{followed ? '✔ ' : '→ '}
												{clue.then.text}
											</p>
										) : null}
									</li>
								);
							})}
						</ul>
					) : (
						<p className="journal__empty">Aucun indice pour l’instant : parlez aux gens, fouillez, tendez l’oreille.</p>
					)}
				</>
			) : null}

			<details className="journal__fold">
				<summary>📜 Chronique de l’aventure</summary>
				<ol className="journal__log" reversed>
					{[...state.log]
						.reverse()
						.slice(0, 60)
						.map((e, i) => (
							<li key={i} className={`journal__entry is-${e.kind}`}>
								{e.text}
							</li>
						))}
				</ol>
			</details>
		</div>
	);
}

function QuestCard({ campaign, game, quest, status }: { campaign: Campaign; game: Game; quest: Quest; status: QuestStatus }) {
	const steps = questSteps(game, quest);
	const giver = quest.giver ? campaign.npcs[quest.giver]?.name : undefined;
	const again = quest.repeatable && status === 'done';
	return (
		<li className={`journal__quest is-${again ? 'again' : status}`}>
			<span className="journal__quest-title">
				{status === 'done' && !again ? '✔ ' : status === 'failed' ? '✖ ' : ''}
				{quest.title}
			</span>
			{giver || quest.reward ? (
				<span className="journal__quest-meta">
					{giver ? `Pour ${giver}` : null}
					{giver && quest.reward ? ' · ' : null}
					{quest.reward ? `🪙 ${quest.reward} pièces` : null}
					{again ? ' · faite, à refaire quand vous voulez' : null}
				</span>
			) : null}
			<p>{quest.description}</p>
			{steps.length && !again ? (
				<ol className="journal__steps">
					{steps.map((view, i) => (
						<li key={i} className={view.done ? 'is-done' : undefined}>
							<span className="journal__check" aria-hidden="true">
								{view.done ? '☑' : '☐'}
							</span>
							<span className={view.done ? 'visually-hidden' : undefined}>{view.done ? 'Fait : ' : 'À faire : '}</span>
							{view.step.text}
							<Count view={view} />
						</li>
					))}
				</ol>
			) : null}
		</li>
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
