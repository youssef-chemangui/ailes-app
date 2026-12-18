import { useState } from 'react';
import { api } from '../data/api';
import { useExecuter } from '../data/actions';
import { fmtDateHeure, useStore, type Vote } from '../data/store';
import { groupesDuVote, membresDe, nbInscrits, peutOrganiser, peutVoter } from '../data/votes';
import { formatDateHeure, parseDateHeure } from '../domain/events';
import {
  CHOIX_MAX, LIBELLE_PORTEE, LIBELLE_TYPE, MEMBRES_MIN_VOTE, MSG_EGALITE_SECOND_VOTE, MSG_MEMBRES_MIN,
  resultatChoix, resultatVote, verifierChoix, type Portee, type TypeVote,
} from '../domain/vote';
import { DateTimeInput, Input, Select } from './forms';
import { Badge, Button, Card, Confirm, Field, Icon, IconButton, Message, useToast } from './ui';

const ETAT: Record<Vote['etat'], { label: string; tone: 'neutral' | 'lime' | 'success' }> = {
  preparation: { label: 'En préparation', tone: 'neutral' },
  ouvert: { label: 'Vote ouvert', tone: 'lime' },
  clos: { label: 'Vote clos', tone: 'success' },
};

/** Un vote : préparation, ouverture, bulletin, clôture, égalités (EX-VOT-01 à 04). */
export function CarteVote({ v }: { v: Vote }) {
  const { state, set, moi, role, nom, log } = useStore();
  const toast = useToast();
  const executer = useExecuter();
  const gs = groupesDuVote(v, state.groupes);
  const organisateur = peutOrganiser(v.portee, gs, moi!, role);
  const votant = peutVoter(v, state.groupes, moi!, role);
  const aVote = v.votants.includes(moi!.id);
  const [fin, setFin] = useState(formatDateHeure(new Date(Date.now() + 3 * 86_400_000)));
  const [choix, setChoix] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [aSupprimer, setASupprimer] = useState(false);
  const egalite1 = v.etat === 'ouvert' && v.tour === 1 && v.egalites === 1;
  const egalite2 = v.etat === 'ouvert' && v.tour === 2 && v.egalites >= 2;
  const bloque = egalite1 || egalite2;

  const maj = (f: (x: Vote) => Vote) => set(s => ({ ...s, votes: s.votes.map(x => (x.id === v.id ? f(x) : x)) }));

  async function ouvrir(tour: 1 | 2) {
    if (v.portee === 'groupe' && membresDe(gs).length < MEMBRES_MIN_VOTE) return setErr(MSG_MEMBRES_MIN);
    const d = parseDateHeure(fin);
    if (!d || d <= new Date()) return setErr('Indiquez une date de fin future au format JJ/MM/AAAA HH:MM.');
    const max = Math.max(...v.options.map(o => o.voix));
    // Second vote d'un choix : seuls les choix arrivés à égalité restent.
    const options = (tour === 2 && v.type === 'choix' ? v.options.filter(o => o.voix === max) : v.options).map(o => ({ ...o, voix: 0 }));
    const { erreur } = await executer(
      () => api(`/votes/${v.id}/ouverture`, { method: 'POST', corps: { tour, fin: d.toISOString() } }),
      () => maj(x => ({ ...x, etat: 'ouvert', tour, fin: d, options, votants: [], inscrits: nbInscrits(x.portee, gs, state.personnes) })));
    if (erreur) return setErr(erreur);
    setErr(null);
    toast(tour === 2 ? 'Second vote ouvert.' : 'Vote ouvert : les votants sont prévenus.');
  }
  async function voter(libelle: string) {
    // La voix est ajoutée au choix sans être reliée au votant ; la liste des votants est à part.
    const { erreur } = await executer(
      () => api(`/votes/${v.id}/bulletin`, { method: 'POST', corps: { choix: libelle } }),
      () => maj(x => ({ ...x, options: x.options.map(o => (o.libelle === libelle ? { ...o, voix: o.voix + 1 } : o)), votants: [...x.votants, moi!.id] })));
    if (erreur) return setErr(erreur);
    toast('Vote enregistré.');
  }
  async function cloturer() {
    // En mode API, le serveur compte les voix (le front n'a pas les voix d'un vote ouvert).
    const { erreur, resultat: r } = await executer(
      () => api<{ issue: string; message: string }>(`/votes/${v.id}/cloture`, { method: 'POST' }),
      () => {
        const r = v.type === 'pour_contre' ? resultatVote(v.inscrits, v.options[0].voix, v.options[1].voix) : resultatChoix(v.inscrits, v.options);
        if (r.issue === 'egalite') maj(x => ({ ...x, egalites: x.egalites + 1 }));
        else maj(x => ({ ...x, etat: 'clos', resultat: r.message }));
        return { ...r, message: r.issue === 'egalite' && v.tour === 2 ? MSG_EGALITE_SECOND_VOTE : r.message };
      });
    if (erreur || !r) return setErr(erreur);
    if (r.issue === 'egalite') return setErr(r.message);
    setErr(null);
    log(`vote clôturé « ${v.titre} » : ${r.message}`, 'Validation');
  }
  async function trancher(libelle: string) {
    const message = `Décision de l’organisateur après deux égalités : « ${libelle} ».`;
    const { erreur } = await executer(
      () => api(`/votes/${v.id}/decision`, { method: 'POST', corps: { choix: libelle } }),
      () => maj(x => ({ ...x, etat: 'clos', resultat: message })));
    if (erreur) return setErr(erreur);
    setErr(null);
    log(`a tranché « ${v.titre} » : ${libelle}`, 'Validation');
  }
  async function supprimer() {
    const { erreur } = await executer(
      () => api(`/votes/${v.id}`, { method: 'DELETE' }),
      () => set(s => ({ ...s, votes: s.votes.filter(x => x.id !== v.id) })));
    if (erreur) return setErr(erreur);
    if (v.etat === 'clos') log(`a supprimé le vote clos « ${v.titre} » (${v.resultat ?? 'sans résultat'})`, 'Validation');
    toast('Vote supprimé.');
  }

  const total = v.options.reduce((n, o) => n + o.voix, 0);
  const max = Math.max(...v.options.map(o => o.voix));
  return (
    <Card title={v.titre} icon="how_to_vote" actions={<Badge tone={ETAT[v.etat].tone}>{ETAT[v.etat].label}</Badge>}>
      <div className="mb-3 flex flex-wrap gap-2">
        <Badge tone="info" icon="group">{v.portee !== 'groupe' ? LIBELLE_PORTEE[v.portee] : gs.length === 1 ? `Groupe « ${gs[0].nom} »` : `Groupes : ${gs.map(g => g.nom).join(', ')}`}</Badge>
        <Badge icon={v.type === 'choix' ? 'list' : 'thumbs_up_down'}>{LIBELLE_TYPE[v.type]}</Badge>
        <span className="text-body-sm text-on-surface-variant">Organisé par {nom(v.organisateurId)}</span>
      </div>

      {v.etat === 'preparation' && (
        <>
          {v.type === 'choix' && <ul className="mb-3 list-disc pl-6 text-body-md">{v.options.map(o => <li key={o.libelle}>{o.libelle}</li>)}</ul>}
          {organisateur ? (
            <div className="flex flex-wrap items-end gap-3">
              <Field label="Fin du vote" htmlFor={`fin-${v.id}`}><DateTimeInput id={`fin-${v.id}`} value={fin} onChange={setFin} /></Field>
              <Button icon="play_arrow" onClick={() => ouvrir(1)}>Ouvrir le vote</Button>
              <Button variant="ghost" icon="delete" onClick={supprimer}>Supprimer</Button>
            </div>
          ) : <p className="text-body-md text-on-surface-variant">L’organisateur n’a pas encore ouvert ce vote.</p>}
        </>
      )}

      {v.etat === 'ouvert' && (
        <div className="space-y-3">
          <p className="flex items-start gap-2 text-body-md"><Icon name="timer" className="text-secondary" /><span>{v.tour === 2 ? 'Second vote après égalité. ' : ''}Ouvert jusqu’au <strong>{v.fin && fmtDateHeure(v.fin)}</strong>.</span></p>
          <div>
            <div className="mb-1 flex justify-between text-label-md text-on-surface-variant"><span>Participation</span><span>{v.votants.length} / {v.inscrits}</span></div>
            <div className="relative h-2 overflow-hidden rounded-full bg-outline-variant/50">
              <div className="h-full rounded-full bg-gradient-to-r from-primary-container to-primary transition-all" style={{ width: `${(v.votants.length / Math.max(v.inscrits, 1)) * 100}%` }} />
              <span className="absolute inset-y-0 left-3/4 w-0.5 bg-primary/60" title="Quorum" />
            </div>
            <p className="mt-1 text-body-sm text-on-surface-variant">
              Quorum : 3/4 des votants possibles (trait). {v.type === 'pour_contre' ? 'Validation : 2/3 de « pour ».' : 'Le choix qui a le plus de voix gagne.'} Les résultats s’affichent à la clôture.
            </p>
          </div>
          {votant && !aVote && !bloque && (v.type === 'pour_contre' ? (
            <div className="flex gap-2"><Button icon="thumb_up" onClick={() => voter('Pour')}>Pour</Button><Button variant="outline" icon="thumb_down" onClick={() => voter('Contre')}>Contre</Button></div>
          ) : (
            <fieldset className="space-y-2">
              <legend className="mb-1 text-label-lg">Votre choix</legend>
              {v.options.map(o => (
                <label key={o.libelle} className="flex cursor-pointer items-center gap-2 rounded-md border border-outline-variant px-3 py-2 hover:bg-surface-container">
                  <input type="radio" name={`choix-${v.id}`} checked={choix === o.libelle} onChange={() => setChoix(o.libelle)} />{o.libelle}
                </label>
              ))}
              <Button icon="how_to_vote" disabled={!choix} onClick={() => choix && voter(choix)}>Voter</Button>
            </fieldset>
          ))}
          {aVote && <Message tone="success">Votre vote est enregistré. Il est secret : personne ne peut voir ce que vous avez voté.</Message>}
          {organisateur && !bloque && <Button variant="outline" icon="lock" onClick={cloturer}>Clôturer le vote</Button>}
          {organisateur && egalite1 && (
            <div className="space-y-2 border-t border-outline-variant pt-3">
              <Field label="Fin du second vote" htmlFor={`fin2-${v.id}`}><DateTimeInput id={`fin2-${v.id}`} value={fin} onChange={setFin} /></Field>
              <Button icon="replay" onClick={() => ouvrir(2)}>Relancer le vote</Button>
            </div>
          )}
          {egalite2 && (organisateur ? (
            <div className="space-y-2">
              <Message>{MSG_EGALITE_SECOND_VOTE}</Message>
              <div className="flex flex-wrap gap-2">{v.options.filter(o => o.voix === max).map(o => <Button key={o.libelle} variant="outline" onClick={() => trancher(o.libelle)}>{o.libelle}</Button>)}</div>
            </div>
          ) : <Message tone="info">{MSG_EGALITE_SECOND_VOTE}</Message>)}
        </div>
      )}

      {v.etat === 'clos' && (
        <div className="space-y-2">
          {v.options.map(o => (
            <div key={o.libelle}>
              <div className="mb-0.5 flex justify-between text-label-md"><span>{o.libelle}</span><span>{o.voix} voix</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-outline-variant/50"><div className="h-full rounded-full bg-primary" style={{ width: `${total ? (o.voix / total) * 100 : 0}%` }} /></div>
            </div>
          ))}
          <p className="text-body-sm text-on-surface-variant">{v.votants.length} votants sur {v.inscrits}.</p>
          {v.resultat && <Message tone="info">{v.resultat}</Message>}
          {organisateur && <Button variant="ghost" icon="delete" onClick={() => setASupprimer(true)}>Supprimer le vote</Button>}
        </div>
      )}
      {err && <div className="mt-3"><Message>{err}</Message></div>}
      <Confirm open={aSupprimer} title="Supprimer le vote" confirmLabel="Supprimer" onCancel={() => setASupprimer(false)} onConfirm={() => { setASupprimer(false); supprimer(); }}>
        Le vote « {v.titre} » et son résultat seront supprimés pour tous les votants. Le résultat reste noté dans le journal.
      </Confirm>
    </Card>
  );
}

