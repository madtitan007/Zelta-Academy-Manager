import { useState } from "react";
import { useLocation } from "wouter";

export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem("zelta_auth") === "true";
  });
  const [, setLocation] = useLocation();

  const login = () => {
    localStorage.setItem("zelta_auth", "true");
    setIsAuthenticated(true);
    setLocation("/dashboard");
  };

  const logout = () => {
    localStorage.removeItem("zelta_auth");
    setIsAuthenticated(false);
    setLocation("/login");
  };

  return { isAuthenticated, login, logout };
}
