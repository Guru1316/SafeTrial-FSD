import { useState, useCallback, useEffect } from "react";
import { api } from "../api";
import { AuthContext } from "./useAuth";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(
    localStorage.getItem("st_token") && localStorage.getItem("st_user")
  ));

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem("st_token");
    const storedUser = localStorage.getItem("st_user");

    if (!token || !storedUser) {
      localStorage.removeItem("st_token");
      localStorage.removeItem("st_user");
      return () => { active = false; };
    }

    api.getMe()
      .then(profile => {
        if (active) setUser({ ...profile, touristId: profile.touristId || null });
      })
      .catch(error => {
        if (error.status === 401 || error.status === 403) {
          localStorage.removeItem("st_token");
          localStorage.removeItem("st_user");
          if (active) setUser(null);
          return;
        }
        if (active) {
          try {
            setUser(JSON.parse(storedUser));
          } catch {
            localStorage.removeItem("st_token");
            localStorage.removeItem("st_user");
            setUser(null);
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const login = useCallback((userData, token) => {
    localStorage.setItem("st_token", token);
    localStorage.setItem("st_user", JSON.stringify(userData));
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("st_token");
    localStorage.removeItem("st_user");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{
      user, login, logout, loading,
      isAdmin: user?.role === "ADMIN",
      isTourist: user?.role === "TOURIST",
    }}>
      {children}
    </AuthContext.Provider>
  );
}
