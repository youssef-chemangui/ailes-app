// Construit une démo par module dans dist-demos/<module>/index.html (un seul fichier, ouvert par double-clic).
// La démo « adhesion » reçoit aussi le petit serveur HelloAsso et un certificat https local.
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import selfsigned from 'selfsigned';
import { build } from 'vite';

const MODULES = ['documents', 'votes', 'groupes', 'agenda', 'adhesion'];
const SORTIE = 'dist-demos';
rmSync(SORTIE, { recursive: true, force: true });

for (const m of MODULES) {
  process.env.VITE_MODULE = m;
  await build({ mode: 'fichier', logLevel: 'warn', build: { outDir: `${SORTIE}/${m}`, emptyOutDir: true } });
  console.log(`démo ${m} : ${SORTIE}/${m}/index.html`);
}
copyFileSync('demos/LISEZMOI.txt', `${SORTIE}/LISEZMOI.txt`);

// Adhésion : serveur, exemple de .env, mode d'emploi, certificat local (créé ici, jamais déposé sur GitLab).
for (const f of ['serveur.mjs', '.env.exemple', 'LISEZMOI.txt']) copyFileSync(`demos/adhesion/${f}`, `${SORTIE}/adhesion/${f}`);
const fin = new Date();
fin.setFullYear(fin.getFullYear() + 2);
const pems = await selfsigned.generate([{ name: 'commonName', value: 'localhost' }], {
  keySize: 2048, algorithm: 'sha256', notAfterDate: fin,
  extensions: [{ name: 'subjectAltName', altNames: [{ type: 2, value: 'localhost' }, { type: 7, ip: '127.0.0.1' }] }],
});
mkdirSync(`${SORTIE}/adhesion/certificat`, { recursive: true });
writeFileSync(`${SORTIE}/adhesion/certificat/cle.pem`, pems.private);
writeFileSync(`${SORTIE}/adhesion/certificat/certificat.pem`, pems.cert);
console.log('démo adhesion : serveur HelloAsso et certificat local ajoutés');
