# Refonte de la campagne 1 — Les Brumes de Valombre

Discutée le 2026-12-09. À valider avant de coder. Les voix seront traitées après.

## Les principes

1. **Chaque personnage garde un secret qui ne sert qu'à un moment précis.** Sa conversation ne s'ouvre qu'à ce
   moment-là, et ne donne jamais la réponse toute prête : il faut l'interpréter, puis revenir en arrière.
2. **Chaque objet trouvé sert plus tard.** Chaque quête annexe donne une chose utile dans la forêt ou au sanctuaire.
3. **Aucun objet n'est proposé en choix tout prêt** : il faut penser à l'utiliser (sac, talent).
4. **Une épreuve presque impossible devient faisable avec le bon objet** : la boîte à musique rend facile le jet du
   Barde au puits, le parchemin dit au Mage quelle rune tracer.
5. **Ça reste du jeu de rôle** : les mécaniques doivent faire parler le groupe, pas tester l'adresse d'un seul joueur.
   Éclairer une pièce, c'est l'allumer (pas promener un faisceau) ; la fouille qui suit est la même que partout.
6. **Jamais bloqué** : chaque étape obligatoire a un secours (indice après des essais ratés, talent de rattrapage).
7. **Pas de mini-jeu dans la campagne** (décidé le 2026-12-09). Tout se joue en texte, en choix de parcours, avec les
   talents des héros, les objets du sac et les dés. On garde **les cartes** (pour se repérer) et **les combats**.
   Les mini-jeux restent rangés dans l'Atelier. Les règles d'écriture :
   - chaque obstacle s'attaque d'**au moins deux façons** (talent, objet, conversation) ;
   - **un raté a une conséquence et donne un indice**, jamais une impasse (« la musique est trop dure… au village,
     quelqu'un vend des choses venues de loin ») ;
   - **chaque classe a au moins un moment fort par chapitre** (le Guerrier soulève les rochers du ravin, le Barde
     calme le puits, le Mage trace la rune…) ;
   - **beaucoup d'énigmes, mais de réflexion** : penser au bon objet au bon endroit (le codex dans le ravin, le
     briquet dans la chambre noire), déduire à partir des indices du journal, une devinette posée par un personnage
     (réponse au choix), le bon mot à dire. Un petit indice dans le texte, jamais la réponse ; le « ? » en secours.
   - Un geste aux dés : `roll` sur un talent ou un objet (`Act.roll`) ; le talent, c'est son héros qui lance.

## Le ton de la narration

C'est un conte de veillée, lu à voix haute à des enfants. Le ton compte autant que les mécaniques : c'est lui qui fait
qu'on joue à un jeu de rôle et pas à un jeu vidéo.

- **Le narrateur est un conteur complice**, pas un mode d'emploi. Il ne parle jamais de boutons, de talents, d'objets
  à utiliser ni d'indices. Il raconte ce qu'on voit, entend, sent ; c'est aux joueurs d'en tirer une idée.
  Non : « Vous pouvez utiliser une lumière. » Oui : « Vous tendez la main : vous ne voyez même pas vos doigts. »
- **Les sens d'abord** : l'odeur du lard fumé, le plancher qui craque, la pluie sur les carreaux, la brume froide qui
  colle aux chevilles. Une sensation par phrase, pas une liste.
- **Suggérer plutôt que montrer** : deux points d'or dans le noir, un froissement derrière le mur, une berceuse qu'on
  entend sans savoir d'où. La peur vient de ce qu'on devine, jamais d'une description effrayante.
- **Des phrases courtes, faciles à dire et à entendre.** Un enfant de 8 ans comprend tout du premier coup. Pas de
  mots rares sans que le contexte les explique.
- **Chaque découverte est un petit émerveillement** : l'escalier caché, la crypte, la fresque qui se reforme, le nom
  qui apparaît. Le récit marque le moment (un silence, un souffle, la lumière qui change) au lieu de passer vite.
- **L'humour respire entre les moments de tension** : Pff le chapardeur, Berthe et ses « mes poussins », Brac et sa
  moustache, Gaspard le beau parleur. Jamais de moquerie envers les joueurs.
