# Backend AILES (Spring Boot 3.5, Java 21)

## Lancer sur son poste

Avec Docker (base et backend, avec les comptes de démonstration) :

```
docker compose up -d          # à la racine du dépôt
```

Sans Docker pour le backend (PostgreSQL 16 déjà installé, base `ailes`, utilisateur `ailes`, mot de passe `ailes`) :

```
cd backend
SPRING_PROFILES_ACTIVE=demo mvn spring-boot:run
```

Puis le front, qui relaie `/api` vers le port 8080 :

```
cd frontend
npm run dev                   # avec le backend
npm run dev:demo              # maquette seule, données fictives, sans serveur
```

Comptes de démonstration (profil `demo`) : ceux de la maquette, mot de passe `Ailes-Demo-2026!`.

E-mails : avec `docker compose`, tous les e-mails (code de connexion du bureau et des formateurs, confirmation d'adresse, validation ou refus d'une adhésion) arrivent dans Mailpit, http://localhost:8025 ; aucun ne part vraiment. Backend lancé sans serveur d'e-mail : ils sont écrits dans sa console.

### Tester un module seul

Le backend lancé (`docker compose up -d`), dans `frontend` :

```
npm run demo:documents        # ou demo:votes, demo:groupes, demo:agenda, demo:adhesion
```

Sous Windows (PowerShell) : `npm.cmd run demo:documents`. Le bandeau du haut connecte directement au compte de démonstration du rôle choisi (profil `demo` seulement), sans mot de passe ni code. Toutes les actions sont enregistrées dans la base.

Après une mise à jour qui change les données de démonstration, repartir d'une base vide : `docker compose down -v` puis `docker compose up -d --build`.

## Tests

Les tests d'intégration tournent sur une vraie base PostgreSQL vide, donnée par `BD_URL` :

```
BD_URL='jdbc:postgresql://localhost:5432/ailes_test?stringtype=unspecified' mvn test
```

## Organisation

Un paquet par module, chacun avec ses entités, ses repositories, son service et son contrôleur :

| Paquet | Contenu |
|---|---|
| `securite` | Connexion, double authentification par e-mail, session, CSRF |
| `personne` | Personnes et rôles |
| `groupe` | Groupes, membres, demandes, discussion, feuilles de travail |
| `vote` | Votes : préparation, ouverture, bulletin secret, clôture, égalités |
| `document` | Dépôt (PDF et ZIP vérifiés), téléchargement, documents officiels |
| `adhesion` | Demandes d'adhésion et pièces, cotisations, paiement HelloAsso |
| `agenda` | Événements et inscriptions (EX-EVT-01 à 05) |
| `commun` | Erreurs, réglages, journal, horloge, stockage des fichiers |

## API

| Module | Adresses |
|---|---|
| Connexion | `POST /api/auth/connexion`, `POST /api/auth/code`, `GET /api/auth/moi`, `POST /api/auth/deconnexion` ; profil `demo` : `POST /api/auth/demo` |
| Personnes | `GET /api/personnes` |
| Groupes | `GET /api/groupes`, `POST·DELETE /api/groupes/{id}/demandes`, `POST·DELETE /api/groupes/{id}/membres`, `GET·POST /api/demandes-groupes`, `POST /api/demandes-groupes/{id}/acceptation` et `/refus` |
| Discussion | `GET /api/messages`, `POST /api/groupes/{id}/messages`, `POST /api/messages/{id}/signalement` et `/masquage` |
| Feuilles | `GET /api/feuilles`, `POST /api/groupes/{id}/feuilles`, `PUT /api/feuilles/{id}` |
| Votes | `GET·POST /api/votes`, `POST /api/votes/{id}/ouverture`, `/bulletin`, `/cloture`, `/decision`, `DELETE /api/votes/{id}` |
| Documents | `GET·POST /api/documents`, `GET /api/documents/{id}/fichier`, `POST /api/documents/{id}/soumission` et `/decision`, `DELETE /api/documents/{id}` |
| Adhésion | `POST /api/adhesions` et `/confirmation` (visiteur), `GET /api/adhesions`, `GET·PUT /api/adhesions/pieces/{id}`, `POST /api/adhesions/{id}/acceptation` et `/refus` |
| Cotisations | `GET·POST /api/paiements`, `GET /api/helloasso/etat`, `POST /api/helloasso/paiement` (sa propre cotisation ; le bureau, pour une demande acceptée), `GET /api/helloasso/retour` |
| Agenda | `GET·POST /api/evenements`, `PUT /api/evenements/{id}`, `POST /api/evenements/{id}/annulation`, `POST·DELETE /api/evenements/{id}/inscription` |

Chaque adresse vérifie elle-même qui a le droit (le front ne fait que masquer les boutons). Toute erreur renvoie `{ "message": "..." }`, affiché tel quel par le front.

## Variables d'environnement (production)

`BD_URL`, `BD_UTILISATEUR`, `BD_MOT_DE_PASSE`, `COOKIE_SECURISE=true`, `AILES_EXPEDITEUR`, `AILES_FICHIERS` (dossier des documents et pièces), et pour les e-mails `SPRING_MAIL_HOST`, `SPRING_MAIL_PORT`, `SPRING_MAIL_USERNAME`, `SPRING_MAIL_PASSWORD`, `MAIL_SMTP_AUTH`, `MAIL_SMTP_STARTTLS`. Brevo : `smtp-relay.brevo.com`, port `587`, identifiant et clé SMTP du compte Brevo, les deux derniers à `true` ; `AILES_EXPEDITEUR` doit être une adresse validée dans Brevo. Sur le poste, ces réglages vont dans le `.env` et remplacent Mailpit.

HelloAsso : `HELLOASSO_CLIENT_ID`, `HELLOASSO_CLIENT_SECRET`, `HELLOASSO_ORGANISATION`, `HELLOASSO_SANDBOX` (`true` par défaut) et `ADRESSE_PUBLIQUE` (adresse https du site, exigée par HelloAsso pour le retour du paiement). Sur le poste, les mettre dans un fichier `.env` à côté de `docker-compose.yml` : ce fichier n'est jamais déposé sur GitLab.

Pour tester le paiement sur le poste : `cloudflared tunnel --url http://localhost:5173` donne une adresse `https://….trycloudflare.com` à mettre dans `ADRESSE_PUBLIQUE`, puis `docker compose up -d` ; elle change à chaque lancement. Adresse fixe : domaine gratuit d'un compte ngrok, `ngrok http --url=<domaine> 5173`. Le site s'ouvre alors par cette adresse (Vite l'accepte, voir `frontend/vite.config.ts`).
