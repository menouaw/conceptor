# Précisions entre crochets (conceptor et formator)

L'utilisateur peut ajuster la compétence dès la commande:

```
/conceptor mandataire inverse [orienter: sécurité] [+concept: terminaison TLS] [+atelier: migrer un site vers HTTPS]
/formator Kubernetes [2 demi-journées] [public: développeurs] [+questions: réseau] [-concept: Helm]
```

Tout ce qui précède le premier crochet est le **sujet** (le concept, ou le thème de la formation). Chaque paire de crochets est **une précision**. Lis-les toutes avant le cadrage.

## Précisions reconnues

| Précision | Effet | Question de cadrage sautée |
|---|---|---|
| `[orienter: X]` | X oriente toute la carte ou la formation: les éléments et cycles qui s'y rattachent passent en importance 1, les plongées et ateliers s'y consacrent en priorité | «Ce qui t'intéresse le plus» |
| `[niveau: découverte \| notions \| pratique]` | fixe le niveau | «Point de départ» |
| `[contexte: X]` ou `[appliquer: X]` | où appliquer ces connaissances (3e anneau, ateliers) | «Où veux-tu appliquer» |
| `[fil rouge: X]` | l'exemple suivi de bout en bout | «Fil rouge» |
| `[+concept: X]` | conceptor: ajoute l'élément X à la carte; formator: ajoute la carte X à la formation et l'insère dans la trame | aucune |
| `[-concept: X]` | retire l'élément ou la carte X (et ce qui n'existait que pour lui: liens, défis, étapes) | aucune |
| `[+atelier: X]` | ajoute un atelier sur X (conceptor: il remplace l'atelier du même niveau ou devient l'un des trois; formator: atelier de demi-journée) | aucune |
| `[+questions: X]` | ajoute des défis (conceptor) ou une étape «questionner» (formator) sur le thème X | aucune |
| `[+plongee: X]` | conceptor: ajoute une plongée sur l'élément X | aucune |
| `[N demi-journées]` ou `[durée: N]` | formator: nombre de demi-journées de 3 h | «Durée» |
| `[public: X]` | formator: public visé | «Public» |
| `[objectif: X]` | formator: objectif général (sensibiliser, rendre autonome, certifier…) | «Objectif» |
| `[pratique: un tiers \| la moitié \| deux tiers]` | formator: part de pratique | «Part de pratique» |
| `[format: X]` | formator: présentiel ou à distance, effectif, travail seul ou en groupe | «Format» |
| `[éviter: X]` | tournure ou mot à ne jamais employer (formator: ajouté à `interdits`) | aucune |

Les clefs s'écrivent sans souci d'accent ni de casse (`[Orienter: …]`, `[fil-rouge: …]`). Un pluriel ou un synonyme évident vaut la clef (`[+concepts: A, B]` ajoute A et B).

## Précision libre

Un crochet sans clef reconnue (`[insister sur le cache]`, `[pas de code]`) est une **consigne libre**: traite-la comme une réponse «Autre» du cadrage, qui prime sur tes propres choix. Si elle répond clairement à une question de cadrage, saute cette question.

## Création ou mise à jour

- **Le sujet n'existe pas encore**: création. Pose seulement les questions de cadrage auxquelles les précisions n'ont pas répondu; si toutes ont une réponse, passe directement à l'analyse.
- **Le sujet existe déjà** (même slug dans `<projet>/sources/`, ou `<projet>/sources/formations/` pour formator) et la commande porte des précisions: **mise à jour**. Ne refais pas le cadrage et ne réécris pas tout:
  1. relis les sources existantes;
  2. affiche ce que tu vas changer (ajouts, retraits, déplacements), en une courte liste;
  3. applique seulement ces changements, en gardant identifiants, textes et réglages existants (et la `date` d'origine);
  4. remets en cohérence ce qui en dépend: liens, visite, défis, glossaire, ateliers (conceptor); étapes, objectifs, évaluation finale, `interdits` (formator);
     un élément ajouté dont le concept a déjà sa carte y mène (`carte: "<slug>"`, voir l'étape 3 de conceptor);
  5. vérifie, réassemble et dis ce qui a changé.
- **La carte n'existe que dans les exemples de la compétence** (pas de dossier dans `<projet>/sources/`): copie d'abord l'exemple dans `<projet>/sources/<slug>/`, puis mets à jour cette copie; ne modifie jamais les exemples de la compétence.
- Une précision ambiguë: choisis l'interprétation la plus utile et dis-la dans l'analyse, sans poser de question supplémentaire.
