-- AILES : base SIMPLIFIÉE pour tester (PostgreSQL).
-- 13 tables, colonnes essentielles, identifiants numériques.
-- La base complète, celle du backend, est dans backend/src/main/resources/db/migration/.

DROP TABLE IF EXISTS emargement, vote_option, vote, feuille, document, inscription, evenement,
                     membre_groupe, groupe, paiement, piece_justificative, demande_adhesion, personne CASCADE;

-- ---------- Personnes ----------
CREATE TABLE personne (
  id           SERIAL PRIMARY KEY,
  prenom       VARCHAR(80)  NOT NULL,
  nom          VARCHAR(80)  NOT NULL,
  email        VARCHAR(254) NOT NULL UNIQUE,
  mot_de_passe VARCHAR(100) NOT NULL,           -- en clair ici : base de test seulement
  role         VARCHAR(20)  NOT NULL CHECK (role IN ('adherent', 'formateur', 'admin', 'superadmin')),
  fin_adhesion DATE
);

-- ---------- Demandes d'adhésion, vérifiées par le bureau ----------
-- traitee_par et verifiee_par : un membre du bureau (admin ou superadmin), contrôlé par l'application.
CREATE TABLE demande_adhesion (
  id             SERIAL PRIMARY KEY,
  prenom         VARCHAR(80)  NOT NULL,
  nom            VARCHAR(80)  NOT NULL,
  email          VARCHAR(254) NOT NULL,
  date_naissance DATE         NOT NULL,
  statut         VARCHAR(20)  NOT NULL CHECK (statut IN ('plein', 'etudiant', 'demandeur', 'enfant', 'formateur')),
  etat           VARCHAR(20)  NOT NULL DEFAULT 'en_attente' CHECK (etat IN ('en_attente', 'acceptee', 'refusee')),
  motif_refus    VARCHAR(300),
  recue_le       TIMESTAMP    NOT NULL DEFAULT now(),
  traitee_par    INT REFERENCES personne(id),
  personne_id    INT REFERENCES personne(id),     -- compte créé quand la demande est acceptée
  CHECK (etat <> 'refusee' OR motif_refus IS NOT NULL),
  CHECK ((etat = 'en_attente') = (traitee_par IS NULL)),
  CHECK ((etat = 'acceptee') = (personne_id IS NOT NULL))
);

CREATE TABLE piece_justificative (
  id           SERIAL PRIMARY KEY,
  demande_id   INT         NOT NULL REFERENCES demande_adhesion(id) ON DELETE CASCADE,
  nature       VARCHAR(60) NOT NULL,              -- justificatif de statut, autorisation parentale...
  verifiee_par INT REFERENCES personne(id),       -- NULL = pas encore vérifiée
  deposee_le   TIMESTAMP   NOT NULL DEFAULT now()
);

-- ---------- Cotisations et groupes ----------
CREATE TABLE paiement (
  id               SERIAL PRIMARY KEY,
  personne_id      INT         NOT NULL REFERENCES personne(id),
  montant_centimes INT         NOT NULL CHECK (montant_centimes > 0),
  moyen            VARCHAR(20) NOT NULL CHECK (moyen IN ('helloasso', 'cheque', 'especes')),
  paye_le          DATE        NOT NULL DEFAULT current_date
);

CREATE TABLE groupe (
  id             SERIAL PRIMARY KEY,
  nom            VARCHAR(100) NOT NULL UNIQUE,
  responsable_id INT          NOT NULL REFERENCES personne(id)
);

CREATE TABLE membre_groupe (
  groupe_id   INT NOT NULL REFERENCES groupe(id) ON DELETE CASCADE,
  personne_id INT NOT NULL REFERENCES personne(id) ON DELETE CASCADE,
  PRIMARY KEY (groupe_id, personne_id)
);

-- ---------- Agenda ----------
CREATE TABLE evenement (
  id                 SERIAL PRIMARY KEY,
  titre              VARCHAR(150) NOT NULL,
  type               VARCHAR(20)  NOT NULL CHECK (type IN ('ag', 'repas', 'animation', 'action')),
  debut              TIMESTAMP    NOT NULL,
  fin                TIMESTAMP    NOT NULL,
  lieu               VARCHAR(200),                  -- NULL = en visio
  lien_visio         VARCHAR(300),
  visibilite         VARCHAR(20)  NOT NULL CHECK (visibilite IN ('public', 'adherents', 'groupe')),
  groupe_id          INT REFERENCES groupe(id),
  places             INT CHECK (places > 0),        -- NULL = sans limite
  organisateur_id    INT          NOT NULL REFERENCES personne(id),
  limite_desistement TIMESTAMP    NOT NULL,         -- après, on ne peut plus se désinscrire
  motif_annulation   VARCHAR(300),                  -- non NULL = événement annulé
  CHECK (fin > debut),
  CHECK (limite_desistement <= debut),
  CHECK (lieu IS NOT NULL OR lien_visio IS NOT NULL),
  CHECK ((visibilite = 'groupe') = (groupe_id IS NOT NULL))
);

