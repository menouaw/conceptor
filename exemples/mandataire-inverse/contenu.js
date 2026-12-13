/* Contenu de la carte: mandataire inverse (niveau découverte, hébergement web classique).
   Balisage: **gras** = notion clef, *italique* = exemple / terme anglais, __souligné__ = piège, `code`. */
const CONCEPT = {
  slug: "mandataire-inverse",

  centre: {
    id: "mandataire",
    icone: "porte",
    titre: "Mandataire inverse",
    anglais: "reverse proxy",
    largeur: 600,
    hauteur: 360,
    scene: "flux-central",
    plongee: "trajet",
    plongeeConsigne: "Suis **une requête pas à pas**, du navigateur jusqu'au serveur interne, puis le chemin du retour.",
    definition: [
      "Un **mandataire inverse** est un serveur placé **devant** un ou plusieurs serveurs internes. Il **reçoit toutes les requêtes** venues d'Internet, **choisit** le serveur interne qui doit répondre, lui **transmet** la requête, puis **renvoie la réponse** au client.",
      "Pour le visiteur, le mandataire *est* le site: il ne voit jamais les serveurs qui se trouvent derrière. On dit qu'il agit **pour le compte des serveurs**."
    ],
    allegorie: "C'est le **standard téléphonique d'un hôtel**. Tu composes un seul numéro; le standardiste écoute ta demande (*«la chambre 212»*, *«le restaurant»*) et te passe le bon poste. Tu ne connais jamais les lignes directes, et l'hôtel peut réorganiser ses postes sans que tu t'en aperçoives.",
    exemple: {
      texte: [
        "Le site *exemple.fr* pointe vers une seule machine sur laquelle tourne **Nginx**. Selon le chemin demandé, Nginx transmet la requête au site principal ou à l'interface de programmation (*API*), qui tournent sur d'autres machines du réseau privé.",
        "C'est la directive `proxy_pass` qui fait de Nginx un mandataire: «transmets à tel serveur»."
      ],
      code: "server {\n  listen 80;\n  server_name exemple.fr;\n\n  location /     { proxy_pass http://10.0.0.11:3000; }  # site\n  location /api/ { proxy_pass http://10.0.0.12:8080; }  # API\n}"
    },
    pieges: [
      "__Le serveur interne ne voit plus l'adresse du visiteur__: il voit celle du mandataire. Le mandataire doit la transmettre dans un en-tête, par exemple `X-Forwarded-For`.",
      "__Mandataire inverse et répartiteur de charge ne sont pas synonymes__: un mandataire inverse peut ne servir qu'un seul serveur, et un répartiteur de charge peut travailler sans lire le contenu des requêtes HTTP.",
      "__Tout passe par lui__: s'il tombe en panne, tout le site devient inaccessible (voir *Limites*)."
    ],
    qcm: {
      question: "Un visiteur ouvre *exemple.fr*, servi par un mandataire inverse placé devant deux serveurs internes. Qu'est-ce qui est vrai?",
      choix: [
        "Le navigateur n'échange qu'avec le mandataire.",
        "Le serveur interne reçoit la requête de la part du mandataire.",
        "Le navigateur connaît l'adresse du serveur interne qui a répondu."
      ],
      bonnes: [0, 1],
      explication: "Le mandataire s'interpose dans les deux sens: le navigateur ne parle qu'à lui, et le serveur interne reçoit la requête de sa part."
    }
  },

  anneaux: [
    { id: "role", nom: "Rôles", aide: "ce qu'il fait", icone: "engrenage" },
    { id: "avant", nom: "Prérequis", aide: "à savoir avant, concepts voisins", icone: "couches" },
    { id: "contexte", nom: "Hébergement web", aide: "où on le rencontre, ses limites", icone: "lieu" }
  ],

  /* Cadrans: un même découpage pour les trois anneaux. Le mandataire est la frontière entre Internet
     et le réseau privé, comme dans la figure centrale. Ordre des aiguilles d'une montre depuis le haut:
     le premier cadran est à droite, le second à gauche. */
  axe: "De quel côté du mandataire se joue l'élément: vers les **visiteurs** (Internet) ou vers les **serveurs** (réseau privé)",
  secteurs: [
    { id: "serveurs", nom: "Côté serveurs", aide: "le réseau privé, derrière le mandataire" },
    { id: "visiteurs", nom: "Côté visiteurs", aide: "Internet, devant le mandataire" }
  ],

  noeuds: [
    /* ---------- Anneau 1: ce qu'il fait ---------- */
    {
      id: "routage", anneau: "role", importance: 1, secteur: ["serveurs", "visiteurs"], icone: "aiguillage",
      titre: "Routage", sous: "aiguiller selon l'adresse demandée",
      plongee: "routage",
      plongeeConsigne: "Envoie des requêtes et regarde **quelle règle** les aiguille. Désactive une règle pour voir ce qui se passe __quand plus rien ne correspond__.",
      definition: [
        "Le **routage** consiste à **choisir le serveur interne selon la requête**: le **nom de domaine** demandé (*boutique.exemple.fr*) ou le **chemin** (*/api/…*, */images/…*).",
        "Le mandataire compare chaque requête à une liste de **règles** et applique celle qui correspond; une **règle par défaut** attrape tout le reste."
      ],
      allegorie: "Comme le **centre de tri postal**: il lit l'adresse sur l'enveloppe et l'envoie vers la bonne tournée, sans ouvrir la lettre.",
      exemple: {
        texte: "Une seule adresse publique héberge trois services: le site, l'API et les images. Trois règles suffisent.",
        code: "location /api/    { proxy_pass http://serveur-api; }\nlocation /images/ { proxy_pass http://serveur-images; }\nlocation /        { proxy_pass http://serveur-site; }"
      },
      pieges: [
        "__Chaque logiciel a sa propre logique de priorité__: Nginx retient le préfixe **le plus long** qui correspond, d'autres outils prennent **la première règle écrite**. Une règle trop large peut capter des requêtes destinées à une autre.",
        "__Sans règle par défaut__, une requête qui ne correspond à rien reçoit une erreur (souvent 404).",
        "__Le chemin transmis peut être réécrit__: selon la configuration, le serveur reçoit `/api/meteo` ou seulement `/meteo`. Une barre oblique en trop ou en moins change tout."
      ],
      qcm: {
        question: "Les règles sont: `/api/` → serveur API; `/` → serveur site. Quelles requêtes arrivent au **serveur site**?",
        choix: ["`/apropos`", "`/images/logo.png`", "`/apiv2/test`"],
        bonnes: [0, 1, 2],
        explication: "Seuls les chemins qui commencent par `/api/` vont à l'API: même `/apiv2/test` ne correspond pas à ce préfixe et tombe dans la règle générale `/`."
      }
    },
    {
      id: "repartition", anneau: "role", importance: 1, secteur: "serveurs", icone: "balance",
      titre: "Répartition de charge", sous: "partager le travail entre serveurs",
      anglais: "load balancing",
      plongee: "repartition",
      plongeeConsigne: "Change la **méthode**, ralentis un serveur, puis **clique sur un serveur** pour le faire tomber en panne. Observe le rôle de la **vérification de l'état**.",
      definition: [
        "La **répartition de charge** consiste à **distribuer les requêtes entre plusieurs serveurs identiques** pour qu'aucun ne soit débordé.",
        "Le mandataire suit une **méthode**: le **tourniquet** (*round robin*) sert chaque serveur à tour de rôle; **moins de connexions** choisit le serveur le moins occupé.",
        "Il pratique aussi la **vérification de l'état** (*health check*): il interroge régulièrement les serveurs et **écarte** ceux qui ne répondent plus."
      ],
      allegorie: "Comme l'**hôte d'accueil d'un restaurant** qui répartit les clients entre les serveurs de salle: à tour de rôle, ou vers celui qui a le moins de tables. Si un serveur s'absente, l'hôte cesse de lui envoyer du monde.",
      exemple: {
        texte: "Trois copies de la même application tournent sur trois machines. Nginx les regroupe sous un nom et répartit le trafic entre elles.",
        code: "upstream application {\n  least_conn;               # moins de connexions\n  server 10.0.0.21:3000;\n  server 10.0.0.22:3000;\n  server 10.0.0.23:3000;\n}\nlocation / { proxy_pass http://application; }"
      },
      pieges: [
        "__Le tourniquet ignore la charge réelle__: si un serveur est plus lent, il reçoit autant de requêtes que les autres et sa file d'attente s'allonge.",
        "__Sans vérification de l'état__, le mandataire continue d'envoyer des requêtes à un serveur en panne: elles échouent.",
        "__Les serveurs doivent être interchangeables__: si la session d'un utilisateur n'existe que sur un serveur, la requête suivante envoyée ailleurs la perd. D'où l'**affinité de session** (*sticky session*) ou un stockage partagé des sessions."
      ],
      qcm: {
        question: "Tourniquet, trois serveurs, dont un **deux fois plus lent**. Le trafic augmente. Que se passe-t-il?",
        choix: [
          "La file d'attente du serveur lent s'allonge plus vite.",
          "Le serveur lent reçoit automatiquement moins de requêtes.",
          "Les trois serveurs reçoivent autant de requêtes."
        ],
        bonnes: [0, 2],
        explication: "Le tourniquet distribue à parts égales sans regarder l'occupation: le serveur lent accumule du retard."
      }
    },
    {
      id: "cache", anneau: "role", importance: 2, secteur: "serveurs", icone: "eclair",
      titre: "Mise en cache", sous: "répondre sans déranger le serveur",
      plongee: "cache",
      plongeeConsigne: "Demande plusieurs fois les mêmes pages, puis **modifie l'article** sur le serveur. Essaie enfin de mettre en cache **le panier**: __qui reçoit quoi?__",
      definition: [
        "La **mise en cache**: le mandataire **garde une copie des réponses** pendant une **durée de conservation** (*TTL*). Si la même ressource est redemandée, il **répond lui-même**, sans solliciter le serveur interne.",
        "Résultat: des réponses **plus rapides** et des serveurs **moins chargés**. Il peut aussi **compresser** les réponses pour réduire leur poids."
      ],
      allegorie: "Comme un **bibliothécaire** qui garde à son bureau les livres les plus demandés: il les tend aussitôt au lieu de descendre à la réserve. Mais si une nouvelle édition sort, son exemplaire reste l'ancien jusqu'à ce qu'il le remplace.",
      exemple: {
        texte: "Le logo du site, demandé des milliers de fois par heure, est servi depuis le cache pendant 10 minutes: le serveur d'images ne le fournit qu'une fois.",
        code: "proxy_cache_path /var/cache/nginx keys_zone=pages:10m;\n\nlocation /images/ {\n  proxy_cache pages;\n  proxy_cache_valid 200 10m;   # garder 10 minutes\n  proxy_pass http://serveur-images;\n}"
      },
      pieges: [
        "__Données périmées__: tant que la durée de conservation n'est pas écoulée, le cache sert l'ancienne version, même si le serveur a changé.",
        "__Ne jamais mettre en cache une réponse personnelle__ (panier, compte) sans précaution: un autre utilisateur pourrait la recevoir.",
        "Le cache n'aide que pour les **ressources redemandées à l'identique**; une page différente pour chaque visiteur n'en profite pas."
      ],
      qcm: {
        question: "Le mandataire garde `/article/42` pendant 10 minutes. À la 3e minute, l'auteur corrige l'article. Qu'est-ce qui est vrai?",
        choix: [
          "Jusqu'à la 10e minute, des visiteurs peuvent voir l'ancienne version.",
          "Le serveur interne n'est pas sollicité pour cet article avant l'expiration.",
          "Les visiteurs voient la correction immédiatement."
        ],
        bonnes: [0, 1],
        explication: "Pendant sa durée de conservation, la copie est servie telle quelle, sans interroger le serveur."
      }
    },
    {
      id: "chiffrement", anneau: "role", importance: 2, secteur: "visiteurs", icone: "cadenas",
      titre: "Chiffrement", sous: "la terminaison TLS",
      definition: [
        "Le mandataire peut **gérer le chiffrement HTTPS** à la place des serveurs: c'est la **terminaison TLS**. Il détient le **certificat**, déchiffre les requêtes, puis les transmet aux serveurs internes, souvent en clair sur le réseau privé.",
        "Avantage: **un seul endroit** où installer et renouveler les certificats."
      ],
      allegorie: "Comme le **poste de sécurité à l'entrée d'un bâtiment**: on contrôle les badges une fois à l'accueil, puis on circule librement dans les couloirs internes.",
      exemple: {
        texte: "Nginx écoute sur le [[port]] 443 avec le [[certificat]] de *exemple.fr*, puis transmet en HTTP simple à l'application sur le réseau interne.",
        code: "server {\n  listen 443 ssl;\n  ssl_certificate     /etc/ssl/exemple.fr.pem;\n  ssl_certificate_key /etc/ssl/exemple.fr.key;\n  location / { proxy_pass http://10.0.0.11:3000; }\n}"
      },
      pieges: [
        "__Après le mandataire, le trafic peut circuler en clair__: c'est acceptable seulement si le réseau interne est de confiance.",
        "__L'application ne sait plus d'elle-même que la connexion était chiffrée__: le mandataire le lui indique dans un en-tête (`X-Forwarded-Proto`)."
      ],
      qcm: {
        question: "Avec la terminaison TLS sur le mandataire, qu'est-ce qui est vrai?",
        choix: [
          "Chaque serveur interne doit chiffrer lui-même ses réponses vers le visiteur.",
          "Le certificat du site est installé sur le mandataire.",
          "Le mandataire peut lire le chemin des requêtes pour les router."
        ],
        bonnes: [1, 2],
        explication: "Le mandataire déchiffre: il détient le [[certificat]] et peut donc lire la requête pour appliquer ses règles."
      }
    },

    /* ---------- Anneau 2: ce qu'il faut savoir avant · concepts voisins ---------- */
    {
      id: "client-serveur", anneau: "avant", importance: 1, secteur: "visiteurs", icone: "utilisateurs",
      titre: "Modèle client-serveur", sous: "qui demande, qui répond",
      definition: [
        "Sur le web, un **client** (le navigateur) **envoie une demande** et un **serveur** (un programme qui attend les demandes) **renvoie une réponse**. Chaque machine est joignable par une **adresse IP**, et chaque programme par un **port**.",
        "Le mandataire inverse est un intermédiaire à double rôle: **serveur** pour le navigateur, **client** pour les serveurs internes."
      ],
      allegorie: "Comme au **comptoir d'une boulangerie**: le client demande, le boulanger répond. Le mandataire, c'est le vendeur qui prend la commande et va la chercher dans l'arrière-boutique.",
      exemple: { texte: "Ton navigateur (client) demande la page d'accueil à *exemple.fr* (serveur), qui répond avec le code HTML de la page." },
      pieges: [
        "__«Serveur» désigne un rôle, pas forcément une machine dédiée__: une même machine peut faire tourner plusieurs serveurs sur des ports différents.",
        "Le mandataire joue __les deux rôles à la fois__: c'est pour cela qu'il a sa propre adresse face aux serveurs internes."
      ],
      qcm: {
        question: "Avec un mandataire inverse, qui joue le rôle de **client** vis-à-vis du serveur interne?",
        choix: ["Le navigateur du visiteur.", "Le serveur DNS.", "Le mandataire inverse."],
        bonnes: [2],
        explication: "C'est le mandataire qui ouvre la connexion vers le serveur interne: pour ce dernier, le client, c'est lui."
      }
    },
    {
      id: "requete-http", anneau: "avant", importance: 1, secteur: "visiteurs", icone: "enveloppe",
      titre: "Requête HTTP", sous: "la demande et sa réponse",
      definition: [
        "Une **requête HTTP** est un message texte: une **méthode** (`GET` pour lire, `POST` pour envoyer), un **chemin** (`/api/meteo`) et des **en-têtes** (*headers*), dont `Host`, le nom du site demandé.",
        "La **réponse** contient un **code d'état** (200 = réussi, 404 = introuvable, 502 = le serveur derrière le mandataire a mal répondu) et le contenu."
      ],
      allegorie: "Comme une **lettre**: l'enveloppe porte le destinataire et le service (le nom, le chemin), la lettre porte la demande. Le mandataire lit l'enveloppe pour décider où l'acheminer.",
      exemple: {
        texte: "Ce que le navigateur envoie réellement quand tu ouvres *exemple.fr/api/meteo*:",
        code: "GET /api/meteo HTTP/1.1\nHost: exemple.fr\nAccept: application/json"
      },
      pieges: [
        "__L'en-tête `Host` est essentiel__: c'est grâce à lui qu'un même mandataire, avec une seule adresse, sert plusieurs sites.",
        "__Les erreurs 502 et 504 viennent du mandataire__: il signale que le serveur derrière lui n'a pas répondu correctement (502) ou pas à temps (504)."
      ],
      qcm: {
        question: "Un visiteur reçoit une **erreur 502** sur un site servi par un mandataire inverse. Que peut-on en déduire?",
        choix: [
          "Le mandataire a bien reçu la requête.",
          "Le navigateur n'a pas réussi à joindre le mandataire.",
          "Le serveur interne a mal répondu ou était injoignable."
        ],
        bonnes: [0, 2],
        explication: "Le code 502 est produit par le mandataire lui-même quand le serveur derrière lui ne répond pas correctement."
      }
    },
    {
      id: "dns", anneau: "avant", importance: 2, secteur: "visiteurs", icone: "panneau",
      titre: "DNS", sous: "du nom à l'adresse",
      anglais: "Domain Name System",
      definition: [
        "Le **système de noms de domaine** traduit un **nom** (*exemple.fr*) en **adresse IP**.",
        "Avec un mandataire inverse, le nom du site pointe vers **l'adresse du mandataire**, jamais vers celles des serveurs internes."
      ],
      allegorie: "Comme l'**annuaire**: tu cherches «Hôtel du Parc» et tu obtiens le numéro du standard, pas celui de chaque chambre.",
      exemple: {
        texte: "Plusieurs noms peuvent pointer vers le même mandataire, qui les distingue ensuite grâce à l'en-tête `Host`.",
        code: "exemple.fr           →  203.0.113.10   (mandataire)\nboutique.exemple.fr  →  203.0.113.10   (mandataire)"
      },
      pieges: [
        "__Le DNS ne fait pas le routage fin__: il donne une adresse; c'est le mandataire qui choisit ensuite le serveur selon le nom et le chemin.",
        "Les serveurs internes ont souvent des __[[adresses privées|adresse-privee]]__ (10.x.x.x, 192.168.x.x), injoignables depuis Internet."
      ],
      qcm: {
        question: "*exemple.fr* et *boutique.exemple.fr* pointent vers la même adresse IP. Comment le mandataire sait-il quel site est demandé?",
        choix: [
          "Grâce au port utilisé par le navigateur.",
          "Grâce à l'en-tête `Host` de la requête.",
          "Il ne peut pas: il faut deux adresses différentes."
        ],
        bonnes: [1],
        explication: "Le nom demandé voyage dans l'en-tête `Host`, que le mandataire lit pour choisir la règle."
      }
    },
    {
      id: "serveurs-internes", anneau: "avant", importance: 2, secteur: "serveurs", icone: "serveur",
      titre: "Serveurs internes", sous: "ceux qui fabriquent la réponse",
      definition: [
        "Les **serveurs internes** (ou **serveurs amont**, *upstream*) exécutent l'application: ils calculent la page, interrogent la base de données, produisent la réponse.",
        "Ils sont placés dans un **réseau privé** et ne sont joignables **qu'à travers le mandataire**."
      ],
      allegorie: "Ce sont les **cuisiniers**: personne en salle ne les voit; ils reçoivent les commandes par le passe-plat et renvoient les assiettes.",
      exemple: { texte: "Une application écoute sur `10.0.0.11:3000`, un serveur d'images sur `10.0.0.13:80`. Aucun des deux n'est exposé directement sur Internet." },
      pieges: [
        "__Ils voient l'adresse du mandataire comme expéditeur__: pour connaître le vrai visiteur, ils lisent l'en-tête [[X-Forwarded-For|x-forwarded-for]], et ne doivent faire confiance à cet en-tête que s'il vient bien du mandataire.",
        "Les laisser aussi accessibles directement depuis Internet __annule la protection__ apportée par le mandataire."
      ],
      qcm: {
        question: "Une application derrière un mandataire enregistre l'adresse de connexion de chaque visiteur. Que contient son journal?",
        choix: [
          "L'adresse du mandataire pour toutes les requêtes.",
          "L'adresse réelle de chaque visiteur.",
          "Une adresse différente selon le serveur interne."
        ],
        bonnes: [0],
        explication: "La connexion vient du mandataire; l'adresse réelle n'est disponible que dans l'en-tête `X-Forwarded-For`."
      }
    },
    {
      id: "mandataire-direct", anneau: "avant", importance: 2, secteur: "visiteurs", icone: "echange",
      titre: "Mandataire direct", sous: "l'opposé: côté clients",
      anglais: "forward proxy",
      plongee: "direct-inverse",
      plongeeConsigne: "Compare les deux montages. Utilise les boutons pour voir **qui est caché à qui** et **pour qui travaille** chaque mandataire.",
      definition: [
        "Un **mandataire direct** se place **du côté des clients**: les ordinateurs d'une entreprise passent par lui pour **sortir** vers Internet. Il agit **pour le compte des clients**.",
        "Le **mandataire inverse** se place **du côté des serveurs** et agit **pour le compte des serveurs**. Même mécanisme d'intermédiaire, **position et bénéficiaire opposés**."
      ],
      allegorie: "Le mandataire direct, c'est **ton assistant** qui passe les appels à ta place: la personne appelée ne connaît que lui. Le mandataire inverse, c'est **le standard de l'hôtel**: tu appelles, et tu ne connais que lui.",
      exemple: { texte: "Au travail, ton navigateur passe par le mandataire de l'entreprise (filtrage, journalisation): c'est un **mandataire direct**. Le site que tu visites peut lui-même être derrière un **mandataire inverse**. Une même requête traverse alors les deux." },
      pieges: [
        "__Le critère, c'est la position, pas le logiciel__: un même logiciel (Squid, Nginx…) peut jouer l'un ou l'autre rôle.",
        "__Qui est caché à qui?__ Le direct cache les **clients** aux sites; l'inverse cache les **serveurs** aux clients.",
        "Le client __configure__ souvent un mandataire direct; il __ignore__ en général l'existence d'un mandataire inverse."
      ],
      qcm: {
        question: "Qu'est-ce qui distingue un **mandataire inverse** d'un mandataire direct?",
        choix: [
          "Il cache l'identité des clients aux sites visités.",
          "Il est placé du côté des serveurs.",
          "Le client n'a généralement rien à configurer pour l'utiliser."
        ],
        bonnes: [1, 2],
        explication: "Le mandataire inverse représente les serveurs et reste invisible pour le client; cacher les clients est le rôle du mandataire direct."
      }
    },

    /* ---------- Anneau 3: où on le rencontre ---------- */
    {
      id: "logiciels", anneau: "contexte", importance: 3, secteur: ["serveurs", "visiteurs"], icone: "boite",
      titre: "Nginx, Apache, HAProxy", sous: "les logiciels courants",
      definition: [
        "Dans l'**hébergement web classique**, le mandataire inverse est un **logiciel** installé sur une machine placée en frontal. **Nginx** et **Apache** (avec son module `mod_proxy`) sont les plus répandus; **HAProxy** est spécialisé dans la répartition de charge.",
        "Souvent, le même logiciel **sert lui-même les fichiers statiques** (images, feuilles de style) et ne transmet à l'application que ce qui doit être calculé."
      ],
      allegorie: "Ce sont des **marques de standard téléphonique**: le principe est le même, les réglages et les points forts diffèrent.",
      exemple: {
        texte: "Montage typique d'une petite entreprise: une machine avec Nginx sur les ports 80 et 443, et derrière, l'application sur le port 3000.",
        code: "location /static/ { root /var/www; }                  # servi directement\nlocation /        { proxy_pass http://127.0.0.1:3000; } # transmis"
      },
      pieges: [
        "__Nginx est aussi un serveur web__: selon la configuration, il répond lui-même (`root`) ou joue le mandataire (`proxy_pass`).",
        "__Toutes les versions ne vérifient pas activement l'état des serveurs__: la version libre de Nginx se contente d'écarter un serveur après des échecs constatés sur de vraies requêtes."
      ],
      qcm: {
        question: "Dans une configuration Nginx, qu'est-ce qui fait de Nginx un mandataire inverse pour un chemin donné?",
        choix: ["Le fait d'écouter sur le port 443.", "La directive `root`.", "La directive `proxy_pass`."],
        bonnes: [2],
        explication: "`proxy_pass` transmet la requête à un autre serveur; `root` sert des fichiers locaux, et le port ne change pas le rôle."
      }
    },
    {
      id: "plusieurs-sites", anneau: "contexte", importance: 2, secteur: "visiteurs", icone: "immeuble",
      titre: "Plusieurs sites", sous: "une seule adresse",
      definition: [
        "Une seule adresse IP publique, un seul port 443: le mandataire permet d'y **héberger plusieurs sites ou applications**, distingués par le **nom de domaine** ou le **chemin**.",
        "Les applications tournent sur des ports internes variés, voire sur d'autres machines, **sans être exposées**."
      ],
      allegorie: "Comme un **immeuble de bureaux avec un seul hall et un gardien**: chaque entreprise a ses locaux, mais tous les visiteurs passent par la même entrée.",
      exemple: { texte: "*blog.exemple.fr* → application de blog (port 4000); *exemple.fr* → site vitrine (port 3000). Les deux derrière le même Nginx, à la même adresse." },
      pieges: [
        "__Chaque nom servi en HTTPS doit être couvert par un certificat__ (un certificat à plusieurs noms, ou un par site).",
        "__Ne pas confondre__: le DNS envoie tous les noms vers la même adresse; c'est le mandataire qui fait la différence."
      ],
      qcm: {
        question: "Pourquoi un mandataire inverse permet-il d'héberger plusieurs sites sur **une seule adresse IP**?",
        choix: [
          "Il lit le nom demandé dans la requête.",
          "Il transmet chaque requête à la bonne application interne.",
          "Il attribue une adresse IP différente à chaque visiteur."
        ],
        bonnes: [0, 1],
        explication: "Le nom (en-tête `Host`) lui permet de choisir l'application, qui reste cachée derrière lui."
      }
    },
    {
      id: "montee-en-charge", anneau: "contexte", importance: 3, secteur: "serveurs", icone: "croissance",
      titre: "Montée en charge", sous: "ajouter des serveurs",
      definition: [
        "Quand le trafic augmente, on **ajoute des copies** de l'application derrière le mandataire: c'est la **montée en charge horizontale**. La répartition de charge les utilise aussitôt, **sans changer l'adresse du site**."
      ],
      allegorie: "Comme **ouvrir des caisses supplémentaires** au supermarché un samedi: les clients entrent toujours par la même porte.",
      exemple: {
        texte: "Pendant les soldes, une boutique passe de 2 à 3 serveurs d'application: seule la liste dans la configuration du mandataire change.",
        code: "upstream boutique {\n  server 10.0.0.21:3000;\n  server 10.0.0.22:3000;\n  server 10.0.0.23:3000;   # ajouté pour les soldes\n}"
      },
      pieges: [
        "__Le mandataire lui-même peut devenir le goulet d'étranglement__ si tout le reste grandit et pas lui.",
        "L'application doit être __sans état local__ (sessions partagées) pour que n'importe quelle copie puisse répondre."
      ],
      qcm: {
        question: "On passe de 2 à 4 serveurs derrière le mandataire. Qu'est-ce qui change pour les visiteurs?",
        choix: [
          "Les réponses peuvent devenir plus rapides aux heures chargées.",
          "Ils doivent utiliser une nouvelle adresse.",
          "Rien dans l'adresse qu'ils utilisent."
        ],
        bonnes: [0, 2],
        explication: "Les nouveaux serveurs sont cachés derrière le mandataire: seule la capacité augmente."
      }
    },
    {
      id: "maintenance", anneau: "contexte", importance: 3, secteur: "serveurs", icone: "outil",
      titre: "Maintenance sans coupure", sous: "retirer un serveur à chaud",
      definition: [
        "Grâce au mandataire, on peut **retirer un serveur** de la liste, le mettre à jour, puis le **réintégrer**, pendant que les autres continuent de répondre: les visiteurs ne voient **aucune interruption**.",
        "Si tous les serveurs sont indisponibles, le mandataire peut afficher une **page de maintenance**."
      ],
      allegorie: "Comme **fermer une voie d'autoroute pour travaux**: la circulation est déviée sur les autres voies, la route reste ouverte.",
      exemple: {
        texte: "**Mise à jour progressive** (*rolling update*): serveur 1 retiré, mis à jour, réintégré; puis serveur 2; et ainsi de suite.",
        code: "upstream application {\n  server 10.0.0.21:3000 down;   # retiré le temps de la mise à jour\n  server 10.0.0.22:3000;\n  server 10.0.0.23:3000;\n}"
      },
      pieges: [
        "__Pendant la transition, deux versions coexistent__: elles doivent rester compatibles (même format de données).",
        "__Retirer un serveur brutalement coupe les requêtes en cours__: il faut d'abord le laisser terminer son travail."
      ],
      qcm: {
        question: "Pendant une mise à jour progressive derrière un mandataire, qu'est-ce qui est vrai?",
        choix: [
          "L'ancienne et la nouvelle version servent des visiteurs en même temps.",
          "Le site est inaccessible le temps de la mise à jour.",
          "Le mandataire n'envoie plus de requêtes au serveur retiré."
        ],
        bonnes: [0, 2],
        explication: "Les serveurs sont mis à jour un par un: le serveur retiré ne reçoit rien, et les deux versions cohabitent un moment."
      }
    },
    {
      id: "limites", anneau: "contexte", importance: 2, secteur: ["serveurs", "visiteurs"], icone: "alerte",
      titre: "Limites", sous: "le revers de la médaille",
      definition: [
        "Le mandataire est un **point unique de défaillance** (*single point of failure*): s'il tombe, plus rien ne passe. On le **double** souvent (deux mandataires qui se partagent une adresse).",
        "Il ajoute un **léger délai** (un intermédiaire de plus) et de la **complexité**: une configuration de plus à maintenir, des erreurs 502 et 504 à diagnostiquer."
      ],
      allegorie: "Si le **standardiste de l'hôtel** est absent et que personne ne le remplace, aucun appel n'atteint les chambres, même si tout le monde est là pour répondre.",
      exemple: { texte: "Un mandataire dont le délai d'attente est trop court renvoie des erreurs 504 alors que l'application fonctionne: le problème est dans l'intermédiaire, pas derrière." },
      pieges: [
        "__Doubler les serveurs internes ne sert à rien si le mandataire reste seul__.",
        "__Diagnostic à deux niveaux__: une erreur peut venir du mandataire ou du serveur derrière lui; il faut lire les journaux des deux."
      ],
      qcm: {
        question: "Un site a 4 serveurs d'application et **un seul** mandataire. Le mandataire tombe en panne. Que se passe-t-il?",
        choix: [
          "Le site reste accessible grâce aux 4 serveurs.",
          "Le site devient inaccessible.",
          "Les visiteurs sont redirigés automatiquement vers les serveurs."
        ],
        bonnes: [1],
        explication: "Le DNS pointe vers le mandataire seul et les serveurs sont dans un réseau privé: sans lui, aucune requête ne les atteint."
      }
    }
  ],

  liens: [
    { de: "client-serveur", vers: "mandataire", type: "simple", texte: "il joue les deux rôles" },
    { de: "dns", vers: "mandataire", type: "flux", texte: "le nom pointe vers lui" },
    { de: "requete-http", vers: "routage", type: "flux", texte: "il lit la requête" },
    { de: "mandataire", vers: "serveurs-internes", type: "flux", texte: "transmet" },
    { de: "mandataire-direct", vers: "mandataire", type: "oppose", texte: "position opposée" },
    { de: "mandataire", vers: "routage", type: "simple", courbe: 0 },
    { de: "mandataire", vers: "repartition", type: "simple", courbe: 0 },
    { de: "mandataire", vers: "cache", type: "simple", courbe: 0 },
    { de: "mandataire", vers: "chiffrement", type: "simple", courbe: 0 },
    { de: "routage", vers: "plusieurs-sites", type: "flux", texte: "permet" },
    { de: "repartition", vers: "montee-en-charge", type: "flux", texte: "permet" },
    { de: "repartition", vers: "maintenance", type: "flux", texte: "permet" },
    { de: "logiciels", vers: "mandataire", type: "simple", texte: "le mettent en œuvre" },
    { de: "limites", vers: "mandataire", type: "oppose", texte: "point unique" },
    { de: "repartition", vers: "serveurs-internes", type: "simple", texte: "entre plusieurs" }
  ],

  visite: [
    { noeud: null, texte: "Voici la carte. Au centre, la **figure principale**: des requêtes partent d'Internet (à gauche), passent par le **mandataire inverse** et atteignent les serveurs du **réseau privé** (à droite). Autour, trois anneaux: ses **rôles**, les **prérequis**, et l'**hébergement web** où on le rencontre. Deux **cadrans** prolongent la figure: à gauche ce qui se joue côté visiteurs, à droite côté serveurs, et sur la frontière ce qui touche le mandataire lui-même. L'icône livre explique tout ce que tu vois." },
    { noeud: "client-serveur", texte: "Point de départ: sur le web, un **client** demande et un **serveur** répond. Garde en tête que le mandataire va jouer **les deux rôles**." },
    { noeud: "requete-http", texte: "La demande est une **requête HTTP**: une méthode, un chemin, des [[en-têtes|en-tete]]. Le mandataire va **lire** ces informations pour décider où envoyer la requête." },
    { noeud: "dns", texte: "Le **DNS** traduit le nom du site en adresse. Ici, il donne **l'adresse du mandataire**, jamais celle des serveurs internes." },
    { noeud: "mandataire", texte: "Le **problème**: plusieurs applications, une seule adresse publique, et des serveurs à protéger. La **solution**: un intermédiaire unique qui reçoit tout et redistribue. Essaie la **plongée** pour suivre une requête pas à pas." },
    { noeud: "mandataire-direct", texte: "Piège classique: le **mandataire direct** fait le même travail d'intermédiaire, mais __du côté des clients__. L'inverse se place __du côté des serveurs__." },
    { noeud: "routage", texte: "Premier rôle: le **routage**. Selon le nom ou le chemin demandé, la requête part vers tel ou tel serveur." },
    { noeud: "repartition", texte: "Deuxième rôle: la **répartition de charge** entre plusieurs serveurs identiques, avec une **vérification de l'état** pour écarter ceux en panne. La plongée te laisse provoquer une panne." },
    { noeud: "cache", texte: "Troisième rôle: la **mise en cache**. Le mandataire répond lui-même aux demandes répétées, mais __attention aux données périmées et aux réponses personnelles__." },
    { noeud: "chiffrement", texte: "Il peut aussi **porter le chiffrement HTTPS**: un seul endroit pour les certificats." },
    { noeud: "logiciels", texte: "En hébergement classique, ce rôle est tenu par **Nginx**, **Apache** ou **HAProxy**, installés en frontal." },
    { noeud: "limites", texte: "Enfin, la contrepartie: tout passe par lui, c'est un **point unique de défaillance**. Prêt pour les défis? Tu répondras en cliquant sur la carte.", ouvrir: "defis" }
  ],

  /* Défis joués sur la carte: on répond en cliquant les éléments */
  entrainement: [
    {
      type: "designer",
      consigne: "Je garde une copie des réponses déjà données pour les resservir **sans déranger les serveurs**. Qui suis-je?",
      reponse: "cache",
      indices: ["Je fais partie des rôles du mandataire.", "Je rends le site plus rapide pour les demandes répétées.", "Je peux servir une version périmée si ma durée de conservation est trop longue."],
      explication: "La **mise en cache** répond à la place des serveurs tant que la copie est valide."
    },
    {
      type: "classer",
      element: "dns",
      indices: ["Demande-toi qui interroge le DNS: le navigateur du visiteur, ou le mandataire?", "Le DNS intervient avant même que la requête atteigne le mandataire.", "Il donne l'adresse publique du mandataire, jamais celle des serveurs internes."],
      explication: "Le **DNS** sert les **visiteurs**: il leur donne l'adresse du mandataire. Les serveurs internes n'y figurent pas."
    },
    {
      type: "enchainer",
      consigne: "Un visiteur tape *exemple.fr/api/panier*. Clique **dans l'ordre** les étapes que suit sa demande, jusqu'au serveur qui répond.",
      reponse: ["dns", "requete-http", "mandataire", "routage", "serveurs-internes"],
      indices: ["Avant d'envoyer quoi que ce soit, le navigateur doit trouver une adresse.", "La demande arrive d'abord à la figure centrale.", "Le mandataire choisit le serveur selon le chemin */api*."],
      explication: "Le **DNS** donne l'adresse du mandataire, la **requête HTTP** lui parvient, il la **route** selon le chemin, puis la transmet au **serveur interne**."
    },
    {
      type: "designer",
      consigne: "Comme lui, je suis un intermédiaire, mais je travaille **pour les clients** et je masque leur identité aux sites visités.",
      reponse: "mandataire-direct",
      indices: ["Je fais partie des concepts voisins.", "On me trouve souvent dans les entreprises ou les écoles.", "Je suis relié au centre par une opposition."],
      explication: "Le **mandataire direct** est placé __du côté des clients__; l'inverse, __du côté des serveurs__."
    },
    {
      type: "hypothese",
      consigne: "Hypothèse: on ne garde **qu'un seul serveur interne**. Quels éléments de la carte perdent leur intérêt?",
      reponse: ["repartition", "montee-en-charge", "maintenance"],
      indices: ["Cherche ce qui suppose d'avoir plusieurs serveurs identiques.", "Regarde les flèches «permet» qui partent d'un rôle.", "Il y a un rôle et deux situations d'hébergement."],
      explication: "Sans plusieurs serveurs, rien à **répartir**: ni **montée en charge** par ajout de serveurs, ni **maintenance sans coupure**. Le routage, le cache et le chiffrement gardent leur utilité."
    },
    {
      type: "hypothese",
      consigne: "Hypothèse: le port 3000 de l'application reste **ouvert sur Internet**, et des visiteurs s'y connectent directement. Quels rôles du mandataire sont **contournés** pour ces visiteurs?",
      reponse: ["routage", "repartition", "cache", "chiffrement"],
      indices: ["Ces visiteurs ne passent plus par le centre de la carte.", "Tout ce que le mandataire fait n'a lieu que si la requête le traverse.", "Regarde l'anneau des rôles en entier."],
      explication: "Un accès direct court-circuite **tous** les rôles: ni routage, ni répartition, ni cache, ni chiffrement."
    },
    {
      type: "classer",
      element: "routage",
      indices: ["Le routage lit ce qui arrive d'Internet: le nom et le chemin demandés.", "Il choisit ensuite un serveur du réseau privé.", "Il ne se range ni d'un côté ni de l'autre."],
      explication: "Le **routage** relie les deux mondes: il lit la demande du visiteur et choisit le serveur interne. C'est le cœur du mandataire, sur la **frontière**."
    },
    {
      type: "enchainer",
      consigne: "Le même visiteur redemande */logo.png*, déjà en cache et encore valide. Clique **dans l'ordre** les éléments réellement traversés.",
      reponse: ["dns", "requete-http", "mandataire", "cache"],
      indices: ["Le début du trajet ne change pas.", "Un serveur interne est-il vraiment nécessaire cette fois?", "Le trajet s'arrête dans un rôle du mandataire."],
      explication: "La réponse trouvée dans le **cache** est servie par le mandataire seul: __aucun serveur interne n'est sollicité__."
    },
    {
      type: "hypothese",
      consigne: "Hypothèse: le mandataire tombe en panne, alors que tous les serveurs internes fonctionnent. Quel élément de la carte décrit ce risque?",
      reponse: ["limites"],
      indices: ["C'est une contrepartie, pas un rôle.", "Il est relié au centre par une opposition.", "Il se trouve dans l'anneau de l'hébergement web."],
      explication: "Tout passe par le mandataire: c'est un **point unique de défaillance**. Il faut le doubler pour gagner en disponibilité."
    }
  ],
  /* Définitions contextualisées, affichées au survol des termes balisés [[…]] */
  glossaire: {
    "port": { terme: "Port", definition: "Numéro qui désigne un service sur une machine: 80 pour HTTP, 443 pour HTTPS. Ici, l'application écoute sur le port 3000 et le mandataire sur le port 80." },
    "certificat": { terme: "Certificat", definition: "Fichier qui prouve l'identité d'un site et permet le chiffrement HTTPS. Avec un mandataire, il est installé **une seule fois**, sur le mandataire.", voir: "chiffrement" },
    "adresse-privee": { terme: "Adresse privée", definition: "Adresse utilisable seulement dans un réseau interne (10.x.x.x, 192.168.x.x). Internet ne peut pas joindre ces serveurs: seul le mandataire le peut.", voir: "serveurs-internes" },
    "x-forwarded-for": { terme: "X-Forwarded-For", definition: "En-tête ajouté par le mandataire pour transmettre l'**adresse réelle du visiteur** à l'application, qui sinon ne verrait que l'adresse du mandataire.", voir: "serveurs-internes" },
    "en-tete": { terme: "En-tête", definition: "Ligne d'information jointe à une requête ou une réponse HTTP (`Host`, `Cookie`, `X-Forwarded-For`…). Le mandataire les lit pour router, et en ajoute pour informer l'application.", voir: "requete-http" },
    "host": { terme: "Host", definition: "En-tête qui porte le **nom du site** demandé (*boutique.fr*). Le mandataire s'en sert pour router par nom, et doit le retransmettre à l'application.", voir: "requete-http" },
    "proxy-pass": { terme: "proxy_pass", definition: "Directive Nginx qui indique **où transmettre** la requête: une adresse (`http://127.0.0.1:3000`) ou un groupe de serveurs déclaré avec `upstream`." },
    "upstream": { terme: "upstream", definition: "Bloc Nginx qui déclare un **groupe de serveurs internes** entre lesquels le mandataire répartit les requêtes. On le désigne ensuite par son nom dans `proxy_pass`.", voir: "repartition" },
    "least-conn": { terme: "least_conn", definition: "Méthode «moins de connexions» de Nginx: chaque requête va au serveur qui en traite le moins à cet instant. Utile quand les serveurs ou les requêtes sont inégaux.", voir: "repartition" },
    "poids": { terme: "Poids", definition: "Nombre (`weight`) qui donne à un serveur une part plus ou moins grande du trafic dans le tourniquet. __Il est fixe__: il ne suit pas la charge réelle.", voir: "repartition" },
    "erreur-502": { terme: "Erreur 502", definition: "«Mauvaise passerelle» (*Bad Gateway*): le mandataire a bien reçu la requête, mais n'a pas obtenu de réponse valide du serveur interne." },
    "max-fails": { terme: "max_fails", definition: "Réglage Nginx: après ce nombre d'échecs, le serveur est écarté pendant `fail_timeout`, puis réessayé. C'est une vérification de l'état **passive**, fondée sur les vraies requêtes.", voir: "repartition" },
    "ttl": { terme: "Durée de conservation", definition: "Temps pendant lequel une copie reste en cache. Longue: moins de travail pour les serveurs; trop longue: des visiteurs reçoivent une version périmée.", voir: "cache" },
    "pare-feu": { terme: "Pare-feu", definition: "Filtre qui autorise ou bloque les connexions selon le port et l'adresse. Ici, il ne laisse ouverts depuis Internet que les ports 80 et 443 du mandataire." },
    "adresse-virtuelle": { terme: "Adresse virtuelle", definition: "Adresse IP qui n'appartient à aucune machine en particulier: un mandataire la porte, l'autre la reprend s'il tombe (protocole VRRP, logiciel *keepalived*).", voir: "limites" },
    "server-name": { terme: "server_name", definition: "Directive Nginx qui associe un bloc `server` à un ou plusieurs noms de site. C'est elle qui permet le **routage par nom** derrière une seule adresse.", voir: "routage" },
    "redirection": { terme: "Redirection", definition: "Réponse qui renvoie le navigateur vers une autre adresse (code 301: définitive). Ici, tout visiteur arrivé en HTTP est renvoyé vers la version HTTPS." },
    "dsi": { terme: "DSI", definition: "Direction des systèmes d'information: le service qui gère l'informatique de l'entreprise cliente." }
  },

  /* Ateliers: trois cas concrets, du plus simple au besoin client */
  ateliers: [
    {
      id: "premier-site", niveau: 1, titre: "Premier site", icone: "porte", duree: "15 min",
      accroche: "Placer Nginx devant une application qui répond sur le port 3000.",
      situation: [
        "Tu reprends l'hébergement de *boutique.fr*. Sur la machine **web01**, une application Node.js répond sur le [[port]] **3000**. Aujourd'hui, les visiteurs tapent `http://boutique.fr:3000`: l'adresse est peu pratique et l'application est exposée directement.",
        "Objectif: installer **Nginx** en [[mandataire inverse|mandataire]] sur le port 80, pour que les visiteurs tapent simplement *boutique.fr*."
      ],
      pieces: [
        { titre: "boutique.conf", type: "code", contenu: "server {\n    listen 80;\n    server_name boutique.fr;\n\n    location / {\n        # À compléter\n    }\n}" },
        { titre: "Machine web01", type: "tableau", contenu: [["Service", "Écoute sur", "Port"], ["Nginx", "toutes les interfaces", "80"], ["Application Node.js", "toutes les interfaces (`0.0.0.0`)", "3000"]] }
      ],
      demandes: [
        {
          consigne: "Complète le bloc `location /` pour que Nginx **transmette** chaque requête à l'application.",
          format: "code", lignes: 4,
          indices: ["La directive commence par `proxy_`.", "Elle prend une adresse complète: protocole, machine, port.", "L'application est sur la même machine: `127.0.0.1`."],
          correction: ["Une seule directive suffit: [[proxy_pass|proxy-pass]] indique où transmettre la requête. L'application tourne sur la même machine: on vise l'adresse locale `127.0.0.1` et le port `3000`."],
          code: "location / {\n    proxy_pass http://127.0.0.1:3000;\n}",
          criteres: [
            { texte: "La directive `proxy_pass`", cles: ["proxy_pass"] },
            { texte: "L'adresse de l'application: `127.0.0.1:3000` (ou `localhost:3000`)", cles: ["127.0.0.1:3000", "localhost:3000"] }
          ]
        },
        {
          consigne: "Une fois en place, l'application enregistre **127.0.0.1** comme adresse de tous les visiteurs, et fabrique des liens vers `127.0.0.1:3000`. Explique pourquoi, puis ajoute les lignes qui corrigent ces deux problèmes.",
          format: "code", lignes: 7,
          indices: ["Qui ouvre réellement la connexion vers l'application?", "Les informations d'origine doivent être recopiées dans des [[en-têtes|en-tete]].", "Deux en-têtes suffisent: l'un pour le nom du site, l'autre pour l'adresse du visiteur."],
          correction: [
            "C'est le mandataire qui se connecte à l'application: elle voit **son** adresse (127.0.0.1) et le nom qu'il utilise. Il faut **recopier** les informations d'origine: [[Host|host]] garde le nom demandé (*boutique.fr*), [[X-Forwarded-For|x-forwarded-for]] transporte l'adresse réelle du visiteur.",
            "L'application doit ensuite lire ces en-têtes, et __ne leur faire confiance que s'ils viennent du mandataire__: n'importe quel client peut en envoyer de faux."
          ],
          code: "location / {\n    proxy_pass http://127.0.0.1:3000;\n    proxy_set_header Host $host;\n    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n    proxy_set_header X-Real-IP $remote_addr;\n}",
          criteres: [
            { texte: "La cause: c'est le mandataire qui ouvre la connexion vers l'application", cles: ["mandataire", "connexion", "se connecte", "intermediaire"] },
            { texte: "L'en-tête `Host` est transmis", cles: ["host"] },
            { texte: "L'adresse du visiteur est transmise (`X-Forwarded-For` ou `X-Real-IP`)", cles: ["x-forwarded-for", "x-real-ip"] }
          ]
        },
        {
          consigne: "Le port 3000 reste joignable depuis Internet. Est-ce un problème? Que fais-tu?",
          format: "texte", lignes: 4,
          indices: ["Que se passe-t-il pour un visiteur qui tape directement `boutique.fr:3000`?", "Regarde le tableau: sur quelle adresse l'application écoute-t-elle?", "Deux solutions se complètent: l'adresse d'écoute et le [[pare-feu]]."],
          correction: ["Oui: un visiteur qui tape `boutique.fr:3000` **contourne** le mandataire, donc tous ses rôles (journalisation, cache, chiffrement à venir). Il faut que l'application **n'écoute que sur `127.0.0.1`**, et fermer le port 3000 dans le [[pare-feu]]. Seuls les ports 80 et 443 du mandataire restent ouverts."],
          criteres: [
            { texte: "C'est un problème: on contourne le mandataire", cles: ["contourn", "court-circuit", "directement"] },
            { texte: "Faire écouter l'application sur `127.0.0.1` seulement", cles: ["127.0.0.1", "localhost", "ecoute"] },
            { texte: "Fermer le port 3000 dans le pare-feu", cles: ["pare-feu", "firewall", "fermer", "bloquer"] }
          ]
        }
      ],
      bilan: [
        "Un mandataire inverse minimal tient en **une directive** (`proxy_pass`), mais il change l'expéditeur: il faut **recopier** le nom et l'adresse d'origine dans des en-têtes.",
        "Il n'est utile que s'il est **le seul chemin**: tout accès direct à l'application annule ses rôles."
      ]
    },
    {
      id: "trois-serveurs", niveau: 2, titre: "Trois serveurs", icone: "balance", duree: "25 min",
      accroche: "Répartir la charge, écarter un serveur en panne, choisir quoi mettre en cache.",
      situation: [
        "*boutique.fr* a grandi. L'application tourne maintenant sur **trois serveurs internes**, à des [[adresses privées|adresse-privee]]. Le mandataire **web01** doit répartir les visiteurs entre eux.",
        "Le serveur **app2** est une machine ancienne, environ **deux fois plus lente**. Les images, feuilles de style et scripts sont servis sous `/static/`."
      ],
      pieces: [
        { titre: "Serveurs internes", type: "tableau", contenu: [["Nom", "Adresse", "Remarque"], ["app1", "`10.0.0.11:3000`", "récent"], ["app2", "`10.0.0.12:3000`", "**deux fois plus lent**"], ["app3", "`10.0.0.13:3000`", "récent"]] },
        { titre: "boutique.conf (actuel)", type: "code", contenu: "server {\n    listen 80;\n    server_name boutique.fr;\n\n    location / {\n        proxy_pass http://10.0.0.11:3000;\n    }\n}" },
        { titre: "error.log (hier, 21 h)", type: "journal", contenu: "21:02:13 [error] connect() failed (111: Connection refused) upstream: 10.0.0.11:3000\n21:02:13 [error] 502 Bad Gateway  GET /produits/42\n21:02:14 [error] 502 Bad Gateway  GET /panier" }
      ],
      demandes: [
        {
          consigne: "Réécris la configuration pour **répartir** les requêtes entre les trois serveurs.",
          format: "code", lignes: 10,
          indices: ["Il faut d'abord déclarer un groupe de serveurs, puis l'utiliser dans `proxy_pass`.", "Le groupe se déclare avec le bloc [[upstream]], en dehors du bloc `server`.", "`proxy_pass` vise alors le **nom** du groupe: `http://nom_du_groupe`."],
          correction: ["On déclare un groupe [[upstream]] qui liste les trois serveurs, puis `proxy_pass` vise ce groupe par son nom. Par défaut, Nginx applique le **tourniquet**."],
          code: "upstream boutique_app {\n    server 10.0.0.11:3000;\n    server 10.0.0.12:3000;\n    server 10.0.0.13:3000;\n}\n\nserver {\n    listen 80;\n    server_name boutique.fr;\n    location / {\n        proxy_pass http://boutique_app;\n    }\n}",
          criteres: [
            { texte: "Un bloc `upstream` qui déclare le groupe", cles: ["upstream"] },
            { texte: "Les trois serveurs, avec leur port", cles: ["10.0.0.13"] },
            { texte: "`proxy_pass` vise le groupe par son nom", cles: ["proxy_pass http://b", "proxy_pass http://a", "proxy_pass http://s"] }
          ]
        },
        {
          consigne: "Avec le **tourniquet**, les visiteurs envoyés vers app2 attendent plus longtemps. Quelle méthode de répartition choisis-tu, et pourquoi?",
          format: "texte", lignes: 4,
          indices: ["Le tourniquet ignore l'occupation réelle de chaque serveur.", "Une méthode envoie la requête au serveur qui a le moins de requêtes en cours.", "Autre piste: donner un [[poids]] différent à chaque serveur."],
          correction: [
            "La méthode **moins de connexions** ([[least_conn|least-conn]]) envoie chaque requête au serveur le moins occupé: app2, plus lent, garde ses requêtes plus longtemps et en reçoit donc moins, sans réglage.",
            "Autre réponse acceptable: garder le tourniquet avec un [[poids]] plus faible pour app2 (`weight=1`, et `weight=2` pour les autres). __Le poids est fixe__: il ne suit pas une lenteur qui varie."
          ],
          code: "upstream boutique_app {\n    least_conn;\n    server 10.0.0.11:3000;\n    server 10.0.0.12:3000;\n    server 10.0.0.13:3000;\n}",
          criteres: [
            { texte: "«Moins de connexions» (`least_conn`) ou des poids (`weight`)", cles: ["least_conn", "moins de connexions", "weight", "poids"] },
            { texte: "La justification: tenir compte de l'occupation ou de la capacité réelle de app2", cles: ["occup", "lent", "capacite", "charge"] }
          ]
        },
        {
          consigne: "Le journal montre des [[erreurs 502|erreur-502]] quand app1 est tombé. Explique ce qui s'est passé, puis ce que tu configures pour que les visiteurs ne les voient plus.",
          format: "texte", lignes: 5,
          indices: ["Qui produit l'erreur 502: le mandataire ou le serveur interne?", "Dans la configuration actuelle, combien de serveurs le mandataire connaît-il?", "Nginx peut écarter un serveur après plusieurs échecs: cherche [[max_fails|max-fails]]."],
          correction: [
            "La 502 vient du **mandataire**: il est joignable, mais son seul serveur (app1) refusait la connexion. Avec un groupe de trois serveurs, Nginx **réessaie sur un autre serveur** quand l'un échoue.",
            "On règle en plus l'écartement: après [[max_fails|max-fails]] échecs, le serveur est mis de côté pendant `fail_timeout`, puis réessayé. C'est une **vérification passive**; une vérification active, par sondes régulières, existe dans d'autres logiciels comme HAProxy."
          ],
          code: "upstream boutique_app {\n    least_conn;\n    server 10.0.0.11:3000 max_fails=3 fail_timeout=30s;\n    server 10.0.0.12:3000 max_fails=3 fail_timeout=30s;\n    server 10.0.0.13:3000 max_fails=3 fail_timeout=30s;\n}",
          criteres: [
            { texte: "La 502 est produite par le mandataire, qui n'atteint pas son serveur", cles: ["mandataire", "atteint", "injoignable", "refus"] },
            { texte: "Avec plusieurs serveurs, le mandataire bascule sur un autre", cles: ["autre serveur", "bascule", "reessa", "plusieurs"] },
            { texte: "Écarter le serveur défaillant (`max_fails`, `fail_timeout`, vérification de l'état)", cles: ["max_fails", "fail_timeout", "verification", "ecart"] }
          ]
        },
        {
          consigne: "On ajoute un **cache**. Quelles adresses mets-tu en cache, lesquelles **jamais**, et avec quelle durée?",
          format: "texte", lignes: 5,
          indices: ["Classe les adresses: identiques pour tous, ou propres à chaque visiteur?", "Les fichiers sous `/static/` changent rarement.", "Pense au bibliothécaire qui tend le même exemplaire à chacun: que devient `/panier`?"],
          correction: [
            "**En cache, longtemps**: `/static/` (images, styles, scripts), identiques pour tous et rarement modifiés; plusieurs jours, en changeant le nom du fichier à chaque nouvelle version.",
            "**En cache, peu de temps**: les pages produits, communes à tous mais changeantes (prix, stock); une [[durée de conservation|ttl]] courte, de 1 à 5 minutes, limite les données périmées.",
            "**Jamais**: `/panier`, `/mon-compte`, tout ce qui dépend du visiteur connecté. __Une réponse personnelle servie depuis un cache partagé part chez le visiteur suivant.__"
          ],
          criteres: [
            { texte: "`/static/` en cache avec une durée longue", cles: ["static"] },
            { texte: "Les pages personnelles (`/panier`, compte) jamais en cache", cles: ["panier", "compte", "personnel"] },
            { texte: "Une durée courte pour ce qui change, contre les données périmées", cles: ["minute", "duree", "perime", "ttl", "court"] }
          ]
        }
      ],
      bilan: [
        "Répartir, c'est **déclarer un groupe** puis choisir une méthode adaptée aux serveurs réels.",
        "Un mandataire qui connaît plusieurs serveurs **masque une panne**: il écarte le serveur défaillant et bascule sur les autres.",
        "Le cache se décide **adresse par adresse**: ce qui est commun et stable, oui; ce qui est personnel, jamais."
      ]
    },
    {
      id: "besoin-client", niveau: 3, titre: "Besoin client", icone: "enveloppe", duree: "40 min",
      accroche: "Lire la demande d'un client et proposer une architecture qui y répond.",
      situation: [
        "Tu travailles dans une agence d'hébergement. Un client, **Vitrine & Cie**, t'écrit (ci-dessous). Transforme sa demande en exigences, propose une architecture, esquisse la configuration, puis réponds à son inquiétude.",
        "Rédige tes réponses comme dans un dossier de proposition: aucune manipulation n'est attendue."
      ],
      pieces: [
        { titre: "Message du client", type: "message", contenu: [
          "Bonjour,",
          "Nous avons deux applications: notre site **vitrine.fr** et notre interface de programmation **api.vitrine.fr**, utilisée par notre application mobile. Notre hébergeur ne nous donne qu'**une seule adresse IP publique**.",
          "Pendant les soldes, le trafic est **multiplié par dix** et le site rame. Nous voulons du **HTTPS partout**, sans gérer des [[certificats|certificat]] sur chaque machine.",
          "Nous mettons l'application à jour chaque semaine et ne voulons **plus aucune coupure**.",
          "Enfin, notre [[DSI|dsi]] s'inquiète: «si tout passe par une seule machine, que se passe-t-il quand elle tombe?»",
          "Notre budget reste limité. Merci pour votre proposition."
        ] },
        { titre: "Machines disponibles", type: "tableau", contenu: [["Machine", "Rôle actuel", "Ressources"], ["front1, front2", "aucun", "2 cœurs, 4 Go"], ["web1, web2, web3", "site vitrine", "4 cœurs, 8 Go"], ["api1, api2", "interface api", "4 cœurs, 8 Go"]] }
      ],
      demandes: [
        {
          consigne: "Reformule la demande en **exigences techniques**, une par ligne.",
          format: "texte", lignes: 6,
          indices: ["Relis le message phrase par phrase: presque chacune cache une exigence.", "Il y en a au moins cinq: nom, charge, chiffrement, mises à jour, panne.", "Formule chaque exigence de façon vérifiable: «… doit …»."],
          correction: [
            "1. **Routage par nom**: deux sites derrière une seule adresse IP publique.",
            "2. **Montée en charge**: absorber un trafic multiplié par dix en répartissant sur plusieurs serveurs.",
            "3. **Chiffrement centralisé**: HTTPS sur les deux noms, certificats gérés à un seul endroit ([[terminaison TLS|chiffrement]]).",
            "4. **Maintenance sans coupure**: retirer un serveur de la répartition pendant sa mise à jour.",
            "5. **Disponibilité du mandataire**: ne pas dépendre d'une seule machine frontale.",
            "6. Contrainte: **budget limité**, donc réutiliser les machines existantes et des logiciels libres."
          ],
          criteres: [
            { texte: "Routage selon le nom (deux sites, une adresse)", cles: ["par nom", "nom de domaine", "routage", "server_name", "deux sites"] },
            { texte: "Répartition de charge pour le pic de trafic", cles: ["repartition", "charge", "montee"] },
            { texte: "HTTPS centralisé sur le mandataire", cles: ["https", "tls", "certificat", "chiffr"] },
            { texte: "Mises à jour sans coupure", cles: ["coupure", "maintenance", "mise a jour"] },
            { texte: "Pas de point unique de défaillance au niveau du mandataire", cles: ["point unique", "panne", "disponibilite", "redond", "double"] }
          ]
        },
        {
          consigne: "Propose une **architecture**: quelles machines font quoi, et quel rôle du mandataire répond à quelle exigence?",
          format: "texte", lignes: 7,
          indices: ["Les machines `front1` et `front2` sont libres: à quoi peuvent-elles servir?", "Associe chaque exigence à un rôle: routage, répartition, chiffrement, vérification de l'état.", "Le DNS pointe vers une seule adresse publique: laquelle, si deux mandataires existent?"],
          correction: [
            "**front1** et **front2** deviennent deux mandataires inverses identiques. Ils partagent une [[adresse virtuelle|adresse-virtuelle]]: l'adresse publique, portée par front1 et reprise automatiquement par front2 en cas de panne.",
            "Sur chaque mandataire: le **routage par nom** envoie *vitrine.fr* vers le groupe web1–web3 et *api.vitrine.fr* vers api1–api2; la **répartition** (moins de connexions) absorbe les pics; la **terminaison TLS** porte les certificats des deux noms; la **vérification de l'état** écarte un serveur en panne ou en maintenance.",
            "__Le cache ne vaut que pour les ressources statiques de la vitrine__: les réponses de l'interface api dépendent de l'utilisateur."
          ],
          criteres: [
            { texte: "Deux mandataires (front1 et front2) plutôt qu'un", cles: ["front2", "deux mandataires"] },
            { texte: "Routage par nom vers deux groupes de serveurs", cles: ["groupe", "upstream", "api1", "web1"] },
            { texte: "Certificats et HTTPS gérés sur les mandataires", cles: ["certificat", "tls", "https"] },
            { texte: "Une adresse partagée qui bascule entre les deux mandataires", cles: ["virtuelle", "flottante", "bascule", "keepalived", "vrrp"] }
          ]
        },
        {
          consigne: "Esquisse la **configuration Nginx** d'un mandataire: groupes de serveurs, deux sites en HTTPS, [[redirection]] du HTTP.",
          format: "code", lignes: 12,
          indices: ["Deux blocs `upstream`, puis un bloc `server` par nom ([[server_name|server-name]]).", "Chaque bloc HTTPS écoute sur `443 ssl` et déclare `ssl_certificate` et `ssl_certificate_key`.", "Un bloc sur le port 80 renvoie tout vers HTTPS avec `return 301`."],
          correction: ["Deux groupes, un bloc `server` par nom sur le port 443, et un bloc sur le port 80 qui renvoie tout vers HTTPS. Un même certificat peut couvrir les deux noms."],
          code: "upstream vitrine { least_conn; server web1:80; server web2:80; server web3:80; }\nupstream api     { least_conn; server api1:8080; server api2:8080; }\n\nserver {                          # tout le HTTP part en HTTPS\n    listen 80;\n    server_name vitrine.fr api.vitrine.fr;\n    return 301 https://$host$request_uri;\n}\n\nserver {\n    listen 443 ssl;\n    server_name vitrine.fr;\n    ssl_certificate     /etc/ssl/vitrine.pem;\n    ssl_certificate_key /etc/ssl/vitrine.key;\n    location / { proxy_pass http://vitrine; proxy_set_header Host $host; }\n}\n\nserver {\n    listen 443 ssl;\n    server_name api.vitrine.fr;\n    ssl_certificate     /etc/ssl/vitrine.pem;\n    ssl_certificate_key /etc/ssl/vitrine.key;\n    location / { proxy_pass http://api; proxy_set_header Host $host; }\n}",
          criteres: [
            { texte: "Deux groupes `upstream`", cles: ["upstream"] },
            { texte: "Un bloc `server` par nom, avec `server_name`", cles: ["api.vitrine.fr"] },
            { texte: "Écoute en `443 ssl` avec le certificat", cles: ["443", "ssl_certificate"] },
            { texte: "Redirection du port 80 vers HTTPS", cles: ["return 301", "301", "redirect"] }
          ]
        },
        {
          consigne: "Réponds à l'inquiétude du DSI en quelques phrases claires, **sans jargon**: que se passe-t-il si un mandataire tombe? et pendant la mise à jour d'un serveur?",
          format: "texte", lignes: 6,
          indices: ["Avec un seul mandataire, la réponse serait: tout le site tombe. Qu'a-t-on changé?", "Explique la bascule de l'adresse partagée par une image simple.", "Pour les mises à jour, pense à retirer un serveur de la répartition, un à la fois."],
          correction: [
            "«Tout passe bien par un mandataire, mais il y en a **deux**. Ils se partagent l'adresse du site: si le premier tombe, le second la reprend en quelques secondes, comme un standardiste qui prend le relais d'un collègue absent. Les visiteurs ne changent rien.",
            "Pour les mises à jour, nous **retirons un serveur à la fois** de la répartition: les autres absorbent le trafic, puis il revient. Personne ne voit de coupure.»",
            "__Limite à reconnaître__: les connexions en cours au moment de la bascule peuvent être coupées, et les deux mandataires doivent garder la même configuration."
          ],
          criteres: [
            { texte: "Le mandataire est doublé: il n'est plus un point unique", cles: ["deux", "double", "second", "secours"] },
            { texte: "La bascule automatique de l'adresse, expliquée simplement", cles: ["bascule", "reprend", "relais", "automatique"] },
            { texte: "Les mises à jour se font serveur par serveur, sans coupure", cles: ["un a la fois", "un par un", "retire", "tour a tour"] },
            { texte: "Une limite est reconnue (connexions coupées, configuration à synchroniser)", cles: ["limite", "coup", "synchron", "meme configuration"] }
          ]
        }
      ],
      bilan: [
        "Face à un besoin client, on part de **ses phrases** pour en tirer des exigences vérifiables, puis on associe chaque exigence à un **rôle** du mandataire.",
        "Le mandataire résout routage, charge, chiffrement et maintenance, mais il **crée** un point unique de défaillance: une bonne proposition le dit et le traite (deux mandataires, adresse partagée)."
      ]
    }
  ]

};
