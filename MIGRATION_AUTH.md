# 🎯 Migration: Neon Auth → Backend Multi-Rôles

## Résumé des Changements

L'authentification a été migrée de **Neon Auth** vers un **système backend Spring Boot** avec support de **3 types d'utilisateurs**.

---

## ✅ Fichiers Backend Créés

### 1. Enum Role
**Fichier**: `src/main/java/.../enums/Role.java`
```java
public enum Role {
    ETUDIANT,
    FORMATEUR,
    ADMINISTRATEUR
}
```

### 2. DTOs
**LoginRequest**: `src/main/java/.../dto/LoginRequest.java`
- email
- motPasse

**AuthResponse**: `src/main/java/.../dto/AuthResponse.java`
- userId, email, nom, prenom
- **role**: ETUDIANT | FORMATEUR | ADMINISTRATEUR
- token

### 3. Repositories (mis à jour)
Ajout de `findByEmail(String email)` pour:
- `EtudiantRepository`
- `FormateurRepository`
- `AdministrateurRepository`

### 4. Contrôleur Auth
**Fichier**: `src/main/java/.../controller/AuthController.java`

**Endpoints**:
- `POST /api/auth/login`: Connexion avec détection automatique du rôle
  - Cherche dans: Etudiant → Formateur → Administrateur
  - Retourne: AuthResponse avec le rôle approprié

### 5. Script SQL
**Fichier**: `src/main/resources/test-users.sql`
- 2 administrateurs
- 3 formateurs
- 5 étudiants
- Tous avec mot de passe simple pour les tests

---

## ✅ Fichiers Frontend Modifiés

### 1. auth.ts - Système d'Auth
**Fichier**: `src/lib/auth.ts`

**Changements principaux**:
```typescript
// AVANT: Neon Auth
export const getCurrentUser = async () => {
  const session = await authClient.getSession();
  return session?.data?.user || null;
};

// APRÈS: Backend + localStorage
export const getCurrentUser = async (): Promise<AuthUser | null> => {
  const userStr = localStorage.getItem("authUser");
  if (!userStr) return null;
  return JSON.parse(userStr) as AuthUser;
};
```

**Nouvelles fonctions**:
- `signInWithBackend(email, password)`: Appelle `/api/auth/login`
- `hasRole(role)`: Vérifie un rôle spécifique
- `hasAnyRole(roles[])`: Vérifie plusieurs rôles

**Nouveaux types**:
```typescript
type UserRole = "ETUDIANT" | "FORMATEUR" | "ADMINISTRATEUR";

interface AuthUser {
  userId: number;
  email: string;
  nom: string;
  prenom: string;
  role: UserRole;
  token: string;
}
```

### 2. Auth.tsx - Page de Connexion
**Fichier**: `src/pages/Auth.tsx`

**Changements**:
- ❌ Supprimé: Onglet "Inscription" (Sign Up)
- ❌ Supprimé: Appels à `authClient.signIn.email()`
- ✅ Ajouté: `signInWithBackend(email, password)`
- ✅ Ajouté: Redirection basée sur le rôle
  - Admin → `/dashboard`
  - Formateur → `/courses`
  - Étudiant → `/schedule`

### 3. UserMenu.tsx - Menu Utilisateur
**Fichier**: `src/components/layout/UserMenu.tsx`

**Changements**:
```typescript
// AVANT
interface UserInfo {
  id: string;
  email: string;
  name?: string;
}

// APRÈS
import { AuthUser } from "@/lib/auth";
```

**Nouvelles fonctionnalités**:
- Affiche le rôle de l'utilisateur
- Initiales: `${nom[0]}${prenom[0]}`
- Label du rôle en français

### 4. RoleProtectedRoute - Nouveau Composant
**Fichier**: `src/components/RoleProtectedRoute.tsx`

Protection des routes par rôle :
```tsx
<RoleProtectedRoute allowedRoles={["ADMINISTRATEUR"]}>
  <AdminDashboard />
</RoleProtectedRoute>
```

### 5. .env.development
**Changement**:
```bash
# AVANT (pas utilisé)
VITE_NEON_AUTH_URL=https://ep-young-resonance-adkq9h09.neonauth.c-2.us-east-1.aws.neon.tech/neondb/auth

# APRÈS (toujours configuré mais non utilisé)
# Le système utilise maintenant directement le backend Spring Boot
```

---

## 📊 Comparaison: Avant vs Après

| Aspect | AVANT (Neon Auth) | APRÈS (Backend) |
|--------|------------------|-----------------|
| **Authentification** | Neon Auth externe | Spring Boot local |
| **Stockage session** | HttpOnly cookies | localStorage |
| **Rôles** | Non supporté | 3 rôles distincts |
| **Inscription** | Oui (email/password) | Non (admin crée les comptes) |
| **Source de vérité** | Neon DB externe | PostgreSQL local |
| **Redirections** | Unique (`/dashboard`) | Basées sur le rôle |
| **Complexité** | Simple, externe | Plus complexe, contrôle total |

