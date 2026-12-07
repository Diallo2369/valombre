# Valombre — combat et classes (récapitulatif)

Valombre est un jeu de rôle familial (enfants dès 8 ans) en Next.js. On joue de 2 à 5 héros.
Les combats se font au tour par tour sur un plateau d'hexagones. Ce document décrit les règles
de combat **depuis la refonte « dés personnalisés » de décembre 2026**. La référence reste le
code : `engine/rules.ts` (dés, compétences, classes) et `engine/engine.ts` (déroulé du combat).

## Les principes

- **Les caractéristiques** (Force, Agilité, Esprit, Charme…) **ne servent que dans l'histoire** :
  tests, discussions, fuite. Elles ne jouent aucun rôle en combat.
- **En combat, on lance des dés illustrés** : chaque classe a son dé d'attaque et son dé de défense,
  avec des faces spéciales. Le nombre de dés dépend de la compétence.
- **Les PV sont fixés par la classe.** Il n'y a pas de progression pour l'instant. Si on en ajoute
  une un jour, ce sera « un dé de plus ».
- **Chaque classe a 3 compétences maximum**, plus des passifs liés aux faces spéciales de ses dés.
- **Pas de « one shot »** : les monstres ont beaucoup de PV, aucun ne tombe en un seul coup.
- Un héros à 0 PV est **KO, pas mort**. Le Barde peut le relever.

## Les faces de dés

| Face | Sens |
|---|---|
| 💥 | touché : 1 dégât |
| ❤️ | touché **et** 1 PV rendu (Cœur-sauvage, en attaque) |
| 🧪 | touché **et** poison : 1 PV à chacun des 2 prochains tours de la créature (Rôdeur, en attaque) |
| ⭐ | Guerrier : en attaque, touche **et** assomme ; en défense, pare **et** met un 💢 dans sa jauge de Revanche |
| 🏹 | pare **et** décoche une flèche : 1 dégât à l'attaquant, même de loin (Rôdeur, en défense) |
| 🔥 | pare **et**, à sa prochaine attaque, change une de ses 3 faces 💥 en ❤️ (Cœur-sauvage, en défense) |
| ✨ | compte comme un succès (touche, soigne ou pare). Mage, en attaque : **Écho**, la rune rebondit (1 dégât sur une créature collée à la cible). Barde : fait apparaître un dé bonus lumineux |
| 🎵 | 1 PV soigné ou 1 point de bouclier (Barde) ; en défense, pare **et** soigne 1 PV au compagnon le plus blessé |
| 🛡️ | pare 1 coup |
| 💀 | 1 coup de monstre |
| 🌑 | parade de monstre |
| ⬜ | rien |

