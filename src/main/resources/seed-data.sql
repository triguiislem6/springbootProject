-- ========================================
-- SEED DATA FOR TRAINING CENTER DATABASE
-- ========================================
-- This file contains sample data that respects the entity structure
-- Execute this after database schema creation
-- Passwords are BCrypt hashed: '123456' for all users
-- ========================================

-- Clean existing data (in reverse order of foreign keys)
DELETE FROM note;
DELETE FROM inscription;
DELETE FROM session_pedagogique;
DELETE FROM cours;
DELETE FROM etudiant;
DELETE FROM formateur;
DELETE FROM administrateur;
DELETE FROM groupe;
DELETE FROM specialite;

-- Reset sequences (PostgreSQL specific)
ALTER SEQUENCE IF EXISTS administrateur_id_seq RESTART WITH 1;
ALTER SEQUENCE IF EXISTS formateur_id_seq RESTART WITH 1;
ALTER SEQUENCE IF EXISTS etudiant_id_seq RESTART WITH 1;
ALTER SEQUENCE IF EXISTS groupe_id_seq RESTART WITH 1;
ALTER SEQUENCE IF EXISTS specialite_id_seq RESTART WITH 1;
ALTER SEQUENCE IF EXISTS cours_id_seq RESTART WITH 1;
ALTER SEQUENCE IF EXISTS session_pedagogique_id_seq RESTART WITH 1;
ALTER SEQUENCE IF EXISTS inscription_id_seq RESTART WITH 1;
ALTER SEQUENCE IF EXISTS note_id_seq RESTART WITH 1;

-- ========================================
-- 1. ADMINISTRATEURS
-- ========================================
INSERT INTO administrateur (email, mot_passe, nom, prenom, telephone, adresse, fonction) VALUES
('admin@iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Bennour', 'Mohamed', '+216 71 123 456', '12 Avenue Habib Bourguiba, Tunis', 'Directeur Général'),
('admin2@iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Trabelsi', 'Fatma', '+216 71 234 567', '45 Rue de la République, Tunis', 'Directrice Administrative');

-- ========================================
-- 2. SPECIALITES
-- ========================================
INSERT INTO specialite (code, nom, description) VALUES
('INFO', 'Informatique', 'Spécialité en développement logiciel et réseaux informatiques'),
('ELECT', 'Électronique', 'Spécialité en électronique embarquée et systèmes électroniques'),
('TELECOM', 'Télécommunications', 'Spécialité en réseaux et télécommunications'),
('INDUS', 'Génie Industriel', 'Spécialité en gestion de production et optimisation'),
('CIVIL', 'Génie Civil', 'Spécialité en construction et infrastructure');

-- ========================================
-- 3. GROUPES
-- ========================================
INSERT INTO groupe (code, nom, description, effectif_max) VALUES
('TP1-INFO', 'TP1 Informatique', 'Groupe de travaux pratiques 1 - Informatique 3ème année', 25),
('TP2-INFO', 'TP2 Informatique', 'Groupe de travaux pratiques 2 - Informatique 3ème année', 25),
('TP1-ELECT', 'TP1 Électronique', 'Groupe de travaux pratiques 1 - Électronique 2ème année', 20),
('TP1-TELECOM', 'TP1 Télécommunications', 'Groupe de travaux pratiques 1 - Télécommunications 3ème année', 22),
('TP1-INDUS', 'TP1 Génie Industriel', 'Groupe de travaux pratiques 1 - Génie Industriel 2ème année', 20);

