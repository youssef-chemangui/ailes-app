# Base de données et stockage (AILES)

## Ce qu'on a choisi

| Besoin | Où c'est rangé | Pourquoi |
|---|---|---|
| Données (personnes, adhésions, paiements, groupes, votes, agenda, chat, configuration, journal) | **Une seule base PostgreSQL 16** | Relationnel, transactions (paiement → fin d'adhésion), contraintes vérifiées par la base, JSONB pour les réglages. Une seule base suffit pour une association. |
| Fichiers (PDF, ZIP, pièces justificatives) | **Stockage objet compatible S3** : Cloudflare R2 en ligne, MinIO en local (Docker) | Les fichiers ne vont pas dans la base, qui garde seulement `cle_stockage`, la taille et le `sha256` (doublons). Téléchargement par URL signée de courte durée, donnée après le contrôle de la portée. |
| Propositions éditées à plusieurs (Yjs) | Colonne `proposition.etat_yjs` (BYTEA) | Le serveur Yjs enregistre l'état du document ; pas besoin d'une autre base. |
| Mots de passe et codes de double authentification | `personne.mot_de_passe_hash`, `code_a2f.code_hash` | Seuls les hachages sont gardés (BCrypt ou Argon2). |

Pas de seconde base (Redis, MongoDB…) : rien dans les exigences ne la justifie.

## Les fichiers

- Le script PostgreSQL complet (types, 24 tables, contraintes, index, valeurs par défaut) est la première migration Flyway : `backend/src/main/resources/db/migration/V1__schema_initial.sql`. Le backend l'applique tout seul au démarrage.
- `schema.dbml` : le même schéma en DBML, pour dbdiagram.io.
- `schema.mmd` : le même schéma en Mermaid (`erDiagram`).
- `schema.png` : l'image du diagramme.

La migration est la référence. Les trois autres fichiers en sont générés par `generer-diagrammes.cjs` (il demande `npm i @dbml/core@3`) :

```
node generer-diagrammes.cjs ../backend/src/main/resources/db/migration/V1__schema_initial.sql .
```

Une table modifiée sur un site doit être reportée dans une nouvelle migration (`V2__...sql`), jamais dans `V1` une fois la base en service.

## Les sites pour voir et modifier le diagramme

| Site | Fichier à coller | Ce qu'il permet |
|---|---|---|
| https://dbdiagram.io/d | `schema.dbml` | Diagramme de tables qu'on déplace à la souris. Export PNG, PDF ou SQL PostgreSQL. Compte gratuit pour enregistrer. |
| https://mermaid.live | `schema.mmd` | Diagramme instantané, export PNG ou SVG. GitLab affiche aussi le Mermaid directement dans un fichier `.md`, dans un bloc ```` ```mermaid ````. |
| https://drawsql.app | `V1__schema_initial.sql` (Import → PostgreSQL) | Diagramme modifiable à la souris. Version gratuite limitée en nombre de tables. |
| https://app.diagrams.net (draw.io) | `V1__schema_initial.sql` (Arrange → Insert → Advanced → SQL) | Les tables arrivent sans les liens ; à utiliser pour retoucher le dessin. |

## Règles que la base vérifie elle-même

- Un document « groupe » a un groupe, et les autres n'en ont pas. Un exercice rendu est rattaché à un cours.
- Un refus (adhésion, candidature, groupe) a toujours un motif.
- Une pièce justificative appartient à une demande d'adhésion ou à une candidature, jamais aux deux.
- Un vote a 2 tours au plus. Le bulletin n'est pas lié à la personne : `scrutin` garde les totaux pour et contre, `emargement` garde qui a voté (EX-VOT-03).
- Un événement en visio a un lien. La fin d'un événement vient après son début.

Les autres règles sont vérifiées par le serveur Spring Boot : quotas, nombre de groupes par personne, seuil des 2/3, délais.
