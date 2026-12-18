// Mise en forme pendant la saisie : les séparateurs s'ajoutent tout seuls.

/** Regroupe les chiffres selon les tailles données, avec les séparateurs donnés. */
function grouper(chiffres: string, tailles: number[], seps: string[], ajoutFinal: boolean): string {
  let out = '';
  let i = 0;
  tailles.forEach((t, k) => {
    if (i >= chiffres.length) return;
    const morceau = chiffres.slice(i, i + t);
    out += morceau;
    i += morceau.length;
    const complet = morceau.length === t;
    // Le séparateur suivant apparaît dès que le groupe est complet pendant la frappe.
    if (k < seps.length && complet && (i < chiffres.length || ajoutFinal)) out += seps[k];
  });
  return out;
}

/** JJ/MM/AAAA. `frappe` vaut vrai quand l'utilisateur ajoute un caractère (pas quand il efface). */
export function masqueDate(saisie: string, frappe = true): string {
  const chiffres = saisie.replace(/\D/g, '').slice(0, 8);
  return grouper(chiffres, [2, 2, 4], ['/', '/'], frappe);
}

/** JJ/MM/AAAA HH:MM. */
export function masqueDateHeure(saisie: string, frappe = true): string {
  const chiffres = saisie.replace(/\D/g, '').slice(0, 12);
  return grouper(chiffres, [2, 2, 4, 2, 2], ['/', '/', ' ', ':'], frappe);
}

/** Numéro national par paires : 06 12 34 56 78. */
export function masqueTelephone(saisie: string, maxChiffres = 10): string {
  const chiffres = saisie.replace(/\D/g, '').slice(0, maxChiffres);
  return chiffres.replace(/(\d{2})(?=\d)/g, '$1 ');
}

/** JJ/MM/AAAA → AAAA-MM-JJ (valeur d'un champ date natif), ou '' si incomplet. */
export function versIso(date: string): string {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(date);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : '';
}

/** AAAA-MM-JJ → JJ/MM/AAAA. */
export function depuisIso(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
}

/** JJ/MM/AAAA HH:MM → AAAA-MM-JJTHH:MM. */
export function versIsoHeure(texte: string): string {
  const m = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})$/.exec(texte);
  return m ? `${m[3]}-${m[2]}-${m[1]}T${m[4]}:${m[5]}` : '';
}

/** AAAA-MM-JJTHH:MM → JJ/MM/AAAA HH:MM. */
export function depuisIsoHeure(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]} ${m[4]}:${m[5]}` : '';
}

/** Taille lisible : 850 Ko, 2,4 Mo. */
export function tailleLisible(octets: number): string {
  if (octets < 1_000_000) return `${Math.max(1, Math.round(octets / 1000))} Ko`;
  return `${(octets / 1_000_000).toFixed(1).replace('.', ',')} Mo`;
}
