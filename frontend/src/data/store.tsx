import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  api, MODE_API, type DemandeAdhesionApi, type DemandeGroupeApi, type DocumentApi, type EvenementApi, type FeuilleApi, type GroupeApi,
  type MessageApi, type MoiApi, type PaiementApi, type PersonneApi, type VoteApi,
} from './api';
import * as depuis from './depuisApi';
import { LIMITES_DEFAUT, type Limites } from '../domain/documents';
import type { TypeEvenement } from '../domain/events';
import { GRILLE_DEFAUT, type Formule, type Grille, type Statut } from '../domain/tarifs';
import type { Role } from '../domain/roles';
import { MODULE, roleDuModule } from '../demo/module';
import type { Portee, TypeVote } from '../domain/vote';

// Données de démonstration : en production, elles viennent de l'API Spring Boot.
const now = new Date();
const jours = (n: number, h = 18, m = 0) => {
  const d = new Date(now);
  d.setDate(d.getDate() + n);
  d.setHours(h, m, 0, 0);
  return d;
};
const heures = (n: number) => new Date(now.getTime() + n * 3600 * 1000);

export interface Personne {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  role: Role;
  statut: Statut;
  formule: Formule;
  naissance: string; // JJ/MM/AAAA
  finAdhesion: Date;
  a2f: boolean;
}

export interface DemandeAdhesion {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  emailConfirme: boolean;
  age: number;
  statut: Statut;
  formule: Formule;
  pieces: { id?: string; nom: string; verifiee: boolean }[]; // id : pièce gardée par le serveur (mode API)
  recue: Date;
  etat: 'en attente' | 'validée' | 'refusée';
  motif?: string;
  emailRepresentant?: string;
  personneId?: string; // compte créé à la validation (mode API)
}

export interface Candidature {
  id: string;
  personneId: string;
  age: number;
  pieces: { nom: string; deposee: boolean; verifiee: boolean }[];
  etat: 'en attente' | 'nommé' | 'refusée';
  motif?: string;
}

export interface Paiement {
  id: string;
  personne: string;
  moyen: 'HelloAsso' | 'Chèque' | 'Espèces';
  montant: number;
  date: Date;
  periode: string;
}

export type Partage = 'tous' | 'bureau' | { groupe: string };
export interface Document {
  id: string;
  titre: string;
  type: 'Cours, exemple' | 'Exercice rendu' | 'Correction' | 'Document de l’association';
  auteurId: string;
  taille: number;
  format: 'pdf' | 'zip';
  partage: Partage;
  motsCles: string[];
  hash: string;
  officiel: 'non' | 'soumis' | 'validé';
  depose: Date;
  contenuZip?: string[];
}

export interface Groupe {
  id: string;
  nom: string;
  objectif: string;
  responsableId: string;
  membres: string[];
  demandes: string[];
}

export interface DemandeGroupe {
  id: string;
  nom: string;
  objectif: string;
  demandeurId: string;
  etat: 'en attente' | 'acceptée' | 'refusée';
  motif?: string;
}

/** Un vote, indépendant des feuilles de travail. Les voix sont comptées par choix, sans lien avec le votant ; la liste des votants est à part (vote secret). */
export interface Vote {
  id: string;
  titre: string;
  type: TypeVote;
  portee: Portee;
  groupeIds?: string[]; // un ou plusieurs groupes (« Tous mes groupes »)
  feuilleId?: string; // vote lancé depuis une feuille de travail
  organisateurId: string;
  options: { libelle: string; voix: number }[];
  etat: 'preparation' | 'ouvert' | 'clos';
  fin?: Date;
  tour: 1 | 2;
  votants: string[];
  inscrits: number;
  egalites: number;
  resultat?: string;
}
/** Feuille de travail d'un groupe : un texte que les membres écrivent ensemble, enregistré à chaque modification. */
export interface Feuille {
  id: string;
  groupeId: string;
  titre: string;
  contenu: string;
}

