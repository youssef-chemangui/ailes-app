import type { Statut } from '../domain/tarifs';

/** Icône de chaque statut de cotisation. */
export const ICONE_STATUT: Record<Statut, string> = { plein: 'person', etudiant: 'school', demandeur: 'work_history', enfant: 'child_care', formateur: 'volunteer_activism' };
