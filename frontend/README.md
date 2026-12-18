# AILES — frontend (maquette fonctionnelle)

React 18 + TypeScript + Vite, Tailwind compilé (pas de CDN), PWA.
`npm run dev` utilise le backend (Spring Boot + PostgreSQL, voir `backend/README.md`).
`npm run dev:demo` montre la maquette seule, avec les données fictives de `src/data/store.tsx` ; le bandeau du haut choisit le rôle affiché.
`npm run demo:<module>` (documents, votes, groupes, agenda, adhesion) montre un seul module, branché sur le backend.

## Lancer

```bash
npm install
npm run dev      # http://localhost:5173, avec le backend
npm test         # règles métier (vitest)
npm run build    # vérifie les types puis construit dist/
```

## Ouvrir sans serveur (double-clic)

Le fichier `index.html` du dossier ne s'ouvre pas tout seul : il charge le
code TypeScript, que seul `npm run dev` sait lire. Ouvert directement, la page
reste blanche.

Pour une version à ouvrir par double-clic :

```bash
npm run build:fichier
```

puis ouvrir `dist-fichier/index.html`. Tout est dans ce seul fichier. Les
adresses des pages contiennent un `#` (par exemple `index.html#/tarifs`).

## Où sont les choses

| Dossier | Contenu |
|---|---|
| `src/domain/` | Règles des exigences, sans React : rôles, âges, tarifs, documents, ZIP, vote, agenda, groupes. Testées dans `rules.test.ts`. |
| `src/components/` | Composants d’interface et mises en page (site public, espace connecté). |
| `src/pages/public/` | Site, tarifs, formulaire d’adhésion, connexion avec code à 6 chiffres. |
| `src/pages/espace/` | Tableau de bord, agenda (FullCalendar), documents (PDF/ZIP), groupes, propositions (TipTap + Yjs) et vote, profil, candidature formateur. |
| `src/pages/admin/` | Bureau : adhésions, candidatures, cotisations, demandes de groupes, documents officiels. |
| `src/pages/config/` | Super administrateur : tarifs, quotas, listes fermées, rôles, conservation, journal. |

## Pas encore fait

- Discussion des groupes en temps réel : Spring WebSocket (STOMP) ; pour l'instant, les messages arrivent au rechargement.
- Édition à plusieurs : Yjs synchronise les onglets du même navigateur ; la feuille est enregistrée sur le serveur.
- Candidatures de formateur, journal et réglages du super administrateur : pas encore dans le backend.