À l'écran, la face 💥 (et 🎵 du barde) prend **le dessin de la compétence lancée**. Les faces qui font
quelque chose en plus gardent ce dessin, avec leur petite icône en haut à droite (🪓 + ❤️, 🏹 + 🧪, 🛡️ + ⭐…).
Le dessin de la compétence : 🏹 pour la Flèche
et la Salve, 🪓 pour la Double attaque, ⚔️ pour la Revanche, 🛡️ pour le Coup de bouclier, 🧊 pour le Piège glacé, 🔮 pour l'Orbe, 💚 pour l'Air de guérison…
(champ `face` d'une compétence, sinon son `icon`). On voit tout de suite ce qu'on a réussi.

Chaque classe a donc **une face spéciale en défense** : on a envie de lancer ses dés de défense,
pas seulement le Guerrier.

## Comment se résout un coup

**Attaque d'un héros.** Il lance N dés d'attaque, le monstre lance ses dés de défense. Chaque 🌑
annule un succès. Ce qui reste fait les dégâts.

**Sorts du Mage.** Ils passent **à travers les parades** (pas de 🌑), mais le monstre a une
**résistance aux sorts 🔮** : autant de dégâts en moins à chaque sort. Par défaut 0, 1 en combat
« difficile » ; la Boule de brume a 1. Elle s'affiche sur le jeton (🔮).

**Attaque d'un monstre.** Il lance ses dés 💀, puis **le joueur visé lance lui-même ses dés de
défense** (bouton « Se défendre ! », ils partent seuls au bout de 4,5 s). Chaque 🛡️ (ou face
spéciale de défense) pare un 💀. Ce qui passe retire d'abord le bouclier du héros, puis ses PV.

**Les dés bonus ✨** (Barde, sur ses dés de chant) :
- Chaque ✨ fait apparaître un dé bonus, coloré et lumineux.
- **Un dé bonus ne peut pas en faire apparaître un autre.**

**L'Écho ✨** (Mage) : sur les Projectiles runiques, chaque ✨ fait rebondir la rune sur la créature
collée à la cible la plus mal en point (1 dégât par ✨, moins sa résistance 🔮). Pas de dé bonus chez
le mage ; en défense, son ✨ pare simplement.

**Les créatures immobilisées.** La **Flèche** du Rôdeur sur une créature sonnée, gelée ou folle :
**dés doublés, ceux de la Chanson du barde compris, et tout touche**. Le Guerrier (⭐ assommante) et le Mage (Rune de folie) les lui préparent.

**Les délais.** « 1 tour sur N » : la compétence attend N tours avant de resservir.

## Les classes

| Classe | PV | Dé d'attaque | Défense | Mouvement | Initiative |
|---|---|---|---|---|---|
| Guerrier·ère | **20** | 💥💥💥⭐⬜⬜ (4/6) | **4 dés** 🛡️🛡️⭐⭐⬜⬜ | 2 | +0 |
| Cœur-sauvage | 14 | 💥💥💥❤️⬜⬜ (4/6) | 2 dés 🛡️🛡️🔥⬜⬜⬜ | 4 | +2 |
| Rôdeur·se | 12 | 💥💥💥🧪⬜⬜ (4/6) | 2 dés 🛡️🛡️🏹⬜⬜⬜ | 3 | +2 |
| Mage | 10 | 💥💥✨✨✨⬜ (5/6) | 1 dé 🛡️🛡️✨⬜⬜⬜ | 2 | +0 |
| Barde | 11 | 🎵✨✨✨⬜⬜ (dé de chant) | 1 dé 🛡️🛡️🎵⬜⬜⬜ | 3 | +0 |

L'identifiant interne du Cœur-sauvage est `danseur`.

### Guerrier·ère — le rempart
Il attire les coups, pare avec ses ⭐ pour remplir sa jauge, puis la vide d'un coup.
- **Coup de bouclier** : 3 dés, chaque tour, menace doublée. C'est son attaque de base.
- **Revanche** : dès que la jauge a **3 💢**, le Coup de bouclier est **porté par la Revanche**
  (même bouton, icône 🛡️ avec un badge 💢, halo rouge) et dépense les 3 💢 : **5 dés** sur la
  cible, et le coup **balaie 2 autres créatures collées** à lui, **3 dés chacune**.
- **Intervention** : 1 tour sur 2, en deux temps. On choisit **sa case** (en doré : libre, 4 cases
  au plus, collée à un compagnon), puis **le compagnon à protéger** parmi ceux collés à cette case.
  Il y bondit, le compagnon reçoit un **bouclier de 2**, et jusqu'à son prochain tour, c'est
  le guerrier qui **prend les coups qui lui sont destinés** (s'il est toujours collé à lui).
- Sa jauge s'affiche en grand au-dessus de ses boutons quand c'est son tour (« Revanche prête ! »).
- **Provocation** : sans dé, 1 tour sur 3. Toutes les créatures à 3 cases ou moins **doivent
  l'attaquer** à leur prochain tour (📣 sur leur jeton), et il lance **1 dé de défense de plus**
  jusqu'à son prochain tour.
- **Rancune** (passif) : chaque ⭐ en **défense** pare **et** met un 💢 dans sa jauge (**6 au
  plus**, deux Revanches d'avance ; pleine, elle clignote).
- **Coup assommant** (passif) : une ⭐ sur ses dés d'**attaque** touche **et** assomme la créature,
  qui passe son prochain tour.
- Il démarre chaque combat avec +2 de menace sur tous les monstres.
- Sa menace est ×1,5 (×1,7 pour le Cœur-sauvage, ×1,3 pour le Rôdeur, le Mage et le Barde : de temps
  en temps, un monstre s'en prend à l'arrière).

### Cœur-sauvage — bourrin, mais très risqué
Il fait le plus de dégâts, mais n'a presque pas de défense et prend vite l'aggro.
- **Double attaque** : 4 dés. S'il achève la cible, il peut se redéplacer et refrapper, **2 fois
  de plus au maximum par tour**.
- **Tourbillon** : 4 dés sur chaque créature collée à lui, 1 tour sur 2.
- **Cœur battant** (passif) : chaque ❤️ touche **et** lui rend 1 PV. Au-delà de ses PV max, le soin
  devient un bouclier, limité à 3 et effacé à la fin du combat.
- **Provocation** : comme le Guerrier. Avec son trop-plein de PV en bouclier et sa Rage de vivre,
  c'est un « off-tank » : plus on le frappe, plus il se soigne en frappant.
- **Rage de vivre** (passif) : chaque 🔥 en défense pare **et**, à sa prochaine attaque, change une de
  ses 3 faces 💥 en ❤️ (3 🔥 : toutes). Pas de dé en plus : autant de dégâts, mais bien plus de soins.
  Le guerrier stocke pour faire mal (💢), le Cœur-sauvage stocke pour tenir debout.
- Sa menace est ×1,7.

### Rôdeur·se — de loin, avec ses pièges
- **Flèche** : 4 dés, portée 5, une cible : son coup le plus fort.
- **Salve** : 2 dés sur chacune de 3 créatures au choix, 1 tour sur 2.
- **Piège glacé** : 2 dés, portée 4, 1 tour sur 3. La glace se referme **à tous les coups** : la
  créature reste 2 tours dans un bloc de glace.
- **Pointes empoisonnées** (passif) : chaque 🧪 en attaque touche **et** empoisonne la créature, qui
  perd 1 PV à chacun de ses 2 prochains tours (bulles vertes sur le jeton).
- **Riposte à l'arc** (passif) : chaque 🏹 en défense pare **et** tire une flèche sur l'attaquant.
- **Sur une créature immobilisée** (sonnée, gelée, folle), la Flèche lance **deux fois plus de dés,
  bonus de la Chanson compris, et tout touche** : il la crible. (4 + 2 de Chanson) × 2 = 12 dés.
  La Salve, elle, ne double pas : arroser la mêlée ou exécuter une cible, il faut choisir.

### Mage — les runes
- **Projectiles runiques** : **1 dégât garanti** + 3 dés, une cible, portée 4. Chaque ✨ fait écho
  sur une créature voisine.
- **Orbe runique** : **1 dégât garanti** + 2 dés sur la cible et sur chaque créature collée à elle,
  1 tour sur 2.
- **Rune de folie** (contrôle) : sans dé, 1 tour sur 3. La créature tourne en rond pendant 2 tours.
- **Écho** (passif) : voir « L'Écho ✨ ».
- Ses sorts ignorent les 🌑 mais perdent la résistance 🔮 du monstre.

### Barde — le soutien
Il ne fait aucun dégât.
- **Air de guérison** : **3 PV garantis**, puis 3 dés : chaque 🎵 ou ✨ rend 1 PV de plus (et chaque ✨
  fait apparaître un dé bonus). Sur un compagnon ou sur lui-même. **Il relève un compagnon KO.**
- **Bouclier de lune** : **2 points de bouclier garantis**, puis 2 dés : chaque 🎵 ou ✨ en ajoute 1.
  1 tour sur 2. Le bouclier absorbe aussi les dégâts de poison et de froid.
- **Chanson de bravoure** : sans dé, 1 tour sur 2, portée 4. Un compagnon lance **2 dés de plus** à
  sa prochaine attaque (🎶 sur son jeton).
- **Chant de garde** (passif) : chaque 🎵 en défense pare **et** rend 1 PV au compagnon le plus blessé.
- **Magie bonus** (passif) : voir « Les dés bonus ✨ ».

## Les monstres

On décrit un monstre dans la campagne avec `damage` (sa force) et `hearts` (sa robustesse).
Le moteur en déduit le reste :

- **Dés d'attaque 💀** : `round(damage × 2,7 + 1)`, avec 2 minimum. Pour un monstre seul, on
  multiplie par le coefficient de dégâts de son échelle.
- **Dés de défense 🌑** : 1, ou 2 si le combat est « difficile ». Un monstre seul en a 1 de plus.
- **PV** : `hearts × échelle × 1,3` pour un monstre seul, `× 2,2` pour un monstre en bande.
- **Résistance aux sorts 🔮** : 0, ou 1 si le combat est « difficile ».
- On peut forcer ces valeurs avec `dice`, `defense` et `resist` sur l'ennemi.

**Les chefs résistent au contrôle.** Un monstre seul n'est jamais bloqué plus d'1 tour. Après un tour
perdu, il ne peut plus être bloqué avant d'avoir rejoué.

**La menace et l'aggro.**
- Un monstre attaque celui qui l'énerve le plus parmi ceux qu'il peut atteindre.
- Les dégâts infligés donnent de la menace, multipliée par la classe et la compétence.
- La menace baisse de 25 % à chaque round.
- Quand un héros autre que le Guerrier devient la cible préférée d'un monstre, une bulle de BD
  s'affiche : « les machins t'en veulent ! ».

Il n'y a plus d'armure, de coup critique, de recul, d'aveuglement, de mutisme, d'intervention, de
saignement (remplacé par le poison 🧪) ni de Mélodie apaisante (remplacée par la Chanson de bravoure).

## L'équilibrage (simulation, 4 héros)

| Combat | Victoire | PV perdus | Rounds |
|---|---|---|---|
| Boule de brume | 100 % | 7 % | 4 |
| Brumelins (bande) | 100 % | 13-14 % | 4 |
| Loup | 100 % | 23 % | 3-4 |
| Givrelins | 100 % | 14 % | 3-4 |
| Bourru | 100 % | 17 % | 3-4 |
| Gardiens de Sel | 100 % | 20 % | 4 |
| Gardien de cristal (boss) | 100 % | 28 % | 5 |

- À 2 héros, les Gardiens de Sel sont le combat le plus dur (95 % de victoires, 34 % de PV perdus).
- Dégâts par tour joué : Rôdeur 3,1 · Cœur-sauvage 2,9 · Mage 2,9 · Guerrier 2,2 (il encaisse le
  plus, et protège) · Barde 0 (il soigne). La Flèche fait 5,3 sur une cible immobilisée, 2,4
  sinon ; la Revanche 4,6 (cible + balayage), le Coup de bouclier 1,7.

## L'interface de combat

- Le plateau est en plein écran.
- **À gauche**, la liste des héros : portrait, nom, barre de PV, classe. Cliquer un héros ouvre sa
  fiche en bas de la liste (dés, états, passif).
- **En bas à droite**, les compétences en arc de cercle : la principale en gros dans le coin, les
  autres autour, et Parler / Fuir / Finir en petit.
- **Au centre**, les dés roulent : ceux du héros, puis la défense adverse. Les dés bonus apparaissent
  en dernier, lumineux. Le joueur lance lui-même ses dés d'attaque (« Lancer les dés ! ») et de
  défense (« Se défendre ! »). La piste de dés est une popin encadrée de rondins : une ligne par
  lanceur, puis le calcul en clair (« 3 touchent − 1 parade ») et le résultat. Elle reste à l'écran
  jusqu'au « OK ! » (ou au ✕ rouge).
- Toutes les popins (test de dé, trophée, tutoriel) ont le cadre en rondins ; les tiroirs ont un
  rondin sur le bord et le ✕ rouge.
- Tant que le coup n'est pas parti, les jetons gardent leur état d'avant : PV soignés, boucliers,
  glace, poison, jauge… n'apparaissent qu'une fois les dés lancés.
- Les états restent dessinés sur les jetons : bloc de glace en 3D, vu de trois quarts (piège glacé), étoiles (sonné), spirale
  (folie), bulles vertes (poison), 🔮 (résistance aux sorts), 📣 (provoqué) ; 🔥 🎶 📣 sur les héros.
- Les tours des monstres durent environ 1,5 s chacun, sans bandeau bloquant (hors dés, qui attendent le « OK »). Un clic (ou
  « Accélérer ») saute l'animation en cours.

## Écrire un combat dans une campagne

- Donne une **force** (`damage`) et une **robustesse** (`hearts`). Le moteur fait le reste.
- En repère, un monstre à `damage: 4` en bande est déjà dangereux pour un Mage.
- Un boss seul tourne autour de `damage: 4` à `5`. Si tu veux qu'il pare davantage, ajoute
  `defense: 2`.
- Pour tester l'équilibre d'un nouveau combat, il faut le simuler. Le simulateur rejoue chaque combat
  avec une IA simple par classe, à 2, 3, 4 et 5 héros.
