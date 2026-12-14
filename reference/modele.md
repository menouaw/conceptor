# Modèle de contenu, règles pédagogiques et API des simulations

## 1. Principes (repris des consignes de cours de l'utilisateur)

- **Une figure centrale unique, dominante et explicative**: le mécanisme du concept lui-même (une architecture, un flux, un échange, une transformation), animé. Elle **organise** l'information; elle ne la décore pas. On doit comprendre une partie du concept avant même de lire.
- **Tout ce qui est sur la carte sert à comprendre ce concept précis.** La clarté prime sur l'exhaustivité: supprime ce qui ne se rattache pas clairement à la figure centrale.
- **Pas de titre principal, pas de bannière**: le nom du concept est une étiquette sur la figure centrale.
- **Le contexte gravite autour**: 3 anneaux, du plus proche au plus large. Leur `nom` est **bref** (1 ou 2 mots, 20 caractères au plus); sur la carte, seule l'**icône** de l'anneau s'affiche et le nom se déplie au survol: l'icône de chaque anneau est donc indispensable. Le détail va dans `aide`, affiché par l'icône livre.
- **L'importance règle la taille**: `importance` dit ce que l'élément pèse pour comprendre le concept principal, indépendamment de l'anneau (un élément du 3e anneau peut être utile, un du 1er seulement utile). Taille de l'étiquette: 100 % (1), 85 % (2), 72 % (3). En pratique: 3 à 5 éléments indispensables, les autres partagés entre utile et secondaire.
  1. *Rôles* (ou *Mécanismes*, *Composants*): ce que fait le concept (3 à 5 éléments).
  2. *Prérequis*: ce qu'il faut savoir avant, et au moins **un concept voisin souvent confondu** (relié par un lien `oppose`).
  3. *le contexte d'application choisi au cadrage, en 1 ou 2 mots* («Hébergement web», «Achat et logiciel»): les situations où l'utilisateur veut **appliquer** ses connaissances, les outils et usages qui s'y rattachent, et **les limites**. Plusieurs contextes retenus partagent un seul nom bref; le détail va dans `aide`.
- **Interface sobre**: la page n'affiche que des icônes dans ses barres; la seule prose est le contenu (définitions, allégories, consignes de défis). Titres d'éléments brefs (26 caractères au plus, idéalement 1 à 3 mots), sous-titre en quelques mots.
- **Relations plutôt qu'énumération**: chaque élément a au moins un lien; les liens portent un verbe court («permet», «transmet», «position opposée»).
- **Code typographique** (balisage léger, converti par le moteur):
  - `**gras**` = notions, définitions, méthodes clefs;
  - `*italique*` = exemples, intuition, notions secondaires, terme anglais;
  - `__souligné__` = nuances, conditions, pièges, distinctions;
  - `` `code` `` = commandes, en-têtes, chemins;
  - `[[terme]]` ou `[[texte affiché|clef]]` = **terme technique défini au survol** (pointillés; bulle au survol, au focus clavier ou au toucher). La clef renvoie au `glossaire` ou à l'identifiant d'un élément de la carte (sa première phrase de définition sert alors de bulle).
