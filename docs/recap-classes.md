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
| ⭐ | pare **et** donne un 💢 : 1 dé de plus à la prochaine Revanche (Guerrier, en défense) |
| 🏹 | pare **et** décoche une flèche : 1 dégât à l'attaquant, même de loin (Rôdeur, en défense) |
| 🔥 | pare **et** +1 dé à sa prochaine attaque (3 au plus), dont chaque coup compte comme un ❤️ (Cœur-sauvage, en défense) |
| ✨ | compte comme un succès (touche, soigne ou pare) **et** fait apparaître un dé bonus lumineux |
| 🎵 | 1 PV soigné ou 1 point de bouclier (Barde) ; en défense, pare **et** soigne 1 PV au compagnon le plus blessé |
| 🛡️ | pare 1 coup |
| 💀 | 1 coup de monstre |
| 🌑 | parade de monstre |
| ⬜ | rien |

À l'écran, la face 💥 (et 🎵 du barde) prend **le dessin de la compétence lancée**. Les faces qui font
quelque chose en plus gardent ce dessin, avec leur petite icône en haut à droite (🪓 + ❤️, 🏹 + 🧪, 🛡️ + ⭐…).
Le dessin de la compétence : 🏹 pour la Flèche
et la Salve, 🪓 pour la Double attaque, ⚔️ pour la Revanche, 🔮 pour l'Orbe, 💚 pour l'Air de guérison…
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

**Les dés bonus ✨** (Mage et Barde, en attaque comme en défense) :
- Chaque ✨ fait apparaître un dé bonus, coloré et lumineux.
- **Un dé bonus ne peut pas en faire apparaître un autre.**

**Les créatures immobilisées.**
- Le **Guerrier** frappe une créature sonnée, piégée ou folle : **tout touche**.
- Le **Rôdeur** tire sur une créature prise au piège : **dés doublés, et tout touche**.

**Les délais.** « 1 tour sur N » : la compétence attend N tours avant de resservir.

## Les classes

| Classe | PV | Dé d'attaque | Défense | Mouvement | Initiative |
|---|---|---|---|---|---|
| Guerrier·ère | **20** | 💥💥💥💥⬜⬜ (4/6) | **4 dés** 🛡️🛡️🛡️⭐⬜⬜ | 2 | +0 |
| Cœur-sauvage | 14 | 💥💥💥❤️⬜⬜ (4/6) | 2 dés 🛡️🛡️🔥⬜⬜⬜ | 4 | +2 |
| Rôdeur·se | 12 | 💥💥💥🧪⬜⬜ (4/6) | 2 dés 🛡️🛡️🏹⬜⬜⬜ | 3 | +2 |
| Mage | 10 | 💥✨✨✨⬜⬜ | 1 dé 🛡️🛡️✨⬜⬜⬜ | 2 | +0 |
| Barde | 11 | 🎵✨✨✨⬜⬜ (dé de chant) | 1 dé 🛡️🛡️🎵⬜⬜⬜ | 3 | +0 |

L'identifiant interne du Cœur-sauvage est `danseur`.

### Guerrier·ère — le rempart
Il attire les coups, les encaisse… et les rend d'un seul coup.
- **Revanche** : 2 dés, chaque tour, plus **1 dé par 💢** (3 au plus). Il gagne un 💢 à chaque coup
  qu'il encaisse (même paré) et un de plus pour chaque ⭐ de sa défense. La Revanche vide les 💢.
- **Coup assommant** : 2 dés, 1 tour sur 2. Si au moins un coup porte, la créature passe son
  prochain tour.
- **Provocation** : sans dé, 1 tour sur 3. Toutes les créatures à 3 cases ou moins **doivent
  l'attaquer** à leur prochain tour (📣 sur leur jeton), et il lance **1 dé de défense de plus**
  jusqu'à son prochain tour. Provocation → encaisser → Revanche, c'est sa boucle.
- **Rancune** (passif) : chaque ⭐ en défense pare **et** donne un 💢. Sur une créature immobilisée,
  tous ses coups touchent.
- Il démarre chaque combat avec +2 de menace sur tous les monstres.

### Cœur-sauvage — bourrin, mais très risqué
Il fait le plus de dégâts, mais n'a presque pas de défense et prend vite l'aggro.
- **Double attaque** : 4 dés. S'il achève la cible, il peut se redéplacer et refrapper, **2 fois
  de plus au maximum par tour**.
- **Tourbillon** : 4 dés sur chaque créature collée à lui, 1 tour sur 2.
- **Cœur battant** (passif) : chaque ❤️ touche **et** lui rend 1 PV. Au-delà de ses PV max, le soin
  devient un bouclier, limité à 3 et effacé à la fin du combat.
