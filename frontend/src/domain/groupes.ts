// Groupes de travail : EX-GRP-01 à EX-GRP-03.
export const GROUPES_MAX_PAR_ADHERENT = 4;
export const MEMBRES_MAX_PAR_GROUPE = 20;

export function messageRejoindre(groupesDeLAdherent: number, membresDuGroupe: number, pourResponsable = false): string | null {
  if (groupesDeLAdherent >= GROUPES_MAX_PAR_ADHERENT)
    return pourResponsable
      ? 'Cet adhérent fait déjà partie de 4 groupes, le maximum.'
      : 'Vous faites déjà partie de 4 groupes, le maximum. Quittez-en un pour en rejoindre un autre.';
  if (membresDuGroupe >= MEMBRES_MAX_PAR_GROUPE) return 'Groupe complet : 20 membres sur 20.';
  return null;
}

export const MSG_MEMBRES_FIGES = 'Impossible de modifier les membres pendant un vote en cours.';
export const MSG_NOM_GROUPE_PRIS = 'Un groupe porte déjà ce nom.';
