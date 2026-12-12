/* Scènes et plongées du mandataire inverse.
   scenes[nom](groupe, api)        : dessin animé de la figure centrale, en coordonnées de la carte.
   simulations[nom](hote, api)     : plongée interactive ; renvoie { arreter() } si besoin. */
(() => {
  const { scenes, simulations } = Conceptor;
  const hasard = tab => tab[Math.floor(Math.random() * tab.length)];

  /* ---------- Petits outils de dessin ---------- */
  function machine(api, parent, { x, y, l = 100, h = 50, titre, sous, classe = '' }) {
    const g = api.el('g', { class: `machine ${classe}`, transform: `translate(${x} ${y})` }, parent);
    api.el('rect', { x: -l / 2, y: -h / 2, width: l, height: h, rx: 10 }, g);
    const t = api.el('text', { y: sous ? -3 : 5, texte: titre }, g);
    const s = api.el('text', { y: 14, class: 'petit', texte: sous || '' }, g);
    return { g, t, s };
  }
  function ecran(api, parent, x, y, titre) {
    const g = api.el('g', { class: 'machine', transform: `translate(${x} ${y})` }, parent);
    api.el('rect', { x: -20, y: -16, width: 40, height: 27, rx: 4 }, g);
    api.el('path', { class: 'corps', d: 'M-9 17 h18 M0 11 v6' }, g);
    if (titre) api.el('text', { y: 33, class: 'petit', texte: titre }, g);
    return g;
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

  /* =====================================================================
     SCÈNE CENTRALE : le flux permanent Internet → mandataire → réseau privé
     ===================================================================== */
  scenes['flux-central'] = (g, api) => {
    const fils = api.el('g', {}, g);
    zone(api, g, 92, -160, 196, 320, 'zone-privee', 'Réseau privé');
    api.el('text', { x: -282, y: -138, class: 'zone-etiquette', texte: 'Internet' }, g);
    const yC = [-90, 5, 100], yS = [-88, 8, 104];
    const noms = [['Site', 'page d’accueil'], ['API', 'données'], ['Images', 'fichiers']];
    yC.forEach(y => ecran(api, g, -228, y, 'visiteur'));
    yS.forEach((y, i) => machine(api, g, { x: 192, y, l: 104, h: 46, titre: noms[i][0], sous: noms[i][1] }));
    const m = machine(api, g, { x: 0, y: 0, l: 136, h: 128, titre: '', classe: 'machine-mandataire' });
    m.t.remove(); m.s.remove();
    api.el('text', { y: -22, texte: 'Mandataire' }, m.g);
    api.el('text', { y: -3, texte: 'inverse' }, m.g);
    api.el('text', { y: 24, class: 'petit', texte: 'reçoit · choisit' }, m.g);
    api.el('text', { y: 40, class: 'petit', texte: 'transmet · renvoie' }, m.g);
    api.el('text', { x: 0, y: 160, class: 'paquet-etiquette', 'text-anchor': 'middle', texte: 'bleu : requête · ambre : réponse' }, g);
    yC.forEach(y => api.el('path', { class: 'fil', d: `M-205 ${y} L-68 ${y * 0.35}` }, fils));
    yS.forEach(y => api.el('path', { class: 'fil', d: `M68 ${y * 0.35} L140 ${y}` }, fils));
    const paq = api.paquets(api.el('g', {}, g));
    let attente = 0;
    api.boucle(dt => {
      attente -= dt;
      if (attente <= 0) {
        attente = 0.8;
        const yc = hasard(yC), ys = hasard(yS);
        const aller = [[-205, yc], [-68, yc * 0.35], [68, ys * 0.35], [140, ys]];
        paq.envoyer({
          points: aller, duree: 2, rayon: 6,
          fin: () => paq.envoyer({ points: [...aller].reverse(), duree: 2, rayon: 6, classe: 'paquet paquet-reponse' })
        });
      }
      paq.maj(dt);
    });
  };

  /* =====================================================================
     PLONGÉE 1 : le trajet d'une requête, pas à pas
     ===================================================================== */
  simulations.trajet = (hote, api) => {
    const { svg, cmd, expl } = cadre(hote, api, '0 0 900 440');
    const pos = { nav: [110, 260], dns: [300, 80], mand: [480, 260], site: [770, 110], api: [770, 260], images: [770, 380] };
    zone(api, svg, 615, 40, 270, 385, 'zone-privee', 'Réseau privé');
    api.el('text', { x: 24, y: 34, class: 'zone-etiquette', texte: 'Internet' }, svg);
    const fils = [['nav', 'dns'], ['nav', 'mand'], ['mand', 'site'], ['mand', 'api'], ['mand', 'images']];
    fils.forEach(([a, b]) => api.el('line', { class: 'fil', x1: pos[a][0], y1: pos[a][1], x2: pos[b][0], y2: pos[b][1] }, svg));
    const el = {
      nav: ecran(api, svg, ...pos.nav, 'ton navigateur'),
      dns: machine(api, svg, { x: pos.dns[0], y: pos.dns[1], l: 120, h: 50, titre: 'DNS', sous: 'annuaire des noms' }).g,
      mand: machine(api, svg, { x: pos.mand[0], y: pos.mand[1], l: 140, h: 80, titre: 'Mandataire', sous: '203.0.113.10', classe: 'machine-mandataire' }).g,
      site: machine(api, svg, { x: pos.site[0], y: pos.site[1], titre: 'Site', sous: '10.0.0.11' }).g,
      api: machine(api, svg, { x: pos.api[0], y: pos.api[1], titre: 'API', sous: '10.0.0.12' }).g,
      images: machine(api, svg, { x: pos.images[0], y: pos.images[1], titre: 'Images', sous: '10.0.0.13' }).g
    };
    const regle = bulle(api, svg, 400, 360, ['Règle : /api/ → serveur API']);
    regle.style.display = 'none';
    const paquet = api.el('g', { class: 'paquet' }, svg);
    api.el('circle', { r: 9 }, paquet);
    paquet.style.display = 'none';

    const etapes = [
      { de: 'nav', vers: 'dns', texte: "Tu tapes *exemple.fr/api/meteo*. Le navigateur doit d'abord trouver l'adresse du site : il interroge le **DNS**.", msg: "Quelle est l'adresse de exemple.fr ?" },
      { de: 'dns', vers: 'nav', classe: 'paquet-reponse', texte: "Le DNS répond avec **l'adresse du mandataire**. Les adresses des serveurs internes n'apparaissent nulle part.", msg: 'exemple.fr  →  203.0.113.10' },
      { de: 'nav', vers: 'mand', texte: "Le navigateur envoie sa requête au mandataire, en croyant parler directement au site.", msg: 'GET /api/meteo HTTP/1.1\nHost: exemple.fr' },
      { actifs: ['mand', 'api'], regle: true, texte: "Le mandataire **lit le chemin** `/api/…` et applique sa **règle de routage** : direction le serveur API.", msg: 'chemin /api/meteo\n→ règle « /api/ »\n→ serveur API (10.0.0.12)' },
      { de: 'mand', vers: 'api', texte: "Il **transmet** la requête au serveur API, en ajoutant l'adresse du vrai visiteur dans un en-tête, sinon elle serait perdue.", msg: 'GET /api/meteo HTTP/1.1\nHost: exemple.fr\nX-Forwarded-For: 198.51.100.7' },
      { de: 'api', vers: 'mand', classe: 'paquet-reponse', texte: "Le serveur API calcule la réponse et la renvoie… **au mandataire**, puisque c'est lui qui l'a contacté.", msg: 'HTTP/1.1 200 OK\n{ "temps": "ensoleillé" }' },
      { de: 'mand', vers: 'nav', classe: 'paquet-reponse', texte: "Le mandataire **renvoie la réponse** au navigateur (et peut en garder une copie en cache). Le navigateur n'a jamais su que le serveur API existait.", msg: 'HTTP/1.1 200 OK\n{ "temps": "ensoleillé" }' }
    ];
    const compteur = api.h('p', { class: 'allegorie-titre' });
    const message = api.h('pre', {}, api.h('code'));
    const prec = api.h('button', { type: 'button', class: 'bouton secondaire', texte: 'Précédent' });
    const suiv = api.h('button', { type: 'button', class: 'bouton', texte: 'Suivant' });
    cmd.append(api.h('h3', { texte: 'Message en transit' }), message, api.h('div', { class: 'rangee' }, prec, suiv));
    const texte = api.h('p');
    expl.append(compteur, texte);
    let idx = 0, jeton = 0;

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
      for (const [k, g] of Object.entries(el)) g.classList.toggle('surligne', actifs.includes(k));
      regle.style.display = e.regle ? '' : 'none';
      if (!e.de) { paquet.style.display = 'none'; return; }
      paquet.setAttribute('class', `paquet ${e.classe || ''}`);
      paquet.style.display = '';
      const f = api.chemin([pos[e.de], pos[e.vers]]);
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
     PLONGÉE 2 : le routage selon le nom et le chemin
     ===================================================================== */
  simulations.routage = (hote, api) => {
    const { svg, cmd, expl } = cadre(hote, api, '0 0 900 450');
    const M = [370, 225], N = [95, 225];
    const S = {
      site: { y: 75, titre: 'Site', possede: c => c === '/' || c === '/apropos' },
      api: { y: 175, titre: 'API', possede: c => c.startsWith('/api/') },
      images: { y: 275, titre: 'Images', possede: c => c.startsWith('/images/') },
      boutique: { y: 375, titre: 'Boutique', possede: () => true }
    };
    zone(api, svg, 590, 20, 295, 415, 'zone-privee', 'Réseau privé');
    api.el('text', { x: 24, y: 34, class: 'zone-etiquette', texte: 'Internet' }, svg);
    api.el('line', { class: 'fil', x1: N[0], y1: N[1], x2: M[0], y2: M[1] }, svg);
    for (const s of Object.values(S)) {
      api.el('line', { class: 'fil', x1: M[0], y1: M[1], x2: 690, y2: s.y }, svg);
      s.g = machine(api, svg, { x: 745, y: s.y, l: 110, h: 46, titre: s.titre }).g;
    }
    ecran(api, svg, ...N, 'ton navigateur');
    const mand = machine(api, svg, { x: M[0], y: M[1], l: 140, h: 90, titre: 'Mandataire', sous: 'compare aux règles', classe: 'machine-mandataire' }).g;
    const paq = api.paquets(api.el('g', {}, svg));

    const regles = [
      { id: 'boutique', texte: 'Nom = boutique.exemple.fr', vers: 'boutique', hote: 'boutique.exemple.fr', actif: true },
      { id: 'api', texte: 'Chemin commence par /api/', vers: 'api', prefixe: '/api/', actif: true },
      { id: 'images', texte: 'Chemin commence par /images/', vers: 'images', prefixe: '/images/', actif: true },
      { id: 'defaut', texte: 'Tout le reste ( / )', vers: 'site', prefixe: '/', actif: true }
    ];
    const adresses = [
      ['exemple.fr', '/'], ['exemple.fr', '/apropos'], ['exemple.fr', '/api/meteo'],
      ['exemple.fr', '/images/logo.png'], ['boutique.exemple.fr', '/panier']
    ];
    function choisir(hoteDemande, chemin) {
      const parNom = regles.find(r => r.actif && r.hote === hoteDemande);
      if (parNom) return parNom;
      return regles.filter(r => r.actif && r.prefixe && chemin.startsWith(r.prefixe))
        .sort((a, b) => b.prefixe.length - a.prefixe.length)[0] || null;
    }

    cmd.append(api.h('h3', { texte: 'Envoyer une requête' }));
    const rangee = api.h('div', { class: 'rangee' });
    adresses.forEach(([h, c]) => rangee.append(api.h('button', { type: 'button', class: 'bouton secondaire', texte: (h === 'exemple.fr' ? '' : 'boutique.… ') + c, onclick: () => envoyer(h, c) })));
    const auto = api.h('input', { type: 'checkbox' });
    cmd.append(rangee, api.h('label', {}, auto, ' Envoi automatique'));
    cmd.append(api.h('h3', { texte: 'Règles du mandataire' }));
    for (const r of regles) {
      const c = api.h('input', { type: 'checkbox', checked: true });
      c.addEventListener('change', () => { r.actif = c.checked; });
      r.ligne = api.h('label', {}, c, ' ', api.h('code', { texte: r.texte }), ` → ${S[r.vers].titre}`);
      cmd.append(r.ligne);
    }
    cmd.append(api.h('h3', { texte: 'Décisions' }));
    const noter = journal(api, cmd);
    expl.append(
      api.h('p', { html: api.balisage("Le mandataire applique d'abord une règle **sur le nom** si elle existe, sinon la règle **de chemin la plus précise** (comme Nginx : le préfixe le plus long).") }),
      api.h('p', { html: api.balisage("Essaie : décoche la règle */images/* puis demande le logo. La requête tombe dans la règle générale et le serveur Site répond __404 : il n'a pas ce fichier__. Décoche aussi la règle générale : c'est alors le mandataire lui-même qui répond 404.") })
    );

    function envoyer(h, c) {
      const etiquette = (h === 'exemple.fr' ? '' : 'boutique… ') + c;
      paq.envoyer({
        points: [[N[0] + 24, N[1]], [M[0] - 70, M[1]]], duree: 0.9, etiquette,
        fin: () => {
          const r = choisir(h, c);
          mand.classList.add('surligne');
          setTimeout(() => mand.classList.remove('surligne'), 400);
          if (!r) {
            noter(`\`${h}${c}\` : aucune règle ne correspond → __404 renvoyée par le mandataire__`, 'alerte');
            paq.envoyer({ points: [[M[0] - 70, M[1]], [N[0] + 24, N[1]]], duree: 0.9, classe: 'paquet paquet-erreur', etiquette: '404' });
            return;
          }
          r.ligne.classList.remove('flash'); void r.ligne.offsetWidth; r.ligne.classList.add('flash');
          const s = S[r.vers];
          const trouve = s.possede(c);
          noter(`\`${h}${c}\` → règle « ${r.texte} » → **${s.titre}**${trouve ? '' : ' → __404, ce serveur n’a pas cette page__'}`, trouve ? 'ok' : 'alerte');
          const aller = [[M[0] + 70, M[1]], [690, s.y]];
          paq.envoyer({
            points: aller, duree: 0.9, etiquette,
            fin: () => {
              s.g.classList.add('surligne');
              setTimeout(() => s.g.classList.remove('surligne'), 500);
              paq.envoyer({
                points: [[690, s.y], [M[0] + 70, M[1]], [M[0] - 70, M[1]], [N[0] + 24, N[1]]], duree: 1.6,
                classe: `paquet ${trouve ? 'paquet-reponse' : 'paquet-erreur'}`, etiquette: trouve ? '200' : '404'
              });
            }
          });
        }
      });
    }
    let attente = 0;
    api.boucle(dt => {
      if (auto.checked) {
        attente -= dt;
        if (attente <= 0) { attente = 1.6; envoyer(...hasard(adresses)); }
      }
      paq.maj(dt);
    });
    envoyer('exemple.fr', '/api/meteo');
  };

  /* =====================================================================
     PLONGÉE 3 : la répartition de charge et la vérification de l'état
     ===================================================================== */
  simulations.repartition = (hote, api) => {
    const { svg, cmd, expl } = cadre(hote, api, '0 0 900 470');
    const M = [330, 235], XC = 75, XS = 700;
    const yClients = [135, 235, 335];
    zone(api, svg, 560, 18, 325, 434, 'zone-privee', 'Réseau privé');
    api.el('text', { x: 24, y: 34, class: 'zone-etiquette', texte: 'Internet' }, svg);
    yClients.forEach(y => { api.el('line', { class: 'fil', x1: XC + 22, y1: y, x2: M[0] - 72, y2: M[1] }, svg); ecran(api, svg, XC, y, 'visiteurs'); });
    const coucheServeurs = api.el('g', {}, svg);
    machine(api, svg, { x: M[0], y: M[1], l: 144, h: 96, titre: 'Mandataire', sous: 'répartit', classe: 'machine-mandataire' });
    const paq = api.paquets(api.el('g', {}, svg));

    const R = { n: 3, debit: 4, methode: 'tourniquet', lent: false, verif: true };
    let serveurs = [], tour = 0, horloge = 0, arrivee = 0, sonde = 1;
    const st = { ok: 0, ko: 0, cumul: 0 };

    function construire() {
      paq.vider();
      coucheServeurs.replaceChildren();
      serveurs = [];
      for (let i = 0; i < R.n; i++) {
        const y = R.n === 1 ? 235 : 70 + i * (330 / (R.n - 1));
        api.el('line', { class: 'fil', x1: M[0] + 72, y1: M[1], x2: XS - 62, y2: y }, coucheServeurs);
        const lent = R.lent && i === 1;
        const m = machine(api, coucheServeurs, { x: XS, y, l: 124, h: 50, titre: `Serveur ${i + 1}`, sous: lent ? 'deux fois plus lent' : 'en service' });
        m.g.style.cursor = 'pointer';
        m.g.setAttribute('tabindex', '0');
        m.g.setAttribute('role', 'button');
        api.el('rect', { x: XS + 70, y: y - 7, width: 100, height: 14, rx: 7, fill: '#eee9df' }, coucheServeurs);
        const barre = api.el('rect', { x: XS + 70, y: y - 7, width: 0, height: 14, rx: 7, fill: 'var(--accent)' }, coucheServeurs);
        const info = api.el('text', { x: XS + 70, y: y + 24, class: 'paquet-etiquette', texte: '' }, coucheServeurs);
        const s = { i, y, lent, file: [], enCours: null, reste: 0, enRoute: 0, panne: false, ecarte: false, traitees: 0, m, barre, info };
        const basculer = () => {
          s.panne = !s.panne;
          noter(s.panne ? `**Serveur ${i + 1}** tombe en panne.` : `**Serveur ${i + 1}** est réparé.`, s.panne ? 'alerte' : 'ok');
          if (s.panne) { // les requêtes en attente sont perdues
            const perdues = s.file.length + (s.enCours ? 1 : 0);
            s.file = []; s.enCours = null; st.ko += perdues;
          }
        };
        m.g.addEventListener('click', basculer);
        m.g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); basculer(); } });
        serveurs.push(s);
      }
      tour = 0;
    }
    const occupation = s => s.file.length + (s.enCours ? 1 : 0) + s.enRoute;
    function echec(depuis, yc) {
      paq.envoyer({ points: [...depuis, [M[0] - 72, M[1]], [XC + 22, yc]], duree: 1, classe: 'paquet paquet-erreur', fin: () => st.ko++ });
    }
    function nouvelle() {
      const yc = hasard(yClients);
      const req = { t0: horloge, yc };
      paq.envoyer({ points: [[XC + 22, yc], [M[0] - 72, M[1]]], duree: 0.5, fin: () => auMandataire(req) });
    }
    function auMandataire(req) {
      const eligibles = serveurs.filter(s => !s.ecarte);
      if (!eligibles.length) { echec([[M[0] - 72, M[1]]], req.yc); return; }
      const s = R.methode === 'tourniquet'
        ? eligibles[tour++ % eligibles.length]
        : eligibles.reduce((a, b) => (occupation(b) < occupation(a) ? b : a));
      s.enRoute++;
      paq.envoyer({ points: [[M[0] + 72, M[1]], [XS - 62, s.y]], duree: 0.5, fin: () => { s.enRoute--; auServeur(s, req); } });
    }
    function auServeur(s, req) {
      if (s.panne || s.file.length >= 25) { echec([[XS - 62, s.y], [M[0] + 72, M[1]]], req.yc); return; }
      s.file.push(req);
    }
    function repondre(s, req) {
      s.traitees++;
      paq.envoyer({
        points: [[XS - 62, s.y], [M[0] + 72, M[1]], [M[0] - 72, M[1]], [XC + 22, req.yc]], duree: 1, classe: 'paquet paquet-reponse',
        fin: () => { st.ok++; st.cumul += horloge - req.t0; }
      });
    }
    function sonder() {
      for (const s of serveurs) {
        paq.envoyer({
          points: [[M[0] + 72, M[1]], [XS - 62, s.y]], duree: 0.35, rayon: 4, classe: 'paquet paquet-sonde',
          fin: () => {
            if (s.ecarte !== s.panne) noter(s.panne ? `Vérification : **serveur ${s.i + 1} écarté**, il ne répond plus.` : `Vérification : **serveur ${s.i + 1} réintégré**.`, s.panne ? 'alerte' : 'ok');
            s.ecarte = s.panne;
          }
        });
      }
    }

    // Commandes
    const curseur = (nom, min, max, val, maj) => {
      const sortie = api.h('b', { texte: String(val) });
      const c = api.h('input', { type: 'range', min, max, value: val });
      c.addEventListener('input', () => { sortie.textContent = c.value; maj(+c.value); });
      cmd.append(api.h('label', {}, `${nom} : `, sortie, c));
    };
    cmd.append(api.h('h3', { texte: 'Réglages' }));
    curseur('Serveurs', 1, 5, R.n, v => { R.n = v; construire(); });
    curseur('Requêtes par seconde', 1, 10, R.debit, v => { R.debit = v; });
    const methode = api.h('select', {},
      api.h('option', { value: 'tourniquet', texte: 'Tourniquet (chacun son tour)' }),
      api.h('option', { value: 'moins', texte: 'Moins de connexions' }));
    methode.addEventListener('change', () => { R.methode = methode.value; noter(`Méthode : **${methode.selectedOptions[0].textContent}**.`); });
    cmd.append(api.h('label', {}, 'Méthode', methode));
    const lent = api.h('input', { type: 'checkbox' });
    lent.addEventListener('change', () => { R.lent = lent.checked; construire(); });
    const verif = api.h('input', { type: 'checkbox', checked: true });
    verif.addEventListener('change', () => { R.verif = verif.checked; noter(R.verif ? 'Vérification de l’état **activée**.' : 'Vérification de l’état **désactivée** : les pannes ne seront plus détectées.', R.verif ? 'ok' : 'alerte'); });
    cmd.append(api.h('label', {}, lent, ' Serveur 2 deux fois plus lent'), api.h('label', {}, verif, ' Vérification de l’état'));
    cmd.append(api.h('h3', { texte: 'Résultats' }));
    const v = statistiques(api, cmd, [['ok', 'Réponses réussies'], ['ko', 'Requêtes échouées'], ['moy', 'Temps de réponse moyen']]);
    cmd.append(api.h('button', { type: 'button', class: 'bouton secondaire', texte: 'Remettre à zéro', onclick: () => { st.ok = st.ko = st.cumul = 0; serveurs.forEach(s => { s.traitees = 0; }); } }));
    cmd.append(api.h('h3', { texte: 'Événements' }));
    const noter = journal(api, cmd, false);
    expl.append(
      api.h('p', { html: api.balisage("**Clique sur un serveur** pour le faire tomber en panne, puis à nouveau pour le réparer. La barre indique sa **file d'attente**.") }),
      api.h('p', { html: api.balisage("Bleu : requête · ambre : réponse · rouge : échec · petits cercles en pointillé : **vérification de l'état**. Sans vérification, __le mandataire continue d'envoyer des requêtes au serveur en panne__.") }),
      api.h('p', { html: api.balisage("Avec le tourniquet et un serveur lent, la file de ce serveur grossit ; passe à *moins de connexions* pour voir la différence.") })
    );
    construire();

    api.boucle(dt => {
      horloge += dt;
      arrivee -= dt;
      while (arrivee <= 0) { nouvelle(); arrivee += 1 / R.debit; }
      if (R.verif) { sonde -= dt; if (sonde <= 0) { sonde = 1.5; sonder(); } }
      else serveurs.forEach(s => { s.ecarte = false; });
      for (const s of serveurs) {
        if (s.panne) continue;
        if (!s.enCours && s.file.length) { s.enCours = s.file.shift(); s.reste = s.lent ? 1.1 : 0.55; }
        if (s.enCours) { s.reste -= dt; if (s.reste <= 0) { repondre(s, s.enCours); s.enCours = null; } }
      }
      paq.maj(dt);
      for (const s of serveurs) {
        const q = s.file.length + (s.enCours ? 1 : 0);
        s.barre.setAttribute('width', Math.min(1, q / 12) * 100);
        s.barre.setAttribute('fill', q > 8 ? 'var(--brique)' : q > 4 ? 'var(--ambre)' : 'var(--accent)');
        s.m.g.classList.toggle('en-panne', s.panne);
        s.m.s.textContent = s.panne ? (s.ecarte ? 'en panne · écarté' : 'en panne !') : (s.lent ? 'deux fois plus lent' : 'en service');
        s.info.textContent = `${s.traitees} traitées · file : ${q}`;
      }
      v.ok.textContent = st.ok;
      v.ko.textContent = st.ko;
      v.moy.textContent = st.ok ? `${(st.cumul / st.ok).toFixed(1)} s` : '–';
    });
  };

  /* =====================================================================
     PLONGÉE 4 : la mise en cache, ses gains et ses pièges
     ===================================================================== */
  simulations.cache = (hote, api) => {
    const { svg, cmd, expl } = cadre(hote, api, '0 0 900 420');
    const U = { Alice: [90, 120], Bruno: [90, 300] }, M = [420, 210], S = [770, 210];
    zone(api, svg, 640, 40, 245, 340, 'zone-privee', 'Réseau privé');
    for (const [nom, p] of Object.entries(U)) {
      api.el('line', { class: 'fil', x1: p[0] + 22, y1: p[1], x2: M[0] - 75, y2: M[1] }, svg);
      ecran(api, svg, ...p, nom);
    }
    api.el('line', { class: 'fil', x1: M[0] + 75, y1: M[1], x2: S[0] - 70, y2: S[1] }, svg);
    const mand = machine(api, svg, { x: M[0], y: M[1], l: 150, h: 96, titre: 'Mandataire', sous: 'avec cache', classe: 'machine-mandataire' });
    const serv = machine(api, svg, { x: S[0], y: S[1], l: 140, h: 60, titre: 'Serveur', sous: 'article : v1' });
    const paq = api.paquets(api.el('g', {}, svg));

    const R = { actif: true, duree: 20, panier: false };
    const cache = new Map();
    let version = 1, horloge = 0, auto = 0;
    const st = { hit: 0, miss: 0, recues: 0, lat: 0, n: 0 };
    const minuteries = [];
    const attendre = (s, fn) => minuteries.push({ t: horloge + s, fn });
    const de = nom => (/^[AEIOUYÉ]/i.test(nom) ? `d'${nom}` : `de ${nom}`);
    const produire = (qui, chemin) => chemin === '/logo.png' ? 'logo' : chemin === '/article/42' ? `article v${version}` : `panier ${de(qui)}`;
    const cachable = chemin => chemin !== '/panier' || R.panier;

    function verifier(qui, chemin, contenu, depuisCache) {
      const source = depuisCache ? 'depuis le **cache**' : 'depuis le serveur';
      if (chemin === '/panier' && contenu !== `panier ${de(qui)}`) noter(`⚠ **${qui}** a reçu le **${contenu}** ! Réponse personnelle servie ${source}.`, 'alerte');
      else if (chemin === '/article/42' && contenu !== `article v${version}`) noter(`Version périmée : **${qui}** lit « ${contenu} » alors que le serveur a la v${version}.`, 'alerte');
      else noter(`${qui} reçoit « ${contenu} » ${source}.`, depuisCache ? 'ok' : '');
    }
    function demander(qui, chemin) {
      const p = U[qui];
      paq.envoyer({
        points: [[p[0] + 22, p[1]], [M[0] - 75, M[1]]], duree: 0.6, etiquette: chemin,
        fin: () => {
          const e = cache.get(chemin);
          const retour = [[M[0] - 75, M[1]], [p[0] + 22, p[1]]];
          if (R.actif && cachable(chemin) && e && e.expire > horloge) {
            st.hit++; st.lat += 20; st.n++;
            mand.g.classList.add('surligne'); setTimeout(() => mand.g.classList.remove('surligne'), 400);
            paq.envoyer({ points: retour, duree: 0.6, classe: 'paquet paquet-cache', etiquette: e.contenu, fin: () => verifier(qui, chemin, e.contenu, true) });
            return;
          }
          if (R.actif && cachable(chemin)) st.miss++;
          paq.envoyer({
            points: [[M[0] + 75, M[1]], [S[0] - 70, S[1]]], duree: 0.6, etiquette: chemin,
            fin: () => {
              st.recues++;
              serv.g.classList.add('surligne');
              attendre(0.4, () => {
                serv.g.classList.remove('surligne');
                const contenu = produire(qui, chemin);
                paq.envoyer({
                  points: [[S[0] - 70, S[1]], [M[0] + 75, M[1]]], duree: 0.6, classe: 'paquet paquet-reponse', etiquette: contenu,
                  fin: () => {
                    if (R.actif && cachable(chemin)) cache.set(chemin, { contenu, expire: horloge + R.duree });
                    st.lat += 250; st.n++;
                    paq.envoyer({ points: retour, duree: 0.6, classe: 'paquet paquet-reponse', etiquette: contenu, fin: () => verifier(qui, chemin, contenu, false) });
                  }
                });
              });
            }
          });
        }
      });
    }

    // Commandes
    cmd.append(api.h('h3', { texte: 'Qui demande ?' }));
    let qui = 'Alice';
    const choixQui = api.h('div', { class: 'rangee' });
    for (const nom of Object.keys(U)) {
      const r = api.h('input', { type: 'radio', name: 'qui-cache', value: nom, checked: nom === qui });
      r.addEventListener('change', () => { qui = nom; });
      choixQui.append(api.h('label', {}, r, ` ${nom} `));
    }
    const boutons = api.h('div', { class: 'rangee' });
    ['/logo.png', '/article/42', '/panier'].forEach(c => boutons.append(api.h('button', { type: 'button', class: 'bouton secondaire', texte: c, onclick: () => demander(qui, c) })));
    const autoCase = api.h('input', { type: 'checkbox' });
    cmd.append(choixQui, boutons, api.h('label', {}, autoCase, ' Trafic automatique'));

    cmd.append(api.h('h3', { texte: 'Réglages du cache' }));
    const actif = api.h('input', { type: 'checkbox', checked: true });
    actif.addEventListener('change', () => { R.actif = actif.checked; if (!R.actif) cache.clear(); mand.s.textContent = R.actif ? 'avec cache' : 'sans cache'; });
    const sortieDuree = api.h('b', { texte: `${R.duree} s` });
    const duree = api.h('input', { type: 'range', min: 5, max: 60, value: R.duree });
    duree.addEventListener('input', () => { R.duree = +duree.value; sortieDuree.textContent = `${R.duree} s`; });
    const panier = api.h('input', { type: 'checkbox' });
    panier.addEventListener('change', () => { R.panier = panier.checked; if (!R.panier) cache.delete('/panier'); });
    cmd.append(
      api.h('label', {}, actif, ' Cache activé'),
      api.h('label', {}, 'Durée de conservation : ', sortieDuree, duree),
      api.h('label', {}, panier, ' Mettre aussi ', api.h('code', { texte: '/panier' }), ' en cache (erreur volontaire)'),
      api.h('button', { type: 'button', class: 'bouton secondaire', texte: 'Modifier l’article sur le serveur', onclick: () => { version++; serv.s.textContent = `article : v${version}`; noter(`L'auteur publie l'**article v${version}** sur le serveur.`); } })
    );
    cmd.append(api.h('h3', { texte: 'Contenu du cache' }));
    const tableCache = api.h('div', { class: 'sim-stats' });
    cmd.append(tableCache);
    cmd.append(api.h('h3', { texte: 'Résultats' }));
    const v = statistiques(api, cmd, [['hit', 'Trouvées dans le cache'], ['miss', 'Absentes du cache'], ['recues', 'Requêtes reçues par le serveur'], ['lat', 'Temps de réponse moyen']]);
    cmd.append(api.h('h3', { texte: 'Ce qu’ont reçu les visiteurs' }));
    const noter = journal(api, cmd);
    expl.append(
      api.h('p', { html: api.balisage("Vert : réponse **servie par le cache** (rapide, le serveur n'est pas dérangé) · ambre : réponse venue du serveur.") }),
      api.h('p', { html: api.balisage("Essaie : demande l'article, **modifie-le** sur le serveur, redemande-le. Tant que la durée de conservation court, __le cache sert l'ancienne version__.") }),
      api.h('p', { html: api.balisage("Puis coche « mettre aussi /panier en cache » : Alice demande son panier, puis Bruno demande le sien… __Bruno reçoit celui d'Alice__.") })
    );

    let rafraichir = 0;
    api.boucle(dt => {
      horloge += dt;
      for (let i = minuteries.length - 1; i >= 0; i--) if (minuteries[i].t <= horloge) { const m = minuteries.splice(i, 1)[0]; m.fn(); }
      for (const [c, e] of cache) if (e.expire <= horloge) cache.delete(c);
      if (autoCase.checked) {
        auto -= dt;
        if (auto <= 0) { auto = 1.3; demander(hasard(Object.keys(U)), Math.random() < 0.2 ? '/panier' : hasard(['/logo.png', '/article/42'])); }
      }
      paq.maj(dt);
      rafraichir -= dt;
      if (rafraichir <= 0) {
        rafraichir = 0.2;
        tableCache.replaceChildren(...(cache.size ? [...cache].flatMap(([c, e]) => [
          api.h('span', { html: `<code>${api.echapper(c)}</code> « ${api.echapper(e.contenu)} »` }),
          api.h('b', { texte: `${Math.ceil(e.expire - horloge)} s` })
        ]) : [api.h('span', { texte: 'vide' })]));
        v.hit.textContent = st.hit;
        v.miss.textContent = st.miss;
        v.recues.textContent = st.recues;
        v.lat.textContent = st.n ? `${Math.round(st.lat / st.n)} ms` : '–';
      }
    });
  };

  /* =====================================================================
     PLONGÉE 5 : mandataire direct ou inverse ?
     ===================================================================== */
  simulations['direct-inverse'] = (hote, api) => {
    const { svg, cmd, expl } = cadre(hote, api, '0 0 900 480');
    // Bande du haut : mandataire direct
    const t1 = api.el('text', { x: 20, y: 30, class: 'zone-etiquette' }, svg);
    api.el('tspan', { texte: 'Mandataire direct · côté clients' }, t1);
    const zClient = zone(api, svg, 20, 45, 330, 175, 'zone-client', 'Réseau de l’entreprise');
    const pcs = [95, 140, 185].map(y => [80, y]);
    const MD = [262, 140];
    const sites = [[790, 100], [790, 180]];
    const groupeHaut = api.el('g', {}, svg);
    pcs.forEach(p => api.el('line', { class: 'fil', x1: p[0] + 22, y1: p[1], x2: MD[0] - 62, y2: MD[1] }, groupeHaut));
    sites.forEach(p => api.el('line', { class: 'fil', x1: MD[0] + 62, y1: MD[1], x2: p[0] - 55, y2: p[1] }, groupeHaut));
    const pcsG = pcs.map(p => ecran(api, groupeHaut, ...p, 'salarié'));
    machine(api, groupeHaut, { x: MD[0], y: MD[1], l: 124, h: 70, titre: 'Mandataire', sous: 'direct', classe: 'machine-mandataire' });
    api.el('text', { x: 520, y: 135, class: 'zone-etiquette', texte: 'Internet' }, groupeHaut);
    const sitesG = sites.map((p, i) => machine(api, groupeHaut, { x: p[0], y: p[1], l: 110, h: 44, titre: i ? 'site-b.fr' : 'site-a.fr' }).g);

    // Bande du bas : mandataire inverse
    const t2 = api.el('text', { x: 20, y: 268, class: 'zone-etiquette' }, svg);
    api.el('tspan', { texte: 'Mandataire inverse · côté serveurs' }, t2);
    const zServeur = zone(api, svg, 520, 283, 365, 180, 'zone-privee', 'Réseau de l’hébergeur');
    const visiteurs = [325, 370, 415].map(y => [80, y]);
    const MI = [620, 375];
    const servs = [[805, 335], [805, 420]];
    const groupeBas = api.el('g', {}, svg);
    visiteurs.forEach(p => api.el('line', { class: 'fil', x1: p[0] + 22, y1: p[1], x2: MI[0] - 62, y2: MI[1] }, groupeBas));
    servs.forEach(p => api.el('line', { class: 'fil', x1: MI[0] + 62, y1: MI[1], x2: p[0] - 55, y2: p[1] }, groupeBas));
    const visG = visiteurs.map(p => ecran(api, groupeBas, ...p, 'visiteur'));
    api.el('text', { x: 300, y: 370, class: 'zone-etiquette', texte: 'Internet' }, groupeBas);
    machine(api, groupeBas, { x: MI[0], y: MI[1], l: 124, h: 70, titre: 'Mandataire', sous: 'inverse', classe: 'machine-mandataire' });
    const servsG = servs.map((p, i) => machine(api, groupeBas, { x: p[0], y: p[1], l: 110, h: 44, titre: `serveur ${i + 1}` }).g);

    const couchePaquets = api.el('g', {}, svg);
    const paquets = api.paquets(couchePaquets);
    const couchesBulles = api.el('g', {}, svg);

    // Commandes
    let mode = null;
    const b1 = api.h('button', { type: 'button', class: 'bouton secondaire', texte: 'Qui est caché à qui ?' });
    const b2 = api.h('button', { type: 'button', class: 'bouton secondaire', texte: 'Pour qui travaille-t-il ?' });
    const b3 = api.h('button', { type: 'button', class: 'bouton secondaire', texte: 'Effacer' });
    const resume = api.h('div');
    cmd.append(api.h('h3', { texte: 'Comparer' }), api.h('div', { class: 'rangee' }, b1, b2, b3), resume);
    const estompe = (liste, oui) => liste.forEach(g => { g.style.opacity = oui ? 0.25 : ''; });
    function afficher(m) {
      mode = m;
      couchesBulles.replaceChildren();
      estompe(pcsG, false); estompe(servsG, false);
      zClient.style.strokeWidth = ''; zServeur.style.strokeWidth = '';
      if (m === 'cache') {
        estompe(pcsG, true); estompe(servsG, true);
        bulle(api, couchesBulles, 640, 225, ['Le site voit : le mandataire.', 'Les salariés lui sont cachés.']);
        bulle(api, couchesBulles, 150, 455, ['Le visiteur voit : le mandataire.', 'Les serveurs lui sont cachés.']);
        resume.innerHTML = api.balisage('Le **direct** cache les **clients** aux sites ; l’**inverse** cache les **serveurs** aux clients.');
      } else if (m === 'pour') {
        zClient.style.strokeWidth = 4; zServeur.style.strokeWidth = 4;
        bulle(api, couchesBulles, 380, 70, ['Travaille pour les salariés :', 'filtrage, journalisation, sortie.']);
        bulle(api, couchesBulles, 330, 300, ['Travaille pour les serveurs :', 'protection, routage, répartition, cache.']);
        resume.innerHTML = api.balisage('Même mécanisme d’intermédiaire : **la position** (côté clients ou côté serveurs) décide du rôle, __pas le logiciel__.');
      } else resume.replaceChildren();
    }
    b1.addEventListener('click', () => afficher(mode === 'cache' ? null : 'cache'));
    b2.addEventListener('click', () => afficher(mode === 'pour' ? null : 'pour'));
    b3.addEventListener('click', () => afficher(null));
    expl.append(
      api.h('p', { html: api.balisage("En haut, les **salariés** sortent vers Internet **à travers** le mandataire de leur entreprise. En bas, les **visiteurs** entrent chez l'hébergeur **à travers** le mandataire du site.") }),
      api.h('p', { html: api.balisage("Moyen mnémotechnique : le direct est __devant les clients__, l'inverse est __devant les serveurs__.") })
    );

    let attente = 0;
    api.boucle(dt => {
      attente -= dt;
      if (attente <= 0) {
        attente = 0.9;
        const p = hasard(pcs), s = hasard(sites);
        const h1 = [[p[0] + 22, p[1]], [MD[0] - 62, MD[1]], [MD[0] + 62, MD[1]], [s[0] - 55, s[1]]];
        paquets.envoyer({ points: h1, duree: 1.8, fin: () => paquets.envoyer({ points: [...h1].reverse(), duree: 1.8, classe: 'paquet paquet-reponse' }) });
        const v = hasard(visiteurs), sv = hasard(servs);
        const h2 = [[v[0] + 22, v[1]], [MI[0] - 62, MI[1]], [MI[0] + 62, MI[1]], [sv[0] - 55, sv[1]]];
        paquets.envoyer({ points: h2, duree: 1.8, fin: () => paquets.envoyer({ points: [...h2].reverse(), duree: 1.8, classe: 'paquet paquet-reponse' }) });
      }
      paquets.maj(dt);
    });
  };
})();
