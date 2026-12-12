#!/usr/bin/env node
/* Assemble une carte autonome (un seul fichier HTML, sans dépendance), puis met à jour la page menu:
   node assembler.mjs <dossier-source-du-concept> <fichier-html-de-sortie>
   Le dossier source contient: meta.json, contenu.js (définit CONCEPT), simulations.js.
   La page menu (index.html) est régénérée dans le dossier parent du dossier de sortie. */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { indexer } from './indexer.mjs';
import { verifier, rapport, chargerIcones } from './verifier.mjs';

const ici = dirname(fileURLToPath(import.meta.url));
const moteur = join(ici, '..', 'moteur');
const [source, sortie] = process.argv.slice(2);
if (!source || !sortie) {
  console.error('Usage: node assembler.mjs <dossier-source> <sortie.html>');
  process.exit(1);
}
const lire = f => readFileSync(f, 'utf8');
const lireSource = f => {
  const p = join(source, f);
  if (!existsSync(p)) { console.error(`Fichier manquant: ${p}`); process.exit(1); }
  return lire(p);
};

const meta = JSON.parse(lireSource('meta.json'));
for (const champ of ['slug', 'titre', 'domaine', 'niveau', 'date', 'resume']) {
  if (!meta[champ]) { console.error(`meta.json: champ «${champ}» manquant`); process.exit(1); }
}

// Statistiques calculées à partir du contenu (affichées par la page menu)
const contenu = lireSource('contenu.js');
let C;
try { C = new Function(`${contenu}\nreturn CONCEPT;`)(); } catch (e) { console.error('contenu.js illisible:', e.message); process.exit(1); }
const elements = [C.centre, ...(C.noeuds || [])];
const simulations = lireSource('simulations.js');
const icones = chargerIcones();
const bilan = verifier(C, { simulations, icones, meta });
if (!rapport(bilan, source)) {
  console.error(`Assemblage arrêté. Icônes disponibles: ${Object.keys(icones).join(', ')}`);
  process.exit(1);
}
const defis = Array.isArray(C.entrainement) ? C.entrainement : (C.entrainement?.defis || []);
meta.stats = {
  elements: elements.length,
  plongees: elements.filter(e => e.plongee).length,
  questions: elements.filter(e => e.qcm).length,
  defis: defis.length,
  ateliers: (C.ateliers || []).length,
  etapes_visite: C.visite?.length || 0,
  anneaux: (C.anneaux || []).map(a => a.nom)
};
meta.icone = meta.icone || C.centre.icone || 'livre';
meta.ateliers = (C.ateliers || []).map(a => a.id);
// Miniature de la carte pour le menu: chaque élément à sa place réelle (anneau, angle)
const rangAnneau = id => (C.anneaux || []).findIndex(a => a.id === id) + 1;
meta.orbite = elements.filter(e => rangAnneau(e.anneau) && Number.isFinite(e.angle)).map(e => [e.id, rangAnneau(e.anneau), Math.round(e.angle)]);

const proteger = s => s.replace(/<\/script/gi, '<\\/script');
const morceaux = {
  TITRE: meta.titre.replace(/[<&]/g, c => (c === '<' ? '&lt;' : '&amp;')),
  META: proteger(JSON.stringify(meta)),
  CSS: lire(join(moteur, 'socle.css')) + '\n' + lire(join(moteur, 'moteur.css')),
  COMMUN: proteger(lire(join(moteur, 'commun.js'))),
  MOTEUR: proteger(lire(join(moteur, 'moteur.js'))),
  CONTENU: proteger(contenu),
  SIMULATIONS: proteger(simulations)
};
const html = lire(join(moteur, 'gabarit.html')).replace(/\{\{(\w+)\}\}/g, (m, cle) => (cle in morceaux ? morceaux[cle] : m));
mkdirSync(dirname(resolve(sortie)), { recursive: true });
writeFileSync(sortie, html, 'utf8');
console.log(`Carte écrite: ${resolve(sortie)} (${(html.length / 1024).toFixed(0)} Ko)`);

indexer(resolve(dirname(resolve(sortie)), '..'));