- **Bond sauvage** : 2 dés, 1 tour sur 2. Il saute (jusqu'à 4 cases, par-dessus tout) sur une case
  collée à la créature visée, celle qui le met au contact du plus de créatures, et frappe **chaque
  créature autour de lui** à l'atterrissage.
- **Provocation** : comme le Guerrier. Avec son trop-plein de PV en bouclier et sa Rage de vivre,
  c'est un « off-tank » : plus on le frappe, plus il se soigne en frappant.
- **Rage de vivre** (passif) : chaque 🔥 en défense pare **et** lui donne 1 dé de plus à sa prochaine
  attaque (3 au plus, sur la cible principale). Chaque coup de ces dés est un ❤️ : il touche et le
  soigne. Le guerrier stocke pour faire mal (💢), le Cœur-sauvage stocke pour tenir debout.
- Sa menace est ×1,7.

### Rôdeur·se — de loin, avec ses pièges
- **Flèche** : 3 dés, portée 5. Sur une créature prise au piège, il lance **6 dés et tout touche**
  (les ⬜ deviennent 💥).
- **Salve** : 2 dés sur chacune de 3 créatures au choix, 1 tour sur 2.
- **Piège à mâchoires** : 2 dés de dégâts, portée 4, 1 tour sur 3. Le piège se referme **à tous les
  coups** : la créature est coincée 2 tours. Sur une 🧪, la créature la plus proche est prise aussi.
- **Pointes empoisonnées** (passif) : chaque 🧪 en attaque touche **et** empoisonne la créature, qui
  perd 1 PV à chacun de ses 2 prochains tours (bulles vertes sur le jeton).
- **Riposte à l'arc** (passif) : chaque 🏹 en défense pare **et** tire une flèche sur l'attaquant.

### Mage — les runes
- **Projectiles runiques** : **1 dégât garanti** + 2 dés, une cible, portée 4.
- **Orbe runique** : **1 dégât garanti** + 2 dés sur la cible et sur chaque créature collée à elle,
  1 tour sur 2.
- **Rune de folie** (contrôle) : sans dé, 1 tour sur 3. La créature tourne en rond pendant 2 tours.
- **Magie bonus** (passif) : voir « Les dés bonus ✨ ».
- Ses sorts ignorent les 🌑 mais perdent la résistance 🔮 du monstre.

### Barde — le soutien
Il ne fait aucun dégât.
- **Air de guérison** : **3 PV garantis**, puis 3 dés : chaque 🎵 ou ✨ rend 1 PV de plus (et chaque ✨
  fait apparaître un dé bonus). Sur un compagnon ou sur lui-même. **Il relève un compagnon KO.**
- **Bouclier de lune** : **2 points de bouclier garantis**, puis 2 dés : chaque 🎵 ou ✨ en ajoute 1.
  1 tour sur 2. Le bouclier absorbe aussi les dégâts de poison et de froid.
- **Chanson de bravoure** : sans dé, 1 tour sur 2, portée 4. Un compagnon lance **2 dés de plus** à
  sa prochaine attaque (🎶 sur son jeton).
- **Chant de pureté** : sans dé, 1 tour sur 3. Tous les compagnons à 3 cases ou moins (lui compris)
  perdent leurs maux (brûlure, froid…) et se réveillent s'ils étaient assommés ou endormis.
- **Chant de garde** (passif) : chaque 🎵 en défense pare **et** rend 1 PV au compagnon le plus blessé.
- **Magie bonus** (passif) : voir « Les dés bonus ✨ ».

## Les monstres

On décrit un monstre dans la campagne avec `damage` (sa force) et `hearts` (sa robustesse).
Le moteur en déduit le reste :

- **Dés d'attaque 💀** : `round(damage × 2,2 + 1)`, avec 2 minimum. Pour un monstre seul, on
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
| Boule de brume | 100 % | 6 % | 4 |
| Brumelins (bande) | 100 % | 12 % | 3-4 |
| Loup | 100 % | 20 % | 4 |
| Givrelins | 100 % | 13 % | 3 |
| Bourru | 100 % | 17 % | 4 |
| Gardiens de Sel | 100 % | 16 % | 4 |
| Gardien de cristal (boss) | 99 % | 31 % | 6 |

- Contre un boss à 5 héros, le groupe perd 25 à 40 % de ses PV.
- Le Cœur-sauvage fait le plus de dégâts dans tous les combats. Le Guerrier, le Rôdeur et le Mage
  sont maintenant proches l'un de l'autre.

## L'interface de combat

- Le plateau est en plein écran.
- **À gauche**, la liste des héros : portrait, nom, barre de PV, classe. Cliquer un héros ouvre sa
  fiche en bas de la liste (dés, états, passif).
- **En bas à droite**, les compétences en arc de cercle : la principale en gros dans le coin, les
  autres autour, et Parler / Fuir / Finir en petit.
- **Au centre**, les dés roulent : ceux du héros, puis la défense adverse. Les dés bonus apparaissent
  en dernier, lumineux. Le joueur lance lui-même ses dés d'attaque (« Lancer les dés ! ») et de
  défense (« Se défendre ! »).
- Les états restent dessinés sur les jetons : mâchoires d'acier (piège), étoiles (sonné), spirale
  (folie), bulles vertes (poison), 🔮 (résistance aux sorts), 📣 (provoqué) ; 🔥 🎶 📣 sur les héros.
- Les tours des monstres durent environ 1,5 s chacun, sans bandeau bloquant. Un clic (ou
  « Accélérer ») saute l'animation en cours.

## Écrire un combat dans une campagne

- Donne une **force** (`damage`) et une **robustesse** (`hearts`). Le moteur fait le reste.
- En repère, un monstre à `damage: 4` en bande est déjà dangereux pour un Mage.
- Un boss seul tourne autour de `damage: 4` à `5`. Si tu veux qu'il pare davantage, ajoute
  `defense: 2`.
- Pour tester l'équilibre d'un nouveau combat, il faut le simuler. Le simulateur rejoue chaque combat
  avec une IA simple par classe, à 2, 3, 4 et 5 héros.
