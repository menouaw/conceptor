---
name: conceptor
description: Génère une carte interactive en 2D (fichier HTML autonome, hors ligne) pour comprendre un concept visuellement - figure centrale animée, anneaux de contexte découpés en cadrans, panneau d'explications au clic, plongées avec simulations, visite guidée, défis joués sur la carte (désigner un élément, cliquer un enchaînement dans l'ordre, trouver ce qu'une hypothèse met en échec, ranger un élément dans son cadran), trois ateliers de cas concrets (facile, intermédiaire, difficile) à réponses rédigées avec indices et correction, et définitions des termes techniques au survol. Pose des questions de cadrage (ce qui intéresse l'utilisateur, où il veut appliquer ces connaissances, un exemple fil rouge), affiche l'analyse puis génère sans redemander de validation; accepte des précisions entre crochets ([orienter: …], [+concept: …], [+atelier: …]) qui sautent des questions ou mettent à jour une carte existante; indexe les cartes dans une page menu. Utilise cette compétence dès que l'utilisateur veut «comprendre un concept», «une carte du concept», «une page visuelle / interactive» sur une notion, réviser une notion, ou tape /conceptor suivi d'un concept. Pour préparer une formation à animer (trame sur plusieurs demi-journées), utilise plutôt formator.
argument-hint: <concept> [précisions]
---

# Conceptor: carte interactive d'un concept

Tu produis une **page HTML autonome** (un seul fichier, hors ligne, sans dépendance) qui fait comprendre **un concept** et **le contexte qui gravite autour**. Un moteur commun est déjà écrit; ton travail porte sur le **contenu**, les **défis**, les **ateliers**, le **glossaire** et les **simulations** propres au concept.

Annonce chaque étape par une ligne courte («Étape 2/7: cadrage») et tiens la liste des tâches à jour: l'utilisateur veut **voir le déroulement** du processus.

**Chemins.** `<compétence>` désigne le dossier qui contient ce fichier SKILL.md (là où la compétence est installée). `<projet>` désigne le dossier de travail de l'utilisateur: les cartes y sont écrites dans `cartes/`, leurs sources dans `sources/`, et la page menu `index.html` à sa racine.

## Choix déjà tranchés (ne pas les redemander)