export interface Evenement {
  id: string;
  titre: string;
  type: TypeEvenement;
  description: string;
  debut: Date;
  fin: Date;
  presentiel: boolean;
  lieu: string;
  lien: string;
  visibilite: 'public' | 'adherents' | { groupe: string };
  places: number | null;
  inscrits: string[];
  organisateurId: string;
  limiteDesistement: Date;
  annule?: string;
}

export interface Message {
  id: string;
  groupeId: string;
  auteurId: string;
  texte: string;
  date: Date;
  masque?: boolean;
  signalePar: string[];
}

export interface Config {
  grille: Grille;
  limites: Limites;
  quotaGlobalGo: number;
  espaceUtiliseGo: number;
  groupesMax: number;
  membresMax: number;
  delaiValidationH: number;
  delaiAgJours: number;
  desistementH: number;
  motsCles: string[];
  motsInterdits: string[];
}

export interface Journal {
  date: Date;
  qui: string;
  action: string;
  categorie: 'Configuration' | 'Validation' | 'Sécurité' | 'RGPD';
}

export interface State {
  personnes: Personne[];
  demandes: DemandeAdhesion[];
  candidatures: Candidature[];
  paiements: Paiement[];
  documents: Document[];
  groupes: Groupe[];
  demandesGroupes: DemandeGroupe[];
  feuilles: Feuille[];
  votes: Vote[];
  evenements: Evenement[];
  messages: Message[];
  config: Config;
  journal: Journal[];
}

const personnes: Personne[] = [
  { id: 'u-camille', prenom: 'Camille', nom: 'Lefèvre', email: 'camille.lefevre@exemple.fr', role: 'adherent', statut: 'plein', formule: 'annuelle', naissance: '14/05/1990', finAdhesion: jours(265), a2f: false },
  { id: 'u-karim', prenom: 'Karim', nom: 'Benali', email: 'karim.benali@exemple.fr', role: 'formateur', statut: 'formateur', formule: 'annuelle', naissance: '02/03/1985', finAdhesion: jours(200), a2f: true },
  { id: 'u-sophie', prenom: 'Sophie', nom: 'Marchand', email: 'sophie.marchand@exemple.fr', role: 'admin', statut: 'plein', formule: 'annuelle', naissance: '21/09/1979', finAdhesion: jours(300), a2f: true },
  { id: 'u-nadia', prenom: 'Nadia', nom: 'Ouali', email: 'nadia.ouali@exemple.fr', role: 'superadmin', statut: 'plein', formule: 'annuelle', naissance: '11/11/1975', finAdhesion: jours(310), a2f: true },
  { id: 'u-claire', prenom: 'Claire', nom: 'Dupuis', email: 'claire.dupuis@exemple.fr', role: 'formateur', statut: 'formateur', formule: 'mensuelle', naissance: '08/07/1992', finAdhesion: jours(20), a2f: true },
  { id: 'u-ines', prenom: 'Inès', nom: 'Haddad', email: 'ines.haddad@exemple.fr', role: 'adherent', statut: 'enfant', formule: 'annuelle', naissance: '03/02/2012', finAdhesion: jours(250), a2f: false },
  { id: 'u-lucas', prenom: 'Lucas', nom: 'Moreau', email: 'lucas.moreau@exemple.fr', role: 'adherent', statut: 'enfant', formule: 'mensuelle', naissance: '19/06/2012', finAdhesion: jours(12), a2f: false },
  { id: 'u-yasmine', prenom: 'Yasmine', nom: 'Khelifi', email: 'yasmine.khelifi@exemple.fr', role: 'adherent', statut: 'etudiant', formule: 'annuelle', naissance: '27/01/2004', finAdhesion: jours(180), a2f: false },
  { id: 'u-marc', prenom: 'Marc', nom: 'Delmas', email: 'marc.delmas@exemple.fr', role: 'adherent', statut: 'demandeur', formule: 'mensuelle', naissance: '30/04/1987', finAdhesion: jours(-3), a2f: false },
  { id: 'u-adam', prenom: 'Adam', nom: 'Belkacem', email: 'adam.belkacem@exemple.fr', role: 'adherent', statut: 'enfant', formule: 'annuelle', naissance: '12/10/2010', finAdhesion: jours(240), a2f: false },
];

