#!/usr/bin/env node
/* Assemble une carte autonome (un seul fichier HTML, sans dépendance), puis met à jour la page menu:
   node assembler.mjs <dossier-source-du-concept> <fichier-html-de-sortie>
   Le dossier source contient: meta.json, contenu.js (définit CONCEPT), simulations.js.
   Liens entre cartes: un élément dont l'identifiant (ou le champ «carte») est le slug d'une carte déjà
   présente dans le dossier de sortie y mène. Les cartes de <projet>/sources qui pointent vers la carte
   assemblée sont réassemblées pour gagner ce lien.
   La page menu (index.html) est régénérée dans le dossier parent du dossier de sortie. */
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { indexer } from './indexer.mjs';
import { verifier, rapport, chargerIcones } from './verifier.mjs';

const ici = dirname(fileURLToPath(import.meta.url));
const moteur = join(ici, '..', 'moteur');
const lire = f => readFileSync(f, 'utf8');
const geometrie = new Function(`${lire(join(moteur, 'commun.js'))}\nreturn { placerElements };`)();

/* Assemble une carte; retourne son slug et le CONCEPT, ou null en cas d'erreur */
export function assembler(source, sortie, { silencieux = false } = {}) {
  const lireSource = f => {
    const p = join(source, f);
    if (!existsSync(p)) throw new Error(`Fichier manquant: ${p}`);
    return lire(p);
  };
  const meta = JSON.parse(lireSource('meta.json'));
  for (const champ of ['slug', 'titre', 'domaine', 'niveau', 'date', 'resume']) {
    if (!meta[champ]) throw new Error(`meta.json: champ «${champ}» manquant`);
  }
  const contenu = lireSource('contenu.js');
  let C;
  try { C = new Function(`${contenu}\nreturn CONCEPT;`)(); } catch (e) { throw new Error('contenu.js illisible: ' + e.message); }
  const elements = [C.centre, ...(C.noeuds || [])];
  const simulations = lireSource('simulations.js');
  const icones = chargerIcones();
  const bilan = verifier(C, { simulations, icones, meta, projet: dirname(dirname(resolve(sortie))) });
  if (!rapport(bilan, source)) {
    console.error(`Assemblage arrêté. Icônes disponibles: ${Object.keys(icones).join(', ')}`);
    return null;
  }
  // Statistiques calculées à partir du contenu (affichées par la page menu)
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
  // Miniature pour le menu: chaque élément à sa place (rang d'anneau, angle calculé), frontières des cadrans
  const rangAnneau = id => (C.anneaux || []).findIndex(a => a.id === id) + 1;
  const place = geometrie.placerElements(C);
  meta.orbite = (C.noeuds || []).filter(e => rangAnneau(e.anneau)).map(e => [e.id, rangAnneau(e.anneau), Math.round(place[e.id].angle)]);
  meta.secteurs = (C.secteurs || []).length >= 2 ? C.secteurs.length : 0;
  // Liens vers les cartes voisines déjà présentes dans le dossier de sortie
  const dossier = dirname(resolve(sortie));
  meta.cartes_voisines = {};
  for (const n of C.noeuds || []) {
    const cible = n.carte || n.id;
    if (cible !== meta.slug && existsSync(join(dossier, cible + '.html'))) meta.cartes_voisines[n.id] = cible;
  }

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
  mkdirSync(dossier, { recursive: true });
  writeFileSync(sortie, html, 'utf8');
  const nv = Object.keys(meta.cartes_voisines).length;
  if (!silencieux || nv) console.log(`Carte écrite: ${resolve(sortie)} (${(html.length / 1024).toFixed(0)} Ko${nv ? `, ${nv} lien${nv > 1 ? 's' : ''} vers d'autres cartes` : ''})`);
  return { slug: meta.slug, C };
}

/* Cartes de <projet>/sources dont un élément mène à `slug`: on les réassemble pour qu'elles gagnent le lien */
function reassemblerVoisines(projet, slug) {
  const sources = join(projet, 'sources'), cartes = join(projet, 'cartes');
  if (!existsSync(sources)) return;
  for (const d of readdirSync(sources, { withFileTypes: true }).filter(x => x.isDirectory() && x.name !== slug)) {
    const src = join(sources, d.name), sortie = join(cartes, d.name + '.html');
    if (!existsSync(join(src, 'contenu.js')) || !existsSync(sortie)) continue;
    let C;
    try { C = new Function(`${lire(join(src, 'contenu.js'))}\nreturn CONCEPT;`)(); } catch { continue; }
    if ((C.noeuds || []).some(n => (n.carte || n.id) === slug)) {
      console.log(`Lien vers «${slug}» ajouté à cartes/${d.name}.html:`);
      try { assembler(src, sortie, { silencieux: true }); } catch (e) { console.error(e.message); }
    }
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [source, sortie] = process.argv.slice(2);
  if (!source || !sortie) {
    console.error('Usage: node assembler.mjs <dossier-source> <sortie.html>');
    process.exit(1);
  }
  let r;
  try { r = assembler(source, sortie); } catch (e) { console.error(e.message); process.exit(1); }
  if (!r) process.exit(1);
  const projet = resolve(dirname(resolve(sortie)), '..');
  reassemblerVoisines(projet, r.slug);
  indexer(projet);
}