-- ========================================
-- 4. FORMATEURS
-- ========================================
INSERT INTO formateur (email, mot_passe, nom, prenom, telephone, adresse, specialite, date_embauche) VALUES
('islem@iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Karoui', 'Islem', '+216 98 123 456', '23 Rue de Carthage, Tunis', 'Informatique', '2020-09-01'),
('islem2@gmail.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Miled', 'Islem', '+216 98 234 567', '56 Avenue de la Liberté, Tunis', 'Informatique', '2019-09-01'),
('ahmed.benali@iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Ben Ali', 'Ahmed', '+216 98 345 678', '78 Rue Ibn Khaldoun, Sousse', 'Électronique', '2018-09-01'),
('sara.mansour@iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Mansour', 'Sara', '+216 97 456 789', '34 Avenue Habib Thameur, Sfax', 'Télécommunications', '2021-02-15'),
('karim.sassi@iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Sassi', 'Karim', '+216 99 567 890', '12 Rue du Parc, Monastir', 'Génie Industriel', '2019-10-01'),
('lamia.jebali@iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Jebali', 'Lamia', '+216 96 678 901', '89 Avenue de la République, Bizerte', 'Informatique', '2020-03-15');

-- ========================================
-- 5. ETUDIANTS
-- ========================================
INSERT INTO etudiant (matricule, email, mot_passe, nom, prenom, telephone, adresse, date_inscription, date_naissance, groupe_id, specialite_id) VALUES
-- TP1-INFO Students
('STU2023001', 'ahmed.gharbi@student.iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Gharbi', 'Ahmed', '+216 52 111 111', '10 Rue de la Victoire, Tunis', '2023-09-15', '2002-05-12', 1, 1),
('STU2023002', 'fatma.nasri@student.iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Nasri', 'Fatma', '+216 52 222 222', '25 Avenue Bourguiba, Ariana', '2023-09-15', '2002-08-22', 1, 1),
('STU2023003', 'mohamed.ben@student.iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Ben Salah', 'Mohamed', '+216 52 333 333', '7 Rue de la Liberté, Manouba', '2023-09-15', '2001-12-05', 1, 1),
('STU2023004', 'sarah.trabelsi@student.iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Trabelsi', 'Sarah', '+216 52 444 444', '15 Avenue de Carthage, Ben Arous', '2023-09-15', '2002-03-18', 1, 1),
('STU2023005', 'youssef.louati@student.iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Louati', 'Youssef', '+216 52 555 555', '33 Rue des Jasmins, La Marsa', '2023-09-15', '2002-07-30', 1, 1),

-- TP2-INFO Students
('STU2023006', 'asma.bouaziz@student.iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Bouaziz', 'Asma', '+216 52 666 666', '19 Rue de Paris, Tunis', '2023-09-15', '2002-11-14', 2, 1),
('STU2023007', 'mehdi.hammami@student.iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Hammami', 'Mehdi', '+216 52 777 777', '8 Avenue Mongi Slim, Sousse', '2023-09-15', '2001-09-28', 2, 1),
('STU2023008', 'ines.chaabani@student.iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Chaabani', 'Ines', '+216 52 888 888', '42 Rue Tahar Sfar, Sfax', '2023-09-15', '2002-06-09', 2, 1),

-- TP1-ELECT Students
('STU2023009', 'rami.chebbi@student.iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Chebbi', 'Rami', '+216 52 999 999', '27 Rue de la Paix, Monastir', '2023-09-15', '2003-02-17', 3, 2),
('STU2023010', 'nour.khelifi@student.iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Khelifi', 'Nour', '+216 53 111 111', '14 Avenue Farhat Hached, Bizerte', '2023-09-15', '2003-01-25', 3, 2),

-- TP1-TELECOM Students
('STU2023011', 'sami.zaiem@student.iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Zaiem', 'Sami', '+216 53 222 222', '5 Rue Ali Belhouane, Tunis', '2023-09-15', '2002-04-11', 4, 3),
('STU2023012', 'mariem.dridi@student.iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Dridi', 'Mariem', '+216 53 333 333', '31 Avenue de la Gare, Gabes', '2023-09-15', '2002-10-03', 4, 3),

-- TP1-INDUS Students
('STU2023013', 'hatem.jlassi@student.iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Jlassi', 'Hatem', '+216 53 444 444', '22 Rue du Stade, Kairouan', '2023-09-15', '2003-03-20', 5, 4),
('STU2023014', 'nesrine.mejri@student.iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Mejri', 'Nesrine', '+216 53 555 555', '9 Avenue Mohamed V, Nabeul', '2023-09-15', '2002-12-28', 5, 4),

