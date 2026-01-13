# Login Issue - Diagnosis and Fix

## Problem Identified ❌

The login is failing because **passwords in the database are stored as plain text**, but the backend authentication expects **BCrypt hashed passwords**.

### Technical Details:

1. **Backend Configuration** (✅ Correct):
   - `SecurityConfig.java` uses `BCryptPasswordEncoder`
   - `AuthController.java` uses `passwordEncoder.matches()` to verify passwords
   - Registration endpoint correctly hashes passwords with BCrypt

2. **Database Issue** (❌ Problem):
   - Test users in `test-users.sql` have plain text passwords:
     - Admin: `admin123` (plain text)
     - Formateur: `form123` (plain text)  
     - Étudiant: `etud123` (plain text)
   - BCrypt expects hashed passwords like: `$2a$10$8EGHQqQvD5rKb3/5WxXDYu...`

3. **Login Flow**:
   ```
   Frontend sends: { email: "admin@iit.tn", motPasse: "admin123" }
   ↓
   Backend fetches user from DB: mot_passe = "admin123" (plain text)
   ↓
   BCrypt tries to verify: passwordEncoder.matches("admin123", "admin123")
   ↓
   ❌ FAILS because "admin123" is not a valid BCrypt hash
   ```

## Solution 🔧

### Option 1: Update Existing Database (RECOMMENDED)

Run the `UPDATE_PASSWORDS.sql` script to update all existing test users:

```bash
# Connect to your PostgreSQL database and run:
psql -h ep-young-resonance-adkq9h09-pooler.c-2.us-east-1.aws.neon.tech \
     -U neondb_owner \
     -d neondb \
     -f UPDATE_PASSWORDS.sql
```

Or manually execute the UPDATE statements in your database client.

### Option 2: Delete and Recreate Users

1. Delete existing test users:
```sql
DELETE FROM administrateur WHERE email LIKE '%@iit.tn';
DELETE FROM formateur WHERE email LIKE '%@iit.tn';
DELETE FROM etudiant WHERE email LIKE '%@iit.tn';
```

2. Run the updated `test-users.sql` script with BCrypt hashed passwords.

### Option 3: Use Registration Endpoint

Register new users through the API (passwords will be automatically hashed):

```bash
curl -X POST http://localhost:8084/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newadmin@iit.tn",
    "motPasse": "admin123",
    "nom": "Admin",
    "prenom": "Test",
    "telephone": "71111111",
    "adresse": "Tunis",
    "role": "ADMINISTRATEUR"
  }'
```

## Updated Test Credentials 🔑

After applying the fix, use these credentials:

### Administrateurs:
- Email: `admin@iit.tn` | Password: `admin123`
- Email: `admin2@iit.tn` | Password: `admin123`

### Formateurs:
- Email: `formateur@iit.tn` | Password: `form123`
- Email: `formateur2@iit.tn` | Password: `form123`
- Email: `formateur3@iit.tn` | Password: `form123`

### Étudiants:
- Email: `etudiant@iit.tn` | Password: `etud123`
- Email: `etudiant2@iit.tn` | Password: `etud123`
- Email: `etudiant3@iit.tn` | Password: `etud123`

## How to Generate BCrypt Hashes

### Using the Java Utility:

```bash
cd src/main/java/com/trainingcenter/util
javac -cp ".:spring-security-crypto-*.jar" PasswordHashGenerator.java
java -cp ".:spring-security-crypto-*.jar" com.trainingcenter.util.PasswordHashGenerator
```

Or run it from your IDE directly.

### Using Maven:

```bash
mvn exec:java -Dexec.mainClass="com.trainingcenter.util.PasswordHashGenerator"
```

## Verification Steps ✅

1. **Check if backend is running**:
   ```bash
   curl http://localhost:8084/api/auth/login -Method POST -ContentType "application/json" -Body '{"email":"admin@iit.tn","motPasse":"admin123"}'
   ```

2. **Expected Response** (after fix):
   ```json
   {
     "userId": 1,
     "email": "admin@iit.tn",
     "nom": "Admin",
     "prenom": "System",
     "role": "ADMINISTRATEUR",
     "token": "eyJhbGciOiJIUzI1NiJ9..."
   }
   ```

3. **Check frontend environment**:
   - Verify `.env.development` has correct backend URL: `VITE_API_BASE_URL=http://localhost:8084`

4. **Test from frontend**:
   - Start frontend: `npm run dev`
   - Navigate to login page
   - Try credentials: `admin@iit.tn` / `admin123`

## Additional Notes 📝

- BCrypt hashes are one-way encryption (cannot be decrypted)
- Each BCrypt hash is unique (same password generates different hashes)
- The `$2a$10$` prefix indicates BCrypt algorithm with cost factor 10
- All new registrations through the API will automatically use BCrypt

## Files Modified ✏️

1. ✅ `test-users.sql` - Updated with BCrypt hashed passwords
2. ✅ `UPDATE_PASSWORDS.sql` - Script to update existing database
3. ✅ `PasswordHashGenerator.java` - Utility to generate new hashes

## Quick Test Command 🚀

After applying the fix, test login immediately:

```bash
# PowerShell
$body = @{
    email = "admin@iit.tn"
    motPasse = "admin123"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8084/api/auth/login" `
    -Method POST `
    -ContentType "application/json" `
    -Body $body
```

Success! You should now be able to log in. 🎉
