-- Données de test (à lancer après schema.sql). Les id commencent à 1 dans l'ordre d'insertion.

INSERT INTO personne (prenom, nom, email, mot_de_passe, role, fin_adhesion) VALUES
  ('Camille', 'Lefèvre',  'camille.lefevre@exemple.fr', 'test', 'adherent',   current_date + 265), -- 1
  ('Karim',   'Benali',   'karim.benali@exemple.fr',    'test', 'formateur',  current_date + 200), -- 2
  ('Sophie',  'Marchand', 'sophie.marchand@exemple.fr', 'test', 'admin',      current_date + 300), -- 3
  ('Nadia',   'Ouali',    'nadia.ouali@exemple.fr',     'test', 'superadmin', current_date + 310), -- 4
  ('Inès',    'Haddad',   'ines.haddad@exemple.fr',     'test', 'adherent',   current_date + 250), -- 5
  ('Marc',    'Delmas',   'marc.delmas@exemple.fr',     'test', 'adherent',   current_date - 3);   -- 6 : adhésion expirée

-- Demandes : Camille acceptée, Lucas en attente, Paul refusé. Sophie (3) est au bureau.
INSERT INTO demande_adhesion (prenom, nom, email, date_naissance, statut, etat, motif_refus, recue_le, traitee_par, personne_id) VALUES
  ('Camille', 'Lefèvre', 'camille.lefevre@exemple.fr', '2004-05-12', 'etudiant', 'acceptee',   NULL,                        now() - interval '100 days', 3,    1), -- 1
  ('Lucas',   'Petit',   'lucas.petit@exemple.fr',     '2012-09-03', 'enfant',   'en_attente', NULL,                        now() - interval '3 days',   NULL, NULL), -- 2
  ('Paul',    'Girard',  'paul.girard@exemple.fr',     '1990-01-20', 'demandeur','refusee',    'Justificatif illisible',    now() - interval '10 days',  3,    NULL); -- 3

INSERT INTO piece_justificative (demande_id, nature, verifiee_par) VALUES
  (1, 'Carte étudiante',                    3),
  (2, 'Certificat de scolarité',            NULL),
  (2, 'Autorisation du représentant légal', NULL),
  (3, 'Attestation France Travail',         3);

INSERT INTO paiement (personne_id, montant_centimes, moyen) VALUES
  (1, 2500, 'helloasso'), (2, 1000, 'helloasso'), (5, 1000, 'cheque'), (3, 2500, 'especes');

INSERT INTO groupe (nom, responsable_id) VALUES
  ('Soutien Mathématiques 3e', 2),   -- 1
  ('Fête de fin d’année', 3);        -- 2

INSERT INTO membre_groupe (groupe_id, personne_id) VALUES
  (1, 2), (1, 1), (1, 5),
  (2, 3), (2, 1), (2, 6);

-- limite_desistement : la veille à minuit (48 h pour l'AG)
INSERT INTO evenement (titre, type, debut, fin, lieu, lien_visio, visibilite, groupe_id, places, organisateur_id, limite_desistement, motif_annulation) VALUES
  ('Assemblée générale',      'ag',        current_date + 24 + time '18:30', current_date + 24 + time '20:30', 'Maison des associations', NULL,                         'adherents', NULL, NULL, 3, current_date + 22, NULL), -- 1
  ('Repas de la rentrée',     'repas',     current_date + 4  + time '12:00', current_date + 4  + time '14:30', 'Salle des Lilas',         NULL,                         'public',    NULL, 3,    3, current_date + 3,  NULL), -- 2
  ('Révision brevet (visio)', 'animation', current_date + 1  + time '17:30', current_date + 1  + time '19:00', NULL,                      'https://visio.exemple.fr/brevet', 'groupe', 1,    8,    2, current_date,      NULL), -- 3
  ('Sortie au musée',         'action',    current_date + 10 + time '14:00', current_date + 10 + time '17:00', 'Musée des Beaux-Arts',    NULL,                         'public',    NULL, 20,   3, current_date + 9,  'Musée fermé pour travaux'); -- 4 : annulé

INSERT INTO inscription (evenement_id, personne_id) VALUES
  (1, 1), (2, 1), (2, 3), (2, 4), (3, 1), (3, 5);

INSERT INTO document (titre, auteur_id, portee, groupe_id, taille_octets, officiel, motif_refus, valide_par) VALUES
  ('Théorème de Thalès — cours',  2, 'groupe', 1,    1400000, 'non',    NULL, NULL),
  ('Statuts de l’association',    3, 'tous',   NULL, 300000,  'non',    NULL, NULL),
  ('Compte rendu du bureau',      3, 'bureau', NULL, 200000,  'non',    NULL, NULL),
  ('Charte des formateurs',       2, 'bureau', NULL, 150000,  'valide', NULL, 3),    -- validée par Sophie
  ('Calendrier des cours',        2, 'bureau', NULL, 90000,   'soumis', NULL, NULL); -- attend le bureau

INSERT INTO feuille (groupe_id, titre, contenu) VALUES
  (1, 'Exercices de révision', 'Exercice 1 : résoudre 3x + 5 = 20.');  -- 1

-- Vote 1 : ouvert dans le groupe de maths, lancé depuis la feuille 1 ; Camille (1) et Inès (5) ont voté.
-- Vote 2 : du bureau, encore en préparation.
INSERT INTO vote (titre, type, portee, groupe_id, feuille_id, organisateur_id, etat, fin, inscrits) VALUES
  ('Quel exercice faire ensuite ?', 'choix', 'groupe', 1, 1, 2, 'ouvert', current_date + 2 + time '20:00', 3),
  ('Achat d’un vidéoprojecteur', 'pour_contre', 'bureau', NULL, NULL, 4, 'preparation', NULL, 0);

INSERT INTO vote_option (vote_id, libelle, voix) VALUES
  (1, 'Fonctions affines', 1), (1, 'Théorème de Thalès', 1), (1, 'Statistiques', 0),
  (2, 'Pour', 0), (2, 'Contre', 0);

INSERT INTO emargement (vote_id, tour, personne_id) VALUES (1, 1, 1), (1, 1, 5);
