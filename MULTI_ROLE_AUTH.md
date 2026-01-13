# 🔐 Système d'Authentification Multi-Rôles

## Vue d'ensemble

Le système gère **trois types d'utilisateurs** avec des accès et permissions différents :

1. **ADMINISTRATEUR** - Accès complet à toutes les fonctionnalités
2. **FORMATEUR** - Accès à la gestion des cours et des sessions
3. **ETUDIANT** - Accès à son emploi du temps et ses notes

## Architecture

### Backend (Spring Boot)

#### Entités Utilisateurs
```
Utilisateur (MappedSuperclass)
├── Administrateur
├── Formateur  
└── Etudiant
```

- **Utilisateur**: Classe abstraite partagée (email, motPasse, nom, prenom, telephone, adresse)
- **Administrateur**: Hérite de Utilisateur
- **Formateur**: Hérite de Utilisateur + specialite
- **Etudiant**: Hérite de Utilisateur + dateNaissance, groupe

#### Authentification API

**Endpoint**: `POST /api/auth/login`

**Request**:
```json
{
  "email": "user@example.com",
  "motPasse": "password123"
}
```

**Response**:
```json
{
  "userId": 1,
  "email": "user@example.com",
  "nom": "Dupont",
  "prenom": "Jean",
  "role": "ADMINISTRATEUR",
  "token": "uuid-generated-token"
}
```

**Logique**:
1. Cherche l'email dans la table `etudiant`
2. Si non trouvé, cherche dans `formateur`
3. Si non trouvé, cherche dans `administrateur`
4. Vérifie le mot de passe
5. Retourne les infos utilisateur + rôle + token

### Frontend (React + TypeScript)

#### Types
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

#### Fonctions Auth (`src/lib/auth.ts`)
- `signInWithBackend(email, password)`: Connexion via backend
- `getCurrentUser()`: Récupère l'utilisateur de localStorage
- `isAuthenticated()`: Vérifie si utilisateur connecté
- `signOut()`: Déconnexion
- `hasRole(role)`: Vérifie un rôle spécifique
- `hasAnyRole(roles[])`: Vérifie plusieurs rôles

## Redirections selon le Rôle

Après connexion, l'utilisateur est redirigé selon son rôle :

| Rôle | Page de destination | Accès |
|------|-------------------|-------|
| **ADMINISTRATEUR** | `/dashboard` | Dashboard complet, toutes les pages |
| **FORMATEUR** | `/courses` | Gestion des cours, sessions, notes |
| **ETUDIANT** | `/schedule` | Emploi du temps, notes personnelles |

## Protection des Routes

### ProtectedRoute
Protège toutes les routes authentifiées :
```tsx
<Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
  <Route path="/dashboard" element={<Dashboard />} />
  ...
</Route>
```

### RoleProtectedRoute
Protège par rôle spécifique :
```tsx
<RoleProtectedRoute allowedRoles={["ADMINISTRATEUR"]}>
  <AdminOnlyComponent />
</RoleProtectedRoute>
```

## Permissions par Page

| Page | Administrateur | Formateur | Étudiant |
|------|---------------|-----------|----------|
| Dashboard | ✅ | ❌ | ❌ |
| Étudiants | ✅ | ✅ (lecture) | ❌ |
| Formateurs | ✅ | ❌ | ❌ |
| Cours | ✅ | ✅ | ✅ (lecture) |
| Inscriptions | ✅ | ✅ (lecture) | ✅ (ses inscriptions) |
| Notes | ✅ | ✅ (saisie) | ✅ (lecture) |
| Emploi du temps | ✅ | ✅ | ✅ |
| Paramètres | ✅ | ✅ | ✅ |

## Exemple d'Utilisation

### Page Auth - Connexion
```typescript
const handleSignIn = async (e: React.FormEvent) => {
  const user = await signInWithBackend(email, password);
  
  // Redirect based on role
  if (user.role === "ADMINISTRATEUR") {
    navigate("/dashboard");
  } else if (user.role === "FORMATEUR") {
    navigate("/courses");
  } else {
    navigate("/schedule");
  }
};
```

