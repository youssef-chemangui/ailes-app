// EX-DOC-09 : contrôle d'une archive ZIP à partir de la seule liste de ses fichiers.
import { extension, LIMITES_DEFAUT, MO, type Limites } from './documents';

export interface EntreeZip {
  name: string;
  dir: boolean;
  uncompressedSize: number;
  encrypted: boolean;
}

export function checkZip(entrees: EntreeZip[], limites: Limites = LIMITES_DEFAUT): string | null {
  const fichiers = entrees.filter(e => !e.dir);
  if (fichiers.some(e => e.encrypted)) return 'Archive refusée : les archives protégées par mot de passe ne sont pas acceptées.';
  const archive = fichiers.find(e => ['zip', 'rar', '7z', 'tar', 'gz'].includes(extension(e.name)));
  if (archive) return 'Archive refusée : une archive ne peut pas en contenir une autre.';
  const interdit = fichiers.find(e => !limites.zipTypes.includes(extension(e.name)));
  if (interdit) return `Archive refusée : le fichier ${interdit.name.split('/').pop()} n’est pas d’un type accepté.`;
  const total = fichiers.reduce((s, e) => s + e.uncompressedSize, 0);
  if (total > limites.zipMaxDecompresseMo * MO)
    return `Archive refusée : son contenu décompressé dépasse ${limites.zipMaxDecompresseMo} Mo.`;
  return null;
}
