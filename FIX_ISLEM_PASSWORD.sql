-- Fix password for islem@gmail.com
-- This script will update the password to "123456" (BCrypt hashed)

-- First, let's see the current formateur
SELECT id, email, nom, prenom, mot_passe 
FROM formateur 
WHERE email = 'islem@gmail.com';

-- Update the password to BCrypt hash of "123456"
-- Hash generated: BCrypt.hashpw("123456", BCrypt.gensalt(10))
UPDATE formateur 
SET mot_passe = '$2a$10$N9qo8uLOickgx2ZMRZoMye6BwdMjlLdcpU4YqQNBbfPFt6.KZJxny'
WHERE email = 'islem@gmail.com';

-- Verify the update
SELECT id, email, nom, prenom, 
       CASE 
           WHEN mot_passe LIKE '$2a$10$%' THEN 'BCrypt Hash (Correct Format)'
           ELSE 'Plain Text (Wrong!)'
       END as password_format
FROM formateur 
WHERE email = 'islem@gmail.com';

-- Now you can login with:
-- Email: islem@gmail.com
-- Password: 123456
