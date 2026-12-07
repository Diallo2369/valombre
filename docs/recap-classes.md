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
- **Chaque classe a 3 compétences maximum**, plus un passif lié à une face de dé.
- **Pas de « one shot »** : les monstres ont beaucoup de PV, aucun ne tombe en un seul coup.
- Un héros à 0 PV est **KO, pas mort**. Le Barde peut le relever.

## Les faces de dés

| Face | Sens |
|---|---|
| 💥 | touché : 1 dégât |
| ❤️ | touché **et** 1 PV rendu (Cœur-sauvage) |
| ⭐ | spéciale : saignement (Rôdeur), riposte (Guerrier, en défense) |
| ✨ | compte comme un succès **et** fait apparaître un dé bonus lumineux |
| 🎵 | 1 PV soigné ou 1 point de bouclier (Barde) |
| 🛡️ | pare 1 coup |
| 💀 | 1 coup de monstre |
| 🌑 | parade de monstre |
| ⬜ | rien |

## Comment se résout un coup

**Attaque d'un héros.** Il lance N dés d'attaque, le monstre lance ses dés de défense. Chaque 🌑
annule un succès. Ce qui reste fait les dégâts.

**Attaque d'un monstre.** Il lance ses dés 💀, le héros lance ses dés de défense. Chaque 🛡️ (ou ⭐
pour le Guerrier) pare un 💀. Ce qui passe retire d'abord le bouclier du héros, puis ses PV.

**Les dés bonus ✨** (Mage et Barde) :
- Leurs dés ont 3 faces ✨ sur 6, soit 50 % de chances par dé.
- Chaque ✨ fait apparaître un dé bonus, coloré et lumineux.
- **Un dé bonus ne peut pas en faire apparaître un autre.**

**Les délais.** « 1 tour sur N » : la compétence attend N tours avant de resservir.

## Les classes

| Classe | PV | Dé d'attaque | Défense | Mouvement | Initiative |
|---|---|---|---|---|---|
| Guerrier·ère | **20** | 💥💥💥⬜⬜⬜ (50 %) | **4 dés** 🛡️🛡️🛡️⭐⬜⬜ | 2 | +0 |
| Cœur-sauvage | 14 | 💥💥💥❤️⬜⬜ (4/6) | 2 dés 🛡️🛡️⬜⬜⬜⬜ | 4 | +2 |
| Rôdeur·se | 12 | 💥💥💥⭐⬜⬜ (4/6) | 2 dés 🛡️🛡️🛡️⬜⬜⬜ | 3 | +2 |
| Mage | 10 | 💥✨✨✨⬜⬜ | 1 dé 🛡️🛡️🛡️⬜⬜⬜ | 2 | +0 |
| Barde | 11 | 🎵✨✨✨⬜⬜ (dé de chant) | 1 dé 🛡️🛡️🛡️⬜⬜⬜ | 3 | +0 |

L'identifiant interne du Cœur-sauvage est `danseur`.

### Guerrier·ère — le rempart
Il a peu de dés mais beaucoup de chances de parer. Il attire les coups et les renvoie.
- **Coup de bouclier** : 2 dés, chaque tour. La menace est doublée.
- **Coup assommant** : 2 dés, 1 tour sur 2. Si au moins un coup porte, la créature passe son
  prochain tour.
- **Œil pour œil** (passif) : sur ses dés de défense, chaque ⭐ pare **et** renvoie 1 dégât au
  monstre qui le frappe au contact. **Sans plafond** : 4 ⭐, c'est 4 dégâts. Pas de riposte contre
  les sorts.
- Il démarre chaque combat avec +2 de menace sur tous les monstres.

### Cœur-sauvage — bourrin, mais très risqué
Il fait le plus de dégâts, mais n'a presque pas de défense et prend vite l'aggro.
- **Double attaque** : 4 dés. S'il achève la cible, il peut se redéplacer et refrapper, **2 fois
  de plus au maximum par tour**.
- **Tourbillon** : 4 dés sur chaque créature collée à lui, 1 tour sur 2.
- **Cœur battant** (passif) : chaque ❤️ touche **et** lui rend 1 PV. Au-delà de ses PV max, le soin
  devient un bouclier, limité à 3 et effacé à la fin du combat.
- Sa menace est ×1,7.

### Rôdeur·se — de loin, avec ses pièges
- **Flèche** : 2 dés, portée 5. Sur une créature prise au piège, il lance **4 dés et tout touche**
  (les ⬜ deviennent 💥).
- **Salve** : 2 dés sur chacune de 3 créatures au choix, 1 tour sur 2.
- **Piège** : **aucun dégât**, réussite automatique, portée 4, 1 tour sur 3. La créature est coincée
  2 tours. Il lance 2 dés : sur une ⭐, la créature la plus proche est prise aussi.
