// Gestion des documents : EX-DOC-01 à EX-DOC-13.
export const MO = 1_000_000; // unités décimales, comme dans les exigences (50 Go)
export const GO = 1000 * MO;

export interface Limites {
  tailleMaxMo: number;
  quotaAdherent: number;
  quotaFormateur: number;
  zipTypes: string[];
  zipMaxDecompresseMo: number;
}

export const LIMITES_DEFAUT: Limites = {
  tailleMaxMo: 10,
  quotaAdherent: 20,
  quotaFormateur: 300,
  zipTypes: ['pdf', 'jpg', 'jpeg', 'png', 'docx', 'xlsx', 'pptx', 'odt', 'ods', 'odp', 'txt', 'csv', 'py', 'java', 'c', 'html', 'css', 'sql'],
  zipMaxDecompresseMo: 100,
};

/** EX-DOC-01 : types de documents (qui dépose, format, qui voit, conservation). */
export const TYPES_DOCUMENTS = [
  { type: 'Cours, exemple', depose: 'Formateur', format: 'PDF, ZIP', visible: 'Selon le partage', conservation: 'Tant que le formateur est adhérent, puis 1 an ; officiel : jamais supprimé automatiquement' },
  { type: 'Exercice rendu', depose: 'Adhérent', format: 'PDF, ZIP', visible: 'L’élève et le formateur du cours', conservation: '1 an' },
  { type: 'Correction', depose: 'Formateur', format: 'PDF, ZIP', visible: 'L’élève et le formateur', conservation: '1 an' },
  { type: 'Document de l’association', depose: 'Bureau', format: 'PDF', visible: 'Tous les adhérents ou le bureau', conservation: 'Jamais supprimé automatiquement' },
  { type: 'Justificatif de statut', depose: 'Demandeur', format: 'PDF, JPG, PNG', visible: 'Bureau', conservation: 'Supprimé après la décision' },
  { type: 'Pièce d’identité, justificatif de domicile', depose: 'Demandeur', format: 'PDF, JPG, PNG', visible: 'Bureau', conservation: 'Supprimés après vérification' },
  { type: 'Autorisation du représentant légal', depose: 'Mineur ou son représentant', format: 'PDF, JPG, PNG', visible: 'Bureau', conservation: 'Valable 1 an ; archivée 5 ans après le départ du mineur' },
  { type: 'CV, lettre de motivation, diplôme', depose: 'Candidat formateur', format: 'PDF', visible: 'Bureau', conservation: 'Tant qu’il est formateur, puis 1 an' },
  { type: 'Casier judiciaire (B3)', depose: 'Candidat formateur', format: 'PDF', visible: 'Bureau', conservation: 'Supprimé dès la vérification' },
  { type: 'Convention de bénévolat du formateur', depose: 'Bureau', format: 'PDF', visible: 'Le formateur concerné et le bureau', conservation: '5 ans après la fin de son engagement' },
  { type: 'Récapitulatif d’inscription, attestation d’adhésion', depose: 'Créés par l’application', format: 'PDF', visible: 'La personne concernée et le bureau', conservation: 'Jamais stockés : créés à chaque demande' },
] as const;

export function extension(nom: string): string {
  const i = nom.lastIndexOf('.');
  return i < 0 ? '' : nom.slice(i + 1).toLowerCase();
}

/** EX-DOC-02 : dépôt d'un document pédagogique (PDF ou ZIP, taille, quota). */
export function checkDepot(
  fichier: { name: string; size: number },
  quota: { utilises: number; max: number },
  limites: Limites = LIMITES_DEFAUT,
): string | null {
  if (fichier.size > limites.tailleMaxMo * MO) return `Fichier trop volumineux : ${limites.tailleMaxMo} Mo maximum.`;
  if (!['pdf', 'zip'].includes(extension(fichier.name))) return 'Format non accepté : seuls les fichiers PDF et ZIP sont acceptés.';
  if (quota.utilises >= quota.max)
    return `Quota atteint : ${quota.max} documents sur ${quota.max}. Supprimez un document pour en ajouter un nouveau.`;
  return null;
}

/** EX-DOC-03 : quota global = adhérents × 200 Mo + formateurs × 3 Go. */
export function quotaGlobal(adherents: number, formateurs: number): number {
  return adherents * 200 * MO + formateurs * 3 * GO;
}

/** EX-DOC-06 : nom automatique d'un exercice rendu. */
export function nomExercice(cours: string, exercice: string, nom: string, prenom: string, date: Date, ext: 'pdf' | 'zip'): string {
  const clean = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const iso = date.toISOString().slice(0, 10);
  return `${clean(cours)}_${clean(exercice)}_${clean(nom).toUpperCase()}-${clean(prenom)}_${iso}.${ext}`;
}

export const MSG_TITRE = 'Nom invalide : 3 à 80 caractères, sans caractères spéciaux.';
export function validateTitre(titre: string): string | null {
  const t = titre.trim();
  return t.length >= 3 && t.length <= 80 && !/[/\\:*?"<>|]/.test(t) ? null : MSG_TITRE;
}

/** EX-DOC-08 : filtre des mots grossiers, mot par mot, après normalisation. */
const LEET: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', $: 's' };
export function normaliser(mot: string): string {
  return mot
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[013457@$]/g, c => LEET[c]);
}
export function contientMotInterdit(texte: string, interdits: string[]): boolean {
  const liste = new Set(interdits.map(normaliser));
  return texte
    .split(/[\s_.,;:!?()'’"/-]+/)
    .filter(Boolean)
    .some(mot => liste.has(normaliser(mot)));
}
export const MSG_MOT_INTERDIT_TITRE = 'Ce titre contient un mot non autorisé : merci de le modifier.';
