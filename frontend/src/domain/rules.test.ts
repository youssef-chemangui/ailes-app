import { describe, expect, it } from 'vitest';
import { ageAt, parseDateFR } from './age';
import { checkDepot, contientMotInterdit, MO, nomExercice, quotaGlobal, GO, validateTitre } from './documents';
import { limiteParDefaut, messageDesistement, messageInscription, parseDateHeure, validateEvenement } from './events';
import { messageRejoindre } from './groupes';
import { can } from './roles';
import { GRILLE_DEFAUT, messagePrixEstime, statutApplique } from './tarifs';
import { validateNom, validatePassword, validatePhone } from './validators';
import { MSG_CHOIX, resultatChoix, resultatVote, verifierChoix } from './vote';
import { checkZip } from './zip';

describe('EX-SEC-01 rôles', () => {
  it('cache la configuration à un administrateur', () => {
    expect(can('admin', 'config')).toBe(false);
    expect(can('superadmin', 'config')).toBe(true);
    expect(can('visiteur', 'espace')).toBe(false);
  });
});

describe('EX-SEC-02 mot de passe', () => {
  it('exige 12 caractères avec majuscule, minuscule, chiffre et spécial', () => {
    expect(validatePassword('Court1!')).not.toBeNull();
    expect(validatePassword('MotDePasse2026!')).toBeNull();
  });
});

describe('EX-ADH-01 formulaire', () => {
  it('accepte les vrais noms et refuse les chiffres', () => {
    for (const n of ['O’Connor', 'De La Fontaine', 'Éloïse', 'Jean-Marc']) expect(validateNom(n)).toBeNull();
    expect(validateNom('Lea2')).not.toBeNull();
  });
  it('lit une date JJ/MM/AAAA et calcule l’âge', () => {
    expect(parseDateFR('31/02/2010')).toBeNull();
    expect(ageAt(parseDateFR('10/12/2010')!, new Date(2026, 11, 9))).toBe(15);
    expect(ageAt(parseDateFR('09/12/2010')!, new Date(2026, 11, 9))).toBe(16);
  });
  it('vérifie le téléphone selon l’indicatif', () => {
    expect(validatePhone('+33', '06 12 34 56 78')).toBeNull();
    expect(validatePhone('+33', '06 12 34')).toBe('Numéro invalide pour le pays choisi (+33).');
  });
  it('affiche le prix estimé et déduit le statut enfant', () => {
    expect(messagePrixEstime(GRILLE_DEFAUT, 'etudiant', 'annuelle', 20)).toBe(
      'Votre cotisation : 10 €/an, sous réserve de validation de votre justificatif.',
    );
    expect(statutApplique('plein', 14, false, false)).toBe('enfant');
    expect(statutApplique('etudiant', 22, false, false)).toBe('plein');
    expect(statutApplique('plein', 30, true, false)).toBe('formateur');
  });
});

describe('Documents', () => {
  it('EX-DOC-02 : format, taille et quota', () => {
    expect(checkDepot({ name: 'cours.docx', size: MO }, { utilises: 0, max: 20 })).toBe(
      'Format non accepté : seuls les fichiers PDF et ZIP sont acceptés.',
    );
    expect(checkDepot({ name: 'cours.pdf', size: 11 * MO }, { utilises: 0, max: 20 })).toBe('Fichier trop volumineux : 10 Mo maximum.');
    expect(checkDepot({ name: 'td.zip', size: MO }, { utilises: 300, max: 300 })).toBe(
      'Quota atteint : 300 documents sur 300. Supprimez un document pour en ajouter un nouveau.',
    );
  });
  it('EX-DOC-03 : 100 adhérents et 10 formateurs donnent 50 Go', () => {
    expect(quotaGlobal(100, 10) / GO).toBe(50);
  });
  it('EX-DOC-06 : nommage automatique', () => {
    expect(nomExercice('Maths 6e', 'Exercice 3', 'Martin', 'Léa', new Date('2026-12-08T10:00:00Z'), 'pdf')).toBe(
      'Maths-6e_Exercice-3_MARTIN-Lea_2026-12-08.pdf',
    );
    expect(validateTitre('ab')).not.toBeNull();
  });
  it('EX-DOC-08 : filtre mot par mot, chiffres imitant des lettres', () => {
    expect(contientMotInterdit('Cours de c0nnard', ['connard'])).toBe(true);
    expect(contientMotInterdit('Concours blanc', ['con'])).toBe(false);
  });
  it('EX-DOC-09 : archives ZIP', () => {
    const f = (name: string, size = 1000, encrypted = false) => ({ name, dir: false, uncompressedSize: size, encrypted });
    expect(checkZip([f('enonce.pdf'), f('data.csv'), f('main.py')])).toBeNull();
    expect(checkZip([f('setup.exe')])).toBe('Archive refusée : le fichier setup.exe n’est pas d’un type accepté.');
    expect(checkZip([f('autre.zip')])).toBe('Archive refusée : une archive ne peut pas en contenir une autre.');
    expect(checkZip([f('a.pdf', 10, true)])).toBe('Archive refusée : les archives protégées par mot de passe ne sont pas acceptées.');
    expect(checkZip([f('a.csv', 101 * MO)])).toBe('Archive refusée : son contenu décompressé dépasse 100 Mo.');
  });
});