- **Chaque personnage a sa voix**, reconnaissable sans voir son nom :
  - Berthe : chaleureuse, autoritaire, affectueuse (« mes poussins », « c'est un ordre ») ;
  - Brac : bourru, phrases sèches, cœur tendre caché ; il raconte par souvenirs de patrouille ;
  - Ossian : lent, imagé, il parle de ce qu'il entend et touche, puisqu'il ne voit plus ;
  - Gaspard : bonimenteur, trop de mots, puis tout petit quand il avoue ;
  - Pff : parle de lui à la troisième personne, répète les mots, gourmand ;
  - Tilo : timide, fier, un peu jaloux ;
  - la Dame : douce, triste, des phrases qui ressemblent à une berceuse.
- **Les conséquences se disent avec tendresse** : Berthe gronde puis sourit, la place vide de Gaspard à la fête se
  remarque sans reproche. On sent qu'un choix a compté, on ne se sent jamais puni.
- **Le mystère tient jusqu'au bout** : les révélations arrivent par morceaux (le poème, la vision du puits, la crypte, la fresque),
  chaque morceau en appelle un autre.

## L'auberge est un donjon

Avec la chambre, la cave, la crypte et le puits, l'auberge est un vrai donjon sur plusieurs niveaux. On garde
pourtant **une seule carte : le plan du rez-de-chaussée** (salle commune, cuisine, escaliers). Les autres niveaux
sont des scènes.

- **Sur le plan, la cave et l'étage sont des pastilles** (l'escalier qui descend, l'escalier qui monte). Un clic mène
  à la scène de la cave ou de la chambre.
- **Dans la scène, la salle cachée se découvre** : le mur de la cave, puis la crypte. C'est le seul passage secret de
  l'auberge. Une fois ouverte, elle devient **un choix de la scène** (« Entrer dans la crypte ») ; elle n'apparaît
  jamais sur le plan.
- **Pour remonter ou redescendre, on rouvre la carte** du rez-de-chaussée, comme partout : « Vous êtes ici » se place
  sur l'escalier par lequel on est passé.
- **La transition** : la scène s'ouvre en grandissant depuis la pastille de l'escalier, le plan restant derrière,
  flou et assombri ; en rouvrant la carte, elle se rétrécit et rentre dans la pastille. On sent qu'on a changé de niveau
  sans rien ajouter à l'écran.
- C'est la règle pour toutes les cartes : un plan par zone, les sous-lieux et les salles cachées sont des scènes.

## L'histoire, recousue

- Le Chaudron Fêlé est bâti sur les ruines du **Relais des Veilleurs**, les anciens gardiens de la Lanterne d'Aube.
  Ils tenaient compagnie à la Dame et entretenaient sa lumière. Tout le monde l'a oublié, même Berthe.
- **Ossian** n'est pas un veilleur : c'est un vieil aveugle qui **sait**, le gardien des vieilles histoires. Les
  veilleurs sont pour lui une légende de sa grand-mère.
- **La crypte menait autrefois au puits** par un tunnel, aujourd'hui effondré. Le puits était la seconde entrée des
  veilleurs : c'est là qu'ils ont caché leur codex, le parchemin des runes.
- Il y a sept jours, **Gaspard** a pris le Cœur de l'Aube au sanctuaire. Il n'y avait pas encore de mur de brume
  (c'est le départ du Cœur qui l'a créé), la Dame dormait et plus personne ne gardait le sanctuaire. Marchand de
  babioles perdu en coupant par le bois, il a cru trouver un bijou qui ferait sa fortune : un étourdi cupide, pas un
  méchant, qui a peur depuis que la brume est tombée. La pierre gardait un reste de lumière, qui
  **s'est éteint ce soir, la septième nuit** : c'est pour ça que la Grise descend dans les rues ce soir.
- La Dame, sans veilleurs puis sans lumière, s'est endormie et **a oublié son propre nom**. Ses feux-follets lui
  amènent des enfants pour qu'elle ne soit plus seule. Quand le groupe l'appelle par son nom, c'est comme si les
  veilleurs revenaient.
- **Le mur de brume** n'existe que depuis le départ du Cœur. Brac connaît les repères du bois d'avant ; la carte des
  veilleurs montre le vieux chemin qu'ils prenaient à travers la brume. L'un ne suffit pas sans l'autre.
- Le lendemain, la brume est toujours là, et la roulotte de Gaspard est vide : le groupe fait le lien lui-même.

## La chaîne principale

### La première nuit, à Combeloup

1. **Brac**, dès son premier discours, plante la graine : « Ce bois, je le connais comme ma poche. Vingt ans de
   patrouilles. Si seulement je pouvais passer cette porte, je vous y mènerais moi-même. » Il ne donne rien d'autre.
2. **Berthe envoie à la cave**, de trois façons :

   | Comment | Le lard | La cave |
   |---|---|---|
   | La mission du tableau | récompense de Berthe, après la cave | en mission |
   | Chiper le lard près de la cheminée, se faire gronder | rien : il faudra l'acheter plus tard à Berthe | en pénitence, sans récompense |
   | La charmer (Barde, Mage, ou jet de Charme) | « Bon, ça va pour cette fois, prenez ça » : tout de suite | elle demande quand même qu'on descende, sans rien de plus |

   Le lard remplace le pain du four.
3. **La cave** : Pff est vaincu ou convaincu, et dans les deux cas **il reste avec le groupe**. En inspectant la cave,
   Pff renifle un vieux mur gravé d'un creux en forme de rune. Le Rôdeur ou le Cœur-sauvage lui parlent :
   « Ça sent pareil… là-haut ! »
4. **Le vieux mur de la cave**, si on y va d'abord : la rune, qu'on ne sait pas lire (le Mage hésite : laquelle ?). L'intrigue renvoie à
   la chambre : « Les anciens disaient que les veilleurs écrivaient leurs secrets là où ils dormaient… »
5. **La chambre** (à l'étage) : pas de passage secret. Derrière la tête du lit, une vieille feuille clouée au mur,
   jaunie : **le poème des veilleurs**. On la prend ; elle s'ouvre comme le parchemin (voir le texte plus bas).
6. **Le faux chemin, le moulin** : la deuxième strophe mène aussi bien au moulin qu'au puits. Ce n'est pas une
   impasse : le chat de Corvine y est. La troisième strophe départage (l'eau qui dort, où la lune se mire).
7. **Le puits** (obligatoire) : on entend chanter tout au fond. On y descend ; « compte les pierres » mène à une niche
   entre les pierres, au-dessus de l'eau, où dort dans une toile cirée **le codex des veilleurs** (le parchemin :
   cinq runes et leur sens, l'alphabet). Et la **vision** : Lisette vivante, la Dame qui chante, le Loup de cendre
   couché devant le sanctuaire, qui ne bouge pas tant qu'on n'approche pas.
8. **Retour à la cave** : sans le parchemin, le **Mage** peut tenter une rune au hasard (talent, jet d'Esprit
   difficile) ; raté, l'indice et la quête de l'alphabet s'annoncent. Avec le parchemin déroulé contre le mur, on
   choisit **laquelle tracer parmi quatre runes dessinées** (en comparant au parchemin) : une mauvaise grésille et
   donne une décharge (1 PV), la bonne (la Porte) s'allume et **la crypte** s'ouvre. La rune se trace à main levée sur
   la pierre, à l'encre de givre, et y reste tant qu'on ne repart pas. Elle
   raconte les veilleurs par le décor : des noms effacés par le temps, la table où ils préparaient leurs rondes, et
   dessus **la carte des veilleurs**, gravée en relief. Au fond, le tunnel effondré souffle un air humide, et l'on
   entend tout bas la chanson du puits : on comprend qu'il y menait. Personne ne dit à quoi sert la carte.
8 bis. **Ossian**, avec la carte et la vision : il lit la carte du bout des doigts, et la légende de la Dame se
   débloque (le retournement : la Grise n'est pas un monstre). Avant, il ne parle que de la Grise qui fait peur :
   « Elle descend quand la brume monte. Elle prend les enfants qui traînent dehors. » Après : « Une dame qui chante ?
   Alors c'est vrai, ce que disait ma grand-mère… La Grise n'a pas toujours été grise. On l'appelait la Dame de
   l'Aube. Des veilleurs gardaient sa lumière… Si elle chante encore, c'est qu'elle est bien seule. » Il ne donne
   jamais son nom (gardé pour le ravin). Sa pastille se rallume sur la carte quand il a du nouveau.
9. **La forêt, la nuit** : lisière, puis sous-bois, jusqu'au **mur de brume** de la **Combe aux Échos**. Impossible de passer. La cloche de
   Berthe rappelle le groupe.
10. On dort à l'auberge.

**Le poème des veilleurs** (dans la chambre) :

> **Aux veilleurs qui viendront**
>
> Quand la Grise descend sur la vallée
> Et que meurent les lanternes du soir,
> Ce que les veilleurs ont su garder,
> L'eau le cache, tout au fond du noir.
>
> Cherche la pierre taillée en rond,
> Cherche la roue qui grince dans le vent,
> Cherche l'eau qui chante sa chanson
> Pour qui sait l'écouter, patiemment.
>
> Mais là-dessous, la chanson s'affole :
> Elle court comme le fleuve en crue.
> Il faut la musique qui la console,
> Celle que la Dame a perdue.
>
> Et l'eau qui court ne garde rien :
> Elle passe, et file sans un regard.
> Seule l'eau qui dort se souvient,
> Là où la lune se mire, le soir.
>
> Descends sans peur où le jour se retire,
> Compte les pierres, une à une, en bas :
> Ce que la brume ne sait pas lire,
> Une main de veilleur l'a mis là.

La deuxième strophe trompe (la meule ou la margelle, la roue du moulin ou celle du seau, la rivière ou la berceuse
du puits) ; la troisième annonce la berceuse folle et la musique perdue de la Dame ; la quatrième départage ; la
dernière dit quoi faire en bas.

**La boîte à musique de la Dame.** Gaspard l'a prise au sanctuaire avec le Cœur, et la vend cher (16 pièces) comme
une « boîte à musique ancienne », une petite lanterne sur le couvercle. Au fond du puits, la berceuse court, folle.
Le **Barde** tente de la rejouer (talent, jet de Charme) : sans la boîte c'est difficile, et un raté dit qu'il faudrait
un instrument (« au village, quelqu'un vend des choses venues de loin ») et ouvre la quête « La musique perdue ».
Avec la boîte ouverte, le jet devient facile : la berceuse se calme, la pierre pivote sur la niche. Le barde
reconnaît la mélodie (« comme sortie d'une boîte à musique ») : c'est l'indice vers Gaspard. Plus de secours
« desceller la pierre » : il faut les missions pour payer, ce qui fait passer par la cave. Elle resservira à la fin,
rendue à la Dame.

### Le matin

11. Nouvelle scène : la salle au réveil. La brume est toujours là, la roulotte de Gaspard est vide, Brac prend son
    café. **Son nouveau sujet ne s'ouvre que si l'on a vu le mur de brume** : « Vous êtes allés jusque-là ? Alors
    écoutez bien. » Il donne la route sous forme de souvenirs : « Depuis le chêne foudroyé, le soleil dans le dos,
    jusqu'au ruisseau qui coule à l'envers ; ne jamais marcher sur la mousse… »
12. À la fin de la conversation, les boutons habituels (carte, talent, sac). **Si on montre la carte des veilleurs
    à Brac** (celle de la crypte), il la reconnaît, y retrouve sa route et la marque : une nouvelle mission s'ouvre
    (« Le passage de Brac »). Pas de tracé, pas de mini-jeu : montrer la carte suffit.
    Si on retourne voir Brac sans l'avoir montrée : « Si seulement vous aviez une vieille carte de ce bois… »
13. La mission ouverte, on peut s'aventurer dans le bois : le passage à travers le mur de brume est praticable.
    Départ à l'aube.

### Le Bois-Noir (le donjon)

La carte de la forêt est **dans l'ombre** : on ne voit que ce qu'on a découvert, et chaque lieu découvert dévoile ses
voisins. **Rythme** : beaucoup d'énigmes à la suite, il faut alterner avec des moments d'une autre nature (l'énigme
parlée du héron, le combat de la clairière, la rencontre du Loup).

14. L'orée, puis **le passage des veilleurs**, à travers la Combe aux Échos.
15. **Un carrefour dans l'ombre**, d'où partent le ravin et les terriers (tous deux obligatoires). On va et vient :
    - **le ravin** : on descend (corde ou Cœur-sauvage). Sur la paroi, une grande fresque de la Dame, criblée de
      trous : on ne peut rien lire. Pff, gêné : « Pff a peut-être un peu pris des cailloux brillants. Pour les
      cousins. Un tout petit peu. » ;
    - **les terriers** : Pff guide jusqu'au trésor de ses cousins, qui ont arraché les pierres de couleur de la
      fresque. On les récupère :
      - en négociant (le lard, une saucisse, une chanson du Barde, un objet brillant du sac) ;
      - ou en combattant : on a les pierres, mais les cousins sont fâchés, Pff boude, et à la clairière les
        brumelins ne l'écoutent plus ;
    - **retour au ravin** : on remet les pierres, la fresque se reforme. Sous la Dame, un éboulis cache une
      inscription : le **Guerrier soulève les rochers** (jet de Force ; raté, un rocher roule et blesse un peu). Des
      runes apparaissent… qu'on ne sait pas lire. Il faut **penser à sortir le codex des veilleurs** (trouvé dans le
      puits) : utilisé ici, on lit **son nom, Albe**, qui s'inscrit dans le journal
      (« aube » en vieux français : la Dame Grise était autrefois la Dame de l'Aube).
16. Au fond du ravin, **le gué du héron** et son énigme (conservée).
17. **La clairière des brumelins**, où Gaspard est prisonnier :
    - **on l'aide** (combat, discrétion, ou Pff qui parle aux cousins, si on ne les a pas combattus aux terriers) : il avoue tout, rend le Cœur, rentre s'excuser
      au village et sera à la fête. Il peut aussi donner sa loupe ;
    - **on l'abandonne** : en repassant plus tard, on fouille et on trouve le Cœur dans les fourrés. Gaspard reste
      prisonnier ; à la fête, sa place est vide, et la Dame le remarque : « Il en manque un. »
18. **Le Loup de cendre** : la saucisse ou le lard, le Cœur (avec le secret des pierres), la parole, ou le combat.
19. **Le sanctuaire** :
    - **le nom l'apaise** : appelée par son nom, la Dame arrête sa berceuse, et on peut approcher de l'autel.
      Le jeu dit : « Appelez-la, tous ensemble, à voix haute. » Le groupe crie le nom dans la pièce, puis l'un d'eux
      le tape (pas de micro : la reconnaissance vocale comprend mal les enfants et les mots inventés). Le jeu n'a
      **jamais retenu le nom** : il fallait le noter. Après un essai raté, un indice (« Quatre lettres… comme le lever
      du jour, en vieux français. »). Sans le nom : résister à la berceuse (un jet d'Esprit difficile) ;
    - **le Cœur la réveille** : la lumière revient, la Grise recule ;
20. **Lisette** ne veut pas partir : « Elle est toute seule, je reste avec elle. » **Le cheval de bois de Tilo** la
    convainc : « Il est jaloux, hein ? Bon… on rentre. » Sans lui : le Barde ou un jet de Charme, plus difficile.
21. Retour et fête au village.

## Les détours facultatifs

| Détour | Ce qu'il donne | Où ça sert |
|---|---|---|
| Tilo, à l'écurie | l'anecdote de la lumière bleue, **le cheval de bois** | convaincre Lisette |
| Le chat de Corvine (voir ci-dessous) | **le verre de lune** | lire les pierres dressées |
| Les pierres dressées | le secret du Loup | apaiser le Loup avec le Cœur |
| Les amulettes de Gaspard | Gaspard avoue dès la première nuit | la clairière se passe autrement |

**Le chat de Corvine** est dans **la chambre de Lisette, sous le toit du moulin**. Lisette le nourrissait en cachette.
Le grenier de l'écurie disparaît.
- En montant : « Ici, il fait noir comme dans un four. Vous ne voyez même pas vos doigts. Le plancher craque.
  Quelque part, quelque chose bouge… Deux petits points d'or clignent dans l'obscurité, puis disparaissent. »
- Sans lumière, la fouille ne montre rien. Avec le briquet (s'éteint vite), la lanterne ou le sort du Mage, la pièce
  apparaît : les indices de Lisette, et le chat perché sur une poutre.
- Pour l'attraper : le lard, le Rôdeur (approche sans bruit) ou le Cœur-sauvage (parle aux bêtes).
- Rendu à Corvine, il vaut **le verre de lune**, un éclat de verre vert. Les gravures des pierres dressées sont
  illisibles sans lui (lecture décodée) ; le Rôdeur ou le Mage peuvent y arriver, plus difficilement.

## L'argent

Il achète des aides, avec un plafond (le tableau ne rapporte pas à l'infini) :
- chez Gaspard : la lanterne, la loupe ou le verre rouge (lecture décodée) ;
- chez Berthe : le lard, si on l'a perdu en chipant ;
- chez Gaspard : la boîte à musique (16 pièces), obligatoire pour le puits : 10 au départ, il faut donc au moins
  deux missions (une de plus si la cave a été faite en pénitence).

## Les objets

| Objet | Où on le trouve | Où il sert |
|---|---|---|
| Briquet | sac de départ | éclairer (brièvement) |
| Lanterne | achetée à Gaspard | éclairer la chambre de Lisette |
| Lard | Berthe (mission, charme, ou achat) | attirer le chat ; le Loup |
| Poème des veilleurs | la chambre | mener au puits |
| Boîte à musique | Gaspard (16 pièces) | calmer la berceuse du puits, avec le barde ; la rendre à la Dame |
| Codex des veilleurs (le parchemin) | le puits | ouvrir la crypte ; lire le nom dans le ravin |
| Carte des veilleurs | la crypte | Ossian (avec la vision) ; la montrer à Brac ouvre le passage |
| Pierres de la fresque | les terriers (cousins de Pff) | reformer la fresque du ravin |
| Nom de la Dame (Albe) | la fresque du ravin (décodée) | arrêter la berceuse |
| Verre de lune | Corvine (contre le chat) | lire les pierres dressées |
| Cheval de bois | Tilo | convaincre Lisette |
| Loupe | Gaspard (achat, ou s'il est sauvé) | lecture décodée |
| Cœur de l'Aube | Gaspard (aveu, achat) ou la clairière | le Loup ; réveiller la Dame |

## Ce qui disparaît

- Le morceau de carte du puits, la carte d'Ossian et le sentier caché (doublon avec Brac et la crypte).
- La pièce ancienne et la médaille des veilleurs : le nom de la Dame suffit à gagner sa confiance.
- L'escalier caché de la chambre et les combles : un seul passage secret dans l'auberge (le mur de la cave).
- Ossian « dernier veilleur » : c'est un vieillard qui sait.
- Le lien inexpliqué entre la pièce et le secret du Loup.
- Le pain du four, remplacé par le lard près de la cheminée.
- La lanterne donnée par Tilo (il ne donne plus que le cheval de bois).
- Les herbes de veille de Corvine (doublon avec le nom de la Dame).
- Le grenier de l'écurie (le chat passe au moulin).
- Les « 2 indices sur 4 » pour partir, remplacés par le passage de Brac.

## Ce qu'on retient : le journal et le carnet

**Le journal retient les pistes, le carnet retient les réponses.**

- **Les répliques qui comptent** : quand un personnage (ou le conteur) dit quelque chose d'important, ce passage de sa
  réplique s'allume en doré quand la voix le prononce, et une bulle « Noté dans le journal » apparaît.
  Exemple, Brac : « Ce bois, je le connais **comme ma poche**. » → noté : « Connaît le Bois-Noir comme sa poche :
  vingt ans de patrouilles. »
- **L'onglet « Ce qu'ils ont dit »** du journal : un portrait par personnage rencontré, qui il est, et dessous ses
  phrases notées, dans l'ordre où on les a entendues. Les indices actuels (la lumière bleue, la légende…) y sont rangés
  sous le personnage qui les a donnés. C'est l'aide-mémoire « qui sait quoi » : bloqué au mur de brume, on y relit
  « Brac connaît le bois ».
- **Garde-fou** : on ne colore que des **pistes** (qui sait quoi, où chercher), jamais des **solutions**. Le nom de la
  Dame, la route de Brac, un code : jamais colorés, jamais notés par le jeu.
- **Le carnet d'enquête**, à imprimer avec les fiches : des lignes pour noter ce qu'on découvre, l'alphabet des
  veilleurs à recopier quand on trouve le modèle runique, une petite grille pour la route de Brac. C'est là que les
  enfants notent les réponses qu'ils ont trouvées eux-mêmes.

## Les modules de jeu (rangés dans l'Atelier)

Plus utilisés dans la campagne (principe 7) : ils restent essayables dans l'Atelier, pour plus tard.
Des « fonctions » génériques, posées dans n'importe quelle scène avec leurs réglages.

| Module | Principe | Exemple d'aide qui le rend faisable |
|---|---|---|
| Sons | écouter une suite, la refaire (existe déjà : le puits) | le Barde ralentit les sons |
| Taquin | reconstituer un dessin en 4, 8, 16 ou 32 cases | un croquis : le modèle en transparence |
| Lecture décodée | texte flou (loupe), caché dans des hachures (verre rouge), à l'envers (miroir), en runes (alphabet) | la loupe, le verre rouge, le verre de lune, le modèle runique |
| Chemin | tracer une route sur une grille à partir d'indications | la carte des veilleurs sert de plateau |
| Regard | une image (ou une suite) vue quelques secondes, puis un personnage nous interroge | à placer dans la campagne |
| Relier les points | redessiner une rune ou une constellation | le modèle runique |
| Cadenas à symboles | trois roues, code trouvé ailleurs | le papier où le code est noté |
| Différences | deux images à comparer | le Rôdeur, l'œil de lynx |

Un seul système d'aides, commun à tous : un objet du sac, un drapeau ou un talent modifie le jeu en cours.

## À trancher

- Rien pour l'instant.

## Ordre de travail

1. Les modules de jeu, le système d'aides, la page de test — **fait** (16fb439).
1 bis. Les répliques qui comptent (passage doré, onglet « Ce qu'ils ont dit ») et le carnet d'enquête à imprimer.
2. La chaîne de l'auberge : Berthe et le lard, Pff qui reste, le poème de la chambre, le puits (codex et vision),
   la crypte (carte, tunnel effondré), Ossian débloqué.
   - **Fait** : la cave calme et le vieux mur (la rune, le « ? » qui renvoie à la chambre), le poème de la chambre,
     le faux chemin du moulin, le puits (le parchemin dans la niche, la vision), la crypte (noms effacés, table des
     rondes, carte en relief, tunnel effondré), Ossian en deux temps (la Grise, puis la Dame avec carte + vision).
     L'escalier caché et les combles sont retirés.
   - Les mini-jeux de la rune et du puits sont remplacés par des jets (Mage, Barde), avec l'animation de la rune.
   - Reste : le lard, Pff qui reste avec le groupe.
     Image à générer : `img-crypte` (`img-combles` n'est plus utile).
3. La chambre de Lisette au moulin avec le chat (le grenier noir : le briquet ou le Mage l'allument ; puis attirer
   le chat : le lard, ou le talent du Rôdeur ou du Cœur-sauvage ; deux ratés et il file se cacher, à retrouver plus
   tard), Corvine et le verre de lune, Tilo et le cheval de bois.
4. La nuit dans la forêt, le mur de brume, le matin avec Brac (montrer la carte ouvre le passage).
5. Le Bois-Noir dans l'ombre : le carrefour, le ravin et sa fresque, les terriers, la clairière et Gaspard, le sanctuaire et la nouvelle fin.
6. Les voix.
