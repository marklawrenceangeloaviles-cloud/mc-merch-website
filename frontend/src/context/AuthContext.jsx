import { createContext, useContext, useEffect, useState } from "react";
import { API_URL } from "./ProductContext";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/api/auth/me`, { credentials: "include" })
      .then((response) => response.ok ? response.json() : null)
      .then((result) => setUser(result?.user || null))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function authenticate(mode, values) {
    const response = await fetch(`${API_URL}/api/auth/${mode}`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "We could not sign you in.");
    setUser(result.user);
    return result.user;
  }

  async function updateDeliveryDetails(values) {
    const response = await fetch(`${API_URL}/api/account/delivery-details`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "We could not save your delivery details.");
    setUser(result.user);
    return result.user;
  }

  async function logout() {
    await fetch(`${API_URL}/api/auth/logout`, { method: "POST", credentials: "include" });
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, loading, authenticate, logout, updateDeliveryDetails }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
