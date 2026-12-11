# Base simplifiée (pour tester)

13 tables au lieu de 26, avec seulement les colonnes utiles pour essayer les règles principales. Elle ne sert pas au backend, qui utilise la base complète (`backend/src/main/resources/db/migration/`).

| Fichier | Contenu |
|---|---|
| `schema.sql` | Les 13 tables (le relancer efface et recrée tout) |
| `donnees-test.sql` | 6 personnes, 3 demandes d'adhésion (acceptée, en attente, refusée), 2 groupes, 4 événements (dont 1 annulé), 5 documents (dont 1 officiel validé et 1 en attente du bureau), 1 feuille de travail, 2 votes (1 ouvert, 1 en préparation) |
| `requetes-test.sql` | 10 requêtes avec le résultat attendu en commentaire, et 5 règles que la base doit refuser |
| `schema.dbml`, `schema.mmd`, `schema.png` | Le diagramme, pour les sites ci-dessous |
| `parties/` | Le même diagramme découpé en 4 parties (adhésion, groupes et votes, agenda, documents). Chaque partie reprend `personne` et `groupe` quand ses liaisons y mènent, pour qu'aucune liaison ne parte dans le vide |

## Les tables par partie

| Partie | Tables |
|---|---|
| Adhésion, vérifiée par le bureau | `demande_adhesion` (acceptée ou refusée avec motif, par qui), `piece_justificative` (vérifiée ou non, par qui) |
| Adhérents et cotisations | `personne`, `paiement` |
| Groupes de travail | `groupe`, `membre_groupe` |
| Agenda | `evenement` (lieu ou lien de visio, places, limite de désistement, motif d'annulation), `inscription` |
| Documents | `document` (document officiel soumis au bureau, validé ou refusé avec motif, par qui) |
| Feuilles de travail et votes | `feuille`, `vote` (pour ou contre, ou choix ; groupe, bureau ou tous les adhérents), `vote_option` (voix de chaque choix), `emargement` (qui a voté, sans son choix) |

## La tester en ligne, sans rien installer

1. Ouvrir https://www.db-fiddle.com et choisir **PostgreSQL** (version 15 ou plus) en haut à gauche.
2. Coller `schema.sql` puis `donnees-test.sql` dans le cadre de gauche.
3. Coller une requête de `requetes-test.sql` dans le cadre de droite, puis **Run**.

## Voir et modifier le diagramme

- https://dbdiagram.io/d : coller `schema.dbml`, ou un fichier de `parties/`. Chaque liaison montre **1** côté table référencée et **\*** côté clé étrangère.
- https://mermaid.live : coller `schema.mmd`.

## Ce qui a été enlevé par rapport à la base complète

Candidatures des formateurs, tarifs, vote sur plusieurs groupes à la fois, double authentification, mots-clés, chat, notifications, configuration et journal. Les identifiants sont des nombres (1, 2, 3…) au lieu d'UUID, et les mots de passe sont en clair : **base de test uniquement**.
