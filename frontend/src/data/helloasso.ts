// Paiement HelloAsso : le navigateur parle au serveur (backend Spring Boot en mode API, ou petit serveur de la démo
// « Adhésion », serveur.mjs), qui garde la clé API et appelle HelloAsso. La clé n'est jamais dans la page.
import { api, MODE_API } from './api';
import { MODULE } from '../demo/module';

/** Sans backend, le serveur HelloAsso n'existe que pour la démo « Adhésion » servie par serveur.mjs. */
const avecServeur = () => MODULE === 'adhesion' && location.protocol !== 'file:';

export interface EtatHelloAsso { configure: boolean; sandbox: boolean }
export interface PaiementHelloAsso { commande: string; personne: string; formule: string; montant: number; date: string }

async function appel<T>(chemin: string, init?: RequestInit): Promise<T> {
  const r = await fetch(`api/helloasso/${chemin}`, { ...init, headers: { 'Content-Type': 'application/json' } });
  const corps = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((corps as { message?: string }).message ?? `Erreur ${r.status}`);
  return corps as T;
}

/** null : la page n'est pas servie par le serveur de la démo (ouverte par double-clic, ou application complète). */
export async function etatHelloAsso(): Promise<EtatHelloAsso | null> {
  if (MODE_API) return api<EtatHelloAsso>('/helloasso/etat').catch(() => null);
  if (!avecServeur()) return null;
  try { return await appel<EtatHelloAsso>('etat'); } catch { return null; }
}

/** Crée le paiement chez HelloAsso et renvoie l'adresse de la page de paiement. */
export async function creerPaiement(p: { demandeId: string; montant: number; libelle: string; personne: string; formule: string; prenom?: string; nom?: string; email?: string }): Promise<string> {
  // Mode API : le serveur retrouve lui-même le montant et le payeur à partir de la demande acceptée.
  if (MODE_API) return (await api<{ redirectUrl: string }>('/helloasso/paiement', { method: 'POST', corps: { demandeId: p.demandeId } })).redirectUrl;
  return (await appel<{ redirectUrl: string }>('paiement', { method: 'POST', body: JSON.stringify(p) })).redirectUrl;
}

/** Mode API : la personne connectée ouvre le paiement de sa propre cotisation (montant calculé par le serveur). */
export async function payerMaCotisation(): Promise<string> {
  return (await api<{ redirectUrl: string }>('/helloasso/paiement', { method: 'POST', corps: {} })).redirectUrl;
}

/** Paiements confirmés par HelloAsso depuis le lancement du serveur de la démo (en mode API, ils sont dans /paiements). */
export async function paiementsHelloAsso(): Promise<PaiementHelloAsso[]> {
  if (MODE_API || !avecServeur()) return [];
  try { const l = await appel<PaiementHelloAsso[]>('paiements'); return Array.isArray(l) ? l : []; } catch { return []; }
}
