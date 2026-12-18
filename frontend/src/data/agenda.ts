// Actions de l'agenda : appel au serveur en mode API, sinon modification des données de la maquette.
import { api } from './api';
import { useExecuter } from './actions';
import { useStore, type Evenement } from './store';

function corps(e: Evenement) {
  const groupe = typeof e.visibilite === 'object' ? e.visibilite.groupe : null;
  return {
    titre: e.titre, type: e.type, description: e.description, debut: e.debut.toISOString(), fin: e.fin.toISOString(),
    presentiel: e.presentiel, lieu: e.lieu, lien: e.lien, visibilite: groupe ? 'groupe' : e.visibilite, groupeId: groupe,
    places: e.places, limiteDesistement: e.limiteDesistement.toISOString(),
  };
}

/** Chaque action renvoie le message d'erreur à afficher, ou null si tout s'est bien passé. */
export function useActionsAgenda() {
  const { set, moi, log } = useStore();
  const executer = useExecuter();
  const maj = (id: string, f: (x: Evenement) => Evenement) => set(s => ({ ...s, evenements: s.evenements.map(x => (x.id === id ? f(x) : x)) }));

  return {
    inscrire: (e: Evenement) => executer(
      () => api(`/evenements/${e.id}/inscription`, { method: 'POST' }),
      () => maj(e.id, x => ({ ...x, inscrits: [...x.inscrits, moi!.id] }))),
    desister: (e: Evenement) => executer(
      () => api(`/evenements/${e.id}/inscription`, { method: 'DELETE' }),
      () => maj(e.id, x => ({ ...x, inscrits: x.inscrits.filter(i => i !== moi!.id) }))),
    annuler: (e: Evenement, motif: string) => executer(
      () => api(`/evenements/${e.id}/annulation`, { method: 'POST', corps: { motif } }),
      () => { maj(e.id, x => ({ ...x, annule: motif })); log(`a annulé l’événement « ${e.titre} » : ${motif}`, 'Validation'); }),
    /** Renvoie l'identifiant de l'événement enregistré (donné par le serveur à la création). */
    enregistrer: (e: Evenement, nouveau: boolean) => executer(
      async () => nouveau
        ? (await api<{ id: string }>('/evenements', { method: 'POST', corps: corps(e) })).id
        : (await api(`/evenements/${e.id}`, { method: 'PUT', corps: corps(e) }), e.id),
      () => { set(s => ({ ...s, evenements: nouveau ? [...s.evenements, e] : s.evenements.map(x => (x.id === e.id ? e : x)) })); return e.id; }),
  };
}
