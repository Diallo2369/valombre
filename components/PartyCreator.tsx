'use client';

import { useState, useTransition } from 'react';
import { createAdventureAction } from '@/app/actions/game';
import { ABILITIES, CLASSES, CLASS_LIST, STATS, classPortrait, className, makeCharacter, statFromDie } from '@/engine/rules';
import type { Character, ClassId, StatKey, Stats, Gender } from '@/engine/types';
import { newId } from '@/lib/ids';
import type { MediaMap } from '@/lib/media-types';
import { CharacterSheet } from './CharacterSheet';
import { Die, rollWithSuspense } from './Die';
import { HeroPortrait } from './HeroPortrait';
import { MediaView } from './MediaView';
import { PortraitPicker } from './PortraitPicker';

interface Props {
	campaignId: string;
	campaignTitle: string;
	existing: Character[];
	media: MediaMap;
	/** La carte du monde : elle apparaît dès qu'on part à l'aventure (écran de chargement). */
	mapUrl?: string;
}

type Step = 'qui' | 'classe' | 'des' | 'resume';

interface Draft {
	player: string;
	gender: Gender | null;
	name: string;
	classId: ClassId | null;
	rolls: (number | null)[];
	/** Relances déjà utilisées (deux au plus, voir MAX_REROLLS). */
	rerolls: number;
	swap: [StatKey, StatKey] | null;
	/** Image choisie à la place du portrait de classe (data URL, enregistrée au départ de l'aventure). */
	portrait?: string;
}

const EMPTY: Draft = { player: '', gender: null, name: '', classId: null, rolls: STATS.map(() => null), rerolls: 0, swap: null };
/** Un héros par classe : jamais plus de joueurs que de classes. */
const MAX = CLASS_LIST.length;

/**
 * Les compagnons : les classes que personne n'a prises. Le groupe est toujours complet (un héros
 * par classe, comme dans Hero Quest) ; un des joueurs fait jouer chaque compagnon.
 */
/** Le nom du compagnon suit le sexe qu'on lui choisit : c'est la seule chose qu'on choisit. */
const COMPANIONS: Record<ClassId, { names: Record<Gender, string>; gender: Gender }> = {
	guerrier: { names: { f: 'Bertille', m: 'Bertrand' }, gender: 'f' },
	danseur: { names: { f: 'Torva', m: 'Torvald' }, gender: 'm' },
	rodeur: { names: { f: 'Aubine', m: 'Aubin' }, gender: 'm' },
	mage: { names: { f: 'Ombeline', m: 'Ombelin' }, gender: 'f' },
	barde: { names: { f: 'Colette', m: 'Colin' }, gender: 'm' },
};
/** Des compagnons solides, sans éclat : un 4 partout. */
const COMPANION_ROLLS = STATS.map(() => 4);

function makeCompanion(classId: ClassId): Character {
	const { names, gender } = COMPANIONS[classId];
	const name = names[gender];
	const base = Object.fromEntries(STATS.map((s, i) => [s.key, statFromDie(COMPANION_ROLLS[i])])) as Stats;
	return { ...makeCharacter({ id: newId('tmp'), name, player: '', gender, classId, base, rolls: COMPANION_ROLLS }), companion: true };
}
/** À la création, on peut relancer deux dés (un mauvais tirage, ça arrive). */
const MAX_REROLLS = 2;

const NAME_IDEAS = ['Arwel', 'Brune', 'Cassian', 'Doria', 'Elouan', 'Fenna', 'Gwen', 'Hugo le Hardi', 'Isaure', 'Jorik', 'Lune', 'Maël', 'Nell', 'Oriane', 'Perrin', 'Sacha', 'Tanaïs', 'Ysolde'];

function baseFromDraft(d: Draft): Stats | null {
	if (d.rolls.some((r) => r === null)) return null;
	const base = Object.fromEntries(STATS.map((s, i) => [s.key, statFromDie(d.rolls[i] as number)])) as Stats;
	if (d.swap) {
		const [a, b] = d.swap;
		[base[a], base[b]] = [base[b], base[a]];
	}
	return base;
}

function draftToCharacter(d: Draft): Character | null {
	const base = baseFromDraft(d);
	if (!base || !d.classId) return null;
	const c = makeCharacter({ id: newId('tmp'), name: d.name, player: d.player, gender: d.gender ?? undefined, classId: d.classId, base, rolls: d.rolls as number[] });
	return d.portrait ? { ...c, portrait: d.portrait } : c;
}

