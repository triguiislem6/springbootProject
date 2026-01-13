# Configuration de l'Authentification avec Neon Auth

## 🔐 Vue d'ensemble

L'application utilise **Neon Auth** (basé sur Better Auth) pour gérer l'authentification des utilisateurs. Toutes les données d'authentification sont stockées dans votre base de données Neon dans le schéma `neon_auth`.

## 📋 Prérequis

1. **Compte Neon** : Vous devez avoir un projet Neon avec une base de données PostgreSQL
2. **Neon Auth activé** : Activez Neon Auth dans la console Neon pour votre projet

## 🚀 Configuration

### Étape 1 : Activer Neon Auth dans la Console

1. Connectez-vous à [console.neon.tech](https://console.neon.tech)
2. Sélectionnez votre projet
3. Allez dans l'onglet **Auth**
4. Cliquez sur **Enable Auth**
5. Copiez votre **Neon Auth URL** (format: `https://your-project.auth.neon.tech`)

### Étape 2 : Configurer les Variables d'Environnement

Modifiez le fichier `.env.development` :

```env
VITE_API_BASE_URL=http://localhost:8084
VITE_NEON_AUTH_URL=https://your-project.auth.neon.tech
```

Remplacez `https://your-project.auth.neon.tech` par votre URL Neon Auth réelle.

### Étape 3 : Installation des Dépendances

Les dépendances sont déjà installées. Si besoin :

```bash
npm install @neondatabase/neon-js
```

## 🔧 Architecture

### Fichiers Créés

1. **`src/lib/auth.ts`**
   - Configuration du client Neon Auth
   - Fonctions utilitaires : `isAuthenticated()`, `getCurrentUser()`, `signOut()`

2. **`src/pages/Auth.tsx`**
   - Page de connexion/inscription
   - Formulaires pour Sign In et Sign Up
   - Gestion des erreurs

3. **`src/components/ProtectedRoute.tsx`**
   - Composant pour protéger les routes
   - Redirige vers `/auth` si non authentifié

### Flux d'Authentification

#### Sign In (Connexion)
```typescript
const { data, error } = await authClient.signIn.email({
  email: 'user@example.com',
  password: 'password',
});
```

1. L'utilisateur saisit email/mot de passe
2. Le SDK envoie une requête à Neon Auth
3. Neon Auth valide les credentials dans `neon_auth.account`
4. Création d'une session dans `neon_auth.session`
5. Cookie de session (`__Secure-neonauth.session_token`) envoyé au navigateur
6. JWT token stocké dans `session.access_token`

#### Sign Up (Inscription)
```typescript
const { data, error } = await authClient.signUp.email({
  email: 'newuser@example.com',
  password: 'securepassword',
  name: 'New User',
});
```

1. L'utilisateur saisit nom/email/mot de passe
2. Le SDK envoie une requête à Neon Auth
3. Création d'un nouvel utilisateur dans `neon_auth.user`
4. Credentials hashés stockés dans `neon_auth.account`
5. Session créée automatiquement

## 🛡️ Sécurité

### Cookies de Session
- **Nom** : `__Secure-neonauth.session_token`
- **Type** : HttpOnly, Secure, SameSite=None
- **Gestion** : Automatique par le SDK

### JWT Tokens
- Stocké dans `session.access_token`
- Utilisé pour les requêtes à la Data API
- Contient : user ID (`sub`), email, role, timestamps

### Row-Level Security (RLS)
Le JWT peut être utilisé avec PostgreSQL RLS :

```sql
CREATE POLICY "Users can view own posts"
ON posts FOR SELECT TO authenticated
USING (user_id = auth.uid());
```

## 📊 Schéma de Base de Données

Neon Auth crée automatiquement le schéma `neon_auth` avec :

- `neon_auth.user` - Utilisateurs
- `neon_auth.session` - Sessions actives
- `neon_auth.account` - Credentials hashés
- `neon_auth.verification` - Tokens de vérification (email)

### Requêtes SQL Utiles

```sql
-- Voir tous les utilisateurs
SELECT id, email, "emailVerified", "createdAt"
FROM neon_auth.user
ORDER BY "createdAt" DESC;

-- Voir les sessions actives
SELECT * FROM neon_auth.session
WHERE "expiresAt" > NOW();

-- Statistiques d'authentification
SELECT COUNT(*) as total_users FROM neon_auth.user;
```

## 🔄 Intégration avec l'Application

### Utilisation dans les Composants

```typescript
import { authClient, getCurrentUser, signOut } from '@/lib/auth';

// Obtenir l'utilisateur actuel
const user = await getCurrentUser();

// Se déconnecter
await signOut();
```

### Routes Protégées

Enveloppez vos routes avec `ProtectedRoute` :

```typescript
<Route path="/" element={
  <ProtectedRoute>
    <DashboardLayout />
  </ProtectedRoute>
}>
  <Route index element={<Dashboard />} />
  {/* ... autres routes */}
</Route>
```

### Page de Connexion

Route publique pour l'authentification :

```typescript
<Route path="/auth" element={<Auth />} />
```

## ⚙️ Configuration Avancée

### Vérification Email (Optionnel)

Dans la Console Neon, vous pouvez activer :
- **Verification Link** : Lien de vérification par email
- **Verification Code** : Code OTP envoyé par email

### OAuth (Google, GitHub, etc.)

Configuration dans la Console Neon :
1. Onglet Auth → OAuth Providers
2. Ajoutez Google/GitHub/etc.
3. Configurez les Client ID/Secret

Utilisation :
```typescript
await authClient.signIn.social({
  provider: 'google',
  callbackURL: 'http://localhost:3000/auth/callback',
});
```

## 🧪 Tests dans les Branches

Neon Auth supporte les branches isolées :

```bash
# Créer une branche de développement
neonctl branches create --name dev

# Tester l'authentification sans affecter la production
# Les données auth de chaque branche sont isolées
```

## 🐛 Dépannage

### Erreur : "VITE_NEON_AUTH_URL is not defined"
- Vérifiez que `.env.development` contient `VITE_NEON_AUTH_URL`
- Redémarrez le serveur de développement après modification

### Erreur : "Failed to sign in"
- Vérifiez que Neon Auth est activé dans la Console
- Vérifiez l'URL dans `.env.development`
- Consultez les logs dans DevTools → Console

### Cookie non défini
- Vérifiez que vous utilisez HTTPS en production
- En développement, le cookie peut être visible dans DevTools → Application → Cookies

## 📚 Ressources

- [Neon Auth Documentation](https://neon.tech/docs/guides/neon-auth)
- [Better Auth Documentation](https://www.better-auth.com/docs)
- [Neon Console](https://console.neon.tech)

## 🆘 Support

- Discord : [Neon Community](https://discord.gg/neon)
- GitHub Issues : [neondatabase/neon](https://github.com/neondatabase/neon)
