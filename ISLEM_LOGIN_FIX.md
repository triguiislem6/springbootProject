# Login Troubleshooting for islem@gmail.com

## ❌ CRITICAL MISTAKE IDENTIFIED

You're trying to login with the **BCrypt HASH** as the password, but you need to use the **PLAIN TEXT PASSWORD** that was used to create the account!

### How BCrypt Works:

1. **Registration**: Plain password → BCrypt hashes it → Stores hash in DB
   ```
   Plain: "mypassword" → Hash: "$2a$10$..." → Stored in database
   ```

2. **Login**: Plain password → BCrypt hashes it → Compares with stored hash
   ```
   User enters: "mypassword"
   Backend hashes: "$2a$10$..."
   Compares with DB hash → ✓ Match!
   ```

### ❌ What You're Doing Wrong:

```
Email: islem@gmail.com
Password: $2a$10$/TToPSq4aoOlVzFXQEkDJ.f01/bAKfHC1Pfv6zYxlM47M8swxVE9C
                   ↑
          This is the HASH, not the password!
```

### ✅ What You Should Do:

**Remember the plain text password you used when creating the account!**

Example:
- If you registered with password: `islem123`
- Then login with: `islem123` (NOT the hash!)

## How to Find Your Password

### Option 1: Run the Password Tester

I created a utility class to test common passwords against your hash:

```bash
cd src/main/java/com/trainingcenter/util
javac -cp "path/to/spring-security-crypto.jar" PasswordHashTester.java
java -cp "path/to/spring-security-crypto.jar:." com.trainingcenter.util.PasswordHashTester
```

### Option 2: Check Your Registration Request

Look at your browser console or network tab when you registered. The request body would have shown:
```json
{
  "email": "islem@gmail.com",
  "motPasse": "YOUR_PLAIN_TEXT_PASSWORD",  ← This is what you need!
  "nom": "...",
  "prenom": "...",
  ...
}
```

### Option 3: Reset the Password

Delete the account and create a new one, this time **remembering the plain text password**:

```sql
-- Delete the account
DELETE FROM formateur WHERE email = 'islem@gmail.com';
```

Then register again with a password you'll remember (e.g., `islem123`).

## Test Your Login

### Using PowerShell:

```powershell
$body = @{
    email = "islem@gmail.com"
    motPasse = "YOUR_PLAIN_TEXT_PASSWORD"  # NOT the hash!
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:8084/api/auth/login" `
    -Method POST `
    -ContentType "application/json" `
    -Body $body

Write-Host "Login successful!" -ForegroundColor Green
$response
```

### Using the Frontend:

1. Open http://localhost:5173/login (or your frontend URL)
2. Enter:
   - Email: `islem@gmail.com`
   - Password: `[your plain text password]` (e.g., `islem123`)
3. Click Login

## Common Passwords to Try

If you used a simple password during registration, try these:

- `islem`
- `islem123`
- `123456`
- `password`
- `Islem123`
- `islem@gmail.com`

## Backend Logs to Check

Look at your Spring Boot console logs. When you try to login, you should see:

```
=== LOGIN ATTEMPT ===
Email: islem@gmail.com
Password received: [your plain text password]
Found FORMATEUR with email: islem@gmail.com
Stored password hash: $2a$10$/TToPSq4aoOlVzFXQEkDJ.f01/bAKfHC1Pfv6zYxlM47M8swxVE9C
Password matches: true/false
```

If it says `Password matches: false`, you're using the wrong plain text password.

## Summary

🔑 **THE KEY POINT**: 

- Database stores: `$2a$10$/TToPSq4aoOlVzFXQEkDJ.f01/bAKfHC1Pfv6zYxlM47M8swxVE9C` (hash)
- You login with: `islem123` (or whatever plain password you used)
- **NEVER** login with the hash itself!

The hash is like a fingerprint of your password - it can verify your password is correct, but you can't use the fingerprint itself as the password!
