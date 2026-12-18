// Âges retenus : 16 ans (accord du représentant légal, EX-MIN-01), 18 ans (tarif enfant, formateur majeur).
export const AGE_ACCORD_PARENTAL = 16;
export const AGE_MAJORITE = 18;

/** Lit une date au format JJ/MM/AAAA ; renvoie null si le format ou la date est invalide. */
export function parseDateFR(text: string): Date | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  if (!m) return null;
  const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(y, mo - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d) return null;
  return date;
}

export function ageAt(birth: Date, today: Date): number {
  let age = today.getFullYear() - birth.getFullYear();
  const beforeBirthday =
    today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}

export const MSG_DATE_NAISSANCE = 'Date de naissance invalide : format JJ/MM/AAAA.';
export const MSG_ACCORD_MANQUANT = 'Vous avez moins de 16 ans : joignez l’autorisation signée de votre représentant légal.';
