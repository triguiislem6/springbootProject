# 🔄 Migration Guide - Existing Users

## ⚠️ Important Notice

After implementing the security updates, **existing users with plain text passwords will not be able to login**. This is because passwords are now encrypted with BCrypt.

---

## Option 1: Fresh Start (Recommended for Development)

### Step 1: Clear Database
If you're in development, the easiest approach is to reset:

```sql
-- Clear all user tables
TRUNCATE TABLE etudiant CASCADE;
TRUNCATE TABLE formateur CASCADE;
TRUNCATE TABLE administrateur CASCADE;
```

### Step 2: Register New Users
Use the registration endpoint to create new users with encrypted passwords.

---

## Option 2: Password Migration Script (For Existing Data)

### Step 1: Create Migration Component

Create this file: `src/main/java/com/trainingcenter/migration/PasswordMigration.java`

```java
package com.trainingcenter.migration;

import com.trainingcenter.training_center_management.entity.Administrateur;
import com.trainingcenter.training_center_management.entity.Etudiant;
import com.trainingcenter.training_center_management.entity.Formateur;
import com.trainingcenter.training_center_management.repository.AdministrateurRepository;
import com.trainingcenter.training_center_management.repository.EtudiantRepository;
import com.trainingcenter.training_center_management.repository.FormateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class PasswordMigration implements CommandLineRunner {

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EtudiantRepository etudiantRepository;

    @Autowired
    private FormateurRepository formateurRepository;

    @Autowired
    private AdministrateurRepository administrateurRepository;

    @Override
    public void run(String... args) {
        System.out.println("Starting password migration...");

        // Migrate student passwords
        etudiantRepository.findAll().forEach(etudiant -> {
            String currentPassword = etudiant.getMotPasse();
            // Check if password is already encrypted (BCrypt hashes start with $2a$, $2b$, or $2y$)
            if (currentPassword != null && !currentPassword.startsWith("$2")) {
                String encryptedPassword = passwordEncoder.encode(currentPassword);
                etudiant.setMotPasse(encryptedPassword);
                etudiantRepository.save(etudiant);
                System.out.println("Migrated password for student: " + etudiant.getEmail());
            }
        });

        // Migrate formateur passwords
        formateurRepository.findAll().forEach(formateur -> {
            String currentPassword = formateur.getMotPasse();
            if (currentPassword != null && !currentPassword.startsWith("$2")) {
                String encryptedPassword = passwordEncoder.encode(currentPassword);
                formateur.setMotPasse(encryptedPassword);
                formateurRepository.save(formateur);
                System.out.println("Migrated password for formateur: " + formateur.getEmail());
            }
        });

        // Migrate admin passwords
        administrateurRepository.findAll().forEach(admin -> {
            String currentPassword = admin.getMotPasse();
            if (currentPassword != null && !currentPassword.startsWith("$2")) {
                String encryptedPassword = passwordEncoder.encode(currentPassword);
                admin.setMotPasse(encryptedPassword);
                administrateurRepository.save(admin);
                System.out.println("Migrated password for admin: " + admin.getEmail());
            }
        });

        System.out.println("Password migration completed!");
    }
}
```

### Step 2: Run Application Once
```bash
mvnw spring-boot:run
```

The migration will run automatically on startup and encrypt all existing passwords.

### Step 3: Remove Migration Component
After the migration is complete, you can delete or disable the `PasswordMigration.java` file to prevent it from running again.

---

## Option 3: Manual Password Reset (For Production)

### If you know the user emails:

```java
// Create a temporary REST endpoint for password reset
@PostMapping("/api/admin/reset-password")
@PreAuthorize("hasRole('ADMINISTRATEUR')")
public ResponseEntity<?> resetPassword(@RequestBody PasswordResetRequest request) {
    // Find user by email
    Etudiant etudiant = etudiantRepository.findByEmail(request.getEmail());
    if (etudiant != null) {
        etudiant.setMotPasse(passwordEncoder.encode(request.getNewPassword()));
        etudiantRepository.save(etudiant);
        return ResponseEntity.ok("Password reset successful");
    }
    
    // Check other user types...
    return ResponseEntity.notFound().build();
}
```

---

## Testing After Migration

### Test Login with Migrated Password:
```bash
curl -X POST http://localhost:8084/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "existing.user@example.com",
    "motPasse": "their_original_password"
  }'
```

If successful, you'll receive a JWT token.

---

## Database Backup (IMPORTANT!)

Before running any migration, **always backup your database**:

```bash
# PostgreSQL backup
pg_dump -h your-host -U your-user -d neondb > backup_before_migration.sql

# Restore if needed
psql -h your-host -U your-user -d neondb < backup_before_migration.sql
```

---

## Troubleshooting

### Users still can't login after migration
**Check:**
1. Migration script actually ran (check console logs)
2. Passwords in database start with `$2a$` or `$2b$`
3. No typos in email or password
4. JWT token is being generated

### How to verify password is encrypted in database:
```sql
SELECT email, mot_passe FROM etudiant LIMIT 5;
```

Encrypted passwords look like:
```
$2a$10$abcdefghijklmnopqrstuvwxyz1234567890ABCDEFGHIJKLMNOPQRS
```

---

## Production Recommendations

For production systems with existing users:

1. **Scheduled Maintenance Window**
   - Announce password reset to all users
   - Provide clear instructions
   - Set up help desk for issues

2. **Gradual Migration**
   - Detect plain text passwords on login
   - Encrypt them on-the-fly
   - Update database immediately

3. **Implement "Forgot Password"**
   - Email-based password reset
   - Secure token generation
   - Time-limited reset links

---

## Contact Support

If you encounter issues during migration:
- Check application logs: `logs/spring-boot-application.log`
- Verify database connectivity
- Ensure BCrypt encoder is configured
- Test with a single user first

---

**Last Updated:** January 8, 2026  
**Migration Status:** Ready for deployment
