
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  getCurrentUser,
  initializeAuth,
  loginUser,
  logoutUser,
  signupUser,
} from "@/src/services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  // Initialize authentication
  useEffect(() => {
    let cancelled = false;

    queueMicrotask(() => {
      if (cancelled) return;

      initializeAuth();

      const currentUser = getCurrentUser();

      setUser(currentUser);
      setReady(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Login
  const signIn = (email, password) => {
    const loggedInUser = loginUser(email, password);

    setUser(loggedInUser);

    return loggedInUser;
  };

  // Signup
  const signUp = (details) => {
    const newUser = signupUser(details);

    setUser(newUser);

    return newUser;
  };

  // Logout
  const signOut = () => {
    logoutUser();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        ready,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom Auth Hook
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}
