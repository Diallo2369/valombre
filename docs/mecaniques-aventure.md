# Mécaniques d'aventure (moins linéaire, façon escape game)

Décidé le 2026-12-08. Le but : que les **idées des enfants** comptent, pas seulement le bon bouton.

## Règles validées

- Les objets ne s'affichent **jamais** en choix tout prêt : il faut penser à les utiliser
  (bouton « 🎒 Utiliser un objet »). Au bout de quelques essais ratés, un **indice de secours**
  arrive (une réplique `if: [{ tries: 2 }]`).
- On peut être bloqué par l'argent, mais on peut **toujours** regagner de l'or au tableau des
  missions de l'auberge.
- Réécrire la campagne 1 crée de nouvelles répliques à enregistrer : c'est accepté.

## Les mécaniques

| Mécanique | Dans une scène | Côté joueur |
|---|---|---|
| Sac de départ | `campaign.startItems` | Le groupe commence avec corde, briquet, craie… |
| Utiliser un objet | `scene.uses[objet]` | Bouton 🎒 : on choisit un objet du sac. Sans usage ici : une phrase drôle, et un essai de plus |
| Talents de classe | `scene.talents[classe]` | Bouton ✋ : on choisit un héros. Barde l'oreille, Rôdeur l'œil, Mage la magie, Guerrier la force, Cœur-sauvage les bêtes et l'escalade |
| Indice de secours | `{ tries: n }` dans une condition | Après n essais ratés (ou n retours dans la scène) |
| Échoppe | `scene.shop` | Des objets à acheter ; parfois indispensables |
| Tableau des missions | `scene.board` + `choice.reward` | Les choix s'affichent en papiers épinglés, avec leur récompense |
| Indices | `campaign.clues`, effet `{ clue }`, condition `{ clue }` | Page « Indices » du journal ; ouvrent des sujets de conversation ailleurs |
| Fouille | `scene.search` | Une illustration, des endroits à cliquer ; certains n'apparaissent qu'avec un talent ou la lumière |
| Mini-jeu aidé | `puzzle.slowIf` | Le talent du barde ralentit les sons et les fait briller |

Une action réussie (`Act`) : `text` lu à voix haute, `effects`, `to` (sinon on reste dans la
scène, qui se relit avec ses nouvelles répliques). Par défaut elle ne marche qu'une fois
(`again: true` pour la répéter). `consume: true` fait perdre l'objet.

## Étapes

1. Moteur, validateur, voix, écran — **fait** (2026-12-08) : boutons 🎒 / ✋ sous les choix, fouille
   (`components/AdventureTools.tsx`), échoppe, tableau en papiers épinglés, page « Indices » du journal, `slowIf`.
2. Réécrire la campagne 1 avec ces mécaniques : puits et corde, échoppe, tableau des missions,
   cloches avec le barde, une pièce à fouiller, des indices qui ouvrent des dialogues, des choses
   qu'on peut rater.
3. Reprendre la campagne 2.