/** Création du groupe : héros existants à reprendre + nouveaux héros tirés aux dés. */
export function PartyCreator({ campaignId, campaignTitle, existing, media, mapUrl }: Props) {
	const [heroes, setHeroes] = useState<Character[]>([]);
	const [reuse, setReuse] = useState<string[]>([]);
	const [draft, setDraft] = useState<Draft | null>(existing.length ? null : { ...EMPTY });
	const [step, setStep] = useState<Step>('qui');
	const [rolling, setRolling] = useState<number | null>(null);
	const [realDice, setRealDice] = useState(false);
	const [swapPick, setSwapPick] = useState<StatKey | null>(null);
	const [name, setName] = useState('');
	const [error, setError] = useState<string | null>(null);
	const [isPending, startTransition] = useTransition();

	const total = heroes.length + reuse.length;
	const preview = draft ? draftToCharacter(draft) : null;

	/** Les héros des joueurs : ceux qu'on reprend (sauf les compagnons) et les nouveaux. */
	const players = existing.filter((c) => !c.companion);
	const chosen = [...players.filter((c) => reuse.includes(c.id)), ...heroes];
	/** Qui a déjà pris chaque classe. */
	const takenBy = new Map<ClassId, Character>(chosen.map((c) => [c.classId, c]));

	/** Les classes restantes : un compagnon déjà connu (il garde son expérience), sinon un nouveau. */
	const [fresh] = useState(() => Object.fromEntries(CLASS_LIST.map((c) => [c.id, makeCompanion(c.id)])) as Record<ClassId, Character>);
	/** Le sexe choisi pour chaque compagnon (sinon celui qu'il a déjà). */
	const [genders, setGenders] = useState<Partial<Record<ClassId, Gender>>>({});
	/** Le nom qu'on lui donne, si on veut (sinon celui qui va avec son sexe). */
	const [customNames, setCustomNames] = useState<Partial<Record<ClassId, string>>>({});
	const companions = CLASS_LIST.filter((c) => !takenBy.has(c.id)).map((c) => {
		const known = existing.find((e) => e.companion && e.classId === c.id) ?? fresh[c.id];
		const gender = genders[c.id] ?? known.gender ?? COMPANIONS[c.id].gender;
		const fallback = known.companion && known.gender === gender && existing.includes(known) ? known.name : COMPANIONS[c.id].names[gender];
		return { ...known, gender, name: customNames[c.id]?.trim() || fallback };
	});

	const startDraft = () => {
		setDraft({ ...EMPTY });
		setStep('qui');
		setSwapPick(null);
	};

	const rollStat = (i: number) => {
		if (!draft) return;
		setRolling(i);
		rollWithSuspense((v) => {
			setDraft((d) => (d ? { ...d, rolls: d.rolls.map((r, j) => (j === i ? v : r)) } : d));
			setRolling(null);
		}, 800);
	};

	/** Relancer un dé déjà tiré : il compte parmi les deux relances. Avec de vrais dés, on choisit la nouvelle face. */
	const reroll = (i: number) => {
		if (!draft || draft.rerolls >= MAX_REROLLS || rolling !== null) return;
		setDraft((d) => (d ? { ...d, rerolls: d.rerolls + 1, rolls: d.rolls.map((r, j) => (j === i ? null : r)) } : d));
		if (!realDice) rollStat(i);
	};

	const setRoll = (i: number, v: number) => setDraft((d) => (d ? { ...d, rolls: d.rolls.map((r, j) => (j === i ? v : r)) } : d));

	const pickSwap = (key: StatKey) => {
		if (!draft || draft.swap) return;
		if (!swapPick) setSwapPick(key);
		else if (swapPick === key) setSwapPick(null);
		else {
			setDraft({ ...draft, swap: [swapPick, key] });
			setSwapPick(null);
		}
	};

	const validateHero = () => {
		if (!preview) return;
		setHeroes((h) => [...h, preview]);
		setDraft(null);
	};

	/** Le départ : la carte du monde apparaît tout de suite, et reste jusqu'à l'écran « Commencer l'aventure ». */
	const [leaving, setLeaving] = useState(false);
	const launch = () => {
		setError(null);
		setLeaving(true);
		const team = companions;
		const known = new Set(existing.map((c) => c.id));
		startTransition(async () => {
			const res = await createAdventureAction({
				campaignId,
				name,
				newHeroes: [...heroes, ...team.filter((c) => !known.has(c.id))],
				reuseIds: [...reuse, ...team.filter((c) => known.has(c.id)).map((c) => c.id)],
				genders: Object.fromEntries(team.filter((c) => known.has(c.id)).map((c) => [c.id, c.gender as Gender])),
				names: Object.fromEntries(team.filter((c) => known.has(c.id)).map((c) => [c.id, c.name])),
			});
			if (res?.error) {
				setError(res.error);
				setLeaving(false);
			}
		});
	};

	return (
		<div className="creator">
			{leaving ? <div className="map-cover" style={mapUrl ? ({ '--map': `url(${mapUrl})` } as React.CSSProperties) : undefined} aria-hidden="true" /> : null}
			{/* ---------- Héros déjà existants ---------- */}
			{players.length ? (
				<section className="card creator__block">
					<h2>Reprendre des héros</h2>
					<p>Vos héros gardent leur niveau et leur expérience d’une campagne à l’autre. Chaque classe ne se prend qu’une fois.</p>
					<ul className="creator__reuse">
						{players.map((c) => {
							const on = reuse.includes(c.id);
							const rival = takenBy.get(c.classId);
							return (
								<li key={c.id}>
									<label className={`creator__reuse-item${on ? ' is-on' : ''}`}>
										<input
											type="checkbox"
											checked={on}
											disabled={!on && (total >= MAX || Boolean(rival))}
											onChange={() => setReuse((r) => (on ? r.filter((x) => x !== c.id) : [...r, c.id]))}
										/>
										<HeroPortrait className="creator__mini" character={c} media={media} />
										<span>
											<strong>{c.name}</strong>
											<small>
												{className(c)} · {c.player || '—'} · {c.xp} XP
												{!on && rival ? ` · classe déjà prise par ${rival.name}` : ''}
											</small>
										</span>
									</label>
								</li>
							);
						})}
					</ul>
				</section>
			) : null}

			{/* ---------- Nouveaux héros validés ---------- */}
			{heroes.length ? (
				<section className="creator__done">
					{heroes.map((h, i) => (
						<div key={h.id} className="creator__done-item">
							<CharacterSheet character={h} media={media} />
							<button type="button" className="btn btn--small btn--danger" onClick={() => setHeroes((all) => all.filter((_, j) => j !== i))}>
								Retirer {h.name}
							</button>
						</div>
					))}
				</section>
			) : null}

			{/* ---------- Assistant de création ---------- */}
			{draft ? (
				<section className="card creator__block creator__wizard" aria-labelledby="wizard-title">
					<ol className="creator__steps" aria-label="Étapes">
						{(['qui', 'classe', 'des', 'resume'] as Step[]).map((s, i) => (
							<li key={s} className={s === step ? 'is-current' : ''}>
								{i + 1}. {{ qui: 'Qui joue ?', classe: 'Classe', des: 'Les dés', resume: 'Résumé' }[s]}
							</li>
						))}
					</ol>

					{step === 'qui' ? (
						<>
							<h2 id="wizard-title">Nouveau héros</h2>
							<div className="field">
								<label className="field__label" htmlFor="player">
									Prénom du joueur ou de la joueuse
								</label>
								<input id="player" className="field__input" value={draft.player} onChange={(e) => setDraft({ ...draft, player: e.target.value })} placeholder="Léo, Maman, Papa…" />
							</div>
							<fieldset className="field creator__gender">
								<legend className="field__label">Une héroïne ou un héros ?</legend>
								<div className="creator__gender-options">
									{(
										[
											['f', 'Une héroïne'],
											['m', 'Un héros'],
										] as [Gender, string][]
									).map(([g, label]) => (
										<label key={g} className={`creator__gender-option${draft.gender === g ? ' is-on' : ''}`}>
											<input type="radio" name="gender" value={g} checked={draft.gender === g} onChange={() => setDraft({ ...draft, gender: g })} />
											{label}
										</label>
									))}
								</div>
							</fieldset>
							<div className="field">
								<label className="field__label" htmlFor="heroname">
									Nom du personnage
								</label>
								<input id="heroname" className="field__input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Comment s’appelle ton personnage ?" />
								<button
									type="button"
									className="btn btn--small btn--ghost creator__idea"
									onClick={() => setDraft({ ...draft, name: NAME_IDEAS[Math.floor(Math.random() * NAME_IDEAS.length)] })}
								>
									💡 Une idée de nom
								</button>
							</div>
							<div className="creator__nav">
								<button type="button" className="btn" disabled={!draft.name.trim() || !draft.gender} onClick={() => setStep('classe')}>
									Choisir la classe →
								</button>
							</div>
						</>
					) : null}

					{step === 'classe' ? (
						<>
							<h2 id="wizard-title">Quel genre d’aventurier est {draft.name} ?</h2>
							<div className="classes">
								{CLASS_LIST.map((c) => {
									const rival = takenBy.get(c.id);
									return (
									<button
										key={c.id}
										type="button"
										className={`class-card${draft.classId === c.id ? ' is-on' : ''}${rival ? ' is-taken' : ''}`}
										aria-pressed={draft.classId === c.id}
										disabled={Boolean(rival)}
										onClick={() => setDraft({ ...draft, classId: c.id })}
									>
										<MediaView
											className="class-card__img"
											media={media}
											image={classPortrait({ classId: c.id, gender: draft.gender ?? undefined })}
											alt=""
											placeholder={className({ classId: c.id, gender: draft.gender ?? undefined })}
										/>
										<span className="class-card__name">{className({ classId: c.id, gender: draft.gender ?? undefined })}</span>
										<span className="class-card__tag">{c.tagline}</span>
										<span className="class-card__stat">
											{Object.entries(c.bonus)
												.map(([k, v]) => `+${v} ${STATS.find((s) => s.key === k)?.label}`)
												.join(' · ')}
											{` · ❤️ ${c.pv} PV · 🛡️ ${c.defense} dé${c.defense > 1 ? 's' : ''} de défense`}
										</span>
										<span className="class-card__power">
											<strong>En combat :</strong> {c.abilities.filter((id) => !ABILITIES[id].passive).map((id) => `${ABILITIES[id].icon} ${ABILITIES[id].name}`).join(' · ')}
										</span>
										{rival ? <span className="class-card__taken">Déjà prise par {rival.name}</span> : null}
									</button>
									);
								})}
							</div>
							<div className="creator__nav">
								<button type="button" className="btn btn--ghost" onClick={() => setStep('qui')}>
									← Retour
								</button>
								<button type="button" className="btn" disabled={!draft.classId} onClick={() => setStep('des')}>
									Lancer les dés →
								</button>
							</div>
						</>
					) : null}

					{step === 'des' ? (
						<>
							<h2 id="wizard-title">Les dés de {draft.name}</h2>
							<p>
								Lance un dé pour chaque caractéristique. Plus c’est haut, plus ton héros est doué. Un 1 compte comme un 2 : personne n’est nul en rien !
							</p>
							<label className="settings__check">
								<input type="checkbox" checked={realDice} onChange={(e) => setRealDice(e.target.checked)} />
								<span>On lance un vrai dé</span>
							</label>
							<p className="stat-rolls__rerolls">
								{MAX_REROLLS - draft.rerolls > 0
									? `Un mauvais tirage ? Tu peux relancer ${MAX_REROLLS - draft.rerolls === 2 ? 'deux dés' : 'encore un dé'}.`
									: 'Tu as utilisé tes deux relances.'}
							</p>
							<ul className="stat-rolls">
								{STATS.map((s, i) => {
									const v = draft.rolls[i];
									return (
										<li key={s.key} className="stat-rolls__row">
											<div className="stat-rolls__label">
												<strong>{s.label}</strong>
												<small>{s.hint}</small>
											</div>
											<Die value={v} rolling={rolling === i} size={56} />
											{v === null ? (
												realDice ? (
													<div className="stat-rolls__faces">
														{[1, 2, 3, 4, 5, 6].map((n) => (
															<button key={n} type="button" className="btn btn--small btn--ghost" onClick={() => setRoll(i, n)}>
																{n}
															</button>
														))}
													</div>
												) : (
													<button type="button" className="btn btn--small" disabled={rolling !== null} onClick={() => rollStat(i)}>
														🎲 Lancer
													</button>
												)
											) : (
												<>
													<span className="stat-rolls__value">= {statFromDie(v)}</span>
													{draft.rerolls < MAX_REROLLS ? (
														<button type="button" className="btn btn--small btn--ghost" disabled={rolling !== null} onClick={() => reroll(i)} aria-label={`Relancer le dé de ${s.label}`}>
															↻ Relancer
														</button>
													) : null}
												</>
											)}
										</li>
									);
								})}
							</ul>
							<div className="creator__nav">
								<button type="button" className="btn btn--ghost" onClick={() => setStep('classe')}>
									← Retour
								</button>
								<button type="button" className="btn" disabled={draft.rolls.some((r) => r === null)} onClick={() => setStep('resume')}>
									Voir la fiche →
								</button>
							</div>
						</>
					) : null}

					{step === 'resume' && preview ? (
						<>
							<h2 id="wizard-title">Voici {preview.name} !</h2>
							{!draft.swap ? (
								<div className="swap">
									<p>
										Tu peux <strong>échanger deux caractéristiques</strong>, une seule fois. Touche la première, puis la seconde.
									</p>
									<div className="swap__stats">
										{STATS.map((s) => (
											<button key={s.key} type="button" className={`swap__stat${swapPick === s.key ? ' is-on' : ''}`} onClick={() => pickSwap(s.key)}>
												{s.label} <strong>{baseFromDraft(draft)?.[s.key]}</strong>
												{CLASSES[preview.classId].bonus[s.key] ? <small> (+{CLASSES[preview.classId].bonus[s.key]} de classe)</small> : null}
											</button>
										))}
									</div>
								</div>
							) : (
								<p className="form-success">
									Échange fait : {STATS.find((s) => s.key === draft.swap?.[0])?.label} ⇄ {STATS.find((s) => s.key === draft.swap?.[1])?.label}.{' '}
									<button type="button" className="btn btn--small btn--ghost" onClick={() => setDraft({ ...draft, swap: null })}>
										Annuler l’échange
									</button>
								</p>
							)}
							<div className="creator__portrait">
								<p>
									Le portrait de classe ne te plaît pas ? Tu peux mettre <strong>ton propre dessin ou une photo</strong> : l’image sera recadrée en carré.
								</p>
								<PortraitPicker
									hasCustom={Boolean(draft.portrait)}
									onPick={(portrait) => setDraft((d) => (d ? { ...d, portrait } : d))}
									onReset={() => setDraft((d) => (d ? { ...d, portrait: undefined } : d))}
								/>
							</div>
							<CharacterSheet character={preview} media={media} />
							<div className="creator__nav">
								<button type="button" className="btn btn--ghost" onClick={() => setStep('des')}>
									← Retour
								</button>
								<button type="button" className="btn" onClick={validateHero}>
									✔ Valider {preview.name}
								</button>
							</div>
						</>
					) : null}

					{heroes.length || existing.length ? (
						<button type="button" className="roll__cancel" onClick={() => setDraft(null)}>
							Annuler ce héros
						</button>
					) : null}
				</section>
			) : total < MAX ? (
				<button type="button" className="btn btn--ghost creator__add" onClick={startDraft}>
					＋ Créer un nouveau héros
				</button>
			) : null}

			{/* ---------- Départ ---------- */}
			{/* ---------- Les compagnons : les classes que personne n'a prises ---------- */}
			{!draft && total > 0 && companions.length ? (
				<section className="card creator__block">
					<h2>Vos compagnons</h2>
					<p>
						Le groupe compte toujours un héros de chaque classe. Ceux que personne n’a pris vous accompagnent : choisissez si c’est une héroïne ou un héros, et donnez-leur un nom si vous voulez.
					</p>
					<ul className="creator__companions">
						{companions.map((c) => (
							<li key={c.classId} className="creator__companion">
								<HeroPortrait className="creator__mini" character={c} media={media} />
								<span className="creator__companion-who">
									<input
										className="field__input creator__companion-name"
										value={customNames[c.classId] ?? ''}
										placeholder={c.name}
										aria-label={`Nom du compagnon ${className(c)} (facultatif)`}
										maxLength={40}
										onChange={(e) => setCustomNames((all) => ({ ...all, [c.classId]: e.target.value }))}
									/>
									<small>
										{className(c)}
										{c.xp ? ` · ${c.xp} XP` : ''}
									</small>
								</span>
								<span className="creator__companion-gender" role="group" aria-label={`Sexe de ${c.name}`}>
									{(
										[
											['f', 'Une héroïne'],
											['m', 'Un héros'],
										] as [Gender, string][]
									).map(([g, label]) => (
										<button
											key={g}
											type="button"
											className={`btn btn--small${c.gender === g ? '' : ' btn--ghost'}`}
											aria-pressed={c.gender === g}
											onClick={() => setGenders((all) => ({ ...all, [c.classId]: g }))}
										>
											{label}
										</button>
									))}
								</span>
							</li>
						))}
					</ul>
				</section>
			) : null}

			{!draft && total > 0 ? (
				<section className="card creator__block">
					<h2>Prêts à partir ?</h2>
					<p>
						{total} héros {total > 1 ? 'joués' : 'joué'}
						{companions.length ? ` et ${companions.length} compagnon${companions.length > 1 ? 's' : ''}` : ''}. Donnez un nom à cette aventure pour la retrouver sur le portail.
					</p>
					<div className="field">
						<label className="field__label" htmlFor="advname">
							Nom de l’aventure
						</label>
						<input id="advname" className="field__input" value={name} onChange={(e) => setName(e.target.value)} placeholder={`${campaignTitle} — la famille au complet`} />
					</div>
					{error ? <p className="form-error">{error}</p> : null}
					<button type="button" className="btn" disabled={isPending} onClick={launch}>
						{isPending ? 'Préparation…' : '⚔ Partir à l’aventure'}
					</button>
				</section>
			) : null}
		</div>
	);
}
