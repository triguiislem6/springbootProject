// User roles
export type UserRole = "ETUDIANT" | "FORMATEUR" | "ADMINISTRATEUR";

import { API_BASE_URL } from "./config";

export interface AuthUser {
  userId: number;
  email: string;
  nom: string;
  prenom: string;
  role: UserRole;
  token: string;
}

// Helper function to check if user is authenticated using backend
export const isAuthenticated = async (): Promise<boolean> => {
  try {
    const user = await getCurrentUser();
    return user !== null;
  } catch (error) {
    return false;
  }
};

// Get current user from localStorage (backend authentication)
export const getCurrentUser = async (): Promise<AuthUser | null> => {
  try {
    const userStr = localStorage.getItem("authUser");
    
    if (!userStr) {
      return null;
    }
    
    const localUser = JSON.parse(userStr) as AuthUser;

    // Validate token and refresh user info with backend
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
        headers: {
          Authorization: `Bearer ${localUser.token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          // Token invalid or expired
          localStorage.removeItem("authUser");
        }
        return null;
      }

      const backendUser = await response.json();

      const mergedUser: AuthUser = {
        userId: backendUser.userId ?? localUser.userId,
        email: backendUser.email ?? localUser.email,
        nom: backendUser.nom ?? localUser.nom,
        prenom: backendUser.prenom ?? localUser.prenom,
        role: (backendUser.role as UserRole) ?? localUser.role,
        token: localUser.token,
      };

      localStorage.setItem("authUser", JSON.stringify(mergedUser));
      return mergedUser;
    } catch (error) {
      console.error("Error validating current user with backend:", error);
      return localUser;
    }
  } catch (error) {
    console.error("Error getting current user:", error);
    return null;
  }
};

// Sign in using backend
export const signInWithBackend = async (
  email: string,
  password: string
): Promise<AuthUser> => {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      motPasse: password,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Échec de la connexion");
  }

  const responseData = await response.json();
  
  // Transform backend response to frontend AuthUser format
  const user: AuthUser = {
    userId: responseData.userId,
    email: responseData.email,
    nom: responseData.nom,
    prenom: responseData.prenom,
    role: responseData.role,
    token: responseData.token,
  };
  
  // Store user in localStorage
  localStorage.setItem("authUser", JSON.stringify(user));
  
  return user;
};

// Sign up using backend
export const signUpWithBackend = async (
  email: string,
  password: string,
  nom: string,
  prenom: string,
  telephone: string,
  adresse: string,
  role: UserRole,
  dateNaissance?: string,
  specialite?: string
): Promise<AuthUser> => {
  const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      motPasse: password,
      nom,
      prenom,
      telephone,
      adresse,
      role,
      dateNaissance,
      specialite,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Échec de l'inscription");
  }

  const user = await response.json();
  localStorage.setItem("authUser", JSON.stringify(user));
  return user;
};

// Helper function to sign out
export const signOut = async () => {
  try {
    localStorage.removeItem("authUser");
    return { success: true };
  } catch (error) {
    console.error('Sign out error:', error);
    return { success: false, error };
  }
};

// Check if user has specific role
export const hasRole = async (role: UserRole): Promise<boolean> => {
  const user = await getCurrentUser();
  return user?.role === role;
};

// Check if user has any of the specified roles
export const hasAnyRole = async (roles: UserRole[]): Promise<boolean> => {
  const user = await getCurrentUser();
  return user ? roles.includes(user.role) : false;
};
