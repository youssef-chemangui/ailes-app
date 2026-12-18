// Agenda et événements : EX-EVT-01 à EX-EVT-05.
export const HEURE = 3600 * 1000;
export const JOUR = 24 * HEURE;
export const DESISTEMENT_DEFAUT_H = 48;
export const DELAI_AG_JOURS = 15;

export type TypeEvenement = 'AG' | 'Repas' | 'Animation' | 'Action';

export interface BrouillonEvenement {
  type: TypeEvenement;
  debut: Date | null;
  fin: Date | null;
  presentiel: boolean;
  lieu: string;
  lien: string;
  limiteDesistement: Date | null;
}

/** Lit « JJ/MM/AAAA HH:MM » (heure de Paris côté serveur). */
export function parseDateHeure(text: string): Date | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})$/.exec(text.trim());
  if (!m) return null;
  const [d, mo, y, h, mi] = m.slice(1).map(Number);
  const date = new Date(y, mo - 1, d, h, mi);
  return date.getMonth() === mo - 1 && date.getDate() === d && h < 24 && mi < 60 ? date : null;
}

export function formatDateHeure(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function validateEvenement(e: BrouillonEvenement, now: Date): string | null {
  if (!e.debut || !e.fin) return 'Indiquez la date et l’heure au format JJ/MM/AAAA HH:MM.';
  if (e.fin <= e.debut) return 'La fin doit être après le début (date et heure).';
  if (e.debut < now) return 'Impossible de créer un événement à une date et une heure passées.';
  if (e.type === 'AG' && e.debut.getTime() - now.getTime() < DELAI_AG_JOURS * JOUR)
    return 'Une AG doit être annoncée au moins 15 jours à l’avance (statuts de l’association).';
  if (e.presentiel && !e.lieu.trim()) return 'Indiquez le lieu de l’événement.';
  if (!e.presentiel && !e.lien.trim()) return 'Indiquez le lien de la visio.';
  if (e.limiteDesistement && e.limiteDesistement >= e.debut) return 'La date limite de désistement doit être avant le début de l’événement.';
  return null;
}

export function limiteParDefaut(debut: Date): Date {
  return new Date(debut.getTime() - DESISTEMENT_DEFAUT_H * HEURE);
}

/** EX-EVT-03 : inscription et désistement. */
export function messageInscription(places: number | null, inscrits: number, debut: Date, now: Date): string | null {
  if (now >= debut) return 'Les inscriptions sont closes : l’événement a commencé.';
  if (places !== null && inscrits >= places) return `Événement complet : ${places} places sur ${places}.`;
  return null;
}
export function messageDesistement(limite: Date, now: Date): string | null {
  return now > limite ? `Désistement impossible depuis le ${formatDateHeure(limite)} : contactez l’organisateur.` : null;
}

/** EX-EVT-02 : fichier .ics pour « Ajouter à mon agenda ». */
export function toIcs(e: { id: string; titre: string; debut: Date; fin: Date; lieu?: string }): string {
  const f = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AILES//Agenda//FR', 'BEGIN:VEVENT',
    `UID:${e.id}@ailes`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(e.debut)}`, `DTEND:${f(e.fin)}`,
    `SUMMARY:${e.titre}`, e.lieu ? `LOCATION:${e.lieu}` : '', 'END:VEVENT', 'END:VCALENDAR',
  ].filter(Boolean).join('\r\n');
}
