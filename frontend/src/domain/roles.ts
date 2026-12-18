// EX-SEC-01 : cinq rôles ; chaque écran n'affiche que ce que le rôle permet.
export type Role = 'visiteur' | 'adherent' | 'formateur' | 'admin' | 'superadmin';

export const ROLE_LABEL: Record<Role, string> = {
  visiteur: 'Visiteur',
  adherent: 'Adhérent',
  formateur: 'Formateur',
  admin: 'Administrateur',
  superadmin: 'Super Administrateur',
};

export type Permission =
  | 'espace' // espace connecté : documents, groupes, agenda des adhérents, profil
  | 'formateur.candidater'
  | 'groupe.responsable' // gérer les membres, ouvrir un vote, créer un événement de groupe
  | 'document.cours' // déposer cours, exemples, corrections
  | 'admin' // décisions du bureau : adhésions, candidatures, cotisations, groupes, documents officiels, événements, AG
  | 'config'; // Super Administrateur : tarifs, quotas, limites, listes, journal, RGPD

const ADHERENT: Permission[] = ['espace', 'formateur.candidater'];
const GRANTS: Record<Role, Permission[]> = {
  visiteur: [],
  adherent: ADHERENT,
  formateur: ['espace', 'groupe.responsable', 'document.cours'],
  admin: ['espace', 'admin'],
  superadmin: ['espace', 'admin', 'config'],
};

export function can(role: Role, permission: Permission): boolean {
  return GRANTS[role].includes(permission);
}
