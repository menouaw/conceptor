'use strict';
/* ===== Ressources communes aux cartes et à la page menu =====
   ICONES: pictogrammes au trait, grille 24 × 24, dessinés pour Conceptor (aucune ressource externe).
   THEMES: une couleur et une icône par grand domaine. */
const ICONES = {
  /* Interface */
  menu: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  recherche: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  retour: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  maison: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  lecture: '<path d="M7 4l13 8-13 8z"/>',
  cible: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  ampoule: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
  alerte: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
  question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7v.5M12 17h.01"/>',
  coche: '<path d="M4 12l5 5L20 6"/>',
  plongee: '<circle cx="12" cy="12" r="9"/><path d="M12 7v9M8 12l4 4 4-4"/>',
  lien: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  horloge: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  anneaux: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(-30 12 12)"/><circle cx="20.7" cy="7" r="1.7"/>',
  carte: '<path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
  tableau: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9.5h18M9 9.5V20M15 9.5V20"/>',
  centre: '<rect x="7" y="8" width="10" height="8" rx="2"/><path d="M12 3v5M12 16v5M3 12h4M17 12h4"/>',
  boussole: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  couches: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  niveau: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
  livre: '<path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3z"/><path d="M21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/>',
  engrenage: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  lieu: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  moins: '<path d="M5 12h14"/>',
  fermer: '<path d="M6 6l12 12M18 6L6 18"/>',
  precedent: '<path d="M15 5l-7 7 7 7"/>',
  suivant: '<path d="M9 5l7 7-7 7"/>',
  oeil: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  presse: '<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2.5" width="6" height="3.5" rx="1"/><path d="M8.5 11h7M8.5 15h5"/>',
  fiole: '<path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7.5 15h9"/>',
  etapes: '<circle cx="5" cy="18" r="2.5"/><circle cx="12" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M6.3 15.8l4.4-7.6M13.3 8.2l4.4 7.6"/>',
  doigt: '<path d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10"/><path d="M12 9.5a1.5 1.5 0 0 1 3 0V11M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.5a6 6 0 0 1-5-2.7L4 15a1.5 1.5 0 0 1 2.5-1.7L9 16"/>',
  deplacer: '<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
  souris: '<rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 7v4"/>',
  clavier: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
  trophee: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M9.5 17h5"/>',
  'niveau-1': '<path d="M5 19v-4"/><path d="M12 19v-8" opacity=".3"/><path d="M19 19V7" opacity=".3"/>',
  'niveau-2': '<path d="M5 19v-4M12 19v-8"/><path d="M19 19V7" opacity=".3"/>',
  'niveau-3': '<path d="M5 19v-4M12 19v-8M19 19V7"/>',
  alpha: '<path d="M3 17l3.5-10L10 17M4.2 13.5h4.6"/><path d="M14 7h6l-6 10h6"/>',
  fleche: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  atelier: '<path d="M4 20h7"/><path d="M14.5 4.5l5 5L10 19H5v-5z"/><path d="M12.5 6.5l5 5"/>',
  crayon: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
  rejouer: '<path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v5h5"/>',
  secteur: '<circle cx="12" cy="12" r="9"/><path d="M12 12V3M12 12l7.8 4.5"/>',
  /* Domaines */
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/>',
  neurones: '<circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M6.7 7.1l3.6 3.8M6.7 16.9l3.6-3.8M13.7 10.9l3.6-3.8M13.7 13.1l3.6 3.8"/>',
  'base-donnees': '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  sigma: '<path d="M18 5H6l6 7-6 7h12"/>',
  puce: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  bouclier: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/>',
  /* Concepts */
  porte: '<path d="M3 21h18M6 21V4h12v17"/><path d="M14 12.5h.01"/><path d="M9 8h6"/>',
  aiguillage: '<path d="M3 12h7"/><path d="M10 12c3 0 4-6 8-6M10 12c3 0 4 6 8 6"/><path d="M16 4l2 2-2 2M16 16l2 2-2 2"/>',
  balance: '<path d="M12 4v16M8 20h8M5 7h14"/><path d="M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/>',
  eclair: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  cadenas: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  ecran: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  enveloppe: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  panneau: '<path d="M12 3v18M8 21h8"/><path d="M12 5h7l2 2.5L19 10h-7zM12 12H5l-2 2.5L5 17h7z"/>',
  serveur: '<rect x="4" y="3" width="16" height="7" rx="1.5"/><rect x="4" y="14" width="16" height="7" rx="1.5"/><path d="M8 6.5h.01M8 17.5h.01M12 6.5h4M12 17.5h4"/>',
  echange: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
  boite: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
  immeuble: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h.01M15 7h.01M9 11h.01M15 11h.01M9 15h.01M15 15h.01M10 21v-3h4v3"/>',
  croissance: '<path d="M3 20h18"/><path d="M4 16l5-5 4 3 7-7"/><path d="M15 7h5v5"/>',
  outil: '<path d="M15 4a5 5 0 0 0-4.6 6.9L4 17.3V20h2.7l6.4-6.4A5 5 0 0 0 20 9l-3 1-2-2 1-3z"/>',
  utilisateurs: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  /* Matériel informatique */
  boitier: '<rect x="2" y="4" width="13" height="10" rx="1.5"/><path d="M6 19h5M8.5 14v5"/><rect x="17" y="3" width="5" height="18" rx="1"/><path d="M19.5 6.5h.01M18.5 10h2"/>',
  processeur: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M12 8v8M8 12h8"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
  barrette: '<rect x="2" y="7" width="20" height="9" rx="1"/><rect x="4.5" y="9.5" width="3.5" height="4"/><rect x="10.25" y="9.5" width="3.5" height="4"/><rect x="16" y="9.5" width="3.5" height="4"/><path d="M4 16v2.5M7 16v2.5M10 16v2.5M14 16v2.5M17 16v2.5M20 16v2.5"/>',
  disque: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="12" cy="11" r="4.5"/><circle cx="12" cy="11" r="1"/><path d="M14.5 17h3.5"/>',
  'carte-graphique': '<rect x="3" y="6" width="19" height="11" rx="1.5"/><circle cx="8.5" cy="11.5" r="3"/><circle cx="16.5" cy="11.5" r="3"/><path d="M3 4v16M6 17v3h8v-3"/>',
  circuit: '<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="6.5" y="6.5" width="5" height="5"/><path d="M11.5 9h5.5v5M9 11.5V17h4"/><circle cx="17" cy="16" r="1.5"/><circle cx="14.5" cy="17" r="1"/>',
  interrupteur: '<path d="M12 3v8"/><path d="M7 6.5a7 7 0 1 0 10 0"/>',
  instruction: '<path d="M3 9l3 3-3 3"/><path d="M9 6h12M9 12h12M9 18h8"/>',
  signal: '<path d="M2 16h4V8h5v8h5V8h4v8h2"/>',
  binaire: '<rect x="3" y="5" width="7" height="14" rx="3.5"/><path d="M15 7.5l3.5-2.5v14M15 19h7"/>',
  systeme: '<rect x="3" y="3" width="18" height="15" rx="2"/><path d="M3 7.5h18M6 5.3h.01M8.5 5.3h.01M8 21h8"/><rect x="7" y="10.5" width="6" height="4.5"/><path d="M15.5 10.5h2.5M15.5 13.5h2.5"/>',
  parallele: '<path d="M3 6h16M3 12h16M3 18h16"/><path d="M16 3l3 3-3 3M16 9l3 3-3 3M16 15l3 3-3 3"/>',
  alignement: '<rect x="2" y="10" width="20" height="6" rx="1"/><path d="M7 10v6M12 10v6M17 10v6"/><path d="M4 6h14M15.5 3.5L18 6l-2.5 2.5"/>',
  entonnoir: '<path d="M3 4h18l-7 8v6l-4 2v-8z"/>',
  /* Apprentissage automatique */
  apprentissage: '<path d="M4 20L20 4"/><circle cx="6" cy="9" r="1.6"/><circle cx="9.5" cy="5.5" r="1.6"/><circle cx="5" cy="14.5" r="1.6"/><path d="M13.5 17.5l3 3M16.5 17.5l-3 3M17.5 12.5l3 3M20.5 12.5l-3 3"/>',
  etiquette: '<path d="M3 4v7l9.5 9.5a1.5 1.5 0 0 0 2.1 0l5.9-5.9a1.5 1.5 0 0 0 0-2.1L11 3H4a1 1 0 0 0-1 1z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  reglages: '<path d="M4 6h3M11 6h9M4 12h9M17 12h3M4 18h1M9 18h11"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="7" cy="18" r="2"/>',
  jauge: '<path d="M3.5 17a8.5 8.5 0 0 1 17 0"/><path d="M12 17l4-5.5"/><circle cx="12" cy="17" r="1.3"/><path d="M5.5 11l1.3.8M12 6.5V8M18.5 11l-1.3.8"/>',
  examen: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M7.5 8.5l1.5 1.5 3-3M7.5 14.5l3 3M10.5 14.5l-3 3M14 9h3M14 16h3"/>',
  /* Modèle de langage */
  dialogue: '<path d="M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-9l-5 4v-4H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/><path d="M7 8.5h10M7 12h5.5"/><path d="M15 11v2"/>',
  calendrier: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01"/>',
  'de-a-jouer': '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01"/>',
  /* Intelligence artificielle (vocabulaire) */
  poupees: '<circle cx="12" cy="5.5" r="3"/><path d="M9 7.5C5.8 10 5.8 21 8.5 21h7c2.7 0 2.7-11-.5-13.5"/><circle cx="12" cy="13" r="1.6"/><path d="M10.4 14.3c-1.4 1.3-1.4 4.7.1 4.7h3c1.5 0 1.5-3.4.1-4.7"/>',
  'famille-modeles': '<rect x="9" y="2.5" width="6" height="4.5" rx="1"/><path d="M12 7v3.5M5 10.5h14M5 10.5V14M12 10.5V14M19 10.5V14"/><rect x="3" y="14" width="4" height="4" rx="1"/><rect x="10" y="14" width="4" height="6" rx="1"/><rect x="17" y="14" width="4" height="7.5" rx="1"/>',
  'tailles-modeles': '<rect x="2" y="16" width="4" height="4" rx="1"/><rect x="8" y="13" width="6" height="7" rx="1.2"/><rect x="16" y="9" width="6" height="11" rx="1.5"/><path d="M2 22h20"/>',

  /* Interface */
  glossaire: '<path d="M2.5 19L7 6l4.5 13M4.3 14.5h5.4"/><circle cx="17" cy="15.5" r="3"/><path d="M20 12v7"/>',
  /* Formations (compétence formator) */
  trame: '<circle cx="5" cy="5" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="5" cy="19" r="2"/><path d="M5 7v3M5 14v3M10 5h10M10 12h10M10 19h7"/>',
  formation: '<rect x="4" y="3" width="16" height="11" rx="1.5"/><path d="M12 14v3M8 21l4-4 4 4M8 8h5M8 11h8"/>',
  'demi-journee': '<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 7v3M5.6 11.6l1.8 1.4M18.4 11.6l-1.8 1.4M8 21h8"/>',
  drapeau: '<path d="M5 21V4M5 4h12l-2.5 4L17 12H5"/>',
  rappel: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 3.5v4.5H8"/><path d="M12 8v4l3 2"/>',
  synthese: '<path d="M4 5h16M4 10h16M4 15h8"/><path d="M14 18l2.5 2.5L21 16"/>',
  evaluation: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.8h6V4M8.5 11.5l2 2 4-4M9 17h6"/>',
  programme: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 8h3M9 12h7M9 16h7"/>',
  imprimer: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
  'plein-ecran': '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  colonne: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>'
};