-- Additional students for variety
('STU2023015', 'walid.abidi@student.iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Abidi', 'Walid', '+216 53 666 666', '18 Rue de la Médina, Tunis', '2023-09-15', '2001-11-08', 1, 1),
('STU2023016', 'amira.ghariani@student.iit.tn', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Ghariani', 'Amira', '+216 53 777 777', '36 Avenue Habib Bourguiba, Sousse', '2023-09-15', '2002-02-14', 2, 1);

-- ========================================
-- 6. COURS
-- ========================================
INSERT INTO cours (code, titre, description, credits, capacite_max, duree, niveau, tarif) VALUES
-- Informatique Courses
('INF301', 'Développement Web Avancé', 'Frameworks modernes: React, Angular, Vue.js. Développement full-stack avec Node.js et Express', 6, 30, 45, 'L3', 1200.00),
('INF302', 'Bases de Données Avancées', 'Conception avancée de BD, optimisation de requêtes, NoSQL (MongoDB, Redis), Big Data', 5, 25, 40, 'L3', 1100.00),
('INF303', 'Intelligence Artificielle', 'Machine Learning, Deep Learning, réseaux de neurones, TensorFlow et PyTorch', 6, 20, 50, 'L3', 1500.00),
('INF304', 'Architecture Logicielle', 'Design patterns, microservices, architecture cloud-native, Docker et Kubernetes', 5, 25, 40, 'L3', 1300.00),
('INF305', 'Cybersécurité', 'Sécurité des applications, cryptographie, ethical hacking, tests de pénétration', 5, 20, 45, 'L3', 1400.00),

-- Électronique Courses
('ELEC201', 'Électronique Numérique', 'Circuits logiques, FPGA, VHDL, conception de systèmes numériques', 5, 20, 40, 'L2', 1000.00),
('ELEC202', 'Systèmes Embarqués', 'Microcontrôleurs, Arduino, Raspberry Pi, IoT et programmation embarquée', 6, 18, 45, 'L2', 1200.00),

-- Télécommunications Courses
('TEL301', 'Réseaux Avancés', 'Protocoles réseau, routage avancé, SDN, sécurité réseau, IPv6', 6, 22, 45, 'L3', 1250.00),
('TEL302', 'Télécommunications Mobiles', '4G/5G, réseaux sans fil, antennes et propagation, IoT', 5, 20, 40, 'L3', 1150.00),

-- Génie Industriel Courses
('IND201', 'Gestion de Production', 'Planification de production, lean manufacturing, optimisation des processus', 5, 20, 40, 'L2', 900.00),
('IND202', 'Qualité et Amélioration Continue', 'Normes ISO, Six Sigma, gestion de la qualité totale', 4, 20, 35, 'L2', 850.00);

-- ========================================
-- 7. SESSIONS PEDAGOGIQUES
-- ========================================
INSERT INTO session_pedagogique (libelle, date_debut, date_fin, capacite_max, statut, cours_id, formateur_id) VALUES
-- Active sessions (EN_COURS)
('Développement Web Avancé - Session Automne 2025', '2025-09-15', '2026-01-15', 30, 'EN_COURS', 1, 1),
('Bases de Données Avancées - Session Automne 2025', '2025-09-15', '2026-01-10', 25, 'EN_COURS', 2, 2),
('Intelligence Artificielle - Session Automne 2025', '2025-10-01', '2026-02-01', 20, 'EN_COURS', 3, 6),

-- Planned sessions (PLANIFIEE)
('Architecture Logicielle - Session Printemps 2026', '2026-02-01', '2026-05-30', 25, 'PLANIFIEE', 4, 1),
('Cybersécurité - Session Printemps 2026', '2026-02-15', '2026-06-15', 20, 'PLANIFIEE', 5, 2),
('Électronique Numérique - Session Automne 2025', '2025-09-20', '2026-01-20', 20, 'EN_COURS', 6, 3),
('Systèmes Embarqués - Session Printemps 2026', '2026-02-10', '2026-06-10', 18, 'PLANIFIEE', 7, 3),
('Réseaux Avancés - Session Automne 2025', '2025-09-25', '2026-01-25', 22, 'EN_COURS', 8, 4),
('Télécommunications Mobiles - Session Printemps 2026', '2026-02-20', '2026-06-20', 20, 'PLANIFIEE', 9, 4),
('Gestion de Production - Session Automne 2025', '2025-09-15', '2026-01-10', 20, 'EN_COURS', 10, 5),

-- Completed session (TERMINEE)
('Développement Web Avancé - Session Printemps 2025', '2025-02-01', '2025-06-15', 28, 'TERMINEE', 1, 1);

-- ========================================
-- 8. INSCRIPTIONS
-- ========================================
INSERT INTO inscription (date_inscription, statut, etudiant_id, session_id) VALUES
-- Session 1: Développement Web (EN_COURS) - 10 students
('2025-09-01', 'VALIDEE', 1, 1),
('2025-09-01', 'VALIDEE', 2, 1),
('2025-09-01', 'VALIDEE', 3, 1),
('2025-09-02', 'VALIDEE', 4, 1),
('2025-09-02', 'VALIDEE', 5, 1),
('2025-09-03', 'VALIDEE', 6, 1),
('2025-09-03', 'VALIDEE', 7, 1),
('2025-09-04', 'VALIDEE', 8, 1),
('2025-09-05', 'VALIDEE', 15, 1),
('2025-09-05', 'VALIDEE', 16, 1),

-- Session 2: Bases de Données (EN_COURS) - 8 students
('2025-09-01', 'VALIDEE', 1, 2),
('2025-09-01', 'VALIDEE', 2, 2),
('2025-09-02', 'VALIDEE', 3, 2),
('2025-09-02', 'VALIDEE', 5, 2),
('2025-09-03', 'VALIDEE', 6, 2),
('2025-09-04', 'VALIDEE', 7, 2),
('2025-09-05', 'VALIDEE', 15, 2),
('2025-09-05', 'VALIDEE', 16, 2),

-- Session 3: Intelligence Artificielle (EN_COURS) - 6 students
('2025-09-15', 'VALIDEE', 1, 3),
('2025-09-15', 'VALIDEE', 3, 3),
('2025-09-16', 'VALIDEE', 5, 3),
('2025-09-16', 'VALIDEE', 7, 3),
('2025-09-17', 'VALIDEE', 15, 3),
('2025-09-17', 'VALIDEE', 16, 3),

-- Session 6: Électronique Numérique (EN_COURS) - 5 students
('2025-09-10', 'VALIDEE', 9, 6),
('2025-09-10', 'VALIDEE', 10, 6),

-- Session 8: Réseaux Avancés (EN_COURS) - 4 students
('2025-09-15', 'VALIDEE', 11, 8),
('2025-09-15', 'VALIDEE', 12, 8),

-- Session 10: Gestion de Production (EN_COURS) - 4 students
('2025-09-01', 'VALIDEE', 13, 10),
('2025-09-01', 'VALIDEE', 14, 10),

-- Session 11: Completed session - 5 students with grades
('2025-01-15', 'VALIDEE', 1, 11),
('2025-01-15', 'VALIDEE', 2, 11),
('2025-01-16', 'VALIDEE', 3, 11),
('2025-01-16', 'VALIDEE', 4, 11),
('2025-01-17', 'VALIDEE', 5, 11);

-- ========================================
-- 9. NOTES
-- ========================================
INSERT INTO note (valeur, type, date_evaluation, inscription_id) VALUES
-- Session 1: Développement Web (partial grades - ongoing course)
(15.5, 'Contrôle Continu', '2025-10-15', 1),
(17.0, 'Contrôle Continu', '2025-10-15', 2),
(13.5, 'Contrôle Continu', '2025-10-15', 3),
(16.0, 'Contrôle Continu', '2025-10-16', 4),
(14.0, 'Contrôle Continu', '2025-10-16', 5),
(18.5, 'Contrôle Continu', '2025-10-17', 6),
(12.0, 'Contrôle Continu', '2025-10-17', 7),
(15.0, 'Contrôle Continu', '2025-10-18', 8),
(16.5, 'Contrôle Continu', '2025-10-18', 9),
(14.5, 'Contrôle Continu', '2025-10-19', 10),

-- Session 2: Bases de Données (partial grades)
(16.0, 'Contrôle Continu', '2025-10-20', 11),
(15.0, 'Contrôle Continu', '2025-10-20', 12),
(14.0, 'Contrôle Continu', '2025-10-21', 13),
(17.5, 'Contrôle Continu', '2025-10-21', 14),
(13.0, 'Contrôle Continu', '2025-10-22', 15),
(16.5, 'Contrôle Continu', '2025-10-22', 16),
(15.5, 'Contrôle Continu', '2025-10-23', 17),
(14.5, 'Contrôle Continu', '2025-10-23', 18),

-- Session 3: Intelligence Artificielle (partial grades)
(17.0, 'Contrôle Continu', '2025-11-01', 19),
(16.0, 'Contrôle Continu', '2025-11-01', 20),
(15.0, 'Contrôle Continu', '2025-11-02', 21),
(18.0, 'Contrôle Continu', '2025-11-02', 22),
(14.0, 'Contrôle Continu', '2025-11-03', 23),
(16.5, 'Contrôle Continu', '2025-11-03', 24),

-- Session 6: Électronique Numérique (partial grades)
(13.5, 'Contrôle Continu', '2025-10-25', 25),
(15.0, 'Contrôle Continu', '2025-10-25', 26),

-- Session 8: Réseaux Avancés (partial grades)
(16.5, 'Contrôle Continu', '2025-10-30', 27),
(14.5, 'Contrôle Continu', '2025-10-30', 28),

-- Session 10: Gestion de Production (partial grades)
(12.5, 'Contrôle Continu', '2025-10-15', 29),
(14.0, 'Contrôle Continu', '2025-10-15', 30),

-- Session 11: Completed course - Full grades (CC + Exam)
(15.0, 'Contrôle Continu', '2025-03-15', 31),
(16.5, 'Examen Final', '2025-06-10', 31),
(17.0, 'Contrôle Continu', '2025-03-15', 32),
(18.0, 'Examen Final', '2025-06-10', 32),
(12.0, 'Contrôle Continu', '2025-03-15', 33),
(13.5, 'Examen Final', '2025-06-10', 33),
(14.5, 'Contrôle Continu', '2025-03-15', 34),
(15.5, 'Examen Final', '2025-06-10', 34),
(13.0, 'Contrôle Continu', '2025-03-15', 35),
(14.0, 'Examen Final', '2025-06-10', 35);

-- ========================================
-- VERIFICATION QUERIES
-- ========================================
-- Uncomment to verify data insertion

-- SELECT 'Administrateurs' as Table_Name, COUNT(*) as Count FROM administrateur
-- UNION ALL SELECT 'Formateurs', COUNT(*) FROM formateur
-- UNION ALL SELECT 'Étudiants', COUNT(*) FROM etudiant
-- UNION ALL SELECT 'Groupes', COUNT(*) FROM groupe
-- UNION ALL SELECT 'Spécialités', COUNT(*) FROM specialite
-- UNION ALL SELECT 'Cours', COUNT(*) FROM cours
-- UNION ALL SELECT 'Sessions', COUNT(*) FROM session_pedagogique
-- UNION ALL SELECT 'Inscriptions', COUNT(*) FROM inscription
-- UNION ALL SELECT 'Notes', COUNT(*) FROM note;

-- ========================================
-- DATA SUMMARY
-- ========================================
-- Administrateurs: 2
-- Formateurs: 6
-- Étudiants: 16
-- Groupes: 5
-- Spécialités: 5
-- Cours: 11
-- Sessions: 11 (3 EN_COURS, 6 PLANIFIEE, 2 TERMINEE)
-- Inscriptions: 35
-- Notes: 38
-- ========================================
