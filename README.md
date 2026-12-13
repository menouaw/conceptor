# Conceptor

Compétence (*skill*) pour Claude qui transforme un concept en **carte interactive**: une page HTML autonome, hors ligne. Ce dépôt contient la compétence complète: moteur, page menu, outils de contrôle et d'assemblage, modèle de contenu et deux exemples testés (le mandataire inverse et l'ordinateur).

## Ce qu'elle fait

On tape `/conceptor` suivi d'un concept (ou «aide-moi à comprendre …»). Claude:

1. pose 4 questions de cadrage à choix: ton point de départ, ce qui t'intéresse le plus dans le concept, où tu veux appliquer ces connaissances, et un exemple fil rouge (une réponse libre est prise telle quelle);
2. affiche son analyse (ce que tes réponses deviennent dans la carte), puis génère sans redemander de validation;
3. génère une page HTML autonome: figure centrale animée, 3 anneaux de contexte découpés en cadrans selon un axe propre au concept, explications au clic, plongées avec simulations, visite guidée, défis joués sur la carte, 3 ateliers de cas concrets (facile, intermédiaire, difficile) à réponses rédigées avec indices et correction, définitions des termes techniques au survol;
4. contrôle la carte, l'ajoute à la page menu `index.html`, puis la livre.

Les pages fonctionnent hors ligne, d'un double-clic, dans n'importe quel navigateur récent.

### Précisions entre crochets

La commande accepte des précisions: `/conceptor mandataire inverse [orienter: sécurité] [+concept: terminaison TLS] [+atelier: migrer vers HTTPS]`. Chaque précision reconnue évite une question de cadrage ou ajoute, retire, oriente; sur une carte existante, elle déclenche une **mise à jour** au lieu d'une nouvelle carte. Liste complète: `reference/precisions.md`.

### Ouvrir une carte à un endroit précis

Une ancre ouvre la carte directement sur un élément (`#element=cache&onglet=pieges`, et `&pleine` pour son panneau en pleine page), une plongée (`#plongee=cache`), la visite (`#visite`), des défis (`#defis=cache,processeur`) ou un atelier (`#ateliers=machine-lente`); `&retour=<chemin>` ajoute un bouton de retour. C'est ainsi que la compétence sœur **formator** (trames de formation) ouvre les cartes.

## Installation

### Se faire aider par Claude

Le plus simple: copie la consigne ci-dessous dans Claude (Claude Code de préférence) et laisse-toi guider.

```text
Aide-moi à installer la compétence Claude «conceptor», dont le dépôt est https://github.com/menouaw/conceptor.

Procède étape par étape et demande-moi mon accord avant chaque commande:
1. Détermine où tu tournes (Claude Code dans un terminal, dans l'application de bureau ou dans un éditeur, ou bien claude.ai) et sur quel système (Windows, macOS, Linux).
2. Vérifie que git et Node 18 ou plus récent sont installés (git --version, node --version). S'il en manque un, explique-moi comment l'installer, puis attends que ce soit fait.
3. Demande-moi si je veux la compétence pour tous mes projets ou pour un seul, puis clone le dépôt au bon endroit:
   - tous les projets: ~/.claude/skills/conceptor (sous Windows: %USERPROFILE%\.claude\skills\conceptor);
   - un seul projet: <projet>/.claude/skills/conceptor.
   Si le dossier existe déjà, propose plutôt git pull pour mettre la compétence à jour.
4. Vérifie que SKILL.md se trouve directement dans le dossier conceptor, puis teste l'installation en assemblant l'exemple fourni:
   node <dossier>/outils/assembler.mjs <dossier>/exemples/mandataire-inverse <projet>/cartes/mandataire-inverse.html
   La commande doit annoncer «0 erreur(s)» et écrire la carte ainsi que la page menu <projet>/index.html.
5. Si je suis sur claude.ai: explique-moi comment télécharger le dépôt en zip depuis GitHub et l'importer dans les paramètres, rubrique des compétences, avec l'exécution de code activée.
6. Pour finir, ouvre la carte d'exemple si tu le peux, puis dis-moi d'ouvrir une nouvelle session et de taper /conceptor suivi d'un concept.
```

### À la main

**Claude Code** (recommandé: la compétence vérifie aussi les cartes dans le navigateur intégré)

```
git clone https://github.com/menouaw/conceptor.git ~/.claude/skills/conceptor
```

- Pour tous tes projets: clone dans `~/.claude/skills/conceptor` (sous Windows: `%USERPROFILE%\.claude\skills\conceptor`).
- Pour un seul projet: clone dans `<projet>/.claude/skills/conceptor`.
- Ouvre une nouvelle session, puis tape `/conceptor <concept>`.

**Application Claude (claude.ai)**

- Dans les paramètres, rubrique des compétences (*Skills*), importe une archive zip du dépôt (le dossier `conceptor/` à sa racine). L'exécution de code doit être activée: les outils utilisent Node.

Prérequis: Node 18 ou plus récent, sans aucune dépendance à installer.

## Contenu

```
conceptor/
  SKILL.md                  déroulé en 6 étapes, choix déjà tranchés
  reference/modele.md       modèle de contenu, règles pédagogiques, défis, ateliers, simulations
  reference/precisions.md   précisions entre crochets, mise à jour d'une carte
  exemples/mandataire-inverse/   exemple complet: notion de réseau, niveau découverte
  exemples/ordinateur/           exemple complet: composants physiques, niveau notions, fil rouge [10, 2, 1] @ [5, 5, 5]
  moteur/                   moteur commun des cartes, icônes et thèmes
  menu/                     page menu
  outils/                   verifier.mjs, assembler.mjs, indexer.mjs
```

Pour voir les exemples sans rien générer:

```
node conceptor/outils/assembler.mjs conceptor/exemples/mandataire-inverse cartes/mandataire-inverse.html
node conceptor/outils/assembler.mjs conceptor/exemples/ordinateur cartes/ordinateur.html
```