const THEMES = [
  { cle: 'reseau', nom: 'Réseaux et web', motifs: ['réseau', 'reseau', 'web', 'internet', 'protocole'], couleur: '#0d6b82', fonce: '#094c5c', clair: '#dcecef', icone: 'globe' },
  { cle: 'ia', nom: 'Intelligence artificielle', motifs: ['intelligence', 'ia', 'apprentissage', 'neurone'], couleur: '#7b4fb0', fonce: '#58357f', clair: '#ece3f6', icone: 'neurones' },
  { cle: 'donnees', nom: 'Données', motifs: ['donnée', 'donnee', 'base de', 'stockage'], couleur: '#2e7a4d', fonce: '#1f5735', clair: '#dcefe2', icone: 'base-donnees' },
  { cle: 'maths', nom: 'Mathématiques', motifs: ['math', 'statist', 'algèbre', 'probab', 'analyse'], couleur: '#b8720c', fonce: '#8a5509', clair: '#f6e7cc', icone: 'sigma' },
  { cle: 'systemes', nom: 'Systèmes et architecture', motifs: ['système', 'systeme', 'architecture', 'matériel', 'ordinateur'], couleur: '#4b5d78', fonce: '#35435a', clair: '#e1e6ee', icone: 'puce' },
  { cle: 'securite', nom: 'Sécurité', motifs: ['sécurité', 'securite', 'crypto'], couleur: '#a3324f', fonce: '#7a253b', clair: '#f5dbe3', icone: 'bouclier' },
  { cle: 'logiciel', nom: 'Génie logiciel', motifs: ['logiciel', 'programmation', 'développement', 'code'], couleur: '#3f51a8', fonce: '#2e3c7e', clair: '#e0e4f6', icone: 'code' },
  { cle: 'autre', nom: 'Autres sujets', motifs: [], couleur: '#586072', fonce: '#3d4350', clair: '#e6ebe8', icone: 'livre' }
];

