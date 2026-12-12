'use strict';
/* Page menu Conceptor : catalogue des cartes, regroupé par domaine, avec recherche, filtres et progression. */
(() => {
  const $ = s => document.querySelector(s);
  const echapper = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const niveauDe = n => NIVEAUX.find(x => x.cle === String(n || '').toLowerCase()) || { cle: n, nom: n || '—', icone: 'niveau', classe: '' };
  const sansAccent = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

  function lireStockage(cle, defaut) {
    try { return JSON.parse(localStorage.getItem(cle) || 'null') ?? defaut; } catch { return defaut; }
  }
  function progression(f) {
    const total = f.stats?.elements || 0;
    const vus = lireStockage(`conceptor:${f.slug}:visites`, []).length;
    const ateliersFinis = (f.ateliers || []).filter(id => lireStockage(`conceptor:${f.slug}:atelier:${id}`, {})?.fini).length;
    return { vus: Math.min(vus, total || vus), total, defis: lireStockage(`conceptor:${f.slug}:defis`, null), ateliersFinis };
  }
  const fiches = FICHES.map(f => ({ ...f, theme: themePour(f), prog: progression(f) }));
  const etat = { texte: '', domaine: null, niveau: null, tri: 'recent' };

  for (const e of document.querySelectorAll('[data-icone]')) e.insertAdjacentHTML('afterbegin', iconeHTML(e.dataset.icone));

  // Chiffres clés : icône + nombre
  const domaines = new Set(fiches.map(f => f.theme.cle)).size;
  const somme = cle => fiches.reduce((s, f) => s + (f.stats?.[cle] || 0), 0);
  $('#chiffres').innerHTML = [
    ['menu', fiches.length, 'carte'],
    ['couches', domaines, 'domaine'],
    ['plongee', somme('plongees'), 'plongée'],
    ['cible', somme('defis'), 'défi'],
    ['atelier', somme('ateliers'), 'atelier']
  ].map(([ic, n, mot]) => `<div class="chiffre" data-bulle="${pluriel(n, mot)}"><dt>${iconeHTML(ic)}<span class="visuellement-cache">${mot}s</span></dt><dd>${n}</dd></div>`).join('');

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
    const fn = $('#filtres-niveaux');
    fn.replaceChildren();
    for (const n of NIVEAUX) {
      const c = fiches.filter(f => niveauDe(f.niveau).cle === n.cle).length;
      if (!c) continue;
      bascule(fn, { icone: n.icone, libelle: `${n.nom} (${c})`, actif: etat.niveau === n.cle, classe: `f-niveau ${n.classe}` },
        () => { etat.niveau = etat.niveau === n.cle ? null : n.cle; rafraichir(); });
    }
    const ft = $('#tri');
    ft.replaceChildren();
    for (const [cle, icone, libelle] of [['recent', 'horloge', 'Plus récentes'], ['alpha', 'alpha', 'De A à Z'], ['progression', 'boussole', 'Moins explorées']]) {
      bascule(ft, { icone, libelle, actif: etat.tri === cle }, () => { etat.tri = cle; rafraichir(); });
    }
  }

  function carteHTML(f) {
    const t = f.theme, niv = niveauDe(f.niveau), s = f.stats || {};
    const { vus, total, defis } = f.prog;
    const pct = total ? Math.round(100 * vus / total) : 0;
    const complete = vus && vus >= total;
    const stats = [
      ['anneaux', s.elements, 'éléments'], ['plongee', s.plongees, 'plongées'],
      ['cible', s.defis, 'défis'], ['atelier', s.ateliers, 'ateliers'], ['boussole', s.etapes_visite, 'étapes de visite']
    ].filter(([, n]) => n).map(([ic, n, nom]) => `<li data-bulle="${n} ${nom}">${iconeHTML(ic)}<b>${n}</b><span class="visuellement-cache"> ${nom}</span></li>`).join('');
    return `
      <a class="carte-concept" href="${echapper(f.fichier)}" style="--t:${t.couleur};--t-fonce:${t.fonce};--t-clair:${t.clair}">
        <div class="cc-bandeau">
          <span class="cc-icone">${iconeHTML(f.icone || t.icone)}</span>
          <span class="cc-niveau ${niv.classe}" data-bulle="${echapper(niv.nom)}">${iconeHTML(niv.icone)}<span class="visuellement-cache">Niveau ${echapper(niv.nom)}</span></span>
        </div>
        <div class="cc-corps">
          <h3>${echapper(f.titre)}</h3>
          ${f.terme_anglais ? `<p class="cc-anglais">(<em>${echapper(f.terme_anglais)}</em>)</p>` : ''}
          ${f.contexte ? `<p class="cc-contexte">${iconeHTML('lieu')} ${echapper(f.contexte)}</p>` : ''}
          <p class="cc-resume">${echapper(f.resume)}</p>
          ${stats ? `<ul class="cc-stats">${stats}</ul>` : ''}
        </div>
        <div class="cc-pied">
          <div class="cc-barre" data-bulle="${vus} / ${total} explorés"><span style="width:${pct}%"></span></div>
          <span class="cc-vus ${complete ? 'complete' : ''}">${iconeHTML('coche')}${vus}/${total}</span>
          ${f.prog.ateliersFinis ? `<span class="cc-score cc-ateliers" data-bulle="Ateliers terminés">${iconeHTML('atelier')}${f.prog.ateliersFinis}/${s.ateliers}</span>` : ''}
          ${defis ? `<span class="cc-score" data-bulle="Meilleur score aux défis">${iconeHTML('trophee')}${defis.meilleur}/${defis.total}</span>` : ''}
          <span class="cc-ouvrir" aria-hidden="true">${iconeHTML('fleche')}</span>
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
      (!etat.niveau || niveauDe(f.niveau).cle === etat.niveau) &&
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

  // Aide « Lire une carte »
  const aide = $('#aide'), btnAide = $('#btn-aide');
  const basculerAide = (ouvrir = aide.hidden) => { aide.hidden = !ouvrir; btnAide.setAttribute('aria-expanded', String(ouvrir)); };
  btnAide.addEventListener('click', () => basculerAide());
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !aide.hidden) { basculerAide(false); btnAide.focus(); } });

  $('#recherche').addEventListener('input', e => { etat.texte = e.target.value; rafraichir(); });
  // Revenir sur le menu après une carte : actualiser la progression
  window.addEventListener('pageshow', () => { fiches.forEach(f => { f.prog = progression(f); }); rafraichir(); });
  rafraichir();
})();
