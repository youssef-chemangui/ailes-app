import { can, type Role } from '../domain/roles';
import type { Portee } from '../domain/vote';
import type { Groupe, Personne, Vote } from './store';
import { estBureau } from './visibilite';

const ROLES_BUREAU: Role[] = ['admin', 'superadmin'];
const aJour = (p: Personne) => p.finAdhesion.getTime() > Date.now();

/** Les groupes d'un vote de groupe (un seul, ou tous les groupes de l'organisateur). */
export const groupesDuVote = (v: Vote, groupes: Groupe[]) => groupes.filter(g => v.groupeIds?.includes(g.id));
/** Les membres de ces groupes, comptés une seule fois. */
export const membresDe = (gs: Groupe[]) => [...new Set(gs.flatMap(g => g.membres))];

/** Qui organise : le responsable du ou des groupes, ou un membre du bureau pour le bureau et tous les adhérents. */
export function peutOrganiser(portee: Portee, gs: Groupe[], moi: Personne, role: Role): boolean {
  if (portee === 'groupe') return gs.length > 0 && gs.every(g => g.responsableId === moi.id);
  return estBureau(role);
}

/** Qui vote : les membres du ou des groupes, les membres du bureau, ou les adhérents à jour de leur cotisation. */
export function peutVoter(v: Vote, groupes: Groupe[], moi: Personne, role: Role): boolean {
  if (v.portee === 'groupe') return membresDe(groupesDuVote(v, groupes)).includes(moi.id);
  if (v.portee === 'bureau') return estBureau(role);
  return can(role, 'espace') && aJour(moi);
}

/** Nombre de votants possibles, figé à l'ouverture du vote (base du quorum). */
export function nbInscrits(portee: Portee, gs: Groupe[], personnes: Personne[]): number {
  if (portee === 'groupe') return membresDe(gs).length;
  if (portee === 'bureau') return personnes.filter(p => ROLES_BUREAU.includes(p.role)).length;
  return personnes.filter(aJour).length;
}

export function voteVisible(v: Vote, groupes: Groupe[], moi: Personne, role: Role): boolean {
  return peutVoter(v, groupes, moi, role) || peutOrganiser(v.portee, groupesDuVote(v, groupes), moi, role) || (v.portee === 'groupe' && estBureau(role));
}

/** « Qui vote ? » à la création : chacun de mes groupes, tous mes groupes, et pour le bureau : tous les adhérents ou le bureau. */
export function porteesPossibles(groupes: Groupe[], moi: Personne, role: Role): { value: string; label: string }[] {
  const miens = groupes.filter(g => g.responsableId === moi.id);
  return [
    ...miens.map(g => ({ value: `groupe:${g.id}`, label: `Groupe « ${g.nom} »` })),
    ...(miens.length > 1 ? [{ value: `groupe:${miens.map(g => g.id).join(',')}`, label: `Tous mes groupes (${miens.length})` }] : []),
    ...(estBureau(role) ? [{ value: 'adherents', label: 'Tous les adhérents' }, { value: 'bureau', label: 'Bureau' }] : []),
  ];
}
