import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { login as loginRequest } from "../api/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("expense-manager-token"));
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("expense-manager-user") || "null");
    } catch {
      return null;
    }
  });
  const [loading] = useState(false);

  useEffect(() => {
    const expireSession = () => {
      setToken(null);
      setUser(null);
    };
    window.addEventListener("auth:expired", expireSession);
    return () => window.removeEventListener("auth:expired", expireSession);
  }, []);

  const signIn = async (credentials) => {
    const response = await loginRequest(credentials);
    const { token: nextToken, data: nextUser } = response.data;
    if (!nextToken) throw new Error("The login response did not include an authentication token.");
    localStorage.setItem("expense-manager-token", nextToken);
    localStorage.setItem("expense-manager-user", JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
    return nextUser;
  };

  const signOut = () => {
    localStorage.removeItem("expense-manager-token");
    localStorage.removeItem("expense-manager-user");
    setToken(null);
    setUser(null);
  };

  const value = useMemo(() => ({ token, user, loading, signIn, signOut }), [token, user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
