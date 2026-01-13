# 🔐 Quick Security Reference Guide

## Authentication Flow

### 1. User Registration
```
POST /api/auth/register
Body: { email, motPasse, nom, prenom, telephone, adresse, role }
→ Password is BCrypt hashed
→ User saved to database
→ JWT token generated and returned
```

### 2. User Login
```
POST /api/auth/login
Body: { email, motPasse }
→ Password validated with BCrypt
→ JWT token generated with userId, email, role
→ Token expires in 24 hours
```

### 3. Accessing Protected Endpoints
```
GET /api/any-protected-endpoint
Header: Authorization: Bearer <JWT_TOKEN>
→ JwtAuthenticationFilter validates token
→ Spring Security checks @PreAuthorize annotation
→ Request processed if authorized
```

---

## Role Hierarchy

```
ADMINISTRATEUR (Admin)
├── Full access to all endpoints
├── Can manage trainers, students, groups, specialties
└── Can perform all CRUD operations

FORMATEUR (Teacher)
├── Can view students
├── Can create/update courses, sessions, grades
├── Cannot manage trainers or delete entities
└── Limited administrative access

ETUDIANT (Student)
├── Can view own grades
├── Can view courses, sessions, schedules
├── Cannot create, update, or delete anything
└── Read-only access
```

---

## Adding Authorization to New Controllers

### Example:
```java
@RestController
@RequestMapping("/api/myentity")
@CrossOrigin(origins = "*")
public class MyEntityController {

    // Admin only
    @PostMapping
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<?> create(@RequestBody MyEntity entity) {
        // ...
    }

    // Admin and Teacher
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR')")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody MyEntity entity) {
        // ...
    }

    // All authenticated users
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR', 'ETUDIANT')")
    public List<MyEntity> getAll() {
        // ...
    }
}
```

---

## Frontend Protected Routes

### Wrapping with RoleProtectedRoute:
```tsx
<Route
  path="/my-page"
  element={
    <RoleProtectedRoute allowedRoles={["ADMINISTRATEUR", "FORMATEUR"]}>
      <MyPage />
    </RoleProtectedRoute>
  }
/>
```

---

## Testing with cURL

### Register Admin:
```bash
curl -X POST http://localhost:8084/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@test.com",
    "motPasse": "password123",
    "nom": "Admin",
    "prenom": "User",
    "telephone": "1234567890",
    "adresse": "123 Admin St",
    "role": "ADMINISTRATEUR"
  }'
```

### Login:
```bash
curl -X POST http://localhost:8084/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@test.com", "motPasse": "password123"}'
```

### Use Token:
```bash
curl -X GET http://localhost:8084/api/etudiants \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## Common Issues & Solutions

### Issue: 401 Unauthorized
**Cause:** Token missing, expired, or invalid
**Solution:** Login again to get fresh token

### Issue: 403 Forbidden
**Cause:** User doesn't have required role
**Solution:** Check @PreAuthorize annotation and user role

### Issue: Can't login after update
**Cause:** Old passwords were plain text, now encrypted
**Solution:** Register new accounts with encrypted passwords

### Issue: CORS error
**Cause:** Frontend origin not allowed
**Solution:** Check @CrossOrigin annotation on controllers

---

## Security Best Practices

✅ **DO:**
- Always use HTTPS in production
- Store JWT secret in environment variables
- Implement token refresh mechanism
- Add rate limiting for login endpoints
- Log security events
- Validate all user input

❌ **DON'T:**
- Store passwords in plain text
- Share JWT secrets
- Put tokens in URLs
- Ignore token expiration
- Skip input validation
- Log sensitive data

---

## Environment Variables (Production)

```bash
# Application
SERVER_PORT=8084

# Database
DB_URL=jdbc:postgresql://your-db-host:5432/dbname
DB_USERNAME=your_username
DB_PASSWORD=your_password

# JWT (IMPORTANT!)
JWT_SECRET=your-very-secure-secret-key-min-256-bits
JWT_EXPIRATION=86400000

# CORS
ALLOWED_ORIGINS=https://your-frontend-domain.com
```

---

**Last Updated:** January 8, 2026  
**Security Level:** 🔒 Production-Ready
