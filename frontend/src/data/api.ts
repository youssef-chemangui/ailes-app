// Accès au backend Spring Boot (/api, relayé par Vite vers le port 8080 en développement).
// VITE_DONNEES=demo (npm run dev:demo, build:fichier) : la maquette garde ses données fictives.
import type { Role } from '../domain/roles';
import type { Formule, Statut } from '../domain/tarifs';
import type { TypeEvenement } from '../domain/events';

export const MODE_API = import.meta.env.VITE_DONNEES !== 'demo';

export class ErreurApi extends Error {
  constructor(public statut: number, message: string) {
    super(message);
  }
}

/** Jeton anti-CSRF déposé par le serveur dans le cookie XSRF-TOKEN, renvoyé dans un en-tête. */
function jetonCsrf(): string | null {
  const m = /(?:^|; )XSRF-TOKEN=([^;]*)/.exec(document.cookie);
  return m ? decodeURIComponent(m[1]) : null;
}

export async function api<T = void>(chemin: string, options: { method?: string; corps?: unknown } = {}): Promise<T> {
  const method = options.method ?? 'GET';
  if (method !== 'GET' && !jetonCsrf()) await fetch('/api/auth/moi'); // le premier appel pose le cookie
  const headers: Record<string, string> = {};
  if (options.corps !== undefined) headers['Content-Type'] = 'application/json';
  const jeton = jetonCsrf();
  if (method !== 'GET' && jeton) headers['X-XSRF-TOKEN'] = jeton;
  let r: Response;
  try {
    r = await fetch(`/api${chemin}`, { method, headers, body: options.corps === undefined ? undefined : JSON.stringify(options.corps) });
  } catch {
    throw new ErreurApi(0, 'Le serveur est injoignable. Réessayez dans un instant.');
  }
  const texte = await r.text();
  let corps;
  try {
    corps = texte ? JSON.parse(texte) : undefined;
  } catch {
    // Page HTML au lieu de JSON : erreur d'un intermédiaire (tunnel, relais Vite), pas du backend.
    throw new ErreurApi(r.status, `Réponse inattendue (code ${r.status}) : le serveur n’a pas répondu lui-même.`);
  }
  if (!r.ok) throw new ErreurApi(r.status, corps?.message ?? (r.status === 401 ? 'Connectez-vous pour continuer.' : 'Action refusée par le serveur.'));
  return corps as T;
}

// ---------- Ce que renvoie le serveur ----------

export interface MoiApi {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  role: Exclude<Role, 'visiteur'>;
  statut: Statut;
  formule: Formule;
  dateNaissance: string; // AAAA-MM-JJ
  finAdhesion: string | null;
  doubleAuthentification: boolean;
}

export interface GroupeApi {
  id: string;
  nom: string;
  objectif: string;
  responsableId: string;
  membres: string[];
  demandes: string[]; // demandes d'entrée : visibles par le responsable et le bureau
}

export interface EvenementApi {
  id: string;
  titre: string;
  type: TypeEvenement;
  description: string | null;
  debut: string;
  fin: string;
  presentiel: boolean;
  lieu: string | null;
  lien: string | null;
  visibilite: 'public' | 'adherents' | 'groupe';
  groupeId: string | null;
  groupeNom: string | null;
  places: number | null;
  nbInscrits: number;
  inscrit: boolean;
  organisateurId: string;
  organisateurNom: string | null;
  limiteDesistement: string;
  motifAnnulation: string | null;
}

/** Envoi de fichiers (formulaire multipart) : même contrôle CSRF que api(). */
export async function envoyer<T = void>(chemin: string, formulaire: FormData): Promise<T> {
  if (!jetonCsrf()) await fetch('/api/auth/moi');
  let r: Response;
  try {
    r = await fetch(`/api${chemin}`, { method: 'POST', headers: { 'X-XSRF-TOKEN': jetonCsrf() ?? '' }, body: formulaire });
  } catch {
    throw new ErreurApi(0, 'Le serveur est injoignable. Réessayez dans un instant.');
  }
  const texte = await r.text();
  const corps = texte ? JSON.parse(texte) : undefined;
  if (!r.ok) throw new ErreurApi(r.status, corps?.message ?? (r.status === 413 ? 'Fichier trop volumineux.' : 'Action refusée par le serveur.'));
  return corps as T;
}

/** Téléchargement d'un fichier gardé par le serveur (document, pièce justificative). */
export async function telechargerFichier(chemin: string, nom: string): Promise<void> {
  const r = await fetch(`/api${chemin}`);
  if (!r.ok) throw new ErreurApi(r.status, ((await r.json().catch(() => ({}))) as { message?: string }).message ?? 'Fichier introuvable.');
  const url = URL.createObjectURL(await r.blob());
  const a = document.createElement('a');
  a.href = url;
  a.download = nom;
  a.click();
  URL.revokeObjectURL(url);
}

export interface PersonneApi {
  id: string;
  prenom: string;
  nom: string;
  role: Exclude<Role, 'visiteur'>;
  statut: Statut | null; // statut, formule et fin d'adhésion : pour le bureau seulement
  formule: Formule | null;
  finAdhesion: string | null;
}

export interface DemandeGroupeApi { id: string; nom: string; objectif: string; demandeurId: string; etat: 'en_attente' | 'acceptee' | 'refusee'; motif: string | null }
export interface FeuilleApi { id: string; groupeId: string; titre: string; contenu: string }
export interface MessageApi { id: number; groupeId: string; auteurId: string; texte: string | null; date: string; masque: boolean; signalePar: string[] }

export interface VoteApi {
  id: string;
  titre: string;
  type: 'pour_contre' | 'choix';
  portee: 'groupe' | 'bureau' | 'adherents';
  groupeIds: string[];
  feuilleId: string | null;
  organisateurId: string;
  options: { libelle: string; voix: number }[];
  etat: 'preparation' | 'ouvert' | 'clos';
  fin: string | null;
  tour: 1 | 2;
  nbVotants: number;
  aVote: boolean;
  inscrits: number;
  egalites: number;
  resultat: string | null;
}

export interface DocumentApi {
  id: string;
  titre: string;
  type: 'cours_exemple' | 'exercice_rendu' | 'correction' | 'document_association';
  auteurId: string;
  taille: number;
  format: 'pdf' | 'zip';
  portee: 'tous' | 'bureau' | 'groupe';
  groupeId: string | null;
  motsCles: string[];
  officiel: 'non' | 'soumis' | 'valide';
  depose: string;
  contenuZip: string[] | null;
}

export interface DemandeAdhesionApi {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  emailConfirme: boolean;
  age: number;
  statut: Statut;
  formule: Formule;
  pieces: { id: string; nom: string; verifiee: boolean }[];
  recue: string;
  etat: 'en_attente' | 'acceptee' | 'refusee';
  motif: string | null;
  emailRepresentant: string | null;
  personneId: string | null;
}

export interface PaiementApi { id: string; personneId: string; personne: string; moyen: 'helloasso' | 'cheque' | 'especes'; montantCentimes: number; date: string; formule: Formule }
