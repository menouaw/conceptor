#!/usr/bin/env node
/* Génère la page menu (index.html) qui indexe toutes les cartes du dossier cartes/:
   node indexer.mjs [dossier-du-projet]
   Les informations viennent du bloc <script id="concept-meta"> de chaque carte. */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ici = dirname(fileURLToPath(import.meta.url));
const moteur = join(ici, '..', 'moteur');
const menu = join(ici, '..', 'menu');
const lire = f => readFileSync(f, 'utf8');

export function indexer(racine) {
  const dossier = join(racine, 'cartes');
  const fiches = [];
  if (existsSync(dossier)) {
    for (const f of readdirSync(dossier).filter(n => n.endsWith('.html')).sort()) {
      const html = lire(join(dossier, f));
      const m = html.match(/<script type="application\/json" id="concept-meta">([\s\S]*?)<\/script>/);
      if (!m) { console.warn(`Ignorée (pas de bloc concept-meta): cartes/${f}`); continue; }
      try {
        const meta = JSON.parse(m[1].replace(/<\\\/script/gi, '</script'));
        meta.fichier = `cartes/${f}`;
        fiches.push(meta);
      } catch (e) { console.warn(`Ignorée (bloc concept-meta illisible): cartes/${f}`); }
    }
  }
  const proteger = s => s.replace(/<\/script/gi, '<\\/script');
  const morceaux = {
    CSS: lire(join(moteur, 'socle.css')) + '\n' + lire(join(menu, 'menu.css')),
    COMMUN: proteger(lire(join(moteur, 'commun.js'))),
    DONNEES: proteger(JSON.stringify(fiches)),
    MENU: proteger(lire(join(menu, 'menu.js'))),
    // Lien vers l'index des formations (compétence formator), seulement s'il existe
    LIENS: existsSync(join(racine, 'formations.html'))
      ? '<a id="lien-formations" class="icone" href="formations.html" data-icone="formation" aria-label="Formations" data-bulle="Formations"></a>'
      : ''
  };
  const html = lire(join(menu, 'gabarit-menu.html')).replace(/\{\{(\w+)\}\}/g, (m, cle) => (cle in morceaux ? morceaux[cle] : m));
  const sortie = join(racine, 'index.html');
  writeFileSync(sortie, html, 'utf8');
  console.log(`Menu écrit: ${sortie} (${fiches.length} carte${fiches.length > 1 ? 's' : ''})`);
  return fiches;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  indexer(resolve(process.argv[2] || process.cwd()));
}