function themePour(meta) {
  if (meta && meta.theme) {
    const t = THEMES.find(x => x.cle === meta.theme);
    if (t) return t;
  }
  const d = String((meta && meta.domaine) || '').toLowerCase();
  return THEMES.find(t => t.motifs.some(m => d.includes(m))) || THEMES[THEMES.length - 1];
}

/* ===== Géométrie de la carte, partagée par le moteur, l'assembleur et le menu =====
   Anneaux en ellipse (plus larges que hauts, comme l'écran). Cadrans: un seul découpage pour tous
   les anneaux, parts égales; le premier commence en haut et tourne dans le sens des aiguilles d'une
   montre (avec deux cadrans, le premier est à droite). Angles en degrés: 0 = droite, 90 = bas, -90 = haut.
   Un élément dont `secteur` liste deux cadrans voisins se pose sur leur frontière. */
const ELLIPSE = 1.6;
const ECART_FRONTIERE = 9;
function bornesSecteurs(n) {
  const pas = 360 / n;
  return Array.from({ length: n }, (_, i) => [-90 + i * pas, -90 + (i + 1) * pas]);
}
/* Angle de la frontière entre deux cadrans voisins (jamais celle du haut, réservée aux noms d'anneaux, si une autre existe) */
function angleFrontiere(secteurs, a, b) {
  const n = secteurs.length, ia = secteurs.findIndex(s => s.id === a), ib = secteurs.findIndex(s => s.id === b);
  if (ia < 0 || ib < 0) return null;
  const B = bornesSecteurs(n), cand = [];
  if ((ia + 1) % n === ib) cand.push(B[ia][1]);
  if ((ib + 1) % n === ia) cand.push(B[ib][1]);
  const bas = cand.filter(x => ((x % 360) + 360) % 360 !== 270);
  return (bas.length ? bas : cand)[0] ?? null;
}
/* Angle de chaque élément: celui écrit par l'auteur s'il existe, sinon réparti dans son cadran
   (ou sur sa frontière). Retourne { id: { angle, secteur: index | null, frontiere: [a, b] | null } }. */
