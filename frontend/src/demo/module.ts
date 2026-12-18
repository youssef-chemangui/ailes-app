import { can, type Role } from '../domain/roles';

/**
 * Démos séparées : construites avec VITE_MODULE (npm run build:demos), chacune ne montre qu'un module.
 * Sans VITE_MODULE, l'application complète est inchangée.
 */
export type Module = 'documents' | 'votes' | 'groupes' | 'agenda' | 'adhesion';

interface Config { titre: string; chemins: string[]; roles: Role[]; role: Role }
const MODULES: Record<Module, Config> = {
  documents: { titre: 'Gestion des documents', chemins: ['/espace/documents', '/admin/documents'], roles: ['adherent', 'formateur', 'admin', 'superadmin'], role: 'formateur' },
  votes: { titre: 'Gestion des votes', chemins: ['/espace/votes'], roles: ['adherent', 'formateur', 'admin', 'superadmin'], role: 'formateur' },
  groupes: { titre: 'Groupes de travail', chemins: ['/espace/groupes', '/espace/feuilles', '/admin/groupes'], roles: ['adherent', 'formateur', 'admin', 'superadmin'], role: 'formateur' },
  agenda: { titre: 'Agenda', chemins: ['/espace/agenda'], roles: ['adherent', 'formateur', 'admin', 'superadmin'], role: 'adherent' },
  adhesion: { titre: 'Adhésion et paiement HelloAsso', chemins: ['/tarifs', '/adhesion', '/confirmation-email', '/paiement', '/admin/adhesions', '/admin/cotisations'], roles: ['visiteur', 'admin', 'superadmin'], role: 'visiteur' },
};

export const MODULE = (import.meta.env.VITE_MODULE || undefined) as Module | undefined;
export const TITRE_MODULE = MODULE && MODULES[MODULE].titre;
export const ROLES_MODULE = MODULE && MODULES[MODULE].roles;

/** Le chemin fait-il partie de la démo ? (toujours vrai pour l'application complète) */
export function dansModule(chemin: string): boolean {
  if (!MODULE) return true;
  return MODULES[MODULE].chemins.some(c => chemin === c || chemin.startsWith(`${c}/`));
}

/** Rôle utilisable dans la démo : un rôle absent de la démo est remplacé par le rôle de départ. */
export function roleDuModule(r: Role): Role {
  if (!MODULE) return r;
  return MODULES[MODULE].roles.includes(r) ? r : MODULES[MODULE].role;
}

/** Page d'arrivée de la démo pour ce rôle. */
export function accueilModule(r: Role): string {
  if (MODULE === 'adhesion') return can(r, 'admin') ? '/admin/adhesions' : '/adhesion';
  return MODULE ? MODULES[MODULE].chemins[0] : r === 'visiteur' ? '/' : '/espace';
}
