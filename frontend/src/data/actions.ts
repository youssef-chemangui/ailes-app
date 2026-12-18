// Une action de la page : appel au serveur en mode API (puis relecture des données), sinon modification de la maquette.
import { MODE_API } from './api';
import { useStore } from './store';

export type Resultat<T> = { erreur: string | null; resultat?: T };

export function useExecuter() {
  const { recharger } = useStore();
  return async function executer<T>(appel: () => Promise<T>, local: () => T): Promise<Resultat<T>> {
    if (!MODE_API) return { erreur: null, resultat: local() };
    try {
      const resultat = await appel();
      await recharger();
      return { erreur: null, resultat };
    } catch (x) {
      return { erreur: x instanceof Error ? x.message : String(x) };
    }
  };
}