/** Comptes de la maquette ; les mêmes existent dans les données de démonstration du backend. */
export const PERSONNES_DEMO = personnes;

export const DEMO_COMPTES: Record<Role, string | null> = {
  visiteur: null,
  adherent: 'u-camille',
  formateur: 'u-karim',
  admin: 'u-sophie',
  superadmin: 'u-nadia',
};

const initial: State = {
  personnes,
  demandes: [
    { id: 'd1', prenom: 'Léo', nom: 'Garnier', email: 'leo.garnier@exemple.fr', emailConfirme: true, age: 14, statut: 'enfant', formule: 'annuelle', pieces: [{ nom: 'Pièce d’identité', verifiee: false }, { nom: 'Autorisation du représentant légal', verifiee: false }], recue: heures(-80), etat: 'en attente', emailRepresentant: 'parent.garnier@exemple.fr' },
    { id: 'd2', prenom: 'Chloé', nom: 'Girard', email: 'chloe.girard@exemple.fr', emailConfirme: true, age: 21, statut: 'etudiant', formule: 'annuelle', pieces: [{ nom: 'Pièce d’identité', verifiee: false }, { nom: 'Justificatif étudiant', verifiee: false }], recue: heures(-20), etat: 'en attente' },
    { id: 'd3', prenom: 'Paul', nom: 'Roux', email: 'paul.roux@exemple.fr', emailConfirme: false, age: 39, statut: 'plein', formule: 'mensuelle', pieces: [{ nom: 'Pièce d’identité', verifiee: false }], recue: heures(-5), etat: 'en attente' },
  ],
  candidatures: [
    { id: 'c1', personneId: 'u-yasmine', age: 22, pieces: ['CV', 'Lettre de motivation', 'Diplôme', 'Justificatif de domicile', 'Casier judiciaire (B3)'].map((nom, i) => ({ nom, deposee: true, verifiee: i < 3 })), etat: 'en attente' },
  ],
  paiements: [
    { id: 'p1', personne: 'Camille Lefèvre', moyen: 'HelloAsso', montant: 25, date: jours(-100, 10), periode: 'Annuelle' },
    { id: 'p2', personne: 'Inès Haddad', moyen: 'Chèque', montant: 10, date: jours(-110, 10), periode: 'Annuelle' },
    { id: 'p3', personne: 'Claire Dupuis', moyen: 'HelloAsso', montant: 1, date: jours(-10, 10), periode: 'Mensuelle' },
    { id: 'p4', personne: 'Lucas Moreau', moyen: 'Espèces', montant: 1, date: jours(-18, 10), periode: 'Mensuelle' },
  ],
  documents: [
    { id: 'doc1', titre: 'Théorème de Thalès — cours', type: 'Cours, exemple', auteurId: 'u-karim', taille: 1_400_000, format: 'pdf', partage: { groupe: 'g-maths' }, motsCles: ['Mathématiques', 'Collège'], hash: 'h1', officiel: 'validé', depose: jours(-40) },
    { id: 'doc2', titre: 'TP Python — fichiers de départ', type: 'Cours, exemple', auteurId: 'u-karim', taille: 2_100_000, format: 'zip', partage: 'tous', motsCles: ['Informatique', 'Lycée'], hash: 'h2', officiel: 'non', depose: jours(-12), contenuZip: ['enonce.pdf', 'donnees/notes.csv', 'main.py', 'tests.py'] },
    { id: 'doc3', titre: 'Statuts de l’association', type: 'Document de l’association', auteurId: 'u-sophie', taille: 300_000, format: 'pdf', partage: 'tous', motsCles: ['Vie associative'], hash: 'h3', officiel: 'validé', depose: jours(-200) },
    { id: 'doc4', titre: 'Maths-3e_Exercice-2_LEFEVRE-Camille', type: 'Exercice rendu', auteurId: 'u-camille', taille: 800_000, format: 'pdf', partage: { groupe: 'g-maths' }, motsCles: ['Mathématiques'], hash: 'h4', officiel: 'non', depose: jours(-5) },
    { id: 'doc5', titre: 'Fiche méthode — prise de notes', type: 'Cours, exemple', auteurId: 'u-claire', taille: 500_000, format: 'pdf', partage: 'tous', motsCles: ['Méthodologie'], hash: 'h5', officiel: 'soumis', depose: jours(-2) },
    { id: 'doc6', titre: 'Compte rendu du bureau', type: 'Document de l’association', auteurId: 'u-sophie', taille: 200_000, format: 'pdf', partage: 'bureau', motsCles: ['Vie associative'], hash: 'h6', officiel: 'validé', depose: jours(-20) },
  ],
  groupes: [
    { id: 'g-maths', nom: 'Soutien Mathématiques 3e', objectif: 'Préparer le brevet ensemble.', responsableId: 'u-karim', membres: ['u-karim', 'u-camille', 'u-ines', 'u-lucas', 'u-adam'], demandes: ['u-yasmine'] },
    { id: 'g-physique', nom: 'Soutien Physique-Chimie 3e', objectif: 'Revoir les expériences du programme.', responsableId: 'u-karim', membres: ['u-karim', 'u-camille', 'u-adam', 'u-yasmine'], demandes: [] },
    { id: 'g-fete', nom: 'Fête de fin d’année', objectif: 'Organiser la fête de juin.', responsableId: 'u-claire', membres: ['u-claire', 'u-camille', 'u-sophie', 'u-yasmine'], demandes: [] },
    { id: 'g-lecture', nom: 'Lecture & théâtre', objectif: 'Monter une pièce avec les élèves.', responsableId: 'u-claire', membres: ['u-claire', 'u-ines', 'u-lucas'], demandes: [] },
  ],
  demandesGroupes: [{ id: 'dg1', nom: 'Club robotique', objectif: 'Découvrir la programmation de robots.', demandeurId: 'u-camille', etat: 'en attente' }],
  feuilles: [
    { id: 'f1', groupeId: 'g-fete', titre: 'Programme de la fête de juin', contenu: '<h2>Programme proposé</h2><p>Spectacle des élèves à 15 h, puis goûter partagé.</p><ul><li>Atelier théâtre</li><li>Exposition des travaux</li></ul>' },
    { id: 'f2', groupeId: 'g-maths', titre: 'Exercices de révision', contenu: '<h2>Exercice 1 : équations</h2><p>Résoudre 3x + 5 = 20, puis 2(x − 1) = x + 4.</p><p><strong>Vos réponses :</strong></p><ul><li>Inès : x = 5</li><li>Lucas : x = 5, puis x = 6</li></ul>' },
  ],
  votes: [
    { id: 'v1', titre: 'Quel exercice faire ensuite ?', type: 'choix', portee: 'groupe', groupeIds: ['g-maths'], feuilleId: 'f2', organisateurId: 'u-karim', options: [{ libelle: 'Fonctions affines', voix: 1 }, { libelle: 'Théorème de Thalès', voix: 2 }, { libelle: 'Statistiques', voix: 0 }], etat: 'ouvert', fin: heures(30), tour: 1, votants: ['u-ines', 'u-lucas', 'u-adam'], inscrits: 5, egalites: 0 },
    { id: 'v2', titre: 'Date de la fête de fin d’année', type: 'choix', portee: 'adherents', organisateurId: 'u-sophie', options: [{ libelle: 'Samedi 20 juin', voix: 1 }, { libelle: 'Samedi 27 juin', voix: 2 }, { libelle: 'Dimanche 28 juin', voix: 0 }], etat: 'ouvert', fin: jours(5, 20, 0), tour: 1, votants: ['u-claire', 'u-yasmine', 'u-ines'], inscrits: 9, egalites: 0 },
    { id: 'v3', titre: 'Achat d’un vidéoprojecteur pour les cours', type: 'pour_contre', portee: 'bureau', organisateurId: 'u-nadia', options: [{ libelle: 'Pour', voix: 0 }, { libelle: 'Contre', voix: 0 }], etat: 'preparation', tour: 1, votants: [], inscrits: 0, egalites: 0 },
  ],
  evenements: [
    { id: 'e1', titre: 'Assemblée générale annuelle', type: 'AG', description: 'Bilan de l’année, vote des comptes, élection du bureau.', debut: jours(24, 18, 30), fin: jours(24, 20, 30), presentiel: true, lieu: 'Maison des associations, Brest', lien: '', visibilite: 'adherents', places: null, inscrits: ['u-camille'], organisateurId: 'u-sophie', limiteDesistement: jours(22, 18, 30) },
    { id: 'e2', titre: 'Repas partagé de la rentrée', type: 'Repas', description: 'Chacun apporte un plat.', debut: jours(4, 12, 0), fin: jours(4, 14, 30), presentiel: true, lieu: 'Salle des Lilas, Brest', lien: '', visibilite: 'public', places: 30, inscrits: Array.from({ length: 27 }, (_, i) => `x${i}`), organisateurId: 'u-sophie', limiteDesistement: jours(2, 12, 0) },
    { id: 'e3', titre: 'Révision brevet — séance en visio', type: 'Animation', description: 'Révision des fonctions.', debut: jours(1, 17, 30), fin: jours(1, 19, 0), presentiel: false, lieu: '', lien: 'https://visio.exemple.fr/maths3e', visibilite: { groupe: 'g-maths' }, places: 8, inscrits: ['u-camille', 'u-ines'], organisateurId: 'u-karim', limiteDesistement: heures(2) },
    { id: 'e4', titre: 'Collecte de fournitures', type: 'Action', description: 'Distribution aux familles.', debut: jours(9, 10, 0), fin: jours(9, 12, 0), presentiel: true, lieu: 'Place de la Liberté, Brest', lien: '', visibilite: 'public', places: null, inscrits: [], organisateurId: 'u-sophie', limiteDesistement: jours(7, 10, 0) },
    { id: 'e5', titre: 'Répétition de la pièce', type: 'Animation', description: 'Répétition générale.', debut: jours(6, 14, 0), fin: jours(6, 16, 0), presentiel: true, lieu: 'Salle des Lilas, Brest', lien: '', visibilite: { groupe: 'g-lecture' }, places: 12, inscrits: ['u-ines'], organisateurId: 'u-claire', limiteDesistement: jours(4, 14, 0) },
  ],
  messages: [
    { id: 'm1', groupeId: 'g-maths', auteurId: 'u-karim', texte: 'Bonjour à tous, la séance de mercredi est confirmée.', date: heures(-26), signalePar: [] },
    { id: 'm2', groupeId: 'g-maths', auteurId: 'u-camille', texte: 'Merci ! Je viendrai avec mes exercices.', date: heures(-25), signalePar: [] },
    { id: 'm3', groupeId: 'g-fete', auteurId: 'u-claire', texte: 'Pensez à relire la feuille du programme.', date: heures(-3), signalePar: [] },
  ],
  config: {
    grille: GRILLE_DEFAUT,
    limites: LIMITES_DEFAUT,
    quotaGlobalGo: 50,
    espaceUtiliseGo: 32,
    groupesMax: 4,
    membresMax: 20,
    delaiValidationH: 48,
    delaiAgJours: 15,
    desistementH: 48,
    motsCles: ['Mathématiques', 'Français', 'Sciences', 'Informatique', 'Méthodologie', 'Primaire', 'Collège', 'Lycée', 'Vie associative'],
    motsInterdits: ['connard', 'merde', 'putain'],
  },
  journal: [
    { date: heures(-3), qui: 'Sophie Marchand', action: 'a validé l’adhésion d’Inès Haddad (autorisation du représentant légal vérifiée)', categorie: 'Validation' },
    { date: heures(-30), qui: 'Nadia Ouali', action: 'a modifié le quota formateur : 250 → 300 documents', categorie: 'Configuration' },
    { date: heures(-50), qui: 'Système', action: 'tentative d’accès refusée à /config/tarifs (rôle : adhérent)', categorie: 'Sécurité' },
    { date: heures(-72), qui: 'Sophie Marchand', action: 'a supprimé la pièce d’identité de Marc Delmas après vérification', categorie: 'RGPD' },
  ],
};

