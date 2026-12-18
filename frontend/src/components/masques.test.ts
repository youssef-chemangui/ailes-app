import { describe, expect, it } from 'vitest';
import { depuisIso, depuisIsoHeure, masqueDate, masqueDateHeure, masqueTelephone, tailleLisible, versIso, versIsoHeure } from './masques';

describe('masques de saisie', () => {
  it('ajoute les / de la date pendant la frappe', () => {
    expect(masqueDate('1')).toBe('1');
    expect(masqueDate('12')).toBe('12/');
    expect(masqueDate('1203')).toBe('12/03/');
    expect(masqueDate('12032008')).toBe('12/03/2008');
    expect(masqueDate('12/03/2008999')).toBe('12/03/2008');
    expect(masqueDate('ab12c')).toBe('12/');
  });
  it('laisse effacer le séparateur', () => {
    expect(masqueDate('12/', false)).toBe('12');
    expect(masqueDate('12/03', false)).toBe('12/03');
  });
  it('met en forme date et heure', () => {
    expect(masqueDateHeure('150620261830')).toBe('15/06/2026 18:30');
    expect(masqueDateHeure('15062026')).toBe('15/06/2026 ');
  });
  it('groupe le téléphone par paires', () => {
    expect(masqueTelephone('0612345678')).toBe('06 12 34 56 78');
    expect(masqueTelephone('061')).toBe('06 1');
    expect(masqueTelephone('06123456789999')).toBe('06 12 34 56 78');
  });
  it('convertit avec le format des champs natifs', () => {
    expect(versIso('12/03/2008')).toBe('2008-03-12');
    expect(versIso('12/03')).toBe('');
    expect(depuisIso('2008-03-12')).toBe('12/03/2008');
    expect(versIsoHeure('15/06/2026 18:30')).toBe('2026-06-15T18:30');
    expect(depuisIsoHeure('2026-06-15T18:30')).toBe('15/06/2026 18:30');
  });
  it('affiche une taille lisible', () => {
    expect(tailleLisible(850_000)).toBe('850 Ko');
    expect(tailleLisible(2_400_000)).toBe('2,4 Mo');
  });
});