- **Plaie béante** (passif) : chaque ⭐ en attaque touche **et** fait saigner la créature, qui perd
  1 PV à chacun de ses 2 prochains tours.

### Mage — les runes
- **Projectiles runiques** : 2 dés, une cible, portée 4.
- **Orbe runique** : 2 dés sur la cible et sur chaque créature collée à elle, 1 tour sur 2.
- **Rune de folie** (contrôle) : sans dé, 1 tour sur 3. La créature tourne en rond pendant 2 tours.
- **Magie bonus** (passif) : voir « Les dés bonus ✨ ».

### Barde — le soutien
Il ne fait aucun dégât.
- **Air de guérison** : **2 PV garantis**, puis 2 dés : chaque 🎵 ou ✨ rend 1 PV de plus (et chaque ✨
  fait apparaître un dé bonus). Sur un compagnon ou sur lui-même. **Il relève un compagnon KO.**
- **Bouclier de lune** : **1 point de bouclier garanti**, puis 2 dés : chaque 🎵 ou ✨ en ajoute 1.
  1 tour sur 2. Le bouclier absorbe aussi les dégâts de poison et de froid.
- **Mélodie apaisante** (soin sur la durée) : 1 tour sur 3. Tout le groupe reprend 1 PV au début de
  son tour, pendant 3 tours.
- **Magie bonus** (passif) : voir « Les dés bonus ✨ ».

## Les monstres

On décrit un monstre dans la campagne avec `damage` (sa force) et `hearts` (sa robustesse).
Le moteur en déduit le reste :

- **Dés d'attaque 💀** : `round(damage × 2,2 + 1)`, avec 2 minimum. Pour un monstre seul, on
  multiplie par le coefficient de dégâts de son échelle.
- **Dés de défense 🌑** : 1, ou 2 si le combat est « difficile ». Un monstre seul en a 1 de plus.
- **PV** : `hearts × échelle × 1,3` pour un monstre seul, `× 2,2` pour un monstre en bande.
- On peut forcer ces valeurs avec `dice` et `defense` sur l'ennemi.

**Les chefs résistent au contrôle.** Un monstre seul n'est jamais bloqué plus d'1 tour. Après un tour
perdu, il ne peut plus être bloqué avant d'avoir rejoué.

**La menace et l'aggro.**
- Un monstre attaque celui qui l'énerve le plus parmi ceux qu'il peut atteindre.
- Les dégâts infligés donnent de la menace, multipliée par la classe et la compétence.
- La menace baisse de 25 % à chaque round.
- Quand un héros autre que le Guerrier devient la cible préférée d'un monstre, une bulle de BD
  s'affiche : « les machins t'en veulent ! ».

Il n'y a plus d'armure, de coup critique, de recul, d'aveuglement, de mutisme, de poison sur flèche,
d'intervention ni de provocation (Moquerie, Cri de rage).

## L'équilibrage (simulation, 4 héros)

| Combat | Victoire | PV perdus | Rounds |
|---|---|---|---|
| Boule de brume | 100 % | ~6 % | 6 |
| Brumelins (bande) | 100 % | 15 % | 5-6 |
| Loup | 100 % | 28 % | 6 |
| Givrelins | 100 % | 16 % | 5 |
| Bourru | 100 % | 22 % | 6 |
| Gardiens de Sel | 99 % | 22-26 % | 6-7 |
| Gardien de cristal (boss) | 97-99 % | 34 % | 8 |

- Contre un boss à 5 héros, le groupe perd 38 à 46 % de ses PV.
- Le Cœur-sauvage fait le plus de dégâts dans tous les combats. Contre les boss, il encaisse autant
  que le Guerrier : c'est le « bourrin risqué » voulu.

## L'interface de combat

- Le plateau est en plein écran.
- **À gauche**, la liste des héros : portrait, nom, barre de PV, classe. Cliquer un héros ouvre sa
  fiche en bas de la liste (dés, états, passif).
- **En bas à droite**, les compétences en arc de cercle : la principale en gros dans le coin, les
  autres autour, et Parler / Fuir / Finir en petit.
- **Au centre**, les dés roulent : ceux du héros, puis la défense adverse. Les dés bonus apparaissent
  en dernier, lumineux.
- Les tours des monstres durent environ 1,5 s chacun, sans bandeau bloquant. Un clic (ou
  « Accélérer ») saute l'animation en cours.

## Écrire un combat dans une campagne

- Donne une **force** (`damage`) et une **robustesse** (`hearts`). Le moteur fait le reste.
- En repère, un monstre à `damage: 4` en bande est déjà dangereux pour un Mage.
- Un boss seul tourne autour de `damage: 4` à `5`. Si tu veux qu'il pare davantage, ajoute
  `defense: 2`.
- Pour tester l'équilibre d'un nouveau combat, il faut le simuler. Le simulateur rejoue chaque combat
  avec une IA simple par classe, à 2, 3, 4 et 5 héros.