interface Ctx {
  state: State;
  set: (fn: (s: State) => State) => void;
  role: Role;
  moi: Personne | null;
  /** Maquette seulement : changer de rôle sans se connecter. */
  setRole: (r: Role) => void;
  /** Mode API : après la connexion, ou null après la déconnexion. */
  connecte: (moi: MoiApi | null) => void;
  /** Mode API : relit toutes les données depuis le serveur. */
  recharger: () => Promise<void>;
  log: (action: string, categorie: Journal['categorie']) => void;
  nom: (id: string) => string;
}

const StoreContext = createContext<Ctx | null>(null);

/** Mode API : rien de fictif, tout vient du serveur (seuls les réglages par défaut restent). */
const VIDE: State = {
  ...initial, personnes: [], demandes: [], candidatures: [], paiements: [], documents: [], groupes: [], demandesGroupes: [],
  feuilles: [], votes: [], evenements: [], messages: [], journal: [],
};

function personneDepuisApi(m: MoiApi): Personne {
  const [a, mo, j] = m.dateNaissance.split('-');
  return {
    id: m.id, prenom: m.prenom, nom: m.nom, email: m.email, role: m.role, statut: m.statut, formule: m.formule,
    naissance: `${j}/${mo}/${a}`, finAdhesion: m.finAdhesion ? new Date(m.finAdhesion) : new Date(0), a2f: m.doubleAuthentification,
  };
}

