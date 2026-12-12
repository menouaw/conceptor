# Conceptor

Compétence (*skill*) pour Claude qui transforme un concept en **carte interactive** : une page HTML autonome, hors ligne. Ce dépôt contient la compétence complète : moteur, page menu, outils de contrôle et d'assemblage, modèle de contenu et un exemple testé (le mandataire inverse).

## Ce qu'elle fait

On tape `/conceptor` suivi d'un concept (ou « aide-moi à comprendre … »). Claude :

1. pose 3 ou 4 questions de cadrage (niveau, contexte d'usage, points à approfondir) ;
2. affiche son analyse et un aperçu de la carte, puis attend la validation ;
3. génère une page HTML autonome : figure centrale animée, 3 anneaux de contexte, explications au clic, plongées avec simulations, visite guidée, défis joués sur la carte, 3 ateliers de cas concrets (facile, intermédiaire, difficile) à réponses rédigées avec indices et correction, définitions des termes techniques au survol ;
4. contrôle la carte, l'ajoute à la page menu `index.html`, puis la livre.

Les pages fonctionnent hors ligne, d'un double-clic, dans n'importe quel navigateur récent.

## Installation

**Claude Code** (recommandé : la compétence vérifie aussi les cartes dans le navigateur intégré)

```
git clone https://github.com/menouaw/conceptor.git ~/.claude/skills/conceptor
```

- Pour tous tes projets : clone dans `~/.claude/skills/conceptor` (sous Windows : `%USERPROFILE%\.claude\skills\conceptor`).
- Pour un seul projet : clone dans `<projet>/.claude/skills/conceptor`.
- Ouvre une nouvelle session, puis tape `/conceptor <concept>`.

**Application Claude (claude.ai)**

- Dans les paramètres, rubrique des compétences (*Skills*), importe une archive zip du dépôt (le dossier `conceptor/` à sa racine). L'exécution de code doit être activée : les outils utilisent Node.

Prérequis : Node 18 ou plus récent, sans aucune dépendance à installer.

## Contenu

```
conceptor/
  SKILL.md                  déroulé en 6 étapes, choix déjà tranchés
  reference/modele.md       modèle de contenu, règles pédagogiques, défis, ateliers, simulations
  exemples/mandataire-inverse/   exemple complet (meta.json, contenu.js, simulations.js)
  moteur/                   moteur commun des cartes, icônes et thèmes
  menu/                     page menu
  outils/                   verifier.mjs, assembler.mjs, indexer.mjs
```

Pour voir l'exemple sans rien générer :

```
node conceptor/outils/assembler.mjs conceptor/exemples/mandataire-inverse cartes/mandataire-inverse.html
```