CREATE TABLE inscription (
  evenement_id INT       NOT NULL REFERENCES evenement(id) ON DELETE CASCADE,
  personne_id  INT       NOT NULL REFERENCES personne(id) ON DELETE CASCADE,
  inscrit_le   TIMESTAMP NOT NULL DEFAULT now(),
  PRIMARY KEY (evenement_id, personne_id)
);

-- ---------- Documents ----------
CREATE TABLE document (
  id            SERIAL PRIMARY KEY,
  titre         VARCHAR(150) NOT NULL,
  auteur_id     INT          NOT NULL REFERENCES personne(id),
  portee        VARCHAR(20)  NOT NULL CHECK (portee IN ('tous', 'bureau', 'groupe')),
  groupe_id     INT REFERENCES groupe(id),
  taille_octets INT          NOT NULL CHECK (taille_octets BETWEEN 1 AND 10000000), -- 10 Mo max
  -- Document officiel : soumis au bureau, validé (alors visible de tous les adhérents) ou refusé avec motif.
  officiel      VARCHAR(10)  NOT NULL DEFAULT 'non' CHECK (officiel IN ('non', 'soumis', 'valide', 'refuse')),
  motif_refus   VARCHAR(300),
  valide_par    INT REFERENCES personne(id),
  CHECK ((portee = 'groupe') = (groupe_id IS NOT NULL)),
  CHECK (officiel <> 'refuse' OR motif_refus IS NOT NULL),
  CHECK ((officiel IN ('valide', 'refuse')) = (valide_par IS NOT NULL)),
  CHECK (valide_par <> auteur_id)                 -- personne ne valide son propre document
);

-- ---------- Feuilles de travail et votes ----------
-- Feuille de travail d'un groupe : un texte que les membres écrivent ensemble.
CREATE TABLE feuille (
  id        SERIAL PRIMARY KEY,
  groupe_id INT          NOT NULL REFERENCES groupe(id) ON DELETE CASCADE,
  titre     VARCHAR(150) NOT NULL,
  contenu   TEXT         NOT NULL DEFAULT ''
);

-- Un vote : pour ou contre, ou un choix parmi plusieurs. Qui vote : un groupe, le bureau ou tous les adhérents.
-- Il peut être lancé depuis une feuille de travail. En cas d'égalité, un second tour (tour 2) est possible.
CREATE TABLE vote (
  id              SERIAL PRIMARY KEY,
  titre           VARCHAR(120) NOT NULL,
  type            VARCHAR(12)  NOT NULL CHECK (type IN ('pour_contre', 'choix')),
  portee          VARCHAR(10)  NOT NULL CHECK (portee IN ('groupe', 'bureau', 'adherents')),
  groupe_id       INT REFERENCES groupe(id) ON DELETE CASCADE,
  feuille_id      INT REFERENCES feuille(id) ON DELETE SET NULL,
  organisateur_id INT          NOT NULL REFERENCES personne(id),
  etat            VARCHAR(12)  NOT NULL DEFAULT 'preparation' CHECK (etat IN ('preparation', 'ouvert', 'clos')),
  tour            INT          NOT NULL DEFAULT 1 CHECK (tour IN (1, 2)),
  fin             TIMESTAMP,
  inscrits        INT          NOT NULL DEFAULT 0,   -- votants possibles, comptés à l'ouverture (base du quorum)
  resultat        VARCHAR(300),
  CHECK ((portee = 'groupe') = (groupe_id IS NOT NULL)),
  CHECK (etat = 'preparation' OR fin IS NOT NULL)    -- un vote ouvert a une date de fin
);

-- Vote secret : vote_option garde le nombre de voix de chaque choix, emargement garde qui a voté (sans son choix).
CREATE TABLE vote_option (
  vote_id INT          NOT NULL REFERENCES vote(id) ON DELETE CASCADE,
  libelle VARCHAR(100) NOT NULL,
  voix    INT          NOT NULL DEFAULT 0 CHECK (voix >= 0),
  PRIMARY KEY (vote_id, libelle)
);

CREATE TABLE emargement (
  vote_id     INT NOT NULL REFERENCES vote(id) ON DELETE CASCADE,
  tour        INT NOT NULL,
  personne_id INT NOT NULL REFERENCES personne(id),
  PRIMARY KEY (vote_id, tour, personne_id)           -- une seule fois par tour
);

