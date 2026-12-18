// Contrôles du formulaire d'adhésion (EX-ADH-01) et du mot de passe (EX-SEC-02).

const NOM = /^[\p{L}][\p{L}' ’-]*$/u;
export const MSG_NOM = 'Nom invalide : lettres, espaces, tirets et apostrophes uniquement.';
export function validateNom(value: string): string | null {
  return NOM.test(value.trim()) ? null : MSG_NOM;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const MSG_EMAIL = 'Adresse e-mail invalide.';
export function validateEmail(value: string): string | null {
  return EMAIL.test(value.trim()) ? null : MSG_EMAIL;
}

/** Indicatifs proposés et nombre de chiffres attendus après l'indicatif. */
export const INDICATIFS: { code: string; pays: string; chiffres: number }[] = [
  { code: '+33', pays: 'France', chiffres: 9 },
  { code: '+32', pays: 'Belgique', chiffres: 9 },
  { code: '+41', pays: 'Suisse', chiffres: 9 },
  { code: '+212', pays: 'Maroc', chiffres: 9 },
  { code: '+213', pays: 'Algérie', chiffres: 9 },
  { code: '+216', pays: 'Tunisie', chiffres: 8 },
  { code: '+269', pays: 'Comores', chiffres: 7 },
];
export function validatePhone(indicatif: string, numero: string): string | null {
  const pays = INDICATIFS.find(i => i.code === indicatif);
  if (!pays) return 'Choisissez un indicatif.';
  const chiffres = numero.replace(/[\s.-]/g, '').replace(/^0/, '');
  return /^\d+$/.test(chiffres) && chiffres.length === pays.chiffres ? null : `Numéro invalide pour le pays choisi (${indicatif}).`;
}

export const MSG_MOT_DE_PASSE =
  'Mot de passe trop faible : 12 caractères minimum, avec une majuscule, une minuscule, un chiffre et un caractère spécial.';
export function validatePassword(value: string): string | null {
  const ok = value.length >= 12 && /[A-Z]/.test(value) && /[a-z]/.test(value) && /\d/.test(value) && /[^A-Za-z0-9]/.test(value);
  return ok ? null : MSG_MOT_DE_PASSE;
}