- Format: **carte orbitale** — figure centrale animée, 3 anneaux de contexte (en ellipse, à la forme de l'écran), déplacement et zoom, **plongée** dans les éléments.
- **Cartes reliées**: un élément dont le concept a déjà sa propre carte y mène («Ouvrir sa carte», dans l'en-tête du panneau), et les cartes existantes qui parlent du nouveau concept mènent à lui (étape 3).
- **Cadrans**: un seul découpage, commun aux trois anneaux, en 2, 3 ou 4 parts égales, tiré d'un **axe propre au concept** (la distance au centre dit la proximité, l'angle dit la nature). Un élément qui relève de deux cadrans voisins se pose **sur leur frontière**. Pas d'axe honnête: pas de cadrans. Titres des cadrans sur l'arrondi extérieur. **Teintes**: une couleur par cadran et une par bande d'anneau, très légères (opacité de 10 à 16 %), mélangées là où elles se croisent; les cadres des éléments restent opaques, la lecture n'est pas gênée. Le moteur calcule les angles et agrandit les anneaux pour aérer.
- Liens entre cartes: un élément qui a sa propre carte (même slug, ou champ `carte`) y mène; l'assembleur ajoute le lien et réassemble les cartes concernées.
- Sur la carte, aucune pastille d'état (ni plongée possible, ni déjà vu): la carte n'affiche pas non plus de compteur d'éléments explorés; la progression se voit seulement sur la miniature du menu. Le nom d'un anneau n'affiche que son icône; le nom se déplie au survol ou au clavier.
- **Taille selon l'importance**: chaque élément porte une `importance` (1 indispensable, 2 utile, 3 secondaire) pour comprendre le concept principal; plus il est secondaire, plus son étiquette et son texte sont petits.
- Libellés des liens: visibles au survol ou à la sélection d'un élément, jamais en permanence. En vue d'ensemble, les sous-titres des éléments sont masqués (trop petits); la carte entière s'affiche au départ, on zoome ou on clique pour lire.
- Source: le **nom du concept** suffit; contenu rédigé à partir de tes connaissances, complété par les réponses de cadrage.
- Processus: le **cadrage** porte sur la personne (ce qui l'intéresse, où elle appliquera ces connaissances, un fil rouge); une fois répondu, **l'analyse est affichée et la génération suit aussitôt**: ne demande jamais de valider le plan.
- **Fil rouge**: un exemple concret, choisi au cadrage, suivi de bout en bout (figure centrale, plongée du centre, un défi «enchaîner», un atelier).
- Animations: flux et transitions toujours; **simulation manipulable** (curseurs, interrupteurs) quand le concept s'y prête.
- Au clic: panneau à 4 onglets-icônes (comprendre + allégorie, exemple, pièges, question); un bouton l'ouvre **en pleine page** (texte agrandi et centré, pour le lire de loin ou le projeter), Échap ou le même bouton ramène à la carte.
- Navigation: exploration libre, **visite guidée**, éléments explorés marqués.
- Entraînement: des **défis joués sur la carte** (on répond en cliquant les éléments), pas de questionnaire séparé.
- Mise en pratique: **3 ateliers** (facile: appliquer; intermédiaire: diagnostiquer; difficile: répondre à un besoin réel), tout dans la page, réponses en **texte libre**, indices facultatifs, **correction proposée à la fin** avec points clefs à cocher.
- Vocabulaire: chaque terme technique est **défini au survol**, dans le contexte du concept (glossaire). Un bouton **glossaire** (icône «Aa», entre ateliers et livre) ouvre tous ces termes de A à Z, groupés par lettre, chacun avec un bouton qui montre son élément sur la carte.
- Interface **sobre**: barre d'icônes sans texte (nom en bulle au survol), pas de légende permanente mais une icône **livre** qui explique ce qu'on voit et ce qu'on peut faire; le livre et le glossaire s'ouvrent en **modale centrale large** sur un voile (fermeture par le voile, la croix ou Échap); titres et noms d'anneaux brefs; les explications, elles, peuvent être détaillées.
- Icônes et couleurs: chaque élément et chaque anneau a une **icône dédiée**, et une icône ne porte qu'un seul sens dans toute l'interface; la couleur suit le **thème du domaine** (1er anneau) et une couleur par anneau.
- Contrôles alignés: toutes les barres (menu, carte, bandeaux, en-têtes) suivent une **seule grammaire**, définie dans `moteur/socle.css` (case-icône `--ctl`, groupe de hauteur `--ctl-h`, compteur et champ à la même hauteur): dans une barre, tout a la même hauteur et le même centre. Libellés en casse de phrase (jamais de capitales espacées).
- Menu: **une seule grille**, tous domaines affichés au départ (filtre par domaine possible), de la **plus récente** à la plus ancienne (`date` avec l'heure); chaque tuile montre la **miniature de sa carte** et l'icône de son domaine (anneaux et éléments à leur place, pleins une fois explorés); le **niveau n'est pas affiché**, ni sur les tuiles ni en filtre.
- Cible d'affichage: **écran d'ordinateur**; pas de travail ni de contrôle propre aux téléphones.
- Sortie: `<projet>/cartes/<slug>.html`, indexée dans `<projet>/index.html`, régénéré à chaque assemblage.
- Langue: **français sans anglicisme**. Un terme anglais utile apparaît **une seule fois**, entre parenthèses et en italique: «répartition de charge (*load balancing*)». Noms propres et sigles (HTTP, DNS, Nginx) autorisés.
- Typographie: **jamais d'espace avant une ponctuation** (`:` `;` `!` `?` `»`) ni après `«`: «Étape 2/7: cadrage», «Que fais-tu?», «permet». Orthographe: **clef** (pas `clé`), **évènement** (pas `événement`). Cela vaut pour tout ce que tu écris: contenu, interface, messages et réponses à l'utilisateur.

## Étape 1/7: recevoir le concept et ses précisions

La commande prend la forme `/conceptor <concept> [précision] [précision]…`. Si l'utilisateur n'a pas donné de concept, demande-le. Choisis un `slug` (minuscules, tirets, sans accents: `mandataire-inverse`).

**Lis [reference/precisions.md](reference/precisions.md)** dès qu'un crochet apparaît: chaque précision reconnue répond à une question de cadrage (qu'on ne pose donc pas) ou demande un ajout, un retrait, une orientation; un crochet libre vaut une réponse «Autre». Si `<projet>/sources/<slug>/` existe déjà et que la commande porte des précisions, c'est une **mise à jour**: suis la marche décrite dans ce fichier (pas de cadrage, changements annoncés puis appliqués), puis reprends à l'étape 6/7.

## Étape 2/7: cadrage

Une fois le concept reçu, et avant toute analyse, interroge l'utilisateur sur **ce qu'il veut en faire**. Ne pose pas une question à laquelle une précision entre crochets a déjà répondu; si toutes ont une réponse, passe directement à l'analyse. Pose les questions avec l'**outil de questions à choix** de ton environnement (AskUserQuestion dans Claude Code), jamais en texte libre quand cet outil existe; à défaut, une liste numérotée avec des choix. 4 questions, chacune compréhensible seule (elle nomme le concept), avec des choix **propres au concept** et une description d'une ligne par choix:

1. **Point de départ** (choix unique): découverte / notions / pratique, décrits avec les mots du concept («je connais le nom des pièces, pas comment elles travaillent ensemble»). Devient `niveau`.
2. **Ce qui t'intéresse le plus** (choix multiples): 4 aspects du concept, formulés comme des questions qu'on se pose («du bouton au bureau: que se passe-t-il?»). Les aspects retenus deviennent les **plongées** et reçoivent l'importance 1; les autres restent sur la carte, plus discrets.
3. **Où veux-tu appliquer ces connaissances?** (choix multiples): 4 situations concrètes (choisir, dépanner, programmer, enseigner, réussir un examen…). Elles deviennent le **3e anneau** (un nom bref pour l'ensemble) et la matière des **ateliers**.
4. **Fil rouge** (choix unique): 4 exemples concrets, petits et chiffrés, qu'on pourra suivre de bout en bout. Il anime la figure centrale et sa plongée, un défi «enchaîner» et un atelier.

Une réponse «Autre» écrite par l'utilisateur **prime sur tes choix**, même si elle change le plan: exploite-la telle quelle (exemple: le fil rouge `[10, 2, 1] @ [5, 5, 5]` de la carte «ordinateur», qui a fait naître la plongée processeur / carte graphique). Si une réponse est ambiguë, choisis l'interprétation la plus utile et dis-la dans l'analyse, sans poser de question supplémentaire.

## Étape 3/7: liens avec les cartes existantes

Avant l'analyse, regarde quelles cartes existent déjà: les pages de `<projet>/cartes/` (leur bloc `concept-meta` donne `slug`, `titre`, `terme_anglais`) et les dossiers de `<projet>/sources/`. Une carte ne reste pas isolée: le lecteur doit pouvoir passer d'un concept au concept complet.
- **De la nouvelle carte vers les autres**: pour chaque élément prévu dont le concept a déjà sa carte (même titre, même terme anglais ou même slug), donne à l'élément pour identifiant le slug de cette carte, ou le champ `carte: "<slug>"`. Le panneau de l'élément proposera alors «Ouvrir sa carte».
- **Des autres cartes vers la nouvelle**: cherche dans les `contenu.js` de `<projet>/sources/` les éléments qui parlent du nouveau concept. S'ils ont déjà pour identifiant le futur slug, l'assembleur les reliera seul; sinon, ajoute-leur `carte: "<slug>"` (c'est la seule retouche permise sur une autre carte, et tu la signales à la livraison).
- Pense-y aussi en choisissant les éléments: un concept voisin qui a sa carte mérite souvent sa place sur la nouvelle.

Aucune carte existante, ou aucun recoupement: dis-le en une ligne dans l'analyse et continue.

## Étape 4/7: analyse affichée

Écris l'analyse **en clair** dans ta réponse, puis passe **directement** à la génération: l'utilisateur te fait confiance après le cadrage, **ne demande pas de valider le plan** (s'il veut corriger, il t'interrompra). Contenu:
- **ce que ses réponses et ses précisions deviennent** dans la carte (niveau, intérêts et orientation → plongées, contextes → 3e anneau et ateliers, fil rouge → où il apparaît, concepts, ateliers et questions ajoutés);
- les **liens avec les cartes existantes** (étape 3): éléments qui mèneront à une autre carte, cartes existantes qui mèneront à celle-ci, ou «aucune carte voisine»;
- le **concept clef** en deux phrases;
- la **figure centrale**: le mécanisme lui-même, animé (jamais une décoration), où circule le fil rouge;
- les **3 anneaux** (noms brefs) et leurs éléments, 12 à 16 au total, chacun avec son icône et son **importance** (1 indispensable, 2 utile, 3 secondaire; répartis-les, une carte où tout vaut 1 ne guide pas la lecture);
- les **cadrans**: l'axe en une phrase, 2 à 4 parts (noms de 1 à 3 mots), le cadran de chaque élément et ceux posés sur une frontière (un quart au plus), ou la raison de ne pas en mettre; un tableau anneaux × cadrans avec les effectifs montre l'équilibre. Essaie d'abord l'axe que montre la figure centrale; si un découpage en 4 laisse un cadran presque vide, passe à 3 ou 2;
- les **plongées** et ce qu'on peut y manipuler;
- l'**allégorie** principale;
- le **parcours de la visite guidée**;
- les **défis** prévus (6 à 9, des trois types, plus 1 ou 2 «classer» si la carte a des cadrans);
- les **3 ateliers**: titre bref, situation en une phrase, demandes prévues;
- les termes du **glossaire** (une liste de mots suffit);
- ce que tu **écartes** et pourquoi (une ligne).

## Étape 5/7: génération

Crée `<projet>/sources/<slug>/` avec trois fichiers:
- `meta.json` — fiche d'indexation pour le menu (`date` au format `AAAA-MM-JJTHH:MM`, l'heure actuelle);
- `contenu.js` — l'objet `CONCEPT` (éléments, liens, visite, défis, glossaire, ateliers);
- `simulations.js` — la scène centrale et les plongées.

**Lis [reference/modele.md](reference/modele.md) avant d'écrire**: champs, règles de rédaction, défis, glossaire, ateliers, icônes, API des simulations, pièges du moteur.
**Exemples complets et testés** (inspire-toi de leur structure et de leurs petits outils de simulation, pas de leur contenu):
- [exemples/mandataire-inverse/](exemples/mandataire-inverse/): niveau découverte, notion de réseau; 15 éléments en deux cadrans «côté visiteurs / côté serveurs»; plongées pas à pas, règles activables, système en régime, état mémorisé, comparaison côte à côte.
- [exemples/ordinateur/](exemples/ordinateur/): niveau notions, objet matériel; cadrage centré sur les intérêts (mémoire, démarrage), deux contextes d'application (choisir un ordinateur, comprendre le logiciel) et un fil rouge proposé par l'utilisateur (un produit scalaire suivi du disque à l'unité de calcul); 16 éléments en trois cadrans «Calcul / Mémoire / Échanges»; plongées étages de mémoire, mémoire qui déborde, démarrage avec pannes, processeur ou carte graphique selon la taille.

Rédige les ateliers en dernier, une fois le glossaire posé: ils en réutilisent les termes.
Écris `simulations.js` une plongée à la fois et vérifie la syntaxe au fur et à mesure (`node --check`).

## Étape 6/7: contrôle, assemblage et vérification

```
node --check <projet>/sources/<slug>/contenu.js
node --check <projet>/sources/<slug>/simulations.js
node <compétence>/outils/verifier.mjs <projet>/sources/<slug>
node <compétence>/outils/assembler.mjs <projet>/sources/<slug> <projet>/cartes/<slug>.html
```

- `verifier.mjs` contrôle sans navigateur: identifiants, liens, réponses des défis, niveaux et corrections des ateliers, clefs des termes `[[…]]`, icônes, plongées présentes dans `simulations.js`, espacement des angles, longueur des titres. **Corrige toutes les erreurs**; traite les avertissements sauf raison précise.
- Quand la source est dans `<projet>/sources/`, `verifier.mjs` contrôle aussi les **liens entre cartes**, dans les deux sens: il avertit si un élément parle d'un concept qui a déjà sa carte sans y mener, ou si un élément d'une autre carte parle du nouveau concept sans y mener. Ajoute le champ `carte` demandé.
- `assembler.mjs` refait ce contrôle, écrit la carte, réassemble les cartes de `sources/` qui mènent à elle (elles gagnent le lien), puis régénère `<projet>/index.html`. Menu seul: `node <compétence>/outils/indexer.mjs <projet>`.
- Une carte s'ouvre aussi **à un endroit précis** par son ancre (c'est ainsi que les trames de formator l'ouvrent): `#element=<id>[&onglet=exemple][&pleine]` (`pleine`: le panneau de l'élément en pleine page), `#plongee=<id>`, `#visite`, `#defis` ou `#defis=<id>,<id>` (seulement les défis qui touchent ces éléments), `#ateliers` ou `#ateliers=<id>`; `&retour=<chemin relatif>` ajoute un bouton de retour vers la trame.
- Pour voir le résultat de référence: `node <compétence>/outils/assembler.mjs <compétence>/exemples/mandataire-inverse <projet>/cartes/mandataire-inverse.html`.

Si un **navigateur intégré** est disponible (volet du navigateur dans Claude Code), vérifie aussi:
1. Ouvre `file:///…/cartes/<slug>.html`; aucune erreur dans la console.
2. Lisibilité, mesurée par script à 1280 × 800: les `getBoundingClientRect()` des éléments (`.noeud`), des icônes d'anneaux (`.anneau-etiquette .etq-rond`: le nom, masqué au repos, ne se déplie qu'au survol) et des titres de cadrans (`.titre-secteur`) ne se recouvrent pas deux à deux et restent dans l'écran; la vue de départ montre donc toute la carte sans élément coupé; titres lisibles, pas de chevauchement; titres des cadrans à l'endroit, près du haut; libellés des liens absents au repos, visibles au survol d'un élément (`pointerenter`).
3. Clique chaque élément (au besoin `dispatchEvent(new MouseEvent('click', {bubbles: true}))` sur `[data-id=…]`): panneau rempli, aucun onglet vide.
4. Chaque plongée (`#btn-plonger`): actionne les commandes par script et vérifie **l'état** (journal, compteurs), pas seulement l'image.
5. Visite guidée jusqu'au bout; elle enchaîne sur les défis.
6. Défis: pour chacun, une mauvaise réponse puis la bonne (clics sur `[data-id]`, `#defi-valider` pour les hypothèses, clic sur `.zone-secteur[data-zone=…]` ou `.zone-frontiere` pour «classer», l'élément à classer étant masqué jusqu'à la réponse); le bilan s'affiche.
7. Ateliers (`#btn-ateliers`): ouvre chacun, remplis une demande (`textarea` + évènement `input`), affiche un indice, puis «Correction»: chaque demande montre sa proposition, les points clefs repérés sont pré-cochés, le bilan s'affiche; aucun débordement horizontal dans un volet étroit.
8. Définitions: un `pointerover` sur un `dfn.terme` visible affiche `#definition` avec le bon texte. Glossaire (`#btn-glossaire`): la modale liste les termes dans l'ordre alphabétique (`localeCompare` en français), un bouton «Sur la carte» ferme la modale et ouvre l'élément. Aide (`#btn-aide`): dans chaque ligne `.aide-liste li`, les enfants visibles ne se recouvrent pas.
9. Alignement des barres, mesuré par script (pas à l'œil), à 1280 et 768 de large: dans `#barre`, les bandeaux (`.bandeau-actions`), les en-têtes d'atelier et de plongée et la barre d'outils du menu, les éléments visibles ont la même hauteur (`getBoundingClientRect().height`) et le même centre vertical à 1px près; `#barre` tient sur une rangée (panneau fermé: à 768 de large, le panneau ouvert la fait passer sur deux rangées).
10. `index.html`: la carte y figure avec sa miniature (éléments à leur place) et sa couleur; le lien l'ouvre.

Normal dans un volet intégré: le stockage local peut y être refusé; la page continue sans erreur, mais la conservation de la progression n'est vérifiable que dans un vrai navigateur.

Les corrections du **moteur** (`<compétence>/moteur/`) profitent à toutes les cartes: réassemble aussi les cartes existantes. Après toute modification du moteur, refais au moins les contrôles 1 et 3 à 7 sur une carte (console vide, visite, défis, ateliers): une fonction renommée ou retirée casse les boutons sans rien afficher.

## Étape 7/7: livraison

- Envoie la carte, puis la page menu (dans Claude Code: SendUserFile, `display: "render"`; ailleurs, le moyen de partage de fichiers de l'environnement).
- Résume en quelques lignes: contenu, plongées, défis, ateliers, liens vers d'autres cartes (et cartes existantes retouchées pour mener à celle-ci), comment l'ouvrir (double-clic sur le fichier).
- Signale ce que tu n'as pas pu vérifier.

## Fichiers de la compétence

- `moteur/` — moteur commun: `socle.css` (jetons de couleur et de typographie, grammaire des contrôles, partagés avec le menu), `gabarit.html`, `moteur.css`, `moteur.js` (caméra, anneaux, panneau, plongées, visite, défis, ateliers, définitions au survol, progression) et `commun.js` (icônes `ICONES`, thèmes `THEMES`, partagés avec le menu). Ne le modifie que pour un besoin général.
- `menu/` — gabarit, styles et script de la page menu.
- `outils/verifier.mjs`, `outils/assembler.mjs`, `outils/indexer.mjs` — contrôle, assemblage d'une carte, page menu (Node 18 ou plus, aucune dépendance).
- `reference/modele.md` — modèle de contenu, règles pédagogiques, défis, glossaire, ateliers, API des simulations.
- `reference/precisions.md` — précisions entre crochets et mise à jour d'une carte existante (partagé avec formator).
- `exemples/` — concepts complets servant de référence.
