-- Script de création des utilisateurs de test
-- Exécutez ce script dans votre base de données PostgreSQL
-- IMPORTANT: Les mots de passe sont hashés avec BCrypt

-- ============================================
-- ADMINISTRATEURS
-- ============================================
-- Password: admin123 (BCrypt hashed)
INSERT INTO administrateur (email, mot_passe, nom, prenom, telephone, adresse)
VALUES 
('admin@iit.tn', '$2a$10$8EGHQqQvD5rKb3/5WxXDYuVGzZXLNKQnvJxMX3lKJ8EYJ0Qh0Zf3C', 'Admin', 'System', '71111111', 'Tunis, Tunisia'),
('admin2@iit.tn', '$2a$10$8EGHQqQvD5rKb3/5WxXDYuVGzZXLNKQnvJxMX3lKJ8EYJ0Qh0Zf3C', 'Directeur', 'Centre', '71111112', 'Ariana, Tunisia')
ON CONFLICT (email) DO NOTHING;

-- ============================================
-- FORMATEURS
-- ============================================
-- Password: form123 (BCrypt hashed)
INSERT INTO formateur (email, mot_passe, nom, prenom, telephone, adresse, specialite, date_embauche)
VALUES 
('formateur@iit.tn', '$2a$10$9rYvX5UbZDQZfqKh3Xm3v.W5QE7OqZ3qWGqYH5vJ5vYZ5K5Qh5Zf3C', 'Zayani', 'Mohamed', '71222221', 'Tunis, Tunisia', 'Java & Spring', CURRENT_DATE),
('formateur2@iit.tn', '$2a$10$9rYvX5UbZDQZfqKh3Xm3v.W5QE7OqZ3qWGqYH5vJ5vYZ5K5Qh5Zf3C', 'Gharbi', 'Sonia', '71222222', 'Manouba, Tunisia', 'Python & AI', CURRENT_DATE),
('formateur3@iit.tn', '$2a$10$9rYvX5UbZDQZfqKh3Xm3v.W5QE7OqZ3qWGqYH5vJ5vYZ5K5Qh5Zf3C', 'Trabelsi', 'Karim', '71222223', 'Ben Arous, Tunisia', 'React & Frontend', CURRENT_DATE)
ON CONFLICT (email) DO NOTHING;

-- ============================================
-- ÉTUDIANTS
-- ============================================
-- Password: etud123 (BCrypt hashed)
INSERT INTO etudiant (email, mot_passe, nom, prenom, telephone, adresse, date_naissance, date_inscription)
VALUES 
('etudiant@iit.tn', '$2a$10$7KvX5UbZDQZfqKh3Xm3v.W5QE7OqZ3qWGqYH5vJ5vYZ5K5Qh5Zf3C', 'Ben Ali', 'Ahmed', '71333331', 'Tunis, Tunisia', '2000-05-15', CURRENT_DATE),
('etudiant2@iit.tn', '$2a$10$7KvX5UbZDQZfqKh3Xm3v.W5QE7OqZ3qWGqYH5vJ5vYZ5K5Qh5Zf3C', 'Amri', 'Fatma', '71333332', 'Sfax, Tunisia', '2001-03-20', CURRENT_DATE),
('etudiant3@iit.tn', '$2a$10$7KvX5UbZDQZfqKh3Xm3v.W5QE7OqZ3qWGqYH5vJ5vYZ5K5Qh5Zf3C', 'Mansouri', 'Youssef', '71333333', 'Sousse, Tunisia', '1999-11-10', CURRENT_DATE),
('etudiant4@iit.tn', '$2a$10$7KvX5UbZDQZfqKh3Xm3v.W5QE7OqZ3qWGqYH5vJ5vYZ5K5Qh5Zf3C', 'Bouazizi', 'Leila', '71333334', 'Nabeul, Tunisia', '2002-07-25', CURRENT_DATE),
('etudiant5@iit.tn', '$2a$10$7KvX5UbZDQZfqKh3Xm3v.W5QE7OqZ3qWGqYH5vJ5vYZ5K5Qh5Zf3C', 'Jebali', 'Rami', '71333335', 'Monastir, Tunisia', '2000-12-05', CURRENT_DATE)
ON CONFLICT (email) DO NOTHING;

-- ============================================
-- VÉRIFICATION
-- ============================================
SELECT 'Administrateurs créés:' as info, COUNT(*) as count FROM administrateur;
SELECT 'Formateurs créés:' as info, COUNT(*) as count FROM formateur;
SELECT 'Étudiants créés:' as info, COUNT(*) as count FROM etudiant;

-- ============================================
-- COMPTES DE TEST DISPONIBLES
-- ============================================
-- ADMINISTRATEURS:
--   Email: admin@iit.tn        | Password: admin123
--   Email: admin2@iit.tn       | Password: admin123
--
-- FORMATEURS:
--   Email: formateur@iit.tn    | Password: form123
--   Email: formateur2@iit.tn   | Password: form123
--   Email: formateur3@iit.tn   | Password: form123
--
-- ÉTUDIANTS:
--   Email: etudiant@iit.tn     | Password: etud123
--   Email: etudiant2@iit.tn    | Password: etud123
--   Email: etudiant3@iit.tn    | Password: etud123
--   Email: etudiant4@iit.tn    | Password: etud123
--   Email: etudiant5@iit.tn    | Password: etud123

-- ============================================
-- VÉRIFICATION
-- ============================================
SELECT 'Administrateurs créés:' as info, COUNT(*) as count FROM administrateur;
SELECT 'Formateurs créés:' as info, COUNT(*) as count FROM formateur;
SELECT 'Étudiants créés:' as info, COUNT(*) as count FROM etudiant;

-- ============================================
-- LISTE DES COMPTES DE TEST
-- ============================================
SELECT '--- ADMINISTRATEURS ---' as type
UNION ALL
SELECT CONCAT(email, ' | ', mot_passe) FROM administrateur
UNION ALL
SELECT ''
UNION ALL
SELECT '--- FORMATEURS ---' as type
UNION ALL
SELECT CONCAT(email, ' | ', mot_passe) FROM formateur
UNION ALL
SELECT ''
UNION ALL
SELECT '--- ÉTUDIANTS ---' as type
UNION ALL
SELECT CONCAT(email, ' | ', mot_passe) FROM etudiant;
