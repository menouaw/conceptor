#!/usr/bin/env node
/* Contrôle un concept sans navigateur: node verifier.mjs <dossier-source>
   Erreurs: la carte ne fonctionnerait pas (identifiant inconnu, réponse impossible…).
   Avertissements: la carte fonctionne, mais une règle de conception n'est pas respectée. */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const ici = dirname(fileURLToPath(import.meta.url));
const lire = f => readFileSync(f, 'utf8');
export const TYPES_DEFI = ['designer', 'enchainer', 'hypothese', 'classer'];
const TYPES_OBLIGATOIRES = ['designer', 'enchainer', 'hypothese'];

export function chargerConcept(source) {
  const contenu = lire(join(source, 'contenu.js'));
  return new Function(`${contenu}\nreturn CONCEPT;`)();
}
export function chargerIcones() {
  return new Function(`${lire(join(ici, '..', 'moteur', 'commun.js'))}\nreturn ICONES;`)();
}

export function verifier(C, { simulations = '', icones = chargerIcones(), meta = null, projet = null } = {}) {
  const erreurs = [], avert = [];
  const E = (m) => erreurs.push(m), A = (m) => avert.push(m);
  if (!C || typeof C !== 'object') { E('CONCEPT absent'); return { erreurs, avertissements: avert }; }
  if (meta && C.slug !== meta.slug) E(`slug différent entre contenu.js («${C.slug}») et meta.json («${meta.slug}»)`);
  if (meta?.date && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(meta.date)) A(`meta.json: date «${meta.date}», attendue au format AAAA-MM-JJTHH:MM (le menu trie de la plus récente à la plus ancienne)`);
  const anneaux = C.anneaux || [];
  if (anneaux.length !== 3) A(`${anneaux.length} anneau(x): 3 sont prévus (rôles, prérequis, contexte)`);
  const elements = [C.centre, ...(C.noeuds || [])].filter(Boolean);
  const ids = new Set();
  const niveaux = new Set((C.noeuds || []).map(n => n.importance).filter(Boolean));
  if ((C.noeuds || []).length >= 6 && niveaux.size === 1) A('tous les éléments ont la même importance: les tailles ne guident plus la lecture');
  for (const e of elements) {
    if (!e.id) { E('un élément n’a pas d’identifiant'); continue; }
    if (ids.has(e.id)) E(`identifiant en double: ${e.id}`);
    ids.add(e.id);
  }
  const existe = id => ids.has(id);
  const sim = nom => new RegExp(`(simulations|scenes)\\s*(\\[\\s*['"]${nom.replace(/[-]/g, '\\-')}['"]\\s*\\]|\\.${nom.replace(/-/g, '_')}\\b)`).test(simulations);

  for (const a of anneaux) {
    if (!a.nom) E(`anneau ${a.id} sans nom`);
    else if (a.nom.length > 20) A(`anneau «${a.nom}»: nom trop long (20 caractères au plus, mettre le détail dans «aide»)`);
    if (a.icone && !icones[a.icone]) E(`anneau ${a.id}: icône inconnue «${a.icone}»`);
    if (!a.icone) A(`anneau ${a.id}: pas d’icône (sur la carte, le nom s’affiche alors en entier)`);
  }
  for (const e of elements) {
    const ou = e === C.centre ? 'centre' : e.id;
    if (!e.titre) E(`${ou}: pas de titre`);
    else if (e.titre.length > 26) A(`${ou}: titre long («${e.titre}»), vise 26 caractères au plus`);
    if (!e.definition) A(`${ou}: pas de définition`);
    if (!e.icone) A(`${ou}: pas d’icône`);
    else if (!icones[e.icone]) E(`${ou}: icône inconnue «${e.icone}»`);
    if (e !== C.centre) {
      if (e.importance === undefined) A(`${ou}: pas d’importance (1 indispensable, 2 utile, 3 secondaire); le rang de l’anneau est pris par défaut`);
      else if (![1, 2, 3].includes(e.importance)) E(`${ou}: importance ${JSON.stringify(e.importance)} invalide, attendu 1, 2 ou 3`);
    }
    if (e.plongee && simulations && !sim(e.plongee)) E(`${ou}: plongée «${e.plongee}» introuvable dans simulations.js`);
    // mot entier: «RAM» ne doit pas être repéré dans «programme»
    if (e.anglais && new RegExp(`(^|[^\\p{L}\\p{N}])${e.anglais.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}\\p{N}])`, 'u').test([].concat(e.definition || []).join(' ').toLowerCase())) A(`${ou}: le terme anglais est répété dans la définition`);
    if (e.qcm) {
      const q = e.qcm;
      if (!Array.isArray(q.choix) || q.choix.length !== 3) A(`${ou}: la question doit proposer 3 choix`);
      if (!Array.isArray(q.bonnes) || !q.bonnes.length) E(`${ou}: la question n’a pas de bonne réponse`);
      else if (q.bonnes.some(b => !Number.isInteger(b) || b < 0 || b >= (q.choix || []).length)) E(`${ou}: bonne réponse hors des choix`);
      if (!q.explication) A(`${ou}: question sans explication`);
    }
  }
  if (!simulations && (C.centre?.scene || (C.noeuds || []).some(n => n.plongee))) E('simulations.js absent ou vide: la scène centrale et les plongées ne peuvent pas être vérifiées');
  if (C.centre?.scene && simulations && !sim(C.centre.scene)) E(`scène «${C.centre.scene}» introuvable dans simulations.js`);

  // Placement: cadrans (angles calculés) ou angles écrits à la main
  const S = C.secteurs || [];
  const parAnneau = {};
  for (const n of C.noeuds || []) {
    if (!anneaux.some(a => a.id === n.anneau)) E(`${n.id}: anneau inconnu «${n.anneau}»`);
    (parAnneau[n.anneau] ||= []).push(n);
  }
  if (S.length) {
    if (S.length < 2 || S.length > 4) E(`${S.length} cadran(s): 2, 3 ou 4 sont prévus (sinon, pas de cadrans du tout)`);
    const idsS = new Set();
    for (const sc of S) {
      if (!sc.id) E('un cadran n’a pas d’identifiant');
      else if (idsS.has(sc.id)) E(`cadran en double: ${sc.id}`);
      idsS.add(sc.id);
      if (!sc.nom) E(`cadran ${sc.id}: pas de nom`);
      else if (sc.nom.length > 18) A(`cadran «${sc.nom}»: nom trop long (18 caractères au plus, il suit l’arrondi de la carte)`);
      if (!sc.aide) A(`cadran ${sc.id}: pas d’«aide» (ce qu’il regroupe, montré dans l’aide «livre»)`);
    }
    if (!C.axe) A('cadrans sans «axe»: une phrase qui dit selon quoi les éléments sont rangés');
    const idx = id => S.findIndex(x => x.id === id);
    let frontieres = 0;
    const surFrontiere = {};
    for (const n of C.noeuds || []) {
      const sec = [].concat(n.secteur || []);
      if (!sec.length) { E(`${n.id}: pas de «secteur» (la carte a des cadrans)`); continue; }
      if (sec.length > 2) { E(`${n.id}: «secteur» liste plus de deux cadrans`); continue; }
      if (sec.some(x => idx(x) < 0)) { E(`${n.id}: cadran inconnu «${sec.join(', ')}»`); continue; }
      if (sec.length === 2) {
        frontieres++;
        const [i, j] = sec.map(idx), n2 = S.length;
        if (!((i + 1) % n2 === j || (j + 1) % n2 === i) || i === j) E(`${n.id}: «${sec.join('» et «')}» ne sont pas voisins, pas de frontière commune`);
        else if (n2 > 2 && ((i === n2 - 1 && j === 0) || (j === n2 - 1 && i === 0))) A(`${n.id}: frontière du haut, réservée aux noms d’anneaux; range les cadrans autrement`);
        const k = n.anneau + '|' + sec.slice().sort().join('|');
        surFrontiere[k] = (surFrontiere[k] || 0) + 1;
        if (surFrontiere[k] === 3) A(`anneau ${n.anneau}: plus de deux éléments sur la même frontière`);
      }
      if (Number.isFinite(n.angle)) A(`${n.id}: «angle» inutile avec des cadrans (calculé par le moteur)`);
    }
    const nb = (C.noeuds || []).length;
    if (nb && frontieres / nb > 0.25) A(`${frontieres} éléments sur ${nb} posés sur une frontière: au-delà d’un quart, le découpage est sans doute mal choisi`);
    for (const sc of S) if (!(C.noeuds || []).some(n => [].concat(n.secteur || []).length === 1 && [].concat(n.secteur)[0] === sc.id)) A(`cadran «${sc.nom}» vide: un cadran sans élément n’apporte rien`);
  } else {
    for (const n of C.noeuds || []) {
      if (typeof n.angle !== 'number') { E(`${n.id}: angle manquant (ou ajoute des cadrans)`); continue; }
      const d = ((n.angle + 90 + 540) % 360) - 180;
      if (Math.abs(d) < 25) A(`${n.id}: angle ${n.angle}° trop près du haut (-90°), où se posent les étiquettes d’anneaux`);
    }
    const ecartMin = [35, 40, 30];
    anneaux.forEach((a, i) => {
      const L = (parAnneau[a.id] || []).filter(n => typeof n.angle === 'number').sort((x, y) => x.angle - y.angle);
      for (let j = 0; j < L.length; j++) {
        const x = L[j], y = L[(j + 1) % L.length];
        if (x === y) continue;
        const ecart = ((y.angle - x.angle) + 360) % 360 || 360;
        if (ecart < (ecartMin[i] ?? 30)) A(`anneau ${a.id}: ${x.id} et ${y.id} trop proches (${ecart}°)`);
      }
    });
  }
  for (const n of C.noeuds || []) if (n.carte && (typeof n.carte !== 'string' || !/^[a-z0-9-]+$/.test(n.carte))) E(`${n.id}: «carte» doit être le slug d’une carte (minuscules, chiffres, tirets)`);

  for (const l of C.liens || []) {
    if (!existe(l.de)) E(`lien: élément inconnu «${l.de}»`);
    if (!existe(l.vers)) E(`lien: élément inconnu «${l.vers}»`);
    if (l.type && !['simple', 'flux', 'oppose'].includes(l.type)) E(`lien ${l.de} → ${l.vers}: type inconnu «${l.type}»`);
  }
  (C.visite || []).forEach((v, i) => { if (v.noeud && !existe(v.noeud)) E(`visite, étape ${i + 1}: élément inconnu «${v.noeud}»`); });

  // Défis
  const defis = Array.isArray(C.entrainement) ? C.entrainement : (C.entrainement?.defis || []);
  if (!defis.length) A('aucun défi: le bouton Défis sera masqué');
  else {
    if (defis.length < 5) A(`${defis.length} défis: 6 à 8 sont conseillés`);
    const types = new Set(defis.map(d => d.type));
    for (const t of TYPES_OBLIGATOIRES) if (!types.has(t)) A(`aucun défi de type «${t}»`);
    if (S.length >= 2 && !types.has('classer')) A('la carte a des cadrans: ajoute 1 ou 2 défis «classer»');
  }
  defis.forEach((d, i) => {
    const ou = `défi ${i + 1}`;
    if (!TYPES_DEFI.includes(d.type)) E(`${ou}: type inconnu «${d.type}» (${TYPES_DEFI.join(', ')})`);
    if (d.type === 'classer') {
      if (S.length < 2) E(`${ou}: «classer» demande des cadrans`);
      const cible = (C.noeuds || []).find(n => n.id === d.element);
      if (!cible) E(`${ou}: élément à classer «${d.element}» inconnu (champ «element»)`);
      else if (!cible.secteur) E(`${ou}: «${d.element}» n’a pas de cadran`);
      if (!Array.isArray(d.indices) || d.indices.length !== 3) A(`${ou}: 3 indices progressifs sont attendus`);
      if (!d.explication) A(`${ou}: pas d’explication`);
      return;
    }
    if (!d.consigne) E(`${ou}: pas de consigne`);
    const rep = [].concat(d.reponse || []);
    if (!rep.length) E(`${ou}: pas de réponse`);
    for (const id of rep) if (!existe(id)) E(`${ou}: réponse «${id}» inconnue`);
    if (d.type === 'enchainer' && rep.length < 3) A(`${ou}: un enchaînement compte au moins 3 étapes`);
    if (d.type === 'enchainer' && new Set(rep).size !== rep.length) E(`${ou}: un même élément apparaît deux fois dans l’enchaînement`);
    if (d.type === 'designer' && rep.length !== 1) A(`${ou}: «designer» attend une seule réponse`);
    if (!Array.isArray(d.indices) || d.indices.length !== 3) A(`${ou}: 3 indices progressifs sont attendus`);
    if (!d.explication) A(`${ou}: pas d’explication`);
  });
  // Ateliers
  const ateliers = C.ateliers || [];
  if (!ateliers.length) A('aucun atelier: 3 sont prévus (facile, intermédiaire, difficile)');
  else {
    const niveaux = ateliers.map(a => a.niveau).sort().join(',');
    if (niveaux !== '1,2,3') A(`ateliers: niveaux ${niveaux || 'absents'}, attendus 1, 2 et 3`);
  }
  const idsAt = new Set();
  ateliers.forEach((a, i) => {
    const ou = `atelier ${a.id || i + 1}`;
    if (!a.id) E(`atelier ${i + 1}: pas d’identifiant`);
    else if (idsAt.has(a.id)) E(`atelier en double: ${a.id}`);
    idsAt.add(a.id);
    if (![1, 2, 3].includes(a.niveau)) E(`${ou}: niveau ${a.niveau} (1, 2 ou 3)`);
    if (!a.titre) E(`${ou}: pas de titre`);
    else if (a.titre.length > 24) A(`${ou}: titre long («${a.titre}»), vise 24 caractères au plus`);
    if (a.icone && !icones[a.icone]) E(`${ou}: icône inconnue «${a.icone}»`);
    if (!a.situation) E(`${ou}: pas de situation`);
    if (!a.accroche) A(`${ou}: pas d’accroche`);
    for (const p of a.pieces || []) {
      if (p.type && !['code', 'journal', 'message', 'tableau', 'texte'].includes(p.type)) E(`${ou}: pièce de type inconnu «${p.type}»`);
      if (p.type === 'tableau' && (!Array.isArray(p.contenu) || !p.contenu.every(Array.isArray))) E(`${ou}: la pièce «${p.titre}» doit être un tableau de lignes`);
    }
    const D = a.demandes || [];
    if (D.length < 2 || D.length > 5) A(`${ou}: ${D.length} demande(s), 2 à 5 sont conseillées`);
    D.forEach((d, j) => {
      const q = `${ou}, demande ${j + 1}`;
      if (!d.consigne) E(`${q}: pas de consigne`);
      if (!d.correction && !d.code) E(`${q}: pas de proposition de correction`);
      if (!d.criteres?.length) A(`${q}: pas de points clefs pour l’auto-évaluation`);
      for (const c of d.criteres || []) if (!c.cles?.length) A(`${q}: point clef sans mots-clefs de repérage («${c.texte}»)`);
      for (const c of d.criteres || []) for (const k of c.cles || []) if (String(k).trim().length <= 3 && !/\d/.test(k) && /[aeiouy]/i.test(k)) A(`${q}: mot-clef «${k}» trop court, il sera repéré dans d’autres mots (ex.: «ram» dans «programme»)`);
      if (d.format && !['texte', 'code'].includes(d.format)) E(`${q}: format inconnu «${d.format}»`);
    });
  });

  // Termes balisés [[…]]: chaque clef doit exister dans le glossaire ou parmi les éléments
  const glossaire = C.glossaire || {};
  const cle = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const vus = new Set();
  JSON.stringify(C).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, texte, c) => {
    const k = cle(c || texte);
    if (!vus.has(k) && !glossaire[k] && !existe(k)) E(`terme [[${texte}${c ? '|' + c : ''}]]: clef «${k}» absente du glossaire et des éléments`);
    vus.add(k);
    return '';
  });
  for (const [k, g] of Object.entries(glossaire)) {
    if (k !== cle(k)) E(`glossaire: clef «${k}» mal formée (attendu «${cle(k)}»)`);
    if (!g.definition) E(`glossaire: «${k}» sans définition`);
    if (g.voir && !existe(g.voir)) E(`glossaire: «${k}» renvoie à un élément inconnu «${g.voir}»`);
  }
  if (!Object.keys(glossaire).length) A('glossaire vide: balise les termes techniques avec [[…]]');

  // Typographie: pas d'espace avant : ; ! ? » ni après «, «clef», «évènement» (texte seulement, code ignoré)
  const ecarts = [];
  const parcourir = (v, chemin) => {
    if (typeof v === 'string') {
      const t = v.replace(/`[^`]*`/g, 'x');
      const m = t.match(/.{0,18}(?:[ \u00a0\u202f][:;!?\u00bb]|\u00ab[ \u00a0\u202f]|(?<!\p{L})[Cc]lés?(?!\p{L})|[ÉéEe]vénement).{0,12}/u);
      if (m) ecarts.push(`${chemin}: «${m[0].trim()}»`);
    } else if (Array.isArray(v)) v.forEach((x, i) => parcourir(x, `${chemin}[${i}]`));
    else if (v && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) {
        if (k === 'code' || k === 'cles') continue;
        if (k === 'contenu' && (v.type === 'code' || v.type === 'journal')) continue;
        parcourir(x, chemin ? chemin + '.' + k : k);
      }
    }
  };
  parcourir(C, '');
  if (ecarts.length) A(`typographie (${ecarts.length} écart(s): pas d’espace avant : ; ! ? », «clef», «évènement»): ${ecarts.slice(0, 4).join(' | ')}`);
  if (projet) for (const m of liensEntreCartes(C, projet, meta)) A(m);
  return { erreurs, avertissements: avert };
}

/* Liens entre cartes: un élément dont le concept a déjà sa propre carte doit y mener, et réciproquement.
   Cartes connues: les pages de <projet>/cartes (bloc concept-meta) et les meta.json de <projet>/sources. */
const normal = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export function cartesConnues(projet) {
  const cartes = new Map();
  const ajouter = (m, ou) => { if (m?.slug && !cartes.has(m.slug)) cartes.set(m.slug, { slug: m.slug, titre: m.titre, anglais: m.terme_anglais, ou }); };
  const dc = join(projet, 'cartes');
  if (existsSync(dc)) for (const f of readdirSync(dc).filter(n => n.endsWith('.html'))) {
    const b = lire(join(dc, f)).match(/<script type="application\/json" id="concept-meta">([\s\S]*?)<\/script>/);
    try { if (b) ajouter(JSON.parse(b[1]), `cartes/${f}`); } catch { /* bloc illisible: ignoré */ }
  }
  const ds = join(projet, 'sources');
  if (existsSync(ds)) for (const d of readdirSync(ds, { withFileTypes: true }).filter(x => x.isDirectory())) {
    const f = join(ds, d.name, 'meta.json');
    try { if (existsSync(f)) ajouter(JSON.parse(lire(f)), `sources/${d.name}`); } catch { /* ignoré */ }
  }
  return cartes;
}
export function liensEntreCartes(C, projet, meta = null) {
  const msgs = [], slug = meta?.slug || C.slug;
  const memeConcept = (n, k) => n.id === k.slug || (normal(n.titre) && (normal(n.titre) === normal(k.titre) || normal(n.titre) === normal(k.anglais)));
  const cartes = cartesConnues(projet);
  // Sens 1: un élément de cette carte a sa propre carte
  for (const n of C.noeuds || []) for (const k of cartes.values()) {
    if (k.slug === slug || !memeConcept(n, k) || (n.carte || n.id) === k.slug) continue;
    msgs.push(`${n.id}: le concept «${k.titre}» a déjà sa carte (${k.ou}); ajoute à l’élément carte: "${k.slug}" pour y mener`);
  }
  // Sens 2: une autre carte a un élément pour ce concept, sans y mener
  const ds = join(projet, 'sources'), moi = { slug, titre: meta?.titre || C.titre, anglais: meta?.terme_anglais || C.terme_anglais };
  if (existsSync(ds)) for (const d of readdirSync(ds, { withFileTypes: true }).filter(x => x.isDirectory() && x.name !== slug)) {
    const f = join(ds, d.name, 'contenu.js');
    if (!existsSync(f)) continue;
    let A2; try { A2 = new Function(`${lire(f)}\nreturn CONCEPT;`)(); } catch { continue; }
    for (const n of A2?.noeuds || []) if (memeConcept(n, moi) && (n.carte || n.id) !== slug)
      msgs.push(`sources/${d.name}/contenu.js: l’élément «${n.titre}» (${n.id}) parle de ce concept sans y mener; ajoute-lui carte: "${slug}"`);
  }
  return msgs;
}
export function projetDe(source) {
  const s = resolve(source);
  return basename(dirname(s)) === 'sources' ? dirname(dirname(s)) : null;
}

export function rapport({ erreurs, avertissements }, nom = '') {
  for (const m of erreurs) console.error(`  ✗ ${m}`);
  for (const m of avertissements) console.warn(`! ${m}`);
  console.log(`Vérification${nom ? ' de ' + nom : ''}: ${erreurs.length} erreur(s), ${avertissements.length} avertissement(s)`);
  return erreurs.length === 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const source = process.argv[2];
  if (!source) { console.error('Usage: node verifier.mjs <dossier-source>'); process.exit(1); }
  const meta = existsSync(join(source, 'meta.json')) ? JSON.parse(lire(join(source, 'meta.json'))) : null;
  const simulations = existsSync(join(source, 'simulations.js')) ? lire(join(source, 'simulations.js')) : '';
  let C;
  try { C = chargerConcept(source); } catch (e) { console.error('contenu.js illisible:', e.message); process.exit(1); }
  process.exit(rapport(verifier(C, { simulations, meta, projet: projetDe(source) }), source) ? 0 : 1);
}
