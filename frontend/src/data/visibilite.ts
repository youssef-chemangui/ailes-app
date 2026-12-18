import { can, type Role } from '../domain/roles';
import type { Document, Evenement, Groupe, Personne } from './store';

export function estBureau(role: Role): boolean {
  return can(role, 'admin');
}

export function groupesDe(groupes: Groupe[], id: string): Groupe[] {
  return groupes.filter(g => g.membres.includes(id));
}

/** EX-EVT-01 : un événement de groupe n'est visible que par ses membres (et le bureau). */
export function evenementVisible(e: Evenement, moi: Personne, role: Role, groupes: Groupe[]): boolean {
  if (e.visibilite === 'public' || e.visibilite === 'adherents') return true;
  if (estBureau(role)) return true;
  const gid = e.visibilite.groupe;
  return groupes.some(g => g.id === gid && g.membres.includes(moi.id));
}

/** Documents : réservés aux personnes connectées, selon le partage choisi. */
export function documentVisible(d: Document, moi: Personne, role: Role, groupes: Groupe[]): boolean {
  if (d.auteurId === moi.id) return true;
  if (d.partage === 'tous') return true;
  if (d.partage === 'bureau') return estBureau(role);
  const gid = d.partage.groupe;
  const g = groupes.find(x => x.id === gid);
  if (!g) return false;
  // Exercice rendu : visible par l'élève et le formateur du cours seulement.
  if (d.type === 'Exercice rendu') return g.responsableId === moi.id;
  return g.membres.includes(moi.id) || estBureau(role);
}

export function libellePartage(p: Document['partage'], groupes: Groupe[]): string {
  if (p === 'tous') return 'Tous les adhérents';
  if (p === 'bureau') return 'Bureau';
  return `Groupe « ${groupes.find(g => g.id === p.groupe)?.nom ?? '?'} »`;
}

export function telecharger(nom: string, contenu: string, type: string) {
  const url = URL.createObjectURL(new Blob([contenu], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nom;
  a.click();
  URL.revokeObjectURL(url);
}
