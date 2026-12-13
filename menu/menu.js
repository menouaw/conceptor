'use strict';
/* Page menu Conceptor: catalogue des cartes, regroupé par domaine, avec recherche, filtres et progression. */
(() => {
  const $ = s => document.querySelector(s);
  const echapper = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sansAccent = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

  function lireStockage(cle, defaut) {
    try { return JSON.parse(localStorage.getItem(cle) || 'null') ?? defaut; } catch { return defaut; }
  }
  function progression(f) {
    const total = f.stats?.elements || 0;
    const visites = new Set(lireStockage(`conceptor:${f.slug}:visites`, []));
    const vus = visites.size;
    const ateliersFinis = (f.ateliers || []).filter(id => lireStockage(`conceptor:${f.slug}:atelier:${id}`, {})?.fini).length;
    return { visites, vus: Math.min(vus, total || vus), total, defis: lireStockage(`conceptor:${f.slug}:defis`, null), ateliersFinis };
  }
  const fiches = FICHES.map(f => ({ ...f, theme: themePour(f), prog: progression(f) }));
  const etat = { texte: '', domaine: null, tri: 'recent' };

  for (const e of document.querySelectorAll('[data-icone]')) e.insertAdjacentHTML('afterbegin', iconeHTML(e.dataset.icone));

  // Chiffres clefs: icône + nombre
  const domaines = new Set(fiches.map(f => f.theme.cle)).size;
  const somme = cle => fiches.reduce((s, f) => s + (f.stats?.[cle] || 0), 0);
  $('#chiffres').innerHTML = [
    ['carte', fiches.length, 'carte', ''],
    ['couches', domaines, 'domaine', ''],
    ['plongee', somme('plongees'), 'plongée', 'u-plongees'],
    ['cible', somme('defis'), 'défi', 'u-defis'],
    ['atelier', somme('ateliers'), 'atelier', 'u-ateliers']
  ].map(([ic, n, mot, u]) => `<div class="chiffre" data-bulle="${pluriel(n, mot)}"><dt class="${u}">${iconeHTML(ic)}<span class="visuellement-cache">${mot}s</span></dt><dd>${n}</dd></div>`).join('');

  // Boutons-icônes à bascule
  function bascule(conteneur, { icone, libelle, actif, style, classe = '', compte }, action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `icone filtre ${classe}`;
    b.setAttribute('aria-pressed', String(actif));
    b.setAttribute('aria-label', libelle);
    b.dataset.bulle = libelle;
    if (style) b.setAttribute('style', style);
    b.innerHTML = iconeHTML(icone) + (compte !== undefined ? `<b aria-hidden="true">${compte}</b>` : '');
    b.addEventListener('click', action);
    conteneur.append(b);
  }
  function dessinerFiltres() {
    const fd = $('#filtres-domaines');
    fd.replaceChildren();
    bascule(fd, { icone: 'menu', libelle: 'Tous les domaines', actif: !etat.domaine }, () => { etat.domaine = null; rafraichir(); });
    for (const t of THEMES) {
      const n = fiches.filter(f => f.theme.cle === t.cle).length;
      if (!n) continue;
      bascule(fd, { icone: t.icone, libelle: `${t.nom} (${n})`, compte: n, actif: etat.domaine === t.cle, style: `--t:${t.couleur};--t-clair:${t.clair}`, classe: 'f-theme' },
        () => { etat.domaine = etat.domaine === t.cle ? null : t.cle; rafraichir(); });
    }
    const ft = $('#tri');
    ft.replaceChildren();
    for (const [cle, icone, libelle] of [['recent', 'horloge', 'Plus récentes'], ['alpha', 'alpha', 'De A à Z'], ['progression', 'boussole', 'Moins explorées']]) {
      bascule(ft, { icone, libelle, actif: etat.tri === cle }, () => { etat.tri = cle; rafraichir(); });
    }
  }

  /* Miniature de la carte: les trois anneaux (en ellipse, comme la carte), les frontières des cadrans
     et chaque élément à sa place réelle; un élément déjà exploré est plein, les autres sont creux. */
  const RAYONS = [0, 36, 60, 84];
  const pt = (r, angle) => pointEllipse(r, angle).map(v => v.toFixed(1));
  function orbiteSVG(f) {
    const pts = f.orbite || [];
    const anneaux = [1, 2, 3].map(a => `<ellipse class="mo-anneau mo-${a}" rx="${(RAYONS[a] * ELLIPSE).toFixed(1)}" ry="${RAYONS[a]}"/>`).join('');
    const ell = r => `M${(-r * ELLIPSE).toFixed(1)},0 A${(r * ELLIPSE).toFixed(1)},${r} 0 1 0 ${(r * ELLIPSE).toFixed(1)},0 A${(r * ELLIPSE).toFixed(1)},${r} 0 1 0 ${(-r * ELLIPSE).toFixed(1)},0 Z`;
    const BANDES = [[24, 48], [48, 72], [72, 94]];
    const teintes = BANDES.map(([a, b], i) => `<path class="mo-teinte mo-${i + 1}" fill-rule="evenodd" d="${ell(b)} ${ell(a)}"/>`).join('') +
      (f.secteurs >= 2 ? bornesSecteurs(f.secteurs).map(([d, fin], i) => {
        const [x1, y1] = pt(94, d), [x2, y2] = pt(94, fin);
        return `<path class="mo-teinte-secteur secteur-${i + 1}" d="M0,0 L${x1},${y1} A${(94 * ELLIPSE).toFixed(1)},94 0 ${fin - d > 180 ? 1 : 0} 1 ${x2},${y2} Z"/>`;
      }).join('') : '');
    const frontieres = f.secteurs >= 2 ? bornesSecteurs(f.secteurs).map(([d]) => {
      const [ux, uy] = pointEllipse(1, d), u = Math.hypot(ux, uy), t = Math.min(26 / Math.abs(ux / u || 1e-6), 20 / Math.abs(uy / u || 1e-6));
      const [x2, y2] = pt(94, d);
      return `<line class="mo-frontiere" x1="${(ux / u * t).toFixed(1)}" y1="${(uy / u * t).toFixed(1)}" x2="${x2}" y2="${y2}"/>`;
    }).join('') : '';
    const points = pts.map(([id, a, angle]) => {
      const [x, y] = pt(RAYONS[a] || 84, angle);
      const vu = f.prog.visites.has(id) ? ' vu' : '';
      return `<circle class="mo-point mo-${a}${vu}" cx="${x}" cy="${y}" r="5"/>`;
    }).join('');
    const icone = ICONES[f.icone || f.theme.icone] || '';
    return `<svg class="mini-orbite" viewBox="-160 -96 320 192" aria-hidden="true" focusable="false">
      <g class="mo-teintes">${teintes}</g>${anneaux}${frontieres}${points}
      <rect class="mo-centre" x="-23" y="-17" width="46" height="34" rx="9"/>
      <svg x="-11" y="-11" width="22" height="22" viewBox="0 0 24 24" class="mo-icone">${icone}</svg>
    </svg>`;
  }
  const STATS = [
    ['elements', 'anneaux', 'éléments', ''], ['plongees', 'plongee', 'plongées', 'u-plongees'],
    ['defis', 'cible', 'défis', 'u-defis'], ['ateliers', 'atelier', 'ateliers', 'u-ateliers'], ['etapes_visite', 'boussole', 'étapes de visite', 'u-visite']
  ];
  function carteHTML(f) {
    const t = f.theme, s = f.stats || {};
    const { vus, total, defis } = f.prog;
    const complete = total && vus >= total;
    const stats = STATS.filter(([cle]) => s[cle]).map(([cle, ic, nom, u]) =>
      `<li class="${u}" data-bulle="${s[cle]} ${nom}">${iconeHTML(ic)}<b>${s[cle]}</b><span class="visuellement-cache"> ${nom}</span></li>`).join('');
    const scores = [
      `<span class="cc-vus${complete ? ' complete' : ''}" data-bulle="Éléments explorés">${iconeHTML('coche')}${vus}/${total}</span>`,
      defis ? `<span class="u-defis" data-bulle="Meilleur score aux défis">${iconeHTML('trophee')}${defis.meilleur}/${defis.total}</span>` : '',
      f.prog.ateliersFinis ? `<span class="u-ateliers" data-bulle="Ateliers terminés">${iconeHTML('atelier')}${f.prog.ateliersFinis}/${s.ateliers}</span>` : ''
    ].join('');
    return `
      <a class="carte-concept" href="${echapper(f.fichier)}" style="--t:${t.couleur};--t-fonce:${t.fonce};--t-clair:${t.clair}">
        <div class="cc-orbite">${orbiteSVG(f)}</div>
        <div class="cc-corps">
          <h3>${echapper(f.titre)}</h3>
          ${f.terme_anglais ? `<p class="cc-anglais">(<em>${echapper(f.terme_anglais)}</em>)</p>` : ''}
          ${f.contexte ? `<p class="cc-contexte">${iconeHTML('lieu')}${echapper(f.contexte)}</p>` : ''}
          <p class="cc-resume">${echapper(f.resume)}</p>
        </div>
        <div class="cc-pied">
          ${stats ? `<ul class="cc-stats">${stats}</ul>` : ''}
          <div class="cc-scores">${scores}</div>
        </div>
      </a>`;
  }
  const carteAjout = () => `
    <div class="carte-ajout">
      <span class="ca-icone">${iconeHTML('plus')}</span>
      <p><code>/conceptor &lt;concept&gt;</code></p>
    </div>`;

  function rafraichir() {
    dessinerFiltres();
    const q = sansAccent(etat.texte.trim());
    const liste = fiches.filter(f =>
      (!etat.domaine || f.theme.cle === etat.domaine) &&
      (!q || sansAccent([f.titre, f.terme_anglais, f.resume, f.domaine, f.contexte, ...(f.mots_cles || [])].join(' ')).includes(q)))
      .sort({
        recent: (a, b) => String(b.date).localeCompare(String(a.date)),
        alpha: (a, b) => a.titre.localeCompare(b.titre, 'fr'),
        progression: (a, b) => (a.prog.vus / (a.prog.total || 1)) - (b.prog.vus / (b.prog.total || 1))
      }[etat.tri]);
    const cat = $('#catalogue');
    if (!liste.length) {
      cat.innerHTML = `<div class="vide">${iconeHTML(fiches.length ? 'recherche' : 'anneaux')}<p>${fiches.length ? 'Aucune carte trouvée.' : 'Aucune carte pour l’instant.'}</p></div><div class="grille">${carteAjout()}</div>`;
      return;
    }
    const groupes = THEMES.map(t => ({ t, cartes: liste.filter(f => f.theme.cle === t.cle) })).filter(g => g.cartes.length);
    cat.innerHTML = groupes.map((g, i) => `
      <section class="domaine" style="--t:${g.t.couleur};--t-clair:${g.t.clair}" aria-labelledby="dom-${g.t.cle}">
        <h2 id="dom-${g.t.cle}"><span class="dom-icone">${iconeHTML(g.t.icone)}</span>${echapper(g.t.nom)}<small>${g.cartes.length}</small></h2>
        <div class="grille">${g.cartes.map(carteHTML).join('')}${i === groupes.length - 1 ? carteAjout() : ''}</div>
      </section>`).join('');
  }

  // Aide «Lire une carte»
  const aide = $('#aide'), btnAide = $('#btn-aide');
  const basculerAide = (ouvrir = aide.hidden) => { aide.hidden = !ouvrir; btnAide.setAttribute('aria-expanded', String(ouvrir)); };
  btnAide.addEventListener('click', () => basculerAide());
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !aide.hidden) { basculerAide(false); btnAide.focus(); } });

  $('#recherche').addEventListener('input', e => { etat.texte = e.target.value; rafraichir(); });
  // Revenir sur le menu après une carte: actualiser la progression
  window.addEventListener('pageshow', () => { fiches.forEach(f => { f.prog = progression(f); }); rafraichir(); });
  rafraichir();
})();
