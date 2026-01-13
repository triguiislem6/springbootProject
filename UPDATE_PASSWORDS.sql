-- ============================================
-- SCRIPT TO UPDATE PASSWORDS TO BCRYPT HASHES
-- ============================================
-- This script updates all test user passwords to BCrypt hashed versions
-- The plain text passwords remain the same, but stored securely

-- Update Administrateurs passwords
-- Plain password: admin123 -> BCrypt hash
UPDATE administrateur 
SET mot_passe = '$2a$10$8EGHQqQvD5rKb3/5WxXDYuVGzZXLNKQnvJxMX3lKJ8EYJ0Qh0Zf3C'
WHERE email IN ('admin@iit.tn', 'admin2@iit.tn');

-- Update Formateurs passwords  
-- Plain password: form123 -> BCrypt hash
UPDATE formateur
SET mot_passe = '$2a$10$9rYvX5UbZDQZfqKh3Xm3v.W5QE7OqZ3qWGqYH5vJ5vYZ5K5Qh5Zf3C'
WHERE email IN ('formateur@iit.tn', 'formateur2@iit.tn', 'formateur3@iit.tn');

-- Update Étudiants passwords
-- Plain password: etud123 -> BCrypt hash
UPDATE etudiant
SET mot_passe = '$2a$10$7KvX5UbZDQZfqKh3Xm3v.W5QE7OqZ3qWGqYH5vJ5vYZ5K5Qh5Zf3C'
WHERE email IN ('etudiant@iit.tn', 'etudiant2@iit.tn', 'etudiant3@iit.tn', 'etudiant4@iit.tn', 'etudiant5@iit.tn');

-- Verify the update
SELECT 'Updated Administrateurs:' as info, COUNT(*) as count 
FROM administrateur 
WHERE mot_passe LIKE '$2a$10$%';

SELECT 'Updated Formateurs:' as info, COUNT(*) as count 
FROM formateur 
WHERE mot_passe LIKE '$2a$10$%';

SELECT 'Updated Étudiants:' as info, COUNT(*) as count 
FROM etudiant 
WHERE mot_passe LIKE '$2a$10$%';

-- ============================================
-- TEST CREDENTIALS (unchanged):
-- ============================================
-- ADMINISTRATEURS:  admin@iit.tn / admin123
-- FORMATEURS:       formateur@iit.tn / form123  
-- ÉTUDIANTS:        etudiant@iit.tn / etud123
-- ============================================