describe('Groupes', () => {
  it('EX-GRP-02 : 4 groupes par adhérent, 20 membres par groupe', () => {
    expect(messageRejoindre(4, 5)).toContain('4 groupes');
    expect(messageRejoindre(1, 20)).toBe('Groupe complet : 20 membres sur 20.');
    expect(messageRejoindre(1, 5)).toBeNull();
  });
});

describe('Vote', () => {
  it('EX-VOT-01 : 12 membres, 9 votants dont 6 pour → validée ; 8 votants → quorum', () => {
    expect(resultatVote(12, 6, 3).issue).toBe('validee');
    expect(resultatVote(12, 8, 0).message).toBe('Vote sans résultat : quorum non atteint, 8 votants sur 12, il en fallait 9.');
  });
  it('EX-VOT-04 : égalité', () => {
    expect(resultatVote(10, 4, 4).message).toBe('Égalité : 4 pour, 4 contre. L’organisateur peut relancer le vote.');
  });
  it('Choix : le plus de voix gagne ; égalité en tête ; quorum', () => {
    const o = (a: number, b: number, c: number) => [{ libelle: 'Juin', voix: a }, { libelle: 'Juillet', voix: b }, { libelle: 'Septembre', voix: c }];
    expect(resultatChoix(8, o(3, 2, 1)).gagnant).toBe('Juin');
    expect(resultatChoix(8, o(3, 3, 0)).exaequo).toEqual(['Juin', 'Juillet']);
    expect(resultatChoix(8, o(2, 2, 1)).issue).toBe('quorum');
  });
  it('Choix : au moins deux choix différents', () => {
    expect(verifierChoix(['Juin', ' juin '])).toBe(MSG_CHOIX);
    expect(verifierChoix(['Juin', ''])).toBe(MSG_CHOIX);
    expect(verifierChoix(['Juin', 'Juillet'])).toBeNull();
  });
});

describe('Événements', () => {
  const now = new Date(2027, 2, 1, 12, 0);
  const base = { type: 'Repas' as const, presentiel: true, lieu: 'Salle', lien: '', limiteDesistement: null };
  it('EX-EVT-01 : la fin après le début, même le même jour', () => {
    const e = { ...base, debut: parseDateHeure('14/03/2027 18:00'), fin: parseDateHeure('14/03/2027 17:00') };
    expect(validateEvenement(e, now)).toBe('La fin doit être après le début (date et heure).');
  });
  it('EX-EVT-05 : AG au moins 15 jours à l’avance', () => {
    const e = { ...base, type: 'AG' as const, debut: parseDateHeure('10/03/2027 18:00'), fin: parseDateHeure('10/03/2027 20:00') };
    expect(validateEvenement(e, now)).toContain('15 jours');
  });
  it('EX-EVT-03 : complet, désistement après la limite', () => {
    const debut = parseDateHeure('14/03/2027 18:00')!;
    expect(messageInscription(30, 30, debut, now)).toBe('Événement complet : 30 places sur 30.');
    expect(messageDesistement(limiteParDefaut(debut), new Date(2027, 2, 13, 9, 0))).toBe(
      'Désistement impossible depuis le 12/03/2027 18:00 : contactez l’organisateur.',
    );
  });
});