function placerElements(C) {
  const S = C.secteurs || [], B = bornesSecteurs(S.length || 1), res = {}, groupes = {};
  for (const n of C.noeuds || []) {
    const sec = [].concat(n.secteur || []);
    let cle, info;
    if (S.length && sec.length === 2) {
      const f = angleFrontiere(S, sec[0], sec[1]);
      info = { secteur: null, frontiere: sec, base: f };
      cle = n.anneau + '|f|' + f;
    } else if (S.length && sec.length === 1) {
      const i = S.findIndex(s => s.id === sec[0]);
      info = { secteur: i, frontiere: null };
      cle = n.anneau + '|s|' + i;
    } else info = { secteur: null, frontiere: null };
    res[n.id] = { ...info, angle: Number.isFinite(n.angle) ? n.angle : null };
    if (cle && !Number.isFinite(n.angle)) (groupes[cle] ||= []).push(n.id);
  }
  for (const [cle, ids] of Object.entries(groupes)) {
    const [, genre] = cle.split('|');
    ids.forEach((id, j) => {
      const r = res[id];
      if (genre === 'f') r.angle = r.base + (j - (ids.length - 1) / 2) * ECART_FRONTIERE * 2;
      else { const [d, f] = B[r.secteur]; r.angle = d + (j + 0.5) * (f - d) / ids.length; }
    });
  }
  for (const r of Object.values(res)) { delete r.base; if (r.angle === null) r.angle = 0; }
  return res;
}
/* Point d'une ellipse de «rayon» R (demi-hauteur) à l'angle a (degrés) */
function pointEllipse(R, a, e = ELLIPSE) {
  const t = a * Math.PI / 180;
  return [R * e * Math.cos(t), R * Math.sin(t)];
}

/* Icône en HTML (chaîne): <svg class="ic"> au trait, couleur = currentColor */
function iconeHTML(nom, classe = '') {
  const corps = ICONES[nom] || ICONES.livre;
  return `<svg class="ic ${classe}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${corps}</svg>`;
}
