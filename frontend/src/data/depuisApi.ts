// Conversion des réponses du serveur vers la forme utilisée par les pages (la même que la maquette).
import type { DemandeAdhesionApi, DemandeGroupeApi, DocumentApi, MessageApi, PaiementApi, PersonneApi, VoteApi } from './api';
import type { DemandeAdhesion, DemandeGroupe, Document, Message, Paiement, Personne, Vote } from './store';

export const TYPE_DOCUMENT: Record<DocumentApi['type'], Document['type']> = {
  cours_exemple: 'Cours, exemple',
  exercice_rendu: 'Exercice rendu',
  correction: 'Correction',
  document_association: 'Document de l’association',
};
export const CODE_TYPE_DOCUMENT = Object.fromEntries(Object.entries(TYPE_DOCUMENT).map(([c, l]) => [l, c])) as Record<Document['type'], DocumentApi['type']>;

/** Le serveur ne donne que le nombre de votants (vote secret) : on garde la forme du front (moi + votants anonymes). */
function votants(n: number, moiId: string, aVote: boolean): string[] {
  const autres = Array.from({ length: n - (aVote ? 1 : 0) }, (_, i) => `anonyme-${i}`);
  return aVote ? [moiId, ...autres] : autres;
}

export function personne(p: PersonneApi): Personne {
  return {
    id: p.id, prenom: p.prenom, nom: p.nom, email: '', role: p.role, statut: p.statut ?? 'plein', formule: p.formule ?? 'annuelle',
    naissance: '', finAdhesion: p.finAdhesion ? new Date(p.finAdhesion) : new Date(0), a2f: false,
  };
}

export const demandeGroupe = (d: DemandeGroupeApi): DemandeGroupe => ({
  id: d.id, nom: d.nom, objectif: d.objectif, demandeurId: d.demandeurId, motif: d.motif ?? undefined,
  etat: d.etat === 'en_attente' ? 'en attente' : d.etat === 'acceptee' ? 'acceptée' : 'refusée',
});

export const message = (m: MessageApi): Message => ({
  id: String(m.id), groupeId: m.groupeId, auteurId: m.auteurId, texte: m.texte ?? '', date: new Date(m.date), masque: m.masque, signalePar: m.signalePar,
});

export const vote = (v: VoteApi, moiId: string): Vote => ({
  id: v.id, titre: v.titre, type: v.type, portee: v.portee, groupeIds: v.groupeIds, feuilleId: v.feuilleId ?? undefined,
  organisateurId: v.organisateurId, options: v.options, etat: v.etat, fin: v.fin ? new Date(v.fin) : undefined, tour: v.tour,
  votants: votants(v.nbVotants, moiId, v.aVote), inscrits: v.inscrits, egalites: v.egalites, resultat: v.resultat ?? undefined,
});

export const document = (d: DocumentApi): Document => ({
  id: d.id, titre: d.titre, type: TYPE_DOCUMENT[d.type], auteurId: d.auteurId, taille: d.taille, format: d.format,
  partage: d.portee === 'groupe' ? { groupe: d.groupeId! } : d.portee, motsCles: d.motsCles, hash: d.id,
  officiel: d.officiel === 'valide' ? 'validé' : d.officiel, depose: new Date(d.depose), contenuZip: d.contenuZip ?? undefined,
});

export const demandeAdhesion = (d: DemandeAdhesionApi): DemandeAdhesion => ({
  id: d.id, prenom: d.prenom, nom: d.nom, email: d.email, emailConfirme: d.emailConfirme, age: d.age, statut: d.statut, formule: d.formule,
  pieces: d.pieces, recue: new Date(d.recue), motif: d.motif ?? undefined, emailRepresentant: d.emailRepresentant ?? undefined,
  etat: d.etat === 'en_attente' ? 'en attente' : d.etat === 'acceptee' ? 'validée' : 'refusée', personneId: d.personneId ?? undefined,
});

const MOYEN: Record<PaiementApi['moyen'], Paiement['moyen']> = { helloasso: 'HelloAsso', cheque: 'Chèque', especes: 'Espèces' };
export const paiement = (p: PaiementApi): Paiement => ({
  id: p.id, personne: p.personne, moyen: MOYEN[p.moyen], montant: p.montantCentimes / 100, date: new Date(p.date),
  periode: p.formule === 'annuelle' ? 'Annuelle' : 'Mensuelle',
});
