"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { onAuthStateChanged, signOut as firebaseSignOut, User } from "firebase/auth";
import { auth } from "@/lib/firebase";

interface AuthState {
  user: User | null;
  role: "admin" | "employee" | null;
  loading: boolean;
  initialized: boolean;
}

interface AuthContextType {
  user: User | null;
  role: "admin" | "employee" | null;
  loading: boolean;
  initialized: boolean;
  signOut: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    role: null,
    loading: true,
    initialized: false,
  });

  const updateAuthState = useCallback((updates: Partial<AuthState>) => {
    setAuthState((prev) => ({ ...prev, ...updates }));
  }, []);

  useEffect(() => {
    const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL?.toLowerCase().trim() || "selsiay04@gmail.com";

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      const resolvedRole = currentUser?.email
        ? currentUser.email.toLowerCase().trim() === adminEmail
          ? "admin"
          : "employee"
        : null;

      updateAuthState({
        user: currentUser,
        role: resolvedRole,
        loading: false,
        initialized: true,
      });
    });

    return () => {
      unsubscribe();
    };
  }, [updateAuthState]);

  const signOut = useCallback(async () => {
    try {
      await firebaseSignOut(auth);
      // No manual state updates - onAuthStateChanged will handle the state change
    } catch (error) {
      console.error("Failed to sign out:", error);
    }
  }, []);

  const value: AuthContextType = {
    user: authState.user,
    role: authState.role,
    loading: authState.loading,
    initialized: authState.initialized,
    signOut,
    isAuthenticated: !!authState.user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};