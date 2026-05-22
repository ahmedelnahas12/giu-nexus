import React, { createContext, useContext, useState } from "react";

const AuthContext = createContext();

function readStoredSession() {
  try {
    const stored = JSON.parse(localStorage.getItem("user") || "null");
    if (!stored) {
      return { user: null, token: localStorage.getItem("token") || null };
    }
    // Migration: older sessions stored the full API envelope as "user"
    if (stored.user && typeof stored.user === "object") {
      const token = stored.token || localStorage.getItem("token") || null;
      if (stored.token && !localStorage.getItem("token")) {
        localStorage.setItem("token", stored.token);
      }
      localStorage.setItem("user", JSON.stringify(stored.user));
      return { user: stored.user, token };
    }
    return { user: stored, token: localStorage.getItem("token") || null };
  } catch {
    return { user: null, token: localStorage.getItem("token") || null };
  }
}

export function AuthProvider({ children }) {
  const [session] = useState(readStoredSession);
  const [user, setUser] = useState(session.user);
  const [token, setToken] = useState(session.token);

  const login = (newToken, newUser) => {
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  };

  const updateUser = (data) => {
    const updated = { ...user, ...data };
    localStorage.setItem("user", JSON.stringify(updated));
    setUser(updated);
  };

  const isAuthenticated = Boolean(token);

  return (
    <AuthContext.Provider
      value={{ user, token, login, logout, updateUser, isAuthenticated }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