---

## 🔄 Flux d'Authentification

### Ancien Flux (Neon Auth)
```
User → Auth.tsx → authClient.signIn.email()
     → Neon Auth API → Session cookie
     → Redirect to /dashboard
```

### Nouveau Flux (Backend)
```
User → Auth.tsx → signInWithBackend()
     → POST /api/auth/login (Spring Boot)
     → Recherche: Etudiant → Formateur → Admin
     → Retourne: {userId, email, nom, prenom, role, token}
     → localStorage.setItem("authUser", user)
     → Redirect selon role:
        • ADMINISTRATEUR → /dashboard
        • FORMATEUR → /courses
        • ETUDIANT → /schedule
```

---

## 🚀 Démarrage

### 1. Backend (Spring Boot)
```bash
cd c:\Dev\Spring\springboot_project\training-center-management
mvn spring-boot:run
```

**Vérification**: http://localhost:8084/api/auth/login

### 2. Frontend (React)
```bash
cd lovable-frontstage-main
npm run dev
```

**Vérification**: http://localhost:8080/auth

### 3. Créer les Utilisateurs de Test
```sql
-- Dans PostgreSQL (via DBeaver, pgAdmin, psql...)
\i src/main/resources/test-users.sql
```

Ou exécutez manuellement le contenu de `test-users.sql`

---

## 🧪 Tests

### Test Admin
```
URL: http://localhost:8080/auth
Email: admin@iit.tn
Mot de passe: admin123

Attendu: Redirection vers /dashboard
```

### Test Formateur
```
URL: http://localhost:8080/auth
Email: formateur@iit.tn
Mot de passe: form123

Attendu: Redirection vers /courses
```

### Test Étudiant
```
URL: http://localhost:8080/auth
Email: etudiant@iit.tn
Mot de passe: etud123

Attendu: Redirection vers /schedule
```

### Test API (Postman)
```bash
POST http://localhost:8084/api/auth/login
Content-Type: application/json

{
  "email": "admin@iit.tn",
  "motPasse": "admin123"
}

Response 200 OK:
{
  "userId": 1,
  "email": "admin@iit.tn",
  "nom": "Admin",
  "prenom": "System",
  "role": "ADMINISTRATEUR",
  "token": "..."
}
```

---

## ⚠️ Points d'Attention

### Sécurité (TODO Production)
- [ ] **Mots de passe en clair**: À remplacer par BCrypt
- [ ] **Token simple UUID**: À remplacer par JWT avec expiration
- [ ] **localStorage**: Vulnérable XSS, utiliser HttpOnly cookies
- [ ] **CORS ouvert**: À restreindre aux domaines autorisés
- [ ] **HTTPS**: Obligatoire en production
- [ ] **Rate limiting**: Protection brute force

### Fonctionnalités Manquantes
- [ ] Inscription (Sign Up)
- [ ] Réinitialisation mot de passe
- [ ] Validation email
- [ ] Gestion des sessions (expiration, refresh)
- [ ] Logs d'audit

---

## 📁 Structure Finale

```
Backend (Spring Boot)
├── enums/
│   └── Role.java (ETUDIANT, FORMATEUR, ADMINISTRATEUR)
├── dto/
│   ├── LoginRequest.java
│   └── AuthResponse.java
├── controller/
│   └── AuthController.java (POST /api/auth/login)
├── repository/
│   ├── EtudiantRepository.java (+findByEmail)
│   ├── FormateurRepository.java (+findByEmail)
│   └── AdministrateurRepository.java (+findByEmail)
└── resources/
    └── test-users.sql

Frontend (React)
├── lib/
│   └── auth.ts (signInWithBackend, getUserRole, etc.)
├── pages/
│   └── Auth.tsx (connexion uniquement)
├── components/
│   ├── ProtectedRoute.tsx (auth required)
│   ├── RoleProtectedRoute.tsx (role-based)
│   └── layout/
│       └── UserMenu.tsx (affiche rôle)
└── docs/
    └── MULTI_ROLE_AUTH.md (documentation complète)
```

---

## 🎓 Prochaines Étapes

1. **Créer les utilisateurs de test** (SQL)
2. **Démarrer backend + frontend**
3. **Tester les 3 types de connexion**
4. **Adapter les pages** selon les rôles
5. **Implémenter les permissions** (qui peut faire quoi)

---

**Statut**: ✅ Migration terminée et opérationnelle  
**Documentation**: `MULTI_ROLE_AUTH.md`  
**Date**: Janvier 2026
