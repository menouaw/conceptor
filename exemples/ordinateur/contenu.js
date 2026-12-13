/* Contenu de la carte: l'ordinateur et ses composants physiques
   (niveau notions; contextes: choisir un ordinateur, comprendre le logiciel;
   fil rouge: le produit scalaire [10, 2, 1] @ [5, 5, 5] = 65).
   Balisage: **gras** = notion clef, *italique* = exemple / terme anglais, __souligné__ = piège, `code`. */
const CONCEPT = {
  slug: "ordinateur",

  centre: {
    id: "ordinateur",
    icone: "boitier",
    titre: "Ordinateur",
    largeur: 600,
    hauteur: 360,
    scene: "carte-mere",
    plongee: "fil-rouge",
    plongeeConsigne: "Suis le calcul de `[10, 2, 1] @ [5, 5, 5]` **pas à pas**: du fichier sur le disque jusqu'à l'unité de calcul, avec le **temps d'attente** de chaque étape.",
    definition: [
      "Un **ordinateur** est une machine qui **exécute des instructions** sur des **données**, toutes codées en binaire. Trois fonctions se partagent le travail: le **processeur calcule**, la **mémoire garde**, la **carte mère fait circuler**. Programme et données vivent dans la même mémoire: c'est l'**architecture de von Neumann**.",
      "La mémoire est organisée en **étages**: [[registres|registre]], caches, mémoire vive, stockage. Plus un étage est **proche du processeur**, plus il est **rapide**, **petit** et **cher**; seul le dernier **garde tout hors tension**. Presque tout le travail d'un ordinateur consiste à **faire monter les données** vers le processeur au bon moment."
    ],
    allegorie: "C'est une **cuisine de restaurant**. Le **chef** (processeur) ne cuisine que ce qui est **dans ses mains** (registres); son **plan de travail** (cache) est minuscule mais à portée de bras; le **réfrigérateur** (mémoire vive) est à quelques pas et se vide chaque soir; la **réserve du sous-sol** (stockage) garde tout, mais chaque aller-retour prend une éternité. Les **couloirs** (carte mère) relient le tout, et une **brigade de cent commis** (carte graphique) épluche des légumes tous en même temps.",
    exemple: {
      texte: [
        "Le fil rouge de cette carte: le **produit scalaire** de deux vecteurs. Le résultat vaut 10×5 + 2×5 + 1×5 = **65**.",
        "Pour arriver à 65, les six nombres font le trajet **disque → mémoire vive → cache → registres → unité de calcul**, puis le résultat repart vers l'écran. Le calcul prend quelques [[cycles|cycle]]; le trajet, des millions."
      ],
      code: "import numpy as np\na = np.array([10, 2, 1])   # en mémoire vive\nb = np.array([5, 5, 5])\nprint(a @ b)               # produit scalaire: 65"
    },
    pieges: [
      "__L'«unité centrale» n'est pas le processeur__: dans le langage courant, c'est le boîtier entier; le processeur n'en est qu'une puce.",
      "__Un ordinateur rapide n'est pas seulement un processeur rapide__: s'il attend ses données, sa vitesse ne sert à rien (voir *Goulot d'étranglement*).",
      "__«Mémoire» désigne deux choses très différentes__ dans les fiches techniques: la mémoire vive (16 Go, s'efface) et le stockage (512 Go, permanent)."
    ],
    qcm: {
      question: "Pendant le calcul de `[10, 2, 1] @ [5, 5, 5]`, où les six nombres se trouvent-ils **au moment précis** où le processeur les multiplie?",
      choix: [
        "Dans les registres du processeur.",
        "Une copie reste aussi en mémoire vive.",
        "Seulement sur le disque."
      ],
      bonnes: [0, 1],
      explication: "Le processeur ne calcule que sur ses registres; les étages plus lents gardent des copies, et le disque n'est lu qu'au chargement."
    }
  },

  anneaux: [
    { id: "composants", nom: "Composants", aide: "les pièces physiques et ce que chacune fait de l'information", icone: "engrenage" },
    { id: "avant", nom: "Prérequis", aide: "à savoir avant, et le voisin souvent confondu: le logiciel", icone: "couches" },
    { id: "usage", nom: "Achat et logiciel", aide: "choisir un ordinateur, comprendre ce que le code demande à la machine, et les limites", icone: "lieu" }
  ],

  /* Cadrans: un même découpage pour les trois anneaux, la lecture de von Neumann.
     Ordre des aiguilles d'une montre depuis le haut: Calcul à droite (comme le processeur dans la figure),
     Mémoire en bas (les barrettes et le disque), Échanges à gauche (micrologiciel, écran). */
  axe: "Ce que l'élément fait de l'information: la **transformer** (calcul), la **garder** (mémoire) ou la **faire circuler** entre les pièces (échanges)",
  secteurs: [
    { id: "calcul", nom: "Calcul", aide: "transformer l'information: exécuter les instructions" },
    { id: "memoire", nom: "Mémoire", aide: "garder l'information, sur plusieurs étages plus ou moins rapides" },
    { id: "echanges", nom: "Échanges", aide: "faire circuler l'information entre les pièces, et les réveiller au démarrage" }
  ],

  noeuds: [
    /* ---------- Anneau 1: les composants ---------- */
    {
      id: "processeur", anneau: "composants", importance: 1, secteur: "calcul", icone: "processeur",
      titre: "Processeur", sous: "exécute les instructions",
      anglais: "CPU",
      definition: [
        "Le **processeur** répète sans fin le même cycle: **chercher** une instruction en mémoire, la **décoder**, l'**exécuter**, puis passer à la suivante. Il calcule dans son [[unité arithmétique et logique|ual]], sur des nombres posés dans ses **[[registres|registre]]**.",
        "Il contient plusieurs **[[cœurs|coeur]]**, chacun capable de suivre son propre programme, et chaque cœur dispose d'**unités vectorielles** qui traitent 4, 8 ou 16 nombres d'un coup."
      ],
      allegorie: "C'est le **chef**: il lit la recette ligne à ligne et ne travaille que sur ce qu'il tient en main. Un chef très rapide qui attend ses ingrédients reste les bras croisés.",
      exemple: {
        texte: "Pour notre produit scalaire, un cœur enchaîne trois multiplications-additions. Une seule instruction le fait sur les trois paires à la fois grâce aux unités vectorielles.",
        code: "; ce que fait le cœur, simplifié\nacc = 0\nacc = acc + 10*5   ; 50\nacc = acc + 2*5    ; 60\nacc = acc + 1*5    ; 65"
      },
      pieges: [
        "__Plus de cœurs n'accélère pas un programme qui n'en utilise qu'un__: il faut que le travail soit découpé.",
        "__La fréquence (GHz) ne compare que des processeurs de même famille__: un processeur récent fait plus de travail par cycle.",
        "__«Un processeur traite un nombre à la fois» est faux__: ses unités vectorielles calculent déjà plusieurs nombres par instruction."
      ],
      qcm: {
        question: "Un programme n'utilise qu'**un seul cœur**. On passe d'un processeur 4 cœurs à 8 cœurs, même fréquence, même famille. Qu'est-ce qui est vrai?",
        choix: [
          "Le programme va deux fois plus vite.",
          "Le programme va à peu près à la même vitesse.",
          "On peut lancer d'autres programmes en parallèle sans le ralentir."
        ],
        bonnes: [1, 2],
        explication: "Un programme non découpé n'occupe qu'un cœur; les cœurs en plus servent aux autres programmes."
      }
    },
    {
      id: "carte-graphique", anneau: "composants", importance: 2, secteur: "calcul", icone: "carte-graphique",
      titre: "Carte graphique", sous: "des milliers de petits cœurs",
      anglais: "GPU",
      definition: [
        "La **carte graphique** contient un processeur spécialisé formé de **milliers de petits cœurs** qui appliquent **la même opération à beaucoup de données en même temps**. Conçue pour calculer les pixels d'une image, elle sert aussi au calcul scientifique et à l'apprentissage automatique.",
        "Elle a sa **propre mémoire** ([[mémoire vidéo|memoire-video]]): les données doivent y être **copiées** par la carte mère avant le calcul, puis le résultat recopié en sens inverse."
      ],
      allegorie: "C'est une **brigade de cent commis**: chacun est moins habile que le chef, mais ensemble ils épluchent cent pommes de terre d'un coup. Pour trois pommes de terre, le temps de les apporter à la brigade dépasse le travail lui-même.",
      exemple: {
        texte: "Pour `[10, 2, 1] @ [5, 5, 5]`, trois cœurs calculent 50, 10 et 5 **en même temps**, puis on additionne. Mais copier les vecteurs dans sa mémoire coûte bien plus que trois multiplications.",
        code: "import cupy as cp              # NumPy sur carte graphique\na = cp.array([10, 2, 1])       # copie vers la mémoire vidéo\nb = cp.array([5, 5, 5])\nprint(int(a @ b))              # calcul, puis copie du résultat: 65"
      },
      pieges: [
        "__La carte graphique calcule: elle ne fait pas qu'afficher__. Elle se range dans le calcul, pas dans les échanges.",
        "__Elle ne gagne que sur les gros volumes__: pour de petits calculs, la copie et le lancement coûtent plus que le travail.",
        "__Une carte graphique «intégrée» partage la mémoire vive__ avec le processeur: moins puissante, mais sans copie."
      ],
      qcm: {
        question: "Dans quels cas la carte graphique a-t-elle **le plus de chances** d'aller plus vite que le processeur?",
        choix: [
          "Un produit scalaire de trois nombres, calculé une fois.",
          "Le même calcul appliqué à des millions de nombres.",
          "L'image d'un jeu, où chaque pixel se calcule de la même façon."
        ],
        bonnes: [1, 2],
        explication: "Elle gagne quand beaucoup de données subissent la même opération, assez pour amortir la copie."
      }
    },
    {
      id: "cache", anneau: "composants", importance: 1, secteur: ["calcul", "memoire"], icone: "eclair",
      titre: "Mémoire cache", sous: "la mémoire dans le processeur",
      definition: [
        "La **mémoire cache** est une petite mémoire très rapide **gravée dans le processeur**, en **trois niveaux**, du plus petit et rapide au plus grand et lent: le **L1** (32 à 64 Ko **par cœur**, environ 4 [[cycles|cycle]]), le **L2** (0,5 à 2 Mo **par cœur**, environ 14 cycles) et le **L3** (8 à 64 Mo **partagés** par tous les cœurs, environ 40 à 50 cycles). La donnée est cherchée dans le L1, puis le L2, puis le L3, et seulement ensuite en mémoire vive (environ 400 cycles).",
        "Elle garde une **copie des données récemment utilisées et de leurs voisines**: quand le processeur demande une donnée, elle copie toute une **[[ligne de cache|ligne-de-cache]]** de 64 octets. Si la donnée y est, il la reçoit presque aussitôt; sinon (**[[défaut de cache|defaut-de-cache]]**), il attend la mémoire vive, environ 100 fois plus lente.",
        "C'est l'une des clefs de la **performance**: un processeur trouve d'ordinaire plus de 90 % de ses données dans le cache. À fréquence égale, un processeur au **L3 plus grand** peut être nettement plus rapide sur les programmes qui brassent beaucoup de données (jeux, calcul, bases de données)."
      ],
      allegorie: "C'est le **plan de travail** du chef, en trois cercles: la planche sous ses mains (L1), son comptoir (L2), l'étagère commune à toute la brigade (L3). Tant que l'ingrédient est à portée, le chef ne bouge pas; sinon, il part au réfrigérateur.",
      plongee: "etages",
      plongeeConsigne: "Fais lire au processeur un tableau **dans l'ordre**, puis **au hasard**. Compare les défauts de cache et le temps perdu à attendre.",
      exemple: {
        texte: "Parcourir un grand tableau **dans l'ordre** profite du cache: une ligne de 64 octets apporte 8 nombres d'un coup. Le parcourir **au hasard** provoque un défaut de cache presque à chaque lecture: le même calcul peut être dix fois plus lent."
      },
      pieges: [
        "__On ne pilote pas le cache directement__: c'est le matériel qui décide quoi garder; le programmeur l'aide en lisant ses données dans l'ordre.",
        "__Le cache est volatile__, comme la mémoire vive: tout disparaît à l'extinction.",
        "__Plus de cache ne compense pas tout__: si les données sont lues au hasard dans un grand volume, elles n'y restent jamais.",
        "__Une fiche technique n'affiche souvent que le L3__: c'est le niveau qui varie le plus d'un modèle à l'autre, et celui à comparer."
      ],
      qcm: {
        question: "Un programme lit **10 millions de nombres dans l'ordre**, puis les mêmes **au hasard**. Qu'est-ce qui est vrai?",
        choix: [
          "La lecture dans l'ordre provoque moins de défauts de cache.",
          "La lecture au hasard fait davantage attendre le processeur.",
          "Les deux lectures prennent le même temps: ce sont les mêmes nombres."
        ],
        bonnes: [0, 1],
        explication: "Dans l'ordre, chaque ligne de cache apporte les prochains nombres; au hasard, presque chaque lecture va jusqu'à la mémoire vive."
      }
    },
    {
      id: "memoire-vive", anneau: "composants", importance: 1, secteur: "memoire", icone: "barrette",
      titre: "Mémoire vive", sous: "l'espace de travail, effacé à l'arrêt",
      anglais: "RAM",
      plongee: "debordement",
      plongeeConsigne: "Ouvre des programmes jusqu'à **remplir** la mémoire vive, observe ce qui part sur le disque, puis **coupe le courant**: qu'est-ce qui reste?",
      definition: [
        "La **mémoire vive** contient **tout ce qui travaille en ce moment**: le système, les programmes ouverts et leurs données. Chaque [[octet|bits-octets]] y a une **[[adresse]]**, et le processeur peut lire n'importe laquelle en environ 100 nanosecondes.",
        "Elle est **[[volatile]]**: sans courant, elle s'efface. Un programme lancé est d'abord **copié du stockage vers la mémoire vive**; un document non enregistré n'existe que là."
      ],
      allegorie: "C'est le **réfrigérateur de la cuisine**: tout ce qui sert au service du jour y est rangé, à quelques pas du chef. Le soir, on le vide; ce qui n'a pas été remis à la réserve est perdu.",
      exemple: {
        texte: "Une fiche indique *16 Go DDR5*: 16 milliards d'octets de mémoire vive, de génération DDR5. Un navigateur avec 30 onglets peut en occuper 4 à 6 à lui seul."
      },
      pieges: [
        "__Mémoire vive et stockage ne se remplacent pas__: ajouter un disque de 2 To ne donne pas un octet de mémoire vive en plus.",
        "__Quand elle est pleine, l'ordinateur ne s'arrête pas: il ralentit__, car le système déplace une partie de son contenu sur le disque (voir *Échange sur disque*).",
        "__«Enregistrer», c'est copier de la mémoire vive vers le stockage__: avant cela, une panne de courant efface le travail."
      ],
      qcm: {
        question: "Tu écris un rapport depuis une heure sans l'enregistrer, et la batterie lâche. Où était ton texte?",
        choix: [
          "Sur le disque, puisque le traitement de texte y est installé.",
          "Dans le cache du processeur uniquement.",
          "En mémoire vive, et il est perdu (sauf enregistrement automatique)."
        ],
        bonnes: [2],
        explication: "Le programme est installé sur le disque, mais le texte en cours n'existe qu'en mémoire vive, qui s'efface sans courant."
      }
    },
    {
      id: "stockage", anneau: "composants", importance: 1, secteur: "memoire", icone: "disque",
      titre: "Stockage", sous: "garde tout, même éteint",
      definition: [
        "Le **stockage** garde fichiers, programmes et système **même sans courant**. Aujourd'hui, c'est le plus souvent un **[[SSD|ssd]]** (puces de mémoire flash, sans pièce mobile), parfois encore un **disque dur** (plateaux magnétiques qui tournent).",
        "Il est immense (500 Go à plusieurs To) mais **lent pour le processeur**: environ 50 microsecondes pour un SSD [[NVMe|nvme]], 5 à 10 millisecondes pour un disque dur, contre 100 nanosecondes pour la mémoire vive. Le processeur ne calcule **jamais** directement sur le disque."
      ],
      allegorie: "C'est la **réserve du sous-sol**: elle contient tout, même pendant les congés, mais personne ne cuisine là-bas. On y descend chercher un carton, qu'on remonte au réfrigérateur.",
      exemple: {
        texte: "Un SSD NVMe démarre Windows en 10 à 15 secondes; un disque dur, en une à deux minutes. C'est souvent **la meilleure amélioration** pour un vieil ordinateur.",
        code: "# le fil rouge, rangé sur le disque puis chargé\nnp.save(\"vecteurs.npy\", [[10, 2, 1], [5, 5, 5]])\na, b = np.load(\"vecteurs.npy\")   # disque → mémoire vive"
      },
      pieges: [
        "__Un stockage presque plein ralentit__: le système n'a plus de place pour son fichier d'échange ni pour ses fichiers temporaires.",
        "__SSD «SATA» et SSD «NVMe» ne vont pas à la même vitesse__: le second passe par un canal [[PCIe|pcie]] bien plus large.",
        "__Supprimer un fichier ne libère pas de mémoire vive__: ce sont deux étages différents."
      ],
      qcm: {
        question: "On remplace le disque dur d'un vieil ordinateur par un SSD, sans rien changer d'autre. Qu'est-ce qui s'améliore?",
        choix: [
          "Le temps de démarrage et d'ouverture des programmes.",
          "La quantité de mémoire vive disponible.",
          "La rapidité quand la mémoire vive déborde sur le disque."
        ],
        bonnes: [0, 2],
        explication: "Tout ce qui lit ou écrit le stockage accélère; la mémoire vive, elle, ne change pas."
      }
    },
    {
      id: "carte-mere", anneau: "composants", importance: 2, secteur: "echanges", icone: "circuit",
      titre: "Carte mère et bus", sous: "les couloirs entre les pièces",
      definition: [
        "La **carte mère** est le grand circuit sur lequel tout se branche: le processeur dans son **support**, les barrettes de mémoire vive, la carte graphique et le SSD dans des **connecteurs [[PCIe|pcie]]**, les prises USB, l'écran, le réseau.",
        "Ses pistes de cuivre forment des **bus**, des chemins de données dont la **largeur** et la **fréquence** fixent le **[[débit|debit]]**. Elle porte aussi la puce du **micrologiciel**."
      ],
      allegorie: "Ce sont les **couloirs et monte-charges** du restaurant: ils ne cuisinent rien, mais un couloir étroit ralentit tout le service.",
      exemple: { texte: "Une carte graphique branchée sur un connecteur PCIe 4.0 ×16 reçoit environ 32 Go/s; la mémoire vive DDR5, elle, en fournit au processeur plus de 60 Go/s." },
      pieges: [
        "__La carte mère décide de ce qu'on pourra ajouter plus tard__: nombre d'emplacements de mémoire, génération PCIe, type de processeur accepté.",
        "__Une pièce rapide sur un bus lent est bridée__ par le bus (voir *Goulot d'étranglement*)."
      ],
      qcm: {
        question: "Que fait la carte mère pendant le calcul de `[10, 2, 1] @ [5, 5, 5]`?",
        choix: [
          "Elle calcule une partie du produit scalaire.",
          "Elle transporte les nombres entre la mémoire vive et le processeur.",
          "Elle garde le résultat après l'extinction."
        ],
        bonnes: [1],
        explication: "La carte mère fait circuler l'information; elle ne calcule pas et ne garde rien hors tension (sauf les réglages du micrologiciel)."
      }
    },
    {
      id: "micrologiciel", anneau: "composants", importance: 2, secteur: "echanges", icone: "interrupteur",
      titre: "Micrologiciel", sous: "du bouton au système",
      anglais: "firmware",
      plongee: "demarrage",
      plongeeConsigne: "Appuie sur le bouton et suis le **démarrage pas à pas**. Retire ensuite une **barrette** ou le **disque**: où le démarrage s'arrête-t-il, et que dit l'ordinateur?",
      definition: [
        "Le **micrologiciel** est un petit programme gravé dans une puce de la carte mère, qui garde son contenu sans courant. C'est **le premier programme exécuté** à l'allumage: aujourd'hui l'**[[UEFI|uefi]]**, autrefois le BIOS.",
        "Il **teste** le matériel (l'**autotest**), **initialise** la mémoire vive et les connecteurs, cherche un **disque de démarrage**, puis passe la main au **[[chargeur d'amorçage|chargeur-amorcage]]**, qui copie le **[[noyau]]** du système en mémoire vive. Il ne sert plus ensuite, jusqu'au prochain démarrage."
      ],
      allegorie: "C'est **le premier arrivé le matin**: il allume les lumières, vérifie que les frigos tournent, ouvre la réserve, puis appelle le maître d'hôtel. Une fois le service lancé, on ne le voit plus.",
      exemple: { texte: "Au démarrage, une touche (souvent `Suppr`, `F2` ou `F12`) ouvre les réglages du micrologiciel: ordre de démarrage, fréquence de la mémoire, démarrage sécurisé." },
      pieges: [
        "__Le micrologiciel n'est pas le système d'exploitation__: il ne fait que le trouver et le lancer.",
        "__Écran noir et bips au démarrage__: souvent une barrette de mémoire vive mal enfoncée; l'autotest échoue avant même d'afficher quoi que ce soit.",
        "__«Aucun périphérique de démarrage»__ ne veut pas dire que le disque est vide: il peut être absent, débranché ou mal placé dans l'ordre de démarrage."
      ],
      qcm: {
        question: "Un ordinateur émet des bips et n'affiche rien. Qu'est-ce qu'on peut en déduire?",
        choix: [
          "Le micrologiciel s'exécute: c'est lui qui émet les bips.",
          "Le système d'exploitation est corrompu.",
          "Le disque de démarrage est forcément en cause."
        ],
        bonnes: [0],
        explication: "Les bips viennent de l'autotest du micrologiciel, avant toute lecture du disque: le système n'est pas encore en jeu."
      }
    },

    /* ---------- Anneau 2: prérequis et voisin confondu ---------- */
    {
      id: "instruction", anneau: "avant", importance: 1, secteur: "calcul", icone: "instruction",
      titre: "Instruction", sous: "une ligne de la recette",
      definition: [
        "Une **instruction** est un ordre élémentaire que le processeur sait exécuter: **charger** un nombre de la mémoire dans un registre, **additionner**, **multiplier**, **comparer**, **sauter** à une autre instruction. Un programme compilé n'est qu'une **longue suite d'instructions** rangée en mémoire, codée en binaire.",
        "Une ligne de Python comme `a @ b` devient des dizaines, voire des milliers d'instructions."
      ],
      allegorie: "C'est **une ligne de la recette**: «prendre deux œufs», «battre», «verser». Le chef ne comprend que des ordres aussi simples, mais il en exécute des milliards par seconde.",
      exemple: {
        texte: "Les instructions d'un cœur pour une étape du produit scalaire, dans un langage proche de la machine:",
        code: "charger   r1, [a+0]    ; r1 = 10\ncharger   r2, [b+0]    ; r2 = 5\nmultiplier r3, r1, r2  ; r3 = 50\nadditionner r0, r0, r3 ; total = 50"
      },
      pieges: [
        "__Chaque famille de processeurs a son propre jeu d'instructions__ (x86, ARM): un programme compilé pour l'un ne tourne pas tel quel sur l'autre.",
        "__Une instruction ne dure pas toujours un cycle__: une lecture en mémoire vive peut immobiliser le cœur des centaines de cycles."
      ],
      qcm: {
        question: "Que contient la mémoire vive pendant que ton programme tourne?",
        choix: [
          "Les instructions du programme.",
          "Seulement les données: les instructions restent sur le disque.",
          "Les données que les instructions manipulent."
        ],
        bonnes: [0, 2],
        explication: "Dans l'architecture de von Neumann, instructions et données partagent la même mémoire."
      }
    },
    {
      id: "horloge", anneau: "avant", importance: 3, secteur: "calcul", icone: "signal",
      titre: "Horloge", sous: "le rythme du processeur",
      definition: [
        "L'**horloge** envoie un signal régulier qui **cadence** le processeur: à chaque battement, il avance d'une étape. Sa **[[fréquence|frequence]]** se compte en gigahertz: 4 GHz, c'est 4 milliards de battements par seconde, soit un **[[cycle]]** de 0,25 nanoseconde.",
        "On mesure tous les délais en cycles: lire le cache L1 coûte environ 4 cycles, la mémoire vive environ 400."
      ],
      allegorie: "C'est le **métronome** de la cuisine: à chaque clic, chacun fait un geste. Accélérer le métronome ne sert à rien si le chef attend un ingrédient.",
      exemple: { texte: "Un processeur annoncé *3,5 GHz (jusqu'à 5,2 GHz)* tourne à 3,5 GHz en continu et monte à 5,2 GHz sur un ou deux cœurs, tant que la température le permet." },
      pieges: [
        "__La fréquence plafonne depuis vingt ans vers 5 GHz__: au-delà, la chaleur devient ingérable. Le progrès passe par plus de cœurs et plus de travail par cycle.",
        "__La fréquence «maximale» n'est pas tenue longtemps__ dans un portable fin (voir *Chaleur*)."
      ],
      qcm: {
        question: "Un processeur à 4 GHz attend une donnée en mémoire vive pendant 100 nanosecondes. Qu'est-ce qui est vrai?",
        choix: [
          "Il perd environ 400 cycles.",
          "À 5 GHz, il perdrait encore plus de cycles pour la même attente.",
          "Ces cycles perdus peuvent servir à un autre fil d'exécution du même cœur."
        ],
        bonnes: [0, 1, 2],
        explication: "100 ns × 4 milliards par seconde = 400 cycles; plus l'horloge est rapide, plus l'attente compte de cycles, d'où les techniques pour les occuper."
      }
    },
    {
      id: "bits-octets", anneau: "avant", importance: 3, secteur: "memoire", icone: "binaire",
      titre: "Bits et octets", sous: "l'unité de toute mémoire",
      definition: [
        "Un **bit** vaut 0 ou 1. Un **octet** regroupe 8 bits (256 valeurs). Toute information, nombres, lettres, pixels, instructions, est codée en octets.",
        "Les tailles se comptent en Ko, Mo, Go, To (mille, un million, un milliard, mille milliards d'octets). Un entier comme 10 occupe le plus souvent 8 octets: nos deux vecteurs pèsent 48 octets."
      ],
      allegorie: "Ce sont les **cases d'un casier à bouteilles**: chaque case est pleine ou vide, et c'est la disposition des cases pleines qui porte le sens.",
      exemple: {
        texte: "Le nombre 65, résultat du fil rouge, s'écrit en binaire:",
        code: "65 = 64 + 1\n   = 0100 0001   (un octet)"
      },
      pieges: [
        "__Un bit (b) n'est pas un octet (o, ou B en anglais)__: un réseau à 1 Gb/s transfère au plus 125 Mo/s.",
        "__Un disque de 1 To affiche environ 931 Go__ dans Windows: le fabricant compte en puissances de 1000, le système en puissances de 1024."
      ],
      qcm: {
        question: "Un tableau d'un **milliard** de nombres de 8 octets doit tenir en mémoire vive. Sur quelle machine peut-il tenir sans déborder?",
        choix: [
          "8 Go de mémoire vive.",
          "16 Go de mémoire vive.",
          "Un SSD de 1 To et 4 Go de mémoire vive."
        ],
        bonnes: [1],
        explication: "Il faut 8 milliards d'octets, soit 8 Go, en plus du système et des programmes: 16 Go laissent la marge; le SSD n'est pas de la mémoire vive."
      }
    },
    {
      id: "systeme-exploitation", anneau: "avant", importance: 2, secteur: "echanges", icone: "systeme",
      titre: "Système d'exploitation", sous: "logiciel, pas matériel",
      definition: [
        "Le **système d'exploitation** (Windows, macOS, Linux) est un **logiciel**, pas une pièce: il **partage** le matériel entre les programmes. Il donne à chacun son temps de processeur, sa part de mémoire vive, et parle aux périphériques par ses **[[pilotes|pilote]]**.",
        "Son cœur, le **[[noyau]]**, est copié en mémoire vive au démarrage par le chargeur d'amorçage. Un programme ne touche jamais le matériel directement: il **demande** au système."
      ],
      allegorie: "C'est le **maître d'hôtel**: il ne cuisine pas, mais décide quelle table est servie, qui utilise quel réfrigérateur, et transmet les commandes à la cuisine.",
      exemple: { texte: "Quand ton programme NumPy demande de la mémoire pour un tableau, c'est le système qui lui attribue des pages de mémoire vive; s'il n'y en a plus, c'est lui qui décide d'en déplacer sur le disque." },
      pieges: [
        "__«Mon ordinateur est lent» peut venir du logiciel__ (trop de programmes au démarrage, mises à jour en cours) aussi bien que du matériel.",
        "__Le même matériel peut faire tourner plusieurs systèmes__: c'est le micrologiciel qui choisit lequel démarrer."
      ],
      qcm: {
        question: "Ton programme demande 2 Go de mémoire pour un tableau. Qui décide où ces octets seront placés?",
        choix: [
          "Le système d'exploitation.",
          "Le micrologiciel de la carte mère.",
          "Le programme lui-même, en écrivant directement dans les barrettes."
        ],
        bonnes: [0],
        explication: "Le programme demande; le système attribue la mémoire et peut même la déplacer sur le disque."
      }
    },

    /* ---------- Anneau 3: choisir un ordinateur, comprendre le logiciel ---------- */
    {
      id: "calcul-parallele", anneau: "usage", importance: 2, secteur: "calcul", icone: "parallele",
      titre: "Calcul parallèle", sous: "processeur ou carte graphique?",
      plongee: "parallele",
      plongeeConsigne: "Fais varier la **taille des vecteurs**, de 3 nombres à 100 millions. Qui gagne, du processeur ou de la carte graphique, et **à partir de quand**? Regarde le coût de la **copie**.",
      definition: [
        "Le **calcul parallèle** consiste à **découper** un travail pour que plusieurs unités le fassent en même temps: les unités vectorielles d'un cœur, plusieurs cœurs, ou les milliers de cœurs d'une carte graphique.",
        "Le gain dépend du **volume** et du **travail par donnée**: sur de gros calculs, une carte graphique va des dizaines de fois plus vite, mais il faut d'abord **copier** les données dans sa mémoire et **lancer** le calcul, ce qui coûte un temps fixe. La **[[vectorisation]]** permet d'en profiter sans écrire de boucle."
      ],
      allegorie: "Pour éplucher **trois** pommes de terre, le chef le fait seul pendant que la brigade enfilerait ses tabliers. Pour **dix mille**, la brigade gagne largement.",
      exemple: {
        texte: "Le fil rouge à deux échelles. Pour 3 nombres, NumPy sur processeur répond en une microseconde, la carte graphique en une trentaine (lancement et copie). Pour 100 millions, la carte graphique est près de vingt fois plus rapide **si les vecteurs sont déjà dans sa mémoire**; s'il faut d'abord les copier, la copie coûte plus que tout le calcul du processeur.",
        code: "a = np.random.rand(100_000_000)\nb = np.random.rand(100_000_000)\na @ b            # vectorisé: unités vectorielles, plusieurs cœurs\n# boucle Python: environ 100 fois plus lente\nsum(x * y for x, y in zip(a, b))"
      },
      pieges: [
        "__Copier vers la carte graphique coûte cher__: si on copie à chaque petit calcul, on perd tout le gain.",
        "__Tout ne se parallélise pas__: une suite d'étapes où chacune dépend de la précédente reste séquentielle.",
        "__La somme finale est elle-même un travail__: les produits se calculent en parallèle, mais les additionner demande plusieurs étapes (une **réduction**)."
      ],
      qcm: {
        question: "Un programme calcule **un million de fois** le produit scalaire de deux vecteurs **de 3 nombres**, en copiant chaque paire vers la carte graphique. Qu'est-ce qui est vrai?",
        choix: [
          "Le temps de copie domine: le processeur serait plus rapide.",
          "Regrouper les paires en un seul gros tableau pourrait rendre la carte graphique intéressante.",
          "La carte graphique gagne forcément: elle a plus de cœurs."
        ],
        bonnes: [0, 1],
        explication: "Chaque petite copie a un coût fixe; regrouper le travail en un gros envoi l'amortit."
      }
    },
    {
      id: "chaleur", anneau: "usage", importance: 3, secteur: "calcul", icone: "alerte",
      titre: "Chaleur", sous: "la limite physique",
      definition: [
        "Chaque calcul dégage de la **chaleur**. Quand le processeur ou la carte graphique s'approche de sa température limite (souvent 95 à 100 °C), il **baisse sa fréquence** pour se protéger: c'est le **[[bridage thermique|bridage]]**.",
        "C'est la vraie limite des **portables fins**: même processeur sur le papier, mais un refroidissement plus petit, donc une **puissance soutenue** plus faible."
      ],
      allegorie: "Une **cuisine sans hotte** en plein service: au bout d'un moment, le chef ralentit pour ne pas suffoquer, quelle que soit son habileté.",
      exemple: { texte: "Un long calcul sur un portable de 1,2 cm d'épaisseur tourne à 4,5 GHz pendant 30 secondes, puis se stabilise vers 2,8 GHz: le même programme met 40 % de temps en plus que sur un portable plus épais." },
      pieges: [
        "__La fréquence maximale d'une fiche technique n'est atteinte que brièvement__.",
        "__Poussière et ventilateur encrassé__ provoquent le même ralentissement, au bout de quelques années."
      ],
      qcm: {
        question: "Deux portables ont **le même processeur**; l'un est très fin, l'autre épais avec deux ventilateurs. Pour un calcul de 10 minutes, qu'est-ce qui est vrai?",
        choix: [
          "Le portable épais finit probablement plus tôt.",
          "Le portable fin peut baisser sa fréquence au bout de quelques dizaines de secondes.",
          "Les deux finissent en même temps: c'est le même processeur."
        ],
        bonnes: [0, 1],
        explication: "La puissance soutenue dépend du refroidissement, pas seulement de la puce."
      }
    },
    {
      id: "localite", anneau: "usage", importance: 2, secteur: ["calcul", "memoire"], icone: "alignement",
      titre: "Localité des données", sous: "ranger pour le cache",
      definition: [
        "La **localité** est l'habitude d'un programme de **réutiliser** les mêmes données (localité dans le temps) et de lire des données **voisines** (localité dans l'espace). Le cache est conçu pour elle: il garde ce qui vient de servir et apporte la ligne entière.",
        "Pour un programmeur, c'est la règle la plus rentable: **parcourir les tableaux dans l'ordre où ils sont rangés**, garder ensemble les données utilisées ensemble. Un tableau NumPy est **contigu**; une liste Python d'objets est éparpillée."
      ],
      allegorie: "Ranger le plan de travail **dans l'ordre de la recette**: le chef tend la main et trouve l'ingrédient suivant juste à côté.",
      exemple: {
        texte: "Parcourir une grande matrice par lignes (comme elle est rangée) ou par colonnes donne le même résultat, mais pas le même temps:",
        code: "m = np.zeros((10_000, 10_000))\nfor i in range(10_000): m[i, :].sum()   # par lignes: rapide\nfor j in range(10_000): m[:, j].sum()   # par colonnes: plusieurs fois plus lent"
      },
      pieges: [
        "__Deux programmes qui font les mêmes calculs peuvent différer d'un facteur 10__ selon l'ordre de leurs lectures.",
        "__Le sens de rangement dépend du langage__: par lignes en C et NumPy, par colonnes en Fortran et Julia."
      ],
      qcm: {
        question: "Pourquoi le parcours par lignes d'une matrice NumPy est-il plus rapide que par colonnes?",
        choix: [
          "Les additions sont plus simples dans ce sens.",
          "Les éléments d'une ligne sont voisins en mémoire.",
          "Chaque ligne de cache apporte plusieurs éléments utiles d'un coup."
        ],
        bonnes: [1, 2],
        explication: "Les calculs sont identiques; seule la façon dont les données montent dans le cache change."
      }
    },
    {
      id: "echange-disque", anneau: "usage", importance: 2, secteur: "memoire", icone: "echange",
      titre: "Échange sur disque", sous: "quand la mémoire déborde",
      definition: [
        "Quand la mémoire vive est pleine, le système **déplace sur le disque** les [[pages|page]] les moins utilisées (le **fichier d'échange**, *swap*), pour faire de la place. Si un programme en a de nouveau besoin, il faut les **relire**: l'ordinateur passe son temps à faire des allers-retours.",
        "Symptôme typique: le **disque à 100 %**, le processeur peu occupé, tout qui répond avec retard. Le remède durable: **plus de mémoire vive**, ou des programmes qui en consomment moins."
      ],
      allegorie: "Le réfrigérateur est plein: le commis descend des cartons à la réserve pour faire de la place, puis remonte ceux qu'on lui réclame. Le chef passe plus de temps à attendre qu'à cuisiner.",
      exemple: { texte: "Avec 8 Go, un navigateur chargé, un tableur et une visioconférence: 9 Go demandés. Le système envoie 1 Go sur le SSD, et chaque changement de fenêtre prend une seconde." },
      pieges: [
        "__L'échange sur disque n'est pas une panne__: c'est ce qui évite le plantage, au prix de la vitesse.",
        "__Un SSD rend l'échange supportable, pas gratuit__: il reste des centaines de fois plus lent que la mémoire vive.",
        "__Un processeur plus rapide n'y change rien__: il attendait déjà le disque."
      ],
      qcm: {
        question: "Le gestionnaire des tâches montre: mémoire 97 %, disque 100 %, processeur 15 %. Quelle amélioration est la plus utile?",
        choix: [
          "Ajouter de la mémoire vive.",
          "Fermer les programmes inutiles.",
          "Changer pour un processeur plus rapide."
        ],
        bonnes: [0, 1],
        explication: "Le processeur attend: c'est la mémoire vive qui manque, et le disque qui compense."
      }
    },
    {
      id: "goulot", anneau: "usage", importance: 3, secteur: "echanges", icone: "entonnoir",
      titre: "Goulot d'étranglement", sous: "la pièce qui fixe le rythme",
      definition: [
        "Le **goulot d'étranglement** est la pièce la plus lente **pour un usage donné**: c'est elle qui fixe la vitesse de l'ensemble. Améliorer une autre pièce ne sert presque à rien.",
        "Pour choisir un ordinateur, on part donc de l'usage: bureautique et navigation → **mémoire vive et SSD**; calcul scientifique → **cœurs et mémoire vive**; apprentissage automatique ou jeux → **carte graphique et sa mémoire**. Pour un programme, on mesure avant d'optimiser: **est-il limité par le calcul ou par la mémoire?**"
      ],
      allegorie: "Un restaurant avec un chef virtuose mais **un seul couloir étroit** vers la réserve: embaucher un deuxième chef ne fera pas sortir une assiette de plus.",
      exemple: { texte: "Un produit scalaire de 100 millions de nombres fait 2 opérations par paire de 16 octets lus: il est **limité par la mémoire**. Un processeur deux fois plus rapide n'y gagnerait presque rien; une mémoire plus rapide, si." },
      pieges: [
        "__Le goulot change avec l'usage__: la même machine est limitée par le disque au démarrage et par la carte graphique dans un jeu.",
        "__Supprimer un goulot en révèle un autre__: c'est normal, on s'arrête quand la vitesse suffit."
      ],
      qcm: {
        question: "Un ordinateur de bureautique met 2 minutes à démarrer; son processeur est récent, son stockage est un disque dur. Que vaut-il mieux faire?",
        choix: [
          "Changer le processeur.",
          "Ajouter une carte graphique.",
          "Remplacer le disque dur par un SSD."
        ],
        bonnes: [2],
        explication: "Au démarrage, tout passe par la lecture du stockage: c'est lui, le goulot."
      }
    }
  ],

  liens: [
    { de: "ordinateur", vers: "processeur", type: "simple", courbe: 0 },
    { de: "ordinateur", vers: "memoire-vive", type: "simple", courbe: 0 },
    { de: "ordinateur", vers: "carte-mere", type: "simple", courbe: 0 },
    { de: "stockage", vers: "memoire-vive", type: "flux", texte: "copié au lancement" },
    { de: "memoire-vive", vers: "cache", type: "flux", texte: "monte vers" },
    { de: "cache", vers: "processeur", type: "flux", texte: "alimente" },
    { de: "processeur", vers: "carte-graphique", type: "oppose", texte: "un chef ou cent commis" },
    { de: "instruction", vers: "processeur", type: "flux", texte: "exécutée par" },
    { de: "horloge", vers: "processeur", type: "simple", texte: "donne le rythme" },
    { de: "bits-octets", vers: "memoire-vive", type: "simple", texte: "mesure sa taille" },
    { de: "systeme-exploitation", vers: "ordinateur", type: "oppose", texte: "logiciel, pas matériel" },
    { de: "micrologiciel", vers: "systeme-exploitation", type: "flux", texte: "lance" },
    { de: "carte-graphique", vers: "calcul-parallele", type: "flux", texte: "permet" },
    { de: "cache", vers: "localite", type: "simple", texte: "récompense" },
    { de: "memoire-vive", vers: "echange-disque", type: "flux", texte: "pleine, déborde" },
    { de: "carte-mere", vers: "goulot", type: "simple", texte: "peut devenir" },
    { de: "chaleur", vers: "processeur", type: "oppose", texte: "freine" }
  ],

  visite: [
    { noeud: null, texte: "Voici la carte. Au centre, une **carte mère**: le SSD, la mémoire vive, le processeur et la carte graphique, reliés par le bus. Les vecteurs du fil rouge y circulent jusqu'au résultat, **65**. Autour, trois anneaux: les **composants**, les **prérequis**, et ce qui sert pour **choisir un ordinateur et comprendre le logiciel**. Trois **cadrans**: à droite ce qui **calcule**, en bas ce qui **garde**, à gauche ce qui **fait circuler**. L'icône livre explique tout ce que tu vois." },
    { noeud: "bits-octets", texte: "Tout commence par des **bits** groupés en **octets**: nombres, texte, instructions. Nos deux vecteurs pèsent 48 octets." },
    { noeud: "instruction", texte: "Un programme est une suite d'**instructions** élémentaires: charger, multiplier, additionner. Le processeur les exécute au rythme de son **horloge**, des milliards par seconde." },
    { noeud: "ordinateur", texte: "Le **problème**: le processeur calcule en une fraction de nanoseconde, mais ses données sont loin. Toute l'architecture sert à les **faire monter à temps**. Lance la **plongée** pour suivre le calcul de 65 pas à pas." },
    { noeud: "systeme-exploitation", texte: "Piège classique: le **système d'exploitation** n'est pas une pièce. C'est un logiciel qui __partage le matériel__ entre les programmes." },
    { noeud: "processeur", texte: "Le **processeur**: chercher, décoder, exécuter, sur des nombres posés dans ses **registres**. Plusieurs cœurs, et dans chacun des unités qui traitent plusieurs nombres d'un coup." },
    { noeud: "cache", texte: "La **mémoire cache**, dans le processeur, garde les données récentes et leurs voisines. La plongée montre pourquoi __lire au hasard coûte si cher__." },
    { noeud: "memoire-vive", texte: "La **mémoire vive** contient tout ce qui travaille, et __s'efface sans courant__. Sa plongée te laisse la remplir… puis couper le courant." },
    { noeud: "stockage", texte: "Le **stockage** garde tout, même éteint, mais il est des centaines de fois plus lent: on n'y calcule jamais, on y **charge** et on y **enregistre**." },
    { noeud: "micrologiciel", texte: "**Du bouton au bureau**: le micrologiciel teste le matériel, trouve le disque, lance le chargeur d'amorçage qui copie le système en mémoire vive. Provoque des pannes dans la plongée." },
    { noeud: "carte-graphique", texte: "La **carte graphique**: des milliers de petits cœurs pour le même calcul sur beaucoup de données. Avec le **calcul parallèle**, vérifie quand elle bat le processeur… et quand __la copie lui fait perdre__." },
    { noeud: "chaleur", texte: "Enfin, les limites: la **chaleur** bride la fréquence, et la pièce la plus lente fixe le rythme (**goulot d'étranglement**). Prêt pour les défis? Tu répondras en cliquant sur la carte.", ouvrir: "defis" }
  ],

  /* Défis joués sur la carte: on répond en cliquant les éléments */
  entrainement: [
    {
      type: "designer",
      consigne: "Je garde tout, même éteint, mais le processeur devrait m'attendre des centaines de milliers de cycles: on ne calcule **jamais** directement chez moi. Qui suis-je?",
      reponse: "stockage",
      indices: ["Je suis un composant.", "On m'achète en centaines de Go ou en To.", "On me charge au lancement d'un programme, on m'écrit quand on enregistre."],
      explication: "Le **stockage** (SSD ou disque dur) est permanent mais lent: les données en sont copiées vers la mémoire vive pour être traitées."
    },
    {
      type: "classer",
      element: "cache",
      indices: ["Demande-toi où elle se trouve physiquement.", "Elle est gravée dans la puce du processeur…", "…mais son rôle est de garder des copies."],
      explication: "La **mémoire cache** est une mémoire (elle garde) logée dans le processeur (au plus près du calcul): sa place est sur la **frontière** Calcul / Mémoire."
    },
    {
      type: "enchainer",
      consigne: "Le programme du fil rouge lit ses deux vecteurs dans un fichier, puis calcule `a @ b`. Clique **dans l'ordre** les étages que traversent les nombres jusqu'au calcul.",
      reponse: ["stockage", "memoire-vive", "cache", "processeur"],
      indices: ["Le fichier est rangé là où rien ne s'efface.", "Les données montent d'étage en étage, du plus lent au plus rapide.", "Le dernier étage avant le calcul est dans la puce elle-même."],
      explication: "Disque → **mémoire vive** (chargement) → **cache** (copie de la ligne) → registres du **processeur**, où a lieu la multiplication."
    },
    {
      type: "hypothese",
      consigne: "Hypothèse: on **coupe le courant** pendant que le programme tourne, puis on rallume. Quelles mémoires de la carte ont **perdu leur contenu**?",
      reponse: ["memoire-vive", "cache"],
      indices: ["Cherche les mémoires dites volatiles.", "Regarde l'anneau des composants, côté Mémoire et sur sa frontière.", "Le micrologiciel et le disque, eux, gardent leur contenu."],
      explication: "La **mémoire vive** et le **cache** (comme les registres) s'effacent; le **stockage** et la puce du **micrologiciel** conservent tout."
    },
    {
      type: "designer",
      consigne: "Je ne suis pas une pièce: je partage le processeur et la mémoire vive entre les programmes, et je parle aux périphériques par mes pilotes. Qui suis-je?",
      reponse: "systeme-exploitation",
      indices: ["Je fais partie des prérequis.", "On me confond souvent avec le matériel.", "Je suis relié au centre par une opposition."],
      explication: "Le **système d'exploitation** est un logiciel: il gère le matériel, il n'en fait pas partie."
    },
    {
      type: "enchainer",
      consigne: "On appuie sur le bouton d'allumage. Clique **dans l'ordre** les éléments qui entrent en jeu jusqu'au bureau.",
      reponse: ["micrologiciel", "stockage", "memoire-vive", "systeme-exploitation"],
      indices: ["Le premier programme exécuté est gravé dans la carte mère.", "Il cherche un disque de démarrage.", "Le noyau est copié avant de prendre la main."],
      explication: "Le **micrologiciel** teste et cherche le **stockage**, le chargeur copie le noyau en **mémoire vive**, puis le **système d'exploitation** prend la main."
    },
    {
      type: "classer",
      element: "carte-graphique",
      indices: ["Ne te laisse pas guider par son nom.", "Que font ses milliers de cœurs?", "Elle exécute des instructions sur des données."],
      explication: "Malgré son nom, la **carte graphique calcule**: elle se range dans le cadran **Calcul**, à côté du processeur."
    },
    {
      type: "hypothese",
      consigne: "Hypothèse: ton programme a besoin de **12 Go**, sur une machine qui n'a que **8 Go** de mémoire vive. Il tourne, mais très lentement. Quels éléments de la carte décrivent ce qui se passe?",
      reponse: ["memoire-vive", "echange-disque", "stockage", "goulot"],
      indices: ["Commence par le composant qui n'a plus assez de place.", "Le système ne plante pas: il trouve de la place ailleurs, beaucoup plus lent.", "Un composant débordé, un mécanisme, l'étage qui prend le relais, et la notion qui dit quelle pièce fixe le rythme."],
      explication: "La **mémoire vive** déborde: le système fait de l'**échange sur disque**, le **stockage** prend le relais et devient le **goulot d'étranglement**."
    },
    {
      type: "hypothese",
      consigne: "Hypothèse: un portable très fin lance un long calcul. Au bout d'une minute, il ralentit de moitié, alors que rien d'autre ne tourne. Quel élément décrit ce phénomène?",
      reponse: ["chaleur"],
      indices: ["Ce n'est ni la mémoire ni le disque.", "C'est une limite physique.", "Le ventilateur tourne à fond."],
      explication: "La **chaleur** provoque le **bridage thermique**: le processeur baisse sa fréquence pour ne pas dépasser sa température limite."
    }
  ],

  /* Définitions contextualisées, affichées au survol des termes balisés [[…]] */
  glossaire: {
    "registre": { terme: "Registre", definition: "Case de mémoire **dans le cœur lui-même**, lue en un cycle. Le processeur ne calcule que sur ses registres: les nombres du fil rouge y sont chargés avant d'être multipliés.", voir: "processeur" },
    "ual": { terme: "Unité arithmétique et logique", definition: "La partie du cœur qui **calcule** vraiment: additions, multiplications, comparaisons. Ici, c'est elle qui fait 10×5.", voir: "processeur" },
    "coeur": { terme: "Cœur", definition: "Un processeur complet à l'intérieur de la puce, capable de suivre son propre programme. Un processeur de 8 cœurs peut exécuter 8 programmes, ou 8 morceaux d'un programme, en même temps.", voir: "processeur" },
    "cycle": { terme: "Cycle", definition: "Un battement de l'horloge du processeur: 0,25 nanoseconde à 4 GHz. On compte les attentes en cycles: 4 pour le cache L1, environ 400 pour la mémoire vive.", voir: "horloge" },
    "frequence": { terme: "Fréquence", definition: "Nombre de cycles par seconde, en gigahertz (GHz). Elle ne compare que des processeurs de même famille, et baisse quand la puce chauffe.", voir: "horloge" },
    "latence": { terme: "Latence", definition: "Le **temps d'attente** avant qu'une donnée demandée arrive: environ 1 ns pour le cache L1, 100 ns pour la mémoire vive, 50 µs pour un SSD NVMe." },
    "debit": { terme: "Débit", definition: "La **quantité de données** transférée par seconde (Go/s), une fois le transfert lancé. Un chemin peut avoir un grand débit et une longue latence, comme une autoroute lointaine.", voir: "carte-mere" },
    "adresse": { terme: "Adresse", definition: "Le numéro d'un octet en mémoire vive. Le processeur demande «l'octet n° 4 096 128», et le bus le lui apporte.", voir: "memoire-vive" },
    "volatile": { terme: "Volatile", definition: "Se dit d'une mémoire qui **s'efface sans courant**: registres, caches, mémoire vive. Le stockage et la puce du micrologiciel ne le sont pas.", voir: "memoire-vive" },
    "defaut-de-cache": { terme: "Défaut de cache", definition: "La donnée demandée n'est pas dans le cache: le processeur doit attendre qu'elle arrive de la mémoire vive, des centaines de cycles.", voir: "cache" },
    "ligne-de-cache": { terme: "Ligne de cache", definition: "Le bloc de **64 octets** que le cache copie d'un coup depuis la mémoire vive: 8 nombres de 8 octets. Lire dans l'ordre en profite.", voir: "localite" },
    "ssd": { terme: "SSD", definition: "Stockage à mémoire flash, sans pièce mobile: des dizaines de fois plus rapide qu'un disque dur, mais toujours bien plus lent que la mémoire vive.", voir: "stockage" },
    "nvme": { terme: "NVMe", definition: "Façon de brancher un SSD directement sur un canal PCIe: plusieurs fois plus rapide qu'un SSD «SATA». Sur une fiche: *SSD NVMe M.2*.", voir: "stockage" },
    "pcie": { terme: "PCIe", definition: "Le bus rapide de la carte mère qui relie le processeur à la carte graphique et aux SSD NVMe. Sa version (4.0, 5.0) et sa largeur (×4, ×16) fixent le débit.", voir: "carte-mere" },
    "uefi": { terme: "UEFI", definition: "Le micrologiciel des ordinateurs actuels, successeur du BIOS: il teste le matériel, trouve le disque de démarrage et lance le chargeur d'amorçage.", voir: "micrologiciel" },
    "chargeur-amorcage": { terme: "Chargeur d'amorçage", definition: "Petit programme rangé sur le disque (*boot loader*), lancé par le micrologiciel: il copie le noyau du système en mémoire vive et lui passe la main (Windows Boot Manager, GRUB).", voir: "micrologiciel" },
    "noyau": { terme: "Noyau", definition: "Le cœur du système d'exploitation, toujours présent en mémoire vive: il répartit le temps de processeur et la mémoire entre les programmes.", voir: "systeme-exploitation" },
    "pilote": { terme: "Pilote", definition: "Programme qui permet au système de parler à un matériel précis (carte graphique, imprimante). Un mauvais pilote peut ralentir ou faire planter une pièce en parfait état.", voir: "systeme-exploitation" },
    "page": { terme: "Page", definition: "Le bloc de mémoire (souvent 4 Ko) que le système attribue aux programmes et peut déplacer sur le disque quand la mémoire vive est pleine.", voir: "echange-disque" },
    "memoire-video": { terme: "Mémoire vidéo", definition: "La mémoire propre de la carte graphique (8, 12, 24 Go…). Les données doivent y être copiées avant le calcul; si elles n'y tiennent pas, le calcul est impossible ou très ralenti.", voir: "carte-graphique" },
    "bridage": { terme: "Bridage thermique", definition: "Baisse automatique de la fréquence quand la puce atteint sa température limite (*throttling*). La machine ralentit au lieu de surchauffer.", voir: "chaleur" },
    "produit-scalaire": { terme: "Produit scalaire", definition: "Somme des produits terme à terme de deux vecteurs: `[10, 2, 1] @ [5, 5, 5]` = 50 + 10 + 5 = 65. Des multiplications indépendantes, puis une somme." },
    "vectorisation": { terme: "Vectorisation", definition: "Écrire le calcul sur des tableaux entiers (`a @ b`) au lieu d'une boucle Python: la bibliothèque utilise alors les unités vectorielles et plusieurs cœurs.", voir: "calcul-parallele" }
  },

  /* Ateliers: trois cas concrets, de la fiche technique au besoin réel */
  ateliers: [
    {
      id: "fiche", niveau: 1, titre: "Lire une fiche", icone: "boitier", duree: "15 min",
      accroche: "Deux portables, deux fiches techniques: qui fait quoi, et lequel pour quel usage?",
      situation: [
        "Ta sœur commence des études de commerce. Elle hésite entre deux portables au même prix et te transmet leurs fiches. Elle utilisera surtout un navigateur avec beaucoup d'onglets, un tableur, de la visioconférence, et garde **200 Go de photos**.",
        "Elle te demande de traduire les fiches «en français normal» avant de choisir."
      ],
      pieces: [
        { titre: "Fiches techniques", type: "tableau", contenu: [["", "Portable A", "Portable B"], ["Processeur", "8 cœurs, jusqu'à 4,8 GHz", "6 cœurs, jusqu'à 4,4 GHz"], ["Mémoire vive", "8 Go DDR5 (soudée)", "16 Go DDR5 (1 emplacement libre)"], ["Stockage", "512 Go SSD NVMe", "1 To SSD NVMe"], ["Carte graphique", "intégrée", "intégrée"], ["Épaisseur", "1,4 cm", "1,8 cm"]] }
      ],
      demandes: [
        {
          consigne: "Pour chaque ligne Processeur, Mémoire vive et Stockage, explique en une phrase **ce que fait la pièce** pour ta sœur. Où seront rangées ses photos?",
          format: "texte", lignes: 5,
          indices: ["Une ligne calcule, une ligne garde pendant le travail, une ligne garde pour toujours.", "La mémoire vive s'efface à l'extinction.", "Des photos qu'on garde des années vont là où rien ne s'efface."],
          correction: [
            "Le **processeur** exécute les programmes: plus il a de cœurs, plus il peut mener de tâches en parallèle. La **mémoire vive** contient ce qui est ouvert en ce moment (onglets, tableur, visioconférence) et s'efface à l'arrêt. Le **stockage** garde fichiers et programmes même éteint.",
            "Les **photos** sont rangées sur le **stockage** (le SSD); elles ne passent en mémoire vive que lorsqu'on les ouvre."
          ],
          criteres: [
            { texte: "Processeur: exécute, calcule", cles: ["calcul", "execute", "traite les"] },
            { texte: "Mémoire vive: ce qui est ouvert, effacé à l'arrêt", cles: ["s'efface", "efface a l'arret", "programmes ouverts", "ce qui est ouvert", "volatile", "en cours d'utilisation"] },
            { texte: "Les photos sont sur le stockage (SSD)", cles: ["ssd", "stockage", "disque"] }
          ]
        },
        {
          consigne: "Le portable A annonce un processeur plus rapide. Pour l'usage de ta sœur, lequel conseilles-tu? Justifie avec le **goulot d'étranglement** probable.",
          format: "texte", lignes: 5,
          indices: ["Combien de mémoire consomment un navigateur chargé, un tableur et une visioconférence?", "Que se passe-t-il quand la mémoire vive est pleine?", "Regarde aussi ce qui pourra évoluer dans trois ans, et la place pour 200 Go de photos."],
          correction: [
            "Le **portable B**. Pour cet usage, le processeur n'est presque jamais le [[goulot d'étranglement|goulot]]: c'est la **mémoire vive**. Avec 8 Go, un navigateur chargé et une visioconférence déclenchent l'**[[échange sur disque|echange-disque]]**, et tout ralentit.",
            "B a 16 Go **et un emplacement libre** pour en ajouter plus tard; la mémoire de A est **soudée**: on ne pourra jamais l'augmenter. Le stockage de 1 To laisse aussi de la place pour les photos. B est plus épais: il chauffera moins vite (voir *Chaleur*).",
            "__La fréquence maximale du A ne sera tenue que brièvement__ dans un boîtier de 1,4 cm."
          ],
          criteres: [
            { texte: "Le portable B", cles: ["portable b", "modele b", "pc b", "le b ", "le b,", "le b.", "b est", "conseille b", "choisir b"] },
            { texte: "La mémoire vive est le goulot pour cet usage", cles: ["memoire vive", "16 go", "goulot"] },
            { texte: "Mémoire soudée du A, emplacement libre du B", cles: ["soude", "emplacement", "evolu", "ajouter"] }
          ]
        },
        {
          consigne: "Ta sœur demande: «Si la batterie lâche pendant que j'écris mon mémoire, je perds tout?» Réponds-lui simplement.",
          format: "texte", lignes: 4,
          indices: ["Où est le texte tant qu'il n'est pas enregistré?", "Que fait «Enregistrer», d'un étage de mémoire à l'autre?", "Il existe un réglage qui le fait à sa place."],
          correction: ["Elle perd **ce qui n'a pas été enregistré**: tant qu'on n'enregistre pas, le texte n'existe qu'en **mémoire vive**, qui s'efface sans courant. **Enregistrer** le copie sur le stockage, qui le garde. Conseil: activer l'**enregistrement automatique** (ou travailler dans un dossier synchronisé) et enregistrer souvent."],
          criteres: [
            { texte: "Seulement ce qui n'est pas enregistré", cles: ["pas enregistr", "non enregistr", "depuis le dernier"] },
            { texte: "Le texte en cours est en mémoire vive, qui s'efface", cles: ["memoire vive", "s'efface", "volatile"] },
            { texte: "Enregistrer souvent / enregistrement automatique", cles: ["automatique", "souvent", "regulierement"] }
          ]
        }
      ],
      bilan: ["Une fiche se lit à partir de l'**usage**: chercher la pièce qui sera le goulot, ici la mémoire vive, avant de comparer les gigahertz."]
    },
    {
      id: "machine-lente", niveau: 2, titre: "Machine lente", icone: "barrette", duree: "25 min",
      accroche: "Un relevé du gestionnaire des tâches, un utilisateur excédé: trouver la vraie cause.",
      situation: [
        "Karim, comptable dans un cabinet, se plaint: «Mon ordinateur rame depuis qu'on a ajouté le nouveau logiciel de paie. Il faudrait un processeur plus puissant.» Son poste: processeur 6 cœurs récent, **8 Go** de mémoire vive, SSD NVMe de 256 Go, dont 238 Go occupés.",
        "Tu lui demandes de garder ses programmes habituels ouverts et tu relèves le gestionnaire des tâches pendant qu'il change de fenêtre."
      ],
      pieces: [
        { titre: "Gestionnaire des tâches, 10 h 42", type: "journal", contenu: "Processeur      18 %   (6 cœurs, 2,1 GHz)\nMémoire         7,8 / 8,0 Go (97 %)   validée: 11,9 Go\nDisque 0 (SSD)  100 %   lecture 180 Mo/s  écriture 95 Mo/s\nRéseau          0,3 Mb/s\n\nProcessus             Mémoire\nLogiciel de paie      3,1 Go\nNavigateur (24 ong.)  2,6 Go\nTableur               0,9 Go\nVisioconférence       0,7 Go\nSystème et services   1,6 Go" },
        { titre: "Message de Karim", type: "message", contenu: "Bonjour, ça met 3 ou 4 secondes à chaque fois que je passe de la paie au tableur. Le service informatique dit que le processeur est récent. Je ne comprends pas. Karim" }
      ],
      demandes: [
        {
          consigne: "Lis le relevé. Quel est le **goulot d'étranglement**, et quel mécanisme explique le disque à 100 %? Cite les chiffres qui le prouvent.",
          format: "texte", lignes: 5,
          indices: ["Compare la mémoire «validée» et la mémoire installée.", "Pourquoi le disque travaillerait-il alors que Karim ne fait que changer de fenêtre?", "Le processeur est-il occupé?"],
          correction: [
            "Les programmes demandent **11,9 Go** pour **8 Go** installés: la **mémoire vive** est le goulot. Le système fait de l'**[[échange sur disque|echange-disque]]**: il envoie des [[pages|page]] sur le SSD et les relit à chaque changement de fenêtre, d'où le **disque à 100 %** (lecture 180 Mo/s) et les secondes d'attente.",
            "Le **processeur à 18 %** attend: il n'est pas en cause."
          ],
          criteres: [
            { texte: "Mémoire vive insuffisante (11,9 Go demandés pour 8)", cles: ["11,9", "memoire vive", "97 %", "97%"] },
            { texte: "Échange sur disque / fichier d'échange", cles: ["echange", "swap", "pagination", "fichier d'echange"] },
            { texte: "Le processeur n'est pas en cause (18 %)", cles: ["18", "processeur attend", "pas le processeur", "inutile"] }
          ]
        },
        {
          consigne: "Explique à Karim, sans jargon, pourquoi **un processeur plus puissant ne changerait presque rien**.",
          format: "texte", lignes: 4,
          indices: ["Une allégorie de cuisine ou de bureau peut aider.", "Que fait le processeur pendant les 3 secondes?", "Accélérer celui qui attend ne raccourcit pas l'attente."],
          correction: ["Le processeur est comme un **cuisinier qui attend ses ingrédients**: le réfrigérateur (mémoire vive) est trop petit, alors on range une partie à la réserve (le disque) et on la remonte à chaque fois qu'on change de plat. Un cuisinier plus rapide **attendrait tout autant**: il faut un plus grand réfrigérateur."],
          criteres: [
            { texte: "Le processeur attend les données", cles: ["attend", "les bras croises", "inoccupe"] },
            { texte: "Le problème est la place en mémoire / l'aller-retour avec le disque", cles: ["manque de place", "plus de place", "memoire vive", "allers-retours", "refrigerateur", "reserve"] }
          ]
        },
        {
          consigne: "Propose **deux actions**, l'une immédiate et gratuite, l'autre durable, et dis ce que tu vérifies avant d'acheter. Ajoute un point d'attention sur le SSD.",
          format: "texte", lignes: 6,
          indices: ["Quel programme du relevé peut consommer moins sans gêner Karim?", "Avant d'acheter de la mémoire, que faut-il savoir de la carte mère?", "238 Go occupés sur 256: quel effet sur le fichier d'échange?"],
          correction: [
            "**Immédiat**: fermer les onglets inutiles du navigateur (2,6 Go) et la visioconférence hors réunion: la demande repasse sous 8 Go.",
            "**Durable**: passer à **16 Go** de mémoire vive. Avant d'acheter, vérifier sur la **[[carte mère|carte-mere]]**: emplacements libres, type (DDR4 ou DDR5), mémoire éventuellement soudée.",
            "**SSD**: 238 Go sur 256 laissent peu de place au fichier d'échange et aux fichiers temporaires, et un SSD presque plein ralentit en écriture: libérer de la place."
          ],
          criteres: [
            { texte: "Fermer des onglets ou programmes", cles: ["fermer", "onglet"] },
            { texte: "Ajouter de la mémoire vive (16 Go)", cles: ["16 go", "ajouter de la memoire", "plus de memoire", "barrette"] },
            { texte: "Vérifier la compatibilité (emplacement, DDR4/DDR5, soudée)", cles: ["emplacement", "ddr", "compatib", "soude"] },
            { texte: "Libérer de la place sur le SSD presque plein", cles: ["presque plein", "liberer", "faire de la place", "238"] }
          ]
        }
      ],
      bilan: ["Un disque à 100 % et un processeur au repos désignent la **mémoire vive**: on mesure le goulot avant d'acheter, et on vérifie la carte mère avant d'ajouter une barrette."]
    },
    {
      id: "besoin-labo", niveau: 3, titre: "Besoin réel", icone: "carte-graphique", duree: "40 min",
      accroche: "Un laboratoire veut «tout mettre sur carte graphique»: quand cela paie-t-il, et quelle machine acheter?",
      situation: [
        "Un petit laboratoire de biologie compare des profils d'expression: chaque profil est un vecteur, et l'analyse calcule des **produits scalaires** entre profils, exactement comme `[10, 2, 1] @ [5, 5, 5]`, mais en bien plus grand. Leur programme actuel, écrit en Python avec des boucles, met **6 heures** par analyse.",
        "Un doctorant affirme qu'«avec une carte graphique, ce sera 100 fois plus rapide». La directrice dispose de **3 000 €** et te demande une recommandation argumentée."
      ],
      pieces: [
        { titre: "Message de la directrice", type: "message", contenu: "Bonjour,\nNous avons deux types d'analyses:\n1) le soir, 40 000 profils de 20 000 valeurs chacun comparés entre eux;\n2) en journée, des vérifications ponctuelles: quelques profils de 3 à 50 valeurs, à la demande.\nLe programme actuel fait une boucle Python sur chaque valeur. Faut-il acheter une machine avec une grosse carte graphique? Je ne suis pas informaticienne, merci d'être clair.\nDr Lefèvre" },
        { titre: "Deux configurations à 3 000 €", type: "tableau", contenu: [["", "Config. 1", "Config. 2"], ["Processeur", "16 cœurs", "8 cœurs"], ["Mémoire vive", "128 Go", "32 Go"], ["Carte graphique", "intégrée", "24 Go de mémoire vidéo"], ["Stockage", "2 To SSD NVMe", "1 To SSD NVMe"]] }
      ],
      demandes: [
        {
          consigne: "Avant tout achat, que changerais-tu dans le **programme** lui-même, et pourquoi cela peut-il déjà diviser le temps par 50 ou 100?",
          format: "texte", lignes: 5,
          indices: ["Le programme fait une boucle Python sur chaque valeur.", "Comment écrire un produit scalaire sans boucle?", "Pense aux unités vectorielles, aux cœurs et au rangement contigu des tableaux."],
          correction: [
            "Remplacer les boucles par des **opérations sur tableaux** (NumPy: `a @ b`, ou une multiplication de matrices pour comparer tous les profils d'un coup): c'est la **[[vectorisation]]**. La bibliothèque utilise alors les **unités vectorielles** et **plusieurs cœurs**, sur des données **contiguës** qui profitent du cache ([[localité|localite]]).",
            "Une boucle Python paie un surcoût énorme par valeur; la version vectorisée est couramment **50 à 100 fois** plus rapide, sur la même machine. C'est la première étape, gratuite."
          ],
          code: "profils = np.load(\"profils.npy\")   # 40 000 × 20 000\nsimilarites = profils @ profils.T   # tous les produits scalaires d'un coup",
          criteres: [
            { texte: "Vectoriser: NumPy / opérations sur tableaux au lieu de boucles", cles: ["vectoris", "numpy", "a @ b", "matrice", "sans boucle"] },
            { texte: "Profite des unités vectorielles / plusieurs cœurs", cles: ["vectoriel", "coeurs", "cœurs", "parallel"] },
            { texte: "Données contiguës, localité, cache", cles: ["contigu", "localite", "cache"] }
          ]
        },
        {
          consigne: "Le doctorant a-t-il raison? Distingue les **deux types d'analyses** de la directrice, en tenant compte du coût de la copie vers la carte graphique et de la **taille des données**.",
          format: "texte", lignes: 7,
          indices: ["Pour quelques profils de 3 à 50 valeurs, combien de temps prend le calcul, et la copie?", "40 000 × 20 000 nombres de 8 octets: combien d'octets?", "Ces données tiennent-elles dans 24 Go de mémoire vidéo d'un coup?"],
          correction: [
            "**Analyses ponctuelles**: quelques vecteurs de 3 à 50 valeurs, comme notre fil rouge. Le calcul prend des microsecondes; **copier** vers la carte graphique et **lancer** le calcul coûte plus que le calcul lui-même. Le processeur est plus rapide: __le doctorant a tort pour ce cas__.",
            "**Analyse du soir**: 40 000 × 20 000 valeurs de 8 octets = **6,4 Go** (3,2 Go en simple précision), et des milliards d'opérations: un calcul massif et identique, idéal pour la carte graphique. Il tient dans **24 Go de [[mémoire vidéo|memoire-video]]**, mais le résultat (40 000 × 40 000 = 12,8 Go) aussi doit être placé: on découpe par blocs. Là, un gain de 10 à 50 fois **par rapport à la version vectorisée sur processeur** est réaliste; «100 fois» compare surtout à la boucle Python.",
            "Conclusion: le doctorant a raison **pour le gros calcul**, à condition de copier les données **une fois** et non profil par profil."
          ],
          criteres: [
            { texte: "Petits calculs: la copie domine, le processeur gagne", cles: ["copie", "processeur gagne", "transfert", "processeur est plus rapide"] },
            { texte: "Gros calcul: carte graphique avantageuse", cles: ["massif", "soir", "40 000", "gros volume", "gros calcul"] },
            { texte: "Taille estimée (≈ 6,4 Go) comparée à la mémoire vidéo", cles: ["6,4", "3,2", "24 go", "memoire video"] },
            { texte: "Copier une seule fois / par blocs", cles: ["une seule fois", "bloc", "regroup"] }
          ]
        },
        {
          consigne: "Recommande **une des deux configurations** et justifie chaque ligne (processeur, mémoire vive, carte graphique, stockage) à partir des besoins.",
          format: "texte", lignes: 7,
          indices: ["Les données et le résultat du soir doivent tenir en mémoire vive pour être préparés.", "Quel calcul profite de la carte graphique, et lequel n'en a pas besoin?", "Le stockage est-il ici un goulot?"],
          correction: [
            "**Config. 2**, à condition de vectoriser le programme. **Carte graphique 24 Go**: le calcul du soir est massif et identique, il en profite nettement. **32 Go de mémoire vive**: les 6,4 Go de profils et même le résultat complet (12,8 Go) y tiennent, avec le système; 128 Go seraient surdimensionnés __tant que les profils ne grossissent pas__. **8 cœurs** suffisent pour les vérifications ponctuelles et pour alimenter la carte. **1 To SSD**: les données se lisent une fois en quelques secondes, le stockage n'est pas le goulot.",
            "Variante acceptable: **Config. 1** si l'équipe ne veut pas toucher au code de calcul sur carte graphique; vectorisé sur 16 cœurs, le programme restera bien plus rapide qu'aujourd'hui, mais plus lent que sur la carte graphique pour l'analyse du soir."
          ],
          criteres: [
            { texte: "Choix argumenté d'une configuration", cles: ["config. 2", "config 2", "configuration 2", "config. 1", "config 1"] },
            { texte: "Carte graphique justifiée par le calcul du soir", cles: ["soir", "massif", "24 go de memoire video"] },
            { texte: "Mémoire vive dimensionnée par la taille des données", cles: ["32 go", "128 go", "6,4"] },
            { texte: "Le stockage n'est pas le goulot", cles: ["stockage n'est pas", "pas le goulot", "ssd suffit", "1 to suffit", "lues une fois"] }
          ]
        },
        {
          consigne: "Rédige **trois à cinq phrases** pour la directrice, sans jargon: ce qu'il faut faire, dans quel ordre, et ce qu'elle peut attendre.",
          format: "texte", lignes: 6,
          indices: ["Commence par ce qui est gratuit.", "Une image simple pour la carte graphique: beaucoup de petites mains.", "Donne un ordre de grandeur, pas une promesse."],
          correction: ["«Première étape, sans dépense: réécrire le calcul pour qu'il traite les profils par paquets plutôt qu'un nombre à la fois; l'analyse du soir devrait passer de 6 heures à quelques minutes. Deuxième étape: la configuration 2, dont la carte graphique fait des milliers de petits calculs en même temps, peut encore diviser ce temps pour les gros volumes. Pour les vérifications de quelques valeurs, elle n'apporte rien: l'ordinateur répond déjà instantanément. Je propose de mesurer après la première étape avant de commander.»"],
          criteres: [
            { texte: "Ordre: réécrire d'abord, acheter ensuite", cles: ["d'abord", "premiere", "ensuite", "avant d'acheter", "mesurer"] },
            { texte: "Gain chiffré en ordre de grandeur", cles: ["minutes", "fois plus", "heures"] },
            { texte: "La carte graphique n'aide pas les petites vérifications", cles: ["verification", "instantan", "n'apporte rien", "petits calculs"] }
          ]
        }
      ],
      bilan: ["La carte graphique paie quand **beaucoup de données subissent le même calcul** et qu'on les copie une fois; pour trois nombres, c'est le processeur. Et avant d'acheter, on corrige le programme: la vectorisation est souvent le plus gros gain."]
    }
  ]
};
