// Votes : EX-VOT-01 à EX-VOT-04.
export const MEMBRES_MIN_VOTE = 3;
export const MSG_MEMBRES_MIN = 'Il faut au moins 3 membres pour ouvrir un vote de groupe.';
export const MSG_CHOIX = 'Indiquez au moins deux choix différents.';
export const CHOIX_MAX = 10;

/** « pour ou contre », ou un choix entre plusieurs propositions (celle qui a le plus de voix gagne). */
export type TypeVote = 'pour_contre' | 'choix';
/** Qui vote : les membres d'un ou de plusieurs groupes, le bureau, ou tous les adhérents (par exemple pendant l'AG). */
export type Portee = 'groupe' | 'bureau' | 'adherents';

export const LIBELLE_TYPE: Record<TypeVote, string> = { pour_contre: 'Pour ou contre', choix: 'Choix entre plusieurs propositions' };
export const LIBELLE_PORTEE: Record<Portee, string> = { groupe: 'Groupe', bureau: 'Bureau', adherents: 'Tous les adhérents' };

export type Issue = 'validee' | 'rejetee' | 'quorum' | 'egalite';

export interface Resultat {
  issue: Issue;
  message: string;
  gagnant?: string;
  exaequo?: string[];
}

const quorumDe = (inscrits: number) => Math.ceil((inscrits * 3) / 4);
const sansQuorum = (votants: number, inscrits: number): Resultat => ({
  issue: 'quorum',
  message: `Vote sans résultat : quorum non atteint, ${votants} votants sur ${inscrits}, il en fallait ${quorumDe(inscrits)}.`,
});

/** Pour ou contre. Quorum : 3/4 des inscrits ; validation : 2/3 de « pour » parmi les votants ; égalité traitée à part. */
export function resultatVote(inscrits: number, pour: number, contre: number): Resultat {
  const votants = pour + contre;
  if (votants < quorumDe(inscrits)) return sansQuorum(votants, inscrits);
  if (pour === contre)
    return { issue: 'egalite', message: `Égalité : ${pour} pour, ${contre} contre. L’organisateur peut relancer le vote.` };
  if (pour * 3 >= votants * 2) return { issue: 'validee', message: `Proposition validée : ${pour} pour, ${contre} contre.` };
  return { issue: 'rejetee', message: `Proposition rejetée : ${pour} pour, ${contre} contre.` };
}

/** Choix : même quorum ; le choix qui a le plus de voix gagne ; plusieurs choix en tête = égalité. */
export function resultatChoix(inscrits: number, options: { libelle: string; voix: number }[]): Resultat {
  const votants = options.reduce((n, o) => n + o.voix, 0);
  if (votants < quorumDe(inscrits)) return sansQuorum(votants, inscrits);
  const max = Math.max(...options.map(o => o.voix));
  const tete = options.filter(o => o.voix === max).map(o => o.libelle);
  if (tete.length > 1)
    return { issue: 'egalite', exaequo: tete, message: `Égalité entre ${tete.map(t => `« ${t} »`).join(' et ')} (${max} voix chacun). L’organisateur peut relancer le vote.` };
  return { issue: 'validee', gagnant: tete[0], message: `« ${tete[0]} » l’emporte avec ${max} voix sur ${votants} votants.` };
}

export const MSG_EGALITE_SECOND_VOTE = 'Égalité au second vote : l’organisateur du vote doit trancher.';

/** Choix proposés : au moins deux, différents, au plus 10. */
export function verifierChoix(choix: string[]): string | null {
  const c = choix.map(x => x.trim()).filter(Boolean);
  if (c.length < 2 || new Set(c.map(x => x.toLowerCase())).size !== c.length) return MSG_CHOIX;
  if (c.length > CHOIX_MAX) return `${CHOIX_MAX} choix maximum.`;
  return null;
}
