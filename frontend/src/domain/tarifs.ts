// EX-ADH-04 : tarif selon le statut, mensuel ou annuel, réglé sans code par le Super Administrateur.
import { AGE_MAJORITE } from './age';

export type Statut = 'plein' | 'etudiant' | 'demandeur' | 'enfant' | 'formateur';
export type Formule = 'mensuelle' | 'annuelle';

export const STATUT_LABEL: Record<Statut, string> = {
  plein: 'Plein tarif',
  etudiant: 'Étudiant',
  demandeur: 'Demandeur d’emploi',
  enfant: 'Enfant (moins de 18 ans)',
  formateur: 'Formateur bénévole',
};

/** Statuts que le demandeur choisit lui-même (EX-ADH-01) ; « enfant » est déduit, « formateur » est donné par un administrateur. */
export const STATUTS_CHOISIS: Statut[] = ['plein', 'etudiant', 'demandeur'];

export type Grille = Record<Statut, Record<Formule, number>>;

/** Valeurs par défaut, à confirmer avec le client. */
export const GRILLE_DEFAUT: Grille = {
  plein: { mensuelle: 2.5, annuelle: 25 },
  etudiant: { mensuelle: 1, annuelle: 10 },
  demandeur: { mensuelle: 1, annuelle: 10 },
  enfant: { mensuelle: 1, annuelle: 10 },
  formateur: { mensuelle: 1, annuelle: 10 },
};

export function needsJustificatif(statut: Statut): boolean {
  return statut === 'etudiant' || statut === 'demandeur';
}

/**
 * Statut réellement appliqué : moins de 18 ans → enfant ; formateur nommé → formateur ;
 * tarif réduit sans justificatif validé → plein tarif.
 */
export function statutApplique(choix: Statut, age: number | null, estFormateur: boolean, justificatifValide: boolean): Statut {
  if (estFormateur) return 'formateur';
  if (age !== null && age < AGE_MAJORITE) return 'enfant';
  if (needsJustificatif(choix) && !justificatifValide) return 'plein';
  return choix;
}

export function prix(grille: Grille, statut: Statut, formule: Formule): number {
  return grille[statut][formule];
}

export function formatEuros(n: number): string {
  return n.toLocaleString('fr-FR', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }) + ' €';
}

/** Message affiché par le formulaire (EX-ADH-01). */
export function messagePrixEstime(grille: Grille, choix: Statut, formule: Formule, age: number | null): string {
  const enfant = age !== null && age < AGE_MAJORITE;
  const statut = enfant ? 'enfant' : choix;
  const montant = formatEuros(prix(grille, statut, formule)) + (formule === 'annuelle' ? '/an' : '/mois');
  return needsJustificatif(statut)
    ? `Votre cotisation : ${montant}, sous réserve de validation de votre justificatif.`
    : `Votre cotisation : ${montant}.`;
}

export const MSG_TARIF_REDUIT_EN_ATTENTE = 'Tarif réduit disponible après validation de votre justificatif.';