/** Le serveur donne le nombre d'inscrits, jamais leur liste : on garde la forme du front (moi + places anonymes). */
function evenementDepuisApi(e: EvenementApi, moiId: string): Evenement {
  const autres = Array.from({ length: e.nbInscrits - (e.inscrit ? 1 : 0) }, (_, i) => `anonyme-${i}`);
  return {
    id: e.id, titre: e.titre, type: e.type, description: e.description ?? '',
    debut: new Date(e.debut), fin: new Date(e.fin), presentiel: e.presentiel, lieu: e.lieu ?? '', lien: e.lien ?? '',
    visibilite: e.visibilite === 'groupe' ? { groupe: e.groupeId! } : e.visibilite,
    places: e.places, inscrits: e.inscrit ? [moiId, ...autres] : autres,
    organisateurId: e.organisateurId, limiteDesistement: new Date(e.limiteDesistement), annule: e.motifAnnulation ?? undefined,
  };
}

const CLE_FEUILLES = 'ailes-feuilles';
const CLE_ROLE = MODULE ? `ailes-demo-role-${MODULE}` : 'ailes-demo-role';
function feuillesEnregistrees(): Feuille[] | null {
  try { return JSON.parse(localStorage.getItem(CLE_FEUILLES) ?? 'null') as Feuille[] | null; } catch { return null; }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(() => (MODE_API ? VIDE : { ...initial, feuilles: feuillesEnregistrees() ?? initial.feuilles }));
  // Maquette : les feuilles de travail sont enregistrées dans ce navigateur ; en mode API, sur le serveur.
  useEffect(() => { if (!MODE_API) localStorage.setItem(CLE_FEUILLES, JSON.stringify(state.feuilles)); }, [state.feuilles]);
  const [role, setRoleState] = useState<Role>(() => (MODE_API ? 'visiteur' : roleDuModule((localStorage.getItem(CLE_ROLE) as Role) || 'visiteur')));
  const [moiApi, setMoiApi] = useState<Personne | null>(null);
  const [pret, setPret] = useState(!MODE_API);
  const setRole = useCallback((r: Role) => {
    const r2 = roleDuModule(r);
    localStorage.setItem(CLE_ROLE, r2);
    setRoleState(r2);
  }, []);
  const moi = MODE_API ? moiApi : state.personnes.find(p => p.id === DEMO_COMPTES[role]) ?? null;
  const set = useCallback((fn: (s: State) => State) => setState(fn), []);

  const recharger = useCallback(async () => {
    if (!MODE_API || !moiApi) return;
    const bureau = moiApi.role === 'admin' || moiApi.role === 'superadmin';
    const [evts, personnes, groupes, demandesGroupes, feuilles, messages, votes, documents, demandes, paiements] = await Promise.all([
      api<EvenementApi[]>('/evenements'), api<PersonneApi[]>('/personnes'), api<GroupeApi[]>('/groupes'),
      api<DemandeGroupeApi[]>('/demandes-groupes'), api<FeuilleApi[]>('/feuilles'), api<MessageApi[]>('/messages'),
      api<VoteApi[]>('/votes'), api<DocumentApi[]>('/documents'),
      bureau ? api<DemandeAdhesionApi[]>('/adhesions') : Promise.resolve([]),
      bureau ? api<PaiementApi[]>('/paiements') : Promise.resolve([]),
    ]);
    setState(s => ({
      ...s,
      evenements: evts.map(e => evenementDepuisApi(e, moiApi.id)),
      // Ma fiche complète remplace celle de l'annuaire.
      personnes: personnes.map(p => (p.id === moiApi.id ? moiApi : depuis.personne(p))),
      groupes,
      demandesGroupes: demandesGroupes.map(depuis.demandeGroupe),
      feuilles,
      messages: messages.map(depuis.message),
      votes: votes.map(v => depuis.vote(v, moiApi.id)),
      documents: documents.map(depuis.document),
      demandes: demandes.map(depuis.demandeAdhesion),
      paiements: paiements.map(depuis.paiement),
    }));
  }, [moiApi]);

  const connecte = useCallback((m: MoiApi | null) => {
    setMoiApi(m && personneDepuisApi(m));
    setRoleState(m ? m.role : 'visiteur');
    if (!m) setState(VIDE);
  }, []);

  useEffect(() => {
    if (!MODE_API) return;
    // Démo d'un module sans page visiteur (backend en profil demo) : connexion directe au compte du rôle de départ.
    const depart = roleDuModule('visiteur');
    api<MoiApi | undefined>('/auth/moi')
      .then(m => m ?? (MODULE && depart !== 'visiteur' ? api<MoiApi>('/auth/demo', { method: 'POST', corps: { role: depart } }) : undefined))
      .then(m => connecte(m ?? null)).catch(() => connecte(null)).finally(() => setPret(true));
  }, [connecte]);
  useEffect(() => { recharger().catch(() => undefined); }, [recharger]);

  const log = useCallback(
    (action: string, categorie: Journal['categorie']) =>
      setState(s => ({ ...s, journal: [{ date: new Date(), qui: moi ? `${moi.prenom} ${moi.nom}` : 'Visiteur', action, categorie }, ...s.journal] })),
    [moi],
  );
  const nom = useCallback(
    (id: string) => {
      const p = state.personnes.find(x => x.id === id);
      return p ? `${p.prenom} ${p.nom}` : 'Adhérent';
    },
    [state.personnes],
  );
  const value = useMemo(() => ({ state, set, role, moi, setRole, connecte, recharger, log, nom }), [state, set, role, moi, setRole, connecte, recharger, log, nom]);
  if (!pret) return null; // le temps de savoir si une session est ouverte
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Ctx {
  const c = useContext(StoreContext);
  if (!c) throw new Error('StoreProvider manquant');
  return c;
}

export function fmtDate(d: Date): string {
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
export function fmtDateHeure(d: Date): string {
  return `${fmtDate(d)} ${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
}

/** Heures ouvrées écoulées (lundi–vendredi), pour le badge « En retard » (EX-ADH-02). */
export function heuresOuvrees(depuis: Date, jusqua: Date): number {
  let h = 0;
  const d = new Date(depuis);
  while (d < jusqua) {
    const j = d.getDay();
    if (j !== 0 && j !== 6) h += 1;
    d.setHours(d.getHours() + 1);
  }
  return h;
}