/** Création d'un vote : question, qui vote, type, choix. Le vote est créé en préparation, puis l'organisateur l'ouvre. */
export function FormVote({ portees, feuilleId }: {
  portees: { value: string; label: string }[]; // « groupe:<id>[,<id>…] », « bureau » ou « adherents »
  feuilleId?: string;
}) {
  const { set, moi } = useStore();
  const toast = useToast();
  const executer = useExecuter();
  const [titre, setTitre] = useState('');
  const [portee, setPortee] = useState(portees[0]?.value ?? '');
  const [type, setType] = useState<TypeVote>('pour_contre');
  const [choix, setChoix] = useState(['', '']);
  const [err, setErr] = useState<string | null>(null);

  async function creer() {
    if (titre.trim().length < 3 || titre.trim().length > 120) return setErr('Indiquez la question du vote (3 à 120 caractères).');
    if (type === 'choix') { const e = verifierChoix(choix); if (e) return setErr(e); }
    const [p, ids] = portee.split(':') as [Portee, string | undefined];
    const options = (type === 'pour_contre' ? ['Pour', 'Contre'] : choix.map(c => c.trim()).filter(Boolean)).map(libelle => ({ libelle, voix: 0 }));
    const v: Vote = { id: `v${Date.now()}`, titre: titre.trim(), type, portee: p, groupeIds: ids?.split(','), feuilleId, organisateurId: moi!.id, options, etat: 'preparation', tour: 1, votants: [], inscrits: 0, egalites: 0 };
    const { erreur } = await executer(
      () => api('/votes', { method: 'POST', corps: { titre: v.titre, type, portee: p, groupeIds: v.groupeIds ?? [], feuilleId: feuilleId ?? null, choix: options.map(o => o.libelle) } }),
      () => set(s => ({ ...s, votes: [v, ...s.votes] })));
    if (erreur) return setErr(erreur);
    toast('Vote créé : vérifiez-le, puis ouvrez-le.');
    setTitre(''); setChoix(['', '']); setErr(null);
  }

  return (
    <Card title="Créer un vote" icon="add_task">
      <div className="space-y-3">
        <Field label="Question" htmlFor="vote-titre" required><Input id="vote-titre" value={titre} onValue={setTitre} placeholder="Ex. : Quel exercice faire ensuite ?" /></Field>
        {portees.length > 1 && (
          <Field label="Qui vote ?" htmlFor="vote-portee">
            <Select id="vote-portee" value={portee} onChange={e => setPortee(e.target.value)}>{portees.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}</Select>
          </Field>
        )}
        <Field label="Type de vote">
          <div className="flex flex-wrap gap-3">
            {(['pour_contre', 'choix'] as const).map(t => (
              <label key={t} className="flex cursor-pointer items-center gap-2"><input type="radio" name="vote-type" checked={type === t} onChange={() => setType(t)} />{LIBELLE_TYPE[t]}</label>
            ))}
          </div>
        </Field>
        {type === 'choix' && (
          <Field label="Choix proposés" hint={`De 2 à ${CHOIX_MAX} choix ; celui qui a le plus de voix gagne.`}>
            <div className="space-y-2">
              {choix.map((c, i) => (
                <div key={i} className="flex gap-2">
                  <div className="flex-1"><Input aria-label={`Choix ${i + 1}`} value={c} placeholder={`Choix ${i + 1}`} onValue={x => setChoix(l => l.map((y, j) => (j === i ? x : y)))} /></div>
                  {choix.length > 2 && <IconButton icon="close" label="Retirer ce choix" onClick={() => setChoix(l => l.filter((_, j) => j !== i))} />}
                </div>
              ))}
              {choix.length < CHOIX_MAX && <Button variant="ghost" icon="add" onClick={() => setChoix(l => [...l, ''])}>Ajouter un choix</Button>}
            </div>
          </Field>
        )}
        {err && <Message>{err}</Message>}
        <Button icon="check" onClick={creer}>Créer le vote</Button>
      </div>
    </Card>
  );
}
