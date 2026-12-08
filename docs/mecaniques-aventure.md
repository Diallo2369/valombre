# Mécaniques d'aventure (moins linéaire, façon escape game)

Décidé le 2026-12-08. Le but : que les **idées des enfants** comptent, pas seulement le bon bouton.

## Règles validées

- Les objets ne s'affichent **jamais** en choix tout prêt : il faut penser à les utiliser
  (🎒 Sac, puis « Utiliser ici »). Au bout de quelques essais ratés, un **indice de secours**
  arrive (une réplique `if: [{ tries: 2 }]`).
- On peut être bloqué par l'argent, mais on peut **toujours** regagner de l'or au tableau des
  missions de l'auberge.
- Réécrire la campagne 1 crée de nouvelles répliques à enregistrer : c'est accepté.

## Les mécaniques

| Mécanique | Dans une scène | Côté joueur |
|---|---|---|
| Sac de départ | `campaign.startItems` | Le groupe commence avec corde, briquet, craie… |
| Utiliser un objet | `scene.uses[objet]` | Popin 🎒 Sac : on choisit un objet, puis « Utiliser ici ». Sans usage ici : une phrase drôle, et un essai de plus |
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
2. Réécrire la campagne 1 — **fait** (2026-12-08) :
   - sac de départ : corde, briquet, bout de pain ;
   - objets à penser soi-même : le pain (yeux bleus, Pff), la corde (puits, ravin), le briquet ou la lanterne
     (chambre de Lisette), la saucisse (Pff, le loup), le fragment de carte et la pièce (Ossian), Minuit (Corvine),
     la plume (clairière), les herbes (sanctuaire), le Cœur (le loup, l'autel) ;
   - talents, jamais indispensables : Rôdeur (yeux sur la route, écharpe, pierres), Cœur-sauvage (yeux bleus, Pff,
     chat, puits, ravin, brumelins, loup), Guerrière (cadenas), Mage (chambre, cadenas, pierres), Barde (Tilo,
     dormeur, berceuse du puits ralentie, sanctuaire) ;
   - la chambre de Lisette à fouiller, dans le noir sans lumière (4 endroits, dont 3 indices) ;
   - la pierre qui chante au fond du puits (mini-jeu, ralenti par le barde ; on peut desceller de force,
     ou repartir et rater la carte d'Ossian) ;
   - l'échoppe de Gaspard (la pierre dorée à 15 pièces, une fois qu'on sait qu'elle existe) ;
   - le tableau des missions (cave, chat, carte, et toujours : poulailler 5 pièces, vaisselle 2 pièces) ;
   - indices qui ouvrent des dialogues : le mot de Lisette (Tilo), son dessin (Ossian), le coffret ou la pierre
     de Gaspard (Brac, qui le fait avouer), la berceuse (chanter avec la Dame) ;
   - laisse du village passée de 4 à 5 pas.
   Reste à faire : enregistrer les nouvelles répliques, et les deux images à fouiller (prompts à jour).
2 bis. Journal clair — **fait** (2026-12-08) : bandeau 🎯 « Maintenant », quêtes à étapes cochées, missions avec
   donneur et récompense, une seule liste d'indices (les « pistes » comptent pour partir), indices qui disent vers qui aller.
3. Reprendre la campagne 2 (étapes de quêtes, objets, talents, fouilles).
