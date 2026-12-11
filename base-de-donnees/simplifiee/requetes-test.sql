-- Requêtes pour vérifier la base (à lancer après schema.sql et donnees-test.sql).

-- 1. Les adhésions expirées → Marc Delmas
SELECT prenom, nom, fin_adhesion FROM personne WHERE fin_adhesion < current_date;

-- 2. Demandes d'adhésion à traiter par le bureau → Lucas Petit, 2 pièces à vérifier
SELECT d.prenom, d.nom, d.statut, d.recue_le,
       count(p.id) FILTER (WHERE p.verifiee_par IS NULL) AS pieces_a_verifier
FROM demande_adhesion d LEFT JOIN piece_justificative p ON p.demande_id = d.id
WHERE d.etat = 'en_attente'
GROUP BY d.id ORDER BY d.recue_le;

-- 3. Qui a traité quoi : demandes traitées et justificatifs vérifiés, avec le membre du bureau → Sophie, 2 demandes et 2 pièces
SELECT 'demande ' || d.etat AS quoi, d.prenom || ' ' || d.nom AS concerne, b.prenom AS par
FROM demande_adhesion d JOIN personne b ON b.id = d.traitee_par
UNION ALL
SELECT 'pièce : ' || p.nature, d.prenom || ' ' || d.nom, b.prenom
FROM piece_justificative p JOIN demande_adhesion d ON d.id = p.demande_id JOIN personne b ON b.id = p.verifiee_par;

-- 4. Documents officiels en attente du bureau → Calendrier des cours (de Karim)
SELECT d.titre, a.prenom AS auteur FROM document d JOIN personne a ON a.id = d.auteur_id WHERE d.officiel = 'soumis';

-- 5. L'agenda de Camille (id 1) : public + adhérents + ses groupes → 4 événements, la sortie au musée marquée annulée
SELECT e.titre, e.debut, coalesce('Annulé : ' || e.motif_annulation, '') AS etat FROM evenement e
WHERE e.visibilite IN ('public', 'adherents')
   OR e.groupe_id IN (SELECT groupe_id FROM membre_groupe WHERE personne_id = 1)
ORDER BY e.debut;

-- 6. Places restantes par événement → le repas est complet (0)
SELECT e.titre, e.places, count(i.personne_id) AS inscrits, e.places - count(i.personne_id) AS restantes
FROM evenement e LEFT JOIN inscription i ON i.evenement_id = e.id
GROUP BY e.id ORDER BY e.id;

-- 7. Camille peut-elle encore se désinscrire ? → oui partout, sauf à la révision (limite à 0 h aujourd'hui, déjà passée)
SELECT e.titre, e.limite_desistement, now() < e.limite_desistement AS desinscription_possible
FROM inscription i JOIN evenement e ON e.id = i.evenement_id
WHERE i.personne_id = 1 ORDER BY e.debut;

-- 8. Documents que Camille (id 1, adhérente) peut voir → Thalès, Statuts et la Charte validée ;
--    pas le compte rendu du bureau ni le calendrier encore soumis
SELECT d.titre FROM document d
WHERE d.auteur_id = 1 OR d.portee = 'tous' OR d.officiel = 'valide'
   OR (d.portee = 'groupe' AND d.groupe_id IN (SELECT groupe_id FROM membre_groupe WHERE personne_id = 1));

-- 9. Avancement des votes ouverts : votants / votants possibles → Quel exercice faire ensuite ? : 2 sur 3
--    (les voix de chaque choix ne sont montrées qu'à la clôture)
SELECT v.titre, count(e.personne_id) AS votants, v.inscrits
FROM vote v LEFT JOIN emargement e ON e.vote_id = v.id AND e.tour = v.tour
WHERE v.etat = 'ouvert'
GROUP BY v.id, v.titre, v.inscrits;

-- 10. Total des cotisations encaissées, en euros → 70.00
SELECT round(sum(montant_centimes) / 100.0, 2) AS total_euros FROM paiement;

-- 11. Règles vérifiées par la base (à lancer une par une, chacune doit donner une erreur)
-- 11a. un document « groupe » sans groupe
-- INSERT INTO document (titre, auteur_id, portee, taille_octets) VALUES ('Sans groupe', 1, 'groupe', 1000);

-- 11b. un événement sans lieu ni lien de visio
-- INSERT INTO evenement (titre, type, debut, fin, visibilite, organisateur_id, limite_desistement)
--   VALUES ('Sans lieu', 'repas', now() + interval '2 days', now() + interval '3 days', 'public', 3, now() + interval '1 day');

-- 11c. une demande refusée sans motif
-- UPDATE demande_adhesion SET etat = 'refusee', traitee_par = 3 WHERE id = 2;

-- 11d. un auteur qui valide son propre document officiel
-- UPDATE document SET officiel = 'valide', valide_par = 2 WHERE titre = 'Calendrier des cours';

-- 11e. une personne qui vote deux fois au même tour
-- INSERT INTO emargement (vote_id, tour, personne_id) VALUES (1, 1, 1);
