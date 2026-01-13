import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { isAuthenticated } from "@/lib/auth";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const [isAuth, setIsAuth] = useState<boolean | null>(null);
  const location = useLocation();

  useEffect(() => {
    console.log(
      "ProtectedRoute: Checking authentication for",
      location.pathname
    );
    checkAuth();
  }, [location.pathname]);

  const checkAuth = async () => {
    const authenticated = await isAuthenticated();
    console.log("ProtectedRoute: Authentication result:", authenticated);
    setIsAuth(authenticated);
  };

  // Loading state
  if (isAuth === null) {
    console.log("ProtectedRoute: Loading...");
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Chargement...</p>
      </div>
    );
  }

  // Not authenticated, redirect to login
  if (!isAuth) {
    console.log("ProtectedRoute: Not authenticated, redirecting to /login");
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Authenticated, render children
  console.log("ProtectedRoute: Authenticated, rendering children");
  return <>{children}</>;
}
