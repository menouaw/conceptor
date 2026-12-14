'use strict';
/* ===== Moteur Conceptor =====
   Carte orbitale interactive, indépendante du concept.
   Le concept est décrit par l'objet CONCEPT (voir le modèle de contenu dans SKILL.md).
   Les scènes d'ambiance (dessin du centre) et les plongées (simulations) s'enregistrent dans
   Conceptor.scenes[nom] et Conceptor.simulations[nom]: fonction (hote, api) -> { arreter? }. */
const Conceptor = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const mouvementReduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scenes = {};
  const simulations = {};
  const $ = s => document.querySelector(s);

  const etat = {
    concept: null,
    cam: { x: 0, y: 0, k: 1 },
    noeuds: new Map(),
    selection: null,
    visites: new Set(),
    pauseAmbiance: mouvementReduit,
    pausePlongee: false,
    plongee: null,
    visite: -1,
    defi: null,
    atelier: null,
    modale: null,
    indicesAtelier: true,
    glisse: false,
    etiquettesAnneaux: [],
    titresSecteurs: [],
    rayons: [],
    voisines: {},
    interagi: false,
    echelle: 0,
    filtreDefis: null
  };
  let svg, monde;

  /* ---------- Utilitaires ---------- */
  function el(tag, attrs = {}, parent) {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'texte') n.textContent = v;
      else n.setAttribute(k, v);
    }
    if (parent) parent.append(n);
    return n;
  }
  function h(tag, attrs = {}, ...enfants) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'html') n.innerHTML = v;
      else if (k === 'texte') n.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
      else if (v === true) n.setAttribute(k, '');
      else n.setAttribute(k, v);
    }
    for (const e of enfants.flat()) if (e !== null && e !== undefined && e !== false) n.append(e);
    return n;
  }
  /* replaceChildren écrirait «null»: on écarte les enfants absents */
  const remplir = (n, ...enfants) => n.replaceChildren(...enfants.flat().filter(e => e !== null && e !== undefined && e !== false));
  const echapper = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* Balisage léger: **gras** = notion clef, *italique* = exemple / terme anglais, __souligné__ = piège, `code`,
     [[terme]] ou [[texte|clef]] = terme technique, défini au survol (glossaire du concept ou élément de la carte) */
  const sansAccent = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const cleTerme = s => sansAccent(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const RE_TERME = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
  const sansTermes = s => String(s || '').replace(RE_TERME, '$1');
  function balisage(s) {
    const codes = [];
    let t = echapper(s).replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    t = t.replace(RE_TERME, (_, texte, cle) => '<dfn class="terme" tabindex="0" data-cle="' + cleTerme(cle || texte) + '">' + texte + '</dfn>');
    t = t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/__(.+?)__/g, '<u>$1</u>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>');
    return t.replace(/\u0000(\d+)\u0000/g, (_, i) => '<code>' + codes[i] + '</code>');
  }
  const adoucir = p => (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

  /* ---------- Boucle d'animation ---------- */
  /* Image suivante: requestAnimationFrame, avec une minuterie de secours si le navigateur
     ne fournit plus d'images (page intégrée, volet masqué…). */
  function prochaineImage(cb) {
    let fait = false;
    const go = () => { if (!fait) { fait = true; cb(performance.now()); } };
    requestAnimationFrame(go);
    setTimeout(go, 50);
  }
  const boucles = new Set();
  let dernier = 0;
  function tic(t) {
    const dt = dernier ? Math.min(0.05, (t - dernier) / 1000) : 0;
    dernier = t;
    for (const b of boucles) {
      const enPause = b.type === 'ambiance' ? etat.pauseAmbiance : etat.pausePlongee;
      if (enPause) continue;
      try { b.fn(dt, t); } catch (e) { console.error(e); boucles.delete(b); }
    }
    prochaineImage(tic);
  }
  function boucle(fn, type = 'plongee') {
    const b = { fn, type };
    boucles.add(b);
    return () => boucles.delete(b);
  }
  function animer(duree, fn) {
    return new Promise(res => {
      if (mouvementReduit || duree <= 0) { fn(1); res(); return; }
      const t0 = performance.now();
      const pas = t => {
        const p = Math.min(1, (t - t0) / duree);
        fn(p);
        if (p < 1) prochaineImage(pas); else res();
      };
      prochaineImage(pas);
    });
  }
  /* Fonction p (0..1) -> [x, y] le long d'une ligne brisée */
  function chemin(points) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      seg.push({ a, b, l });
      total += l;
    }
    return p => {
      let d = Math.max(0, Math.min(1, p)) * total;
      for (let i = 0; i < seg.length; i++) {
        const s = seg[i];
        if (d <= s.l || i === seg.length - 1) {
          const r = s.l ? Math.min(1, d / s.l) : 1;
          return [s.a[0] + (s.b[0] - s.a[0]) * r, s.a[1] + (s.b[1] - s.a[1]) * r];
        }
        d -= s.l;
      }
      return points[0];
    };
  }
  /* Gestionnaire de paquets animés (requêtes, réponses) dans un groupe SVG */
  function paquets(parent) {
    const actifs = new Set();
    return {
      envoyer({ points, duree = 1, classe = 'paquet', rayon = 6, etiquette, fin }) {
        const g = el('g', { class: classe }, parent);
        el('circle', { r: rayon }, g);
        if (etiquette) el('text', { x: rayon + 4, y: -rayon - 2, class: 'paquet-etiquette', texte: etiquette }, g);
        const p = { g, f: chemin(points), t: 0, duree, fin };
        const [x, y] = p.f(0);
        g.setAttribute('transform', `translate(${x} ${y})`);
        actifs.add(p);
        return p;
      },
      maj(dt) {
        for (const p of [...actifs]) {
          p.t += dt / p.duree;
          const [x, y] = p.f(p.t);
          p.g.setAttribute('transform', `translate(${x} ${y})`);
          if (p.t >= 1) {
            actifs.delete(p);
            p.g.remove();
            if (p.fin) p.fin();
          }
        }
      },
      vider() { for (const p of actifs) p.g.remove(); actifs.clear(); },
      get nombre() { return actifs.size; }
    };
  }

  /* ---------- Caméra ---------- */
  function taille() {
    const r = svg.getBoundingClientRect();
    return { w: r.width || 1, h: r.height || 1 };
  }
  function appliquerCamera() {
    const { w, h: hh } = taille();
    const { x, y, k } = etat.cam;
    monde.setAttribute('transform', `translate(${w / 2 - x * k} ${hh / 2 - y * k}) scale(${k})`);
    majEchelle();
  }
  /* Lisibilité quand on dézoome: les éléments, les étiquettes d'anneaux et les titres de cadrans grossissent
     pour que leurs titres restent lisibles (≈ 12,5 px à l'écran). */
  const ECHELLE_MAX = 1.8;
  const echellePour = k => Math.min(ECHELLE_MAX, Math.max(1, 12.5 / (19 * k)));
  function majEchelle(k = etat.cam.k) {
    svg.classList.toggle('loin', k < 0.55);
    const s = echellePour(k);
    if (Math.abs(s - etat.echelle) < 0.01) return;
    etat.echelle = s;
    for (const n of etat.noeuds.values()) if (!n.centre) n.g.setAttribute('transform', `translate(${n.x} ${n.y}) scale(${s * (n.taille || 1)})`);
    for (const e of etat.etiquettesAnneaux) e.g.setAttribute('transform', `translate(0 ${-e.r}) scale(${s})`);
    for (const t of etat.titresSecteurs) t.setAttribute('font-size', (26 * s).toFixed(1));
  }
  let volEnCours = 0;
  function volerVers(x, y, k, duree = 750) {
    const id = ++volEnCours;
    const de = { ...etat.cam };
    return animer(duree, p => {
      if (id !== volEnCours) return;
      const e = adoucir(p);
      etat.cam = { x: de.x + (x - de.x) * e, y: de.y + (y - de.y) * e, k: de.k + (k - de.k) * e };
      appliquerCamera();
    });
  }
  /* Emprise de la carte (anneaux, titres de cadrans, centre, éléments) en coordonnées du monde */
  function emprise() {
    const B = ['#couche-anneaux', '#couche-centre', '#couche-noeuds', '#couche-etiquettes'].map(s => $(s).getBBox()).filter(b => b.width);
    const x1 = Math.min(...B.map(b => b.x)), y1 = Math.min(...B.map(b => b.y));
    const x2 = Math.max(...B.map(b => b.x + b.width)), y2 = Math.max(...B.map(b => b.y + b.height));
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  }
  /* Vue d'ensemble: toute la carte, sous la barre d'outils.
     bas: hauteur (px) masquée en bas de l'écran par un bandeau; la carte remonte d'autant. */
  function vueEnsemble(duree, bas = 0) {
    const { w, h: hh } = taille();
    const haut = 76, utile = Math.max(120, hh - bas - haut - 12);
    const cadrer = () => { const b = emprise(); return { b, k: Math.min((w - 48) / b.w, utile / b.h) }; };
    let { k } = cadrer();
    majEchelle(k);            // les éléments grossissent en vue d'ensemble: on recadre avec leur taille finale
    const r = cadrer();
    k = r.k;
    majEchelle();
    const cx = r.b.x + r.b.w / 2, cy = r.b.y + r.b.h / 2;
    const yEcran = haut + utile / 2;
    return volerVers(cx, cy - (yEcran - hh / 2) / k, k, duree);
  }
  /* Vue de départ: la carte entière, aucun élément coupé au bord de l'écran */
  function vueDepart(duree) { return vueEnsemble(duree); }
  function zoomer(facteur, mx, my) {
    const { w, h: hh } = taille();
    if (mx === undefined) { mx = w / 2; my = hh / 2; }
    const { x, y, k } = etat.cam;
    const k2 = Math.min(4, Math.max(0.12, k * facteur));
    const px = x + (mx - w / 2) / k, py = y + (my - hh / 2) / k;
    volEnCours++;
    etat.cam = { x: px - (mx - w / 2) / k2, y: py - (my - hh / 2) / k2, k: k2 };
    appliquerCamera();
  }
  function zoomPour(n) {
    const { w, h: hh } = taille();
    if (n.centre) return Math.min(1.4, Math.min(w / (n.demiL * 2 + 140), hh / (n.demiH * 2 + 160)));
    return Math.min(1.35, Math.max(0.7, Math.min(w, hh) / 620));
  }
  function installerZones() {
    $('#couche-zones').addEventListener('click', e => {
      const z = e.target.closest('[data-zone]');
      if (!z) return;
      e.stopPropagation();
      cliquerZone(z);
    });
  }
  function installerDeplacement() {
    let appui = null;
    svg.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      appui = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: etat.cam.x, cy: etat.cam.y, glisse: false };
      etat.glisse = false;
    });
    svg.addEventListener('pointermove', e => {
      if (!appui || e.pointerId !== appui.id) return;
      const dx = e.clientX - appui.x, dy = e.clientY - appui.y;
      if (!appui.glisse && Math.hypot(dx, dy) > 5) {
        appui.glisse = true;
        etat.glisse = true;
        volEnCours++;
        svg.setPointerCapture(e.pointerId);
        svg.classList.add('glisse');
      }
      if (appui.glisse) {
        etat.cam.x = appui.cx - dx / etat.cam.k;
        etat.cam.y = appui.cy - dy / etat.cam.k;
        appliquerCamera();
      }
    });
    const fin = e => {
      if (appui && e.pointerId === appui.id) { appui = null; svg.classList.remove('glisse'); }
    };
    svg.addEventListener('pointerup', fin);
    svg.addEventListener('pointercancel', fin);
    svg.addEventListener('wheel', e => {
      e.preventDefault();
      const r = svg.getBoundingClientRect();
      zoomer(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });
    svg.addEventListener('click', e => {
      if (etat.glisse) return;
      if (!e.target.closest('.noeud') && etat.visite < 0) deselectionner();
    });
  }

  /* ---------- Dessin de la carte ---------- */
  function bord(n, vx, vy) {
    const t = Math.min(n.demiL / Math.max(Math.abs(vx), 1e-6), n.demiH / Math.max(Math.abs(vy), 1e-6));
    return [n.x + vx * t, n.y + vy * t];
  }
  function rendreActivable(g, id, titre) {
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', `${titre}: afficher les explications`);
    const activer = () => (etat.defi ? cliquerDefi(id) : selectionner(id));
    g.addEventListener('click', e => {
      e.stopPropagation();
      if (etat.glisse) return;
      activer();
    });
    g.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activer(); }
    });
  }
  /* Icône au trait insérée dans la carte (SVG imbriqué) */
  function iconeSVG(nom, x, y, taille, parent) {
    const s = el('svg', { x, y, width: taille, height: taille, viewBox: '0 0 24 24', class: 'ic-svg', 'aria-hidden': 'true' }, parent);
    s.innerHTML = (typeof ICONES !== 'undefined' && ICONES[nom]) || '';
    return s;
  }
  /* Taille d'un élément selon son importance pour comprendre le concept principal:
     1 indispensable, 2 utile, 3 secondaire (par défaut: le rang de son anneau) */
  const TAILLE_IMPORTANCE = { 1: 1, 2: 0.85, 3: 0.72 };
  const importanceDe = (n, ia) => [1, 2, 3].includes(n.importance) ? n.importance : Math.min(3, ia + 1);
  /* Rayons des anneaux (demi-hauteur de l'ellipse): au moins celui conseillé, puis agrandis jusqu'à ce
     qu'aucun élément ne chevauche un voisin, le centre, un élément d'un anneau intérieur ou un nom d'anneau.
     F: place prévue pour le grossissement maximal des titres en vue d'ensemble (aucun chevauchement à aucun zoom). */
  const RAYONS_MIN = [430, 660, 890], MARGE = 14;
  const F = ECHELLE_MAX;
  const chevauche = (a, b) => Math.abs(a.x - b.x) < a.l + b.l + MARGE && Math.abs(a.y - b.y) < a.h + b.h + MARGE;
  function calculerRayons(C, items, centre) {
    const R = [], fixes = [{ x: 0, y: 0, l: centre.l, h: centre.h }];
    C.anneaux.forEach((a, i) => {
      const ici = items.filter(it => it.anneau === i);
      const poser = r => ici.map(it => { const [x, y] = pointEllipse(r, it.angle); return { x, y, l: it.l * F, h: it.h * F }; });
      let r = Math.max(a.rayon || 0, RAYONS_MIN[i] || 0, i ? R[i - 1] + 190 : 0), P = poser(r);
      const conflit = () => P.some((p, j) => fixes.some(q => chevauche(p, q)) || P.some((q, m) => m > j && chevauche(p, q)));
      while (conflit() && r < 4000) { r += 15; P = poser(r); }
      R[i] = r;
      fixes.push(...P);
    });
    return R;
  }
  /* Arc d'ellipse pour un texte qui suit l'arrondi, toujours lisible (jamais à l'envers) */
  function arcTitre(R, c, delta) {
    const haut = Math.sin(c * Math.PI / 180) < 0;
    const [a, b] = haut ? [c - delta, c + delta] : [c + delta, c - delta];
    const p1 = pointEllipse(R, a), p2 = pointEllipse(R, b);
    return `M${p1[0].toFixed(1)},${p1[1].toFixed(1)} A${(R * ELLIPSE).toFixed(1)},${R.toFixed(1)} 0 0 ${haut ? 1 : 0} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  /* Angle du titre d'un cadran: au plus près du haut ou du bas (là où l'arc est presque horizontal), sans toucher les frontières */
  function angleTitre([d, f], marge) {
    if (f - d <= 2 * marge) return (d + f) / 2;
    let meilleur = null;
    for (const cible of [-90, 270, 90, 450]) {   // le haut d'abord: à égalité, le titre monte
      const c = Math.min(f - marge, Math.max(d + marge, cible));
      if (!meilleur || Math.abs(c - cible) < meilleur.ecart) meilleur = { c, ecart: Math.abs(c - cible) };
    }
    return meilleur.c;
  }
  function dessiner() {
    const C = etat.concept, S = C.secteurs || [];
    const cAnneaux = $('#couche-anneaux'), cLiens = $('#couche-liens'), cCentre = $('#couche-centre'), cNoeuds = $('#couche-noeuds'), cZones = $('#couche-zones');
    const gTeintes = el('g', { class: 'teintes' }, cAnneaux), gEllipses = el('g', {}, cAnneaux), gFrontieres = el('g', { class: 'frontieres' }, cAnneaux), gTitres = el('g', { class: 'titres-secteurs' }, cAnneaux);
    const place = placerElements(C);
    const items = [];

    // Noms d'anneaux: une pastille avec l'icône; le nom se déplie au survol ou au clavier (au-dessus des éléments)
    const cEtiquettes = $('#couche-etiquettes');
    const etiquettes = C.anneaux.map((a, i) => {
      const g = el('g', { class: `anneau-etiquette anneau-${i + 1}` + (a.icone ? '' : ' sans-icone'), tabindex: 0, role: 'img', 'aria-label': 'Anneau ' + a.nom }, cEtiquettes);
      const D = 40, r = D / 2;
      const long = el('rect', { class: 'etq-long', y: -r, height: D, rx: r }, g);
      el('rect', { class: 'etq-rond', x: -r, y: -r, width: D, height: D, rx: r }, g);
      const t = el('text', { x: a.icone ? r + 6 : 0, y: 6, texte: a.nom }, g);
      const lt = t.getComputedTextLength();
      if (a.icone) {
        iconeSVG(a.icone, -11, -11, 22, g);
        long.setAttribute('x', -r); long.setAttribute('width', D + 6 + lt + 18);
      } else {
        t.setAttribute('text-anchor', 'middle');
        long.setAttribute('x', -lt / 2 - 18); long.setAttribute('width', lt + 36);
      }
      items.push({ anneau: i, angle: -90, l: a.icone ? r : lt / 2 + 18, h: r });
      return g;
    });

    // Centre: la figure principale, dessinée par une scène
    const ce = C.centre;
    const L = ce.largeur || 580, H = ce.hauteur || 350;
    const gc = el('g', { class: 'noeud noeud-centre', 'data-id': ce.id }, cCentre);
    el('rect', { class: 'centre-fond', x: -L / 2, y: -H / 2, width: L, height: H, rx: 28 }, gc);
    rendreActivable(gc, ce.id, ce.titre);
    const centre = { donnees: ce, g: gc, x: 0, y: 0, demiL: L / 2 + 6, demiH: H / 2 + 6, l0: L / 2 + 6, h0: H / 2 + 6, centre: true, rang: 0, place: {} };
    etat.noeuds.set(ce.id, centre);
    if (ce.scene && scenes[ce.scene]) {
      try { scenes[ce.scene](el('g', { class: 'scene' }, gc), api); } catch (e) { console.error(e); }
    }

    // Éléments: dessinés, mesurés, puis placés sur leur anneau
    const aPlacer = [];
    for (const n of C.noeuds) {
      const ia = C.anneaux.findIndex(a => a.id === n.anneau);
      if (ia < 0) { console.warn('Anneau inconnu pour', n.id); continue; }
      const g = el('g', { class: `noeud anneau-${ia + 1}`, 'data-id': n.id }, cNoeuds);
      const fond = el('rect', { class: 'noeud-fond' }, g);
      const t1 = el('text', { class: 'noeud-titre', y: n.sous ? -3 : 6, texte: n.titre }, g);
      const t2 = n.sous ? el('text', { class: 'noeud-sous', y: 17, texte: n.sous }, g) : null;
      const lt = Math.max(t1.getComputedTextLength(), t2 ? t2.getComputedTextLength() : 0);
      const haut = n.sous ? 62 : 48;
      const pastille = n.icone ? haut - 16 : 0;
      const larg = lt + 46 + (n.icone ? pastille + 10 : 0);
      // Texte centré dans la place laissée à droite de l'icône
      const xTexte = (n.icone ? pastille + 10 : 0) / 2;
      t1.setAttribute('x', xTexte);
      if (t2) t2.setAttribute('x', xTexte);
      fond.setAttribute('x', -larg / 2); fond.setAttribute('y', -haut / 2);
      fond.setAttribute('width', larg); fond.setAttribute('height', haut); fond.setAttribute('rx', haut / 2);
      if (n.icone) {
        const cx = -larg / 2 + 8 + pastille / 2;
        el('circle', { class: 'noeud-pastille', cx, cy: 0, r: pastille / 2 }, g);
        iconeSVG(n.icone, cx - 11, -11, 22, g);
      }
      rendreActivable(g, n.id, n.titre);
      const p = place[n.id], t = TAILLE_IMPORTANCE[importanceDe(n, ia)];
      g.classList.add('importance-' + importanceDe(n, ia));
      items.push({ anneau: ia, angle: p.angle, l: (larg / 2 + 4) * t, h: (haut / 2 + 4) * t });
      aPlacer.push({ n, g, ia, p, larg, haut, t });
    }

    const R = calculerRayons(C, items, { l: L / 2 + 6, h: H / 2 + 6 });
    const Rext = R[R.length - 1] || 900;
    etat.rayons = R;
    C.anneaux.forEach((a, i) => {
      el('ellipse', { rx: R[i] * ELLIPSE, ry: R[i], class: `anneau anneau-${i + 1}` }, gEllipses);
      etiquettes[i].setAttribute('transform', `translate(0 ${-R[i]})`);
      etat.etiquettesAnneaux.push({ g: etiquettes[i], r: R[i] });
    });
    // Teintes très légères: une bande par anneau (centrée sur lui), une part par cadran; elles se mélangent où elles se croisent
    // Bord extérieur serré (110) pour ne pas agrandir la carte au-delà de ses éléments
    const bords = R.map((r, i) => [i ? (R[i - 1] + r) / 2 : r - Math.min(110, ((R[1] ?? r + 200) - r) / 2), i < R.length - 1 ? (r + R[i + 1]) / 2 : r + Math.min(110, (r - (R[i - 1] ?? r - 200)) / 2)]);
    const ellipseD = r => `M${-r * ELLIPSE},0 A${r * ELLIPSE},${r} 0 1 0 ${r * ELLIPSE},0 A${r * ELLIPSE},${r} 0 1 0 ${-r * ELLIPSE},0 Z`;
    bords.forEach(([dedans, dehors], i) => el('path', { class: `teinte-anneau anneau-${i + 1}`, d: ellipseD(dehors) + ' ' + ellipseD(Math.max(1, dedans)), 'fill-rule': 'evenodd' }, gTeintes));
    etat.rayonTeinte = bords.length ? bords[bords.length - 1][1] : Rext;
    for (const { n, g, ia, p, larg, haut, t } of aPlacer) {
      const [x, y] = pointEllipse(R[ia], p.angle);
      g.setAttribute('transform', `translate(${x} ${y}) scale(${t})`);
      // demiL/demiH: emprise dans le monde; l0/h0: dans le repère de l'élément (avant réduction)
      etat.noeuds.set(n.id, { donnees: n, g, x, y, taille: t, demiL: (larg / 2 + 4) * t, demiH: (haut / 2 + 4) * t, l0: larg / 2 + 4, h0: haut / 2 + 4, rang: ia + 1, place: p });
    }

    // Cadrans: frontières, titres sur l'arrondi extérieur, zones cliquables (défi «classer»)
    if (S.length >= 2) {
      const B = bornesSecteurs(S.length);
      const Rzone = etat.rayonTeinte + 30;
      B.forEach(([d], i) => {
        const [ux, uy] = pointEllipse(1, d), u = Math.hypot(ux, uy);
        const p1 = bord(centre, ux / u, uy / u), p2 = pointEllipse(Rext + 120, d);
        el('line', { class: 'frontiere', x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1] }, gFrontieres);
        const avant = S[(i - 1 + S.length) % S.length].id, apres = S[i].id;
        const z = el('line', { class: 'zone-clic zone-frontiere', 'data-zone': 'f:' + [avant, apres].sort().join('|'), x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1] }, cZones);
        z.dataset.nom = S.length === 2 ? 'la frontière' : `la frontière entre «${S[(i - 1 + S.length) % S.length].nom}» et «${S[i].nom}»`;
      });
      const zones = el('g', {}, cZones);
      cZones.insertBefore(zones, cZones.firstChild);
      etat.titresSecteurs = [];
      S.forEach((s, i) => {
        const [d, f] = B[i];
        const p1 = pointEllipse(Rzone, d), p2 = pointEllipse(Rzone, f);
        const Rt0 = etat.rayonTeinte, q1 = pointEllipse(Rt0, d), q2 = pointEllipse(Rt0, f);
        el('path', { class: `teinte-secteur secteur-${i + 1}`, d: `M0,0 L${q1[0]},${q1[1]} A${Rt0 * ELLIPSE},${Rt0} 0 ${f - d > 180 ? 1 : 0} 1 ${q2[0]},${q2[1]} Z` }, gTeintes);
        const z = el('path', { class: 'zone-clic zone-secteur', 'data-zone': s.id, d: `M0,0 L${p1[0]},${p1[1]} A${Rzone * ELLIPSE},${Rzone} 0 ${f - d > 180 ? 1 : 0} 1 ${p2[0]},${p2[1]} Z` }, zones);
        z.dataset.nom = '«' + s.nom + '»';
        const Rt = Rext + 92;
        const longueur = s.nom.length * 26 * 0.56 * 1.8;
        const marge = (longueur / 2 + 60) / (Rt * ELLIPSE) * 180 / Math.PI;
        const c = angleTitre([d, f], marge);
        const bas = Math.sin(c * Math.PI / 180) > 0;
        const delta = Math.min(85, (longueur / 2 + 80) / (Rt * ELLIPSE) * 180 / Math.PI);
        const chemin = el('path', { id: 'arc-secteur-' + i, d: arcTitre(bas ? Rt + 50 : Rt, c, delta), fill: 'none' }, gTitres);
        const t = el('text', { class: `titre-secteur secteur-${i + 1}`, 'font-size': 26 }, gTitres);
        const tp = el('textPath', { href: '#' + chemin.id, startOffset: '50%' }, t);
        tp.textContent = s.nom;
        etat.titresSecteurs.push(t);
      });
    }

    for (const l of C.liens) {
      const a = etat.noeuds.get(l.de), b = etat.noeuds.get(l.vers);
      if (!a || !b) { console.warn('Lien vers un élément inconnu', l); continue; }
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      const ux = dx / d, uy = dy / d;
      const p1 = bord(a, ux, uy), p2 = bord(b, -ux, -uy);
      const c = l.courbe ?? 24;
      const m = [(p1[0] + p2[0]) / 2 - uy * c, (p1[1] + p2[1]) / 2 + ux * c];
      const type = l.type || 'simple';
      const g = el('g', { class: `lien lien-${type}`, 'data-de': l.de, 'data-vers': l.vers }, cLiens);
      el('path', {
        d: `M${p1[0]},${p1[1]} Q${m[0]},${m[1]} ${p2[0]},${p2[1]}`,
        'marker-end': type === 'flux' ? 'url(#fleche)' : type === 'oppose' ? 'url(#fleche-oppose)' : null,
        'marker-start': type === 'oppose' ? 'url(#fleche-oppose)' : null
      }, g);
      if (l.texte) {
        const mx = (p1[0] + 2 * m[0] + p2[0]) / 4, my = (p1[1] + 2 * m[1] + p2[1]) / 4;
        const ge = el('g', { class: 'lien-etiquette', transform: `translate(${mx} ${my})` }, g);
        const t = el('text', { y: 4, texte: l.texte }, ge);
        const bb = t.getBBox();
        ge.insertBefore(el('rect', { x: bb.x - 5, y: bb.y - 2, width: bb.width + 10, height: bb.height + 4, rx: 6 }), t);
      }
    }
    // Libellés des liens: seulement au survol ou à la sélection d'un élément
    for (const [id, n] of etat.noeuds) {
      const liens = () => svg.querySelectorAll(`.lien[data-de="${id}"], .lien[data-vers="${id}"]`);
      n.g.addEventListener('pointerenter', () => liens().forEach(l => l.classList.add('survole')));
      n.g.addEventListener('pointerleave', () => liens().forEach(l => l.classList.remove('survole')));
    }
  }

  /* ---------- Sélection et panneau ---------- */
  /* Largeur du panneau: réglable en tirant son bord gauche (ou au clavier), gardée d'une carte à l'autre */
  const CLE_LARGEUR = 'conceptor:largeur-panneau';
  const bornerLargeur = l => Math.round(Math.min(Math.max(l, 340), Math.max(340, Math.min(1000, innerWidth * 0.7))));
  function largeurPanneau(l, garder = true) {
    const app = $('#app'), p = $('#panneau-poignee');
    if (l == null) { app.style.removeProperty('--l-panneau'); p.removeAttribute('aria-valuenow'); if (garder) try { localStorage.removeItem(CLE_LARGEUR); } catch { /* stockage indisponible */ } return; }
    l = bornerLargeur(l);
    app.style.setProperty('--l-panneau', l + 'px');
    p.setAttribute('aria-valuenow', l);
    if (garder) try { localStorage.setItem(CLE_LARGEUR, String(l)); } catch { /* stockage indisponible */ }
  }
  function poigneePanneau() {
    const p = $('#panneau-poignee');
    try { const l = Number(localStorage.getItem(CLE_LARGEUR)); if (l) largeurPanneau(l, false); } catch { /* stockage indisponible */ }
    p.addEventListener('pointerdown', ev => {
      ev.preventDefault(); p.setPointerCapture(ev.pointerId); document.body.classList.add('redimension');
      const bouger = e => largeurPanneau(innerWidth - e.clientX, false);
      const finir = e => { p.removeEventListener('pointermove', bouger); p.removeEventListener('pointerup', finir); document.body.classList.remove('redimension'); largeurPanneau(innerWidth - e.clientX); };
      p.addEventListener('pointermove', bouger); p.addEventListener('pointerup', finir);
    });
    p.addEventListener('dblclick', () => largeurPanneau(null));
    p.addEventListener('keydown', e => {
      const actuelle = $('#panneau').getBoundingClientRect().width, pas = e.shiftKey ? 80 : 20;
      if (e.key === 'ArrowLeft') largeurPanneau(actuelle + pas);
      else if (e.key === 'ArrowRight') largeurPanneau(actuelle - pas);
      else if (e.key === 'Home') largeurPanneau(null);
      else return;
      e.preventDefault();
    });
  }
  function ouvrirPanneau() { $('#panneau').hidden = false; $('#app').classList.add('panneau-ouvert'); }
  function fermerPanneau() { pleinePage(false); $('#panneau').hidden = true; $('#app').classList.remove('panneau-ouvert'); }
  /* Pleine page: le panneau de l'élément occupe tout l'écran, en grand, pour le lire de loin (projection) */
  function pleinePage(actif = !$('#app').classList.contains('panneau-plein')) {
    if (actif && $('#panneau').hidden) return;
    $('#app').classList.toggle('panneau-plein', actif);
    const b = $('#panneau-pleine');
    b.setAttribute('aria-pressed', String(actif));
    poserIcone(b, 'plein-ecran', actif ? 'Revenir à la carte' : 'Pleine page');
  }
  function selectionner(id, { voler = true, onglet = 'comprendre' } = {}) {
    const n = etat.noeuds.get(id);
    if (!n) return;
    etat.interagi = true;
    etat.selection = id;
    svg.classList.add('focus-actif');
    for (const [nid, m] of etat.noeuds) { m.g.classList.toggle('choisi', nid === id); m.g.classList.remove('relie'); }
    for (const l of svg.querySelectorAll('.lien')) {
      const r = l.dataset.de === id || l.dataset.vers === id;
      l.classList.toggle('relie', r);
      if (r) etat.noeuds.get(l.dataset.de === id ? l.dataset.vers : l.dataset.de)?.g.classList.add('relie');
    }
    marquerVisite(id);
    remplirPanneau(n, onglet);
    ouvrirPanneau();
    if (voler) volerVers(n.x, n.y, zoomPour(n));
  }
  function deselectionner() {
    etat.selection = null;
    svg.classList.remove('focus-actif');
    for (const m of etat.noeuds.values()) m.g.classList.remove('choisi', 'relie');
    for (const l of svg.querySelectorAll('.lien')) l.classList.remove('relie');
    fermerPanneau();
  }
  /* «côté serveurs», «sur la frontière»: le cadran d'un élément, en minuscule sauf sigle */
  function lieuSecteur(p) {
    const S = etat.concept.secteurs || [];
    if (!p || S.length < 2) return '';
    if (p.frontiere) return 'sur la frontière';
    const nom = S[p.secteur]?.nom || '';
    return /^.\p{Ll}/u.test(nom) ? nom.charAt(0).toLowerCase() + nom.slice(1) : nom;
  }
  function remplirPanneau(n, onglet) {
    const d = n.donnees;
    const anneau = etat.concept.anneaux.find(a => a.id === d.anneau);
    const p = $('#panneau');
    p.style.setProperty('--c', n.rang ? `var(--anneau-${n.rang})` : 'var(--accent)');
    p.style.setProperty('--c-clair', n.rang ? `var(--anneau-${n.rang}-clair)` : 'var(--accent-clair)');
    $('#panneau-icone').innerHTML = iconeHTML(d.icone || (anneau && anneau.icone) || 'livre');
    $('#panneau-surtitre').textContent = n.centre ? 'Au centre' : [anneau ? anneau.nom : '', lieuSecteur(n.place)].filter(Boolean).join(', ');
    $('#panneau-titre').textContent = d.titre;
    $('#panneau-anglais').innerHTML = d.anglais ? `(<em>${echapper(d.anglais)}</em>)` : '';
    remplir($('#onglet-comprendre'),
      ...[].concat(d.definition || []).map(p => h('p', { html: balisage(p) })),
      d.allegorie ? h('div', { class: 'allegorie' },
        h('span', { class: 'allegorie-titre', html: iconeHTML('ampoule') + '<span class="visuellement-cache">Pour se le représenter</span>' }),
        h('p', { html: balisage(d.allegorie) })) : null
    );
    const ex = d.exemple || {};
    remplir($('#onglet-exemple'),
      ...[].concat(ex.texte || []).map(p => h('p', { html: balisage(p) })),
      ex.code ? h('pre', {}, h('code', { texte: ex.code })) : null
    );
    $('#onglet-pieges').replaceChildren(h('ul', { class: 'pieges' }, ...(d.pieges || []).map(t => h('li', { html: iconeHTML('alerte', 'piege-ic') + balisage(t) }))));
    $('#onglet-tester').replaceChildren(d.qcm ? rendreQCM(d.qcm) : h('p', { texte: 'Pas de question pour cet élément.' }));
    $('#btn-plonger').hidden = !d.plongee;
    const voisine = etat.voisines[d.id];
    $('#lien-voisine').hidden = !voisine;
    if (voisine) $('#lien-voisine').href = encodeURIComponent(voisine) + '.html';
    choisirOnglet(onglet);
    $('.onglets-corps').scrollTop = 0;
  }
  function choisirOnglet(nom) {
    for (const b of document.querySelectorAll('#onglets [role="tab"]')) {
      const actif = b.dataset.onglet === nom;
      b.setAttribute('aria-selected', String(actif));
      b.tabIndex = actif ? 0 : -1;
      document.getElementById(b.getAttribute('aria-controls')).hidden = !actif;
    }
  }

  /* ---------- Questions ---------- */
  let compteurQ = 0;
  const lettres = 'ABCDE';
  function formatLettres(b) {
    const L = [...b].sort((x, y) => x - y).map(i => lettres[i]);
    return L.length === 1 ? L[0] : L.slice(0, -1).join(', ') + ' et ' + L[L.length - 1];
  }
  function rendreQCM(q) {
    const id = 'q' + (++compteurQ);
    const fs = h('fieldset', { class: 'qcm' }, h('legend', { html: balisage(q.question) }));
    const cases = q.choix.map((c, i) => {
      const inp = h('input', { type: 'checkbox', id: `${id}-${i}`, value: String(i) });
      fs.append(h('label', { for: `${id}-${i}`, class: 'qcm-choix' }, inp, h('span', { class: 'lettre', texte: lettres[i] + '.' }), h('span', { html: balisage(c) })));
      return inp;
    });
    const retour = h('div', { class: 'qcm-retour', role: 'status' });
    const recommencer = h('button', { type: 'button', class: 'bouton secondaire', texte: 'Recommencer', hidden: true });
    const valider = h('button', { type: 'button', class: 'bouton', texte: 'Valider' });
    valider.addEventListener('click', () => {
      const coches = cases.filter(c => c.checked).map(c => +c.value);
      if (!coches.length) { retour.textContent = 'Coche au moins une réponse (il peut y en avoir plusieurs).'; return; }
      const bonnes = new Set(q.bonnes);
      const juste = coches.length === bonnes.size && coches.every(c => bonnes.has(c));
      cases.forEach((c, i) => {
        const lab = c.closest('label');
        lab.classList.toggle('est-bonne', bonnes.has(i));
        lab.classList.toggle('est-fausse', c.checked && !bonnes.has(i));
        c.disabled = true;
      });
      retour.innerHTML = `<p class="${juste ? 'juste' : 'faux'}">${juste ? 'Exact.' : 'Pas tout à fait.'} Réponse: ${formatLettres(q.bonnes)}</p><p>${balisage(q.explication)}</p>`;
      valider.hidden = true;
      recommencer.hidden = false;
    });
    recommencer.addEventListener('click', () => {
      cases.forEach(c => { c.checked = false; c.disabled = false; c.closest('label').classList.remove('est-bonne', 'est-fausse'); });
      retour.replaceChildren();
      valider.hidden = false;
      recommencer.hidden = true;
    });
    fs.append(h('div', { class: 'qcm-actions' }, valider, recommencer), retour);
    return fs;
  }
  /* ---------- Défis sur la carte ----------
     designer: une description, on clique l'élément qui correspond;
     enchainer: on clique, dans l'ordre, les éléments d'un enchaînement;
     hypothese: une hypothèse, on sélectionne les éléments mis en échec (ou concernés), puis on valide. */
  const TYPES_DEFI = {
    designer: { icone: 'doigt', nom: 'Désigne l’élément' },
    enchainer: { icone: 'etapes', nom: 'Clique les étapes dans l’ordre' },
    hypothese: { icone: 'fiole', nom: 'Hypothèse: sélectionne puis valide' },
    classer: { icone: 'secteur', nom: 'Range l’élément dans son cadran' }
  };
  const tousLesDefis = () => { const E = etat.concept.entrainement; return Array.isArray(E) ? E : (E?.defis || []); };
  /* Éléments qu'un défi met en jeu (sa réponse, ou l'élément à classer) */
  const elementsDuDefi = q => [].concat(q.reponse ?? [], q.element ?? []);
  /* Défis joués: tous, ou ceux qui touchent les éléments demandés par une trame de formation */
  const listeDefis = () => {
    const L = tousLesDefis(), F = etat.filtreDefis;
    if (!F) return L;
    const choisis = L.filter(q => elementsDuDefi(q).some(id => F.has(id)));
    return choisis.length ? choisis : L;
  };
  const attendus = q => [].concat(q.reponse);
  /* Défi «classer»: zone attendue (identifiant du cadran, ou «f:a|b» pour une frontière) */
  function zoneAttendue(q) {
    const sec = [].concat(etat.noeuds.get(q.element)?.donnees.secteur || []);
    return sec.length === 2 ? 'f:' + sec.slice().sort().join('|') : sec[0];
  }
  function liensDe(id) { return svg.querySelectorAll(`.lien[data-de="${id}"], .lien[data-vers="${id}"]`); }
  /* Défi «classer»: l'élément, les autres éléments de son anneau et tous les liens sont masqués
     (sinon la place laissée vide trahirait le cadran); on les révèle à la réponse. */
  function cacherElement(id, cacher) {
    if (!cacher) { for (const e of svg.querySelectorAll('.cache-classer')) e.classList.remove('cache-classer'); return; }
    const rang = etat.noeuds.get(id)?.rang;
    for (const n of etat.noeuds.values()) if (rang && n.rang === rang) n.g.classList.add('cache-classer');
    svg.querySelectorAll('.lien').forEach(l => l.classList.add('cache-classer'));
  }
  function cliquerZone(z) {
    const D = etat.defi;
    if (!D || D.fini || etat.glisse) return;
    const q = listeDefis()[D.i];
    if (q.type !== 'classer') return;
    if (z.dataset.zone === zoneAttendue(q)) {
      z.classList.add('zone-juste');
      cacherElement(q.element, false);
      etat.noeuds.get(q.element)?.g.classList.add('defi-juste');
      conclure(true);
    } else {
      D.erreurs++;
      z.classList.remove('zone-faux'); void z.getBBox(); z.classList.add('zone-faux');
      direDefi('Ce n’est pas ' + echapper(z.dataset.nom || '') + '.', 'faux');
    }
  }
  const titreDe = id => etat.noeuds.get(id)?.donnees.titre || id;
  function poserIcone(e, nom, libelle) {
    e.innerHTML = iconeHTML(nom);
    if (libelle) { e.setAttribute('aria-label', libelle); e.dataset.bulle = libelle; }
  }
  function demarrerDefis(filtre = null) {
    etat.filtreDefis = filtre?.size ? filtre : null;
    if (!listeDefis().length) return;
    quitterVisite(); sortirPlongee(false); deselectionner(); fermerModale(false);
    etat.defi = { i: 0, resultats: [] };
    svg.classList.add('en-defi');
    $('#defi').hidden = false;
    afficherDefi();
    vueEnsemble(undefined, $('#defi').offsetHeight + 30);
  }
  function afficherDefi() {
    const D = etat.defi, L = listeDefis(), q = L[D.i];
    nettoyerMarques();
    Object.assign(D, { choix: [], erreurs: 0, indices: 0, fini: false, bilan: false });
    const t = TYPES_DEFI[q.type] || TYPES_DEFI.designer;
    poserIcone($('#defi-type'), t.icone, t.nom);
    $('#defi-compteur').textContent = (D.i + 1) + ' / ' + L.length;
    majScore();
    const classer = q.type === 'classer';
    svg.classList.toggle('en-classer', classer);
    if (classer) cacherElement(q.element, true);
    $('#defi-consigne').innerHTML = balisage(q.consigne || ('Où se range «' + titreDe(q.element) + '»? Clique son cadran, ou la frontière s’il relève des deux côtés.'));
    $('#defi-indices').replaceChildren();
    $('#defi-retour').replaceChildren();
    $('#defi-suite').replaceChildren();
    $('#defi-suite').hidden = q.type !== 'enchainer';
    $('#defi-valider').hidden = q.type !== 'hypothese';
    $('#defi-indice').hidden = !q.indices?.length;
    $('#defi-indice').disabled = false;
    $('#defi-passer').hidden = false;
    $('#defi-suivant').hidden = true;
  }
  function direDefi(html, classe = '') { $('#defi-retour').innerHTML = '<p class="' + classe + '">' + html + '</p>'; }
  function cliquerDefi(id) {
    const D = etat.defi;
    if (!D || D.fini) return;
    const q = listeDefis()[D.i], n = etat.noeuds.get(id), att = attendus(q);
    if (q.type === 'hypothese') {
      const k = D.choix.indexOf(id);
      if (k >= 0) D.choix.splice(k, 1); else D.choix.push(id);
      n.g.classList.toggle('defi-choisi', k < 0);
      $('#defi-retour').replaceChildren();
      return;
    }
    if (q.type === 'enchainer') {
      if (D.choix.includes(id)) return;
      if (id === att[D.choix.length]) {
        D.choix.push(id);
        n.g.classList.remove('defi-faux');
        n.g.classList.add('defi-juste');
        ajouterRang(n, D.choix.length);
        $('#defi-suite').append(h('li', { texte: titreDe(id) }));
        $('#defi-retour').replaceChildren();
        if (D.choix.length === att.length) conclure(true);
      } else {
        D.erreurs++;
        signalerFaux(n);
        direDefi('«' + echapper(titreDe(id)) + '» n’est pas l’étape suivante.', 'faux');
      }
      return;
    }
    if (att.includes(id)) { n.g.classList.remove('defi-faux'); n.g.classList.add('defi-juste'); conclure(true); }
    else { D.erreurs++; signalerFaux(n); direDefi('Ce n’est pas «' + echapper(titreDe(id)) + '».', 'faux'); }
  }
  function validerHypothese() {
    const D = etat.defi, q = listeDefis()[D.i];
    if (!D.choix.length) { direDefi('Sélectionne au moins un élément sur la carte (il peut y en avoir plusieurs).'); return; }
    const att = new Set(attendus(q));
    const juste = D.choix.length === att.size && D.choix.every(c => att.has(c));
    for (const id of D.choix) etat.noeuds.get(id).g.classList.add(att.has(id) ? 'defi-juste' : 'defi-faux-fixe');
    for (const id of att) if (!D.choix.includes(id)) etat.noeuds.get(id)?.g.classList.add('defi-oublie');
    if (!juste) D.erreurs++;
    conclure(juste);
  }
  function conclure(reussi, revele = false) {
    const D = etat.defi, L = listeDefis(), q = L[D.i];
    D.fini = true;
    if (q.type === 'classer') cacherElement(q.element, false);
    const premier = reussi && !D.erreurs && !D.indices;
    D.resultats[D.i] = premier;
    let verdict;
    if (premier) verdict = 'Exact, du premier coup.';
    else if (reussi) verdict = 'Trouvé' + (D.erreurs ? ', après ' + D.erreurs + ' erreur' + (D.erreurs > 1 ? 's' : '') : '') + (D.indices ? ', avec ' + D.indices + ' indice' + (D.indices > 1 ? 's' : '') : '') + '.';
    else if (revele) verdict = 'Voici la réponse.';
    else verdict = 'Pas tout à fait: en vert la bonne réponse, en rouge l’erreur, en pointillés l’oubli.';
    $('#defi-retour').innerHTML = '<p class="' + (premier ? 'juste' : reussi ? 'moyen' : 'faux') + '">' + verdict + '</p>' + (q.explication ? '<p>' + balisage(q.explication) + '</p>' : '');
    $('#defi-valider').hidden = true;
    $('#defi-passer').hidden = true;
    $('#defi-indice').hidden = true;
    const dernier = D.i === L.length - 1;
    poserIcone($('#defi-suivant'), dernier ? 'trophee' : 'suivant', dernier ? 'Voir le bilan' : 'Défi suivant');
    $('#defi-suivant').hidden = false;
    $('#defi-suivant').focus();
    majScore();
  }
  function revelerDefi() {
    const D = etat.defi, q = listeDefis()[D.i];
    nettoyerMarques();
    if (q.type === 'classer') {
      cacherElement(q.element, false);
      etat.noeuds.get(q.element)?.g.classList.add('defi-juste');
      svg.querySelector(`.zone-clic[data-zone="${zoneAttendue(q)}"]`)?.classList.add('zone-juste');
      D.erreurs++;
      conclure(false, true);
      return;
    }
    attendus(q).forEach((id, i) => {
      const n = etat.noeuds.get(id);
      if (!n) return;
      n.g.classList.add('defi-juste');
      if (q.type === 'enchainer') ajouterRang(n, i + 1);
    });
    D.erreurs++;
    conclure(false, true);
  }
  function indiceDefi() {
    const D = etat.defi, q = listeDefis()[D.i];
    if (!q.indices || D.indices >= q.indices.length) return;
    $('#defi-indices').append(h('li', { html: balisage(q.indices[D.indices]) }));
    D.indices++;
    $('#defi-indice').disabled = D.indices >= q.indices.length;
  }
  function defiSuivant() {
    const D = etat.defi;
    if (D.bilan) { D.i = 0; D.resultats = []; afficherDefi(); return; }
    if (D.i < listeDefis().length - 1) { D.i++; afficherDefi(); } else bilanDefis();
  }
  function bilanDefis() {
    const D = etat.defi, L = listeDefis();
    nettoyerMarques();
    D.bilan = true; D.fini = true;
    const n = D.resultats.filter(Boolean).length;
    poserIcone($('#defi-type'), 'trophee', 'Bilan');
    $('#defi-compteur').textContent = 'Bilan';
    $('#defi-consigne').innerHTML = balisage('**' + n + ' / ' + L.length + '** défis réussis du premier coup.') + ' ' +
      (n === L.length ? 'Tout est en place.' : n >= L.length / 2 ? 'Reprends les éléments des défis manqués, puis recommence.' : 'Refais la visite guidée, puis recommence.');
    $('#defi-indices').replaceChildren();
    $('#defi-suite').hidden = true;
    $('#defi-retour').replaceChildren(h('ol', { class: 'defi-bilan' }, ...L.map((q, i) => h('li', {
      class: D.resultats[i] ? 'juste' : 'faux', 'data-bulle': D.resultats[i] ? 'Réussi' : 'À revoir',
      html: iconeHTML(D.resultats[i] ? 'coche' : 'fermer') + '<span class="visuellement-cache">Défi ' + (i + 1) + ': ' + (D.resultats[i] ? 'réussi' : 'à revoir') + '</span>'
    }))));
    poserIcone($('#defi-suivant'), 'rejouer', 'Recommencer');
    try {
      const cle = 'conceptor:' + etat.concept.slug + ':defis';
      const avant = JSON.parse(localStorage.getItem(cle) || 'null');
      if (!avant || n >= avant.meilleur) localStorage.setItem(cle, JSON.stringify({ meilleur: n, total: L.length }));
    } catch { /* stockage indisponible */ }
    majScore();
  }
  function majScore() {
    const D = etat.defi;
    const n = D.resultats.filter(Boolean).length;
    $('#defi-score').innerHTML = iconeHTML('trophee') + ' ' + n;
  }
  function quitterDefis() {
    if (!etat.defi) return;
    nettoyerMarques();
    etat.defi = null;
    svg.classList.remove('en-defi');
    $('#defi').hidden = true;
  }
  function nettoyerMarques() {
    svg.classList.remove('en-classer');
    for (const z of svg.querySelectorAll('.zone-clic')) z.classList.remove('zone-juste', 'zone-faux');
    for (const e of svg.querySelectorAll('.cache-classer')) e.classList.remove('cache-classer');
    for (const n of etat.noeuds.values()) {
      n.g.classList.remove('defi-choisi', 'defi-juste', 'defi-faux', 'defi-faux-fixe', 'defi-oublie');
      n.g.querySelector('.defi-rang')?.remove();
    }
  }
  function signalerFaux(n) {
    n.g.classList.remove('defi-faux');
    void n.g.getBBox();
    n.g.classList.add('defi-faux');
    setTimeout(() => n.g.classList.remove('defi-faux'), 700);
  }
  function ajouterRang(n, k) {
    const g = el('g', { class: 'defi-rang', transform: 'translate(' + (n.l0 - 8) + ' ' + (-n.h0 + 8) + ')' }, n.g);
    el('circle', { r: 15 }, g);
    el('text', { y: 5.5, texte: k }, g);
  }

  /* ---------- Modales centrales: «Lire la carte» et glossaire ----------
     Une seule ouverte à la fois, sur un voile; clic sur le voile, bouton fermer ou Échap pour sortir. */
  const MODALES = { aide: '#btn-aide', glossaire: '#btn-glossaire' };
  function basculerModale(nom, ouvrir = etat.modale !== nom) {
    if (etat.modale) {
      $('#' + etat.modale).hidden = true;
      $(MODALES[etat.modale]).setAttribute('aria-expanded', 'false');
    }
    etat.modale = ouvrir ? nom : null;
    $('#voile').hidden = !ouvrir;
    if (!ouvrir) return;
    cacherDefinition(true);
    if (nom === 'glossaire') remplirGlossaire();
    $('#' + nom).hidden = false;
    $(MODALES[nom]).setAttribute('aria-expanded', 'true');
    $('#' + nom + ' > div').scrollTop = 0;
    $('#' + nom + ' .modale-fermer').focus();
  }
  function fermerModale(rendreFocus = true) {
    const nom = etat.modale;
    if (!nom) return;
    basculerModale(nom, false);
    if (rendreFocus) $(MODALES[nom]).focus();
  }

  /* Glossaire: tous les termes qui ont une définition au survol (glossaire du concept et éléments
     désignés par [[…]] dans le contenu), de A à Z, groupés par lettre. */
  function termesDefinis() {
    const C = etat.concept;
    const cles = new Set(Object.keys(C.glossaire || {}));
    const texte = JSON.stringify(C);
    for (const m of texte.matchAll(RE_TERME)) cles.add(cleTerme(m[2] || m[1]));
    const vus = new Set();
    return [...cles].map(cle => ({ cle, ...definitionDe(cle) })).filter(d => {
      if (!d.def || vus.has(sansAccent(d.terme))) return false;
      vus.add(sansAccent(d.terme));
      return true;
    }).sort((a, b) => a.terme.localeCompare(b.terme, 'fr', { sensitivity: 'base' }));
  }
  function remplirGlossaire() {
    const termes = termesDefinis();
    $('#glossaire-nombre').textContent = termes.length + ' termes';
    const blocs = [];
    let lettre = '', dl = null;
    for (const d of termes) {
      const l = sansAccent(d.terme).charAt(0).toUpperCase();
      if (l !== lettre) {
        lettre = l;
        blocs.push(h('h3', { class: 'gl-lettre', texte: l }));
        dl = h('dl', { class: 'gl-groupe' });
        blocs.push(dl);
      }
      const voir = d.voir && etat.noeuds.get(d.voir);
      const entree = h('div', { class: 'gl-entree' });
      entree.append(h('dt', { texte: d.terme }), h('dd', { html: balisage(sansTermes(d.def)) }));
      if (voir && !etat.defi) {
        const b = h('button', { type: 'button', class: 'gl-voir', html: iconeHTML('anneaux') + (sansAccent(voir.donnees.titre) === sansAccent(d.terme) ? 'Voir sur la carte' : 'Sur la carte: ' + echapper(voir.donnees.titre)) });
        b.addEventListener('click', () => { fermerModale(false); quitterVisite(); selectionner(d.voir); });
        entree.append(h('dd', {}, b));
      }
      dl.append(entree);
    }
    remplir($('#glossaire-liste'), blocs);
  }

  /* ---------- Définitions au survol ----------
     Un terme balisé [[…]] affiche sa définition contextualisée: glossaire du concept (CONCEPT.glossaire),
     sinon l'élément de la carte qui porte cet identifiant. Survol, focus clavier ou toucher. */
  let bulleDef = null, termeActif = null, minuterieDef = 0;
  function definitionDe(cle) {
    const g = etat.concept.glossaire?.[cle];
    if (g) return { terme: g.terme || cle, def: g.definition, voir: g.voir };
    const n = etat.noeuds.get(cle);
    if (n) return { terme: n.donnees.titre, def: [].concat(n.donnees.definition || [])[0] || n.donnees.sous || '', voir: cle };
    return null;
  }
  function montrerDefinition(t) {
    clearTimeout(minuterieDef);
    if (termeActif === t) return;
    const d = definitionDe(t.dataset.cle);
    if (!d) return;
    cacherDefinition(true);
    termeActif = t;
    // Pas de renvoi «Sur la carte» vers l'élément dont le panneau est déjà ouvert
    const voir = d.voir && d.voir !== etat.selection && etat.noeuds.get(d.voir) ? etat.noeuds.get(d.voir).donnees.titre : '';
    bulleDef.innerHTML = '<p class="def-terme">' + echapper(d.terme) + '</p><p>' + balisage(sansTermes(d.def)) + '</p>' +
      (voir ? '<p class="def-voir">' + iconeHTML('anneaux') + ' Sur la carte: ' + echapper(voir) + '</p>' : '');
    bulleDef.hidden = false;
    t.setAttribute('aria-describedby', 'definition');
    const r = t.getBoundingClientRect(), b = bulleDef.getBoundingClientRect();
    let x = Math.min(Math.max(8, r.left), innerWidth - b.width - 8);
    let y = r.bottom + 8;
    if (y + b.height > innerHeight - 8) y = Math.max(8, r.top - b.height - 8);
    bulleDef.style.left = x + 'px';
    bulleDef.style.top = y + 'px';
  }
  function cacherDefinition(tout = false) {
    clearTimeout(minuterieDef);
    const fin = () => { bulleDef.hidden = true; termeActif?.removeAttribute('aria-describedby'); termeActif = null; };
    if (tout) fin(); else minuterieDef = setTimeout(fin, 180);
  }
  function installerDefinitions() {
    bulleDef = h('div', { id: 'definition', role: 'tooltip', hidden: true });
    document.body.append(bulleDef);
    const terme = e => e.target.closest?.('dfn.terme');
    document.addEventListener('pointerover', e => {
      const t = terme(e);
      if (t) montrerDefinition(t);
      else if (e.target.closest?.('#definition')) clearTimeout(minuterieDef);
    });
    document.addEventListener('pointerout', e => { if (e.target.closest?.('dfn.terme, #definition')) cacherDefinition(); });
    document.addEventListener('focusin', e => { const t = terme(e); if (t) montrerDefinition(t); });
    document.addEventListener('focusout', e => { if (terme(e)) cacherDefinition(); });
    document.addEventListener('click', e => { const t = terme(e); if (t) { e.stopPropagation(); montrerDefinition(t); } }, true);
    addEventListener('scroll', () => cacherDefinition(true), true);
  }

  /* ---------- Ateliers: cas concrets, réponses rédigées, correction ----------
     Trois cas par concept (facile, intermédiaire, difficile). Chaque demande se rédige en texte libre;
     les indices sont facultatifs; la correction compare la réponse à une proposition et à des points clefs. */
  const NIVEAUX_ATELIER = {
    1: { nom: 'Facile', icone: 'niveau-1', classe: 'niv-1' },
    2: { nom: 'Intermédiaire', icone: 'niveau-2', classe: 'niv-2' },
    3: { nom: 'Difficile', icone: 'niveau-3', classe: 'niv-3' }
  };
  const listeAteliers = () => (etat.concept.ateliers || []).slice().sort((a, b) => (a.niveau || 1) - (b.niveau || 1));
  const memoireAteliers = {};
  const cleAtelier = id => 'conceptor:' + etat.concept.slug + ':atelier:' + id;
  function lireAtelier(id) {
    if (!memoireAteliers[id]) {
      let v = null;
      try { v = JSON.parse(localStorage.getItem(cleAtelier(id)) || 'null'); } catch { /* stockage indisponible */ }
      memoireAteliers[id] = v || { reponses: [], coches: [] };
      memoireAteliers[id].coches ||= [];
    }
    return memoireAteliers[id];
  }
  function ecrireAtelier(id) {
    try { localStorage.setItem(cleAtelier(id), JSON.stringify(memoireAteliers[id])); } catch { /* stockage indisponible */ }
  }
  function ouvrirAteliers() {
    if (!listeAteliers().length) return;
    quitterVisite(); quitterDefis(); sortirPlongee(false); deselectionner(); fermerModale(false);
    $('#app').classList.add('en-plongee');
    $('#ateliers').hidden = false;
    afficherListeAteliers();
    $('#ateliers-retour').focus();
  }
  function fermerAteliers() {
    if ($('#ateliers').hidden) return;
    $('#ateliers').hidden = true;
    $('#app').classList.remove('en-plongee');
    etat.atelier = null;
    cacherDefinition(true);
    $('#btn-ateliers').focus();
  }
  function retourAteliers() { if (etat.atelier) { afficherListeAteliers(); $('#ateliers-retour').focus(); } else fermerAteliers(); }
  function afficherListeAteliers() {
    etat.atelier = null;
    $('#ateliers-titre').textContent = 'Ateliers';
    $('#ateliers-titre').className = '';
    poserIcone($('#ateliers-retour'), 'retour', 'Retour à la carte');
    $('#ateliers-avancement').hidden = true;
    $('#ateliers-indices').hidden = true;
    $('#ateliers-corps').replaceChildren(h('div', { class: 'ateliers-liste' }, ...listeAteliers().map(a => {
      const N = NIVEAUX_ATELIER[a.niveau] || NIVEAUX_ATELIER[1], st = lireAtelier(a.id);
      const commence = st.reponses.some(r => r && r.trim());
      const statut = st.fini ? iconeHTML('trophee') + ' ' + st.points + ' / ' + st.total : commence ? iconeHTML('crayon') + ' en cours' : '';
      return h('button', { type: 'button', class: 'atelier-carte ' + N.classe, onclick: () => afficherAtelier(a.id) },
        h('span', { class: 'ac-niveau', html: iconeHTML(N.icone) + echapper(N.nom) }),
        h('span', { class: 'ac-icone', html: iconeHTML(a.icone || 'atelier') }),
        h('strong', { class: 'ac-titre', texte: a.titre }),
        h('span', { class: 'ac-accroche', html: balisage(sansTermes(a.accroche || '')) }),
        h('span', { class: 'ac-pied', html:
          (a.duree ? '<span>' + iconeHTML('horloge') + ' ' + echapper(a.duree) + '</span>' : '') +
          '<span>' + iconeHTML('presse') + ' ' + a.demandes.length + '</span>' +
          (statut ? '<span class="ac-statut">' + statut + '</span>' : '') }));
    })));
  }
  /* Situation en pleine largeur: le récit et les pièces courtes côte à côte,
     les tableaux larges, journaux et extraits de code sur toute la largeur (jamais tronqués) */
  function rendreSituation(a) {
    const pieces = (a.pieces || []).map(p => {
      const e = rendrePiece(p);
      const large = p.type === 'code' || p.type === 'journal' || (p.type === 'tableau' && (p.contenu?.[0]?.length || 0) >= 3);
      if (large) e.classList.add('piece-large');
      return e;
    });
    const courtes = pieces.filter(e => !e.classList.contains('piece-large'));
    const recit = h('div', { class: 'at-recit' + (courtes.length ? '' : ' at-recit-seul') },
      ...[].concat(a.situation || []).map(p => h('p', { html: balisage(p) })));
    return h('section', { class: 'at-situation', 'aria-label': 'Situation' },
      h('h3', { html: iconeHTML('lieu') + 'Situation' }),
      h('div', { class: 'at-situation-corps' }, recit, ...pieces));
  }
  function rendrePiece(p) {
    const icones = { code: 'code', journal: 'presse', message: 'enveloppe', tableau: 'tableau', texte: 'livre' };
    const type = p.type || 'texte';
    const titre = h('p', { class: 'piece-titre', html: iconeHTML(icones[type] || 'livre') + echapper(p.titre || '') });
    if (type === 'code' || type === 'journal') return h('div', { class: 'piece piece-' + type }, titre, h('pre', {}, h('code', { texte: [].concat(p.contenu).join('\n') })));
    if (type === 'tableau') {
      const [entete, ...lignes] = p.contenu;
      return h('div', { class: 'piece piece-tableau' }, titre, h('table', {},
        h('thead', {}, h('tr', {}, ...entete.map(c => h('th', { html: balisage(c) })))),
        h('tbody', {}, ...lignes.map(l => h('tr', {}, ...l.map(c => h('td', { html: balisage(c) })))))));
    }
    return h('div', { class: 'piece piece-' + type }, titre, ...[].concat(p.contenu).map(x => h('p', { html: balisage(x) })));
  }
  function afficherAtelier(id) {
    const a = etat.concept.ateliers.find(x => x.id === id);
    if (!a) return;
    const N = NIVEAUX_ATELIER[a.niveau] || NIVEAUX_ATELIER[1], st = lireAtelier(id);
    $('#ateliers-titre').innerHTML = iconeHTML(N.icone) + echapper(a.titre);
    $('#ateliers-titre').className = N.classe;
    poserIcone($('#ateliers-retour'), 'precedent', 'Liste des ateliers');
    $('#ateliers-avancement').hidden = false;
    $('#ateliers-indices').hidden = !a.demandes.some(d => d.indices?.length);
    const blocs = a.demandes.map((d, i) => rendreDemande(a, d, i, st));
    etat.atelier = { id, a, blocs };
    const corriger = h('button', { type: 'button', class: 'icone at-action-principale', id: 'atelier-corriger', 'aria-label': 'Voir la correction', 'data-bulle': 'Correction', html: iconeHTML('coche') });
    const recommencer = h('button', { type: 'button', class: 'icone', id: 'atelier-recommencer', 'aria-label': 'Recommencer l’atelier', 'data-bulle': 'Recommencer', html: iconeHTML('rejouer'), hidden: true });
    corriger.addEventListener('click', montrerCorrection);
    recommencer.addEventListener('click', () => {
      memoireAteliers[id] = { reponses: [], coches: [] };
      ecrireAtelier(id);
      afficherAtelier(id);
    });
    $('#ateliers-corps').replaceChildren(h('div', { class: 'atelier' + (etat.indicesAtelier ? '' : ' sans-indices') },
      rendreSituation(a),
      h('section', { class: 'at-demandes', 'aria-label': 'Demandes' },
        h('h3', { html: iconeHTML('crayon') + 'Demandes' }),
        ...blocs.map(b => b.bloc),
        h('div', { class: 'at-actions' }, corriger, recommencer),
        h('div', { class: 'at-bilan', id: 'atelier-bilan', hidden: true }))));
    majAvancement();
    if (st.fini) montrerCorrection();
    $('#ateliers-corps').scrollTop = 0;
  }
  function rendreDemande(a, d, i, st) {
    const idz = 'rep-' + a.id + '-' + i, idc = idz + '-consigne';
    const code = d.format === 'code';
    const zone = h('textarea', { id: idz, class: code ? 'code' : null, rows: d.lignes || (code ? 7 : 4), 'aria-labelledby': idc,
      placeholder: code ? 'Ta configuration…' : 'Ta réponse…', spellcheck: code ? 'false' : null });
    zone.value = st.reponses[i] || '';
    zone.addEventListener('input', () => { st.reponses[i] = zone.value; ecrireAtelier(a.id); majAvancement(); });
    const indices = h('ol', { class: 'at-indices' });
    let n = 0, bouton = null;
    if (d.indices?.length) {
      bouton = h('button', { type: 'button', class: 'icone at-indice', 'aria-label': 'Indice suivant', 'data-bulle': 'Indice' });
      bouton.innerHTML = iconeHTML('ampoule') + '<b>' + d.indices.length + '</b>';
      bouton.addEventListener('click', () => {
        if (n >= d.indices.length) return;
        indices.append(h('li', { html: balisage(d.indices[n]) }));
        n++;
        bouton.querySelector('b').textContent = d.indices.length - n;
        bouton.disabled = n >= d.indices.length;
      });
    }
    const correction = h('div', { class: 'at-correction', hidden: true });
    const bloc = h('article', { class: 'demande' },
      h('div', { class: 'demande-tete' },
        h('span', { class: 'demande-num', texte: i + 1 }),
        h('p', { class: 'demande-consigne', id: idc, html: balisage(d.consigne) }),
        bouton),
      indices, zone, correction);
    return { bloc, zone, correction, d };
  }
  function majAvancement() {
    if (!etat.atelier) return;
    const { a, id } = etat.atelier, st = lireAtelier(id);
    const faites = a.demandes.filter((_, i) => (st.reponses[i] || '').trim()).length;
    $('#ateliers-avancement').innerHTML = iconeHTML('crayon') + ' ' + faites + ' / ' + a.demandes.length;
  }
  function montrerCorrection() {
    const { a, id, blocs } = etat.atelier, st = lireAtelier(id);
    blocs.forEach(({ bloc, zone, correction, d }, i) => {
      bloc.classList.add('corrigee');
      zone.readOnly = true;
      const rep = sansAccent(zone.value);
      st.coches[i] ||= [];
      const criteres = (d.criteres || []).map((c, j) => {
        const repere = (c.cles || []).some(k => rep.includes(sansAccent(k)));
        if (st.coches[i][j] === undefined || st.coches[i][j] === null) st.coches[i][j] = repere;
        const caseC = h('input', { type: 'checkbox' });
        caseC.checked = !!st.coches[i][j];
        caseC.addEventListener('change', () => { st.coches[i][j] = caseC.checked; ecrireAtelier(id); majBilanAtelier(); });
        return h('label', { class: 'critere' }, caseC, h('span', { html: balisage(c.texte) }),
          repere ? h('small', { class: 'repere', 'data-bulle': 'Mot-clef trouvé dans ta réponse', html: iconeHTML('recherche') + '<span class="visuellement-cache">repéré dans ta réponse</span>' }) : null);
      });
      remplir(correction, [
        !zone.value.trim() ? h('p', { class: 'at-vide', html: iconeHTML('alerte') + 'Pas de réponse rédigée.' }) : null,
        h('p', { class: 'at-corr-titre', html: iconeHTML('coche') + 'Proposition de correction' }),
        ...[].concat(d.correction || []).map(p => h('p', { html: balisage(p) })),
        d.code ? h('pre', {}, h('code', { texte: d.code })) : null,
        criteres.length ? h('fieldset', { class: 'at-criteres' }, h('legend', { texte: 'Points clefs présents dans ta réponse' }), ...criteres) : null]);
      correction.hidden = false;
    });
    st.fini = true;
    ecrireAtelier(id);
    $('#atelier-corriger').hidden = true;
    $('#atelier-recommencer').hidden = false;
    majBilanAtelier();
    $('#atelier-bilan').hidden = false;
    blocs[0]?.correction.scrollIntoView({ block: 'nearest' });
  }
  function majBilanAtelier() {
    const { a, id } = etat.atelier, st = lireAtelier(id);
    let total = 0, points = 0;
    a.demandes.forEach((d, i) => (d.criteres || []).forEach((_, j) => { total++; if (st.coches[i]?.[j]) points++; }));
    st.points = points; st.total = total;
    ecrireAtelier(id);
    remplir($('#atelier-bilan'),
      h('p', { class: 'at-score', html: iconeHTML('trophee') + '<strong>' + points + ' / ' + total + '</strong> points clefs' }),
      ...[].concat(a.bilan || []).map(p => h('p', { html: balisage(p) })));
  }

  /* ---------- Plongée ---------- */
  async function plonger(id) {
    fermerAteliers();
    pleinePage(false);
    const n = etat.noeuds.get(id);
    if (!n) return;
    const d = n.donnees;
    const fab = simulations[d.plongee];
    if (!fab) { console.warn('Simulation introuvable:', d.plongee); return; }
    sortirPlongee(false);
    await volerVers(n.x, n.y, Math.min(4, Math.max(etat.cam.k * 2.6, 2.2)), 480);
    $('#plongee-titre').textContent = d.titre;
    $('#plongee-consigne').innerHTML = balisage(d.plongeeConsigne || '');
    const hote = $('#plongee-hote');
    hote.replaceChildren();
    $('#app').classList.add('en-plongee');
    $('#plongee').hidden = false;
    etat.pausePlongee = false;
    majBoutonsPause();
    const arrets = [];
    const apiPlongee = { ...api, boucle: fn => { const a = boucle(fn, 'plongee'); arrets.push(a); return a; } };
    let sim = {};
    try { sim = fab(hote, apiPlongee) || {}; } catch (e) { console.error(e); hote.textContent = 'La simulation n’a pas pu démarrer.'; }
    agencerPlongee(hote);
    etat.plongee = { id, sim, arrets };
    $('#plongee-retour').focus();
  }
  /* L'explication passe sous le dessin, à côté des commandes: plus de vide sous le dessin */
  function agencerPlongee(hote) {
    const sim = hote.querySelector(':scope > .sim'), expl = hote.querySelector(':scope > .sim-explication');
    if (!sim || !expl || !sim.querySelector(':scope > .sim-commandes')) return;
    sim.classList.add('sim-agencee');
    sim.append(expl);
    // Remplir sans trou: si les commandes (contenu réel, pas la boîte étirée) tiennent à côté du dessin,
    // l'explication occupe toute la largeur dessous; sinon elle reste sous le dessin et les boîtes s'étirent.
    const dessin = sim.querySelector(':scope > .sim-svg'), cmd = sim.querySelector(':scope > .sim-commandes');
    if (!dessin) return;
    let attente = 0;
    const choisir = () => {
      attente = 0;
      const haut = cmd.getBoundingClientRect().top, dernier = cmd.lastElementChild;
      const contenu = dernier ? dernier.getBoundingClientRect().bottom - haut + parseFloat(getComputedStyle(cmd).paddingBottom || 0) : 0;
      sim.classList.toggle('expl-large', contenu <= dessin.getBoundingClientRect().height + 24);
    };
    const plusTard = () => { if (!attente) attente = requestAnimationFrame(choisir); };
    new ResizeObserver(plusTard).observe(dessin);
    new MutationObserver(plusTard).observe(cmd, { childList: true, subtree: true, characterData: true });
    choisir();
  }
  function sortirPlongee(revenir = true) {
    if (!etat.plongee) return;
    const { id, sim, arrets } = etat.plongee;
    try { sim.arreter?.(); } catch (e) { console.error(e); }
    arrets.forEach(a => a());
    etat.plongee = null;
    $('#app').classList.remove('en-plongee');
    $('#plongee').hidden = true;
    $('#plongee-hote').replaceChildren();
    if (revenir) {
      const n = etat.noeuds.get(id);
      volerVers(n.x, n.y, zoomPour(n), 500);
      $('#btn-plonger').focus();
    }
  }

  /* ---------- Visite guidée ---------- */
  function demarrerVisite() {
    if (!etat.concept.visite?.length) return;
    sortirPlongee(false);
    quitterDefis();
    fermerModale(false);
    etat.visite = 0;
    $('#visite').hidden = false;
    etapeVisite();
    $('#visite-suiv').focus();
  }
  function etapeVisite() {
    const V = etat.concept.visite;
    const e = V[etat.visite];
    $('#visite-compteur').textContent = `${etat.visite + 1} / ${V.length}`;
    $('#visite-texte').innerHTML = balisage(e.texte);
    $('#visite-prec').disabled = etat.visite === 0;
    const finale = etat.visite === V.length - 1, versDefis = ['defis', 'entrainement'].includes(e.ouvrir);
    poserIcone($('#visite-suiv'), finale ? (versDefis ? 'cible' : 'coche') : 'suivant', finale ? (versDefis ? 'Passer aux défis' : 'Terminer') : 'Étape suivante');
    if (e.noeud) selectionner(e.noeud);
    else { deselectionner(); vueEnsemble(); }
  }
  function quitterVisite() {
    etat.visite = -1;
    $('#visite').hidden = true;
  }

  /* ---------- Progression ---------- */
  const cleVisites = () => `conceptor:${etat.concept.slug}:visites`;
  function chargerVisites() {
    try { etat.visites = new Set(JSON.parse(localStorage.getItem(cleVisites()) || '[]')); } catch { etat.visites = new Set(); }
  }
  function marquerVisite(id) {
    etat.visites.add(id);
    try { localStorage.setItem(cleVisites(), JSON.stringify([...etat.visites])); } catch { /* stockage indisponible */ }
    majProgression();
  }
  function majProgression() {
    for (const [id, n] of etat.noeuds) n.g.classList.toggle('visite', etat.visites.has(id));
  }

  /* ---------- Pause ---------- */
  function majBoutonsPause() {
    svg.classList.toggle('anime', !etat.pauseAmbiance);
    poserIcone($('#btn-pause'), etat.pauseAmbiance ? 'lecture' : 'pause', etat.pauseAmbiance ? 'Relancer les animations' : 'Pause');
    poserIcone($('#plongee-pause'), etat.pausePlongee ? 'lecture' : 'pause', etat.pausePlongee ? 'Relancer la simulation' : 'Pause');
  }

  /* ---------- Interface ---------- */
  function installerInterface() {
    $('#btn-visite').addEventListener('click', demarrerVisite);
    $('#btn-defis').addEventListener('click', () => demarrerDefis());
    $('#btn-ateliers').addEventListener('click', ouvrirAteliers);
    $('#ateliers-retour').addEventListener('click', retourAteliers);
    $('#ateliers-indices').addEventListener('click', () => {
      etat.indicesAtelier = !etat.indicesAtelier;
      $('#ateliers-indices').setAttribute('aria-pressed', String(etat.indicesAtelier));
      $('.atelier')?.classList.toggle('sans-indices', !etat.indicesAtelier);
    });
    $('#btn-aide').addEventListener('click', () => basculerModale('aide'));
    $('#btn-glossaire').addEventListener('click', () => basculerModale('glossaire'));
    for (const b of document.querySelectorAll('.modale-fermer')) b.addEventListener('click', () => fermerModale());
    $('#voile').addEventListener('pointerdown', e => { if (e.target === $('#voile')) fermerModale(); });
    $('#defi-indice').addEventListener('click', indiceDefi);
    $('#defi-valider').addEventListener('click', validerHypothese);
    $('#defi-passer').addEventListener('click', revelerDefi);
    $('#defi-suivant').addEventListener('click', defiSuivant);
    $('#defi-quitter').addEventListener('click', quitterDefis);
    $('#btn-ensemble').addEventListener('click', () => vueEnsemble());
    $('#btn-zoom-plus').addEventListener('click', () => zoomer(1.25));
    $('#btn-zoom-moins').addEventListener('click', () => zoomer(0.8));
    $('#btn-pause').addEventListener('click', () => { etat.pauseAmbiance = !etat.pauseAmbiance; majBoutonsPause(); });
    $('#plongee-pause').addEventListener('click', () => { etat.pausePlongee = !etat.pausePlongee; majBoutonsPause(); });
    $('#panneau-fermer').addEventListener('click', () => { quitterVisite(); deselectionner(); });
    $('#panneau-pleine').addEventListener('click', () => pleinePage());
    $('#btn-plonger').addEventListener('click', () => etat.selection && plonger(etat.selection));
    poigneePanneau();
    $('#plongee-retour').addEventListener('click', () => sortirPlongee());
    $('#visite-prec').addEventListener('click', () => { if (etat.visite > 0) { etat.visite--; etapeVisite(); } });
    $('#visite-suiv').addEventListener('click', () => {
      const V = etat.concept.visite;
      if (etat.visite < V.length - 1) { etat.visite++; etapeVisite(); }
      else { const fin = V[etat.visite]; quitterVisite(); if (['defis', 'entrainement'].includes(fin.ouvrir)) demarrerDefis(); }
    });
    $('#visite-quitter').addEventListener('click', quitterVisite);
    const onglets = [...document.querySelectorAll('#onglets [role="tab"]')];
    onglets.forEach((b, i) => {
      b.addEventListener('click', () => choisirOnglet(b.dataset.onglet));
      b.addEventListener('keydown', e => {
        const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!dir) return;
        const suivant = onglets[(i + dir + onglets.length) % onglets.length];
        choisirOnglet(suivant.dataset.onglet);
        suivant.focus();
      });
    });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      if (termeActif) cacherDefinition(true);
      else if (etat.modale) fermerModale();
      else if (!$('#ateliers').hidden) fermerAteliers();
      else if ($('#app').classList.contains('panneau-plein')) pleinePage(false);
      else if (etat.plongee) sortirPlongee();
      else if (etat.defi) quitterDefis();
      else if (etat.visite >= 0) quitterVisite();
      else if (etat.selection) deselectionner();
    });
  }

  /* ---------- Ouverture à un endroit précis (lien venu d'une trame de formation) ----------
     #element=<id>[&onglet=comprendre|exemple|pieges|tester][&pleine]   ouvre l'élément (en pleine page)
     #plongee=<id>                                                lance la plongée de l'élément
     #visite                                                      lance la visite guidée
     #defis[=<id>,<id>]                                           lance les défis (ceux qui touchent ces éléments)
     #ateliers[=<id>]                                             ouvre les ateliers (ou l'un d'eux)
     &retour=<chemin relatif>                                     ajoute un bouton de retour (vers la trame) */
  function retourSur(r) {
    return !!r && !/^\s*[a-z][a-z0-9+.-]*:/i.test(r) && !/^\s*\/\//.test(r) && !/[<>"'\s]/.test(r);
  }
  function suivreAncre() {
    const p = new URLSearchParams(location.hash.slice(1));
    const retour = p.get('retour'), lien = $('#lien-retour');
    if (lien && retourSur(retour)) {
      // Le retour donné par la trame reste valable tant que la page est ouverte
      for (const l of [lien, $('#panneau-retour')]) { l.hidden = false; l.setAttribute('href', retour); }
    }
    const ids = v => new Set(String(v || '').split(',').map(x => x.trim()).filter(Boolean));
    const cible = ['element', 'plongee', 'visite', 'defis', 'ateliers'].find(k => p.has(k));
    if (!cible) return;
    etat.interagi = true;
    fermerModale(false); fermerAteliers(); quitterDefis(); quitterVisite(); sortirPlongee(false);
    if (cible === 'element') {
      const id = p.get('element');
      if (etat.noeuds.has(id)) {
        selectionner(id, { onglet: p.get('onglet') || 'comprendre', voler: !p.has('pleine') });
        if (p.has('pleine')) pleinePage(true);
      }
    } else if (cible === 'plongee') {
      const id = p.get('plongee');
      if (etat.noeuds.has(id)) { selectionner(id, { voler: false }); prochaineImage(() => plonger(id)); }
    } else if (cible === 'visite') demarrerVisite();
    else if (cible === 'defis') demarrerDefis(ids(p.get('defis')));
    else if (cible === 'ateliers') {
      ouvrirAteliers();
      const id = p.get('ateliers');
      if (id) afficherAtelier(id);
    }
  }

  /* ---------- Démarrage ---------- */
  /* Thème de couleur du domaine (depuis le bloc concept-meta) et icônes de l'interface */
  function habiller(C) {
    let meta = {};
    try { meta = JSON.parse($('#concept-meta').textContent); } catch { /* bloc absent */ }
    if (typeof themePour === 'function') {
      const t = themePour(meta);
      const r = document.documentElement.style;
      r.setProperty('--accent', t.couleur);
      r.setProperty('--accent-fonce', t.fonce);
      r.setProperty('--accent-clair', t.clair);
    }
    etat.voisines = meta.cartes_voisines || {};
    for (const e of document.querySelectorAll('[data-icone]')) e.insertAdjacentHTML('afterbegin', iconeHTML(e.dataset.icone));
    $('#aide-anneaux').replaceChildren(
      h('li', { class: 'aide-centre', html: '<span class="aide-ic">' + iconeHTML(C.centre.icone || 'centre') + '</span><span class="aide-texte">Au centre: le mécanisme, animé</span>' }),
      ...C.anneaux.map((a, i) => h('li', { class: `anneau-${i + 1}`, html: '<span class="aide-ic">' + iconeHTML(a.icone || 'anneaux') + '</span><span class="aide-texte">' + echapper(a.nom) + (a.aide ? ': ' + echapper(a.aide) : '') + '</span>' })));
    const S = C.secteurs || [];
    if (S.length >= 2) {
      $('#aide-secteurs').hidden = false;
      $('#aide-secteurs').replaceChildren(
        h('li', { class: 'aide-axe', html: '<span class="aide-ic">' + iconeHTML('secteur') + '</span><span class="aide-texte">' + (C.axe ? balisage(C.axe) : 'Cadrans: un même découpage pour tous les anneaux') + '</span>' }),
        ...S.map((s, i) => h('li', { html: `<i class="aide-teinte secteur-${i + 1}" aria-hidden="true"></i><span class="aide-texte"><strong>` + echapper(s.nom) + '</strong>' + (s.aide ? ': ' + balisage(s.aide) : '') + '</span>' })),
        h('li', { html: '<i class="aide-trait trait-frontiere" aria-hidden="true"></i><span class="aide-texte">Sur une frontière: ce qui relève des deux côtés</span>' }));
    }
    if (!listeDefis().length) $('#btn-defis').hidden = true;
    if (!listeAteliers().length) $('#btn-ateliers').hidden = true;
  }
  function demarrer(C) {
    etat.concept = C;
    svg = $('#carte');
    monde = $('#monde');
    habiller(C);
    chargerVisites();
    dessiner();
    if (!termesDefinis().length) $('#btn-glossaire').hidden = true;
    installerDeplacement();
    installerZones();
    installerInterface();
    installerDefinitions();
    majBoutonsPause();
    majProgression();
    vueDepart(0);
    appliquerCamera();
    // Tant que la personne n'a pas bougé la carte, elle reste cadrée en entier quand la fenêtre change
    for (const t of ['pointerdown', 'wheel', 'keydown']) document.addEventListener(t, () => { etat.interagi = true; }, { once: true, passive: true, capture: true });
    new ResizeObserver(() => { if (etat.interagi) appliquerCamera(); else { vueDepart(0); appliquerCamera(); } }).observe(svg);
    prochaineImage(tic);
    prochaineImage(suivreAncre);
    window.addEventListener('hashchange', suivreAncre);
  }

  const api = {
    el, h, balisage, echapper, sansTermes, chemin, paquets, animer, adoucir, mouvementReduit,
    boucle: fn => boucle(fn, 'ambiance')
  };
  return { demarrer, scenes, simulations, api, etat };
})();