- **Langue**: français, sans anglicisme; terme anglais une seule fois, `(*terme*)`. Si un élément a un champ `anglais` (affiché dans l'en-tête du panneau), **ne répète pas** le terme dans sa définition. Formules en toutes lettres si elles ne sont pas indispensables.
- **Typographie**: aucune espace avant `:` `;` `!` `?` `»`, aucune après `«` («Qui suis-je?», «la règle «/api/»»); écrire **clef** et **évènement**. `verifier.mjs` signale tout écart dans le texte (le code et les pièces de type `code` ou `journal` sont ignorés).
- **Niveau découverte**: l'allégorie avant le détail technique, des définitions de 2 ou 3 phrases, aucun prérequis implicite.

## 2. `meta.json`

```json
{
  "slug": "mandataire-inverse",
  "titre": "Mandataire inverse",
  "terme_anglais": "reverse proxy",
  "domaine": "Réseaux et web",
  "icone": "porte",
  "niveau": "découverte",
  "contexte": "Hébergement web classique",
  "fil_rouge": "facultatif: l'exemple suivi de bout en bout",
  "date": "AAAA-MM-JJTHH:MM",
  "resume": "Une ou deux phrases, affichées sur la fiche du menu.",
  "mots_cles": ["…"]
}
```
Champs obligatoires (l'assembleur refuse sinon): `slug`, `titre`, `domaine`, `niveau`, `date`, `resume`.

- `niveau`: `découverte`, `notions` ou `pratique`; il oriente la rédaction (cadrage) mais **n'est affiché nulle part**.
- `domaine`: texte libre; le **thème de couleur** est déduit de mots du domaine (réseau, web, intelligence, donnée, math, système, sécurité, logiciel…). Pour forcer un thème: `"theme": "reseau" | "ia" | "donnees" | "maths" | "systemes" | "securite" | "logiciel" | "autre"`. Un domaine nouveau et récurrent mérite son propre thème dans `THEMES` (`moteur/commun.js`).
- `date`: date **et heure** de création, à la minute (`2026-12-13T15:05`): le menu affiche les cartes de la plus récente à la plus ancienne. Lors d'une mise à jour, garde la date d'origine.
- `icone`: icône de la fiche dans le menu (par défaut celle du centre).
- `contexte` et `fil_rouge` gardent la trace du cadrage (ce que l'utilisateur veut en faire); ils ne sont pas affichés.
- Les statistiques (éléments, plongées, défis, ateliers, étapes) sont calculées par l'assembleur: ne les écris pas.

## 3. `contenu.js`: l'objet `CONCEPT`

```js
const CONCEPT = {
  slug: "…",                       // identique à meta.json (sert de clef pour la progression)
  centre: {
    id: "…", titre: "…", anglais: "…",       // anglais: facultatif, affiché entre parenthèses
    icone: "…",                              // icône de la bibliothèque (voir plus bas)
    largeur: 600, hauteur: 360,              // cadre de la figure centrale (coordonnées de la carte)
    scene: "nom-de-scene",                   // dessin animé, défini dans simulations.js
    plongee: "nom-de-simulation", plongeeConsigne: "…",
    definition: ["paragraphe", "…"], allegorie: "…",
    exemple: { texte: "…" | ["…"], code: "facultatif" },
    pieges: ["…", "…"],
    qcm: { question, choix: [A, B, C], bonnes: [indices], explication }
  },
  anneaux: [                        // rayon: facultatif (le moteur l'agrandit si besoin; minimum 430, 660, 890)
    { id: "role", nom: "Rôles", aide: "ce qu'il fait", icone: "engrenage" }, …
    // nom bref; aide: précision montrée dans l'aide «livre»; icônes conseillées: engrenage, couches, lieu
  ],
  axe: "…",                         // selon quoi les cadrans rangent les éléments (une phrase, aide «livre»)
  secteurs: [                       // cadrans (voir «Cadrans»): 2 à 4, ou aucun
    { id: "serveurs", nom: "Côté serveurs", aide: "ce qu'il regroupe" }, …
  ],
  noeuds: [
    { id, anneau,
      importance: 1 | 2 | 3,        // pour comprendre le concept principal: 1 indispensable, 2 utile, 3 secondaire (taille de l'étiquette)
      secteur: "id" | ["id", "id"],  // son cadran, ou deux cadrans voisins: posé sur leur frontière
      angle,                        // seulement sans cadrans: degrés, 0 = droite, 90 = bas, -90 = haut
      carte,                        // facultatif: slug d'une autre carte (par défaut l'identifiant lui-même)
      titre, sous,                  // sous: sous-titre court en italique (facultatif)
      icone,                        // icône dédiée, conseillée pour chaque élément
      anglais, plongee, plongeeConsigne,   // facultatifs
      definition, allegorie, exemple, pieges, qcm }
  ],
  liens: [ { de, vers, type: "simple" | "flux" | "oppose", texte, courbe } ],
  visite: [ { noeud: null | id, texte, ouvrir: "defis" /* dernière étape: enchaîne sur les défis */ } ],
  entrainement: [                   // défis joués sur la carte (voir «Défis»)
    { type: "designer" | "enchainer" | "hypothese", consigne, reponse: id | [ids], indices: [3], explication },
    { type: "classer", element: id, consigne /* facultative */, indices: [3], explication }
  ],
  glossaire: {                      // définitions au survol des termes [[…]] (voir «Glossaire»)
    "cle-sans-accent": { terme, definition, voir /* id d'élément, facultatif */ }
  },
  ateliers: [                       // 3 cas concrets, niveaux 1, 2, 3 (voir «Ateliers»)
    { id, niveau: 1 | 2 | 3, titre, icone, duree, accroche,
      situation: [paragraphes],
      pieces: [ { titre, type: "code" | "journal" | "message" | "tableau" | "texte", contenu } ],
      demandes: [ { consigne, format: "texte" | "code", lignes, indices: [..],
                    correction: [paragraphes], code, criteres: [ { texte, cles: [..] } ] } ],
      bilan: [paragraphes] }
  ]
};
```

### Icônes

Chaque élément reçoit une icône **qui évoque son rôle** (pas une décoration): `aiguillage` pour le routage, `balance` pour la répartition, `cadenas` pour le chiffrement… Liste à jour: clefs de `ICONES` dans `moteur/commun.js` (l'assembleur avertit si une clef n'existe pas).
Si aucune ne convient, **ajoute-la** dans `ICONES`: pictogramme au trait, grille 24 × 24, uniquement des `path`, `circle`, `rect`, `ellipse` sans remplissage (le trait suit `currentColor`). Réassemble alors toutes les cartes.
Évite qu'une même icône serve à deux éléments d'une même carte (sauf `alerte` pour les limites).
Réservées à l'interface (ne pas les donner à un élément): `livre` (aide), `boussole` (visite), `cible` (défis), `secteur` (cadrans, défi «classer»), `atelier` (ateliers), `anneaux` (vue d'ensemble), `carte` (toutes les cartes), `centre` (figure centrale), `tableau` (pièce d'atelier), `rejouer`, `oeil`, `presse`, `question` (onglets), et celles des formations: `trame`, `formation`, `demi-journee`, `drapeau`, `rappel`, `synthese`, `evaluation`, `programme`, `imprimer`, `plein-ecran`, `colonne`. Une icône garde **un seul sens** dans toute l'interface: n'en réutilise pas une pour autre chose.

### Cadrans (découpage de la carte)

Les cadrans donnent un sens à l'angle: la **distance au centre** dit à quel point l'élément est proche du concept (anneau), l'**angle** dit de quelle nature il est (cadran). Ils viennent d'un **axe nommé** («de quel côté du mandataire se joue l'élément»), jamais de tiroirs remplis après coup: c'est ce qui fait la force du cadran de test de l'ISTQB (deux axes croisés).

- **Un seul découpage pour les trois anneaux**: chaque cadran est une part qui va du centre au bord. Une case presque vide (un anneau sans élément dans un cadran) est une information, pas une erreur.
- **2, 3 ou 4 parts égales**. Ordre des aiguilles d'une montre à partir du haut: avec deux cadrans, le premier est à droite et le second à gauche; avec quatre, haut-droite, bas-droite, bas-gauche, haut-gauche. Choisis l'ordre pour que la carte prolonge la figure centrale (Internet à gauche, réseau privé à droite…).
- Essaie d'abord 4 parts; si l'une a un seul élément ou que plusieurs éléments n'ont pas de place, passe à 3 puis à 2. Sans axe honnête, **pas de cadrans** (et des angles écrits à la main).
- **La frontière est une place**: un élément qui relève autant de deux cadrans voisins reçoit `secteur: ["a", "b"]` et se pose sur leur trait. Au plus un quart des éléments, deux au plus par frontière et par anneau. La frontière du haut porte les noms d'anneaux: aucun élément ne s'y pose.
- Noms de cadrans: 1 à 3 mots (18 caractères au plus), ils suivent l'arrondi extérieur; `aide` précise ce que le cadran regroupe.
- Couleurs: le moteur teinte chaque cadran (dans l'ordre: ambre, bleu, corail, vert, variables `--secteur-1` à `--secteur-4` de `socle.css`) et chaque bande d'anneau, en transparence; n'en ajoute pas dans le contenu.
- Les **angles sont calculés** (éléments répartis dans leur cadran, dans l'ordre de `noeuds`) et les anneaux s'agrandissent jusqu'à ce que rien ne se chevauche: n'écris pas d'`angle`. Pour rapprocher deux éléments liés, mets-les dans le même cadran et l'un à la suite de l'autre dans `noeuds`.

### Placement sans cadrans (angles écrits à la main)

- Laisse **±25°** libres autour de -90° (le haut): les étiquettes d'anneaux y sont posées.
- Sur un même anneau, espace les éléments d'au moins **35°** (anneau 1), **40°** (anneau 2), **30°** (anneau 3).
- La figure centrale occupe environ ±300 × ±180: sur l'anneau 1, évite 0° et 180° (préférer ±38°, ±142°).
- Mets les éléments liés du même côté.

### Liens entre cartes

Un élément mène à la carte d'un autre concept quand celle-ci existe dans `cartes/`: son identifiant est le slug de cette carte (`dns`), ou le champ `carte` le donne. Le panneau de l'élément propose alors, dans son en-tête, le bouton «Ouvrir sa carte» (aucune pastille sur la carte elle-même). Quand tu assembles une nouvelle carte, l'assembleur réassemble les cartes de `sources/` qui y mènent. Choisis donc pour les éléments des identifiants qui seraient les slugs de leurs propres cartes.

### Rédaction de chaque élément

- `definition`: 1 à 3 paragraphes courts, **notions en gras**.
- `allegorie`: une comparaison concrète, 2 à 3 phrases, cohérente avec l'allégorie principale quand c'est possible.
- `exemple`: un cas réel; `code` très court (6 lignes maximum), commenté en français.
- `pieges`: 2 ou 3 pièges ou nuances, chacun commençant par la distinction __soulignée__.
- `qcm`: voir ci-dessous.

### Question d'un élément (onglet-icône «?», reprend les consignes de QCM de l'utilisateur)

- Exiger un **raisonnement** (implication, cas limite, comparaison, rôle d'une condition), pas une récitation.
- Exactement **3 choix** A, B, C, courts, homogènes en style et en longueur; mauvaises réponses plausibles.
- 1, 2 ou 3 bonnes réponses; **varier** le nombre et la position des bonnes réponses sur l'ensemble: au moins une question à une seule bonne réponse en A, au moins une à trois bonnes réponses, et jamais la même combinaison plus de deux fois de suite dans l'ordre de la visite. Relis la liste des `bonnes` de tous les éléments avant d'assembler.
- `explication`: une seule phrase.

### Défis (mode d'entraînement, joué sur la carte)

L'entraînement se fait **en cliquant la carte**: un bandeau pose le défi, la carte devient la zone de réponse (le panneau ne s'ouvre pas). Chaque défi a 3 **indices** progressifs (bouton ampoule) et une **explication** d'une ou deux phrases, montrée après la réponse. Le bilan compte les défis réussis **du premier coup** (sans erreur ni indice) et garde le meilleur score pour le menu.

| Type | Ce que fait l'apprenant | `reponse` | Bonne pratique |
|---|---|---|---|
| `designer` | lit une **description** («Je… Qui suis-je?») et clique l'élément | un identifiant | décrire le **rôle** ou une conséquence, jamais le titre ni un synonyme évident |
| `enchainer` | clique **dans l'ordre** les éléments d'un enchaînement; une erreur est signalée sans effacer la suite | liste ordonnée (3 à 6) | un trajet, une cause → conséquence, une démarche; varier un trajet connu («cette fois, l'image est en cache») |
| `classer` | l'élément est **masqué**; l'apprenant clique le **cadran** où il se range, ou la **frontière** | aucune: c'est le cadran de `element` | choisir un élément dont la place se raisonne (piège possible, élément de frontière); la consigne par défaut suffit souvent |
| `hypothese` | lit une **hypothèse** («on supprime…», «X tombe en panne…», «on laisse … ouvert») et **sélectionne** les éléments mis en échec, contournés ou devenus inutiles, puis valide | liste (1 à 4) | ne pas annoncer le nombre de réponses; au moins une hypothèse à une seule réponse et une à 3 ou 4 |

- 6 à 9 défis, **les trois types** (plus 1 ou 2 «classer» quand la carte a des cadrans), dans un ordre qui alterne; les premiers sont plus simples.
- Le **centre** est cliquable: son `id` peut figurer dans une réponse (souvent dans un enchaînement).
- Exiger un **raisonnement**: implication, cas limite, piège classique. Les défis remplacent les anciennes questions transversales et les questions à indices.
- `consigne`: 1 ou 2 phrases, balisage léger permis; termine par l'action attendue («Clique dans l'ordre…», «Quels éléments…?»).
- `indices`: du plus vague au plus précis; le 3e oriente vers la zone de la carte (anneau, type de lien) sans donner la réponse.
- `verifier.mjs` refuse une réponse qui ne correspond à aucun élément.

### Glossaire (définitions contextualisées au survol)

Tout **terme technique** qu'un apprenant du niveau choisi pourrait ne pas connaître est balisé `[[…]]` là où il apparaît: définitions, exemples, ateliers surtout. Au survol, une bulle donne sa définition **dans le contexte du concept**.

- Clef: minuscules sans accents, mots séparés par des tirets (`[[adresses privées|adresse-privee]]`). Si le terme est déjà un élément de la carte, utilise son identifiant (`[[mandataire inverse|mandataire]]`): pas besoin d'entrée de glossaire.
- `definition`: 1 ou 2 phrases, **contextualisées** («Ici, l'application écoute sur le port 3000…»), pas une définition de dictionnaire; balisage léger permis, pas de `[[…]]` imbriqué.
- `voir`: l'élément de la carte où creuser (affiché sous la définition, et en bouton «Sur la carte» dans le glossaire).
- `terme`: le nom affiché; il sert aussi au **tri alphabétique** de la modale glossaire, qui réunit les entrées du glossaire et les éléments désignés par `[[…]]`. Écris-le comme un titre d'entrée de dictionnaire (singulier, sans article).
- Balise un terme à sa **première apparition** dans un bloc, pas à chaque occurrence. Ne balise pas un texte déjà en `code` ni un titre.
- 12 à 20 entrées pour une carte: le vocabulaire des ateliers y figure presque entièrement.
- `verifier.mjs` refuse une clef absente du glossaire et des éléments.

### Ateliers (cas concrets, réponses rédigées)

Trois **cas concrets** par concept, un par niveau, joués entièrement dans la page (aucune manipulation extérieure). L'apprenant lit une **situation** et des **pièces** (configuration, journal, message client, tableau), puis rédige en **texte libre** ses réponses à 2 à 5 **demandes**. Les indices sont facultatifs (bouton ampoule par demande, interrupteur général dans l'en-tête). La **correction** s'affiche à la fin, demande par demande, avec des **points clefs** que l'apprenant coche; le moteur pré-coche ceux dont un mot-clef apparaît dans sa réponse. Les réponses sont conservées dans le navigateur.

| Niveau | Nature | Exemple (mandataire inverse) |
|---|---|---|
| 1 Facile | **appliquer**: compléter ou lire une configuration simple, expliquer une conséquence directe | placer Nginx devant une application sur le port 3000 |
| 2 Intermédiaire | **diagnostiquer et régler**: plusieurs composants, un symptôme ou un journal à interpréter, un choix à justifier | trois serveurs, une erreur 502, quoi mettre en cache |
| 3 Difficile | **concevoir**: un besoin client à transformer en exigences, une architecture argumentée, une réponse à un non-spécialiste | deux sites, pic de trafic, HTTPS, aucune coupure, peur de la panne |

Adapte la nature au concept: pour une notion théorique (mathématiques, droit…), le niveau 1 applique une définition à un cas, le 2 analyse un cas ambigu, le 3 traite une demande réelle (un client, un élève, un juge…).

- `titre`: **bref** (24 caractères au plus, 1 à 3 mots: «Premier site», «Besoin client»); `accroche`: une phrase.
- `situation` et `pieces`: **détaillées**, réalistes, chiffrées; les pièces portent les données à exploiter (un journal d'erreurs, un tableau de machines, le message du client). Tableau: première ligne = en-têtes. Mise en page automatique: la situation occupe toute la largeur; le récit et les pièces courtes (message, texte, tableau de deux colonnes) se partagent la ligne, les journaux, codes et tableaux de trois colonnes ou plus prennent toute la largeur. Les retours à la ligne d'un message sont gardés. Une fois corrigée, chaque demande montre la réponse et la correction côte à côte.
- `demandes`: progressives au sein de l'atelier (comprendre → agir → justifier). `format: "code"` donne une zone en police à chasse fixe.
- `indices`: 2 ou 3, du plus vague au plus précis, sans donner la réponse.
- `correction`: une **proposition détaillée** qui explique le pourquoi; `code`: la configuration attendue, s'il y en a une. Signale les variantes acceptables et les pièges (`__souligné__`).
- `criteres`: 2 à 5 points clefs vérifiables; `cles` = mots ou fragments (sans souci d'accents ni de casse) qui signalent ce point dans une réponse. Prévois les synonymes; un mot-clef trop court ou trop courant pré-coche à tort.
- `bilan`: 1 à 3 phrases, ce qu'il faut retenir du cas.
- Un atelier ne recopie pas un défi: il demande d'**écrire** (expliquer, configurer, argumenter), là où le défi demande de **désigner**.

### Fil rouge

Un **exemple concret, petit et chiffré**, choisi au cadrage (la réponse libre de l'utilisateur prime), suivi de bout en bout: `[10, 2, 1] @ [5, 5, 5] = 65` dans la carte «ordinateur», une requête vers */api/meteo* dans celle du mandataire inverse.

- Il **circule dans la figure centrale** et structure la **plongée du centre** (pas à pas).
- Il revient dans au moins **un défi «enchaîner»**, dans l'exemple d'un ou deux éléments et dans **un atelier** (souvent le 3e, à plus grande échelle).
- Il sert à rendre un **piège visible**: le même exemple à une autre échelle («3 nombres» contre «100 millions»), ou dans une autre condition («cette fois, l'image est en cache»).
- Écris-le dans `meta.json` (`fil_rouge`) et dans le commentaire d'en-tête de `contenu.js`.

### Visite guidée

10 à 12 étapes: vue d'ensemble (`noeud: null`, mentionne l'icône livre) → prérequis → le concept central (le problème qu'il résout) → le concept voisin confondu → les rôles → le contexte → les limites (`ouvrir: "defis"`). Une ou deux phrases par étape.

## 4. `simulations.js`: scène centrale et plongées

```js
(() => {
  const { scenes, simulations } = Conceptor;

  // Scène centrale: dessine dans le groupe g, centré sur (0,0), dans ±largeur/2 × ±hauteur/2
  scenes['ma-scene'] = (g, api) => {
    const paq = api.paquets(api.el('g', {}, g));
    api.boucle(dt => { /* … */ paq.maj(dt); });   // boucle «ambiance»: suit le bouton pause de la barre
  };

  // Plongée: remplit l'élément hote; renvoie éventuellement { arreter() }
  simulations['ma-plongee'] = (hote, api) => {
    // gabarit conseillé: svg (viewBox ~ 0 0 900 450) + colonne de commandes + explication
    api.boucle(dt => { /* … */ });                // boucle de plongée: arrêtée automatiquement au retour
  };
})();
```

### API fournie par le moteur

| Fonction | Rôle |
|---|---|
| `api.el(tag, attrs, parent)` | crée un élément SVG; `attrs.texte` = contenu texte |
| `api.h(tag, attrs, ...enfants)` | crée un élément HTML; `html`, `texte`, `onclick`… |
| `api.balisage(texte)` | convertit `**gras**`, `*italique*`, `__souligné__`, `` `code` `` en HTML |
| `api.echapper(texte)` | échappe le HTML |
| `api.boucle(fn(dt))` | appelle `fn` à chaque image (dt en secondes, plafonné à 0,05) |
| `api.paquets(groupe)` | `envoyer({ points, duree, classe, rayon, etiquette, fin })`, `maj(dt)`, `vider()` |
| `api.chemin(points)` | fonction p (0..1) → [x, y] le long d'une ligne brisée |
| `api.animer(ms, fn(p))` | animation ponctuelle (promesse); instantanée si mouvement réduit |
| `api.adoucir(p)` | courbe d'accélération |
| `api.mouvementReduit` | préférence «réduire les animations» du système |

Agencement: quand la plongée suit le modèle `.sim` (dessin puis `.sim-commandes`) suivi de `.sim-explication`, le moteur agence la page **sans trou**: si les commandes tiennent à côté du dessin, l'explication passe sous les deux colonnes, sur toute la largeur; sinon elle reste sous le dessin, à côté des commandes; les boîtes s'étirent pour remplir la hauteur, et l'explication se répartit en colonnes de lecture. Le choix se refait quand les commandes changent (un bilan qui s'affiche). N'ajoute donc ni hauteur fixe ni marge de remplissage; le dessin peut aussi être un bloc HTML de classe `.sim-svg` (un tableau, par exemple). Classes CSS prêtes à l'emploi: `.sim`, `.sim-svg`, `.sim-commandes` (avec `h3`, `label`, `.rangee`, `.bouton`, `.bouton.secondaire`), `.sim-stats`, `.sim-journal` (`li.ok`, `li.alerte`), `.sim-explication`, `.sim-compteur` (le «Étape 2 / 8» d'une plongée pas à pas; __pas `.allegorie-titre`__, réservée au panneau et positionnée en absolu), `.flash`; en SVG: `.machine` (+ `.machine-principale` pour l'élément central, `.surligne`, `.en-panne`, `.petit`; ses textes sont centrés, sauf si on leur donne un attribut `text-anchor`, par exemple `'text-anchor': 'start'` pour un libellé aligné à gauche dans un cadre), `.zone` (+ `.zone-accent`, `.zone-ambre`), `.zone-etiquette`, `.fil`, `.paquet` (+ `.paquet-reponse`, `.paquet-erreur`, `.paquet-cache`, `.paquet-sonde`), `.paquet-etiquette`, `.bulle`. Couleurs: `var(--accent)`, `var(--ambre)`, `var(--brique)`, `var(--vert)`, `var(--secteur-1)` à `var(--secteur-4)` pour distinguer plusieurs séries. `--accent` **suit le thème** du domaine (bleu canard pour le réseau, ardoise pour les systèmes…): dans les légendes, nomme les couleurs fixes (ambre, rouge, vert) mais pas l'accent («points pleins: données»). Les anciens noms `.machine-mandataire`, `.zone-privee`, `.zone-client` restent acceptés.

Les petits outils `machine`, `ecran`, `zone`, `bulle`, `cadre`, `journal`, `statistiques` de `exemples/mandataire-inverse/simulations.js` peuvent être recopiés tels quels; `exemples/ordinateur/simulations.js` ajoute `minuteries()` (attentes en temps simulé, qui suivent la pause), `nombre()` et `duree()` (nombres et durées à la française: «1,6 µs», «32 ms»).

Modèles de plongée présents dans l'exemple, à réutiliser selon le concept:

| Plongée de l'exemple | Modèle | Convient pour |
|---|---|---|
| `trajet` | **pas à pas** (Précédent / Suivant, un message qui évolue) | un protocole, une suite d'étapes, un calcul détaillé |
| `routage` | **règles activables** (cases à cocher) + journal des décisions | un algorithme de décision, une priorité entre règles |
| `repartition` | **système en régime** (curseurs, méthode, panne au clic) + statistiques | une file d'attente, une charge, un équilibre |
| `cache` | **état mémorisé** (table qui se remplit, durée, erreur volontaire) | une mémoire, un état partagé, une expiration |
| `direct-inverse` | **comparaison côte à côte** (deux bandes, questions qui surlignent) | deux concepts souvent confondus |

Modèles de l'exemple `ordinateur`:

| Plongée | Modèle | Convient pour |
|---|---|---|
| `fil-rouge` | **pas à pas avec coût cumulé** (le message circule, des compteurs additionnent le coût de chaque étape) | montrer où passe le temps ou l'argent, un bilan chiffré |
| `etages` | **état mémorisé à plusieurs niveaux** (ordre de lecture au choix, taille réglable, succès et échecs comptés) | un cache, une hiérarchie, une file à priorités |
| `debordement` | **capacité qui déborde** (on ajoute des demandes, l'excédent part ailleurs, coupure qui efface) | une capacité limitée, une mémoire volatile, un budget |
| `demarrage` | **pas à pas à pannes** (des cases tronquent la suite à l'étape qui échoue, avec son symptôme) | une procédure, un diagnostic: «où ça s'arrête dit ce qui est en cause» |
| `parallele` | **comparaison selon l'échelle** (un curseur logarithmique, un modèle chiffré écrit en commentaire, des barres de temps) | deux méthodes dont le gagnant change avec la taille |

### Ce qu'une bonne plongée contient

- Un **mécanisme visible** (des choses qui circulent, changent d'état, s'accumulent).
- 2 à 5 **commandes** qui changent le comportement (curseur, méthode, interrupteur, «provoquer une panne»).
- Au moins **un piège rendu visible** (une erreur volontaire qu'on peut activer et dont on voit la conséquence).
- Des **compteurs** ou un **journal** qui disent ce qui s'est passé, en phrases.
- Une **explication** sous la simulation: la légende des couleurs et 1 ou 2 expériences à essayer.
- Si le sujet est une suite d'étapes plutôt qu'un système, une plongée **pas à pas** (Précédent / Suivant) comme `trajet`.
- Les chiffres d'une simulation viennent d'un **modèle écrit en commentaire** (ordres de grandeur, unités) et restent cohérents avec le contenu: si la plongée dit «20 µs», le texte ne dit pas «une nanoseconde».

### Pièges du moteur

- Les textes SVG ne sont mesurables (`getBBox`) qu'une fois insérés dans la page: `cadre()` insère le SVG avant le dessin.
- Couleurs des scènes: utilise les variables (`var(--surface)`, `var(--trait)`, `var(--accent)`…) plutôt que des valeurs en dur, pour suivre la palette de `socle.css`; dans le SVG, les étiquettes de zone sont en casse de phrase.
- Ne nomme pas une classe d'élément `anneau-1/2/3` ni `defi-…` dans tes scènes: ces classes portent le style des anneaux et des défis.
- Quand on dézoome, le moteur agrandit les éléments pour garder leurs titres lisibles: garde de la marge entre éléments voisins (règles de placement).
- `api.boucle` dans une plongée est arrêtée au retour; un `setTimeout` ne l'est pas: préfère un temps simulé (`horloge += dt`).
- Aucune ressource externe (police, bibliothèque, image en ligne): le fichier doit fonctionner hors ligne.
- Pas de `</script>` littéral dans les chaînes (l'assembleur le neutralise, mais évite-le).