### UserMenu - Affichage
```typescript
const getRoleLabel = (role: string) => {
  switch (role) {
    case "ADMINISTRATEUR": return "Administrateur";
    case "FORMATEUR": return "Formateur";
    case "ETUDIANT": return "Étudiant";
    default: return role;
  }
};

// Affiche: "Jean Dupont (Administrateur)"
```

### Protection d'un Composant
```typescript
// Seulement les admins peuvent voir ce bouton
const user = await getCurrentUser();
{user?.role === "ADMINISTRATEUR" && (
  <Button onClick={deleteUser}>Supprimer</Button>
)}
```

## Création de Comptes de Test

### Via SQL (PostgreSQL)
```sql
-- Admin
INSERT INTO administrateur (email, mot_passe, nom, prenom, telephone, adresse)
VALUES ('admin@iit.tn', 'admin123', 'Admin', 'System', '71234567', 'Tunis');

-- Formateur
INSERT INTO formateur (email, mot_passe, nom, prenom, telephone, adresse, specialite)
VALUES ('formateur@iit.tn', 'form123', 'Zayani', 'Mohamed', '71234568', 'Tunis', 'Java');

-- Étudiant
INSERT INTO etudiant (email, mot_passe, nom, prenom, telephone, adresse, date_naissance)
VALUES ('etudiant@iit.tn', 'etud123', 'Ben Ali', 'Ahmed', '71234569', 'Tunis', '2000-01-01');
```

### Via Postman (API)
```bash
POST http://localhost:8084/api/auth/login
Content-Type: application/json

{
  "email": "admin@iit.tn",
  "motPasse": "admin123"
}
```

## Stockage des Sessions

### localStorage
```javascript
{
  "authUser": {
    "userId": 1,
    "email": "admin@iit.tn",
    "nom": "Admin",
    "prenom": "System",
    "role": "ADMINISTRATEUR",
    "token": "123e4567-e89b-12d3-a456-426614174000"
  }
}
```

⚠️ **Note**: Pour la production, utilisez :
- JWT avec expiration
- HttpOnly cookies
- Refresh tokens
- Spring Security

## Améliorations Futures

### Sécurité
- [ ] Hachage des mots de passe (BCrypt)
- [ ] JWT avec expiration
- [ ] Spring Security
- [ ] HTTPS obligatoire
- [ ] Rate limiting
- [ ] CSRF protection

### Fonctionnalités
- [ ] Réinitialisation mot de passe
- [ ] Validation email
- [ ] 2FA
- [ ] Logs d'audit
- [ ] Gestion des permissions granulaires
- [ ] Profils utilisateurs détaillés

### UX
- [ ] "Se souvenir de moi"
- [ ] Indicateur de force du mot de passe
- [ ] Messages d'erreur détaillés
- [ ] Animation de transition entre rôles

## Commandes Utiles

### Backend - Démarrer
```bash
cd c:\Dev\Spring\springboot_project\training-center-management
mvn spring-boot:run
```

### Frontend - Démarrer
```bash
cd lovable-frontstage-main
npm run dev
```

### Test Auth
```bash
# Dans le navigateur
http://localhost:8080/auth

# Comptes de test (si créés)
Email: admin@iit.tn | Mot de passe: admin123
Email: formateur@iit.tn | Mot de passe: form123
Email: etudiant@iit.tn | Mot de passe: etud123
```

## Dépannage

### "Email ou mot de passe incorrect"
- Vérifiez que l'utilisateur existe dans la base de données
- Vérifiez l'orthographe de l'email
- Le mot de passe est sensible à la casse

### Redirection en boucle
- Vérifiez que `authUser` existe dans localStorage
- Vérifiez que le backend est démarré (port 8084)

### Rôle non reconnu
- Vérifiez que le rôle dans la DB correspond exactement : "ETUDIANT", "FORMATEUR", "ADMINISTRATEUR"
- Vérifiez que l'enum `Role.java` est synchronisé avec le frontend

---

**Statut**: ✅ Système multi-rôles opérationnel  
**Dernière mise à jour**: Janvier 2026
