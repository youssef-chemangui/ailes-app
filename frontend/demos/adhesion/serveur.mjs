// Serveur de la démo « Adhésion » : sert la page et fait le lien avec HelloAsso.
// La clé API reste ici, dans le fichier .env : elle n'est jamais envoyée au navigateur.
// Lancement : node serveur.mjs   (Node 18 ou plus, aucune installation)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createServer as serveurHttps } from 'node:https';
import { createServer as serveurHttp } from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));

// --- Réglages (.env) -------------------------------------------------------
const env = {};
if (existsSync(join(ICI, '.env'))) {
  for (const ligne of readFileSync(join(ICI, '.env'), 'utf8').split(/\r?\n/)) {
    const m = ligne.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const ID = env.HELLOASSO_CLIENT_ID ?? '';
const SECRET = env.HELLOASSO_CLIENT_SECRET ?? '';
const ASSO = env.HELLOASSO_ORGANISATION ?? '';
const SANDBOX = (env.HELLOASSO_SANDBOX ?? 'oui').toLowerCase() !== 'non';
const API = env.HELLOASSO_API || (SANDBOX ? 'https://api.helloasso-sandbox.com' : 'https://api.helloasso.com');
const PORT = Number(env.PORT ?? 3443);
// HelloAsso n'accepte que des adresses de retour en https. ADRESSE_PUBLIQUE : adresse https d'un tunnel, si besoin.
const BASE = (env.ADRESSE_PUBLIQUE || `https://localhost:${PORT}`).replace(/\/$/, '');
const CONFIGURE = Boolean(ID && SECRET && ASSO);

// --- Jeton HelloAsso (OAuth2, client_credentials), gardé jusqu'à son expiration ----------
let jeton = null;
async function token() {
  if (jeton && jeton.fin > Date.now()) return jeton.valeur;
  const r = await fetch(`${API}/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: ID, client_secret: SECRET }),
  });
  if (!r.ok) throw new Error(`clé HelloAsso refusée (${r.status}) : vérifiez HELLOASSO_CLIENT_ID et HELLOASSO_CLIENT_SECRET`);
  const t = await r.json();
  jeton = { valeur: t.access_token, fin: Date.now() + (t.expires_in - 60) * 1000 };
  return jeton.valeur;
}

async function helloasso(chemin, init = {}) {
  const r = await fetch(`${API}/v5/organizations/${encodeURIComponent(ASSO)}${chemin}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await token()}` },
  });
  const corps = await r.json().catch(() => ({}));
  if (!r.ok) {
    const detail = Array.isArray(corps.errors) ? corps.errors.map(e => e.message).join(' ; ') : corps.message;
    throw new Error(`HelloAsso répond ${r.status}${detail ? ` : ${detail}` : ''}`);
  }
  return corps;
}

// --- Paiements confirmés (gardés dans paiements.json) -----------------------
const FICHIER = join(ICI, 'paiements.json');
const paiements = existsSync(FICHIER) ? JSON.parse(readFileSync(FICHIER, 'utf8')) : [];
const demandes = new Map(); // checkoutIntentId → { personne, formule, montant }

// --- Routes ------------------------------------------------------------------
function json(res, code, corps) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(corps));
}
function vers(res, adresse) {
  res.writeHead(302, { Location: adresse });
  res.end();
}
function lireCorps(req) {
  return new Promise((ok, ko) => {
    let s = '';
    req.on('data', c => { s += c; if (s.length > 10_000) ko(new Error('demande trop longue')); });
    req.on('end', () => { try { ok(JSON.parse(s || '{}')); } catch { ko(new Error('JSON invalide')); } });
  });
}

async function paiement(req, res) {
  if (!CONFIGURE) return json(res, 400, { message: 'clé HelloAsso absente du fichier .env' });
  const p = await lireCorps(req);
  const montant = Number(p.montant);
  if (!(montant > 0 && montant <= 10_000)) return json(res, 400, { message: 'montant invalide' });
  const payer = Object.fromEntries(Object.entries({ firstName: p.prenom, lastName: p.nom, email: p.email }).filter(([, v]) => v));
  const c = await helloasso('/checkout-intents', {
    method: 'POST',
    body: JSON.stringify({
      totalAmount: Math.round(montant * 100), initialAmount: Math.round(montant * 100),
      itemName: String(p.libelle ?? 'Adhésion AILES').slice(0, 250),
      backUrl: `${BASE}/retour-paiement?type=annule`,
      errorUrl: `${BASE}/retour-paiement?type=erreur`,
      returnUrl: `${BASE}/retour-paiement?type=retour`,
      containsDonation: false, // cotisation, pas un don
      ...(Object.keys(payer).length ? { payer } : {}),
      metadata: { personne: p.personne, formule: p.formule },
    }),
  });
  demandes.set(String(c.id), { personne: p.personne, formule: p.formule, montant });
  json(res, 200, { redirectUrl: c.redirectUrl });
}

/** Retour de HelloAsso : on ne croit pas l'adresse, on redemande l'état du paiement à HelloAsso. */
async function retour(url, res) {
  const type = url.searchParams.get('type');
  const id = url.searchParams.get('checkoutIntentId');
  if (type === 'annule' || !id) return vers(res, '/#/paiement?statut=annule');
  const c = await helloasso(`/checkout-intents/${encodeURIComponent(id)}`);
  if (!c.order) return vers(res, `/#/paiement?statut=echec&raison=${encodeURIComponent(url.searchParams.get('error') ?? 'paiement non confirmé')}`);
  const d = demandes.get(String(id)) ?? { personne: c.metadata?.personne ?? '?', formule: c.metadata?.formule ?? '', montant: (c.order.amount?.total ?? 0) / 100 };
  const commande = String(c.order.id);
  if (!paiements.some(x => x.commande === commande)) {
    paiements.unshift({ commande, personne: d.personne, formule: d.formule, montant: d.montant, date: new Date().toISOString() });
    writeFileSync(FICHIER, JSON.stringify(paiements, null, 2));
  }
  vers(res, `/#/paiement?statut=ok&montant=${d.montant}&personne=${encodeURIComponent(d.personne)}&commande=${commande}`);
}

async function routes(req, res) {
  const url = new URL(req.url, BASE);
  try {
    if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(readFileSync(join(ICI, 'index.html')));
    }
    if (req.method === 'GET' && url.pathname === '/api/helloasso/etat') return json(res, 200, { configure: CONFIGURE, sandbox: SANDBOX });
    if (req.method === 'GET' && url.pathname === '/api/helloasso/paiements') return json(res, 200, paiements);
    if (req.method === 'POST' && url.pathname === '/api/helloasso/paiement') return await paiement(req, res);
    if (req.method === 'GET' && url.pathname === '/retour-paiement') return await retour(url, res);
    json(res, 404, { message: 'introuvable' });
  } catch (e) {
    console.error('Erreur :', e.message);
    if (url.pathname === '/retour-paiement') return vers(res, `/#/paiement?statut=echec&raison=${encodeURIComponent(e.message)}`);
    json(res, 502, { message: e.message });
  }
}

// https (obligatoire pour les retours HelloAsso), avec le certificat local de la démo.
serveurHttps({ key: readFileSync(join(ICI, 'certificat', 'cle.pem')), cert: readFileSync(join(ICI, 'certificat', 'certificat.pem')) }, routes)
  .listen(PORT, () => {
    console.log(`Démo Adhésion : ${BASE}`);
    console.log(CONFIGURE
      ? `HelloAsso ${SANDBOX ? 'SANDBOX (paiements de test)' : 'PRODUCTION (vrais paiements)'} : association « ${ASSO} »`
      : 'HelloAsso non configuré : copiez .env.exemple en .env et ajoutez la clé API (voir LISEZMOI.txt).');
  });
// http://localhost:3000 renvoie vers la version https.
serveurHttp((req, res) => vers(res, BASE + req.url)).listen(PORT === 3000 ? 3001 : 3000);
