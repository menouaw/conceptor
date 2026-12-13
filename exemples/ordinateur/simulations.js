/* Scènes et plongées de l'ordinateur.
   scenes[nom](groupe, api): dessin animé de la figure centrale, en coordonnées de la carte.
   simulations[nom](hote, api): plongée interactive; renvoie { arreter() } si besoin. */
(() => {
  const { scenes, simulations } = Conceptor;
  const hasard = tab => tab[Math.floor(Math.random() * tab.length)];

  /* ---------- Petits outils de dessin (repris de l'exemple du mandataire inverse) ---------- */
  function machine(api, parent, { x, y, l = 100, h = 50, titre, sous, classe = '' }) {
    const g = api.el('g', { class: `machine ${classe}`, transform: `translate(${x} ${y})` }, parent);
    api.el('rect', { x: -l / 2, y: -h / 2, width: l, height: h, rx: 10 }, g);
    const t = api.el('text', { y: sous ? -3 : 5, texte: titre }, g);
    const s = api.el('text', { y: 14, class: 'petit', texte: sous || '' }, g);
    return { g, t, s };
  }
  function zone(api, parent, x, y, l, h, classe, etiquette) {
    const r = api.el('rect', { x, y, width: l, height: h, rx: 16, class: `zone ${classe}` }, parent);
    if (etiquette) api.el('text', { x: x + 14, y: y + 22, class: 'zone-etiquette', texte: etiquette }, parent);
    return r;
  }
  function bulle(api, parent, x, y, lignes) {
    const g = api.el('g', { class: 'bulle', transform: `translate(${x} ${y})` }, parent);
    const t = api.el('text', {}, g);
    [].concat(lignes).forEach((l, i) => api.el('tspan', { x: 0, dy: i ? 16 : 0, texte: l }, t));
    const b = t.getBBox();
    g.insertBefore(api.el('rect', { x: b.x - 8, y: b.y - 6, width: b.width + 16, height: b.height + 12, rx: 8 }), t);
    return g;
  }
  function cadre(hote, api, vb) {
    const svg = api.el('svg', { viewBox: vb, class: 'sim-svg', role: 'img', 'aria-label': 'Simulation animée' });
    const cmd = api.h('div', { class: 'sim-commandes' });
    const expl = api.h('div', { class: 'sim-explication' });
    hote.append(api.h('div', { class: 'sim' }, svg, cmd), expl);
    return { svg, cmd, expl };
  }
  function journal(api, parent, vivant = true) {
    const ul = api.h('ul', { class: 'sim-journal', 'aria-live': vivant ? 'polite' : 'off' });
    parent.append(ul);
    return (texte, classe) => {
      ul.prepend(api.h('li', { class: classe, html: api.balisage(texte) }));
      while (ul.children.length > 30) ul.lastChild.remove();
    };
  }
  function statistiques(api, parent, champs) {
    const dl = api.h('div', { class: 'sim-stats' });
    const valeurs = {};
    for (const [cle, nom] of champs) {
      valeurs[cle] = api.h('b', { texte: '0' });
      dl.append(api.h('span', { texte: nom }), valeurs[cle]);
    }
    parent.append(dl);
    return valeurs;
  }
  /* Minuteries en temps simulé: suivent la pause et s'arrêtent avec la boucle */
  function minuteries() {
    let horloge = 0;
    const file = [];
    return {
      plusTard(s, fn) { file.push({ t: horloge + s, fn }); },
      maj(dt) {
        horloge += dt;
        for (let i = file.length - 1; i >= 0; i--) if (file[i].t <= horloge) file.splice(i, 1)[0].fn();
      },
      vider() { file.length = 0; },
      get horloge() { return horloge; }
    };
  }
  /* Nombres et durées en français: 1 234,5 · 32 ms · 1,6 µs */
  const nombre = (v, dec = 0) => v.toLocaleString('fr-FR', { maximumFractionDigits: dec, minimumFractionDigits: 0 });
  function duree(s) {
    if (s < 1e-6) return `${nombre(s * 1e9, 0)} ns`;
    if (s < 1e-3) return `${nombre(s * 1e6, s < 1e-5 ? 1 : 0)} µs`;
    if (s < 1) return `${nombre(s * 1e3, s < 1e-2 ? 1 : 0)} ms`;
    return `${nombre(s, s < 10 ? 1 : 0)} s`;
  }

  /* =====================================================================
     SCÈNE CENTRALE: une carte mère où circule le produit scalaire du fil rouge
     ===================================================================== */
  scenes['carte-mere'] = (g, api) => {
    zone(api, g, -290, -170, 580, 340, 'zone-accent', 'Ordinateur');
    const BUS = 40;
    const fils = api.el('g', {}, g);
    api.el('path', { class: 'fil', d: `M-260 ${BUS} H275`, 'stroke-width': 5 }, fils);
    [[-110, 90], [40, 90], [100, -10], [245, -5], [-200, -73], [-225, 88]].forEach(([x, y]) =>
      api.el('path', { class: 'fil', d: `M${x} ${y} V${BUS}`, 'stroke-width': 3 }, fils));
    api.el('text', { x: -40, y: BUS - 8, class: 'paquet-etiquette', texte: 'bus de la carte mère' }, g);

    machine(api, g, { x: -200, y: -95, l: 120, h: 44, titre: 'Micrologiciel', sous: 'UEFI' });
    const ecr = machine(api, g, { x: -225, y: 110, l: 100, h: 44, titre: 'Écran', sous: ' ' });
    machine(api, g, { x: -110, y: 115, l: 130, h: 50, titre: 'Stockage', sous: 'SSD · permanent' });
    machine(api, g, { x: 40, y: 115, l: 140, h: 50, titre: 'Mémoire vive', sous: '16 Go · s’efface' });
    const cpu = machine(api, g, { x: 100, y: -95, l: 180, h: 90, titre: '', classe: 'machine-principale' });
    cpu.t.remove(); cpu.s.remove();
    api.el('text', { y: -22, texte: 'Processeur' }, cpu.g);
    const calcul = api.el('text', { y: 4, class: 'petit', texte: 'registres · calcul' }, cpu.g);
    const total = api.el('text', { y: 24, texte: '' }, cpu.g);
    machine(api, g, { x: 100, y: -25, l: 140, h: 30, titre: 'Cache', classe: 'petit' });
    const gpu = machine(api, g, { x: 245, y: -60, l: 86, h: 110, titre: '' });
    gpu.t.remove(); gpu.s.remove();
    api.el('text', { y: -36, texte: 'Carte' }, gpu.g);
    api.el('text', { y: -20, texte: 'graphique' }, gpu.g);
    const gpuCases = [-8, 12, 32].map(y => api.el('text', { y, class: 'petit', texte: '·' }, gpu.g));
    api.el('text', { x: 0, y: 162, class: 'paquet-etiquette', 'text-anchor': 'middle', texte: '[10, 2, 1] @ [5, 5, 5] · points pleins: données · ambre: résultat' }, g);

    const paq = api.paquets(api.el('g', {}, g));
    const m = minuteries();
    const chemins = {
      ssdRam: [[-110, 90], [-110, BUS], [40, BUS], [40, 90]],
      ramCpu: [[40, 90], [40, BUS], [100, BUS], [100, -50]],
      ramGpu: [[40, 90], [40, BUS], [245, BUS], [245, -5]],
      cpuEcran: [[100, -50], [100, BUS], [-225, BUS], [-225, 88]],
      gpuEcran: [[245, -5], [245, BUS], [-225, BUS], [-225, 88]]
    };
    const donnees = '10 2 1 · 5 5 5';
    let surGpu = false;
    function cycle() {
      surGpu = !surGpu;
      ecr.s.textContent = ' ';
      calcul.textContent = 'registres · calcul';
      total.textContent = '';
      gpuCases.forEach(t => { t.textContent = '·'; });
      paq.envoyer({
        points: chemins.ssdRam, duree: 1.6, etiquette: donnees,
        fin: () => paq.envoyer({ points: surGpu ? chemins.ramGpu : chemins.ramCpu, duree: 1.4, etiquette: surGpu ? 'copie' : donnees, fin: surGpu ? parGpu : parCpu })
      });
    }
    function parCpu() {
      const pas = [['10 × 5', '50'], ['+ 2 × 5', '60'], ['+ 1 × 5', '65']];
      pas.forEach(([op, t], i) => m.plusTard(0.7 * i, () => { calcul.textContent = op; total.textContent = t; }));
      m.plusTard(2.2, () => envoyerResultat(chemins.cpuEcran));
    }
    function parGpu() {
      const produits = ['10 × 5 = 50', '2 × 5 = 10', '1 × 5 = 5'];
      m.plusTard(0.3, () => gpuCases.forEach((t, i) => { t.textContent = produits[i]; }));
      m.plusTard(1.3, () => { gpuCases[0].textContent = 'somme'; gpuCases[1].textContent = '65'; gpuCases[2].textContent = ''; });
      m.plusTard(2.1, () => envoyerResultat(chemins.gpuEcran));
    }
    function envoyerResultat(points) {
      paq.envoyer({ points, duree: 1.6, classe: 'paquet paquet-reponse', etiquette: '65', fin: () => { ecr.s.textContent = 'affiche 65'; m.plusTard(1.5, cycle); } });
    }
    cycle();
    api.boucle(dt => { m.maj(dt); paq.maj(dt); });
  };

  /* =====================================================================
     PLONGÉE 1 (centre): le fil rouge pas à pas, du disque à l'unité de calcul
     ===================================================================== */
  simulations['fil-rouge'] = (hote, api) => {
    const { svg, cmd, expl } = cadre(hote, api, '0 0 900 440');
    const Y = 230;
    const etages = {
      ssd: { x: 66, titre: 'Stockage', sous: '≈ 50 µs' },
      ram: { x: 192, titre: 'Mémoire vive', sous: '≈ 100 ns' },
      l3: { x: 324, titre: 'Cache L3', sous: '≈ 12 ns, partagé' },
      l2: { x: 437, titre: 'Cache L2', sous: '≈ 3,5 ns' },
      l1: { x: 545, titre: 'Cache L1', sous: '≈ 1 ns' },
      reg: { x: 653, titre: 'Registres', sous: '1 cycle' },
      ual: { x: 785, titre: 'Unité de calcul', sous: 'multiplie, additionne' }
    };
    zone(api, svg, 262, 60, 620, 300, 'zone-accent', 'Dans la puce du processeur');
    api.el('text', { x: 380, y: 340, class: 'paquet-etiquette', texte: 'L2 et L1: un jeu par cœur · L3: commun à tous les cœurs' }, svg);
    api.el('text', { x: 24, y: 40, class: 'zone-etiquette', texte: 'Du plus lent et plus grand au plus rapide et plus petit' }, svg);
    const cles = Object.keys(etages);
    for (let i = 1; i < cles.length; i++) api.el('line', { class: 'fil', x1: etages[cles[i - 1]].x, y1: Y, x2: etages[cles[i]].x, y2: Y }, svg);
    for (const [k, e] of Object.entries(etages)) {
      e.m = machine(api, svg, { x: e.x, y: Y, l: k === 'ual' ? 130 : 100, h: 56, titre: e.titre, sous: e.sous, classe: k === 'ual' ? 'machine-principale' : '' });
      e.contenu = api.el('text', { x: e.x, y: Y + 56, class: 'paquet-etiquette', 'text-anchor': 'middle', texte: '' }, svg);
    }
    const paquet = api.el('g', { class: 'paquet' }, svg);
    api.el('circle', { r: 9 }, paquet);
    const etiquette = api.el('text', { x: 13, y: -12, class: 'paquet-etiquette', texte: '' }, paquet);
    paquet.style.display = 'none';
    const resultat = api.el('text', { x: 785, y: 140, class: 'zone-etiquette', 'text-anchor': 'middle', texte: '' }, svg);

    /* cycles: à 4 GHz, 50 µs = 200 000 cycles, 100 ns = 400 cycles, cache L1 ≈ 4 cycles */
    const etapes = [
      { de: 'ssd', vers: 'ram', attente: 200000, lot: 'disque', contenus: { ssd: 'vecteurs.npy' }, porte: 'fichier', texte: "`np.load(\"vecteurs.npy\")`: le système lit le fichier sur le **SSD** et le copie en **mémoire vive**. Environ 50 µs, soit **200 000 cycles** à 4 GHz.", msg: "stockage → mémoire vive\n2 vecteurs de 3 nombres\n= 48 octets utiles" },
      { actifs: ['ram'], contenus: { ssd: 'vecteurs.npy', ram: 'a=[10,2,1] b=[5,5,5]' }, texte: "Les vecteurs sont maintenant en mémoire vive, chacun à une **adresse**. Le disque n'interviendra plus: le processeur ne calcule jamais directement dessus.", msg: "a → adresse 0x7f3a…40\nb → adresse 0x7f3a…80" },
      { de: 'ram', vers: 'l1', attente: 400, lot: 'memoire', contenus: { l3: 'ligne de a', l2: 'ligne de a', l1: 'ligne de a' }, porte: 'ligne de a', texte: "Le cœur exécute `charger r1, [a]`. Il cherche dans le **L1**, puis le **L2**, puis le **L3**: aucun n'a la donnée, c'est un **défaut de cache**. La mémoire vive envoie **toute une ligne de 64 octets**, donc les 3 nombres de *a* d'un coup. Environ 100 ns: **400 cycles** d'attente.", msg: "défaut de cache\nligne de 64 octets:\n10 · 2 · 1 · (voisins)" },
      { de: 'ram', vers: 'l1', attente: 400, lot: 'memoire', contenus: { l3: 'a et b', l2: 'a et b', l1: 'a et b' }, porte: 'ligne de b', texte: "Même chose pour *b*: un deuxième défaut de cache, encore **400 cycles**. La ligne est copiée dans les trois niveaux en remontant: les deux vecteurs sont maintenant dans le **L1**. Un autre cœur qui en aurait besoin les trouverait dans le **L3**, commun à tous.", msg: "défaut de cache\nligne de 64 octets:\n5 · 5 · 5 · (voisins)" },
      { de: 'l1', vers: 'reg', attente: 8, lot: 'cache', contenus: { reg: 'r1=10 r2=5' }, porte: '10 et 5', texte: "`charger r1` et `charger r2`: cette fois les nombres sont dans le cache L1, **4 cycles** chacun.", msg: "r1 = 10\nr2 = 5" },
      { de: 'reg', vers: 'ual', attente: 2, lot: 'calcul', contenus: { ual: '10 × 5 = 50' }, porte: '10, 5', resultat: 'total = 50', texte: "L'**unité de calcul** multiplie et ajoute au total: environ **1 cycle** par opération.", msg: "r3 = r1 × r2 = 50\ntotal = 50" },
      { de: 'l1', vers: 'ual', attente: 16, lot: 'cache', lotCalcul: 4, contenus: { reg: 'r1=1 r2=5', ual: '2×5, 1×5' }, porte: '2, 5 puis 1, 5', resultat: 'total = 65', texte: "Les paires suivantes sont **déjà dans le cache** (même ligne): 4 cycles pour les lire, 2 pour calculer. Total: **65**.", msg: "total = 50 + 10 = 60\ntotal = 60 + 5 = 65" },
      { actifs: ['ssd', 'ram', 'l1', 'ual'], bilan: true, contenus: {}, resultat: '65', texte: "**Bilan**: plus de **99 %** du temps passé à **attendre** les données, moins de 0,01 % à calculer. Relance le programme: les vecteurs étant déjà en mémoire vive, il ne reste que l'attente du cache. C'est pourquoi la **localité des données** compte plus que la vitesse de calcul.", msg: "calcul: ≈ 6 cycles\nattente: ≈ 200 800 cycles" }
    ];
    const compteur = api.h('p', { class: 'sim-compteur' });
    const message = api.h('pre', {}, api.h('code'));
    const prec = api.h('button', { type: 'button', class: 'bouton secondaire', texte: 'Précédent' });
    const suiv = api.h('button', { type: 'button', class: 'bouton', texte: 'Suivant' });
    cmd.append(api.h('h3', { texte: 'Ce qui circule' }), message, api.h('div', { class: 'rangee' }, prec, suiv));
    cmd.append(api.h('h3', { texte: 'Cycles cumulés (4 GHz)' }));
    const v = statistiques(api, cmd, [['disque', 'Attente du disque'], ['memoire', 'Attente de la mémoire vive'], ['cache', 'Lectures dans le cache'], ['calcul', 'Calcul'], ['part', 'Part du calcul']]);
    const texte = api.h('p');
    expl.append(compteur, texte, api.h('p', { html: api.balisage("À l'échelle humaine, si un cycle durait **une seconde**: lire le cache L1 prendrait 4 secondes, le L2 14 secondes, le L3 près d'une minute, la mémoire vive environ **7 minutes**, le SSD plus de **2 jours**. Un processeur **performant** est d'abord un processeur qui trouve ses données dans le cache.") }));
    let idx = 0, jeton = 0;

    function cumuler(jusqua) {
      const c = { disque: 0, memoire: 0, cache: 0, calcul: 0 };
      for (let i = 0; i <= jusqua; i++) {
        const e = etapes[i];
        if (e.lot) c[e.lot] += e.lot === 'cache' && e.lotCalcul ? e.attente - e.lotCalcul : e.attente || 0;
        if (e.lotCalcul) c.calcul += e.lotCalcul;
      }
      for (const k of Object.keys(c)) v[k].textContent = nombre(c[k]);
      const tot = c.disque + c.memoire + c.cache + c.calcul;
      v.part.textContent = tot ? `${nombre(100 * c.calcul / tot, 3)} %` : '–';
    }
    async function aller(i) {
      idx = i;
      const e = etapes[i];
      const monJeton = ++jeton;
      compteur.textContent = `Étape ${i + 1} / ${etapes.length}`;
      texte.innerHTML = api.balisage(e.texte);
      message.firstChild.textContent = e.msg;
      prec.disabled = i === 0;
      suiv.textContent = i === etapes.length - 1 ? 'Recommencer' : 'Suivant';
      const actifs = e.actifs || [e.de, e.vers];
      // contenus visibles: ceux de toutes les étapes déjà passées
      const vus = {};
      for (let j = 0; j <= i; j++) Object.assign(vus, etapes[j].contenus);
      for (const [k, et] of Object.entries(etages)) {
        et.m.g.classList.toggle('surligne', actifs.includes(k));
        et.contenu.textContent = vus[k] || '';
      }
      let res = '';
      for (let j = 0; j <= i; j++) if (etapes[j].resultat) res = etapes[j].resultat;
      resultat.textContent = res;
      cumuler(i);
      if (!e.de) { paquet.style.display = 'none'; return; }
      paquet.setAttribute('class', `paquet ${e.lot === 'calcul' ? 'paquet-reponse' : ''}`);
      etiquette.textContent = e.porte || '';
      paquet.style.display = '';
      const f = api.chemin([[etages[e.de].x, Y - 40], [etages[e.vers].x, Y - 40]]);
      await api.animer(1300, p => {
        if (monJeton !== jeton) return;
        const [x, y] = f(api.adoucir(p));
        paquet.setAttribute('transform', `translate(${x} ${y})`);
      });
    }
    prec.addEventListener('click', () => aller(Math.max(0, idx - 1)));
    suiv.addEventListener('click', () => aller(idx === etapes.length - 1 ? 0 : idx + 1));
    aller(0);
    return { arreter() { jeton++; } };
  };

  /* =====================================================================
     PLONGÉE 2 (cache): lire dans l'ordre, par colonnes ou au hasard
     ===================================================================== */
  simulations.etages = (hote, api) => {
    const { svg, cmd, expl } = cadre(hote, api, '0 0 900 470');
    const L = 16, C = 8, X0 = 70, Y0 = 78, LC = 24, HC = 22, XS = 430, YS = 78;
    const COUT_TROUVE = 4, COUT_DEFAUT = 400;
    api.el('text', { x: 24, y: 40, class: 'zone-etiquette', texte: 'Mémoire vive: un tableau de 128 nombres' }, svg);
    api.el('text', { x: 24, y: 58, class: 'paquet-etiquette', texte: '16 lignes de 64 octets, 8 nombres par ligne' }, svg);
    const cases = [];
    for (let r = 0; r < L; r++) {
      api.el('text', { x: X0 - 10, y: Y0 + r * HC + 15, class: 'paquet-etiquette', 'text-anchor': 'end', texte: String(r) }, svg);
      cases.push([]);
      for (let c = 0; c < C; c++) cases[r].push(api.el('rect', { x: X0 + c * LC, y: Y0 + r * HC, width: LC - 3, height: HC - 3, rx: 3, fill: '#fff', stroke: 'var(--trait)' }, svg));
    }
    zone(api, svg, XS - 30, 26, 270, 430, 'zone-accent', 'Cache, dans le processeur');
    const fentes = [];
    for (let i = 0; i < L; i++) {
      const g = api.el('g', { transform: `translate(${XS} ${YS + i * HC + 10})` }, svg);
      for (let c = 0; c < C; c++) api.el('rect', { x: 60 + c * 20, y: 0, width: 17, height: HC - 4, rx: 3, fill: 'var(--surface)', stroke: 'var(--trait)' }, g);
      const t = api.el('text', { x: 0, y: 14, class: 'paquet-etiquette', texte: 'vide' }, g);
      fentes.push({ g, t, ligne: null, vu: 0 });
    }
    api.el('line', { class: 'fil', x1: X0 + C * LC + 4, y1: 250, x2: XS - 30, y2: 250 }, svg);
    api.el('line', { class: 'fil', x1: XS + 240, y1: 250, x2: 715, y2: 250 }, svg);
    const cpu = machine(api, svg, { x: 790, y: 250, l: 150, h: 80, titre: 'Processeur', sous: 'lit le n° –', classe: 'machine-principale' });
    const verdict = api.el('text', { x: 790, y: 320, class: 'zone-etiquette', 'text-anchor': 'middle', texte: '' }, svg);
    const paq = api.paquets(api.el('g', {}, svg));

    const R = { mode: 'ordre', taille: 4, vitesse: 6 };
    const st = { n: 0, trouve: 0, defaut: 0, cycles: 0 };
    let k = 0, attente = 0, tic = 0, precedente = null;
    function suivante() {
      const i = k++;
      if (R.mode === 'ordre') return i % 128;
      if (R.mode === 'colonnes') return (i % L) * C + Math.floor(i / L) % C;
      return Math.floor(Math.random() * 128);
    }
    function dessiner() {
      const enCache = new Set(fentes.slice(0, R.taille).map(f => f.ligne).filter(l => l !== null));
      for (let r = 0; r < L; r++) for (let c = 0; c < C; c++) cases[r][c].setAttribute('fill', enCache.has(r) ? 'var(--vert-clair)' : '#fff');
      fentes.forEach((f, i) => {
        f.g.style.display = i < R.taille ? '' : 'none';
        f.t.textContent = f.ligne === null ? 'vide' : `ligne ${f.ligne}`;
        [...f.g.querySelectorAll('rect')].forEach(rc => rc.setAttribute('fill', f.ligne === null ? 'var(--surface)' : 'var(--vert-clair)'));
      });
    }
    function lire() {
      const n = suivante(), ligne = Math.floor(n / C);
      tic++;
      if (precedente) { precedente.setAttribute('stroke', 'var(--trait)'); precedente.setAttribute('stroke-width', 1); }
      precedente = cases[ligne][n % C];
      precedente.setAttribute('stroke', 'var(--ambre)');
      precedente.setAttribute('stroke-width', 3);
      cpu.s.textContent = `lit le n° ${n}`;
      st.n++;
      const actives = fentes.slice(0, R.taille);
      let f = actives.find(x => x.ligne === ligne);
      if (f) {
        st.trouve++; st.cycles += COUT_TROUVE;
        verdict.textContent = `trouvé: ${COUT_TROUVE} cycles`;
        verdict.setAttribute('fill', 'var(--vert)');
      } else {
        st.defaut++; st.cycles += COUT_DEFAUT;
        verdict.textContent = `défaut de cache: ${COUT_DEFAUT} cycles`;
        verdict.setAttribute('fill', 'var(--brique)');
        f = actives.find(x => x.ligne === null) || actives.reduce((a, b) => (b.vu < a.vu ? b : a));
        f.ligne = ligne;
        const ys = YS + actives.indexOf(f) * HC + 18;
        paq.envoyer({ points: [[X0 + C * LC, Y0 + ligne * HC + 10], [XS - 30, ys], [XS + 55, ys]], duree: Math.min(0.5, 0.8 / R.vitesse * 3), classe: 'paquet paquet-erreur', rayon: 5 });
      }
      f.vu = tic;
      dessiner();
      maj();
    }
    // Commandes
    cmd.append(api.h('h3', { texte: 'Ordre de lecture' }));
    const mode = api.h('select', {},
      api.h('option', { value: 'ordre', texte: 'Dans l’ordre (0, 1, 2…)' }),
      api.h('option', { value: 'colonnes', texte: 'Par colonnes (0, 8, 16…)' }),
      api.h('option', { value: 'hasard', texte: 'Au hasard' }));
    mode.addEventListener('change', () => { R.mode = mode.value; k = 0; zero(); });
    cmd.append(api.h('label', {}, 'Le programme lit', mode));
    cmd.append(api.h('h3', { texte: 'Réglages' }));
    const curseur = (nom, min, max, val, maj2) => {
      const sortie = api.h('b', { texte: String(val) });
      const c = api.h('input', { type: 'range', min, max, value: val });
      c.addEventListener('input', () => { sortie.textContent = c.value; maj2(+c.value); });
      cmd.append(api.h('label', {}, `${nom}: `, sortie, c));
      return c;
    };
    curseur('Lignes dans le cache', 2, 16, R.taille, v => { R.taille = v; fentes.forEach((f, i) => { if (i >= v) f.ligne = null; }); dessiner(); });
    curseur('Lectures par seconde', 1, 30, R.vitesse, v => { R.vitesse = v; });
    const pas = api.h('button', { type: 'button', class: 'bouton secondaire', texte: 'Une lecture', onclick: lire });
    const vider = api.h('button', { type: 'button', class: 'bouton secondaire', texte: 'Vider le cache', onclick: () => { fentes.forEach(f => { f.ligne = null; }); dessiner(); } });
    const auto = api.h('input', { type: 'checkbox', checked: true });
    cmd.append(api.h('label', {}, auto, ' Lecture continue'), api.h('div', { class: 'rangee' }, pas, vider));
    cmd.append(api.h('h3', { texte: 'Résultats' }));
    const v = statistiques(api, cmd, [['n', 'Lectures'], ['trouve', 'Trouvées dans le cache'], ['defaut', 'Défauts de cache'], ['taux', 'Taux de réussite'], ['moy', 'Cycles par lecture']]);
    function zero() { st.n = st.trouve = st.defaut = st.cycles = 0; maj(); }
    cmd.append(api.h('button', { type: 'button', class: 'bouton secondaire', texte: 'Remettre à zéro', onclick: zero }));
    function maj() {
      v.n.textContent = nombre(st.n);
      v.trouve.textContent = nombre(st.trouve);
      v.defaut.textContent = nombre(st.defaut);
      v.taux.textContent = st.n ? `${nombre(100 * st.trouve / st.n)} %` : '–';
      v.moy.textContent = st.n ? nombre(st.cycles / st.n) : '–';
    }
    expl.append(
      api.h('p', { html: api.balisage("Vert: les lignes **présentes dans le cache** · cadre ambre: le nombre lu · point rouge: une ligne qui monte après un **défaut de cache** (400 cycles, contre 4 quand la donnée est trouvée).") }),
      api.h('p', { html: api.balisage("**Dans l'ordre**, un seul défaut toutes les 8 lectures: la ligne apporte les 7 nombres suivants. **Par colonnes**, chaque lecture change de ligne: __avec moins de 16 lignes de cache, presque chaque lecture est un défaut__, pour exactement le même calcul.") }),
      api.h('p', { html: api.balisage("Essaie ensuite 16 lignes: tout le tableau tient dans le cache et, après le premier passage, l'ordre ne compte plus. C'est le cas des **petits** tableaux; les grands ne tiennent jamais.") })
    );
    dessiner(); maj();
    api.boucle(dt => {
      if (auto.checked) {
        attente -= dt;
        while (attente <= 0) { lire(); attente += 1 / R.vitesse; }
      }
      paq.maj(dt);
    });
  };

  /* =====================================================================
     PLONGÉE 3 (mémoire vive): ouvrir des programmes jusqu'au débordement, couper le courant
     ===================================================================== */
  simulations.debordement = (hote, api) => {
    const { svg, cmd, expl } = cadre(hote, api, '0 0 900 450');
    const XB = 60, LB = 780, YR = 80, HR = 56, YS = 300, HS = 40;
    const progs = [
      { id: 'systeme', nom: 'Système', go: 2, couleur: 'var(--encre-douce)', fixe: true },
      { id: 'navigateur', nom: 'Navigateur', go: 3, couleur: 'var(--secteur-2)' },
      { id: 'texte', nom: 'Traitement de texte', go: 1, couleur: 'var(--vert)' },
      { id: 'visio', nom: 'Visioconférence', go: 1.5, couleur: 'var(--secteur-1)' },
      { id: 'paie', nom: 'Logiciel de paie', go: 3, couleur: 'var(--secteur-3)' },
      { id: 'photo', nom: 'Retouche photo', go: 2.5, couleur: 'var(--accent)' }
    ];
    progs.forEach(p => { p.ouvert = !!p.fixe; p.ram = p.fixe ? p.go : 0; p.disque = 0; p.vu = 0; });
    const R = { cap: 8, allume: true, premier: 'systeme', tic: 0, activite: 0, rapport: { ecrits: 0, enregistres: 0 } };

    api.el('text', { x: XB, y: YR - 14, class: 'zone-etiquette', texte: 'Mémoire vive' }, svg);
    const titreCap = api.el('text', { x: XB + LB, y: YR - 14, class: 'zone-etiquette', 'text-anchor': 'end', texte: '' }, svg);
    api.el('rect', { x: XB, y: YR, width: LB, height: HR, rx: 8, fill: 'var(--surface)', stroke: 'var(--encre-douce)' }, svg);
    const segRam = api.el('g', {}, svg);
    const ligneDemande = api.el('text', { x: XB, y: YR + HR + 22, class: 'paquet-etiquette', texte: '' }, svg);
    zone(api, svg, 30, YS - 60, 840, 190, '', 'Stockage (SSD)');
    api.el('text', { x: XB, y: YS - 10, class: 'paquet-etiquette', texte: 'Fichier d’échange (pages chassées de la mémoire vive)' }, svg);
    api.el('rect', { x: XB, y: YS, width: 460, height: HS, rx: 6, fill: 'var(--surface)', stroke: 'var(--trait)' }, svg);
    const segDisque = api.el('g', {}, svg);
    api.el('text', { x: 580, y: YS - 10, class: 'paquet-etiquette', texte: 'Fichiers enregistrés' }, svg);
    const fichiers = api.el('text', { x: 580, y: YS + 14, class: 'paquet-etiquette', texte: '' }, svg);
    const activite = api.el('text', { x: XB, y: YS + 80, class: 'zone-etiquette', texte: '' }, svg);
    const ecranNoir = api.el('rect', { x: 0, y: 0, width: 900, height: 450, fill: '#111', opacity: 0 }, svg);
    ecranNoir.style.pointerEvents = 'none';
    const paq = api.paquets(api.el('g', {}, svg));
    const echelleRam = () => LB / R.cap, echelleDisque = 460 / 8;

    function dessiner() {
      segRam.replaceChildren(); segDisque.replaceChildren();
      let x = XB, xd = XB;
      for (const p of progs) {
        if (p.ram > 0) {
          const l = p.ram * echelleRam();
          api.el('rect', { x: x + 1, y: YR + 3, width: Math.max(0, l - 2), height: HR - 6, rx: 5, fill: p.couleur, opacity: p.id === R.premier ? 0.9 : 0.55 }, segRam);
          if (l > 60) api.el('text', { x: x + l / 2, y: YR + HR / 2 + 5, 'text-anchor': 'middle', fill: '#fff', 'font-size': 13, texte: `${p.nom.split(' ')[0]} ${nombre(p.ram, 1)}` }, segRam);
          x += l;
        }
        if (p.disque > 0) {
          const l = p.disque * echelleDisque;
          api.el('rect', { x: xd + 1, y: YS + 3, width: Math.max(0, l - 2), height: HS - 6, rx: 4, fill: p.couleur, opacity: 0.55 }, segDisque);
          if (l > 50) api.el('text', { x: xd + l / 2, y: YS + HS / 2 + 5, 'text-anchor': 'middle', fill: '#fff', 'font-size': 12, texte: nombre(p.disque, 1) }, segDisque);
          xd += l;
        }
      }
      const demande = progs.filter(p => p.ouvert).reduce((a, p) => a + p.go, 0);
      const enRam = progs.reduce((a, p) => a + p.ram, 0);
      titreCap.textContent = `${nombre(enRam, 1)} / ${R.cap} Go`;
      ligneDemande.textContent = R.allume ? `Demandé par les programmes ouverts: ${nombre(demande, 1)} Go${demande > R.cap ? ' · la mémoire déborde sur le disque' : ''}` : 'Éteint: la mémoire vive est vide';
      const r = R.rapport;
      fichiers.replaceChildren();
      const lignes = ['vecteurs.npy, photos…', r.enregistres ? `rapport.docx: ${r.enregistres} paragraphe(s)` : 'rapport.docx: jamais enregistré'];
      lignes.forEach((l, i) => api.el('tspan', { x: 580, dy: i ? 18 : 0, texte: l }, fichiers));
      v.demande.textContent = `${nombre(demande, 1)} Go`;
      v.ram.textContent = `${nombre(enRam, 1)} Go`;
      v.disque.textContent = `${nombre(progs.reduce((a, p) => a + p.disque, 0), 1)} Go`;
      v.rapport.textContent = progs[2].ouvert ? `${r.ecrits} paragraphe(s), ${r.ecrits - r.enregistres > 0 ? `${r.ecrits - r.enregistres} non enregistré(s)` : 'tout enregistré'}` : 'fermé';
    }
    // Fait de la place: chasse vers le disque les pages des programmes les moins récemment utilisés
    function equilibrer() {
      let chasse = 0;
      const total = () => progs.reduce((a, p) => a + p.ram, 0);
      while (total() > R.cap + 1e-9) {
        const victimes = progs.filter(p => p.ouvert && !p.fixe && p.id !== R.premier && p.ram > 0);
        if (!victimes.length) break;
        const vict = victimes.reduce((a, b) => (b.vu < a.vu ? b : a));
        const q = Math.min(0.5, vict.ram, total() - R.cap);
        vict.ram -= q; vict.disque += q; chasse += q;
      }
      return chasse;
    }
    function transfert(versDisque, go) {
      if (go <= 0) return;
      R.activite = Math.min(100, R.activite + 60);
      const n = Math.min(6, Math.ceil(go / 0.5));
      for (let i = 0; i < n; i++) {
        const xa = XB + 100 + i * 90;
        const pts = versDisque ? [[xa, YR + HR], [XB + 40 + i * 50, YS]] : [[XB + 40 + i * 50, YS], [xa, YR + HR]];
        paq.envoyer({ points: pts, duree: 0.6 + i * 0.08, classe: 'paquet paquet-erreur', rayon: 5 });
      }
    }
    function premierPlan(id) {
      const p = progs.find(x => x.id === id);
      if (!p || !p.ouvert || !R.allume) return;
      R.premier = id; p.vu = ++R.tic;
      const relu = p.disque;
      p.ram += p.disque; p.disque = 0;
      const chasse = equilibrer();
      transfert(false, relu); transfert(true, chasse);
      const t = (relu + chasse) * 1.2; // ≈ 0,8 Go/s pour des pages éparpillées
      v.bascule.textContent = t ? duree(t) : 'immédiate';
      if (t) noter(`**${p.nom}** au premier plan: ${nombre(relu, 1)} Go relus du disque, ${nombre(chasse, 1)} Go chassés. __${duree(t)} d'attente__.`, 'alerte');
      else noter(`**${p.nom}** au premier plan: tout est déjà en mémoire vive.`, 'ok');
      dessiner(); majCommandes();
    }
    function ouvrir(p, oui) {
      if (oui) {
        p.ouvert = true; p.ram = p.go; p.disque = 0;
        transfert(false, p.go);
        noter(`On ouvre **${p.nom}**: ${nombre(p.go, 1)} Go copiés du stockage vers la mémoire vive.`);
        premierPlan(p.id);
      } else {
        if (p.id === 'texte' && R.rapport.ecrits > R.rapport.enregistres) noter(`Fermeture du traitement de texte: ${R.rapport.ecrits - R.rapport.enregistres} paragraphe(s) non enregistré(s) perdu(s).`, 'alerte');
        if (p.id === 'texte') R.rapport.ecrits = R.rapport.enregistres;
        p.ouvert = false; p.ram = 0; p.disque = 0;
        if (R.premier === p.id) R.premier = 'systeme';
        noter(`On ferme **${p.nom}**: sa mémoire est libérée.`);
        dessiner(); majCommandes();
      }
    }

    // Commandes
    cmd.append(api.h('h3', { texte: 'Machine' }));
    const cap = api.h('select', {}, api.h('option', { value: '8', texte: '8 Go de mémoire vive' }), api.h('option', { value: '16', texte: '16 Go de mémoire vive' }));
    cap.addEventListener('change', () => { R.cap = +cap.value; progs.forEach(p => { p.ram += p.disque; p.disque = 0; }); equilibrer(); noter(`Mémoire vive: **${R.cap} Go**.`); dessiner(); });
    cmd.append(api.h('label', {}, cap));
    cmd.append(api.h('h3', { texte: 'Programmes' }));
    const lignesProg = {};
    for (const p of progs.filter(x => !x.fixe)) {
      const c = api.h('input', { type: 'checkbox' });
      c.addEventListener('change', () => ouvrir(p, c.checked));
      const b = api.h('button', { type: 'button', class: 'bouton secondaire', texte: 'Utiliser', onclick: () => premierPlan(p.id) });
      lignesProg[p.id] = { c, b };
      cmd.append(api.h('div', { class: 'rangee', style: 'flex-wrap: nowrap; align-items: center; justify-content: space-between' }, api.h('label', { style: 'margin: 2px 0' }, c, ` ${p.nom} (${nombre(p.go, 1)} Go)`), b));
    }
    cmd.append(api.h('h3', { texte: 'Ton rapport' }));
    const ecrire = api.h('button', { type: 'button', class: 'bouton secondaire', texte: 'Écrire un paragraphe', onclick: () => { R.rapport.ecrits++; noter(`Paragraphe ${R.rapport.ecrits} écrit: il n'existe qu'en **mémoire vive**.`); dessiner(); } });
    const enregistrer = api.h('button', { type: 'button', class: 'bouton secondaire', texte: 'Enregistrer', onclick: () => { R.rapport.enregistres = R.rapport.ecrits; transfert(true, 0.5); noter('Rapport **enregistré**: copié de la mémoire vive vers le stockage.', 'ok'); dessiner(); } });
    cmd.append(api.h('div', { class: 'rangee' }, ecrire, enregistrer));
    cmd.append(api.h('h3', { texte: 'Courant' }));
    const couper = api.h('button', { type: 'button', class: 'bouton', texte: 'Couper le courant' });
    couper.addEventListener('click', () => {
      if (R.allume) {
        const perdus = progs[2].ouvert ? R.rapport.ecrits - R.rapport.enregistres : 0;
        progs.forEach(p => { p.ouvert = false; p.ram = 0; p.disque = 0; });
        R.allume = false; R.premier = 'systeme'; R.rapport.ecrits = R.rapport.enregistres;
        noter(`**Coupure**: la mémoire vive s'efface.${perdus ? ` __${perdus} paragraphe(s) perdu(s)__.` : ''} Le stockage garde les fichiers enregistrés.`, 'alerte');
        couper.textContent = 'Rallumer';
        ecranNoir.setAttribute('opacity', 0.25);
      } else {
        const sys = progs[0];
        sys.ouvert = true; sys.ram = sys.go; R.allume = true;
        transfert(false, sys.go);
        noter('Démarrage: le système est recopié du stockage en mémoire vive. Les programmes sont à rouvrir.');
        couper.textContent = 'Couper le courant';
        ecranNoir.setAttribute('opacity', 0);
      }
      dessiner(); majCommandes();
    });
    cmd.append(couper);
    cmd.append(api.h('h3', { texte: 'État' }));
    const v = statistiques(api, cmd, [['demande', 'Mémoire demandée'], ['ram', 'En mémoire vive'], ['disque', 'Dans le fichier d’échange'], ['bascule', 'Dernière bascule'], ['rapport', 'Rapport']]);
    v.bascule.textContent = '–';
    cmd.append(api.h('h3', { texte: 'Évènements' }));
    const noter = journal(api, cmd);
    function majCommandes() {
      for (const p of progs.filter(x => !x.fixe)) {
        const l = lignesProg[p.id];
        l.c.checked = p.ouvert; l.c.disabled = !R.allume;
        l.b.disabled = !p.ouvert || !R.allume;
      }
      const texteOuvert = progs[2].ouvert && R.allume;
      ecrire.disabled = !texteOuvert; enregistrer.disabled = !texteOuvert;
    }
    expl.append(
      api.h('p', { html: api.balisage("Chaque couleur est un programme. Ouvre-les un à un sur **8 Go**: quand la demande dépasse la mémoire vive, le système **chasse sur le disque** les pages du programme le moins récemment utilisé (points rouges). Repasse ensuite à ce programme avec «Utiliser»: __il faut tout relire, d'où l'attente__.") }),
      api.h('p', { html: api.balisage("Passe à **16 Go**: plus rien ne déborde. Puis ouvre le traitement de texte, écris deux paragraphes, enregistre-en un seul et **coupe le courant**: la mémoire vive est vide, seul ce qui a été **enregistré** reste sur le stockage.") })
    );
    dessiner(); majCommandes();
    api.boucle(dt => {
      R.activite = Math.max(0, R.activite - 40 * dt);
      activite.textContent = R.allume ? `Activité du disque: ${Math.round(R.activite)} %` : 'Éteint';
      activite.setAttribute('fill', R.activite > 50 ? 'var(--brique)' : 'var(--encre-douce)');
      paq.maj(dt);
    });
  };

  /* =====================================================================
     PLONGÉE 4 (micrologiciel): du bouton au bureau, avec des pannes
     ===================================================================== */
  simulations.demarrage = (hote, api) => {
    const { svg, cmd, expl } = cadre(hote, api, '0 0 900 440');
    const pos = { alim: [110, 110], uefi: [320, 110], cpu: [540, 110], ram: [540, 300], disque: [320, 300], ecran: [775, 205] };
    zone(api, svg, 215, 40, 450, 340, 'zone-accent', 'Carte mère');
    [['alim', 'uefi'], ['uefi', 'cpu'], ['cpu', 'ram'], ['disque', 'ram'], ['uefi', 'disque'], ['cpu', 'ecran']].forEach(([a, b]) =>
      api.el('line', { class: 'fil', x1: pos[a][0], y1: pos[a][1], x2: pos[b][0], y2: pos[b][1] }, svg));
    const el = {
      alim: machine(api, svg, { x: 110, y: 110, l: 130, h: 54, titre: 'Alimentation', sous: '12 V · 5 V · 3,3 V' }),
      uefi: machine(api, svg, { x: 320, y: 110, l: 140, h: 54, titre: 'Micrologiciel', sous: 'UEFI, puce flash' }),
      cpu: machine(api, svg, { x: 540, y: 110, l: 130, h: 54, titre: 'Processeur', sous: '' }),
      ram: machine(api, svg, { x: 540, y: 300, l: 140, h: 54, titre: 'Mémoire vive', sous: 'vide' }),
      disque: machine(api, svg, { x: 320, y: 300, l: 140, h: 54, titre: 'Disque', sous: 'chargeur, noyau' }),
      ecran: machine(api, svg, { x: 775, y: 205, l: 170, h: 120, titre: 'Écran', sous: '', classe: '' })
    };
    el.ecran.t.setAttribute('y', -38);
    const ecranTexte = api.el('text', { x: 775, y: 212, class: 'paquet-etiquette', 'text-anchor': 'middle', texte: '' }, svg);
    const bouton = api.el('g', { class: 'machine', transform: 'translate(110 300)' }, svg);
    api.el('circle', { r: 30, fill: '#fff', stroke: 'var(--encre-douce)', 'stroke-width': 1.5 }, bouton);
    api.el('path', { d: 'M0 -14 V-2 M-9 -9 A13 13 0 1 0 9 -9', fill: 'none', stroke: 'var(--encre)', 'stroke-width': 3, 'stroke-linecap': 'round' }, bouton);
    api.el('text', { y: 52, class: 'petit', texte: 'bouton' }, bouton);
    const paquet = api.el('g', { class: 'paquet' }, svg);
    api.el('circle', { r: 8 }, paquet);
    const etq = api.el('text', { x: 12, y: -11, class: 'paquet-etiquette', texte: '' }, paquet);
    paquet.style.display = 'none';

    const P = { barrette: false, disque: false, support: 'ssd' };
    const T = () => P.support === 'ssd' ? { charge: 1, noyau: 4, bureau: 6 } : { charge: 4, noyau: 25, bureau: 40 };
    function etapes() {
      const t = T();
      const liste = [
        { de: [110, 270], vers: 'alim', actifs: ['alim'], porte: 'appui', ecran: '', temps: 0.5, texte: "Appui sur le **bouton**: la carte mère demande à l'**alimentation** de fournir ses tensions. Quand elles sont stables, elle libère le processeur." },
        { de: 'cpu', vers: 'uefi', actifs: ['cpu', 'uefi'], porte: '1re instruction', ecran: '', temps: 0.1, texte: "Le **processeur** démarre et lit sa toute première instruction à une **adresse fixe**: celle de la puce du **micrologiciel**. La mémoire vive n'est pas encore utilisable." },
        { de: 'uefi', vers: 'ram', actifs: ['uefi', 'ram'], porte: 'autotest', ecran: '', temps: 1.5, panne: P.barrette && 'barrette', texte: "**Autotest**: le micrologiciel vérifie le processeur, **initialise la mémoire vive** (il règle sa fréquence et ses délais), puis la carte graphique." },
        { de: 'uefi', vers: 'ecran', actifs: ['uefi', 'ecran'], porte: 'logo', ecran: 'logo du fabricant', temps: 1, texte: "Le matériel répond: le micrologiciel initialise les connecteurs PCIe et USB et affiche le **logo du fabricant**. C'est le moment où une touche ouvre ses réglages." },
        { de: 'uefi', vers: 'disque', actifs: ['uefi', 'disque'], porte: 'cherche', ecran: 'logo du fabricant', temps: 0.5, panne: P.disque && 'disque', texte: "Il lit l'**ordre de démarrage** et cherche un disque qui contient un **chargeur d'amorçage**." },
        { de: 'disque', vers: 'ram', actifs: ['disque', 'ram'], porte: 'chargeur', ecran: 'logo du fabricant', temps: t.charge, ram: 'chargeur', texte: "Le **chargeur d'amorçage** est **copié du disque en mémoire vive**, et le processeur l'exécute. Le micrologiciel a fini son travail." },
        { de: 'disque', vers: 'ram', actifs: ['disque', 'ram', 'cpu'], porte: 'noyau', ecran: 'cercle qui tourne', temps: t.noyau, ram: 'noyau du système', texte: "Le chargeur copie le **noyau** du système d'exploitation en mémoire vive et lui **passe la main**. Dès lors, c'est le système qui gère le matériel." },
        { de: 'cpu', vers: 'ecran', actifs: ['cpu', 'ram', 'disque', 'ecran'], porte: 'bureau', ecran: 'bureau', temps: t.bureau, ram: 'noyau, pilotes, services', texte: "Le noyau charge les **pilotes**, lance les **services**, puis l'écran de connexion et le **bureau**. Tout ce qui travaille est maintenant **en mémoire vive**." }
      ];
      const i = liste.findIndex(e => e.panne);
      if (i >= 0) {
        const e = liste[i];
        liste.length = i + 1;
        if (e.panne === 'barrette') Object.assign(e, { ecran: 'écran noir · bips', porte: 'échec', erreur: true, texte: "__Aucune barrette ne répond__: l'autotest échoue **avant même d'afficher quoi que ce soit**. Le micrologiciel signale l'erreur par des **bips** (ou un voyant). Le disque n'a même pas été lu." });
        else Object.assign(e, { ecran: 'Aucun périphérique de démarrage', porte: 'rien', erreur: true, texte: "__Aucun disque de démarrage__: le matériel fonctionne (le logo s'est affiché), mais le micrologiciel ne trouve **aucun chargeur d'amorçage**. Il affiche un message et attend." });
      }
      return liste;
    }
    let liste = etapes(), idx = -1, jeton = 0;
    const compteur = api.h('p', { class: 'sim-compteur' });
    const texte = api.h('p');
    const prec = api.h('button', { type: 'button', class: 'bouton secondaire', texte: 'Précédent' });
    const suiv = api.h('button', { type: 'button', class: 'bouton', texte: 'Appuyer sur le bouton' });
    cmd.append(api.h('h3', { texte: 'Démarrage' }), api.h('div', { class: 'rangee' }, prec, suiv));
    cmd.append(api.h('h3', { texte: 'Provoquer une panne' }));
    const cBarrette = api.h('input', { type: 'checkbox' });
    const cDisque = api.h('input', { type: 'checkbox' });
    cmd.append(api.h('label', {}, cBarrette, ' Retirer la barrette de mémoire vive'), api.h('label', {}, cDisque, ' Débrancher le disque'));
    cmd.append(api.h('h3', { texte: 'Stockage' }));
    const support = api.h('select', {}, api.h('option', { value: 'ssd', texte: 'SSD NVMe' }), api.h('option', { value: 'hdd', texte: 'Disque dur' }));
    cmd.append(api.h('label', {}, support));
    cmd.append(api.h('h3', { texte: 'Temps écoulé' }));
    const v = statistiques(api, cmd, [['temps', 'Depuis l’appui'], ['etat', 'État']]);
    function reprendre() { P.barrette = cBarrette.checked; P.disque = cDisque.checked; P.support = support.value; liste = etapes(); aller(-1); }
    [cBarrette, cDisque, support].forEach(c => c.addEventListener('change', reprendre));
    expl.append(compteur, texte,
      api.h('p', { html: api.balisage("Essaie les deux pannes: la **barrette** arrête tout pendant l'autotest (bips, écran noir); le **disque** laisse passer le logo puis bloque. Le moment où ça s'arrête dit **quelle pièce** est en cause.") }));

    async function aller(i) {
      idx = i;
      const monJeton = ++jeton;
      const fini = i === liste.length - 1;
      prec.disabled = i < 0;
      suiv.textContent = i < 0 ? 'Appuyer sur le bouton' : fini ? 'Éteindre et recommencer' : 'Suivant';
      for (const g of Object.values(el)) { g.g.classList.remove('surligne'); g.g.classList.remove('en-panne'); }
      el.ram.g.classList.toggle('en-panne', P.barrette);
      el.disque.g.classList.toggle('en-panne', P.disque);
      el.ram.s.textContent = P.barrette ? 'absente' : 'vide';
      el.cpu.s.textContent = '';
      if (i < 0) {
        compteur.textContent = 'Ordinateur éteint';
        texte.innerHTML = api.balisage("Tout est éteint: la **mémoire vive est vide**. Seuls la puce du micrologiciel et le disque ont gardé leur contenu. Appuie sur le bouton.");
        ecranTexte.textContent = 'éteint'; paquet.style.display = 'none';
        v.temps.textContent = '0 s'; v.etat.textContent = 'éteint';
        return;
      }
      const e = liste[i];
      compteur.textContent = `Étape ${i + 1} / ${liste.length}`;
      texte.innerHTML = api.balisage(e.texte);
      e.actifs.forEach(k => el[k].g.classList.add('surligne'));
      let ramTexte = '';
      for (let j = 0; j <= i; j++) if (liste[j].ram) ramTexte = liste[j].ram;
      if (ramTexte) el.ram.s.textContent = ramTexte;
      el.cpu.s.textContent = i >= 5 ? 'exécute le système' : i >= 1 ? 'exécute l’UEFI' : '';
      ecranTexte.textContent = e.ecran;
      const t = liste.slice(0, i + 1).reduce((a, x) => a + x.temps, 0);
      v.temps.textContent = `${nombre(t, 1)} s`;
      v.etat.textContent = e.erreur ? 'bloqué' : fini ? 'prêt' : 'démarre';
      ecranTexte.setAttribute('fill', e.erreur ? 'var(--brique)' : 'var(--encre)');
      const a = Array.isArray(e.de) ? e.de : pos[e.de], b = pos[e.vers];
      paquet.setAttribute('class', `paquet ${e.erreur ? 'paquet-erreur' : ''}`);
      etq.textContent = e.porte;
      paquet.style.display = '';
      const f = api.chemin([a, b]);
      await api.animer(1100, p => {
        if (monJeton !== jeton) return;
        const [x, y] = f(api.adoucir(p));
        paquet.setAttribute('transform', `translate(${x} ${y})`);
      });
    }
    prec.addEventListener('click', () => aller(Math.max(-1, idx - 1)));
    suiv.addEventListener('click', () => aller(idx === liste.length - 1 ? -1 : idx + 1));
    aller(-1);
    return { arreter() { jeton++; } };
  };

  /* =====================================================================
     PLONGÉE 5 (calcul parallèle): processeur ou carte graphique, selon la taille
     ===================================================================== */
  simulations.parallele = (hote, api) => {
    const { svg, cmd, expl } = cadre(hote, api, '0 0 900 460');
    /* Modèle simplifié, ordres de grandeur d'une machine de bureau récente (nombres de 8 octets):
       processeur vectorisé: 1 µs de lancement + lecture à 50 Go/s (le produit scalaire est limité par la mémoire);
       boucle Python: 50 ns par paire; carte graphique: 10 µs de lancement, copie PCIe (10 µs de latence + 25 Go/s),
       calcul à 900 Go/s dans sa mémoire vidéo, 10 µs pour rapatrier le résultat. */
    const modele = (n, R) => {
      const octets = 16 * n;
      const cpu = R.python ? 1e-6 + 50e-9 * n : 1e-6 + octets / 50e9;
      const copie = R.dejaCopie ? 0 : 10e-6 + octets / 25e9;
      const gpuCalc = 10e-6 + octets / 900e9;
      return { cpu: cpu * R.repet, copie, gpuCalc: gpuCalc * R.repet, retour: 10e-6 * R.repet, gpu: copie + (gpuCalc + 10e-6) * R.repet };
    };
    api.el('text', { x: 24, y: 36, class: 'zone-etiquette', texte: 'Calculer a @ b' }, svg);
    const titreN = api.el('text', { x: 24, y: 58, class: 'paquet-etiquette', texte: '' }, svg);
    // Couloir du processeur: 8 cœurs
    zone(api, svg, 20, 80, 860, 130, 'zone-accent', 'Processeur: 8 cœurs, unités vectorielles');
    const coeurs = [];
    for (let i = 0; i < 8; i++) coeurs.push(api.el('rect', { x: 40 + i * 34, y: 120, width: 28, height: 28, rx: 5, fill: '#fff', stroke: 'var(--encre-douce)' }, svg));
    const barreCpu = api.el('rect', { x: 330, y: 125, width: 0, height: 22, rx: 4, fill: 'var(--accent)' }, svg);
    const texteCpu = api.el('text', { x: 330, y: 175, class: 'paquet-etiquette', texte: '' }, svg);
    // Couloir de la carte graphique: 128 petits cœurs (symboliques) et la copie par le bus PCIe
    zone(api, svg, 20, 230, 860, 200, 'zone-ambre', 'Carte graphique: des milliers de petits cœurs');
    const petits = [];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 16; c++) petits.push(api.el('rect', { x: 40 + c * 17, y: 268 + r * 15, width: 12, height: 10, rx: 2, fill: '#fff', stroke: 'var(--encre-douce)' }, svg));
    const barreCopie = api.el('rect', { x: 330, y: 280, width: 0, height: 22, rx: 4, fill: 'var(--brique)' }, svg);
    const barreGpu = api.el('rect', { x: 330, y: 280, width: 0, height: 22, rx: 4, fill: 'var(--ambre)' }, svg);
    const texteGpu = api.el('text', { x: 330, y: 330, class: 'paquet-etiquette', texte: '' }, svg);
    const legende = api.el('text', { x: 330, y: 352, class: 'paquet-etiquette', texte: 'rouge: copie vers la mémoire vidéo · ambre: calcul et retour du résultat' }, svg);
    const verdict = api.el('text', { x: 330, y: 400, class: 'zone-etiquette', texte: '' }, svg);
    legende.setAttribute('fill', 'var(--encre-douce)');

    const tailles = [3, 10, 100, 1e3, 1e4, 1e5, 1e6, 1e7, 1e8];
    const R = { i: 0, python: false, dejaCopie: false, repet: 1 };
    let anim = { t: 0, total: 0, actif: false };
    // Commandes
    cmd.append(api.h('h3', { texte: 'Taille des vecteurs' }));
    const sortieN = api.h('b', { texte: '3' });
    const curseurN = api.h('input', { type: 'range', min: 0, max: tailles.length - 1, value: 0 });
    curseurN.addEventListener('input', () => { R.i = +curseurN.value; calculer(); });
    cmd.append(api.h('label', {}, 'Nombres par vecteur: ', sortieN, curseurN));
    cmd.append(api.h('h3', { texte: 'Conditions' }));
    const cPython = api.h('input', { type: 'checkbox' });
    const cCopie = api.h('input', { type: 'checkbox' });
    const cRepet = api.h('input', { type: 'checkbox' });
    cPython.addEventListener('change', () => { R.python = cPython.checked; calculer(); });
    cCopie.addEventListener('change', () => { R.dejaCopie = cCopie.checked; calculer(); });
    cRepet.addEventListener('change', () => { R.repet = cRepet.checked ? 1000 : 1; calculer(); });
    cmd.append(
      api.h('label', {}, cPython, ' Processeur: boucle Python au lieu de ', api.h('code', { texte: 'a @ b' })),
      api.h('label', {}, cCopie, ' Données déjà dans la mémoire vidéo'),
      api.h('label', {}, cRepet, ' Refaire 1 000 calculs sur les mêmes données (copie une seule fois)'));
    cmd.append(api.h('button', { type: 'button', class: 'bouton', texte: 'Lancer', onclick: () => { anim = { t: 0, actif: true }; } }));
    cmd.append(api.h('h3', { texte: 'Temps estimés' }));
    const v = statistiques(api, cmd, [['cpu', 'Processeur'], ['copie', 'Copie vers la carte'], ['gpu', 'Carte graphique, copie comprise'], ['rapport', 'Gagnant']]);
    cmd.append(api.h('h3', { texte: 'Essais' }));
    const noter = journal(api, cmd);
    expl.append(
      api.h('p', { html: api.balisage("Le résultat du fil rouge, **65**, est le même des deux côtés: seule la **durée** change. Les temps sont des **ordres de grandeur** d'une machine de bureau récente.") }),
      api.h('p', { html: api.balisage("Avec **3 nombres**, la carte graphique perd: lancer le calcul et copier les données coûte des dizaines de fois plus que le calcul. Même avec 100 millions, __un seul produit scalaire ne lui suffit pas__: il y a trop peu de calcul par octet copié, la copie l'emporte.") }),
      api.h('p', { html: api.balisage("Coche «données déjà dans la mémoire vidéo» ou «refaire 1 000 calculs»: la copie est **amortie** et la carte graphique gagne nettement. Coche enfin la **boucle Python**: le processeur devient des centaines de fois plus lent, c'est l'intérêt de la **vectorisation**.") })
    );

    let dernier = null;
    function calculer() {
      const n = tailles[R.i];
      sortieN.textContent = nombre(n);
      titreN.textContent = n === 3 ? '[10, 2, 1] @ [5, 5, 5] = 65, le fil rouge' : `deux vecteurs de ${nombre(n)} nombres (${nombre(16 * n / 1e6, 16 * n < 1e6 ? 3 : 0)} Mo à lire)`;
      const m = modele(n, R);
      v.cpu.textContent = duree(m.cpu);
      v.copie.textContent = m.copie ? duree(m.copie) : 'aucune';
      v.gpu.textContent = duree(m.gpu);
      const gagnant = m.cpu <= m.gpu ? 'processeur' : 'carte graphique';
      const facteur = Math.max(m.cpu, m.gpu) / Math.min(m.cpu, m.gpu);
      v.rapport.textContent = `${gagnant}, ×${nombre(facteur, facteur < 10 ? 1 : 0)}`;
      verdict.textContent = `${gagnant === 'processeur' ? 'Le processeur' : 'La carte graphique'} gagne, ${nombre(facteur, facteur < 10 ? 1 : 0)} fois plus rapide`;
      verdict.setAttribute('fill', gagnant === 'processeur' ? 'var(--accent)' : 'var(--ambre)');
      const max = Math.max(m.cpu, m.gpu), L = 520;
      barreCpu.setAttribute('width', Math.max(2, L * m.cpu / max));
      barreCopie.setAttribute('width', Math.max(m.copie ? 2 : 0, L * m.copie / max));
      barreGpu.setAttribute('x', 330 + L * m.copie / max);
      barreGpu.setAttribute('width', Math.max(2, L * (m.gpu - m.copie) / max));
      texteCpu.textContent = `${duree(m.cpu)}${R.python ? ' (boucle Python)' : ''}`;
      texteGpu.textContent = `${duree(m.gpu)}${m.copie ? ` dont copie ${duree(m.copie)}` : ''}`;
      const cle = `${n}-${R.python}-${R.dejaCopie}-${R.repet}`;
      if (cle !== dernier) {
        dernier = cle;
        noter(`${nombre(n)} nombres${R.repet > 1 ? ' × 1 000 calculs' : ''}: processeur **${duree(m.cpu)}**, carte graphique **${duree(m.gpu)}** → ${gagnant === 'processeur' ? '**processeur**' : '**carte graphique**'}.`, gagnant === 'processeur' ? '' : 'ok');
      }
      anim = { t: 0, actif: true };
    }
    calculer();
    /* Animation: 3 secondes pour le plus long des deux; les cœurs s'allument pendant le calcul */
    api.boucle(dt => {
      if (!anim.actif) return;
      anim.t += dt;
      const m = modele(tailles[R.i], R), max = Math.max(m.cpu, m.gpu), p = anim.t / 3;
      const pCpu = p * max / m.cpu, pGpu = p * max;
      coeurs.forEach((c, i) => c.setAttribute('fill', pCpu < 1 && (R.python ? i === 0 : true) ? 'var(--accent-clair)' : '#fff'));
      const enCalcul = pGpu > m.copie && pGpu < m.gpu;
      const actifs = Math.min(petits.length, Math.max(3, Math.round(petits.length * Math.min(1, tailles[R.i] / 1e4))));
      petits.forEach((c, i) => c.setAttribute('fill', enCalcul && i < actifs ? 'var(--ambre-clair)' : '#fff'));
      if (p >= 1.05) { anim.actif = false; coeurs.forEach(c => c.setAttribute('fill', '#fff')); petits.forEach(c => c.setAttribute('fill', '#fff')); }
    });
  };
})();
